// ============================================================
// shared/conj.ts — дрилл спряжений «Conjugaciones» (режим практики).
//
// Зеркало vamos-конж (по мотивам Conjugato: «угадай форму»:
// местоимение + инфинитив → напиши форму), адаптированное под
// русский язык курса davai:
// — только ВСТРЕЧАВШИЕСЯ глаголы (practicePool: слова уроков и
//   сессий) — незнакомых форм не будет, как в практике;
// — не парадигма-дамп, а ОДНА форма за раз: ты/работать → «работаешь»;
// — ОСИ — формы русского глагола, отпираемые гейтами уроков:
//   presente/futuro (урок 8 — основные глаголы), императив «ты»
//   (урок 14 — «Дайте, пожалуйста» и спасательные фразы),
//   pasado (урок 15 — terminación -л/-ла/-ли), вежливый императив
//   «вы» (урок 33 — зеркало usted-шаблонов vamos);
//   фильтр «Только неправильные» (Conjugato) НЕ зеркалится: честного
//   определения неправильного русского глагола по хранимым формам
//   без спрягающей машины не построить (писать → пишу — мутация
//   основы), а оси и так разделяют материал;
// — у совершенных видов (сказать, приехать…) «настоящее» — это
//   будущее время (forms хранит будущее: скажу/скажешь) — ось одна,
//   подпись в карточке меняется (Presente ↔ Futuro);
// — прошедшее не спрягается по лицам, а согласуется по РОДУ:
//   варианты оси — он/она/они (m/f/pl);
// — ответ записывается в статистику САМОГО ГЛАГОЛА (wordIds) —
//   слабый глагол попадает в «Palabras débiles» и SRS.
//
// Формы считаются тем же кодом, что генерирует фразы курса
// (ru-morph.ts: ruVerbPast — включая нерегулярные шёл/мог/ела и
// возвратные смеялся/смеялась) — дрилл никогда не противоречит
// фразам практики.
// ============================================================

import type { VerbPerson, Word } from './types'
import { ruVerbPast, stripAccent } from './phrases/ru-morph'
import { esPastForm } from './phrases/es-past'
import { accentPastLikeInfinitive } from './phrases/transcription'
import type { Exercise } from './practice'

/**
 * Способ ответа в дрилле: набрать форму («type», как в Conjugato),
 * сказать голосом («say») или выбрать из вариантов («choice»).
 * Выбор — чипами над упражнением, хранится в settings.conjMode.
 */
export type ConjAnswerMode = 'type' | 'say' | 'choice'

/** Оси дрилла: id совпадает с ключом i18n conj.axis.<id> */
export type ConjAxis = 'present' | 'past' | 'impT' | 'impVy'

/**
 * Лица дрилла: лица настоящего/будущего (я…они) и РОДОВЫЕ варианты
 * прошедшего (русское прошедшее согласуется по роду, а не по лицу).
 */
export type ConjPerson = VerbPerson | 'past-m' | 'past-f' | 'past-pl'

/** Ось дрилла: id + урок-гейт (правило оси пройдено не позже) */
export interface ConjAxisDef {
  id: ConjAxis
  /** Урок, после которого ось появляется в дрилле */
  gate: number
}

/**
 * Оси дрилла в порядке гейтов, по курсу davai:
 * presente/futuro — урок 8 (основные глаголы, модальное Conjugación);
 * императив «ты» — урок 14 («Дайте, пожалуйста», IMP-шаблоны);
 * pasado — урок 15 (терминация -л/-ла/-ли);
 * вежливый императив «вы» — урок 33 (зеркало usted-шаблонов vamos).
 */
export const CONJ_AXES: ConjAxisDef[] = [
  { id: 'present', gate: 8 },
  { id: 'impT', gate: 14 },
  { id: 'past', gate: 15 },
  { id: 'impVy', gate: 33 },
]

/** Оси, доступные на границе уроков maxLesson (уровень пользователя) */
export function conjAxesFor(maxLesson: number): ConjAxisDef[] {
  return CONJ_AXES.filter((a) => a.gate <= maxLesson)
}

