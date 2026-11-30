// ============================================================
// shared/phrases/templates.ts — комбинаторные шаблоны фраз DAVAI.
//
// Каждый шаблон собирает РУССКУЮ фразу (render) и испанский
// перевод (es). Русская морфология (падежи, согласования) —
// ru-morph.ts; испанский перевод строится по глоссам словаря.
// ============================================================

import type { Fill, PhraseKind, Template, Unit } from './schema'
import type { GramNumber, RuCase, VerbPerson, Word } from '../types'
import { ALL_WORDS, getWord, wordsByPos } from '../data/words'
import { ruNounForm, ruAdjForm, ruDetForm, ruNumberNoun, ruCountPhrase } from './ru-morph'

// ============================================================
// Хелперы испанского перевода
// ============================================================

/** Лица для фраз: набор латиноамериканский (без vosotros) */
type EsPerson = VerbPerson

/** Испанский род глосса: 'el libro' → m; иначе — поле esGen */
function esGenderOf(noun: Word): 'm' | 'f' {
  if (noun.esGen) return noun.esGen
  return noun.es.startsWith('la ') ? 'f' : 'm'
}

/** Главный глосс: 'el niño / la niña' → 'el niño' */
function esPrimary(noun: Word): string {
  return noun.es.split('/')[0].trim()
}

/** Глосс без артикля: 'la casa' → casa */
function esBase(noun: Word): string {
  return esPrimary(noun).replace(/^(el|la|los|las)\s+/, '')
}

/** Регулярное испанское мн.ч.: libro → libros, ciudad → ciudades */
function esPlural(base: string): string {
  const last = base.slice(-1).toLowerCase()
  if ('aeiouáéíóú'.includes(last)) return base + 's'
  if (base.endsWith('z')) return base.slice(0, -1) + 'ces'
  return base + 'es'
}

/** Форма испанского существительного */
export function esNounWord(noun: Word, number: GramNumber): string {
  const base = esBase(noun)
  // «деньги» → dinero (uncountable) — esInvariable, не «dineros»
  if (noun.esInvariable) return base
  return number === 'pl' ? esPlural(base) : base
}

/** Испанская форма прилагательного: по роду глосса и числу */
function esAdjWord(adj: Word, nounGender: 'm' | 'f', number: GramNumber): string {
  const base = nounGender === 'f' && adj.esF ? adj.esF : adj.es
  return number === 'pl' ? esPlural(base) : base
}

/** Неопределённый артикль по исп. роду: un/una */
function esUn(gender: 'm' | 'f'): string {
  return gender === 'f' ? 'una' : 'un'
}

/** Заглавная первая буква */
function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1)
}

/** Испанское спряжение esInf (регулярное + таблица неправильных) */
const ES_IRREGULAR: Record<string, Partial<Record<EsPerson, string>>> = {
  ir: { '1s': 'voy', '2s': 'vas', '3s': 'va', '1p': 'vamos', '2p': 'van', '3p': 'van' },
  hacer: { '1s': 'hago' },
  querer: { '1s': 'quiero', '2s': 'quieres', '3s': 'quiere', '1p': 'queremos', '2p': 'quieren', '3p': 'quieren' },
  poder: { '1s': 'puedo', '2s': 'puedes', '3s': 'puede', '1p': 'podemos', '2p': 'pueden', '3p': 'pueden' },
  saber: { '1s': 'sé' },
  tener: { '1s': 'tengo' },
  decir: { '1s': 'digo' },
}
const ES_SER: Record<EsPerson, string> = { '1s': 'soy', '2s': 'eres', '3s': 'es', '1p': 'somos', '2p': 'son', '3p': 'son' }
const ES_TENER: Record<EsPerson, string> = { '1s': 'tengo', '2s': 'tienes', '3s': 'tiene', '1p': 'tenemos', '2p': 'tienen', '3p': 'tienen' }

const ES_ENDINGS: Record<string, Record<string, string>> = {
  ar: { '1s': 'o', '2s': 'as', '3s': 'a', '1p': 'amos', '2p': 'an', '3p': 'an' },
  er: { '1s': 'o', '2s': 'es', '3s': 'e', '1p': 'emos', '2p': 'en', '3p': 'en' },
  ir: { '1s': 'o', '2s': 'es', '3s': 'e', '1p': 'imos', '2p': 'en', '3p': 'en' },
}

export function esVerbForm(inf: string, person: EsPerson): string {
  // Составной esInf («amar / querer») спрягается по второму глаголу:
  // «Я люблю хлеб» → «Quiero pan» (amar остаётся для подсказки в
  // карточке); без этого «amar / querer» скармливалось спряжению
  // целиком и давало «quero»
  const single = inf.includes(' / ') ? inf.split(' / ').pop()! : inf
  const irr = ES_IRREGULAR[single]?.[person]
  if (irr) return irr
  const stem = single.slice(0, -2)
  const end = single.slice(-2)
  // «вы» = ustedes: форма 3p (латиноамериканская норма)
  const p = person === '2p' ? '3p' : person
  return stem + (ES_ENDINGS[end]?.[p] ?? '')
}

/** ser/tener по лицу местоимения */
function esPersonOf(pron: Word): EsPerson {
  return pron.pronoun?.person ?? '1s'
}
function esSer(pron: Word): string { return ES_SER[esPersonOf(pron)] }
function esHave(pron: Word): string { return ES_TENER[esPersonOf(pron)] }
function esQuerer(pron: Word): string { return esVerbForm('querer', esPersonOf(pron)) }
function esPoder(pron: Word): string { return esVerbForm('poder', esPersonOf(pron)) }
/** Требовать/нужно: Necesito/Necesitas/Necesita/Necesitamos/Necesitan */
function esNecesitar(pron: Word): string {
  return esVerbForm('necesitar', esPersonOf(pron))
}

