// ============================================================
// shared/phrases/diff-hint.ts — целевая подсказка при неверной сборке.
//
// Сравниваем собранную фразу с правильной (и с вариантами без
// подлежащего-местоимения): определяем ЧТО именно отличается —
// порядок слов, лишнее слово, пропущенное слово, форма слова —
// и отдаём короткую подсказку на испанском.
//
//   согласование лица — «я» требует «читаю», «читает» — другое лицо;
//   время глагола      — здесь pasado, нужна форма «читал»;
//   род прошедшего     — «она» требует «читала»;
//   вид                — результат просит совершенный «сделал»,
//                        «делал» — процесс (видовая пара из словаря);
//   падеж              — после «много» родительный; «с» / «стать» —
//                        творительный; одушевлённое вин. = род.;
//   согласование прилагательного/определителя по роду и числу.
//
// ДВА индекса форм — два уровня подсказки:
// 1) ПОЛНЫЙ индекс (Reading): все оси словаря — настоящее/будущее
//    (совершенный вид), прошедшее (ruVerbPast + нерегулярные),
//    императивы, инфинитив, 6 падежей существительных в двух числах
//    (ruNounForm), формы прилагательных и определителей, косвенные
//    местоимений. Один токен может иметь несколько прочтений («книги»
//    — род. ед. И им. мн.) — подсказка перебирает их, не называя
//    неверный падеж. Для ОДНОЙ однозначной замены объясняет правило
//    по ситуации (subject, квантификаторы, «с/стать»).
// 2) КОМПАКТНЫЙ индекс (DRILL_FORMS): токен → формы глаголов по осям
//    дрилла (presente/pasado/impT/impVy — conjForm). Если лишнее и
//    пропущенное — формы ОДНОГО глагола, а полный индекс замену не
//    классифицировал, объясняет СУТЬ ошибки: время / лицо /
//    вежливость («говори» против «говорите» — императив «tú» против
//    «ustedes», не время). Пары только внутри одного глагола:
//    совпадение формы двух разных глаголов отношения не создаёт.
//
// Если ошибок несколько (больше одной замены) — общий совет сравнить
// фразы слово за словом.
// Порт подсказок «по ситуации» vamos 91484a4: там испанская форма
// обязана совпадать по времени с русским глаголом, здесь русская
// форма обязана совпадать по лицу/времени/виду/падежу с ситуацией.
// ============================================================

import type { Gender, GramNumber, RuCase, VerbPerson, Word } from '../types'
import { RU_CASE_LABELS } from '../types'
import { ALL_WORDS } from '../data/words'
import { conjForm, CONJ_AXES, type ConjAxis, type ConjPerson } from '../conj'
import { ruNounForm, ruVerbPast, stripAccent } from './ru-morph'

// ------------------------------------------------------------
// КОМПАКТНЫЙ индекс осей дрилла: токен → (глагол × ось)
// ------------------------------------------------------------


interface VerbFormRef {
  verbId: string
  axis: ConjAxis
}

/** Токен → прочтения (глагол × ось). Без ударений, в нижнем регистре */
const DRILL_FORMS = new Map<string, VerbFormRef[]>()
let drillFormsBuilt = false

function buildDrillForms(): void {
  if (drillFormsBuilt) return
  drillFormsBuilt = true
  for (const w of ALL_WORDS) {
    if (w.pos !== 'verb' || !w.verb) continue
    for (const axis of CONJ_AXES) {
      // императив не спрягается по лицам — одна форма на ось
      const persons: ConjPerson[] =
        axis.id === 'past'
          ? ['past-m', 'past-f', 'past-pl']
          : axis.id === 'present'
            ? ['1s', '2s', '3s', '1p', '2p', '3p']
            : ['2s']
      for (const person of persons) {
        const form = conjForm(w, axis.id, person)
        if (!form) continue
        const token = stripAccent(form).toLowerCase()
        const refs = DRILL_FORMS.get(token) ?? []
        if (!refs.some((r) => r.verbId === w.id && r.axis === axis.id)) {
          refs.push({ verbId: w.id, axis: axis.id })
        }
        DRILL_FORMS.set(token, refs)
      }
    }
  }
}

