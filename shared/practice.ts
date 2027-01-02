// ============================================================
// shared/practice.ts — генератор упражнений DAVAI.
//
// Учим РУССКИЙ для испаноговорящих: вопрос обычно показывается
// по-русски (или озвучивается), ответ — на испанском (родной язык)
// либо вводится кириллицей («Активный перевод»).
//
// Четыре типа упражнений:
// — «choice»  — тест с 4 вариантами (RU→ES и ES→RU);
// — «build»   — собрать русскую фразу из плиток-слов;
// — «audio»   — прослушать русское слово или фразу и выбрать перевод;
// — «active»  — увидеть испанский глосс и ввести слово по-русски.
//
// Пул слов общей практики — уже встречавшийся материал.
// Слово засчитывается «выученным» после 2 верных ответов.
// ============================================================

import type { PhraseFix, Progress, Word } from './types'
import { isWordKnown, KNOWN_THRESHOLD, RU_CASES } from './types'
import { ALL_WORDS, getWord, wordsByLesson } from './data/words'
import { LESSONS } from './data/lessons'
import { allTemplates, FUT_RU_PERF } from './phrases/templates'
import { ruVerbPast } from './phrases/ru-morph'
import { sampleFill, countTemplate } from './phrases/engine'
import { knownSet, normalizePhraseKey, fixKeyFor, addPhraseFix, removePhraseFix } from './progress-core'
import { phraseKey } from './phrases/schema'
import type { Fill, Template, Unit } from './phrases/schema'
import { WORD_TIPS, PHRASE_TIPS } from './data/word-tips'
import type { WordTip } from './data/word-tips'
import type { GramNumber, PartOfSpeech, RuCase } from './types'
import { ruAdjForm, ruNounForm, ruNumberForm, stripAccent } from './phrases/ru-morph'
import { tileKey } from './phrases/tile-colors'
// Дрилл спряжений «Conjugaciones» (kind 'conj'): ядро — в ./conj,
// здесь — рантайм-импорт для ветки 'conj' в makeExerciseRaw
import { conjExercise, conjAxesFor, conjVerbsForAxis, conjCrossPerson, type ConjAxis, type ConjPerson } from './conj'

// Лёгкая часть переехала в ./progress-core — re-export для совместимости
// (тесты и ленивые страницы импортируют как раньше)
export { normalizePhraseKey, phraseStarKey, starExercise, starWord, unstarWord, likePhrase, hidePhrase, normalizeTyped, fixKeyFor, addPhraseFix, removePhraseFix } from './progress-core'
// Дрилл спряжений: константы/хелперы для страниц (practice.vue — чипы
// осей) и тестов; генератор — в shared/conj.ts
export { CONJ_AXES, conjAxesFor, conjVerbsForAxis, conjPersonsOf, conjPronounOf, type ConjAxis, type ConjPerson, type ConjAnswerMode } from './conj'


// ============================================================
// Доли материалов в практике по уроку и в аудио-режиме
// (зеркало vamos)
// ============================================================

/** Целевая доля «урочных» сборок/фраз в практике по уроку: «урочная»
 *  фраза содержит слово урока ИЛИ собрана из шаблона этого урока
 *  (грамматическая тема — например, прошедшее время в уроке
 *  «Прошедшее время»). Остальные упражнения — повторение старого
 *  материала. Жребий на каждое упражнение: при наличии обеих групп
 *  доля держится около 90% (коридор 85–95%, зеркало vamos: жалоба
 *  «сделай так чтобы больший процент фраз собирался из слов и темы
 *  урока» — было ~75%) */
export const LESSON_BUILD_SHARE = 0.9

/** Доля фраз среди аудио-упражнений: услышать ЦЕЛУЮ фразу и выбрать
 *  перевод. Остальные аудио-упражнения — отдельные слова (как раньше).
 *  В практике по уроку «урочность» фраз — та же LESSON_BUILD_SHARE */
export const AUDIO_PHRASE_SHARE = 0.5

// ============================================================
// Авто-подсказка (на испанском — интерфейс и пояснения испанские)
// ============================================================

/** Названия частей речи на испанском — для авто-подсказки */
const POS_ES: Record<PartOfSpeech, string> = {
  pronoun: 'pronombre',
  possessive: 'posesivo',
  verb: 'verbo',
  noun: 'sustantivo',
  adjective: 'adjetivo',
  preposition: 'preposición',
  adverb: 'adverbio',
  question: 'palabra interrogativa',
  conjunction: 'conjunción',
  number: 'número',
  phrase: 'frase hecha',
}

const GENDER_ES: Record<string, string> = { m: 'masculino', f: 'femenino', n: 'neutro' }

/**
 * Авто-подсказка по словарным данным: у существительных — род,
 * у глаголов — спряжение, у прилагательных — согласование.
 */
export function autoWordTip(word: Word): WordTip {
  const plain = stripAccent(word.ruAccent ?? word.ru)
  if (word.pos === 'noun') {
    const g = GENDER_ES[word.gender ?? 'm'] ?? 'masculino'
    const indecl = word.sgCases ? ' (no se declina)' : ''
    return {
      why: `«${plain}» es un sustantivo ${g}${indecl}; en español: ${word.es}.`,
      hack: `Aprende el sustantivo con su género: el/la «${word.es}». En ruso el género se ve en la terminación (-а/-я — femenino, consonante — masculino, -о/-е — neutro).`,
    }
  }
  if (word.pos === 'verb' && word.verb) {
    // Формы с ударением (Conjugación) — если заданы
    const f = word.verb.formsAccent ?? word.verb.forms
    return {
      why: `«${plain}» (${word.es}). Presente: я ${f['1s']}, ты ${f['2s']}, он/она ${f['3s']}, мы ${f['1p']}, вы ${f['2p']}, они ${f['3p']}.`,
      hack: `La terminación -ишь/-ит/-им/-ите/-ат marca la 2ª conjugación; -ешь/-ет/-ем/-ете/-ут/-аю... la 1ª. Lee las seis formas en voz alta: el patrón se fija solo.`,
    }
  }
  if (word.pos === 'adjective' && word.adj) {
    const a = word.adj
    return {
      why: `«${plain}» (${word.es}) concuerda en género: ${a.m} → ${a.f} (fem.), ${a.n} (neutro), plural ${a.pl}.`,
      hack: `El adjetivo «copia» al sustantivo: la casa pequeña, el carro pequeño.`,
    }
  }
  return {
    why: `«${plain}» significa «${word.es}» (${POS_ES[word.pos]}).`,
    hack: `Aprende la palabra dentro de una frase corta: empezará a salir sola.`,
  }
}

/** Авто-подсказка для шаблона фраз: порядок слов в русском */
function autoPhraseTip(): WordTip {
  return {
    why: `En ruso el orden es: quién → qué hace → qué/dónde. No hay artículos: el género lo muestran las terminaciones.`,
    hack: `Arma la estructura, no palabra por palabra: sujeto, verbo, complemento.`,
  }
}

/** Подсказка шаблона: ручная запись, если есть, иначе авто */
function phraseTip(templateId: string): WordTip {
  return PHRASE_TIPS[templateId] ?? autoPhraseTip()
}

export type ExerciseKind = 'choice' | 'build' | 'audio' | 'active' | 'say' | 'conj'

/** Одно упражнение */
export interface Exercise {
  kind: ExerciseKind
  /** Текст на испанском (родной язык учащегося) */
  questionEs?: string
  /** Текст для озвучки (русский, упражнение audio) */
  speak?: string
  /** Текст на русском (изучаемый язык) */
  questionRu?: string
  /** Правильный ответ на испанском — для озвучки после проверки не
   *  нужен (родной язык), поле используется в choice RU→ES */
  answerEs?: string
  /** Правильный русский ответ (ES→RU choice, для озвучки) */
  answerRu?: string
  /** Варианты ответа */
  options: string[]
  /** Индекс верного варианта */
  answerIndex: number
  /** Плитки для сборки (перемешанные русские слова) */
  tiles?: string[]
  /** Правильный порядок плиток */
  answerTiles?: string[]
  /** Роль слова для каждой плитки (цветовое кодирование «Construir») */
  tileWords?: Record<string, PartOfSpeech>
  /** Поэтапный режим («Palabras por pasos»): stages[k] — плитки-кандидаты k-го слова */
  stages?: string[][]
  /** Допустимые варианты без подлежащего-местоимения: в русском,
   *  как и в испанском, местоимение обычно опускается («Хочу кофе») */
  altAnswers?: string[]
  /** Подсказка-перевод (для build): испанский перевод фразы */
  hint?: string
  /** Слова, к которым засчитывается ответ */
  wordIds: string[]
  /** Ключ фразы (если упражнение про фразу) */
  phraseKey?: string
  /** Краткое пояснение (показывается после ответа) */
  explanation?: string
  /** Почему ошибиться легко и лайфхак — показывается при НЕверном ответе */
  tip?: WordTip
  /** Что означает каждый отвлекающий вариант: текст варианта → «это …» */
  optionNotes?: Record<string, string>
  /** Активный перевод (ES → RU вводом): каноничный ответ (нижний регистр) */
  typeAnswer?: string
  /** Дрилл спряжений (kind 'conj'): ось — форма глагола (presente/
   *  pasado/imperativos) */
  conjAxis?: import('./conj').ConjAxis
  /** Лицо/род варианта (императивные оси — форма одна, лица нет) */
  conjPerson?: import('./conj').ConjPerson
  /** Способ ответа: набрать / сказать / выбрать (settings.conjMode) */
  conjMode?: import('./conj').ConjAnswerMode
  /** У совершенных видов «настоящее» — будущее (скажу/скажешь):
   *  подпись оси в карточке меняется на «Futuro» */
  conjFuture?: boolean

  /** Допустимые варианты написания */
  altTypeAnswers?: string[]
}

/** Перемешать массив (Fisher–Yates) */
export function shuffle<T>(arr: T[], rand: () => number = Math.random): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Убрать пунктуацию для плиток сборки фразы. «—» тоже не плитка:
 *  «Папа — врач» (t-np-prof-ser) собирается из «Папа»+«врач» —
 *  серая тире-плитка ломала цветной режим (жалоба волны 6) */
function stripPunct(s: string): string[] {
  return s
    .replace(/[¿?¡!.,—]/g, '')
    .split(/\s+/)
    .filter(Boolean)
}

// ============================================================
// «Уже выучил»: слово или фраза попадаются реже (не исчезают)
// ============================================================






// ============================================================
// «Нравится» / «не нравится» — личная реакция на фразу
// ============================================================




/**
 * Слово пригодно для «Активного перевода» (ES → RU вводом):
 * многословные формулы («дайте, пожалуйста») вводить нельзя.
 */
export function typeableWord(w: Word): boolean {
  return !w.ru.includes(' ') && !w.ru.includes(',')
}

/**
 * Пул слов ОБЩЕЙ практики — закрепление уже встречавшегося материала.
 */
export function practicePool(progress: Progress, maxLesson = LESSONS.length): Word[] {
  const known = knownSet(progress)
  const touched = (w: Word) => {
    const wp = progress.words[w.id]
    return !!wp && (wp.correct > 0 || wp.wrong > 0)
  }
  const inProgress = ALL_WORDS.filter(
    (w) => !known.has(w.id) && touched(w) && w.lesson <= maxLesson,
  )
  const review = ALL_WORDS.filter((w) => known.has(w.id))
  return [...shuffle(inProgress), ...shuffle(review)]
}