/**
 * Местоимение-подлежащее для промпта: русское (то, что видит
 * ученик — как испанское в vamos) + испанский подсказ (tú = ты).
 * Многосложные — с ударением (она́, они́): в дрилле всё русское
 * показывается с метками (запрос пользователя). Односложные
 * (я, ты, мы, вы, он) — без меток, как принято в словарях.
 */
export const CONJ_PRONOUNS: Record<VerbPerson, { ru: string; es: string }> = {
  '1s': { ru: 'я', es: 'yo' },
  '2s': { ru: 'ты', es: 'tú' },
  '3s': { ru: 'он/она́', es: 'él/ella' },
  '1p': { ru: 'мы', es: 'nosotros' },
  '2p': { ru: 'вы', es: 'ustedes' },
  '3p': { ru: 'они́', es: 'ellos' },
}

/** Местоимения родовых вариантов прошедшего: он читал / она читала / они читали */
export const CONJ_PAST_PRONOUNS: Record<'past-m' | 'past-f' | 'past-pl', { ru: string; es: string }> = {
  'past-m': { ru: 'он', es: 'él' },
  'past-f': { ru: 'она́', es: 'ella' },
  'past-pl': { ru: 'они́', es: 'ellos' },
}

/**
 * Лица оси: presente — все шесть (русское будущее тоже: у совершенных
 * видов forms хранит будущее), pasado — три родовых, императивные —
 * форма одна (лицо не выбирается).
 */
export function conjPersonsOf(axis: ConjAxis): ConjPerson[] {
  if (axis === 'present') return ['1s', '2s', '3s', '1p', '2p', '3p']
  if (axis === 'past') return ['past-m', 'past-f', 'past-pl']
  return []
}

/**
 * Местоимение упражнения: для императивных осей фиксированное
 * (форма одна), для прошедшего — родовое, для остальных — лицо.
 */
export function conjPronounOf(axis: ConjAxis, person?: ConjPerson): { ru: string; es: string } {
  if (axis === 'impT') return { ru: 'ты', es: 'tú' }
  if (axis === 'impVy') return { ru: 'вы', es: 'ustedes' }
  if (axis === 'past') return CONJ_PAST_PRONOUNS[(person ?? 'past-m') as 'past-m' | 'past-f' | 'past-pl']!
  return CONJ_PRONOUNS[(person ?? '1s') as VerbPerson]!
}

/**
 * Лицо при переходе между осями (реактивные чипы и дистракторы):
 * «ты» в прошедшем — мужской род (ты читал), «они» — мн.ч.; родовое
 * прошедшее в настоящем — 3-е лицо (она читала → она читает);
 * императив — форма одна, лицо не играет роли. null — ось не
 * соотнесена с лицом (императивная → императивная).
 */
export function conjCrossPerson(person: ConjPerson | undefined, to: ConjAxis): ConjPerson | undefined {
  if (to === 'impT' || to === 'impVy') return undefined
  if (to === 'past') return person === '3p' ? 'past-pl' : 'past-m'
  // с императивной оси лица нет — на новой оси лицо выбирается заново
  if (person === undefined) return undefined
  if (person === 'past-m' || person === 'past-f') return '3s'
  return person === 'past-pl' ? '3p' : '3s'
}

/**
 * Форма глагола по оси и лицу. Настоящее/будущее — хранимые forms
 * (у совершенных видов — будущее: скажу/скажешь); прошедшее —
 * морфология курса ruVerbPast (нерегулярные шёл/мог/ела и возвратные
 * смеялся/смеялась — из данных или правил); императивы — хранимые
 * формы с ударением (чита́й / чита́йте), у глагола без них ось пустая.
 */
export function conjForm(verb: Word, axis: ConjAxis, person: ConjPerson = '2s'): string {
  const v = verb.verb
  if (!v) return ''
  switch (axis) {
    case 'present':
      return v.forms[person as VerbPerson] ?? ''
    case 'past': {
      const p = person as 'past-m' | 'past-f' | 'past-pl'
      if (p === 'past-f') return ruVerbPast(verb, 'f', 'sg')
      if (p === 'past-pl') return ruVerbPast(verb, 'm', 'pl')
      return ruVerbPast(verb, 'm', 'sg')
    }
    case 'impT':
      return v.impT ?? ''
    case 'impVy':
      return v.impVy ?? ''
  }
}