type VerbMismatch = 'axis' | 'person' | 'politeness'

/** Оба токена — формы одного глагола? Какая разница между ними */
function verbMismatch(bt: string, at: string): VerbMismatch | null {
  buildDrillForms()
  const bRefs = DRILL_FORMS.get(bt)
  const aRefs = DRILL_FORMS.get(at)
  if (!bRefs?.length || !aRefs?.length) return null
  // пары только внутри одного глагола: совпадение формы двух разных
  // глаголов (омонимичные формы) отношение не создаёт
  const pairs = bRefs.flatMap((r) => aRefs.filter((a2) => a2.verbId === r.verbId).map((a2) => ({ r, a2 })))
  if (pairs.length === 0) return null
  const politeness = pairs.some(
    ({ r, a2 }) => (r.axis === 'impT' && a2.axis === 'impVy') || (r.axis === 'impVy' && a2.axis === 'impT'),
  )
  if (politeness) return 'politeness'
  const sameAxis = pairs.some(({ r, a2 }) => r.axis === a2.axis)
  return sameAxis ? 'person' : 'axis'
}

/** Ситуационная подсказка времени/лица/вежливости — null, если это не оно */
function situationalVerbHint(bt: string, at: string): string | null {
  const kind = verbMismatch(stripAccent(bt).toLowerCase(), stripAccent(at).toLowerCase())
  if (!kind) return null
  if (kind === 'axis') {
    return `«${bt}» es el mismo verbo en otro tiempo. Mira el marcador de tiempo de la frase: aquí se necesita «${at}».`
  }
  if (kind === 'politeness') {
    return `«${bt}» es el imperativo de «tú»; la frase pide la forma de «ustedes»: «${at}».`
  }
  return `«${bt}» es otra persona del mismo verbo. ¿Quién hace la acción en la frase? Aquí se necesita «${at}».`
}


// ------------------------------------------------------------
// ПОЛНЫЙ индекс: слово + грамматическая роль формы
// ------------------------------------------------------------

/** Прочтение токена: слово + грамматическая роль формы */
interface Reading {
  word: Word
  kind: 'verb' | 'noun' | 'adj' | 'det' | 'pron'
  /** Ось глагола: настоящее/будущее/прошедшее/императив/инфинитив */
  axis?: 'pres' | 'fut' | 'past' | 'imp' | 'impNeg' | 'inf'
  /** Лицо для настоящего/будущего */
  person?: VerbPerson
  /** Род (прошедшее глагола, формы прилагательных) */
  gender?: Gender
  /** Число (существительные, формы прилагательных/прошедшего мн.ч.) */
  number?: GramNumber
  /** Падеж существительного или местоимения */
  nCase?: RuCase
  /** Форма прилагательного/определителя: m/f/n/pl */
  form?: 'm' | 'f' | 'n' | 'pl'
}

/** Подсказка вежливости императивов — null, если это не оно */
function politenessHint(bt: string, at: string): string | null {
  const kind = verbMismatch(stripAccent(bt).toLowerCase(), stripAccent(at).toLowerCase())
  if (kind === 'politeness') {
    return `«${bt}» es el imperativo de «tú»; la frase pide la forma de «ustedes»: «${at}».`
  }
  return null
}

// ============================================================
// Индекс форм: строится лениво, один раз на процесс
// ============================================================
let FORMS: Map<string, Reading[]> | null = null
/** Видовые пары: id ↔ id парного вида (оба направления) */
let PAIRS: Map<string, string> | null = null

function addReading(index: Map<string, Reading[]>, tok: string, r: Reading): void {
  const key = stripAccent(tok).toLowerCase()
  if (!key) return
  const list = index.get(key)
  if (list) list.push(r)
  else index.set(key, [r])
}