/** Есть ли материал для общей практики */
export function hasPracticeMaterial(progress: Progress): boolean {
  return practicePool(progress).length > 0
}

/**
 * Входной урок обучения: первый урок, в котором есть невыученные слова.
 * Когда встречавшегося материала ещё нет (новичок открыл практику из
 * нижней панели), сессия стартует по словам этого урока — так практика
 * не превращается в глухой тупик из заблокированных плиток: первые же
 * ответы пишут прогресс и открывают общую практику.
 * 0 — словарь пройден целиком (такого не бывает: тогда есть материал).
 */
export function entryLesson(progress: Progress): number {
  const known = knownSet(progress)
  for (const lesson of LESSONS) {
    if (wordsByLesson(lesson.number).some((w) => !known.has(w.id))) {
      return lesson.number
    }
  }
  return 0
}

/** Порог малого пула практики: при меньшем числе слов меню показывает
 *  подсказку «завершите lección» (равен длине сессии по умолчанию) */
export const PRACTICE_HINT_THRESHOLD = 10

/**
 * Подсказка меню практики: пул мал — вернуть счётчик и входной урок,
 * который его пополнит. null — пула достаточно, пула нет совсем
 * (новичок: показывается подсказка входного урока) или весь словарь
 * пройден. «Слово в пуле» — встречавшийся или изученный
 */
export function practiceHint(
  progress: Progress,
  threshold: number = PRACTICE_HINT_THRESHOLD,
): { count: number; lesson: number } | null {
  const count = practicePool(progress).length
  if (count === 0 || count >= threshold) return null
  const lesson = entryLesson(progress)
  if (!lesson) return null
  return { count, lesson }
}

/** Минимальная длина адаптивной сессии (P2): при пуле меньше шести
 *  слов сессия всё равно содержит шесть упражнений — второй круг
 *  «мешка» по тем же словам, а не обрыв после трёх вопросов */
export const SESSION_MIN_LENGTH = 6

/**
 * Длина сессии по размеру пула (P2, адаптивная длина; зеркало vamos).
 * Раньше сессия была всегда 10 вопросов: при пуле 3–8 слов половина
 * вопросов — искусственные повторы. Теперь при малом пуле сессия
 * равна пулу (минимум 6): пользователь честно проходит все доступные
 * слова по разу, рекомендация «завершите lección M» — на итогах (P3).
 *
 * Считаются УНИКАЛЬНЫЕ слова пула: pickPool в режиме урока и слабых
 * слов дублирует недоученные — дубль не должен удлинять сессию.
 *
 * «Practicar las débiles» (?pool=weak) передаёт max = длина списка:
 * сессия проходит ВЕСЬ список слабых слов по одному разу («мешок без
 * возврата»), без среза (запрос пользователя: тренировка должна
 * использовать все слова из списка «Palabras débiles»; каждый верный
 * ответ снимает слово со слабых сразу — recordAnswer).
 */
export function sessionLength(
  progress: Progress,
  opts: { lesson?: number; pool?: Word[]; maxLesson?: number; conj?: boolean } = {},
  max: number = PRACTICE_HINT_THRESHOLD,
): number {
  // Дрилл «Conjugaciones» в уроке без глаголов (словарные волны без
  // новой грамматики): реальный пул — встречавшиеся глаголы до урока
  // (conjDrillPool), а не пара слов урока — иначе сессия сжималась
  // до минимума
  const pool = opts.conj
    ? conjDrillPool(progress, opts)
    : pickPool(progress, opts.lesson, opts.pool, opts.maxLesson)
  const unique = new Set(pool.map((w) => w.id)).size
  if (unique >= max) return max
  return Math.max(SESSION_MIN_LENGTH, unique)
}

/** Направление теста-выбора: видишь испанский → русский («es-ru») или наоборот */
type WordChoiceDir = 'es-ru' | 'ru-es'

/** Русское слово БЕЗ ударений — для показа в режиме практики: метки
 *  ударения (смея́ться) — обучающий разбор в карточке слова, в
 *  упражнениях они только шумят (просьба пользователя) */
const ruPlain = (w: Word): string => stripAccent(w.ruAccent ?? w.ru)

/** Отвлекающие той же части речи, не дальше фронтира пользователя */
function distractorCandidates(
  word: Word,
  all: Word[],
  maxLesson?: number,
  known?: Set<string>,
): Word[] {
  const samePos = all.filter((w) => w.pos === word.pos && w.id !== word.id)
  if (maxLesson === undefined) return samePos
  const upTo = samePos.filter((w) => w.lesson <= maxLesson)
  const allowed = upTo.filter(
    (w) => w.pos !== 'question' || (known?.has(w.id) ?? false),
  )
  if (allowed.length >= 3) return allowed
  if (upTo.length >= 3) return upTo
  return samePos
}

/** Упражнение «выбор варианта» по слову */
export function wordChoiceExercise(
  word: Word,
  all: Word[],
  dir: WordChoiceDir,
  rand: () => number = Math.random,
  maxLesson?: number,
  known?: Set<string>,
): Exercise {
  const esRu = dir === 'es-ru'
  // es-ru: видишь испанский глосс → выбери русское слово (кириллица)
  // ru-es: видишь русское слово → выбери испанский перевод (родной)
  // Отвлекающие — той же части речи, без дубликатов. Русские варианты
  // — без ударений (ruPlain)
  const answer = esRu ? ruPlain(word) : word.es
  const seen = new Set([answer])
  const distractors: string[] = []
  const notes: Record<string, string> = {}
  for (const w of shuffle(distractorCandidates(word, all, maxLesson, known), rand)) {
    const opt = esRu ? ruPlain(w) : w.es
    if (seen.has(opt)) continue
    seen.add(opt)
    distractors.push(opt)
    notes[opt] = esRu ? `es «${w.es}»` : `es «${ruPlain(w)}»`
    if (distractors.length === 3) break
  }
  const options = shuffle([answer, ...distractors], rand)
  const answerIndex = options.findIndex((o) => o === answer)
  return {
    kind: 'choice',
    questionEs: esRu ? word.es : undefined,
    questionRu: esRu ? undefined : ruPlain(word),
    // es-ru: правильный русский ответ — для озвучки после проверки
    answerRu: esRu ? ruPlain(word) : undefined,
    answerEs: esRu ? undefined : word.es,
    options,
    answerIndex,
    wordIds: [word.id],
    explanation: `${ruPlain(word)} — ${word.es}`,
    tip: WORD_TIPS[word.id] ?? autoWordTip(word),
    optionNotes: notes,
  }
}

/** Упражнение «выбор варианта» по фразе: русская фраза → испанский перевод */
export function phraseChoiceExercise(
  fill: Fill,
  templateId: string,
  kind: 'aff' | 'neg' | 'yesno' | 'qw',
  rand: () => number = Math.random,
): Exercise {
  const t = allTemplates().find((t) => t.id === templateId)!
  const ru = t.render(fill, kind)
  const es = t.es(fill, kind)
  const distractors: string[] = []
  for (let i = 0; i < 10 && distractors.length < 3; i++) {
    const f2 = sampleFill(t, new Set(Object.values(fill).filter((v): v is Word => !!v && typeof v === 'object' && 'id' in v).map((w) => w.id)), rand)
    if (!f2) continue
    const es2 = t.es(f2, kind)
    if (es2 !== es && !distractors.includes(es2)) distractors.push(es2)
  }
  const options = shuffle([es, ...distractors], rand)
  const answerIndex = options.findIndex((o) => o === es)
  const wordIds = Object.values(fill)
    .filter((v): v is Word => !!v && typeof v === 'object' && 'id' in v)
    .map((w) => w.id)
  return {
    kind: 'choice',
    questionRu: stripAccent(ru),
    options,
    answerIndex,
    wordIds,
    phraseKey: phraseKey(t.id, [0], kind),
    explanation: `${stripAccent(ru)} — ${es}`,
    tip: phraseTip(templateId),
  }
}

/**
 * Упражнение «аудио с фразой» (зеркало vamos): услышать ЦЕЛУЮ русскую
 * фразу и выбрать правильный перевод на испанский. Текст фразы
 * показывается после проверки (аудио-карточка практики), после ответа
 * фразу можно повторить вслух за микрофоном. Отвлекающие варианты —
 * переводы других заполнений того же шаблона, у каждого пояснение
 * «es «фраза»». null — если не набралось трёх отвлекающих: на бедном
 * материале вызывающий откатывается на аудио по слову.
 */
export function phraseAudioExercise(
  fill: Fill,
  templateId: string,
  kind: 'aff' | 'neg' | 'yesno' | 'qw',
  known: Set<string>,
  rand: () => number = Math.random,
): Exercise | null {
  const t = allTemplates().find((x) => x.id === templateId)!
  const ru = t.render(fill, kind)
  const es = t.es(fill, kind)
  // Отвлекающие — переводы других заполнений ТОГО ЖЕ шаблона:
  // правдоподобные, отличаются какой-то деталью (субъект, объект,
  // место). Сначала близкие варианты — те же слова, другие формы и
  // детали («твой студент» / «твои студенты»), затем любые заполнения
  // шаблона из изученного материала — три различных перевода
  // набираются надёжно
  const ownIds = new Set(
    Object.values(fill)
      .filter((v): v is Word => !!v && typeof v === 'object' && 'id' in v)
      .map((w) => w.id),
  )
  const distractors: string[] = []
  const notes: Record<string, string> = {}
  for (const scope of [ownIds, known]) {
    for (let i = 0; i < 8 && distractors.length < 3; i++) {
      const f2 = sampleFill(t, scope, rand)
      if (!f2) continue
      const es2 = t.es(f2, kind)
      if (es2 === es || distractors.includes(es2)) continue
      distractors.push(es2)
      notes[es2] = `es «${stripAccent(t.render(f2, kind))}»`
    }
    if (distractors.length === 3) break
  }
  if (distractors.length < 3) return null
  const options = shuffle([es, ...distractors], rand)
  const answerIndex = options.findIndex((o) => o === es)
  const wordIds = Object.values(fill)
    .filter((v): v is Word => !!v && typeof v === 'object' && 'id' in v)
    .map((w) => w.id)
  return {
    kind: 'audio',
    questionRu: stripAccent(ru),
    questionEs: es,
    speak: stripAccent(ru),
    options,
    answerIndex,
    wordIds,
    phraseKey: phraseKey(t.id, [0], kind),
    explanation: `${stripAccent(ru)} — ${es}`,
    tip: phraseTip(templateId),
    optionNotes: notes,
  }
}

/** Оценка ширины плитки в пикселях (кириллица чуть шире латиницы) */
export function tileWidthPx(w: string): number {
  return w.length * 9 + 26
}

/**
 * Лишние слова-дистракторы для сборки: русские слова, виденные
 * пользователем, которых нет в ответе. Пул ограничен шириной двух строк.
 */
