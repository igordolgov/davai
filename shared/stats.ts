// ============================================================
// shared/stats.ts — статистика изучения.
//
// Считает: известные слова, доступные фразы (по всем шаблонам),
// прогресс по частям речи и урокам, проекции «выучишь X → +Y фраз».
// ============================================================

import type { PartOfSpeech, Progress, Word } from './types'
import { KNOWN_THRESHOLD } from './types'
import { ALL_WORDS, WORD_COUNT, POS_LABELS, wordsByLesson, getWord, findWord } from './data/words'
import { LESSONS, lessonLevel, LEVEL_ORDER, TOP_LEVEL, type LevelId } from './data/lessons'
import { allTemplates, ALL_ADJECTIVES } from './phrases/templates'
import { countTemplate, gainsTemplate, templateReady, detWordsOf, enumerateTemplate, walkFillsBounded } from './phrases/engine'
import type { EnumeratedPhrase } from './phrases/engine'
import type { Template, PhraseKind, Fill } from './phrases/schema'
import { stripAccent } from './phrases/ru-morph'
import { CONJ_AXES, type ConjAxis } from './conj'
import { knownSet, normalizePhraseKey, inProgressWords } from './progress-core'

// Лёгкая часть переехала в ./progress-core — re-export для совместимости
// (тесты и ленивые страницы импортируют как раньше)
export { knownSet, inProgressWords } from './progress-core'



/** Количество известных слов ДО уровня включительно (upToLevel —
 *  «кумулятивно»: b1 считает A1+A2+B1; верхний уровень — весь словарь).
 *  Это НЕ «уроки уровня» (та семантика — в lessonsOfLevel/progressByLessons):
 *  дашборд уровня B1 должен показывать и уже выученные слова A1+A2, иначе
 *  видел бы «известно 0». Дефолт — верхний уровень (весь словарь):
 *  общий прогресс курса (overallProgress) растёт и после A2 */
export function knownWordsCount(progress: Progress, level: LevelId = TOP_LEVEL): number {
  const known = knownSet(progress)
  if (LEVEL_ORDER[level] >= LEVEL_ORDER[TOP_LEVEL]) return known.size
  const maxOrder = LEVEL_ORDER[level]
  return ALL_WORDS.filter(
    (w) => LEVEL_ORDER[lessonLevel(w.lesson)] <= maxOrder && known.has(w.id),
  ).length
}

/** Слов ДО уровня включительно (для дашборда): a1 — только уроки 1–14 */
export function wordsCountOfLevel(level: LevelId): number {
  if (LEVEL_ORDER[level] >= LEVEL_ORDER[TOP_LEVEL]) return WORD_COUNT
  const maxOrder = LEVEL_ORDER[level]
  return ALL_WORDS.filter((w) => LEVEL_ORDER[lessonLevel(w.lesson)] <= maxOrder).length
}


// ============================================================
// Слабые слова — работа над ошибками
// ============================================================

/** Слабое слово: попытки были, ошибки тоже */
export interface WeakWord {
  word: Word
  correct: number
  wrong: number
}

/**
 * Слабые слова: слова с хотя бы одной неверной попыткой, отсортированные
 * по «слабости» — больше ошибок выше; при равных — меньше верных ответов
 * выше; при равных — более ранний урок выше (базовые слова важнее).
 *
 * По умолчанию возвращает ВЕСЬ список — раздел «Palabras débiles» и сессия
 * «Practicar las débiles» работают с одним набором (жалоба пользователя:
 * список на экране не совпадал с тем, что тренируется, а накопленный
 * «хвост» ошибок был невидим). Ограничение limit остаётся для тестов
 * и точечных выборок. Основа блока «Слабые слова» и практики ?pool=weak.
 */