function buildIndex(): { forms: Map<string, Reading[]>; pairs: Map<string, string> } {
  const index = new Map<string, Reading[]>()
  const pairs = new Map<string, string>()
  for (const word of ALL_WORDS) {
    const v = word.verb
    if (v) {
      // настоящее (несовершенный вид) или будущее (совершенный:
      // поле forms хранит будущее время — см. b1-verbs.ts)
      const axis: 'pres' | 'fut' = v.aspect === 'perf' ? 'fut' : 'pres'
      for (const person of Object.keys(v.forms) as VerbPerson[]) {
        addReading(index, v.formsAccent?.[person] ?? v.forms[person], {
          word, kind: 'verb', axis, person,
        })
      }
      // прошедшее: морфология + нерегулярные из данных
      for (const [gender, number, form] of [
        ['m', 'sg', 'm'], ['f', 'sg', 'f'], ['n', 'sg', 'n'], ['m', 'pl', 'pl'],
      ] as [Gender, GramNumber, 'm' | 'f' | 'n' | 'pl'][]) {
        addReading(index, ruVerbPast(word, gender, number), {
          word, kind: 'verb', axis: 'past', gender, number, form,
        })
      }
      // императивы и инфинитив
      if (v.impT) addReading(index, v.impT, { word, kind: 'verb', axis: 'imp' })
      if (v.impNegT) addReading(index, v.impNegT, { word, kind: 'verb', axis: 'impNeg' })
      if (v.impVy) addReading(index, v.impVy, { word, kind: 'verb', axis: 'imp' })
      if (v.impNegVy) addReading(index, v.impNegVy, { word, kind: 'verb', axis: 'impNeg' })
      addReading(index, word.ru, { word, kind: 'verb', axis: 'inf' })
      if (v.aspectPair) {
        pairs.set(word.id, v.aspectPair)
        if (!pairs.has(v.aspectPair)) pairs.set(v.aspectPair, word.id)
      }
      continue
    }
    // существительные: 6 падежей × 2 числа (морфология учитывает
    // pluralOnly/singularOnly и нерегулярные sgCases/plCases)
    if (word.pos === 'noun') {
      for (const nCase of ['nom', 'gen', 'dat', 'acc', 'instr', 'prep'] as RuCase[]) {
        for (const number of ['sg', 'pl'] as GramNumber[]) {
          if (number === 'sg' && word.pluralOnly) continue
          if (number === 'pl' && word.singularOnly) continue
          addReading(index, ruNounForm(word, nCase, number), {
            word, kind: 'noun', nCase, number,
          })
        }
      }
      continue
    }
    // прилагательные и определители: m/f/n/pl (+ кратые формы рад и пр.)
    if (word.adj) {
      for (const form of ['m', 'f', 'n', 'pl'] as const) {
        addReading(index, word.adj[form], { word, kind: 'adj', form, number: form === 'pl' ? 'pl' : 'sg' })
      }
      for (const pred of word.ruPredForms ?? []) addReading(index, pred, { word, kind: 'adj' })
    }
    if (word.det) {
      for (const form of ['m', 'f', 'n', 'pl'] as const) {
        addReading(index, word.det.forms[form], { word, kind: 'det', form, number: form === 'pl' ? 'pl' : 'sg' })
      }
    }
    // местоимения: им. + косвенные (род./дат./вин. — из данных);
    // в им. падеже — лицо: согласование «я» → 1.ª persona
    if (word.pronoun) {
      addReading(index, word.ru, {
        word, kind: 'pron', nCase: 'nom', person: word.pronoun.person,
      })
      if (word.pronoun.gen) addReading(index, word.pronoun.gen, { word, kind: 'pron', nCase: 'gen' })
      if (word.pronoun.dat) addReading(index, word.pronoun.dat, { word, kind: 'pron', nCase: 'dat' })
      if (word.pronoun.acc) addReading(index, word.pronoun.acc, { word, kind: 'pron', nCase: 'acc' })
    }
    // прочие части речи (наречия, предлоги, союзы, числительные) —
    // прочтений не дают: ситуации ловятся прямым сравнением токенов
  }
  return { forms: index, pairs }
}

function pairsMap(): Map<string, string> {
  buildIndexOnce()
  return PAIRS!
}