// ============================================================
// УДАРЕНИЯ: в дрилле всё русское показывается с метками — варианты
// «выбрать», пояснение после ответа, местоимения (запрос
// пользователя «поставь ударение в русских словах»). Настоящее —
// formsAccent из данных; императивы хранятся с ударением; прошедшее
// — правило транскрипции «тот же слог, что в инфинитиве» + таблица
// исключений (подвижное женское: писала́; ё-глаголы: берегла́).
// ============================================================

/**
 * Прошедшее, где правило «слог инфинитива» не работает: подвижное
 * женское ударение (жила́, писала́, брала́), ё-глаголы (берегла́/
 * берегли́) и безметочные инфинитивы (могла́, е́ла). Проверено по
 * словарю; форма в таблице обязана совпадать с построенной морфологией
 * без учёта меток — иначе она игнорируется (страховка от расползания
 * данных).
 */
const PAST_ACCENT: Record<string, { m?: string; f?: string; pl?: string }> = {
  'v-zhit': { f: 'жила́', pl: 'жи́ли' },
  'v-znat': { f: 'зна́ла', pl: 'зна́ли' },
  'v-pisat': { f: 'писала́' },
  'v-pet': { f: 'пела́', pl: 'пе́ли' },
  'v-pit': { f: 'пила́', pl: 'пи́ли' },
  'v-shit': { f: 'шила́' },
  'v-brat': { f: 'брала́' },
  'v-lavar': { f: 'мыла́', pl: 'мы́ли' },
  'v-myt': { f: 'мыла́сь' },
  'v-britsya': { f: 'брила́сь' },
  'v-moch': { f: 'могла́', pl: 'могли́' },
  'v-est': { f: 'е́ла', pl: 'е́ли' },
  'v-vyiti': { f: 'вышла́' },
  'v-berech': { f: 'берегла́', pl: 'берегли́' },
}

/** Гласные русского алфавита (для подсчёта слогов) */
const RU_VOWELS = new Set(['а', 'е', 'ё', 'и', 'о', 'у', 'ы', 'э', 'ю', 'я'])

/**
 * Форма прошедшего с ударением. Порядок:
 * 1) «ё»/метка в форме — она и есть ответ (шёл, чита́й);
 * 2) таблица исключений (писала́/берегла́/могла́);
 * 3) правило транскрипции «тот же слог, что в инфинитиве» (рабо́тал);
 * 4) односложная форма — гласная одна, ударение детерминировано
 *    (жил → жи́л, шла → шла́, мог → мо́г);
 * 5) многосложная без правила — как построила морфология (не рискуем).
 */
export function conjPastAccent(verb: Word, form: string, person: ConjPerson = 'past-m'): string {
  if (!form || form.includes('ё') || form.includes('\u0301')) return form
  const key = person === 'past-f' ? 'f' : person === 'past-pl' ? 'pl' : 'm'
  const fixed = PAST_ACCENT[verb.id]?.[key]
  if (fixed && stripAccent(fixed) === form) return fixed
  const byInf = accentPastLikeInfinitive(verb, form)
  if (byInf && byInf !== form) return byInf
  const chars = [...form]
  let vowels = 0
  let idx = -1
  for (let i = 0; i < chars.length; i++) {
    if (RU_VOWELS.has(chars[i]!)) {
      vowels++
      idx = i
    }
  }
  if (vowels === 1 && idx >= 0) {
    return chars.slice(0, idx + 1).join('') + '\u0301' + chars.slice(idx + 1).join('')
  }
  return form
}

/**
 * Форма для ПОКАЗА (варианты «выбрать», пояснение после ответа):
 * present — formsAccent с ударением (рабо́таю); прошедшее —
 * conjPastAccent (писала́/берегла́); императивы хранятся с ударением
 * (чита́й). Одна функция для ВСЕХ мест показа — варианты и пояснение
 * не разойдутся с каноничным ответом.
 */
export function conjFormAccent(verb: Word, axis: ConjAxis, person: ConjPerson = '2s'): string {
  const form = conjForm(verb, axis, person)
  if (axis === 'present') return verb.verb?.formsAccent?.[person as VerbPerson] ?? form
  if (axis === 'past') return conjPastAccent(verb, form, person)
  return form
}