export function weakWords(progress: Progress, limit = Infinity): WeakWord[] {
  const out: WeakWord[] = []
  for (const [id, wp] of Object.entries(progress.words)) {
    if (wp.wrong <= 0) continue
    const word = findWord(id)
    if (!word) continue // слово удалено из словаря — счётчики не важны
    out.push({ word, correct: wp.correct, wrong: wp.wrong })
  }
  out.sort(
    (a, b) =>
      b.wrong - a.wrong ||
      a.correct - b.correct ||
      a.word.lesson - b.word.lesson ||
      a.word.id.localeCompare(b.word.id),
  )
  return out.slice(0, limit)
}

/**
 * Слова «в процессе» как объекты Word — пул целевой сессии
 * /practice?pool=progress (карточка «Palabras en curso» на главной;
 * зеркало vamos). Слово «в процессе»: есть верные ответы, порог
 * «выучено» ещё не набран (и не помечено «Ya lo sabía»). Один верный
 * ответ в сессии доводит такое слово до порога — оно покидает список,
 * счётчик на главной видимо уменьшается. Сортировка по урокам — от
 * ранних к поздним (стабильный порядок, как у weakWords).
 */
export function inProgressWordList(progress: Progress, limit = Infinity): Word[] {
  const out: Word[] = []
  for (const id of inProgressWords(progress)) {
    const word = findWord(id)
    if (!word) continue // слово удалено из словаря — счётчики не важны
    out.push(word)
  }
  out.sort((a, b) => a.lesson - b.lesson || a.id.localeCompare(b.id))
  return out.slice(0, limit)
}

// ============================================================
// «Conjugaciones»: статистика по осям — работа над ошибками
// (зеркало vamos, «Errores de conjugación» на «Repaso»)
// ============================================================

/** Статистика одной оси дрилла спряжений */
export interface ConjAxisStat {
  axis: ConjAxis
  /** Верных ответов всего */
  correct: number
  /** Ошибок всего (история — рейтинг «какие формы чаще ошибаются») */
  wrong: number
  /** Неразобранные ошибки: > 0 — ось в списке «исправить» и в целевой
   *  сессии ?pool=conj-weak; верный ответ снимает разом (recordAnswer) */
  unresolved: number
}

/**
 * Статистика по осям «Conjugaciones»: все оси с попытками, отсортированные
 * по «слабости» — больше ошибок выше; при равных — выше доля ошибок;
 * при равных — ось с более ранним гейтом выше (базовые формы важнее).
 * Оси без попыток не показываются: ещё не тренились — не ошибка.
 * Основа раздела «Errores de conjugación» на «Repaso».
 */
export function conjAxisStats(progress: Progress): ConjAxisStat[] {
  const out: ConjAxisStat[] = []
  for (const a of CONJ_AXES) {
    const st = progress.conjAxes?.[a.id]
    if (!st || (st.correct === 0 && st.wrong === 0)) continue
    out.push({ axis: a.id, correct: st.correct, wrong: st.wrong, unresolved: st.unresolved })
  }
  const gate = (axis: ConjAxis) => CONJ_AXES.find((a) => a.id === axis)?.gate ?? 0
  out.sort(
    (a, b) =>
      b.wrong - a.wrong ||
      b.wrong / (b.correct + b.wrong) - a.wrong / (a.correct + a.wrong) ||
      gate(a.axis) - gate(b.axis) ||
      a.axis.localeCompare(b.axis),
  )
  return out
}

/**
 * Слабые оси: оси с неразобранными ошибками (тот же порядок, что в
 * conjAxisStats). Кнопка «Corregir los errores» и сессия
 * ?pool=conj-weak работают с этим набором; один верный ответ снимает
 * ось из списка — как у «Palabras débiles».
 */
export function weakConjAxes(progress: Progress): ConjAxisStat[] {
  return conjAxisStats(progress).filter((s) => s.unresolved > 0)
}

// ============================================================
// Подсчёт фраз (с кешированием по составу известных слов)
// ============================================================

const countCache = new Map<string, { known: number; total: number }>()

/** Кеш-ключ множества (отсортированные id) */
function setKey(set: Set<string>): string {
  return [...set].sort().join(',')
}

export interface PhraseStats {
  /** Доступных фраз из известных слов */
  known: number
  /** Всего возможных фраз (все слова) */
  total: number
}