let BUILT = false
function buildIndexOnce(): void {
  if (BUILT) return
  const { forms, pairs } = buildIndex()
  FORMS = forms
  PAIRS = pairs
  BUILT = true
}

/** Прочтения токена (токены плиток — без ударений, в нижнем регистре;
 *  на вход может прийти и акцентированная форма — ударение снимается) */
function readingsOf(tok: string): Reading[] {
  buildIndexOnce()
  return FORMS!.get(stripAccent(tok).toLowerCase()) ?? []
}

// ============================================================
// Названия осей и форм для подсказок (испанский интерфейс)
// ============================================================
const AXIS_ES: Record<NonNullable<Reading['axis']>, string> = {
  pres: 'presente',
  fut: 'futuro',
  past: 'pasado',
  imp: 'imperativo',
  impNeg: 'imperativo de prohibición',
  inf: 'infinitivo',
}

const GENDER_ES: Record<'m' | 'f' | 'n' | 'pl', string> = {
  m: 'masculino',
  f: 'femenino',
  n: 'neutro',
  pl: 'plural',
}

/** Лицо и число для сообщения («я (1.ª persona sing.)») */
const PERSON_ES: Record<VerbPerson, string> = {
  '1s': 'yo — 1.ª persona singular',
  '2s': 'tú — 2.ª persona singular',
  '3s': 'él/ella — 3.ª persona singular',
  '1p': 'nosotros — 1.ª persona plural',
  '2p': 'ustedes — 2.ª persona plural',
  '3p': 'ellos/ustedes — 3.ª persona plural',
}

/** Слова-квантификаторы: после них — родительный */
const QUANTIFIERS = new Set(['много', 'мало', 'несколько', 'сколько'])
/** Вербы творительного состояния (подсказка контекста «с/стать») */
const INSTR_CUES = new Set(['v-stat', 'v-gorditsya'])

/**
 * Первое слово с начала фразы, где собранная отличается от верной,
 * с классификацией ошибки по ситуации (словарь форм по всем осям).
 * Слова для сравнения — в нижнем регистре (плитки тоже в нижнем).
 */
export function targetedHint(
  built: string[],
  answer: string[],
  altAnswers?: string[],
): string | null {
  const norm = (arr: string[]) => arr.map((w) => w.toLowerCase().replace(/[¿?¡!.,]/g, '')).filter(Boolean)
  const b = norm(built)
  const answers = [norm(answer), ...(altAnswers ?? []).map((a) => norm(a.split(' ')))]
  // Совпала с верной или с допустимым вариантом — подсказки нет
  if (answers.some((a) => a.join(' ') === b.join(' '))) return null

  const a = answers[0]!
  // «кто? что делает?» — то же множество слов, другой порядок
  if (b.length === a.length && [...b].sort().join(' ') === [...a].sort().join(' ')) {
    return 'Las palabras correctas — pero el orden no. En ruso: quién → qué hace → qué/dónde.'
  }
  const extra = b.filter((w) => !a.includes(w))
  const missing = a.filter((w) => !b.includes(w))

  // Разные длины: сначала ситуационная пара «лишнее + пропущенное —
  // формы одного глагола» (время/лицо/вежливость по осям дрилла),
  // затем обычные ветки лишнего/пропущенного. При РАВНОЙ длине это
  // замена формы — «Palabra de más» сбивал бы с толку
  // (причина порта 91484a4)
  if (b.length !== a.length) {
    if (extra.length && missing.length) {
      const verbHint = situationalVerbHint(extra[0]!, missing[0]!)
      if (verbHint) return verbHint
    }
    // Есть лишние слова
    if (extra.length) {
      return `Palabra de más: «${extra[0]}». Quita lo que no está en la frase correcta.`
    }
    // Не хватает слов
    if (missing.length) {
      return `Falta una palabra: «${missing[0]}». Mira de nuevo la frase correcta.`
    }
  }
  // Та же длина, но слова разные. Подсказка по ситуации — только для
  // ОДНОЙ однозначной замены (несколько отличий — общий совет)
  const diffs: number[] = []
  for (let i = 0; i < Math.min(b.length, a.length); i++) {
    if (b[i] !== a[i]) diffs.push(i)
  }
  if (diffs.length === 1) {
    // Вежливость императивов («говори»/«говорите») — ДО полного
    // индекса: обе формы лежат на оси imp, и без этого приоритета
    // мультипрочтение «говорите» (настоящее 2p + императив)
    // классифицировалось бы как «другое время»
    const polite = politenessHint(b[diffs[0]!]!, a[diffs[0]!]!)
    if (polite) return polite
    const situational = formHint(b[diffs[0]!]!, a[diffs[0]!]!, a)
    if (situational) return situational
    // полная морфология не классифицировала: вежливость императивов
    // («говори»/«говорите» — обе оси imp) по индексу осей дрилла
    const verbHint = situationalVerbHint(b[diffs[0]!]!, a[diffs[0]!]!)
    if (verbHint) return verbHint
    return `Forma incorrecta: pusiste «${b[diffs[0]!]}», pero la frase correcta usa «${a[diffs[0]!]}». Mira la terminación.`
  }
  return 'Compara tu frase con la respuesta correcta, palabra por palabra.'
}