/**
 * Испанский перевод формы (пояснение после ответа: «работаю —
 * yo trabajo»): данные курса esForms/esImp/esImpVy, прошедшее —
 * esPastForm (indefinido). Русское прошедшее двусмысленно
 * («он читал» = и leía, и leyó), но весь курс переводит его
 * INDEFINIDO-шаблонами уроков 15–17 («Ayer leí el libro»), поэтому
 * глосс дрилла совпадает с фразами практики — прежний запрет
 * («глосс не выдумываем») снят запросом «перевод не везде»
 * (зеркало.fix vamos 04cf72f).
 */
export function conjEsGloss(verb: Word, axis: ConjAxis, person: ConjPerson = '2s'): string | undefined {
  const v = verb.verb
  if (!v) return undefined
  if (axis === 'present') return v.esForms?.[person as VerbPerson]
  if (axis === 'impT') return v.esImp
  if (axis === 'impVy') return v.esImpVy
  if (axis === 'past') {
    // Русское прошедшее согласуется по роду («читал/читала/читали»),
    // испанский эквивалент — indefinido, ТОТ ЖЕ esPastForm, что рендерит
    // шаблоны прошедших уроков 15–17: дрилл не противоречит фразам.
    // Род → испанское лицо: él/ella → 3s (в indefinido рода нет),
    // ellos → 3p (зеркало.fix vamos 04cf72f: «перевод не везде» —
    // у оси past объяснения не было вовсе)
    return esPastForm(v.esInf ?? '', person === 'past-pl' ? '3p' : '3s')
  }
  return undefined
}

/** Есть ли у глагола форма для оси (императивные оси — только хранимые) */
export function conjVerbSupports(verb: Word, axis: ConjAxis): boolean {
  const v = verb.verb
  if (!v) return false
  if (axis === 'impT') return Boolean(v.impT)
  if (axis === 'impVy') return Boolean(v.impVy)
  // present: forms есть у всех глаголов курса; past: строит морфология
  return true
}

/**
 * Текст озвучки ответа: С ПОДЛЕЖАЩИМ «ты работаешь», а не голая форма
 * (зеркало vamos 542bf42 — запрос пользователя: «озвучка в ответа
 * вместе с местоимением»). Императивные оси — форма одна и звучит
 * одна («читай», «читайте»): подлежащее с императивом не произносят.
 * Местоимение — без меток ударения (синтез их не читает) и без
 * составных («он/она́» → «он»): форма настоящего работает с любым
 * родом. Вход — pronRu из conjPronounOf и форма БЕЗ ударений
 * (canonicalPlain).
 */
export function conjSpeechText(pronRu: string, axis: ConjAxis, plainForm: string): string {
  if (axis === 'impT' || axis === 'impVy') return plainForm
  const p = stripAccent((pronRu.split('/')[0] ?? pronRu).trim())
  return p ? `${p} ${plainForm}` : plainForm
}

/**
 * Пул глаголов оси из заданного источника (встречавшийся материал
 * практики).
 */
export function conjVerbsForAxis(source: Word[], axis: ConjAxis): Word[] {
  return source.filter((w) => w.pos === 'verb' && w.verb && conjVerbSupports(w, axis))
}

/**
 * Русские подписи осей — пояснения к дистракторам в режиме
 * «выбрать» («es la forma de…» / «es presente»). Испанский текст
 * (родной язык ученика), русское — само имя формы, как глоссы
 * optionNotes во всех упражнениях курса. У совершенных видов
 * «настоящее» — будущее (conjExercise зовёт axisNoteFor).
 */
const AXIS_NOTE: Record<ConjAxis, string> = {
  present: 'es presente',
  past: 'es pasado',
  impT: 'es imperativo («ты»)',
  impVy: 'es imperativo («вы»)',
}

/** Подпись оси с учётом вида глагола (perf: настоящее = будущее) */
function axisNoteFor(verb: Word, axis: ConjAxis): string {
  if (axis === 'present' && verb.verb?.aspect === 'perf') return 'es futuro'
  return AXIS_NOTE[axis]
}