/** Статистика фраз: доступно сейчас / всего возможно */
export function phraseStats(progress: Progress): PhraseStats {
  const known = knownSet(progress)
  const key = setKey(known)
  const cached = countCache.get(key)
  if (cached) return cached

  const templates = allTemplates()
  let knownPhrases = 0
  for (const t of templates) knownPhrases += countTemplate(t, known)
  // Всего возможно — константа корпуса (не зависит от прогресса):
  // считается один раз за жизнь модуля (totalCache в totalPhrases),
  // а не заново по каждому новому составу известных слов
  const result = { known: knownPhrases, total: totalPhrases() }
  // Ограничиваем кеш, чтобы не рос бесконечно
  if (countCache.size > 50) countCache.clear()
  countCache.set(key, result)
  return result
}

// ============================================================
// Фразы ТЕКУЩЕГО УРОВНЯ (дашборд; зеркало vamos).
//
// Глобальные «… возможных фраз» ставили пользователя в тупик:
// «выучил все слова, а „можно decir“ меньше» — счётчик включал
// и фразы слов СЛЕДУЮЩЕГО уровня, которые выучить при текущем
// уровне нельзя. Здесь обе цифры считаются по словам УРОВНЯ:
// всё, что можно выучить сейчас, достижимо, и когда уровень
// пройден целиком, «можно decir» совпадает с «всего возможно»
// (строка-дубль на дашборде тогда прячется сама).
// ============================================================

/** Слова уровня одним множеством id (константа уровня).
 *  Кумулятивная семантика — см. knownWordsCount */
const levelWordsCache: Record<LevelId, Set<string> | null> = { a1: null, a2: null, b1: null, b2: null }
export function wordsOfLevel(level: LevelId): Set<string> {
  const hit = levelWordsCache[level]
  if (hit) return hit
  const maxOrder = LEVEL_ORDER[level]
  const set = maxOrder >= LEVEL_ORDER[TOP_LEVEL]
    ? new Set(ALL_WORDS.map((w) => w.id))
    : new Set(ALL_WORDS.filter((w) => LEVEL_ORDER[lessonLevel(w.lesson)] <= maxOrder).map((w) => w.id))
  levelWordsCache[level] = set
  return set
}

/** Кеш-ключ уровня: состав известных слов внутри уровня */
function levelSetKey(level: LevelId, known: Set<string>): string {
  const levelIds = wordsOfLevel(level)
  const scoped = [...known].filter((id) => levelIds.has(id)).sort()
  return `${level}|${scoped.join(',')}`
}

/** Статистика фраз в границах уровня: доступно сейчас / всего возможно */
export function phraseStatsOfLevel(progress: Progress, level: LevelId): PhraseStats {
  const known = knownSet(progress)
  const key = levelSetKey(level, known)
  const cacheKey = `lvl:${key}`
  const cached = countCache.get(cacheKey)
  if (cached) return cached

  const levelIds = wordsOfLevel(level)
  const knownInLevel = new Set([...known].filter((id) => levelIds.has(id)))
  const templates = allTemplates()
  let knownPhrases = 0
  for (const t of templates) knownPhrases += countTemplate(t, knownInLevel)
  const totalCacheKey = `lvl-total:${level}`
  const totalCached = countCache.get(totalCacheKey)
  const result = { known: knownPhrases, total: totalCached?.total ?? phrasesForWords(levelIds) }
  if (!totalCached) countCache.set(totalCacheKey, { known: 0, total: result.total })
  if (countCache.size > 50) countCache.clear()
  countCache.set(cacheKey, result)
  return result
}

/** Сколько фраз доступно для произвольного множества слов */
export function phrasesForWords(wordIds: Set<string>): number {
  let total = 0
  for (const t of allTemplates()) total += countTemplate(t, wordIds)
  return total
}

/** Общий размер фразового корпуса (все слова во всех шаблонах).
 *  Кешируется на уровне модуля: SSR считает один раз за жизнь процесса. */