/**
 * Подсказка по ситуации для одной замены: wrong — собранный токен,
 * correct — верный токен, answer — верная фраза (контекст: подлежащее,
 * квантификаторы, предлоги). null — ошибка не классифицируется.
 */
function formHint(wrong: string, correct: string, answer: string[]): string | null {
  const wrongR = readingsOf(wrong)
  const correctR = readingsOf(correct)
  if (!wrongR.length || !correctR.length) return null

  // субъект-местоимение в верной фразе (для согласования и рода)
  const subject = answer
    .flatMap((tok) => readingsOf(tok))
    .find((r) => r.kind === 'pron' && r.nCase === 'nom')
  // квантификатор и «творительные» подсказки контекста
  const quant = answer.find((tok) => QUANTIFIERS.has(tok))
  const hasInstrCue =
    answer.includes('с') ||
    answer.some((tok) => readingsOf(tok).some((r) => INSTR_CUES.has(r.word.id)))

  // 1. Глагол: то же слово — лицо/время/род; видовая пара — аспект
  const wrongV = wrongR.filter((r) => r.kind === 'verb')
  const correctV = correctR.filter((r) => r.kind === 'verb')
  const sameVerb = correctV.find((c) => wrongV.some((w) => w.word.id === c.word.id))
  if (sameVerb) {
    // Токен может иметь несколько прочтений («говорите» — настоящее 2p
    // И императив «ustedes»): выбираем пару по приоритету классификаций
    // (лицо → род прошедшего → время), а не по порядку прочтений
    const verbPairs = correctV.flatMap((c) =>
      wrongV.filter((w2) => w2.word.id === c.word.id).map((w2) => ({ w: w2, c })),
    )
    const pair =
      verbPairs.find(({ w, c }) => w.person && c.person && w.person !== c.person) ??
      verbPairs.find(({ w, c }) => w.axis === 'past' && c.axis === 'past' && w.form !== c.form) ??
      verbPairs.find(({ w, c }) => w.axis !== c.axis)
    if (!pair) return null
    const w = pair.w
    const same = pair.c
    // обе формы одного ряда «лицо» (настоящее/будущее) — согласование
    if (w.person && same.person && w.person !== same.person) {
      if (subject?.person && same.person === subject.person) {
        return `Concordancia: «${subject.word.ru}» pide «${correct}». «${wrong}» — otra persona.`
      }
      return `Concordancia: se necesita «${correct}» (${PERSON_ES[same.person]}). «${wrong}» — otra persona.`
    }
    // прошедшее — род и число
    if (w.axis === 'past' && same.axis === 'past' && w.form !== same.form) {
      if (subject?.word.pronoun?.impliedGender && same.gender === subject.word.pronoun.impliedGender && same.number === 'sg') {
        return `El género del pasado: «${subject.word.ru}» pide «${correct}». «${wrong}» — ${GENDER_ES[w.form ?? 'm']}.`
      }
      return `El pasado cambia por género y número: se necesita «${correct}» (${GENDER_ES[same.form ?? 'm']}). «${wrong}» — ${GENDER_ES[w.form ?? 'm']}.`
    }
    // разные оси одного глагола — время/наклонение
    if (w.axis !== same.axis) {
      return `El tiempo no coincide: se necesita «${correct}» (${AXIS_ES[same.axis!]}). «${wrong}» — ${AXIS_ES[w.axis!]}.`
    }
    return null
  }
  // видовая пара: результат против процесса (id связаны в словаре)
  const pairs = pairsMap()
  const pairVerb =
    correctV.find((c) => wrongV.some((w) => pairs.get(c.word.id) === w.word.id || pairs.get(w.word.id) === c.word.id))
  if (pairVerb) {
    const w = wrongV.find((x) => x.word.id === pairVerb.word.id || pairs.get(pairVerb.word.id) === x.word.id)!
    if (pairVerb.word.verb?.aspect === 'perf') {
      return `Aspecto: aquí hay RESULTADO — perfectivo «${correct}». «${wrong}» es imperfectivo (proceso).`
    }
    return `Aspecto: aquí es PROCESO — imperfectivo «${correct}». «${wrong}» es perfectivo (resultado terminado).`
  }

  // 2. Существительное: тот же слово — падеж/число, с ситуацией
  const wrongN = wrongR.filter((r) => r.kind === 'noun')
  const correctN = correctR.filter((r) => r.kind === 'noun')
  const sameNoun = correctN.find((c) => wrongN.some((w) => w.word.id === c.word.id))
  if (sameNoun) {
    const w = wrongN.find((x) => x.word.id === sameNoun.word.id)!
    const caseEs = RU_CASE_LABELS[sameNoun.nCase ?? 'nom']
    const numEs = sameNoun.number === 'pl' ? ' plural' : sameNoun.number === 'sg' ? ' singular' : ''
    if (quant) {
      return `Tras «${quant}» va el genitivo: se necesita «${correct}».`
    }
    if (sameNoun.nCase === 'instr' && hasInstrCue) {
      return `«с» / «стать» / «гордиться» piden instrumental: se necesita «${correct}».`
    }
    if (sameNoun.nCase === 'acc' && sameNoun.number === 'sg' && sameNoun.word.animate) {
      return `Objeto de persona: el acusativo toma la forma del genitivo «${correct}».`
    }
    if (w.nCase !== sameNoun.nCase || w.number !== sameNoun.number) {
      return `El caso no coincide: se necesita «${correct}» (${caseEs}${numEs}). Revisa la terminación.`
    }
    return null
  }

  // 3. Прилагательное / определитель: согласование рода и числа
  const sameAdj = correctR.find(
    (c) => (c.kind === 'adj' || c.kind === 'det') && wrongR.some((w) => w.word.id === c.word.id && (w.kind === 'adj' || w.kind === 'det')),
  )
  if (sameAdj?.form) {
    const w = wrongR.find((x) => x.word.id === sameAdj.word?.id)
    if (w?.form && w.form !== sameAdj.form) {
      return `Concordancia: el sustantivo pide «${correct}» (${GENDER_ES[sameAdj.form]}). «${wrong}» — ${GENDER_ES[w.form]}.`
    }
  }
  // Не классифицировалось (не форма того же слова и не видовая пара) —
  // словарная замена: пользователь собрал другое слово
  return `Palabra equivocada: la frase correcta usa «${correct}». Revisa el significado en español.`
}

/** Число записей индекса (для теста) */
export function formsIndexSize(): number {
  buildIndexOnce()
  return FORMS!.size
}

/** Прочтения токена (для тестов): слово, роль, ось, падеж */
export function readingsFor(tok: string): { wordId: string; kind: Reading['kind']; axis?: Reading['axis']; nCase?: RuCase }[] {
  return readingsOf(tok).map((r) => ({ wordId: r.word.id, kind: r.kind, axis: r.axis, nCase: r.nCase }))
}