/** Подлежащее в исп. переводе: yo/tú опускаем (естественный испанский) */
function esSubject(pron: Word, verbText: string): string {
  const p = pron.es
  if (p === 'yo' || p === 'tú') return capitalize(verbText)
  return capitalize(`${p} ${verbText}`)
}

/** Форма русского глагола по лицу местоимения */
function ruVerbForm(verb: Word, pron: Word): string {
  const person = pron.pronoun?.person ?? '1s'
  return verb.verb?.forms[person] ?? verb.ru
}

/** Испанское местоимение-объект для gustar: me/te/le/nos/les */
function esDatOf(pron: Word): string {
  return pron.pronoun?.esDat ?? 'me'
}

// ============================================================
// Рендер именных групп
// ============================================================

/** Русский падеж юнита np */
function npCase(unit: Extract<Unit, { kind: 'np' }>, fill: Fill): RuCase {
  return typeof unit.case === 'function' ? unit.case(fill) : unit.case
}

/** Число именной группы из заполнения */
export function npNumber(fill: Fill, role: string): GramNumber {
  const n = fill[`${role}#number`]
  return n === 'pl' ? 'pl' : 'sg'
}

/**
 * Русская именная группа: определитель + прилагательное + существительное,
 * согласованы в роде, числе и падеже.
 */
export function ruNp(fill: Fill, role: string, cas?: RuCase): string {
  const noun = fill[`${role}#noun`] as Word | null
  if (!noun) return ''
  const det = fill[`${role}#det`] as Word | null
  const adj = fill[`${role}#adj`] as Word | null
  const unit = fill[`${role}#unit`] as Extract<Unit, { kind: 'np' }> | undefined
  const realCase = cas ?? (unit ? npCase(unit, fill) : 'nom')
  const number = npNumber(fill, role)
  const g = noun.gender ?? 'm'
  const anim = noun.animate ?? (noun.nounClass === 'person' || noun.nounClass === 'family' || noun.nounClass === 'animal')
  const parts: string[] = []
  if (det) parts.push(ruDetForm(det, realCase, g, number, anim))
  if (adj?.adj) parts.push(ruAdjForm(adj.adj, realCase, g, number, anim))
  parts.push(ruNounForm(noun, realCase, number))
  return parts.filter(Boolean).join(' ')
}

/** Глосс с пояснением в скобках — чистая форма для перевода */
function esClean(txt: string): string {
  return txt.replace(/\s*\([^)]*\)\s*/g, ' ').trim()
}

/**
 * Испанский перевод именной группы.
 * opts.bare — всегда без артикля (No quiero café);
 * opts.wantUn — неопределённый артикль для счётных ед.ч. (Quiero un café);
 * opts.massBare — неисчисляемые без артикля (Tengo agua, Quiero té).
 */
export function esNp(
  fill: Fill,
  role: string,
  opts: { bare?: boolean; wantUn?: boolean; massBare?: boolean; barePl?: boolean; personalA?: boolean } = {},
): string {
  const noun = fill[`${role}#noun`] as Word | null
  if (!noun) return ''
  const det = fill[`${role}#det`] as Word | null
  const adj = fill[`${role}#adj`] as Word | null
  const number = npNumber(fill, role)
  const gender = esGenderOf(noun)
  const mass = !!noun.singularOnly || !!noun.pluralOnly
  const bareForm = esClean(esNounWord(noun, number))
  const parts: string[] = []
  if (det) {
    // притяжательные/указательные согласуются в роде и числе
    const detWord = number === 'pl'
      ? det.det?.esPl
        ? gender === 'f' ? det.det.esPl.f : det.det.esPl.m
        : det.es + 's'
      : gender === 'f' && det.det?.esPl ? det.det.esPl.f.slice(0, -1) : det.es
    parts.push(detWord, bareForm)
  } else if (opts.bare || (opts.massBare && mass) || (opts.barePl && number === 'pl')) {
    parts.push(bareForm)
  } else if (opts.wantUn && number === 'sg' && !mass) {
    parts.push(esUn(gender), bareForm)
  } else if (number === 'sg') {
    parts.push(esClean(esPrimary(noun)))
  } else {
    // мн.ч. с артиклем: el libro -> los libros, la casa -> las casas
    const art = noun.es.startsWith('la ') ? 'las' : 'los'
    parts.push(art, bareForm)
  }
  if (adj?.adj) parts.push(esAdjWord(adj, gender, number))
  // Личный предлог «a» перед одушевлённым дополнением в ед.ч.
  // («люблю жену» → «Quiero a mi esposa», a + el = al);
  // во мн.ч. без детерминатора опускаем («Quiero hermanos» избегаем)
  const animate = noun.nounClass === 'family' || noun.nounClass === 'person'
  if (opts.personalA && animate && number === 'sg') {
    const first = parts[0] ?? ''
    parts[0] = first === 'el' ? 'al' : `a ${first}`
  }
  return parts.join(' ')
}

/** Определитель + сущ. согласованы? Для фильтра прил. */
// ============================================================
// Подборки слов
// ============================================================