let totalCache: number | null = null
export function totalPhrases(): number {
  if (totalCache === null) {
    totalCache = phrasesForWords(new Set(ALL_WORDS.map((w) => w.id)))
  }
  return totalCache
}

// ============================================================
// Проекции «выучишь X → будешь знать Y»
// ============================================================

export interface Opportunity {
  /** Слово, которое стоит выучить */
  word: Word
  /** Сколько НОВЫХ фраз откроется */
  newPhrases: number
  /** Сколько фраз будет всего после изучения */
  totalAfter: number
}

/**
 * Лучшие возможности: неизученные слова, отсортированные по тому,
 * сколько новых фраз они открывают. Основа страницы «Возможности».
 */
export function opportunities(progress: Progress, limit = 30): Opportunity[] {
  const known = knownSet(progress)
  const totals = opportunityGains(known)

  const list: Opportunity[] = []
  const current = phraseStats(progress).known
  for (const [wordId, gain] of totals) {
    const word = WORD_BY_ID.get(wordId)
    if (word && gain > 0 && !known.has(wordId)) {
      list.push({ word, newPhrases: gain, totalAfter: current + gain })
    }
  }
  // Сначала слова БЛИЖАЙШИХ уроков — то, что пользователь проходит
  // сейчас (просьба: в «выучишь слово — откроются фразы» сначала
  // слова из ближайших уроков), внутри урока — по выигрышу фраз
  list.sort((a, b) => a.word.lesson - b.word.lesson || b.newPhrases - a.newPhrases)
  return list.slice(0, limit)
}

// ============================================================
// Кеш приростов «выучишь X → +Y» по составу известных слов
// ============================================================

/** Слово по id: O(1) вместо линейного поиска по словарю на каждый вызов */
const WORD_BY_ID: Map<string, Word> = new Map(ALL_WORDS.map((w) => [w.id, w]))

/** Приросты по каждому слову, агрегированные по всем шаблонам.
 *  Ключ кеша — состав известных слов: страницы вызывают
 *  opportunityFor для КАЖДОЙ карточки «Слова» (60 × полный проход
 *  по шаблонам = десятки секунд блокировки UI на телефоне), и после
 *  «Уже знал»/каждого ответа пересчитывали всё заново. Теперь
 *  полный проход — один на состав известных слов, дальше — lookup. */
const gainsCache = new Map<string, Map<string, number>>()

/**
 * Приросты ОДНОГО шаблона с кешем по составу известных слов НА ЕГО ОСЯХ.
 * Прирост зависит от known только через (1) requires и (2) known-фильтры
 * слов осей: состав known, изменившийся ВНЕ осей шаблона, не меняет
 * результат. После каждого выученного слова шаблоны, у которых слово
 * не лежит ни на одной оси (обычно большинство), отдают кеш — полный
 * проход прироста нужен только шаблонам с этим словом на оси.
 */
const templateAxisIds = new Map<string, string[]>()
const templateGainsCache = new Map<string, Map<string, Map<string, number>>>()

function templateAxisWordIds(t: Template): string[] {
  let ids = templateAxisIds.get(t.id)
  if (!ids) {
    ids = [...t.requires]
    const seen = new Set(ids)
    const add = (w: Word): void => {
      if (!seen.has(w.id)) {
        seen.add(w.id)
        ids!.push(w.id)
      }
    }
    for (const unit of t.units) {
      if (unit.kind === 'free') {
        for (const w of typeof unit.words === 'function' ? unit.words({}) : unit.words) add(w)
      } else {
        for (const n of unit.nouns) add(n)
        for (const d of detWordsOf(unit.dets)) add(d)
        if (unit.withAdj) for (const a of ALL_ADJECTIVES) add(a)
      }
    }
    ids.sort()
    templateAxisIds.set(t.id, ids)
  }
  return ids
}