export function buildDistractors(
  answerTiles: string[],
  maxLesson: number,
  rand: () => number,
  known?: Set<string>,
): string[] {
  const n = answerTiles.length <= 3 ? 4 : 5
  const MIN = 2
  const TWO_ROW_BUDGET = 2 * 344
  const used = new Set(answerTiles.map((w) => w.toLowerCase()))
  let widthSum = answerTiles.reduce((s, w) => s + tileWidthPx(w), 0)
  const taken = new Set<string>()
  const out: string[] = []
  const tryPush = (ru: string): boolean => {
    if (/\s/.test(ru)) return false
    const key = ru.toLowerCase()
    if (used.has(key) || taken.has(key) || /[¿?¡!.,]/.test(key)) return false
    const w = tileWidthPx(key)
    if (out.length >= MIN && widthSum + w > TWO_ROW_BUDGET) return false
    taken.add(key)
    widthSum += w
    out.push(key)
    return true
  }
  const seen = new Set<string>()
  const isQw = (w: Word) => w.pos === 'question'
  const pools = [
    ALL_WORDS.filter(
      (w) =>
        w.lesson <= maxLesson &&
        (!known || known.has(w.id)) &&
        (!isQw(w) || (known?.has(w.id) ?? false)),
    ),
    ALL_WORDS.filter((w) => !isQw(w) || (known?.has(w.id) ?? false)),
  ]
  for (const pool of pools) {
    for (const w of shuffle(pool, rand)) {
      if (out.length >= n) return out
      if (seen.has(w.id)) continue
      seen.add(w.id)
      tryPush(w.ru)
    }
  }
  return out
}

/**
 * Подлежащие, опустимые В ПИСЬМЕ: в русском, как и в испанском,
 * подлежащее-местоимение обычно опускается: форма глагола уже говорит,
 * кто действует («Хочу кофе» = «Я хочу кофе»). Он/она/они в письме
 * не даются: «пишет» без подлежащего неоднозначно (кто? он или она?)
 * — в РЕЧИ опущение прощается (см. pronounDroppedVariants).
 */
const DROPPABLE_SUBJECTS = new Set(['p-ya', 'p-ty', 'p-my', 'p-vy'])

/** Подлежащие, опустимые В РЕЧИ: плюс неоднозначные он/она/они —
 *  по-русски местоимение при глаголе часто вовсе не произносится,
 *  смысл ясен из глагола и испанского промпта */
const SPEECH_DROPPABLE_SUBJECTS = new Set([...DROPPABLE_SUBJECTS, 'p-on', 'p-ona', 'p-oni'])

/** Первое вхождение каждой строки (порядок сохранён): вариант без
 *  местоимения и alt-вариант шаблона могут совпасть — дубликат в
 *  списке кандидатов безвреден, но лишний */
function dedupeStable(arr: string[]): string[] {
  return [...new Set(arr)]
}

/**
 * Варианты фразы с опущенным подлежащим-местоимением.
 *
 * Обычный режим (набор с клавиатуры, сборка из плиток) — только
 * однозначные формы (я/ты/мы/вы); «пишет» без «он» в письме не
 * поощряем. Режим speech (микрофон «Di la frase») — ЛЮБОЕ
 * подлежащее: пропущенное местоимение не отменяет верный ответ.
 */
function pronounDroppedVariants(fill: Fill, answerTiles: string[], speech = false): string[] {
  const out: string[] = []
  for (const val of Object.values(fill)) {
    const w = val as Word
    if (
      !w ||
      typeof w !== 'object' ||
      !('id' in w) ||
      w.pos !== 'pronoun' ||
      !(speech ? SPEECH_DROPPABLE_SUBJECTS : DROPPABLE_SUBJECTS).has(w.id)
    ) {
      continue
    }
    const lower = w.ru.toLowerCase()
    const idx = answerTiles.findIndex((t) => t.toLowerCase() === lower)
    if (idx >= 0) {
      out.push(
        [...answerTiles.slice(0, idx), ...answerTiles.slice(idx + 1)]
          .join(' ')
          .toLowerCase(),
      )
    }
  }
  return out
}

// ============================================================
// Поэтапная сборка («Palabras por pasos»)
// ============================================================

/** Все русские формы слова в НОРМАЛИЗОВАННОМ виде (tileKey: без
 *  ударения, нижний регистр, ё → е): базовая форма, падежные формы
 *  существительного, спряжения глагола, род/число прилагательного,
 *  косвенные формы местоимения (меня, мне, у меня), согласованные
 *  формы определителя (моего, этой, этих), множественное число.
 *  Нормализация обязана совпадать с tileKey плиток — раньше плитки
 *  с ударением («дела́») не находили словарную форму («дела») и
 *  оставались бесцветными */
export function wordForms(w: Word): string[] {
  const out = [w.ru]
  if (w.ruAccent) out.push(stripAccent(w.ruAccent))
  if (w.pos === 'noun') {
    const anim = w.animate ?? (w.nounClass === 'person' || w.nounClass === 'family' || w.nounClass === 'animal')
    for (const cas of RU_CASES as RuCase[]) {
      // Составные («дни рождения», «испанского языка»): плитки сборки —
      // ОТДЕЛЬНЫЕ слова, падежные формы тоже делим на токены — иначе
      // «испанского» оставалась бы бесцветной
      const pushForm = (f: string): void => {
        out.push(f)
        if (f.includes(' ')) out.push(...f.split(' '))
      }
      if (!w.pluralOnly) pushForm(ruNounForm(w, cas, 'sg'))
      // plCases у singularOnly («чай» → «десять чаёв» в заказе) — формы
      // счёта обязаны находить роль, иначе плитка «чаёв» бесцветная
      if (!w.singularOnly || w.plCases) pushForm(ruNounForm(w, cas, 'pl'))
    }
    void anim
  }
  if (w.verb) {
    out.push(...Object.values(w.verb.forms))
    // Будущее совершенного вида (FUT_RU_PERF, урок 25): «куплю»,
    // «прочитаем» — плитки совершенного будущего получают роль глагола
    out.push(...(FUT_RU_PERF[w.id] ?? []))
    // Прошедшее время (A2-шаблоны: «Вчера он ел»): формы м/ж/ср + мн.ч.
    // — плитки прошедшего получают роль глагола
    for (const g of ['m', 'f', 'n'] as const) {
      out.push(ruVerbPast(w, g, 'sg'))
    }
    out.push(ruVerbPast(w, 'm', 'pl'))
    // Императив (уроки 14/24/33): impT/impNegT/impVy/impNegVy живут
    // отдельными полями с ударением («смотри́») — tileKey дальше снимает
    // ударения. Без них плитки «смотри», «смотрите» не находили слово-
    // глагол и не красились как глаголы (аудит фраз)
    if (w.verb.impT) out.push(w.verb.impT)
    if (w.verb.impNegT) out.push(w.verb.impNegT)
    if (w.verb.impVy) out.push(w.verb.impVy)
    if (w.verb.impNegVy) out.push(w.verb.impNegVy)
  }
  if (w.adj) {
    out.push(w.adj.m, w.adj.f, w.adj.n, w.adj.pl)
    // Косвенные формы прилагательного («читаю интересную книгу»,
    // «большого дома») — плитки прилагательного при ДОПОЛНЕНИИ
    // (волна 7, t-np-v-obj-adj) тоже получают роль прилагательного
    for (const cas of RU_CASES as RuCase[]) {
      for (const g of ['m', 'f', 'n'] as const) {
        for (const number of ['sg', 'pl'] as const) {
          for (const anim of [true, false]) {
            const f = ruAdjForm(w.adj, cas, g, number, anim)
            if (f) out.push(f)
          }
        }
      }
    }
  }
  // Сравнительная степень A2 («дороже», «новее») — плитка шаблона сравнения
  if (w.ruComp) out.push(w.ruComp)
  // Предикативные формы («нужен/нужна/нужны» от «нужно») — плитки
  // шаблона «Мне нужен врач» получают роль слова «нужно»
  if (w.ruPredForms) out.push(...w.ruPredForms)
  // Родовые формы числительных 1/2 (одна/одно, две — «У неё две сумки»)
  if (w.numValue !== undefined) out.push(ruNumberForm(w, 'm'), ruNumberForm(w, 'f'), ruNumberForm(w, 'n'))
  if (w.nounPlural) out.push(w.nounPlural)
  if (w.pronoun) {
    out.push(w.pronoun.gen, w.pronoun.dat, w.pronoun.acc)
    // hasForm — ДВА слова («у них»): в сборке они идут отдельными
    // плитками («У них есть кофе?»), индексируем и по отдельности
    if (w.pronoun.hasForm) {
      out.push(w.pronoun.hasForm, ...w.pronoun.hasForm.split(/\s+/))
    }
  }
  if (w.det) {
    out.push(w.det.forms.m, w.det.forms.f, w.det.forms.n, w.det.forms.pl)
    for (const c of Object.values(w.det.cases ?? {})) out.push(c.m, c.f, c.pl)
  }
  // Многословные фразы-формулы («до́брый день», «дайте, пожалуйста»):
  // плитки сборки — ОТДЕЛЬНЫЕ слова без пунктуации, поэтому делим
  // фразу по всем не-буквенным символам (запятая, пробел) — иначе
  // «дайте,» не находила плитку «дайте» и та оставалась бесцветной
  if (w.pos === 'phrase') out.push(...w.ru.split(/[^\p{L}\p{M}-]+/u))
  // Многословные маркеры A2 («на прошлой неделе», «вчера вечером») —
  // одна ось-плитка, но в сборке делятся на отдельные слова: индексируем
  // и по частям, иначе «прошлой» оставалась бы бесцветной
  if (w.ru.includes(' ')) out.push(...w.ru.split(/[^\p{L}\p{M}-]+/u))
  // императивные поля у большинства глаголов пусты — отфильтровать ДО map
  return out.filter((s): s is string => !!s).map(tileKey).filter(Boolean)
}

/** Индекс «форма слова → слова» (строится лениво один раз) */
let FORM_INDEX: Map<string, Word[]> | null = null
function formIndex(): Map<string, Word[]> {
  if (FORM_INDEX) return FORM_INDEX
  const idx = new Map<string, Word[]>()
  for (const w of ALL_WORDS) {
    for (const f of wordForms(w)) {
      const list = idx.get(f)
      if (list) list.push(w)
      else idx.set(f, [w])
    }
  }
  FORM_INDEX = idx
  return idx
}