export const ALL_NOUNS: Word[] = ALL_WORDS.filter((w) => w.pos === 'noun')
export const DETERMINERS_ALL: Word[] = ALL_WORDS.filter((w) => w.pos === 'possessive')
const NOUNS_BY_CLASS = (cls: string) => ALL_NOUNS.filter((n) => n.nounClass === cls)
export const SUBJECT_PRONOUNS: Word[] = ['p-ya', 'p-ty', 'p-on', 'p-ona', 'p-my', 'p-vy', 'p-oni'].map(getWord)
export const ACTION_PRONOUNS: Word[] = ['p-ya', 'p-ty', 'p-on', 'p-ona', 'p-my', 'p-vy'].map(getWord)
export const VERBS_ALL: Word[] = wordsByPos('verb')
export const ALL_ADJECTIVES: Word[] = wordsByPos('adjective')

/** Профессии/национальности с парным родом: студент → студентка */
const PROFESSION_PAIRS: Record<string, string> = {
  'n-student': 'n-studentka',
  'n-uchitel': 'n-uchitelnitsa',
  'n-kubinets': 'n-kubinka',
  'n-russkiy': 'n-russkaya',
}

/** Профессии, согласованные с полом местоимения */
const MALE_ONLY = new Set(['n-muzhchina'])
function professionsFor(pron: Word): Word[] {
  const f = pron.pronoun?.impliedGender === 'f'
  return NOUNS_BY_CLASS('person').filter((n) => {
    if (n.gender === 'm') {
      const hasPair = !!PROFESSION_PAIRS[n.id]
      if (f) return !hasPair && !MALE_ONLY.has(n.id) // врач — общее; «она мужчина» — нет
      return true
    }
    return f
  })
}

/** «Живу в работе» нет: у каждого глагола места — свои места */
const PLACE_OK: Record<string, string[]> = {
  'v-zhit': ['n-dom', 'n-gorod', 'n-ulitsa', 'n-park'],
  'v-rabotat': ['n-shkola', 'n-bolnitsa', 'n-magazin', 'n-restoran', 'n-kafe', 'n-gorod'],
}
function placeOk(verb: Word | undefined, noun: Word): boolean {
  if (!verb) return true
  const ok = PLACE_OK[verb.id]
  return ok ? ok.includes(noun.id) : true
}

/** Число профессии согласовано с местоимением: «мы врачи», «я врач» */
function profNumber(pron: Word | undefined): GramNumber | 'any' {
  if (!pron) return 'sg'
  return pron.pronoun?.impliedNumber === 'pl' ? 'pl' : 'sg'
}

/** «Я мой брат» нет: притяжательное не ссылается на самого говорящего */
function possDetOk(pron: Word | undefined, det: Word): boolean {
  if (!pron) return true
  if (pron.id === 'p-ya') return det.id !== 'det-moy'
  if (pron.id === 'p-ty') return det.id !== 'det-tvoy'
  return true
}

/** «Он мой брат» — род члена семьи согласуется с местоимением; «я — моя мама» нет */
function possFamilyOk(pron: Word | undefined, noun: Word, chosen?: Fill): boolean {
  if (!pron) return true
  const g = pron.pronoun?.impliedGender
  if ((pron.id === 'p-on' || pron.id === 'p-ona') && g) return noun.gender === g
  return true
}

/** Глагол × дополнение: семантика objClasses (comer -> еда, leer -> вещи) */
export function verbObjCompatible(verb: Word, noun: Word): boolean {
  const cls = verb.verb?.objClasses
  if (!cls) return true
  return cls.includes(noun.nounClass ?? 'thing')
}

/** Прилагательное × существительное: семантическая совместимость */
const ADJ_ONLY_FOOD = new Set(['a-vkusnyy', 'a-deshevy', 'a-dorogoy'])
const ADJ_NOT_PERSON = new Set(['a-vkusnyy'])

export function adjNounCompatible(adj: Word, noun: Word): boolean {
  if (ADJ_NOT_PERSON.has(adj.id) && (noun.nounClass === 'person' || noun.nounClass === 'family')) return false
  if (ADJ_ONLY_FOOD.has(adj.id)) {
    return noun.nounClass === 'food' || noun.nounClass === 'drink' || noun.nounClass === 'thing'
  }
  return true
}

/** Глаголы для «Я хочу + инфинитив» (без модальных и «нравиться») */
const INFINITIVE_VERBS = VERBS_ALL.filter(
  (v) => !v.verb?.modal && !v.verb?.special && v.verb?.esInf,
)
/** Глаголы с прямым дополнением */
const TRANSITIVE_VERBS = VERBS_ALL.filter((v) => v.verb?.transitive && v.verb?.objClasses)
/** Глаголы места: жить в / работать в */
const PLACE_VERBS = VERBS_ALL.filter((v) => v.verb?.prepCases?.some((pc) => pc.c === 'prep'))
/** Глаголы движения: идти в / ехать в */
const GO_VERBS = VERBS_ALL.filter((v) => v.verb?.prepCases?.some((pc) => pc.c === 'acc'))
/** Счётные существительные (для числительных) */
const COUNTABLE_NOUNS = ALL_NOUNS.filter(
  (n) => !n.singularOnly && !n.pluralOnly &&
    (n.nounClass === 'family' || n.nounClass === 'thing' || n.nounClass === 'food' || n.nounClass === 'place' || n.nounClass === 'person'),
)
const OBJ_NOUNS = ALL_NOUNS.filter(
  // family/person/music/sport: семантику отсекает verbObjCompatible
  // (objClasses глагола: ем еду, слушаю музыку, знаю маму, смотрю футбол)
  (n) => n.nounClass === 'food' || n.nounClass === 'drink' || n.nounClass === 'thing' ||
    n.nounClass === 'abstract' || n.nounClass === 'language' ||
    n.nounClass === 'family' || n.nounClass === 'person' || n.nounClass === 'music' || n.nounClass === 'sport',
)
const WANT_NOUNS = ALL_NOUNS.filter(
  (n) => n.nounClass === 'food' || n.nounClass === 'drink' || n.nounClass === 'thing',
)
const CAFE_NOUNS = ALL_NOUNS.filter(
  (n) => n.nounClass === 'food' || n.nounClass === 'drink' || n.id === 'n-menu',
)
const PLACE_NOUNS = NOUNS_BY_CLASS('place')