/** Перемешивание Фишера–Йетса с внешним жребием (детерминизм в тестах) */
function shuffle<T>(arr: T[], rand: () => number): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[a[i], a[j]] = [a[j]!, a[i]!]
  }
  return a
}

/**
 * Варианты для режима «выбрать»: верная форма + 3 дистрактора ТОГО ЖЕ
 * глагола — другие лица той же оси (знаешь лицо) и то же лицо других
 * осей (знаешь время: читает vs читал vs читай). На императивных осях
 * форма у глагола одна — пул добирается формами других глаголов ТОЙ ЖЕ
 * оси (otherVerbs). axes — оси, доступные уровню: дистракторы не заходят
 * в оси, чьи правила ещё не пройдены. Отметки — пояснение «что это
 * на самом деле» после неверного выбора.
 */
function conjChoices(
  verb: Word,
  axis: ConjAxis,
  person: ConjPerson | undefined,
  answer: string,
  axes: ConjAxis[],
  otherVerbs: Word[],
  rand: () => number,
): { options: string[]; answerIndex: number; notes: Record<string, string> } {
  const imp = axis === 'impT' || axis === 'impVy'
  const seen = new Set([answer.toLowerCase()])
  const pool: Array<{ form: string; note?: string }> = []
  const add = (form: string, note?: string) => {
    if (!form) return
    const key = form.toLowerCase()
    if (seen.has(key)) return
    seen.add(key)
    pool.push({ form, note })
  }
  // 1) та же ось, другие лица (у императивных осей форма одна — пропуск);
  //    варианты — с ударением (conjFormAccent), как весь показ в дрилле
  if (!imp) {
    for (const p of conjPersonsOf(axis)) {
      if (p === person) continue
      add(conjFormAccent(verb, axis, p), `es la forma de «${conjPronounOf(axis, p).ru}»`)
    }
  }
  // 2) другие доступные оси: лицо переносится между осями (ты → м.р.
  //    прошедшего, они → мн.ч.); на императивных лицо не играет роли.
  //    На императивных осях добираем ЕЩЁ ЛИЦАМИ осей-доноров того же
  //    глагола: у глагола императивная форма одна, а «мешок без
  //    возврата» к концу сессии оставляет мало неиспользованных глаголов
  //    оси — добивке (3) нечем работать, и «выбрать» срывалось на ввод
  //    с заголовком «Elige…» (скриншот пользователя: говори́ть ·
  //    Imperativo tú). Лица доноров уже пройдены — presente открывается
  //    уроком 8 раньше императива (14), вариант честен: различает время
  for (const a of axes) {
    if (a === axis) continue
    if (!conjVerbSupports(verb, a)) continue
    const p = conjCrossPerson(person, a) ?? '2s'
    add(conjFormAccent(verb, a, p), axisNoteFor(verb, a))
    if (imp) {
      // ещё три случайных лица той же оси-донора («es la forma de «я»»);
      // три, а не два: impT-ответ может совпасть с формой 2s настоящего
      // (есть: императив «е́шь» = «ты ешь») — слот съедает дедупликация
      const ps = shuffle(conjPersonsOf(a), rand)
        .filter((x) => x !== p)
        .slice(0, 3)
      for (const x of ps) {
        add(conjFormAccent(verb, a, x), `es la forma de «${conjPronounOf(a, x).ru}»`)
      }
    }
  }
  // 3) добивка формами других глаголов той же оси (императивы)
  for (const w of shuffle(otherVerbs, rand)) {
    if (pool.length >= 3) break
    const persons = conjPersonsOf(axis)
    const p = persons.length
      ? persons[Math.floor(rand() * persons.length)]!
      : '2s'
    add(conjFormAccent(w, axis, p))
  }
  const distractors = shuffle(pool, rand).slice(0, 3)
  const options = shuffle([answer, ...distractors.map((d) => d.form)], rand)
  const answerIndex = options.findIndex((o) => o === answer)
  const notes: Record<string, string> = {}
  for (const d of distractors) if (d.note) notes[d.form] = d.note
  return { options, answerIndex, notes }
}