/** Плитки-кандидаты для каждой позиции ответа (поэтапный режим) */
export function buildStages(
  answerTiles: string[],
  fill: Fill,
  maxLesson: number,
  rand: () => number = Math.random,
  known?: Set<string>,
): string[][] {
  const answer = answerTiles.map((w) => w.toLowerCase())
  /** Нормализованные токены для сопоставления со словарём (без ударения):
   *  плитка «дела́» обязана найти форму «дела» */
  const keys = answerTiles.map(tileKey)
  const source: (Word | null)[] = answer.map(() => null)
  const claimed = new Set<string>()
  for (let k = 0; k < answer.length; k++) {
    const token = keys[k]!
    const free = Object.values(fill).filter(
      (v): v is Word => !!v && typeof v === 'object' && 'id' in v && !claimed.has(v.id),
    )
    const match = free.find((w) => wordForms(w).includes(token))
    if (match) {
      source[k] = match
      claimed.add(match.id)
    } else {
      source[k] = formIndex().get(token)?.[0] ?? null
    }
  }
  const isQw = (w: Word) => w.pos === 'question'
  const allowed = (w: Word) => w.lesson <= maxLesson && (!isQw(w) || (known?.has(w.id) ?? false))
  return answer.map((target, k) => {
    const src = source[k]
    const token = keys[k]!
    const usedBefore = keys.slice(0, k)
    const remaining = keys.slice(k + 1)
    /** Сравнения — по нормализованным ключам (без ударения):
     *  формы «дела́» и «дела» — одно и то же слово шага */
    const allowedDistractor = (w: string) => {
      const wk = tileKey(w)
      return wk !== token && (remaining.includes(wk) || !usedBefore.includes(wk))
    }
    const pools: string[][] = []
    if (src) pools.push(shuffle(wordForms(src).filter((f) => f !== token), rand))
    const posList: PartOfSpeech[] = !src
      ? []
      : src.pos === 'pronoun'
        ? ['pronoun', 'possessive']
        : src.pos === 'possessive'
          ? ['possessive', 'pronoun']
          : [src.pos]
    if (posList.length) {
      pools.push(
        shuffle(
          ALL_WORDS.filter(
            (w) => posList.includes(w.pos) && w.id !== src?.id && allowed(w),
          ).map((w) => w.ru.toLowerCase()),
          rand,
        ),
      )
    }
    pools.push(
      shuffle(ALL_WORDS.filter((w) => allowed(w)).map((w) => w.ru.toLowerCase()), rand),
    )
    const poolWords = [target]
    const taken = new Set([token])
    outer: for (const pool of pools) {
      for (const w of pool) {
        if (poolWords.length >= 5) break outer
        if (/\s/.test(w) || /[¿?¡!.,]/.test(w)) continue
        if (taken.has(tileKey(w)) || !allowedDistractor(w)) continue
        taken.add(tileKey(w))
        poolWords.push(w)
      }
    }
    return shuffle(poolWords, rand)
  })
}

/** Литеральные слова шаблонов, которых нет в словаре (погодные
 *  предикаты «дует», «идёт» — вписаны прямо в render): их роль для
 *  цветного режима задаём вручную, иначе плитки оставались бы без цвета */
const LITERAL_TILE_POS: Record<string, PartOfSpeech> = {
  'дует': 'verb',
  'идет': 'verb',
  // Фиксированные формы прошедшего в A2-шаблонах (не из заполнения):
  // «Где ты был», «Вчера шёл дождь», «У меня болит голова»,
  // «Сколько стоил билет»
  'был': 'verb', 'была': 'verb', 'было': 'verb', 'были': 'verb',
  'делал': 'verb', 'делала': 'verb',
  'шел': 'verb',
  'болит': 'verb', 'болят': 'verb',
  'стоил': 'verb', 'стоила': 'verb', 'стоило': 'verb', 'стоили': 'verb',
  // Волна 2: будущее «буду + инф» и вопрос «Во сколько?» (частица «во»
  // литеральная, «сколько» — словарная); «в N часа/часов» — часы
  'буду': 'verb', 'будешь': 'verb', 'будет': 'verb',
  'будем': 'verb', 'будете': 'verb', 'будут': 'verb',
  'во': 'question',
  'час': 'noun', 'часа': 'noun', 'часов': 'noun',
  // Волна 3 (страны): литеральный предлог «Я из России» и вопрос
  'из': 'preposition',
  // Волна B2 (глаголы с предлогами): «Это зависит от времени» —
  // «от» не словарное слово (падеж живёт в prepCases глагола)
  'от': 'preposition',
  'откуда': 'question',
  // Императив (t-imper-*): формы в данных глаголов, но в плитки
  // попадают как литералы render; «сюда» — направление, «никого» —
  // отрицательное местоимение (t-pron-nadie)
  'смотри': 'verb', 'слушай': 'verb', 'читай': 'verb', 'говори': 'verb',
  'иди': 'verb', 'ходи': 'verb',
  // вежливый императив «вы» (t-imper-vy-*)
  'смотрите': 'verb', 'слушайте': 'verb', 'читайте': 'verb',
  'говорите': 'verb', 'идите': 'verb', 'ходите': 'verb',
  'сюда': 'adverb',
  'никого': 'pronoun',
  // Волна 4 тем (зеркало vamos e06a8de): «уже + время» (t-desde-hace)
  // и «такой же …, как» (t-compar-tan-como) — литералы render,
  // слов «уже»/«такой» в словаре нет («как» — qw-kak, индекс знает)
  'уже': 'adverb',
  'такой': 'adjective', 'такая': 'adjective', 'такое': 'adjective',
  'же': 'conjunction',
  // «плыть» для корабля в t-transport (RU_SWIM_FORMS): словарного
  // глагола «плыть» нет, формы вписаны в шаблон
  'плыву': 'verb', 'плывешь': 'verb', 'плывет': 'verb',
  'плывем': 'verb', 'плывете': 'verb', 'плывут': 'verb',
  // «Выключите свет» (ph-vykliuchite): слова «свет» в словаре нет,
  // но это очевидное существительное (аудит фраз)
  'свет': 'noun',
  // Волна 5 (P4): «уже + прошедшее» отрицание (t-past-uzhe);
  // «каждый день» (t-kazhdyy-den): «день» — словарного слова нет,
  // «каждый» — a-kazhdyy (индекс форм знает), «день» — литерал
  'еще': 'adverb',
  'день': 'noun',
  'каждый': 'adjective', 'каждая': 'adjective', 'каждое': 'adjective',
  'другой': 'adjective', 'другая': 'adjective', 'другое': 'adjective',
  'нужен': 'adverb', 'нужна': 'adverb', 'нужно': 'adverb',
  // Поздравления (t-novyy-god / t-cumple / t-zhelat): «С + твор.п.» —
  // литералы render; «рождения» — словарного отдельного слова нет
  'новым': 'adjective', 'новым годом': 'noun',
  'годом': 'noun', 'днем': 'noun', 'рождения': 'noun',
  'с': 'preposition', 'счастья': 'noun', 'здоровья': 'noun',
  // Волна 6 (P4): календарь и разговорные конструкции
  'куда': 'question', 'который': 'adjective', 'какая': 'adjective',
  'минус': 'adverb', 'надо': 'adverb',
  'в': 'preposition', 'по': 'preposition', 'это': 'pronoun',
  'собираюсь': 'verb', 'собираешься': 'verb', 'собирается': 'verb',
  'собираемся': 'verb', 'собираетесь': 'verb', 'собираются': 'verb',
  // Волна 9 (уроки 80–84, зеркала 76–80 vamos): условное «бы»
  // («Мне хотелось бы», «следовало бы») и идиома «домой» —
  // литералы render, словарных слов нет
  'хотелось': 'verb', 'бы': 'conjunction', 'следовало': 'verb',
  'домой': 'adverb',
}

// ============================================================
// Страховка цветного режима: переключатель красит КАЖДУЮ плитку,
// для которой словарь знает роль. tilePosMap привязан к заполнению
// шаблона (fill) — редкие формы и литеральные слова могли
// проскочить мимо; здесь — НОРМАЛИЗОВАННЫЙ индекс всего словаря
// (tileKey: без ударения, е вместо ё), строится лениво один раз.
// ============================================================
let POS_FALLBACK_INDEX: Map<string, PartOfSpeech> | null = null
function posFallbackIndex(): Map<string, PartOfSpeech> {
  if (POS_FALLBACK_INDEX) return POS_FALLBACK_INDEX
  const idx = new Map<string, PartOfSpeech>()
  for (const w of ALL_WORDS) {
    for (const f of wordForms(w)) {
      const k = tileKey(f)
      if (k && !idx.has(k)) idx.set(k, w.pos)
    }
  }
  POS_FALLBACK_INDEX = idx
  return idx
}

/** Роль плитки по всему словарю (без привязки к заполнению шаблона):
 *  форма → часть речи; литеральные слова шаблона — из LITERAL_TILE_POS */
export function resolveTilePos(tile: string): PartOfSpeech | undefined {
  const key = tileKey(tile)
  const pos = posFallbackIndex().get(key)
  if (pos) return pos
  return LITERAL_TILE_POS[key]
}

/** Роль слова для каждой плитки (цветовое кодирование «Construir») */

/** Императивные плитки бытовых формул (ph-dayte/ph-polozhite/…): формула
 *  даёт всей фразе роль «phrase» (нейтральный серый), но «дайте»,
 *  «положите», «включите», «выключите», «говори(те)» — глаголы в
 *  императиве, красим как глагол (аудит фраз). «Медленнее» — наречие
 *  при них. Остальные слова формулы («пожалуйста», «сюда») остаются
 *  без изменений */
const IMPERATIVE_TILE_POS: Record<string, PartOfSpeech> = {
  'дайте': 'verb',
  'положите': 'verb',
  'включите': 'verb',
  'выключите': 'verb',
  'говори': 'verb',
  'говорите': 'verb',
  'медленнее': 'adverb',
}

function tilePosMap(
  answerTiles: string[],
  distractors: string[],
  fill: Fill,
): Record<string, PartOfSpeech> | undefined {
  const map: Record<string, PartOfSpeech> = {}
  const claimed = new Set<string>()
  const fillWords = Object.values(fill).filter(
    (v): v is Word => !!v && typeof v === 'object' && 'id' in v,
  )
  const resolve = (tile: string): { pos: PartOfSpeech } | undefined => {
    const key = tileKey(tile)
    // Словарное слово ВАЖНЕЕ формулы: токен формулы («вы», «сколько»,
    // «добрый», «мне», «понимаю») обязан краситься ролью реального
    // слова, а не серым «phrase» — иначе в формулах («Вы не могли бы
    // мне помочь», «Сколько это стоит», «Добрый день») почти все
    // плитки серые и цветовой режим бесполезен (жалоба пользователя:
    // «раскрашивается только слово „нет“» — единственное наречие
    // среди серых токенов). Формулы без словарного владельца
    // («пожалуйста», «спасибо») остаются нейтрально-серыми
    const real = formIndex().get(key)?.find((w) => w.pos !== 'phrase')
    if (real) return real
    const free = fillWords.find((w) => !claimed.has(w.id) && wordForms(w).includes(key))
    if (free) {
      claimed.add(free.id)
      return free
    }
    const hit = formIndex().get(key)?.[0]
    if (hit) return hit
    const pos = LITERAL_TILE_POS[key]
    return pos ? { pos } : undefined
  }
  for (const tile of [...answerTiles, ...distractors]) {
    const key = tileKey(tile)
    if (map[key]) continue
    const w = resolve(tile)
    // императивная плитка бытовой формулы — глагол, не «формула»
    const pos = IMPERATIVE_TILE_POS[key] ?? w?.pos
    if (pos) map[key] = pos
  }
  // Второй проход — страховка цветного режима: плитки, не найденные
  // по заполнению или индексу форм (литеральные слова шаблона,
  // редкие формы), разрешаются по ВСЕМУ словарю (resolveTilePos).
  // Плитка без роли осталась бы «серой» — переключатель цвета
  // обязан красить все словарные слова упражнения
  for (const tile of [...answerTiles, ...distractors]) {
    const key = tileKey(tile)
    if (map[key]) continue
    const pos = resolveTilePos(tile)
    if (pos) map[key] = pos
  }
  return Object.keys(map).length ? map : undefined
}