/** Фразы-формулы (для шаблонов «формула = фраза») */
const GREETINGS = wordsByPos('phrase').filter((p) => !['ph-dayte', 'ph-skolko-stoit', 'ph-schet-please', 'ph-u-vas-est', 'ph-ya-ne-ponimayu', 'ph-govorite-medlennee'].includes(p.id))
const SERVICE_PHRASES = ['ph-ya-ne-ponimayu', 'ph-govorite-medlennee', 'ph-skolko-stoit', 'ph-schet-please', 'ph-u-vas-est'].map(getWord)

// ============================================================
// Хелперы юнитов
// ============================================================

function free(role: string, words: Word[]): Unit {
  return { kind: 'free', role, words }
}
function np(
  role: string,
  nouns: Word[],
  opts: Partial<Extract<Unit, { kind: 'np' }>> = {},
): Unit {
  return {
    kind: 'np',
    role,
    nouns,
    number: opts.number ?? 'any',
    dets: opts.dets ?? 'none',
    withAdj: opts.withAdj ?? false,
    adjRequired: opts.adjRequired,
    case: opts.case ?? 'nom',
    esBare: opts.esBare,
    nounFilter: opts.nounFilter,
    detFilter: opts.detFilter,
    notSameNounAs: opts.notSameNounAs,
  }
}
const POSS = 'poss-dem' as const

// ============================================================
// Шаблоны
// ============================================================

function tpl(
  id: string,
  lesson: number,
  group: string,
  requires: string[],
  variants: PhraseKind[],
  units: Unit[],
  render: (fill: Fill, kind: PhraseKind) => string,
  es: (fill: Fill, kind: PhraseKind) => string,
): Template {
  return { id, lesson, group, requires, variants, units, render, es }
}