/**
 * Упражнение-дрилл: «рабо́тать — trabajar · ты (tú) · Presente» →
 * введи/скажи/выбери «работаешь». Императивные оси — форма без лица
 * (она одна).
 *
 * ЛИЦО ВЫБИРАЕТСЯ ДО ФОРМЫ — та же схема, что в vamos (дрилл не
 * требует «eres» на вопрос про «ustedes»).
 *
 * mode='choice' — варианты из conjChoices; если дистракторов меньше
 * двух (экзотика) — честный откат на ввод формы: options пуст, а
 * conjMode понижается до 'type' — заголовок обещает «Escribe…», а не
 * «Elige…» над полем ввода (упавшая сборка вариантов не должна лгать).
 *
 * fixedPerson — перестройка БЕЗ смены вопроса (реактивные чипы):
 * смена способа ответа/оси не должна подменять и лицо — та же
 * карточка «ты · работать», другое время/способ. Лицо, не совместимое
 * с новой осью, переносит conjCrossPerson (ты → м.р. прошедшего);
 * для императивных осей лицо не показывается (форма одна).
 *
 * Варианты «выбрать» и пояснение — с ударением (conjFormAccent);
 * typeAnswer остаётся без меток — проверка ввода их не различает.
 */
export function conjExercise(
  verb: Word,
  axis: ConjAxis,
  rand: () => number = Math.random,
  mode: ConjAnswerMode = 'type',
  axes: ConjAxis[] = CONJ_AXES.map((a) => a.id),
  otherVerbs: Word[] = [],
  fixedPerson?: ConjPerson,
): Exercise | null {
  const imp = axis === 'impT' || axis === 'impVy'
  const persons = conjPersonsOf(axis)
  const person: ConjPerson | undefined = imp
    ? undefined
    : (fixedPerson ?? persons[Math.floor(rand() * persons.length)]!)
  const form = conjForm(verb, axis, person ?? '2s')
  if (!form) return null
  const display = conjFormAccent(verb, axis, person ?? '2s')
  const gloss = conjEsGloss(verb, axis, person ?? '2s')
  const ru = verb.ruAccent ?? verb.ru
  // Варианты — от показа с ударением: метки в вариантах не ломают
  // проверку (режим «выбрать» сверяет ИНДЕКС, не строку)
  const choices =
    mode === 'choice'
      ? conjChoices(verb, axis, person, display, axes, otherVerbs, rand)
      : null
  const asChoice = choices && choices.options.length >= 3 ? choices : null
  return {
    kind: 'conj',
    questionRu: ru,
    questionEs: verb.es,
    ...(asChoice
      ? { options: asChoice.options, answerIndex: asChoice.answerIndex }
      : { options: [], answerIndex: -1 }),
    answerRu: display,
    typeAnswer: form.toLowerCase(),
    wordIds: [verb.id],
    conjAxis: axis,
    conjMode: asChoice
      ? 'choice'
      : // choice, которому не хватило вариантов, честно понижается до ввода:
        // «Elige…» над полем «escribe…» — рассинхрон заголовка и тела (баг
        // скриншота пользователя); say без вариантов валиден (микрофон)
        mode === 'choice'
        ? 'type'
        : mode,
    ...(imp ? {} : { conjPerson: person }),
    // у совершенных видов «настоящее» — будущее: подпись оси в карточке
    ...(axis === 'present' && verb.verb?.aspect === 'perf' ? { conjFuture: true } : {}),
    ...(asChoice && Object.keys(asChoice.notes).length ? { optionNotes: asChoice.notes } : {}),
    // Испанский перевод С ПОДЛЕЖАЩИМ для presente и pasado: «tú trabajas»,
    // «ella leyó», «ustedes trabajan» (зеркало vamos d927c68 — запрос
    // пользователя: внизу «usted gana — Вы выигрываете», а не «gana —
    // выигрывает»; полная русская фраза «она прочитала» — жирная строка
    // карточки, дубля формы дважды нет). Императивы — глосс уже с лицом
    // («lee», «lea»), подлежащего не ставят; прошедшее — родовое
    // местоимение («él/ella/ellos») + indefinido (в нём рода нет)
    explanation: (gloss && (axis === 'present' || axis === 'past')
      ? `${conjPronounOf(axis, person).es} ${gloss}`.trim()
      : gloss) ?? '',
  }
}