/** Упражнение «сборка фразы из плиток» (русская фраза) */
export function buildExercise(
  fill: Fill,
  templateId: string,
  kind: 'aff' | 'neg' | 'yesno' | 'qw',
  rand: () => number = Math.random,
  maxLesson: number = LESSONS.length,
  known?: Set<string>,
  staged = false,
): Exercise {
  const t = allTemplates().find((t) => t.id === templateId)!
  const ru = t.render(fill, kind)
  // Плитки без ударений — в режиме практики русские слова показываются
  // без меток (транскрипция ниже всё равно ставит ударение по словарю)
  const answerTiles = stripPunct(ru).map(stripAccent)
  const distractors = buildDistractors(answerTiles, maxLesson, rand, known)
  // Плитки в нижнем регистре: заглавная буква выдавала бы начало фразы
  const tiles = shuffle(
    [...answerTiles, ...distractors].map((w) => w.toLowerCase()),
    rand,
  )
  const wordIds = Object.values(fill)
    .filter((v): v is Word => !!v && typeof v === 'object' && 'id' in v)
    .map((w) => w.id)
  // Допустимые отклонения от эталона: alt-порядки слов шаблона
  // («Дайте, пожалуйста, рис» = «Дайте рис, пожалуйста») + сборка
  // с опущенным подлежащим-местоимением. Без дубликатов и без повтора эталона
  const mainKey = answerTiles.map((w) => w.toLowerCase()).join(' ')
  const altAnswers = [
    ...pronounDroppedVariants(fill, answerTiles),
    ...(t.alt ? t.alt(fill, kind) : []).map((s) => stripPunct(s).join(' ').toLowerCase()),
  ].filter((a, i, arr) => a !== '' && a !== mainKey && arr.indexOf(a) === i)
  const stages = staged ? buildStages(answerTiles, fill, maxLesson, rand, known) : undefined
  const tileWords = tilePosMap(answerTiles, distractors, fill)
  return {
    kind: 'build',
    questionEs: t.es(fill, kind),
    tiles,
    answerTiles,
    ...(stages ? { stages } : {}),
    ...(tileWords ? { tileWords } : {}),
    altAnswers: altAnswers.length ? altAnswers : undefined,
    hint: t.es(fill, kind),
    options: [],
    answerIndex: -1,
    wordIds,
    phraseKey: phraseKey(t.id, [0], kind),
    explanation: stripAccent(ru),
    tip: phraseTip(templateId),
  }
}

/**
 * «Di la frase» (kind 'say'): произнести фразу голосом. Промпт —
 * испанская фраза (что сказать), эталон — русская (распознаётся
 * микрофоном, ru-RU). Отбор материала тот же, что у «Construir»
 * (см. makeExercise), но вместо плиток — микрофон (Web Speech API)
 * и нечёткая сверка (shared/speech.ts, язык 'ru'). Браузер без
 * распознавания (Firefox) — запасной путь «набрать кириллицей»:
 * typeAnswer/altTypeAnswers как в «Traducción activa».
 */
export function sayExercise(
  fill: Fill,
  templateId: string,
  kind: 'aff' | 'neg' | 'yesno' | 'qw',
  rand: () => number = Math.random,
  maxLesson: number = LESSONS.length,
  known?: Set<string>,
): Exercise {
  const t = allTemplates().find((x) => x.id === templateId)!
  const ru = t.render(fill, kind)
  const answerTiles = stripPunct(ru).map(stripAccent)
  const wordIds = Object.values(fill)
    .filter((v): v is Word => !!v && typeof v === 'object' && 'id' in v)
    .map((w) => w.id)
  // Допустимые отклонения от эталона: alt-порядки слов шаблона
  // («Дайте, пожалуйста, рис» = «Дайте рис, пожалуйста») + опущенное
  // подлежащее-местоимение. Для МИКРОФОНА опущенным может быть ЛЮБОЕ
  // подлежащее — по-русски местоимение при глаголе часто вовсе не
  // произносится («Где работает?» = «Где он работает?»); пропущенное
  // местоимение не отменяет верный ответ. Без дубликатов и без повтора
  // эталона
  const mainKey = answerTiles.map((w) => w.toLowerCase()).join(' ')
  const altAnswers = [
    ...pronounDroppedVariants(fill, answerTiles, true),
    ...(t.alt ? t.alt(fill, kind) : []).map((s) => stripPunct(s).join(' ').toLowerCase()),
  ].filter((a, i, arr) => a !== '' && a !== mainKey && arr.indexOf(a) === i)
  // Набор с клавиатуры (Firefox): только однозначные формы
  // («пишет» без «он» в письме не поощряем, в речи прощаем)
  const altTypeAnswers = [
    ...pronounDroppedVariants(fill, answerTiles),
    ...(t.alt ? t.alt(fill, kind) : []).map((s) => stripPunct(s).join(' ').toLowerCase()),
  ].filter((a, i, arr) => a !== '' && a !== mainKey && arr.indexOf(a) === i)
  return {
    kind: 'say',
    questionEs: t.es(fill, kind),
    // эталон для распознавания речи (ru-RU) и озвучки после ответа
    answerRu: ru,
    altAnswers: altAnswers.length ? altAnswers : undefined,
    // запасной путь без микрофона: набрать кириллицей (как в active)
    typeAnswer: answerTiles.join(' ').toLowerCase(),
    ...(altTypeAnswers.length ? { altTypeAnswers } : {}),
    hint: t.es(fill, kind),
    options: [],
    answerIndex: -1,
    wordIds,
    phraseKey: phraseKey(t.id, [0], kind),
    explanation: stripAccent(ru),
    tip: phraseTip(templateId),
  }
}

/** Упражнение «аудио»: услышь русское слово и выбери перевод */
export function audioExercise(
  word: Word,
  all: Word[],
  rand: () => number = Math.random,
  maxLesson?: number,
  known?: Set<string>,
): Exercise {
  const answer = word.es
  const seen = new Set([answer])
  const distractors: string[] = []
  const notes: Record<string, string> = {}
  for (const w of shuffle(distractorCandidates(word, all, maxLesson, known), rand)) {
    const opt = w.es
    if (seen.has(opt)) continue
    seen.add(opt)
    distractors.push(opt)
    notes[opt] = `es «${ruPlain(w)}»`
    if (distractors.length === 3) break
  }
  const options = shuffle([answer, ...distractors], rand)
  const answerIndex = options.findIndex((o) => o === answer)
  return {
    kind: 'audio',
    questionRu: ruPlain(word),
    speak: stripAccent(word.ruAccent ?? word.ru),
    options,
    answerIndex,
    wordIds: [word.id],
    explanation: `${ruPlain(word)} — ${word.es}`,
    tip: WORD_TIPS[word.id] ?? autoWordTip(word),
    optionNotes: notes,
  }
}

/** Слова конкретного урока (для практики «закрепить урок») */
export function lessonPool(lesson: number): Word[] {
  return ALL_WORDS.filter((w) => w.lesson === lesson)
}

/** Упражнение «активный перевод» (ES → RU): вспомнить и ВВЕСТИ по-русски */
export function activeExercise(word: Word, rand: () => number = Math.random): Exercise {
  const alts: string[] = []
  if (word.ruAccent && stripAccent(word.ruAccent) !== word.ru) alts.push(stripAccent(word.ruAccent).toLowerCase())
  return {
    kind: 'active',
    questionEs: word.es,
    options: [],
    answerIndex: -1,
    typeAnswer: word.ru.toLowerCase(),
    ...(alts.length ? { altTypeAnswers: alts } : {}),
    wordIds: [word.id],
    explanation: `${ruPlain(word)} — ${word.es}`,
    tip: WORD_TIPS[word.id] ?? autoWordTip(word),
  }
}

/** Пул практики: слова урока (если задан) или общий пул */
function pickPool(progress: Progress, lesson?: number, pool?: Word[], maxLesson?: number): Word[] {
  if (pool && pool.length) {
    const known = knownSet(progress)
    const notKnown = pool.filter((w) => !known.has(w.id))
    const learned = pool.filter((w) => known.has(w.id))
    return [...notKnown, ...notKnown, ...shuffle(learned)]
  }
  if (lesson && lesson > 0) {
    const words = lessonPool(lesson)
    if (words.length) {
      const known = knownSet(progress)
      const unknown = words.filter((w) => !known.has(w.id))
      if (unknown.length === 0) return words
      const inProgress = unknown.filter((w) => progress.words[w.id]?.correct)
      const fresh = unknown.filter((w) => !progress.words[w.id]?.correct)
      return [...inProgress, ...inProgress, ...fresh, ...fresh, ...shuffle(words)]
    }
  }
  return practicePool(progress, maxLesson)
}

/**
 * Пул глаголов дрилла «Conjugaciones»: в режиме урока — глаголы урока;
 * словарные уроки без единого глагола (числа, погода, дни, месяцы —
 * грамматика на них не учится) оставляют пул без глаголов, и дрилл
 * молча вырождался в тест-выбор (зеркало vamos 0c7ceea: жалоба —
 * в уроке времени ждут формы глагола, приходят фразы урока).
 * Дрилл урока тогда берёт ВСТРЕЧАВШИЕСЯ глаголы уроков до него —
 * именно на них строится практика форм.
 * Второй случай (специфика данных davai): урок ОТКРЫВАЕТ ось (гейт),
 * но его собственные глаголы форм этой оси не хранят — гейт impT
 * урок 14, impVy урок 33, а формы императивов лежат на глаголах
 * урока 8 (читай/говорите…) и отдельных более поздних. Дрилл оси
 * чипа/урока тогда тоже берёт встречавшиеся глаголы до урока.
 * Граница «не вперёд» соблюдена как в сборках фраз: только слова,
 * которые пользователь уже встречал (попытки или «Ya lo sabía»)
 */
function conjDrillPool(progress: Progress, opts: MakeExerciseOpts, axis?: ConjAxis): Word[] {
  const pool = pickPool(progress, opts.lesson, opts.pool, opts.maxLesson)
  if (!(opts.lesson && opts.lesson > 0)) return pool
  const lessonVerbs = pool.filter((w) => w.pos === 'verb' && w.verb)
  if (!lessonVerbs.length) return encounteredVerbsUpTo(progress, opts.lesson)
  if (axis && !conjVerbsForAxis(pool, axis).length) {
    return encounteredVerbsUpTo(progress, opts.lesson)
  }
  return pool
}

/** Встречавшиеся глаголы уроков ДО lesson (попытки или «Уже знал») */
function encounteredVerbsUpTo(progress: Progress, lesson: number): Word[] {
  const known = knownSet(progress)
  return ALL_WORDS.filter((w) => {
    if (!(w.pos === 'verb' && w.verb)) return false
    if ((w.lesson ?? 0) > lesson) return false
    const wp = progress.words[w.id]
    return known.has(w.id) || (!!wp && (wp.correct > 0 || wp.wrong > 0))
  })
}