function templateGains(t: Template, known: Set<string>): Map<string, number> {
  // ключ: известные слова СРЕДИ слов осей шаблона (+ requires)
  const axis = templateAxisWordIds(t)
  let key = ''
  for (const id of axis) if (known.has(id)) key += id + '|'
  let byKey = templateGainsCache.get(t.id)
  if (!byKey) {
    byKey = new Map()
    templateGainsCache.set(t.id, byKey)
  }
  const hit = byKey.get(key)
  if (hit) return hit
  const gains = gainsTemplate(t, known)
  // ограничиваем кеш на шаблон: составы известных слов сменяют друг друга
  if (byKey.size > 6) byKey.clear()
  byKey.set(key, gains)
  return gains
}

function opportunityGains(known: Set<string>): Map<string, number> {
  const key = setKey(known)
  const hit = gainsCache.get(key)
  if (hit) return hit

  const templates = allTemplates()
  const totals = new Map<string, number>()
  for (const t of templates) {
    if (!templateReady(t, known)) continue
    for (const [wordId, gain] of templateGains(t, known)) {
      totals.set(wordId, (totals.get(wordId) ?? 0) + gain)
    }
  }
  // Ограничиваем кеш: каждый состав известных слов — одна запись
  if (gainsCache.size > 20) gainsCache.clear()
  gainsCache.set(key, totals)
  return totals
}

/**
 * Проекция для конкретного слова: «выучишь «para» → +34 фразы».
 * Используется на страницах слов и уроках.
 */
export function opportunityFor(progress: Progress, wordId: string): Opportunity | null {
  const known = knownSet(progress)
  if (known.has(wordId)) return null
  const gain = opportunityGains(known).get(wordId) ?? 0
  if (gain <= 0) return null
  const current = phraseStats(progress).known
  return { word: WORD_BY_ID.get(wordId)!, newPhrases: gain, totalAfter: current + gain }
}

/**
 * Групповая проекция: «выучишь все предлоги → +N фраз».
 * Считает дельту от изучения всей группы слов разом.
 */
export function groupOpportunity(progress: Progress, words: Word[]): number {
  const known = knownSet(progress)
  const extended = new Set(known)
  for (const w of words) extended.add(w.id)
  const before = phrasesForWords(known)
  const after = phrasesForWords(extended)
  return after - before
}

// ============================================================
// «Ключи» к запертым шаблонам
// ============================================================

/** Один «ключ»: набор нехватаемых слов, открывающий группу шаблонов */
export interface UnlockKey {
  /** Слова, которых не хватает (нужно выучить все) */
  words: Word[]
  /** Сколько шаблонов откроется */
  templates: number
  /** Сколько фраз суммарно дадут эти шаблоны */
  potential: number
}

/**
 * Ключи к неактивным шаблонам: группирует их по набору нехватаемых
 * обязательных слов. Сначала — самые достижимые ключи (одно слово),
 * среди них — самые «богатые» по числу фраз. Подсказка вида
 * «выучите ser → откроется 4 шаблона, +22 000 фраз».
 */
/** Ключи: какими словами открываются пока запертые шаблоны.
 *  level — шаблоны A2 (уроки 15+) не считаются ключами, пока уровень
 *  A2 выключен: новый пользователь A1 должен видеть «выучи есть»,
 *  а не «выучи на прошлой неделе» (A2-гейт-маркеры) */
export function unlockKeys(progress: Progress, limit = 4, level: LevelId = 'a1'): UnlockKey[] {
  const known = knownSet(progress)
  const maxOrder = LEVEL_ORDER[level]
  const groups = new Map<string, { ids: string[]; templates: number; potential: number }>()
  for (const t of allTemplates()) {
    // шаблоны уровней выше активного не считаются ключами
    if (LEVEL_ORDER[lessonLevel(t.lesson)] > maxOrder) continue
    const missing = t.requires.filter((id) => !known.has(id))
    if (missing.length === 0) continue
    const key = [...missing].sort().join('+')
    const g = groups.get(key) ?? { ids: missing, templates: 0, potential: 0 }
    g.templates += 1
    g.potential += countTemplate(t, new Set(ALL_WORDS.map((w) => w.id)))
    groups.set(key, g)
  }
  return [...groups.values()]
    .sort((a, b) => a.ids.length - b.ids.length || b.potential - a.potential)
    .slice(0, limit)
    .map((g) => ({ words: g.ids.map((id) => getWord(id)), templates: g.templates, potential: g.potential }))
}