export const TEMPLATES: Template[] = [
  // 1. Приветствия: формула = фраза
  tpl('t-greet', 1, 'saludos', [], ['aff'],
    [free('x', GREETINGS)],
    (fill) => (fill['x'] as Word).ruAccent || (fill['x'] as Word).ru,
    (fill) => esClean(capitalize((fill['x'] as Word).es)),
  ),

  // 2. Спасательные фразы
  tpl('t-service', 11, 'saludos', [], ['aff'],
    [free('x', SERVICE_PHRASES)],
    (fill) => capitalize((fill['x'] as Word).ru),
    (fill) => esClean(capitalize((fill['x'] as Word).es)),
  ),

  // 3. Кто это? / Что это?
  tpl('t-who-q', 4, 'preguntas', [], ['qw'],
    [free('x', ['qw-kto', 'qw-chto'].map(getWord))],
    (fill) => capitalize(`${(fill['x'] as Word).ru} это?`),
    (fill) => ((fill['x'] as Word).id === 'qw-kto' ? '¿Quién es?' : '¿Qué es?'),
  ),

  // 4. Это + именная группа: Это мой брат, Это книга
  tpl('t-this-is', 3, 'presentación', [], ['aff', 'neg', 'yesno'],
    [np('np', ALL_NOUNS, { dets: POSS, case: 'nom', detFilter: (d) => d.id !== 'det-etot' })],
    (fill, kind) => {
      const core = `Это ${ruNp(fill, 'np')}`
      // «Это» = 3 символа (раньше slice(0, 2) отрезал «о»: «Эт не …»);
      // без детерминатора slice(3) начинается с пробела — убираем двойной
      if (kind === 'neg') return `${core.slice(0, 3)} не ${core.slice(3).trimStart()}.` // «Это не …»
      return kind === 'yesno' ? `${core}?` : `${core}.`
    },
    (fill, kind) => {
      const noun = fill['np#noun'] as Word
      const number = npNumber(fill, 'np')
      const gender = esGenderOf(noun)
      const dem = number === 'pl' ? (gender === 'f' ? 'Estas' : 'Estos') : gender === 'f' ? 'Esta' : 'Este'
      const verb = number === 'pl' ? 'son' : 'es'
      const group = esNp(fill, 'np')
      if (kind === 'neg') return `${dem} no ${verb} ${group}.`
      return kind === 'yesno' ? `¿${dem} ${verb} ${group}?` : `${dem} ${verb} ${group}.`
    },
  ),

  // 5. Я студент / Она врач (профессии со связкой без «быть»)
  tpl('t-pron-prof', 4, 'presentación', [], ['aff', 'neg', 'yesno'],
    [free('pron', ACTION_PRONOUNS), np('np', ALL_NOUNS, { number: (c) => profNumber(c['pron'] as Word | undefined), dets: 'none', case: 'nom', nounFilter: (n, chosen) => professionsFor(chosen['pron'] as Word).some((w) => w.id === n.id) })],
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const group = ruNp(fill, 'np')
      if (kind === 'neg') return `${pron.ru} не ${group}.`
      return kind === 'yesno' ? `${capitalize(pron.ru)} ${group}?` : `${capitalize(pron.ru)} ${group}.`
    },
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const ser = esSer(pron)
      const skip = pron.es === 'yo' || pron.es === 'tú' || pron.es === 'ustedes'
      const subj = skip ? '' : pron.es + ' '
      const group = esNp(fill, 'np', { bare: true })
      if (kind === 'neg') return `${subj}no ${ser} ${group}.`
      const start = skip ? capitalize(ser) : capitalize(subj + ser)
      const subjQ = skip ? '' : capitalize(subj)
      return kind === 'yesno' ? `¿${subjQ}${ser} ${group}?` : `${start} ${group}.`
    },
  ),

  // 6. Он мой брат (семья с притяжательными)
  tpl('t-pron-poss', 3, 'presentación', [], ['aff', 'neg', 'yesno'],
    [free('pron', ['p-ya', 'p-ty', 'p-on', 'p-ona'].map(getWord)), np('np', NOUNS_BY_CLASS('family'), { number: 'sg', dets: 'poss', case: 'nom', nounFilter: (n, chosen) => possFamilyOk(chosen['pron'] as Word, n, chosen) })],
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const group = ruNp(fill, 'np')
      if (kind === 'neg') return `${pron.ru} не ${group}.`
      return kind === 'yesno' ? `${capitalize(pron.ru)} ${group}?` : `${capitalize(pron.ru)} ${group}.`
    },
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const ser = esSer(pron)
      const subj = pron.es === 'yo' || pron.es === 'tú' ? '' : pron.es + ' '
      const group = esNp(fill, 'np')
      if (kind === 'neg') return `${subj}no ${ser} ${group}.`
      return kind === 'yesno' ? `¿${capitalize(subj)}${ser} ${group}?` : `${capitalize(subj)}${ser} ${group}.`
    },
  ),

  // 7. У меня есть брат / У меня нет брата
  tpl('t-have-pos', 3, 'tener', [], ['aff', 'neg', 'yesno'],
    [free('pron', SUBJECT_PRONOUNS), np('np', ALL_NOUNS, { case: 'nom', nounFilter: (n) => !['n-ulitsa', 'n-gorod', 'n-park', 'n-bolnitsa', 'n-kafe', 'n-kino', 'n-chelovek'].includes(n.id) })],
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const cas = kind === 'neg' ? 'gen' : 'nom'
      const group = ruNp(fill, 'np', cas)
      const has = pron.pronoun?.hasForm ?? `у ${pron.pronoun?.gen}`
      if (kind === 'neg') return `${capitalize(has)} нет ${group}.`
      return kind === 'yesno' ? `${capitalize(has)} есть ${group}?` : `${capitalize(has)} есть ${group}.`
    },
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const have = esHave(pron)
      const neg = kind === 'neg' ? 'no ' : ''
      // В отрицании артикль не нужен: «No tengo médico» (не «un médico»,
      // не «la esposa» — существительное без артикля)
      const group = kind === 'neg'
        ? esNp(fill, 'np', { bare: true, barePl: true })
        : esNp(fill, 'np', { massBare: true, barePl: true, wantUn: true })
      if (kind === 'yesno') return `¿${capitalize(neg + have)} ${group}?`
      return `${capitalize(neg + have)} ${group}.`
    },
  ),

  // 8. Я хочу кофе
  tpl('t-want-np', 5, 'querer y poder', ['v-khotet'], ['aff', 'neg', 'yesno'],
    [free('pron', ACTION_PRONOUNS), np('np', WANT_NOUNS, { dets: 'poss', case: 'acc', esBare: true, detFilter: (d, chosen) => possDetOk(chosen['pron'] as Word | undefined, d) })],
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const khotet = getWord('v-khotet')
      const neg = kind === 'neg' ? 'не ' : ''
      const group = ruNp(fill, 'np')
      const core = `${pron.ru} ${neg}${ruVerbForm(khotet, pron)} ${group}`
      return kind === 'yesno' ? `${capitalize(core)}?` : `${capitalize(core)}.`
    },
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const querer = esQuerer(pron)
      const neg = kind === 'neg' ? 'no ' : ''
      const group = esNp(fill, 'np', { bare: true, massBare: true })
      if (kind === 'yesno') return `¿${capitalize(neg + querer)} ${group}?`
      return `${capitalize(neg + querer)} ${group}.`
    },
  ),

  // 9. Я хочу читать
  tpl('t-want-inf', 11, 'querer y poder', ['v-khotet'], ['aff', 'neg', 'yesno'],
    [free('pron', ACTION_PRONOUNS), free('v', INFINITIVE_VERBS)],
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const verb = fill['v'] as Word
      const khotet = getWord('v-khotet')
      const neg = kind === 'neg' ? 'не ' : ''
      const core = `${pron.ru} ${neg}${ruVerbForm(khotet, pron)} ${verb.ru}`
      return kind === 'yesno' ? `${capitalize(core)}?` : `${capitalize(core)}.`
    },
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const verb = fill['v'] as Word
      const querer = esQuerer(pron)
      const neg = kind === 'neg' ? 'no ' : ''
      const core = `${neg}${querer} ${verb.verb?.esInf}`
      return kind === 'yesno' ? `¿${capitalize(core)}?` : `${capitalize(core)}.`
    },
  ),

  // 10. Я могу читать
  tpl('t-can-inf', 11, 'querer y poder', ['v-moch'], ['aff', 'neg', 'yesno'],
    [free('pron', ACTION_PRONOUNS), free('v', INFINITIVE_VERBS)],
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const verb = fill['v'] as Word
      const moch = getWord('v-moch')
      const neg = kind === 'neg' ? 'не ' : ''
      const core = `${pron.ru} ${neg}${ruVerbForm(moch, pron)} ${verb.ru}`
      return kind === 'yesno' ? `${capitalize(core)}?` : `${capitalize(core)}.`
    },
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const verb = fill['v'] as Word
      const poder = esPoder(pron)
      const neg = kind === 'neg' ? 'no ' : ''
      const core = `${neg}${poder} ${verb.verb?.esInf}`
      return kind === 'yesno' ? `¿${capitalize(core)}?` : `${capitalize(core)}.`
    },
  ),

  // 11. Мне нужно читать
  tpl('t-need-inf', 11, 'querer y poder', ['adv-nuzhno'], ['aff'],
    [free('pron', ACTION_PRONOUNS), free('v', INFINITIVE_VERBS)],
    (fill) => capitalize(`${(fill['pron'] as Word).pronoun?.dat} нужно ${(fill['v'] as Word).ru}.`),
    (fill) => capitalize(`${esNecesitar(fill['pron'] as Word)} ${(fill['v'] as Word).verb?.esInf}.`),
  ),

  // 12. Мне нравится музыка
  tpl('t-like-np', 13, 'querer y poder', ['v-nravitsya'], ['aff', 'neg', 'yesno'],
    [free('pron', ACTION_PRONOUNS), np('np', ALL_NOUNS, { dets: POSS, case: 'nom' })],
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const number = npNumber(fill, 'np')
      const verbForm = number === 'pl' ? 'нравятся' : 'нравится'
      const neg = kind === 'neg' ? 'не ' : ''
      const core = `${pron.pronoun?.dat} ${neg}${verbForm} ${ruNp(fill, 'np')}`
      return kind === 'yesno' ? `${capitalize(core)}?` : `${capitalize(core)}.`
    },
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const number = npNumber(fill, 'np')
      const gust = number === 'pl' ? 'gustan' : 'gusta'
      const neg = kind === 'neg' ? 'no ' : ''
      const core = `${neg}${esDatOf(pron)} ${gust} ${esNp(fill, 'np')}`
      return kind === 'yesno' ? `¿${capitalize(core)}?` : `${capitalize(core)}.`
    },
  ),

  // 13. Я читаю книгу
  tpl('t-verb-obj', 8, 'verbo + objeto', [], ['aff', 'neg', 'yesno'],
    [free('pron', ACTION_PRONOUNS), free('v', TRANSITIVE_VERBS), np('np', OBJ_NOUNS, { dets: 'poss', case: 'acc', nounFilter: (n, chosen) => verbObjCompatible(chosen['v'] as Word, n) })],
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const verb = fill['v'] as Word
      const neg = kind === 'neg' ? 'не ' : ''
      const core = `${pron.ru} ${neg}${ruVerbForm(verb, pron)} ${ruNp(fill, 'np')}`
      return kind === 'yesno' ? `${capitalize(core)}?` : `${capitalize(core)}.`
    },
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const verb = fill['v'] as Word
      const esV = esVerbForm(verb.verb?.esInf ?? verb.es, esPersonOf(pron))
      const neg = kind === 'neg' ? 'no ' : ''
      // «любить» + лицо — личный предлог «a» (Quiero a mi esposa);
      // с остальными глаголами лица не сочетаются (см. objClasses)
      const group = esNp(fill, 'np', {
        massBare: true,
        barePl: true,
        // «saber» с неопределённым артиклем не идиоматичен:
        // «Sé la canción» (определённый), не «Sé una canción»
        wantUn: kind !== 'neg' && verb.id !== 'v-znat',
        personalA: verb.id === 'v-liubit',
      })
      const core = `${neg}${esV} ${group}`
      return kind === 'yesno' ? `¿${capitalize(core)}?` : `${capitalize(core)}.`
    },
  ),

  // 14. Я живу в городе / работаю в школе
  tpl('t-verb-place', 8, 'verbo + lugar', [], ['aff', 'neg', 'yesno'],
    [free('pron', ACTION_PRONOUNS), free('v', PLACE_VERBS), np('np', PLACE_NOUNS, { number: 'sg', case: 'prep', nounFilter: (n, chosen) => placeOk(chosen['v'] as Word, n) })],
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const verb = fill['v'] as Word
      const neg = kind === 'neg' ? 'не ' : ''
      const core = `${pron.ru} ${neg}${ruVerbForm(verb, pron)} в ${ruNp(fill, 'np')}`
      return kind === 'yesno' ? `${capitalize(core)}?` : `${capitalize(core)}.`
    },
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const verb = fill['v'] as Word
      const esV = esVerbForm(verb.verb?.esInf ?? verb.es, esPersonOf(pron))
      const neg = kind === 'neg' ? 'no ' : ''
      const core = `${neg}${esV} en ${esNp(fill, 'np')}`
      return kind === 'yesno' ? `¿${capitalize(core)}?` : `${capitalize(core)}.`
    },
  ),

  // 15. Я иду в магазин / на работу
  tpl('t-go-to', 7, 'verbo + lugar', [], ['aff', 'neg', 'yesno'],
    [free('pron', ACTION_PRONOUNS), free('v', GO_VERBS), np('np', PLACE_NOUNS, { number: 'sg', case: 'acc', nounFilter: (n) => n.id !== 'n-dom' })],
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const verb = fill['v'] as Word
      const neg = kind === 'neg' ? 'не ' : ''
      const prepWord = goPrepRu(verb, fill['np#noun'] as Word)
      const group = ruNp(fill, 'np')
      const core = `${pron.ru} ${neg}${ruVerbForm(verb, pron)} ${prepWord} ${group}`
      return kind === 'yesno' ? `${capitalize(core)}?` : `${capitalize(core)}.`
    },
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const verb = fill['v'] as Word
      const esV = esVerbForm(verb.verb?.esInf ?? verb.es, esPersonOf(pron))
      const neg = kind === 'neg' ? 'no ' : ''
      const noun = fill['np#noun'] as Word
      const art = noun.es.startsWith('la ') ? 'la' : 'el'
      const contracted = art === 'el' ? 'al' : 'a la'
      const core = `${neg}${esV} ${contracted} ${esNp(fill, 'np', { bare: true })}`
      return kind === 'yesno' ? `¿${capitalize(core)}?` : `${capitalize(core)}.`
    },
  ),

  // 16. Где магазин?
  tpl('t-where-q', 7, 'preguntas', [], ['qw'],
    [np('np', ALL_NOUNS, { dets: POSS, case: 'nom' })],
    (fill) => `Где ${ruNp(fill, 'np')}?`,
    (fill) => {
      const estar = npNumber(fill, 'np') === 'pl' ? 'están' : 'está'
      return `¿Dónde ${estar} ${esNp(fill, 'np')}?`
    },
  ),

  // 17. Книга здесь
  tpl('t-here-there', 7, 'preguntas', ['adv-zdes'], ['aff', 'yesno'],
    [np('np', ALL_NOUNS, { dets: POSS, case: 'nom' }), free('adv', ['adv-zdes', 'adv-tam'].map(getWord))],
    (fill, kind) => {
      const core = `${ruNp(fill, 'np')} ${(fill['adv'] as Word).ru}`
      return kind === 'yesno' ? `${capitalize(core)}?` : `${capitalize(core)}.`
    },
    (fill, kind) => {
      const estar = npNumber(fill, 'np') === 'pl' ? 'están' : 'está'
      const core = `${esNp(fill, 'np')} ${estar} ${(fill['adv'] as Word).es}`
      return kind === 'yesno' ? `¿${capitalize(core)}?` : `${capitalize(core)}.`
    },
  ),

  // 18. Дом большой
  tpl('t-np-adj', 9, 'adjetivos', [], ['aff', 'neg', 'yesno'],
    [np('np', ALL_NOUNS, { dets: POSS, case: 'nom' }), free('adj', ALL_ADJECTIVES)],
    (fill, kind) => {
      const group = ruNp(fill, 'np')
      const adj = fill['adj'] as Word
      const noun = fill['np#noun'] as Word
      const number = npNumber(fill, 'np')
      const g = noun.gender ?? 'm'
      const anim = noun.animate ?? (noun.nounClass === 'person' || noun.nounClass === 'family')
      const adjForm = adj.adj ? ruAdjForm(adj.adj, 'nom', g, number, anim) : adj.ru
      if (kind === 'neg') return `${capitalize(group)} не ${adjForm}.`
      return kind === 'yesno' ? `${capitalize(group)} ${adjForm}?` : `${capitalize(group)} ${adjForm}.`
    },
    (fill, kind) => {
      const noun = fill['np#noun'] as Word
      const adj = fill['adj'] as Word
      const number = npNumber(fill, 'np')
      const gender = esGenderOf(noun)
      const ser = number === 'pl' ? 'son' : 'es'
      const adjEs = esAdjWord(adj, gender, number)
      const group = capitalize(esNp(fill, 'np'))
      if (kind === 'neg') return `${group} no ${ser} ${adjEs}.`
      return kind === 'yesno' ? `¿${group} ${ser} ${adjEs}?` : `${group} ${ser} ${adjEs}.`
    },
  ),

  // 19. Я хороший / Она красивая
  tpl('t-pron-adj', 9, 'adjetivos', [], ['aff', 'neg', 'yesno'],
    [free('pron', SUBJECT_PRONOUNS), free('adj', ALL_ADJECTIVES)],
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const adj = fill['adj'] as Word
      const g = pron.pronoun?.impliedGender ?? 'm'
      const pl = pron.pronoun?.impliedNumber === 'pl'
      const form = adj.adj ? ruAdjForm(adj.adj, 'nom', g, pl ? 'pl' : 'sg', true) : adj.ru
      const neg = kind === 'neg' ? 'не ' : ''
      const core = `${pron.ru} ${neg}${form}`
      return kind === 'yesno' ? `${capitalize(core)}?` : `${capitalize(core)}.`
    },
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const adj = fill['adj'] as Word
      const g = (pron.pronoun?.impliedGender ?? 'm') === 'f'
      const ser = esSer(pron)
      const adjEs = g && adj.esF ? adj.esF : adj.es
      const neg = kind === 'neg' ? 'no ' : ''
      const skip = pron.es === 'yo' || pron.es === 'tú' || pron.es === 'ustedes'
      const core = `${neg}${ser} ${adjEs}`
      if (kind === 'yesno') return `¿${skip ? '' : pron.es + ' '}${neg}${ser} ${adjEs}?`
      return skip ? `${capitalize(core)}.` : `${capitalize(pron.es + ' ' + core)}.`
    },
  ),

  // 20. У меня пять книг
  tpl('t-num-have', 6, 'números', [], ['aff'],
    [free('pron', SUBJECT_PRONOUNS), free('num', wordsByPos('number')), np('np', COUNTABLE_NOUNS, { number: 'any', dets: 'none', case: 'nom' })],
    (fill) => {
      const pron = fill['pron'] as Word
      const num = fill['num'] as Word
      const count = num.numValue ?? 1
      const noun = fill['np#noun'] as Word
      const has = pron.pronoun?.hasForm ?? `у ${pron.pronoun?.gen}`
      return `${capitalize(has)} ${ruNumberNoun(num, noun, count)}.`
    },
    (fill) => {
      const pron = fill['pron'] as Word
      const num = fill['num'] as Word
      const count = num.numValue ?? 1
      const noun = fill['np#noun'] as Word
      const number: GramNumber = count === 1 ? 'sg' : 'pl'
      const numEs = count === 1 ? (esGenderOf(noun) === 'f' ? 'una' : 'un') : num.es
      return `${capitalize(esHave(pron))} ${numEs} ${esNounWord(noun, number)}.`
    },
  ),

  // 21. Мне пять лет
  tpl('t-age', 6, 'números', [], ['aff'],
    [free('pron', SUBJECT_PRONOUNS), free('num', wordsByPos('number'))],
    (fill) => {
      const pron = fill['pron'] as Word
      const num = fill['num'] as Word
      const god = getWord('n-god')
      return capitalize(`${pron.pronoun?.dat} ${num.ru} ${ruCountPhrase(god, num.numValue ?? 1)}.`)
    },
    (fill) => {
      const pron = fill['pron'] as Word
      const num = fill['num'] as Word
      return capitalize(`${esHave(pron)} ${num.es} años.`)
    },
  ),

  // 22. Сколько тебе лет?
  tpl('t-age-q', 6, 'preguntas', [], ['qw'],
    [free('pron', ['p-ty', 'p-vy', 'p-on', 'p-ona'].map(getWord))],
    (fill) => capitalize(`сколько ${(fill['pron'] as Word).pronoun?.dat} лет?`),
    (fill) => {
      const pron = fill['pron'] as Word
      const p = esPersonOf(pron)
      const verb = p === '2s' ? 'tienes' : 'tiene'
      if (p === '2s') return '¿Cuántos años tienes?'
      if (p === '2p') return '¿Cuántos años tiene usted?'
      return `¿Cuántos años tiene ${pron.es}?`
    },
  ),

  // 23. Дайте, пожалуйста, кофе
  tpl('t-polite-cafe', 14, 'café y tienda', [], ['aff'],
    [np('np', CAFE_NOUNS, { number: 'sg', dets: 'none', case: 'acc', esBare: true })],
    (fill) => `Дайте, пожалуйста, ${ruNp(fill, 'np')}.`,
    (fill) => {
      const noun = fill['np#noun'] as Word
      // «порция»: даже неисчисляемые кофе/чай в заказе — с un (un café, un té)
      const portion = noun.id === 'n-kofe' || noun.id === 'n-chay'
      const countable = !noun.singularOnly && !noun.pluralOnly
      const gender = esGenderOf(noun)
      const un = portion || countable ? esUn(gender) + ' ' : ''
      return `Deme ${un}${esNounWord(noun, 'sg')}, por favor.`
    },
  ),

  // 24. Сколько стоит книга?
  tpl('t-cost-q', 14, 'café y tienda', [], ['qw'],
    [np('np', ALL_NOUNS.filter((n) => n.nounClass === 'thing' || n.nounClass === 'food' || n.nounClass === 'drink'), { dets: POSS, case: 'nom' })],
    (fill) => `Сколько стоит ${ruNp(fill, 'np')}?`,
    (fill) => `¿Cuánto cuesta ${esNp(fill, 'np')}?`,
  ),

  // 25. Сегодня холодно
  tpl('t-weather-temp', 12, 'clima', ['adv-kholodno'], ['aff'],
    [free('adv', ['adv-segodnya', 'adv-seychas'].map(getWord)), free('x', ['adv-kholodno', 'adv-zharko', 'adv-teplo'].map(getWord))],
    (fill) => capitalize(`${(fill['adv'] as Word).ru} ${(fill['x'] as Word).ru}.`),
    (fill) => capitalize(`${(fill['adv'] as Word).es} ${(fill['x'] as Word).es}.`),
  ),

  // 26. Сегодня идёт дождь
  tpl('t-weather-precip', 12, 'clima', ['n-dozhd'], ['aff'],
    [free('adv', ['adv-segodnya', 'adv-seychas'].map(getWord)), free('n', ['n-dozhd', 'n-sneg', 'n-veter'].map(getWord))],
    (fill) => {
      const noun = fill['n'] as Word
      const verb = noun.id === 'n-veter' ? 'дует' : 'идёт'
      return capitalize(`${(fill['adv'] as Word).ru} ${verb} ${noun.ru}.`)
    },
    (fill) => {
      const noun = fill['n'] as Word
      const es = noun.id === 'n-dozhd' ? 'está lloviendo' : noun.id === 'n-sneg' ? 'está nevando' : 'hace viento'
      return capitalize(`${(fill['adv'] as Word).es} ${es}.`)
    },
  ),
]

/** «в/на» для движения: на работу, в магазин */
function goPrepRu(verb: Word, noun: Word): string {
  const pcs = verb.verb?.prepCases ?? []
  const na = pcs.find((pc) => pc.p === 'на')
  const v = pcs.find((pc) => pc.p === 'в')
  const useNa = na && ['n-rabota', 'n-ulitsa', 'n-park'].includes(noun.id)
  return useNa ? 'на' : v ? 'в' : na ? 'на' : 'в'
}

/** Все шаблоны (сортировка по уроку — стабильный порядок в списке) */
export function allTemplates(): Template[] {
  return [...TEMPLATES].sort((a, b) => a.lesson - b.lesson || a.id.localeCompare(b.id))
}

export { SUBJECT_PRONOUNS as SUBJECTS }