/** Опции генератора упражнений */
export interface MakeExerciseOpts {
  lesson?: number
  /** Верхняя граница уроков (уровень A1/A2): слова A2 не попадают
   *  в общую практику, пока уровень A2 выключен (settings.level) */
  maxLesson?: number
  staged?: boolean
  pool?: Word[]
  /** Показанные в этой сессии слова («мешок без возврата»): пока в
   *  пуле есть неиспользованные, выбор идёт только из них — сессия
   *  не крутит одни и те же слова (жалобы первых занятий) */
  usedWordIds?: Set<string>
  /** Дрилл спряжений: ось — выбранная чипом или 'mix' (любая
   *  доступная уровню) */
  conjAxis?: import('./conj').ConjAxis | 'mix'
  /** Дрилл спряжений: способ ответа — набрать/сказать/выбрать
   *  (settings.conjMode) */
  conjMode?: import('./conj').ConjAnswerMode
  /** Дрилл спряжений: целевая сессия по слабым осям (?pool=conj-weak,
   *  раздел «Errores de conjugación» на «Repaso») — жребий оси из мешка
   *  с весом по неразобранным ошибкам */
  conjWeak?: boolean
}

/**
 * Выбор заливки в ПРАКТИКЕ ПО УРОКУ (зеркало vamos): ~LESSON_BUILD_SHARE
 * упражнений — «урочные», остальные — обзор пройденного материала.
 *
 * Раньше шаблон выбирался равномерно, и тема урока выпадала в ~13%
 * сборок; кроме того, приоритет 👍 «нравится» перебивал «урочность».
 *
 * Теперь кандидаты собираются в три группы (внутри группы приоритет:
 * 👍 «нравится» → нейтральная → ⭐ «уже выучил», 👎 «не нравится» не
 * показывается вовсе):
 * — «фраза со словом урока» — СЛОВО УРОКА в заливке (тема урока
 *   словами). Верхний приоритет: практика по уроку закрепляет именно
 *   его слова;
 * — «шаблон урока» — грамматическая тема урока (t.lesson), но в
 *   заливке слов урока нет. Запас, когда слова урока в заливки не
 *   ложатся;
 * — «обзор» — остальной пройденный материал.
 *
 * Какая группа пойдёт в упражнение — решает жребий LESSON_BUILD_SHARE:
 * при наличии обеих групп доля «урочных» держится в коридоре 85–95%,
 * а внутри «урочных» почти всегда побеждает фраза СО СЛОВОМ урока.
 *
 * Заливка сэмплируется из allowed (изученные слова + слова урока,
 * даже ещё не выученные — их и закрепляем; раньше были только
 * выученные, и «Сборка фразы» показывала один старый материал).
 */
function pickLessonFill(
  templates: Template[],
  lessonTemplates: Template[],
  lessonIds: Set<string>,
  lesson: number,
  hiddenPhrases: Record<string, number>,
  likedPhrases: Record<string, number>,
  starredPhrases: Record<string, number>,
  allowed: Set<string>,
  rand: () => number,
): FillPick | null {
  const usesLessonWord = (fill: Fill): boolean =>
    Object.values(fill).some(
      (v) => !!v && typeof v === 'object' && lessonIds.has((v as Word).id),
    )
  // Ранг кандидата в группе: 👍 — 0, нейтральная — 1, ⭐ «уже выучил» — 2
  const rank = (key: string): number => (likedPhrases[key] ? 0 : starredPhrases[key] ? 2 : 1)
  // ФАЗА 1 — «урочные» шаблоны: ищем заливку СО СЛОВОМ УРОКА (перестаём,
  // когда найден кандидат лучше нейтральной). ФАЗА 2 — добор недостающих
  // групп на любых шаблонах. Посвящённые попытки надёжнее собирают
  // «урочный» кандидат: тема урока не выпадает только из-за неудачного
  // сэмплирования
  const TOPIC_ATTEMPTS = 14
  const EXTRA_ATTEMPTS = 8
  let fillWord: FillPick | null = null
  let fillWordRank = 3
  let lessonTpl: FillPick | null = null
  let lessonTplRank = 3
  let review: FillPick | null = null
  let reviewRank = 3
  const tryFill = (t: Template): void => {
    const fill = sampleFill(t, allowed, rand)
    if (!fill) return
    const variant = t.variants[Math.floor(rand() * t.variants.length)]
    const key = normalizePhraseKey(t.render(fill, variant))
    if (hiddenPhrases[key]) return // 👎 — даже в запас не берём
    const r = rank(key)
    if (usesLessonWord(fill)) {
      if (r < fillWordRank) {
        fillWordRank = r
        fillWord = { fill, templateId: t.id, variant }
      }
    } else if (t.lesson === lesson) {
      if (r < lessonTplRank) {
        lessonTplRank = r
        lessonTpl = { fill, templateId: t.id, variant }
      }
    } else if (r < reviewRank) {
      reviewRank = r
      review = { fill, templateId: t.id, variant }
    }
  }
  const src1 = lessonTemplates.length ? lessonTemplates : templates
  for (let i = 0; i < TOPIC_ATTEMPTS && fillWordRank > 1; i++) {
    const t = src1[Math.floor(rand() * src1.length)]!
    // Если шаблон вообще может собрать «урочную» фразу — ищем внутри
    // него до трёх заливок: у шаблонов с редкими словами урока
    // «урочная» заливка выпадает лишь в ~15% сэмплов, и без добора
    // внутри шаблона тема урока терялась из-за неудачного сэмплинга
    for (let k = 0; k < 3 && fillWordRank > 1; k++) {
      tryFill(t)
    }
  }
  const src2 = templates
  for (let i = 0; i < EXTRA_ATTEMPTS && (!fillWord || !review); i++) {
    tryFill(src2[Math.floor(rand() * src2.length)]!)
  }
  // Жребий: ~LESSON_BUILD_SHARE упражнений — урок (приоритет фразе со
  // словом урока; шаблон урока без слов урока — запас), остальные —
  // обзор; когда одна из групп не собралась — берём что есть
  const topic = fillWord ?? lessonTpl
  return rand() < LESSON_BUILD_SHARE ? (topic ?? review) : (review ?? topic)
}

/** Шаблоны урока: принадлежат уроку (грамматическая тема), требуют его
 *  слова (requires) или держат слово в статическом пуле юнита */
function lessonFocusedTemplates(
  templates: Template[],
  lesson: number,
  lessonIds: Set<string>,
): Template[] {
  const unitTouchesLesson = (u: Unit): boolean =>
    Object.values(u).some(
      (v) => Array.isArray(v) && v.some(
        (x) => !!x && typeof x === 'object' && lessonIds.has((x as Word).id),
      ),
    )
  return templates.filter(
    (t) =>
      t.lesson === lesson ||
      t.requires.some((id) => lessonIds.has(id)) ||
      t.units.some(unitTouchesLesson),
  )
}

/**
 * Аудио с фразой для makeExercise (зеркало vamos): в практике по уроку —
 * «урочная» заливка (та же LESSON_BUILD_SHARE, что у сборок), в общей
 * практике — встречавшийся материал. null — фраза не собралась (мало
 * материала): вызывающий откатывается на аудио по слову.
 */

// ============================================================
// КЭШ ОТБОРА ШАБЛОНОВ (зеркало vamos; тормоз после «Дальше» и плитки
// практики — запрос пользователя: «Иногда после нажатия на кнопку
// "Дальше" или плитку выбора вида практики происходит задержка»).
// Самая дорогая часть генерации сборки — allTemplates().filter
// (countTemplate>0): комбинаторика осей по каждому шаблону (~30–40 мс
// на десктопе, в разы больше на телефоне). Страница практики при
// повторе сигнатуры прошлого упражнения вызывает makeExercise ДО
// 8 РАЗ ПОДРЯД — фильтр выполнялся каждый раз. Кэш хранит ПОСЛЕДНИЙ
// результат и валидируется по ИДЕНТИЧНОСТИ объекта progress: любая
// запись прогресса подменяет объект целиком на копию — кэш сбрасывается
// сам и не может устареть. Внутри одной генерации упражнения (до
// 8 попыток) объект один — дорогой фильтр выполняется один раз.
// ============================================================

/** Мешок «встречавшихся» слов общей практики: слова с попытками
 *  (уроки, прошлые сессии) + изученное («Уже знал»), срез maxLesson */
let seenCache: { progress: Progress; maxLesson: number | undefined; seen: Set<string> } | null = null

function seenWordsOf(progress: Progress, maxLesson: number | undefined): Set<string> {
  if (seenCache && seenCache.progress === progress && seenCache.maxLesson === maxLesson) {
    return seenCache.seen
  }
  const seen = new Set([
    ...ALL_WORDS.filter((w) => {
      const wp = progress.words[w.id]
      return !!wp && (wp.correct > 0 || wp.wrong > 0)
    })
      .filter((w) => maxLesson === undefined || w.lesson <= maxLesson)
      .map((w) => w.id),
    ...withinMaxLesson(knownSet(progress), maxLesson),
  ])
  seenCache = { progress, maxLesson, seen }
  return seen
}

/** «allowed» практики по уроку: изученные слова + слова самого урока */
let allowedCache: { progress: Progress; lesson: number; allowed: Set<string> } | null = null

function allowedForLesson(progress: Progress, lesson: number): Set<string> {
  if (allowedCache && allowedCache.progress === progress && allowedCache.lesson === lesson) {
    return allowedCache.allowed
  }
  const allowed = new Set([...knownSet(progress), ...lessonPool(lesson).map((w) => w.id)])
  allowedCache = { progress, lesson, allowed }
  return allowed
}

/** Шаблоны, собирающиеся из набора слов, — с кэшем (см. блок выше).
 *  lesson различает общую практику (0) и практику по уроку */
let buildableCache: {
  progress: Progress
  maxLesson: number | undefined
  lesson: number
  set: Set<string>
  templates: Template[]
} | null = null

function buildableTemplates(
  progress: Progress,
  set: Set<string>,
  maxLesson: number | undefined,
  lesson: number,
): Template[] {
  if (
    buildableCache &&
    buildableCache.progress === progress &&
    buildableCache.maxLesson === maxLesson &&
    buildableCache.lesson === lesson &&
    buildableCache.set === set
  ) {
    return buildableCache.templates
  }
  const templates = allTemplates().filter((t) => countTemplate(t, set) > 0)
  buildableCache = { progress, maxLesson, lesson, set, templates }
  return templates
}