// ============================================================
// Прогресс по частям речи и урокам
// ============================================================

export interface PosProgress {
  pos: PartOfSpeech
  label: { es: string; icon: string }
  known: number
  total: number
}

/** Прогресс по частям речи (для колец на дашборде) */
export function progressByPos(progress: Progress): PosProgress[] {
  const known = knownSet(progress)
  const result: PosProgress[] = []
  for (const pos of Object.keys(POS_LABELS) as PartOfSpeech[]) {
    const words = ALL_WORDS.filter((w) => w.pos === pos)
    result.push({
      pos,
      label: POS_LABELS[pos],
      known: words.filter((w) => known.has(w.id)).length,
      total: words.length,
    })
  }
  return result
}

export interface LessonProgress {
  number: number
  titleEs: string
  hintEs: string
  known: number
  total: number
  /** Доля выученных слов, 0..1 */
  ratio: number
}

/** Прогресс по урокам (для страницы «Уроки»). level — только уроки
 *  ЭТОГО уровня (A1 по умолчанию: уроки старших уровней скрыты
 *  переключателем); кумулятивная семантика — в knownWordsCount */
export function progressByLessons(progress: Progress, level: LevelId = 'a1'): LessonProgress[] {
  const known = knownSet(progress)
  return LESSONS.filter((lesson) => lessonLevel(lesson.number) === level).map((lesson) => {
    const words = wordsByLesson(lesson.number)
    const k = words.filter((w) => known.has(w.id)).length
    return {
      number: lesson.number,
      titleEs: lesson.titleEs,
      hintEs: lesson.hintEs,
      known: k,
      total: words.length,
      ratio: words.length ? k / words.length : 0,
    }
  })
}

/** Общий прогресс словаря, 0..1 */
export function overallProgress(progress: Progress): number {
  return knownWordsCount(progress) / WORD_COUNT
}


/**
 * Прогноз интервальных повторений по дням (для «Previsión de repasos»
 * на дашборде). Просроченные карточки попадают в «hoy». days[0] —
 * сегодня, days[1] — завтра…; later — карточки за пределами окна.
 * Карточек без расписания прогноз не считает: новые карточки
 * выученных слов вводятся порцией в день по квоте SRS_NEW_PER_DAY.
 */
export interface SrsForecast {
  /** Число карточек по дням: индекс 0 — сегодня */
  days: number[]
  /** Карточки позже окна прогноза */
  later: number
}

export function srsForecast(progress: Progress, now: number = Date.now(), days = 7): SrsForecast {
  const srs = progress.srs ?? {}
  const known = knownSet(progress)
  const buckets = new Array<number>(days).fill(0)
  let later = 0
  const start = new Date(now)
  start.setHours(0, 0, 0, 0)
  const dayMs = 86_400_000
  for (const id of known) {
    const card = srs[id]
    if (!card) continue
    const offset = Math.floor((card.due - start.getTime()) / dayMs)
    if (offset <= 0) buckets[0] += 1
    else if (offset < days) buckets[offset] += 1
    else later += 1
  }
  return { days: buckets, later }
}

/** Сколько верных ответов осталось до «выучено» */
export function answersToKnown(progress: Progress, wordId: string): number {
  const wp = progress.words[wordId]
  if (!wp) return KNOWN_THRESHOLD
  return Math.max(0, KNOWN_THRESHOLD - wp.correct)
}

// ============================================================
// Живые примеры фраз для проекций: цифра «+22 302 frases» рядом
// с примерами «Quiero este café, Este es mi padre…» превращается
// из абстракции в мотивацию. (Зеркало vamos.)
// ============================================================

/** Сколько шаблонов сканируем на примеры (фронт словаря: np-шаблоны,
 *  в которых живёт большинство слов, — в начале списка) */
const EXAMPLES_TEMPLATES = 25
/** Бюджет обхода заполнений одного шаблона (walkFills — с strides:
 *  покрывает всё пространство понемногу, а не первые N фраз подряд) */
const EXAMPLES_LEAVES = 120

/** Рендер заполнения в карточку примера: ru (что скажет) + es + слова */
function phraseFromFill(
  t: Template,
  fill: Fill,
  kind: PhraseKind,
): EnumeratedPhrase {
  const ids = new Set<string>()
  for (const v of Object.values(fill)) {
    if (v && typeof v === 'object' && 'id' in v) ids.add((v as { id: string }).id)
  }
  for (const id of t.requires) ids.add(id)
  const sorted = [...ids].sort()
  return {
    key: `${t.id}|${sorted.join(',')}|${kind}`,
    templateId: t.id,
    kind,
    // в davai русская фраза — ЦЕЛЬ (пользователь её произносит),
    // испанская — источник; ударения из рендера убираем, как в практике
    es: t.es(fill, kind),
    ru: stripAccent(t.render(fill, kind)),
    words: sorted.map((id) => getWord(id)),
  }
}

/**
 * Примеры НОВЫХ фраз для списка слов разом (страница «Возможности»).
 * Один проход по фронту шаблонов на ВСЕ слова: для каждого шаблона,
 * готового при расширенном множестве (known + слова-кандидаты),
 * обход с ограничением (walkFills со strides — равномерно по всему
 * пространству) и раздача примеров словам из этих фраз. Фраза с
 * неизученным словом w по определению НОВАЯ — фильтр прироста не нужен.
 * Возвращает Map wordId → до perWord примеров.
 */
export function opportunityExamplesBulk(
  known: Set<string>,
  wordIds: string[],
  perWord = 3,
): Map<string, EnumeratedPhrase[]> {
  const result = new Map<string, EnumeratedPhrase[]>()
  for (const id of wordIds) result.set(id, [])
  const hungry = new Set(wordIds)
  if (hungry.size === 0) return result
  const ext = new Set(known)
  for (const id of wordIds) ext.add(id)
  const seen = new Map<string, Set<string>>()
  const templates = allTemplates()
  const cap = Math.min(templates.length, EXAMPLES_TEMPLATES)
  for (let i = 0; i < cap && hungry.size > 0; i++) {
    const t = templates[i]!
    if (!t.requires.every((id) => ext.has(id))) continue
    walkFillsBounded(
      t,
      ext,
      (fill, kind) => {
        const p = phraseFromFill(t, fill, kind)
        if (!p.ru) return
        for (const w of p.words) {
          if (!hungry.has(w.id) || known.has(w.id)) continue
          let seenSet = seen.get(w.id)
          if (!seenSet) {
            seenSet = new Set()
            seen.set(w.id, seenSet)
          }
          const k = normalizePhraseKey(p.ru)
          if (seenSet.has(k)) continue
          seenSet.add(k)
          result.get(w.id)!.push(p)
          if (result.get(w.id)!.length >= perWord) hungry.delete(w.id)
        }
      },
      { maxLeaves: EXAMPLES_LEAVES },
    )
  }
  return result
}

/**
 * Примеры фраз, которые откроет «ключ» (набор нехватаемых слов):
 * шаблоны, разблокируемые набором, — самые богатые первыми,
 * из каждого по одному примеру (разнообразие шаблонов).
 */
export function unlockExamples(
  known: Set<string>,
  missingIds: string[],
  limit = 3,
): EnumeratedPhrase[] {
  const ext = new Set(known)
  for (const id of missingIds) ext.add(id)
  const allSet = new Set(ALL_WORDS.map((w) => w.id))
  const unlocked = allTemplates()
    .filter((t) => t.requires.every((id) => ext.has(id)) && !t.requires.every((id) => known.has(id)))
    .sort((a, b) => countTemplate(b, allSet) - countTemplate(a, allSet))
    .slice(0, 6)
  const out: EnumeratedPhrase[] = []
  const seen = new Set<string>()
  for (const t of unlocked) {
    if (out.length >= limit) break
    walkFillsBounded(
      t,
      ext,
      (fill, kind) => {
        if (out.length >= limit) return
        const p = phraseFromFill(t, fill, kind)
        if (!p.ru) return
        const k = normalizePhraseKey(p.ru)
        if (seen.has(k)) return
        seen.add(k)
        out.push(p)
      },
      { maxLeaves: 24 },
    )
  }
  return out.slice(0, limit)
}