function makePhraseAudio(
  progress: Progress,
  known: Set<string>,
  opts: MakeExerciseOpts,
  rand: () => number,
): Exercise | null {
  const hiddenPhrases = progress.hiddenPhrases ?? {}
  const likedPhrases = progress.likedPhrases ?? {}
  const starredPhrases = progress.starredPhrases ?? {}
  if (opts.lesson && opts.lesson > 0) {
    // Слова урока участвуют в заливке, даже если ещё не набрали порог
    // «выучено»: практика по уроку закрепляет именно их (зеркало vamos:
    // жалоба — аудио-фразы собирали только старый материал, без слов
    // урока). Слова ДРУГИХ непройденных уроков не просачиваются
    const lessonIds = new Set(lessonPool(opts.lesson).map((w) => w.id))
    const allowed = allowedForLesson(progress, opts.lesson)
    const templates = buildableTemplates(progress, allowed, opts.maxLesson, opts.lesson)
    if (templates.length === 0) return null
    const lessonTemplates = lessonFocusedTemplates(templates, opts.lesson, lessonIds)
    const pick = pickLessonFill(
      templates, lessonTemplates, lessonIds, opts.lesson,
      hiddenPhrases, likedPhrases, starredPhrases, allowed, rand,
    )
    return pick ? phraseAudioExercise(pick.fill, pick.templateId, pick.variant, allowed, rand) : null
  }
  // Общая практика: встречавшийся материал — слова с попытками (уроки,
  // предыдущие сессии) + изученное (knownSet, «Уже знал»).
  // opts.maxLesson (если задан) режет и этот набор: экзамен A1 не должен
  // собирать фразы из слов A2, даже выученных
  const seen = seenWordsOf(progress, opts.maxLesson)
  const templates = buildableTemplates(progress, seen, opts.maxLesson, 0)
  for (let i = 0; i < 10; i++) {
    const t = templates[Math.floor(rand() * templates.length)]
    if (!t) break
    const fill = sampleFill(t, seen, rand)
    if (!fill) continue
    const variant = t.variants[Math.floor(rand() * t.variants.length)]
    // 👎 — скрытая фраза не показывается вовсе
    if (hiddenPhrases[normalizePhraseKey(t.render(fill, variant))]) continue
    const ex = phraseAudioExercise(fill, t.id, variant, seen, rand)
    if (ex) return ex
  }
  return null
}

/**
 * Идентификаторы слов, укладывающиеся в диапазон уроков (maxLesson).
 * «Выученное» (knownSet) уроками не ограничено — урок слова смотрится
 * у слова через getWord. Без maxLesson — без изменений.
 * Экзамен A1 не должен собирать фразы из слов A2, даже выученных.
 */
function withinMaxLesson(ids: Iterable<string>, maxLesson?: number): string[] {
  if (maxLesson === undefined) return [...ids]
  return [...ids].filter((id) => (getWord(id)?.lesson ?? Infinity) <= maxLesson)
}

/** Скрытое/коллекционное заполнение шаблона для генератора упражнений */
type FillPick = { fill: Fill; templateId: string; variant: 'aff' | 'neg' | 'yesno' | 'qw' }

// ============================================================
// Исправление ошибочных фраз (см. progress-core.addPhraseFix):
// пользователь правит неудачную фразу генератора — здесь
// исправление применяется к каждому новому упражнению.
// ============================================================

/** Нормализация для сравнения текстов полей: регистр, пунктуация
 *  и УДАРЕНИЯ не важны (плитки сборки приходят без ударений,
 *  а phraseRu шаблонов — с ними) */
function normText(s: string): string {
  return normalizePhraseKey(stripAccent(s))
}

/** Тексты полей упражнения, в которых живёт фраза, заменяются точным
 *  совпадением с исходником. Плитки пересобираются из исправленного
 *  текста (дистракторы сохраняются — они не мешают сборке). */
function replaceText(ex: Exercise, from: string, to: string): Exercise {
  const out: Exercise = { ...ex }
  if (!from || !to || from === to) return ex
  const fromNorm = normText(from)
  // Текстовые поля: точное совпадение или совпадение без пунктуации/регистра
  const swap = (s: string | undefined): string | undefined =>
    s === undefined || s === '' ? s : s === from || normText(s) === fromNorm ? to : s
  if (out.questionEs !== undefined) out.questionEs = swap(out.questionEs)
  if (out.questionRu !== undefined) out.questionRu = swap(out.questionRu)
  if (out.answerRu !== undefined) out.answerRu = swap(out.answerRu)
  if (out.speak !== undefined) out.speak = swap(out.speak)
  if (out.answerEs !== undefined) out.answerEs = swap(out.answerEs)
  if (out.hint !== undefined) out.hint = swap(out.hint)
  if (out.explanation !== undefined) out.explanation = swap(out.explanation)
  // Варианты ответа (аудио/тест): замена + пересчёт индекса верного
  if (out.options.some((o) => o === from || normText(o) === fromNorm)) {
    const options = out.options.map((o) => (o === from || normText(o) === fromNorm ? to : o))
    const answerText = out.options[out.answerIndex]
    out.options = options
    const newIdx = options.findIndex((o) => o === to)
    // верный вариант заменился — индекс на его новое место;
    // заменился дистрактор — индекс не трогаем
    if (newIdx >= 0 && (answerText === from || normText(answerText) === fromNorm)) {
      out.answerIndex = newIdx
    }
  }
  // Плитки сборки: эталон пересобирается из исправленного текста
  const tilesMatch = out.answerTiles && normText(out.answerTiles.join(' ')) === fromNorm
  if (out.answerTiles && (out.answerTiles.join(' ') === from || tilesMatch)) {
    // плитки сборки — без ударений (как и раньше)
    const newTiles = stripPunct(to).map(stripAccent)
    const oldSet = new Set(out.answerTiles.map((w) => w.toLowerCase()))
    // старые дистракторы остаются — лишняя похожая плитка не мешает
    const distractors = (out.tiles ?? []).filter((w) => !oldSet.has(w.toLowerCase()))
    out.answerTiles = newTiles
    out.tiles = shuffle([...newTiles.map((w) => w.toLowerCase()), ...distractors])
    // поэтапный режим и цвет плиток для новой фразы не пересчитать —
    // фиксированная фраза собирается в обычном режиме
    out.stages = undefined
    out.tileWords = undefined
  }
  // Ввод ответа (active/say без микрофона) и допустимые варианты
  if (out.typeAnswer !== undefined && normText(out.typeAnswer) === fromNorm) {
    out.typeAnswer = normText(to)
  }
  if (out.altTypeAnswers?.length) {
    out.altTypeAnswers = out.altTypeAnswers.map((a) => (normText(a) === fromNorm ? normText(to) : a))
  }
  if (out.altAnswers?.length) {
    out.altAnswers = out.altAnswers.map((a) => (normText(a) === fromNorm ? normText(to) : a))
  }
  return out
}

/**
 * Применить исправления фраз к упражнению: каждое сохранённое
 * исправление проверяется по текстам упражнения (русская фраза
 * и испанский перевод), совпавшие поля заменяются на верный вариант.
 * Вызывается в makeExercise — исправленные фразы показываются
 * исправленными во всех режимах практики.
 */
export function applyPhraseFixes(ex: Exercise, fixes: Record<string, PhraseFix> | undefined): Exercise {
  if (!fixes || Object.keys(fixes).length === 0) return ex
  // Ключ упражнения: нормализованные тексты обеих сторон (в «Сборке»
  // плитки — русская фраза, промпт — испанский), пробуем оба ключа
  const esText = ex.answerTiles?.join(' ') ?? ex.answerEs ?? ex.questionEs ?? ex.speak ?? ''
  const ruText = ex.questionRu ?? ex.hint ?? (ex.answerIndex >= 0 ? ex.options[ex.answerIndex] : undefined) ?? ''
  const esKey = normalizePhraseKey(esText)
  const ruKey = normalizePhraseKey(ruText)
  const fix = (esKey && fixes[esKey]) || (ruKey && fixes[ruKey])
  if (!fix) return ex
  let out = ex
  if (fix.fixedEs) out = replaceText(out, fix.es, fix.fixedEs)
  if (fix.fixedRu) out = replaceText(out, fix.ru, fix.fixedRu)
  return out
}

/**
 * Сгенерировать случайное упражнение заданного типа.
 * Для «choice» направление ES→RU / RU→ES чередуется случайно.
 */
export function makeExercise(
  kind: ExerciseKind,
  progress: Progress,
  rand: () => number = Math.random,
  opts: MakeExerciseOpts = {},
): Exercise | null {
  const ex = makeExerciseRaw(kind, progress, rand, opts)
  // Исправление ошибочных фраз: пользовательские правки применяются
  // к каждому упражнению (см. applyPhraseFixes)
  return ex ? applyPhraseFixes(ex, progress.phraseFixes) : ex
}

/**
 * Перестроить ТЕКУЩЕЕ упражнение дрилла под новый способ ответа/ось —
 * реактивные чипы (запрос пользователя): смена способа ответа или оси
 * перестраивает текущий вопрос сразу, не дожидаясь «Дальше».
 *
 * Тот же глагол и лицо («ты · работать»), новое время/способ: в
 * «выбрать» варианты пересобираются под тот же вопрос, в «сказать»
 * появляется микрофон. Лицо, не совместимое с новой осью, переносит
 * conjCrossPerson («ты» → м.р. прошедшего, «они» → мн.ч.); на
 * императивной оси лица нет (форма одна), с императивной — лицо
 * выбирается заново (старого нет). Смена оси не подменяет и ГЛАГОЛ:
 * если на новой оси форма не собирается (императивной у глагола нет) —
 * null (нет) — страница тогда берёт свежее упражнение выбранной оси.
 */
export function rebuildConjExercise(
  ex: Exercise,
  mode: import('./conj').ConjAnswerMode,
  axis: import('./conj').ConjAxis,
  progress: Progress,
  rand: () => number = Math.random,
  opts: MakeExerciseOpts = {},
): Exercise | null {
  if (ex.kind !== 'conj') return null
  const verb = getWord(ex.wordIds[0] ?? '')
  if (!verb || !verb.verb) return null
  // Лицо сохраняем, если оно совместимо с новой осью (Conjugato: то же
  // местоимение, другое время); иначе — перенос conjCrossPerson или
  // заново (conjExercise сам выберет случайно)
  const person: ConjPerson | undefined =
    ex.conjAxis === axis ? ex.conjPerson : conjCrossPerson(ex.conjPerson, axis)
  // Пул — как у генерации (урок / слабые слова / общая практика),
  // с той же подменой на встречавшиеся глаголы: и в уроках вовсе без
  // глаголов, и когда ось чипа не обслуживается глаголами урока:
  // добивка дистракторов «выбрать» не шире материала сессии
  const pool = conjDrillPool(progress, opts, axis)
  const otherVerbs = conjVerbsForAxis(pool, axis).filter((w) => w.id !== verb.id)
  const axes = conjAxesFor(opts.maxLesson ?? LESSONS.length).map((a) => a.id)
  return conjExercise(verb, axis, rand, mode, axes, otherVerbs, person)
}

function makeExerciseRaw(
  kind: ExerciseKind,
  progress: Progress,
  rand: () => number = Math.random,
  opts: MakeExerciseOpts = {},
): Exercise | null {
  const pool = pickPool(progress, opts.lesson, opts.pool, opts.maxLesson)
  if (pool.length === 0) return null
  // «Мешок без возврата»: пока есть слова, ещё не показанные в этой
  // сессии, выбираем только из них; повтор возможен, лишь когда мешок
  // исчерпан (второй круг) — при пуле от 10 слов повторов в сессии нет
  const bag = opts.usedWordIds?.size
    ? pool.filter((w) => !opts.usedWordIds!.has(w.id))
    : pool
  // Мешок пуст (все слова пула уже показаны) — второй круг: весь пул
  const source = bag.length ? bag : pool
  const word = source[Math.floor(rand() * source.length)]
  const known = knownSet(progress)
  const frontier = pool.reduce((m, w) => Math.max(m, w.lesson), 0)
  if (kind === 'choice') {
    const dir: WordChoiceDir = rand() < 0.5 ? 'es-ru' : 'ru-es'
    return wordChoiceExercise(word, ALL_WORDS, dir, rand, frontier, known)
  }
  if (kind === 'audio') {
    // АУДИО С ФРАЗАМИ (зеркало vamos): часть аудио-упражнений — целые
    // фразы (услышь фразу — выбери перевод), остальные — отдельные
    // слова. В практике по уроку фразы «урочные» с той же долей
    // LESSON_BUILD_SHARE, что и сборки. В режиме слабых слов (opts.pool)
    // сессия словная — без фраз. Фраза не собралась (мало материала) —
    // откат на слово: аудио-упражнение возвращается всегда
    if (!opts.pool && rand() < AUDIO_PHRASE_SHARE) {
      const phraseEx = makePhraseAudio(progress, known, opts, rand)
      if (phraseEx) return phraseEx
    }
    return audioExercise(word, ALL_WORDS, rand, frontier, known)
  }
  if (kind === 'active') {
    // Многословные формулы вводить нельзя — ищем пригодное слово мешка
    let word2 = word
    for (let i = 0; i < 6 && !typeableWord(word2); i++) {
      word2 = source[Math.floor(rand() * source.length)]!
    }
    if (!typeableWord(word2)) return null
    return activeExercise(word2, rand)
  }
  if (kind === 'conj') {
    // ДРИЛЛ СПРЯЖЕНИЙ («Conjugaciones», зеркало vamos, по мотивам
    // Conjugato): пул — встречавшиеся ГЛАГОЛЫ того же мешка, ось —
    // выбранная чипом или любая доступная уровню («mix»). В режиме
    // урока conjDrillPool подставляет встречавшиеся глаголы до урока —
    // когда у урока своих глаголов нет вовсе или конкретная ось чипа
    // их глаголам не по силам (гейты 14/33 — формы императивов на
    // глаголах урока 8). Если на оси пула нет (уровень не дошёл) —
    // за 6 попыток пробуем другие оси, иначе null → откат на тест-выбор
    const verbs = conjDrillPool(
      progress,
      opts,
      // Конкретная ось чипа/урока учитывается в подмене пула; «mix» —
      // нет: глаголы урока обслуживают presente/pasado, неудачные
      // попытки императивных осей среди 6 — прежнее поведение
      opts.conjAxis && opts.conjAxis !== 'mix' ? opts.conjAxis : undefined,
    ).filter((w) => w.pos === 'verb' && w.verb)
    if (!verbs.length) return null
    const vbag = opts.usedWordIds?.size
      ? verbs.filter((w) => !opts.usedWordIds!.has(w.id))
      : verbs
    const vsource = vbag.length ? vbag : verbs
    const axes = conjAxesFor(opts.maxLesson ?? LESSONS.length)
    const axisIds = axes.map((a) => a.id)
    const wanted: import('./conj').ConjAxis[] =
      opts.conjAxis && opts.conjAxis !== 'mix'
        ? [opts.conjAxis]
        : axes.map((a) => a.id)
    // Целевая сессия «Errores de conjugación» (?pool=conj-weak): жребий
    // оси — из мешка слабых осей, вес — число неразобранных ошибок
    // (что хуже, спрашивается чаще; кэп 6 — одна ось не глушит
    // остальные). Явно выбранная чипом ось важнее взвешивания (сессия
    // по форме X — значит X). Все ошибки разобраны — обычный равномерный
    // выбор
    const weakBag: import('./conj').ConjAxis[] =
      opts.conjWeak && wanted.length > 1
        ? axes.flatMap((a) => {
            const n = Math.min(progress.conjAxes?.[a.id]?.unresolved ?? 0, 6)
            return Array.from({ length: n }, () => a.id)
          })
        : []
    const axisBag = weakBag.length ? weakBag : wanted
    for (let i = 0; i < 6; i++) {
      const axis = axisBag[Math.floor(rand() * axisBag.length)]
      if (!axis) break
      const compat = conjVerbsForAxis(vsource, axis)
      if (!compat.length) continue
      const verb = compat[Math.floor(rand() * compat.length)]!
      // otherVerbs — добивка дистракторов режима «выбрать» на императивных
      // осях (у одного глагола там 1–2 формы): только глаголы ТОЙ ЖЕ оси
      return conjExercise(
        verb,
        axis,
        rand,
        opts.conjMode ?? 'type',
        axisIds,
        compat.filter((w) => w.id !== verb.id),
      )
    }
    return null
  }
  // build / say — только фразы, из встречавшегося материала (см. VAMOS-логику).
  // «Construir» — плитки, «Di en ruso» — произнести фразу голосом
  const hiddenPhrases = progress.hiddenPhrases ?? {}
  const likedPhrases = progress.likedPhrases ?? {}
  const starredPhrases = progress.starredPhrases ?? {}
  // «Di la frase»: тот же отбор фраз, но упражнение для голоса
  const sayMode = kind === 'say'
  if (opts.lesson && opts.lesson > 0) {
    // Слова урока участвуют в сборке, даже если ещё не набрали порог
    // «выучено»: практика по уроку закрепляет именно их (зеркало vamos:
    // жалоба — «в Практике по уроку только Тест-выбор использует слова
    // и тему из урока», заливка сэмплировалась только из выученных
    // слов). Остальные слова — только изученные: слова будущих уроков
    // по-прежнему не просачиваются. Долю «урочных» сборок ведёт
    // pickLessonFill (LESSON_BUILD_SHARE)
    const lessonIds = new Set(lessonPool(opts.lesson).map((w) => w.id))
    const allowed = allowedForLesson(progress, opts.lesson)
    const templates = buildableTemplates(progress, allowed, opts.maxLesson, opts.lesson)
    if (templates.length === 0) return null
    const knownMaxLesson = ALL_WORDS.filter((w) => known.has(w.id)).reduce(
      (m, w) => Math.max(m, w.lesson), 0,
    )
    const lessonTemplates = lessonFocusedTemplates(templates, opts.lesson, lessonIds)
    const picked = pickLessonFill(
      templates, lessonTemplates, lessonIds, opts.lesson,
      hiddenPhrases, likedPhrases, starredPhrases, allowed, rand,
    )
    return picked
      ? sayMode
        ? sayExercise(picked.fill, picked.templateId, picked.variant, rand, Math.max(knownMaxLesson, opts.lesson), allowed)
        : buildExercise(picked.fill, picked.templateId, picked.variant, rand, Math.max(knownMaxLesson, opts.lesson), allowed, opts.staged === true)
      : null
  }
  let fallback: FillPick | null = null
  let likedFallback: FillPick | null = null
  // Встречавшийся материал: слово с хотя бы одной попыткой (урок или
  // практика) + изученное. Неизученные вопросительные слова в seen не
  // попадают сами — их просто не было в ответах пользователя.
  // opts.maxLesson режет диапазон (экзамен A1: фразы только из уроков 1–14)
  const seen = seenWordsOf(progress, opts.maxLesson)
  // (кэш: фильтр countTemplate — самая дорогая часть генерации, см. выше)
  const templates = buildableTemplates(progress, seen, opts.maxLesson, 0)
  for (let i = 0; i < 10; i++) {
    if (templates.length === 0) break
    const t = templates[Math.floor(rand() * templates.length)]
    const fill = sampleFill(t, seen, rand)
    if (!fill) continue
    const kind2 = t.variants[Math.floor(rand() * t.variants.length)]
    const key = normalizePhraseKey(t.render(fill, kind2))
    if (hiddenPhrases[key]) continue
    if (likedPhrases[key]) {
      if (!likedFallback) likedFallback = { fill, templateId: t.id, variant: kind2 }
      continue
    }
    if (starredPhrases[key]) {
      // ⭐ «уже выучил»: держим первую как запасную (если другого материала
      // нет — вернём её), повторные звёздные сэмплы тоже пропускаем.
      // Раньше проверка `!fallback && starredPhrases[key]` при уже
      // установленной запасной проваливалась дальше, и повторно
      // выпавшая помеченная фраза возвращалась как «нейтральная»
      if (!fallback) fallback = { fill, templateId: t.id, variant: kind2 }
      continue
    }
    return sayMode
      ? sayExercise(fill, t.id, kind2, rand, frontier, seen)
      : buildExercise(fill, t.id, kind2, rand, frontier, seen, opts.staged === true)
  }
  const picked = likedFallback ?? fallback
  return picked
    ? sayMode
      ? sayExercise(picked.fill, picked.templateId, picked.variant, rand, frontier, seen)
      : buildExercise(picked.fill, picked.templateId, picked.variant, rand, frontier, seen, opts.staged === true)
    : null
}

/** Записать ответ в прогресс: возвращает слова, которые стали выученными */
export function recordAnswer(
  progress: Progress,
  ex: Exercise,
  correct: boolean,
  now: number = Date.now(),
): Word[] {
  const newlyKnown: Word[] = []
  for (const id of ex.wordIds) {
    const wp = progress.words[id] ?? { correct: 0, wrong: 0 }
    if (correct) {
      wp.correct++
      // Верный ответ ОТРАБАТЫВАЕТ все ошибки слова разом (запрос
      // пользователя: «ошибок: 32 — это что, тренировать слово 32 раза?
      // Столько повторов не нужно для усвоения» и позже: «слова в разделе
      // Слабые слова не уменьшаются, даже если я выполнил тренировку
      // слабых»). Счётчик wrong — НЕРАЗОБРАННЫЕ ошибки, а не план
      // повторений: один верный ответ закрывает их все — слово сразу
      // выходит из «Palabras débiles» (подсказка раздела обещает ровно
      // это); гашение по одной ошибке (wrong--) оставляло слово
      // с накопленным счётчиком в списке на десятки повторов. Новый
      // промах снова увеличивает счётчик. Суммарный answers.wrong
      // не трогаем — он исторический; SRS ведёт свой график повторений
      // и от wrong не зависит
      wp.wrong = 0
    } else wp.wrong++
    if (correct && wp.correct >= KNOWN_THRESHOLD && !wp.knownAt) {
      wp.knownAt = now
      try {
        newlyKnown.push(getWord(id))
      } catch {
        // слово могло быть удалено — пропускаем
      }
    }
    progress.words[id] = wp
  }
  if (correct) progress.answers.correct++
  else progress.answers.wrong++
  if (ex.phraseKey) {
    const pp = progress.phrases[ex.phraseKey] ?? { practiced: 0, correct: 0 }
    pp.practiced++
    if (correct) pp.correct++
    progress.phrases[ex.phraseKey] = pp
  }
  // «Conjugaciones»: статистика по осям (формам глагола) — id оси →
  // счётчики. correct/wrong — вся история (рейтинг «какие формы чаще
  // ошибаются» в разделе «Errores de conjugación» на «Repaso»);
  // unresolved — неразобранные ошибки в духе «Palabras débiles»:
  // верный ответ снимает их РАЗОМ — форма выходит из списка слабых
  // осей и из целевой сессии ?pool=conj-weak (подсказка раздела
  // обещает ровно это)
  if (ex.kind === 'conj' && ex.conjAxis) {
    const st = progress.conjAxes?.[ex.conjAxis] ?? { correct: 0, wrong: 0, unresolved: 0 }
    if (correct) {
      st.correct++
      st.unresolved = 0
    } else {
      st.wrong++
      st.unresolved++
    }
    progress.conjAxes = { ...(progress.conjAxes ?? {}), [ex.conjAxis]: st }
  }
  return newlyKnown
}

export type { GramNumber }