// ============================================================
// «Mis frases»: обратный индекс «ключ фразы → ru/es/урок».
// Ключи личной коллекции — нормализованные РУССКИЕ тексты
// (без ударений — как плитки практики); перевод ищется перечислением
// фраз ИЗВЕСТНЫХ слов. Индекс кешируется по составу известных слов.
// ============================================================

/** Запись индекса: всё, что нужно карточке «Mis frases» */
export interface KnownPhraseEntry {
  /** Испанский текст — перевод-источник */
  es: string
  /** Русская фраза (то, что произносит пользователь), без ударений */
  ru: string
  /** Урок шаблона фразы — бейдж «lección N» в коллекции */
  lesson: number
  kind: PhraseKind
}

const mineIndexCache = new Map<string, Map<string, KnownPhraseEntry>>()

/** Ключ фразы для индекса коллекции: как в практике — без ударений */
function ruPhraseKey(ru: string): string {
  return normalizePhraseKey(stripAccent(ru))
}

/**
 * Индекс всех фраз из известных слов: ключ → ru/es/урок.
 * Дорогой (полное перечисление доступных фраз), поэтому: вызывается
 * только на вкладке «Мои» и кешируется по составу известных слов.
 */
export function knownPhraseIndex(progress: Progress): Map<string, KnownPhraseEntry> {
  const known = knownSet(progress)
  const key = setKey(known)
  const hit = mineIndexCache.get(key)
  if (hit) return hit
  const index = new Map<string, KnownPhraseEntry>()
  for (const t of allTemplates()) {
    if (!templateReady(t, known)) continue
    const total = countTemplate(t, known)
    if (total === 0) continue
    const { phrases } = enumerateTemplate(t, known, 0, total)
    for (const p of phrases) {
      const k = ruPhraseKey(p.ru)
      if (k && !index.has(k)) {
        index.set(k, { es: p.es, ru: p.ru, lesson: t.lesson, kind: p.kind })
      }
    }
  }
  if (mineIndexCache.size > 4) mineIndexCache.clear()
  mineIndexCache.set(key, index)
  return index
}

/** Карточка «Mis frases»: лайк + перевод + счётчик произнесений */
export interface MinePhrase {
  /** Нормализованный ключ (= ключ likedPhrases/spokenPhrases) */
  key: string
  /** Когда лайкнули (epoch ms) — сортировка коллекции */
  likedAt: number
  /** Сколько раз произнесено вслух */
  spoken: number
  /** Русская фраза (то, что произносит пользователь) */
  ru: string
  /** Испанский перевод (null — фраза не нашлась в индексе) */
  es: string | null
  /** Урок шаблона фразы (null — не нашлась) */
  lesson: number | null
  kind: PhraseKind | null
}

/**
 * Личная коллекция: 👍-фразы прогресса, новые сверху, с переводом
 * из индекса и речевым счётчиком каждой фразы.
 */
export function myPhrases(progress: Progress): MinePhrase[] {
  const liked = progress.likedPhrases ?? {}
  const spoken = progress.spokenPhrases ?? {}
  const index = knownPhraseIndex(progress)
  return Object.entries(liked)
    .sort((a, b) => b[1] - a[1])
    .map(([key, at]) => {
      const hit = index.get(key)
      return {
        key,
        likedAt: at,
        spoken: spoken[key] ?? 0,
        ru: hit?.ru ?? key.charAt(0).toUpperCase() + key.slice(1),
        es: hit?.es ?? null,
        lesson: hit?.lesson ?? null,
        kind: hit?.kind ?? null,
      }
    })
}
