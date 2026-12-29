// ============================================================
// shared/phrases/templates.ts — комбинаторные шаблоны фраз DAVAI.
//
// Каждый шаблон собирает РУССКУЮ фразу (render) и испанский
// перевод (es). Русская морфология (падежи, согласования) —
// ru-morph.ts; испанский перевод строится по глоссам словаря.
// ============================================================

import type { Fill, PhraseKind, Template, Unit } from './schema'
import type { Gender, GramNumber, RuCase, VerbPerson, Word } from '../types'
import { ALL_WORDS, getWord, wordsByPos } from '../data/words'
import { ruNounForm, ruAdjForm, ruDetForm, ruNumberNoun, ruCountPhrase, ruVerbPast, ruGenitive, ruGenitivePlural, stripAccent } from './ru-morph'
import { esPastForm } from './es-past'
// Реэкспорт: тесты и внешние импортеры берут esPastForm отсюда (путь сохранён)
export { esPastForm }
import { TENER_NOUN_IDS, VERB_OBJ_ALLOWED, adjSemCompatible, adjPersonCompatible, compNounOk, verbObjAllowedNouns } from './collocations'

// ============================================================
// Хелперы испанского перевода
// ============================================================

/** Лица для фраз: набор латиноамериканский (без vosotros) */
type EsPerson = VerbPerson

/** Русское слово БЕЗ ударений — для промптов практики (зеркало practice.ts) */
const ruPlain = (w: Word): string => stripAccent(w.ruAccent ?? w.ru)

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

/** Регулярное испанское мн.ч.: libro → libros, ciudad → ciudades.
 *  Особые правила: -ón/-ión — ударение уходит (botón → botones,
 *  lección → lecciones, reunión → reuniones); -z → -ces (lápiz → lápices) */
function esPlural(base: string): string {
  const b = base.normalize('NFC')
  const last = b.slice(-1).toLowerCase()
  if ('aeiouáéíóú'.includes(last)) return base + 's'
  if (b.endsWith('z')) return base.slice(0, -1) + 'ces'
  // ударение уходит во мн.ч.: botón → botones, jamón → jamones, inglés → ingleses
  if (b.endsWith('ón')) return b.slice(0, -2) + 'ones'
  if (/[úéí]s$/.test(b)) return b.replace(/ú/g, 'u').replace(/é/g, 'e').replace(/í/g, 'i') + 'es'
  return base + 'es'
}

/** Форма испанского существительного */
export function esNounWord(noun: Word, number: GramNumber): string {
  const base = esBase(noun)
  // «деньги» → dinero (uncountable) — esInvariable, не «dineros»;
  // глосс уже во мн.ч. («los pantalones», «los mariscos») — не плюрализуем:
  // «los pantaloneses», «Como mariscoses» — не говорят (жалоба пользователя)
  if (noun.esInvariable || /^(los|las)\s/.test(esPrimary(noun))) return base
  return number === 'pl' ? esPlural(base) : base
}

/** Испанская форма прилагательного: по роду глосса и числу.
 *  Составной глосс («exacto / preciso») и пояснение в скобках
 *  («rico (sabroso)») в тексте фразы берём ПЕРВЫМ/чистым вариантом:
 *  «un libro exacto», «sopa rica» — « / » и «(…)» живёт только
 *  в карточке слова */
function esAdjWord(adj: Word, nounGender: 'm' | 'f', number: GramNumber): string {
  const raw = nounGender === 'f' && adj.esF ? adj.esF : adj.es
  const base = esClean(raw.split('/')[0]).trim()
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

/** Испанское спряжение esInf (регулярное + таблица неправильных).
 *  Стем-изменения обязательны: «Perden tu mapa» / «¿O mi piano?» /
 *  «Pensan» — не говорят (pierden, oyes, piensan — жалоба-аудит фраз) */
const ES_IRREGULAR: Record<string, Partial<Record<EsPerson, string>>> = {
  ir: { '1s': 'voy', '2s': 'vas', '3s': 'va', '1p': 'vamos', '2p': 'van', '3p': 'van' },
  // estar: «Я здесь» — «Estoy aquí» (t-pron-place, урок 2): est+ar дал бы «esto»
  estar: { '1s': 'estoy', '2s': 'estás', '3s': 'está', '1p': 'estamos', '2p': 'están', '3p': 'están' },
  hacer: { '1s': 'hago' },
  querer: { '1s': 'quiero', '2s': 'quieres', '3s': 'quiere', '1p': 'queremos', '2p': 'quieren', '3p': 'quieren' },
  poder: { '1s': 'puedo', '2s': 'puedes', '3s': 'puede', '1p': 'podemos', '2p': 'pueden', '3p': 'pueden' },
  saber: { '1s': 'sé' },
  tener: { '1s': 'tengo' },
  decir: { '1s': 'digo' },
  // стем-изменения e→ie / o→ue и y-формы (аудит фраз davai):
  pensar: { '1s': 'pienso', '2s': 'piensas', '3s': 'piensa', '1p': 'pensamos', '2p': 'piensan', '3p': 'piensan' },
  perder: { '1s': 'pierdo', '2s': 'pierdes', '3s': 'pierde', '1p': 'perdemos', '2p': 'pierden', '3p': 'pierden' },
  probar: { '1s': 'pruebo', '2s': 'pruebas', '3s': 'prueba', '1p': 'probamos', '2p': 'prueban', '3p': 'prueban' },
  costar: { '1s': 'cuesta', '2s': 'cuestas', '3s': 'cuesta', '1p': 'costamos', '2p': 'cuestan', '3p': 'cuestan' },
  jugar: { '1s': 'juego', '2s': 'juegas', '3s': 'juega', '1p': 'jugamos', '2p': 'juegan', '3p': 'juegan' },
  oír: { '1s': 'oigo', '2s': 'oyes', '3s': 'oye', '1p': 'oímos', '2p': 'oyen', '3p': 'oyen' },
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

/** Инфинитив в ТЕКСТЕ фразы: составной глосс «amar / querer» берём
 *  ПЕРВЫМ вариантом («Sabes amar», «Quiero amar») — « / » живёт
 *  только в карточке слова; конечная форма conjugates по второму
 *  (esVerbForm), здесь — наоборот (уметь любить = saber amar) */
function esInfText(inf: string | undefined): string {
  return (inf ?? '').split(' / ')[0].trim()
}

/** ser/tener по лицу местоимения (экспорт — для сканов в тестах) */
export function esPersonOf(pron: Word): EsPerson {
  return pron.pronoun?.person ?? '1s'
}

/** Личное «a» перед одушевлённым дополнением — свойство ГЛАГОЛА:
 *  «любить» (amar / querer a alguien), «учить» (enseñar a alguien).
 *  Берём из данных: objClasses допускают лица (после исправления
 *  «enseña el niño» — не говорят, Quiero al amigo — говорят) */
export function verbWithPersonalA(verb: Word): boolean {
  const cls = verb.verb?.objClasses ?? []
  return cls.includes('person') || cls.includes('family')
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

/** Число ИСПАНСКОЙ именной группы (для согласования ES-глагола/артикля/
 * прилагательного): не всегда совпадает с русским. «деньги», «волосы» —
 * по-русски plural-only, но глоссы «el dinero», «el pelo» — sg
 * (esInvariable): «Me gustan los dinero», «Me duelen los pelo» —
 * не говорят (жалоба пользователя); «las vacaciones» — ES pl:
 * esInvariable фиксирует форму — число берём из артикля глосса */
export function esNumberOf(fill: Fill, role: string): GramNumber {
  const noun = fill[`${role}#noun`] as Word | null
  if (!noun) return npNumber(fill, role)
  if (noun.esInvariable) return /^(los|las)\s/.test(esPrimary(noun)) ? 'pl' : 'sg'
  return npNumber(fill, role)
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
  const unit = fill[`${role}#unit`] as unknown as Extract<Unit, { kind: 'np' }> | undefined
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

/** Слияние предлога с именной группой + contracciones:
 *  a + el → al (al mercado), de + el → del (del mercado).
 *  (зеркало joinPrepNP vamos; «quiero a el amigo» — не говорят) */
function esPrepNp(prep: 'a' | 'de', np: string): string {
  if (np.startsWith('el ')) return prep + 'l' + np.slice(2)
  return `${prep} ${np}`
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
  const number = esNumberOf(fill, role)
  const gender = esGenderOf(noun)
  // «agua» — ж.р. с ударным начальным «a»: в ед.ч. детерминатив мужской
  // формы («el agua», «nuestro agua», «este agua»), мн.ч. и прилагательное
  // остаются женскими («nuestras aguas», «el agua fría»). Признак — глосс
  // с мужским артиклем при женском роде («el agua» + esGen f)
  const sgDetGender = gender === 'f' && noun.es.startsWith('el ') ? 'm' : gender
  const mass = !!noun.singularOnly || !!noun.pluralOnly
  const bareForm = esClean(esNounWord(noun, number))
  const parts: string[] = []
  if (det) {
    // притяжательные/указательные согласуются в роде и числе
    const detWord = number === 'pl'
      ? det.det?.esPl
        ? gender === 'f' ? det.det.esPl.f : det.det.esPl.m
        : det.es + 's'
      : sgDetGender === 'f' && det.det?.esPl ? det.det.esPl.f.slice(0, -1) : det.es
    parts.push(detWord, bareForm)
  } else if (opts.bare || (opts.massBare && mass) || (opts.barePl && number === 'pl')) {
    parts.push(bareForm)
  } else if (opts.wantUn && number === 'sg' && !mass) {
    parts.push(esUn(sgDetGender), bareForm)
  } else if (number === 'sg') {
    parts.push(esClean(esPrimary(noun)))
  } else {
    // мн.ч. с артиклем: el libro -> los libros, la casa -> las casas.
    // Глосс уже во мн.ч. («los pantalones», «las vacaciones») — артикль
    // берём из глосса: «los vacaciones», «las botas» — не говорят
    const primary = esPrimary(noun)
    const glossArt = /^(los|las)\s/.test(primary) ? primary.slice(0, 3) : null
    const art = glossArt ?? (primary.startsWith('la ') ? 'las' : 'los')
    parts.push(art, bareForm)
  }
  if (adj?.adj) parts.push(esAdjWord(adj, gender, number))
  // Личный предлог «a» перед одушевлённым дополнением
  // («люблю жену» → «Quiero a mi esposa», a + el = al).
  // Любовь к питомцам тоже с «a» («Quiero al gato»); во мн.ч.
  // «a» остаётся при артикле/определителе («a las familias»,
  // «a mis amigos»), голое мн.ч. без него («Quiero amigos»)
  const animate = noun.nounClass === 'family' || noun.nounClass === 'person' ||
    (opts.personalA === true && noun.nounClass === 'animal')
  const plDet = number === 'pl' &&
    /^(los|las|mis|tus|sus|nuestros|nuestras|vuestros|vuestras|estos|estas|esos|esas)\b/i.test(parts[0] ?? '')
  if (opts.personalA && animate && (number === 'sg' || plDet)) {
    const first = parts[0] ?? ''
    // глосс-путь даёт «el amigo» ЦЕЛИКОМ в одной части, путь
    // определителя — голый артикль «el»: сливаем и там, и там
    parts[0] = first === 'el' ? 'al'
      : first.startsWith('el ') ? 'al ' + first.slice(3)
      : `a ${first}`
  }
  return parts.join(' ')
}

/** Определитель + сущ. согласованы? Для фильтра прил. */
// ============================================================
// Подборки слов
// ============================================================

export const ALL_NOUNS: Word[] = ALL_WORDS.filter((w) => w.pos === 'noun')

/** Страны (урок 41) для «Я из России» / «Я еду в Россию» */
export const COUNTRIES: Word[] = ALL_NOUNS.filter((w) =>
  ['n-rusia', 'n-moscu', 'n-espana', 'n-mexico', 'n-america'].includes(w.id),
)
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
// национальности на -ец/-ан — только м.р.: «Она — мексиканец» нет
const MALE_ONLY = new Set(['n-muzhchina', 'n-rusia-nac', 'n-espanol-nac', 'n-mexicano', 'n-americano'])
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

/** Глагол × дополнение: белый список сочетаемости (collocations.ts) —
 *  «пишу кровать», «вожу книгу», «убираю книгу» исключены; запись ЗАМЕНЯЕТ
 *  грубые objClasses (как в vamos); без записи — objClasses из данных.
 *  БЕЗ кеша пар (замерено): nounFilter вызывается из движка, где выборка
 *  пула уже кешируется на уровень прохода прироста (memo.rawNouns), и
 *  каждая пара проверяется один-два раза — предикат дешевле сборки
 *  строкового ключа (тот же вывод, что у detCompatible в vamos). */
export function verbObjCompatible(verb: Word, noun: Word): boolean {
  const rule = VERB_OBJ_ALLOWED[verb.id]
  if (rule) {
    // deny — точечный запрет внутри разрешённого класса
    // («готовил соль/сахар/мёд/масло» нет) (аудит фраз; зеркало vamos)
    if (rule.deny?.includes(noun.id)) return false
    return rule.classes.includes(noun.nounClass as never) || rule.nouns.includes(noun.id)
  }
  const cls = verb.verb?.objClasses
  if (!cls) return true
  return cls.includes(noun.nounClass ?? 'thing')
}

/** Прилагательное × существительное: семантическая совместимость —
 *  единый белый список из collocations: «Мы — длинные», «вкусный телефон»,
 *  «вкусная соль», «большой час», «новый дождь» — не генерируем
 *  (легаси-наборы заменены таблицами collocations, они строже) */
export function adjNounCompatible(adj: Word, noun: Word): boolean {
  return adjSemCompatible(adj, noun)
}

// ============================================================
// КЕШ СПИСКА СОВМЕСТИМЫХ ПРИЛАГАТЕЛЬНЫХ ПО СУЩЕСТВИТЕЛЬНОМУ
// (зеркало vamos 4688112: compatibleAdjsOf + ADJ_BY_NOUN_CACHE).
// Горячие оси free('adj', …) пересчитывают фильтр ALL_ADJECTIVES
// на каждый (глагол × дополнение × кандидат) прохода прироста,
// а уникальных существительных ~120: список кешируется по noun.id,
// поверх остаётся только шаблонный фильтр (порядковые).
// ============================================================
const ADJ_BY_NOUN_CACHE = new Map<string, Word[]>()

/** Список прилагательных, совместимых с существительным (кешируется) */
export function compatibleAdjsOf(noun: Word): Word[] {
  const hit = ADJ_BY_NOUN_CACHE.get(noun.id)
  if (hit) return hit
  const out = ALL_ADJECTIVES.filter((a) => adjNounCompatible(a, noun))
  ADJ_BY_NOUN_CACHE.set(noun.id, out)
  return out
}

// Порядковые как предикат вещей — «Машина не первая», «Маланга первая» —
// не говорим; у людей («Мы вторые») отдельная ось t-pron-adj (аудит фраз).
// Список «совместимые И НЕ порядковые» тоже кешируется: горячие оси
// иначе перестраивают .filter(notOrdinal) на каждом узле прохода
const ADJ_NON_ORD_CACHE = new Map<string, Word[]>()

/** Список прилагательных, совместимых с существительным и не порядковых */
export function compatibleNonOrdAdjsOf(noun: Word): Word[] {
  const hit = ADJ_NON_ORD_CACHE.get(noun.id)
  if (hit) return hit
  const notOrdinal = (a: Word) => !ORDINAL_ADJ_IDS.has(a.id)
  const out = compatibleAdjsOf(noun).filter(notOrdinal)
  ADJ_NON_ORD_CACHE.set(noun.id, out)
  return out
}

/** Глаголы для «Я хочу + инфинитив» (без модальных, «нравиться» и возвратных:
 *  у последних частица в инфинитиве должна согласоваться с лицом —
 *  «Quiero ducharme», не «ducharse» — они только в своих шаблонах) */
const INFINITIVE_VERBS = VERBS_ALL.filter(
  (v) => !v.verb?.modal && !v.verb?.special && v.verb?.esInf && !v.verb?.esInf.endsWith('se'),
)
/** Глаголы с прямым дополнением */
const TRANSITIVE_VERBS = VERBS_ALL.filter((v) => v.verb?.transitive && v.verb?.objClasses)
/** Глаголы места: жить в / работать в */
const PLACE_VERBS = VERBS_ALL.filter((v) => v.verb?.prepCases?.some((pc) => pc.c === 'prep'))
/** Глаголы движения: идти в / ехать в */
const GO_VERBS = VERBS_ALL.filter((v) => v.verb?.prepCases?.some((pc) => pc.c === 'acc'))
/** Города и страны не считаются с числительными: «шесть Испани» — нет */
const NON_COUNTABLE_IDS: ReadonlySet<string> = new Set([
  'n-espana', 'n-mexico', 'n-america', 'n-rusia', 'n-moscu', 'n-pais',
])

/** Страны: «нравится моя Америка» нет — без притяжательных в like */
const LIKE_COUNTRY_IDS: ReadonlySet<string> = new Set([
  'n-espana', 'n-mexico', 'n-america', 'n-rusia', 'n-colombia', 'n-argentina',
  'n-cuba', 'n-peru', 'n-chile', 'n-estados-unidos',
])
/** Национальности: «Где мой мексиканец» не говорят — poss без национальностей */
const NATIONALITY_IDS: ReadonlySet<string> = new Set([
  'n-russkiy', 'n-russkaya', 'n-kubinets', 'n-kubinka',
  'n-rusia-nac', 'n-espanol-nac', 'n-mexicano', 'n-americano', 'n-peruano', 'n-colombiano',
])
/** Порядковые прилагательные: предикатом вещей не бывают («Машина первая») */
const ORDINAL_ADJ_IDS: ReadonlySet<string> = new Set([
  'a-primero-rus', 'a-segundo-rus', 'a-tercero-rus', 'a-ultimo-rus',
])
/** Счётные существительные (для числительных) */
const COUNTABLE_NOUNS = ALL_NOUNS.filter(
  (n) => !n.singularOnly && !n.pluralOnly && !NON_COUNTABLE_IDS.has(n.id) &&
    (n.nounClass === 'family' || n.nounClass === 'thing' || n.nounClass === 'food' || n.nounClass === 'place' || n.nounClass === 'person' || n.nounClass === 'animal'),
)
const OBJ_NOUNS = ALL_NOUNS.filter(
  // family/person/music/sport/transport: семантику отсекает verbObjCompatible
  // (objClasses глагола: ем еду, слушаю музыку, знаю маму, смотрю футбол;
  // collocations: «вожу машину» — да, «читаю поезд» — нет)
  (n) => n.nounClass === 'food' || n.nounClass === 'drink' || n.nounClass === 'thing' ||
    n.nounClass === 'abstract' || n.nounClass === 'language' || n.nounClass === 'animal' ||
    n.nounClass === 'family' || n.nounClass === 'person' || n.nounClass === 'music' ||
    n.nounClass === 'sport' || n.nounClass === 'transport',
)
const WANT_NOUNS = ALL_NOUNS.filter(
  (n) => n.nounClass === 'food' || n.nounClass === 'drink' || n.nounClass === 'thing',
)
/** Выживательные потребности вне WANT_NOUNS: лица (врач, стоматолог,
 *  полицейский) и транспорт (такси, автобус). «Necesito un médico /
 *  un taxi» — первые фразы выживания, в общих глагольных осях их
 *  не было (person/transport вне thing/food/drink) */
const NEED_NOUNS = ['n-vrach', 'n-stomatolog', 'n-policia', 'n-taxi', 'n-avtobus'].map(getWord)
const CAFE_NOUNS = ALL_NOUNS.filter(
  (n) => n.nounClass === 'food' || n.nounClass === 'drink' || n.id === 'n-menu',
)
const PLACE_NOUNS = NOUNS_BY_CLASS('place')

// ============================================================
// ВОЛНА 4 ТЕМ (зеркало vamos e06a8de): «со мной/с тобой»,
// «Я чищу зубы», «такой же …, как», «уже + время»
// ============================================================

/** Слитые формы «с + местоимение» (урок 7): испанское con + mí/ti
 *  тоже сливается в ОДНО слово (conmigo/contigo) */
export const CON_PRONOUNS: Word[] = ['p-somnoy', 'p-stoboy'].map(getWord)

/** Глаголы движения для «идти/ехать/входить/возвращаться с кем-то» */
const VIA_VERBS: Word[] = ['v-idti', 'v-ekhat', 'v-entrar', 'v-regresar'].map(getWord)

/** Глаголы-состояния для «уже + время» (длительность до сих пор,
 *  без дополнения): Vivo aquí desde hace dos años */
export const DURATIVE_VERBS: Word[] = ['v-zhit', 'v-rabotat', 'v-gulyat', 'v-otdykhat'].map(getWord)

/** Существительные длительности: «уже два года», «уже три недели» */
export const DUR_NOUNS: Word[] = ['n-god', 'n-mesyats', 'n-den', 'n-nedelya', 'n-chas', 'n-minuta'].map(getWord)

/** Русская форма «уже + время» при «один» (ед.ч.): неделя/минута —
 *  винительный падеж («уже неделю», не «уже неделя») */
const DESDE_HACE_RU_SG: Record<string, string> = {
  'n-god': 'год', 'n-mesyats': 'месяц', 'n-den': 'день',
  'n-nedelya': 'неделю', 'n-chas': 'час', 'n-minuta': 'минуту',
}

/** Возвратные с ЧАСТЬЮ ТЕЛА (зеркало t-refl-body): «Я чищу зубы» —
 *  Me cepillo los dientes. Русские глаголы переходные (чищу/мою —
 *  «-ся» исчезает), испанские — возвратные (cepillarse/lavarse) */
export const REFL_BODY_VERBS: Word[] = ['v-cepillar-rus', 'v-lavar'].map(getWord)

/** Часть тела по глаголу: чистить — зубы, мыть — руки/лицо.
 *  «Мою зубы» не говорят — это чищу (как ES cepillarse) */
const REFL_BODY_NOUNS: Record<string, string[]> = {
  'v-cepillar-rus': ['n-zub'],
  'v-lavar': ['n-ruka', 'n-cara-rus'],
}

/** Все части тела пула (fallback для подсчёта до выбора глагола) */
const REFL_BODY_NOUN_LIST: Word[] = [...new Set(Object.values(REFL_BODY_NOUNS).flat())].map(getWord)

/** Число части тела: зубы/руки — мн.ч., лицо — ед.ч. (и в RU, и в ES) */
const REFL_BODY_NUMBER: Record<string, 'sg' | 'pl'> = {
  'n-zub': 'pl', 'n-ruka': 'pl', 'n-cara-rus': 'sg',
}

/** Возвратный испанский инфинитив по русскому глаголу:
 *  cepillar → cepillarse, lavar → lavarse (esInf в данных —
 *  переходный: он работает в t-verb-obj/t-past-obj) */
const REFL_BODY_ES_INF: Record<string, string> = {
  'v-cepillar-rus': 'cepillarse',
  'v-lavar': 'lavarse',
}

/** Русское «такой же» по роду подлежащего; в отрицании — без «же»:
 *  «не такой дорогой, как» звучит сравнением, «не такой же» — спором */
function tanRuOf(g: Gender, kind: PhraseKind): string {
  if (kind === 'neg') return g === 'f' ? 'такая' : g === 'n' ? 'такое' : 'такой'
  return g === 'f' ? 'такая же' : g === 'n' ? 'такое же' : 'такой же'
}

// ============================================================
// A2: ПРОШЕДШЕЕ ВРЕМЯ (уроки 15–17) — Pretérito (pasado)
// ============================================================

/** Маркеры прошедшего времени: «вчера», «вчера вечером»,
 *  «на прошлой неделе»… Многословные — одна плитка */
export const PAST_MARKERS: Word[] = [
  'adv-vchera', 'adv-vchera-vecherom', 'adv-na-proshloy-nedele',
  'adv-v-proshlom-mesyatse', 'adv-v-proshlom-godu',
].map(getWord)

/** Глаголы, полные без дополнения, в прошедшем: «Вчера я работал» */
export const PAST_BARE_VERBS: Word[] = [
  'v-rabotat', 'v-zhit', 'v-dumat', 'v-govorit', 'v-idti', 'v-ekhat',
  'v-est', 'v-pit', 'v-gulyat', 'v-otdykhat', 'v-tancevat', 'v-pet',
  'v-begat', 'v-plavat', 'v-puthestvovat', 'v-igrat',
  // волна 3 (урок 38): непереходные — «Вчера я смеялся/плакал»
  'v-reir-rus', 'v-llorar', 'v-gritar',
].map(getWord)

/** Глаголы «смогу + инф» (урок 25, t-fut-poder): те же полные без
 *  дополнения, но думать (pensar без «en» меняет смысл) и играть
 *  (jugar требует дополнения) исключены — зеркало BARE_OK_IDS в vamos */
export const FUT_PODER_VERBS: Word[] = PAST_BARE_VERBS.filter(
  (v) => v.id !== 'v-dumat' && v.id !== 'v-igrat',
)

/** Переходные глаголы в прошедшем: «Вчера я прочитал книгу» */
export const PAST_OBJ_VERBS: Word[] = [
  'v-chitat', 'v-pisat', 'v-slushat', 'v-smotret', 'v-est', 'v-pit',
  'v-delat', 'v-znat', 'v-pokupat', 'v-gotovit', 'v-ubirat',
  'v-prinosit', 'v-slyshat', 'v-terjat', 'v-vyigryvat',
  // волна 3 (урок 38): переходные — «Вчера я купил карту»
  'v-vender-rus', 'v-gastar', 'v-lavar', 'v-cepillar-rus', 'v-visitar',
  'v-olvidar', 'v-ensenar-rus', 'v-dibujar', 'v-cambiar', 'v-preguntar', 'v-responder',
].map(getWord)

/** Русское прошедшее по роду/числу подлежащего (шёл/шла/шли) */
function ruPastOf(verb: Word, pron: Word): string {
  const g = pron.pronoun?.impliedGender ?? 'm'
  const pl = pron.pronoun?.impliedNumber === 'pl'
  return ruVerbPast(verb, g, pl ? 'pl' : 'sg')
}

// ============================================================
// A2 ВОЛНА 2: ВОЗВРАТНЫЕ (урок 23), IMPERFECTO (24), FUTURO (25)
// ============================================================

/** Возвратные глаголы (урок 23): ТОЛЬКО в своих шаблонах */
export const REFL_VERBS: Word[] = [
  'v-vstavat', 'v-prosypatsya', 'v-myt', 'v-britsya', 'v-krasitsya', 'v-lozhitsya',
].map(getWord)

/** Части дня (урок 23): русские однословные («утром»), испанские —
 *  многословные глоссы («por la mañana») */
export const DAYTIME_MARKERS: Word[] = [
  'adv-utrom', 'adv-dnyom', 'adv-vecherom',
].map(getWord)

/** Семантика части дня: «Утром ложусь» не генерируем —
 *  вставать/просыпаться утром, ложиться вечером/ночью */
const DAYTIME_REFLEXIVE_VERBS: Record<string, string[]> = {
  'adv-utrom': ['v-prosypatsya', 'v-vstavat', 'v-myt', 'v-britsya', 'v-krasitsya'],
  'adv-dnyom': ['v-myt', 'v-britsya', 'v-krasitsya'],
  'adv-vecherom': ['v-myt', 'v-britsya', 'v-krasitsya', 'v-lozhitsya'],
}

/** Маркеры imperfecto (урок 24): привычное, повторявшееся */
export const IMP_MARKERS: Word[] = [
  'adv-ranshe', 'adv-obychno', 'adv-kazhdyy-den',
].map(getWord)

/** Маркеры будущего (урок 25); «завтра» — слово A1 (урок 10) */
export const FUT_MARKERS: Word[] = [
  'adv-segodnya-vecherom', 'adv-skoro', 'adv-zavtra',
].map(getWord)

// ============================================================
// ВОЛНА 7 (урок 79): ДВА ПРОШЕДШИХ — фон (imperfecto в глоссе)
// + эпизод (indefinido) в одной фразе. Зеркало урока 75 vamos
// ============================================================

/** Союзы фона (урок 79): открывают длительное действие —
 *  «Пока я работал…», «Когда я жил…». Глосс — imperfecto */
export const CONTR_MARKERS: Word[] = ['c-poka', 'c-kogda'].map(getWord)

/** Маркеры оси «до/теперь» (урок 79): Раньше…, В детстве…, Обычно… */
export const CONTR_IMP_MARKERS: Word[] = [
  'adv-ranshe', 'adv-v-detstve', 'adv-obychno',
].map(getWord)

/** Совершенные глаголы-эпизоды: врываются в фон. Русское прошедшее —
 *  совершенного вида («приехала»), глосс — indefinido (llegó):
 *  эпизод завершён в обоих языках, фон длился */
export const EPISODE_VERBS: Word[] = [
  'v-priehat', 'v-pridti', 'v-vyiti', 'v-vernutsya',
].map(getWord)

// ============================================================
// ВОЛНА 9 (уроки 80–84): зеркала уроков 76–80 vamos — пулы осей
// ============================================================

/** Совершенные глаголы урока 81 (зеркало condicional): у них нет
 *  настоящего («помогу» = futuro) — в present-пулы не входят,
 *  живут в оси «бы» + в инфинитиве («хочу помочь») */
export const COND_VERBS: Word[] = [
  'v-puthestvovat', 'v-otdochnut', 'v-pomoch',
  'v-tancevat', 'v-gulyat', 'v-plavat', 'v-igrat',
].map(getWord)

/** Глаголы запрета с образом (урок 82, зеркало impNeg vamos):
 *  impT/impNeg в данных. «Не кричим так быстро» — нет: кричать
 *  только с «так» */
export const IMP_MANNER_VERBS: Word[] = ['v-govorit', 'v-est', 'v-gritar'].map(getWord)

/** Образы запрета: «так» и «так быстро» (así / tan rápido) —
 *  только «опасные»: «Не говори так медленно» не генерируем */
const IMP_MANNER_ADVS: Word[] = ['adv-tak', 'adv-bystro'].map(getWord)

/** Вежливый запрет (урок 83, зеркало impU vamos): impVy/esImpVy
 *  в данных; por favor обязателен */
export const IMPU_MANNER_VERBS: Word[] = ['v-govorit', 'v-est'].map(getWord)

/** Действия приглашения «Давай + инфинитив» (урок 82, зеркало
 *  «vamos a + inf» урока 78 vamos): звучат как предложение —
 *  без модальных и «понимать», где «Давай понимать» не говорят */
export const DAVAI_VERBS: Word[] = [
  'v-est', 'v-tancevat', 'v-pet', 'v-gulyat', 'v-plavat', 'v-igrat',
  'v-otdykhat', 'v-puthestvovat', 'v-chitat',
].map(getWord)

/** Места приглашения «Давай + направление» (урок 83, зеркало
 *  Vamos PLACE vamos): el/la в глоссе — al cine / a la plaza;
 *  дом — «a casa» без артикля, русская сторона — «домой» */
export const DAVAI_PLACE_NOUNS: Word[] = [
  'n-kino', 'n-park', 'n-kafe', 'n-teatro', 'n-museo', 'n-restoran',
  'n-centr', 'n-plaza', 'n-iglesia', 'n-dom',
].map(getWord)

/** Часы 1–10 (урок 80, зеркало «Almuerzo a las dos»):
 *  «в час / в два часа / в пять часов» */
const HOURS_1_10: Word[] = [
  'num-odin', 'num-dva', 'num-tri', 'num-chetyre', 'num-pyat',
  'num-shest', 'num-sem', 'num-vosem', 'num-devyat', 'num-desyat',
].map(getWord)

/** Маркеры ОТКРЫТОГО периода (урок 84, зеркало perfecto vamos):
 *  hoy, esta semana → he trabajado */
export const PERFECT_PERIOD_MARKERS: Word[] = [
  'adv-segodnya', 'adv-na-etoy-nedele',
].map(getWord)

/** Маркеры ЗАКРЫТОГО периода (урок 84) → indefinido: ayer,
 *  el otro día, la semana pasada */
export const CLOSED_PAST_MARKERS: Word[] = [
  'adv-vchera', 'adv-na-dnyah', 'adv-na-proshloy-nedele',
].map(getWord)

/** Глаголы минимальной пары маркеров (урок 84): полные без
 *  дополнения в обеих осях, причастия и indefinido корректны */
export const MARKER_PAIR_VERBS: Word[] = [
  'v-rabotat', 'v-otdykhat', 'v-chitat', 'v-gulyat', 'v-tancevat',
].map(getWord)

/** Действия «ещё не …» (урок 84, зеркало «todavía no» vamos):
 *  по-русски НЕСОВЕРШЕННЫЙ вид (до сих пор не занимался), глосс —
 *  perfecto (he comido) */
export const ESHCHE_NE_VERBS: Word[] = [
  'v-est', 'v-pit', 'v-otdykhat', 'v-rabotat', 'v-chitat', 'v-pisat', 'v-smotret',
].map(getWord)

/** Форма глагола для глосса: stored esForms (стем-изменения
 *  prefiero/almuerzo хранятся в данных слова) или спряжение
 *  по esInf */
function esWordForm(verb: Word, person: EsPerson): string {
  return verb.verb?.esForms?.[person] ?? esVerbForm(verb.verb?.esInf ?? '', person)
}

/** Русское будущее совершенного вида [я, ты, он/она, мы, вы, они]:
 *  «Сегодня вечером я куплю хлеб» (не «буду покупать»). У глаголов
 *  без естественной пары — «буду + инфинитив». Экспорт — для
 *  индексации плиток (wordForms в practice.ts) */
export const FUT_RU_PERF: Record<string, [string, string, string, string, string, string]> = {
  'v-pokupat': ['куплю', 'купишь', 'купит', 'купим', 'купите', 'купят'],
  'v-chitat': ['прочитаю', 'прочитаешь', 'прочитает', 'прочитаем', 'прочитаете', 'прочитают'],
  'v-pisat': ['напишу', 'напишешь', 'напишет', 'напишем', 'напишете', 'напишут'],
  'v-slushat': ['послушаю', 'послушаешь', 'послушает', 'послушаем', 'послушаете', 'послушают'],
  'v-smotret': ['посмотрю', 'посмотришь', 'посмотрит', 'посмотрим', 'посмотрите', 'посмотрят'],
  'v-est': ['съем', 'съешь', 'съест', 'съедим', 'съедите', 'съедят'],
  'v-pit': ['выпью', 'выпьешь', 'выпьет', 'выпьем', 'выпьете', 'выпьют'],
  'v-delat': ['сделаю', 'сделаешь', 'сделает', 'сделаем', 'сделаете', 'сделают'],
  'v-gotovit': ['приготовлю', 'приготовишь', 'приготовит', 'приготовим', 'приготовите', 'приготовят'],
  'v-ubirat': ['уберу', 'уберёшь', 'уберёт', 'уберём', 'уберёте', 'уберут'],
  'v-prinosit': ['принесу', 'принесёшь', 'принесёт', 'принесём', 'принесёте', 'принесут'],
  'v-slyshat': ['услышу', 'услышишь', 'услышит', 'услышим', 'услышите', 'услышат'],
  'v-terjat': ['потеряю', 'потеряешь', 'потеряет', 'потеряем', 'потеряете', 'потеряют'],
  'v-vyigryvat': ['выиграю', 'выиграешь', 'выиграет', 'выиграем', 'выиграете', 'выиграют'],
  // «смогу» — будущее «мочь» (сов. вид): t-fut-poder «Завтра я смогу работать»
  'v-moch': ['смогу', 'сможешь', 'сможет', 'сможем', 'сможете', 'смогут'],
}

/** Русские «быть в месте» (урок 25, estar в будущем): «Завтра я буду
 *  дома / на работе / в школе». Идиоматические формы — не «в доме»,
 *  «в работе», «на улице» через «в»; остальные места — «в + предл. п.»
 *  Единая карта локатива для t-fut-place и t-verb-place (аудит предлогов:
 *  «живу в улице», «буду в заправке/фирме/мосте» — нет). */
const PLACE_PREP_RU: Record<string, string> = {
  'n-dom': 'дома',
  'n-rabota': 'на работе',
  'n-ulitsa': 'на улице',
  'n-vokzal': 'на вокзале',
  // локативные формы «-у́» и «на» вместо «в» (аудит фраз: «в саде» нет)
  'n-jardin': 'в саду́',
  'n-esquina': 'на углу́',
  'n-bosque': 'в лесу́',
  'n-correo': 'на по́чте',
  'n-fabrica': 'на заво́де',
  'n-plaza': 'на пло́щади',
  'n-isla': 'на о́строве',
  'n-agrorynok': 'на агроры́нке',
  'n-montana': 'в гора́х',
  'n-puente': 'на мосту́',
  'n-iglesia': 'в це́ркви',
  // «на» вместо «в» (аудит предлогов: «в заправке», «в фирме», «в море» — нет)
  // мебель (урок 53, волна 6 t-np-na-meste): «книга на столе»
  'n-stol': 'на столе́',
  'n-stul': 'на сту́ле',
  'n-krovat': 'на крова́ти',
  'n-suelo': 'на полу́',
  'n-gasolinera': 'на заправке',
  'n-empresa': 'на фирме',
  'n-mar': 'на море',
  'n-rio': 'на реке',
  'n-lago': 'на озере',
  'n-kuhnya': 'на кухне',
}

/** Направление к месту («иду …»): идиоматическое «на» вместо «в» —
 *  на работу/на улицу/на вокзал/на завод/на почту/на мост/на остров/
 *  на площадь/на угол/на агрорынок/на заправку/на фирму/на море/
 *  на реку/на озеро. Отсутствующие — регулярное «в» (в магазин, в парк).
 *  (аудит предлогов: «на парк», «в вокзал», «в остров» — нет) */
const PLACE_ACC_NA: ReadonlySet<string> = new Set([
  'n-rabota', 'n-ulitsa', 'n-vokzal', 'n-fabrica', 'n-correo', 'n-puente',
  'n-gasolinera', 'n-isla', 'n-plaza', 'n-esquina', 'n-agrorynok',
  'n-mar', 'n-rio', 'n-lago', 'n-empresa', 'n-kuhnya',
])

/** Полные формы направления с особой формой слова: «в горы» (мн.ч.) —
 *  обычного «в + вин. ед.ч.» недостаточно; «домой» — идиома
 *  направления без предлога (Давай домой! / Я иду домой) */
const PLACE_ACC_FORM: Record<string, string> = {
  'n-montana': 'в горы',
  'n-dom': 'домой',
}

/** Фрагмент направления для фразы «Я иду …»: особая форма или «в/на + вин.» */
function placeAccRu(noun: Word, groupRu: string): string {
  if (PLACE_ACC_FORM[noun.id]) return PLACE_ACC_FORM[noun.id]!
  return `${PLACE_ACC_NA.has(noun.id) ? 'на' : 'в'} ${groupRu}`
}

/** Лицо → индекс массива форм [я, ты, он/она, мы, вы, они] */
const PERSON_INDEX: Record<EsPerson, number> = {
  '1s': 0, '2s': 1, '3s': 2, '1p': 3, '2p': 4, '3p': 5,
}

/** Русское будущее по лицу: совершенный вид (FUT_RU_PERF) или «буду + инф» */
function futRuOf(verb: Word, pron: Word): string {
  const perf = FUT_RU_PERF[verb.id]
  if (perf) return perf[PERSON_INDEX[pron.pronoun?.person ?? '1s']]!
  return `${budu(pron)} ${verb.ru}`
}

// ============================================================
// A2: ТЕЛО (урок 19) и ТРАНСПОРТ (урок 20)
// ============================================================

/** Части тела: ТОЛЬКО в шаблоне «У меня болит…» (класс body) */
export const BODY_PARTS: Word[] = ALL_WORDS.filter((w) => w.nounClass === 'body')

/** Транспорт: ТОЛЬКО в шаблоне «Я еду на …» (класс transport) */
export const TRANSPORT_NOUNS: Word[] = ALL_WORDS.filter((w) => w.nounClass === 'transport')

/** Русские формы «плыть» для корабля: «плыву на корабле» — «еду на
 *  корабле» звучит менее естественно (предпочтение пользователя).
 *  В испанском остаётся ir: «Voy en barco» — норма */
const RU_SWIM_FORMS: Record<string, string> = {
  'p-ya': 'плыву', 'p-ty': 'плывёшь', 'p-on': 'плывёт',
  'p-ona': 'плывёт', 'p-my': 'плывём', 'p-vy': 'плывёте',
}

/** Существительные «у меня было…»: время, деньги, книга, телефон,
 *  работа, задание — «была проблема» звучит, «была аптека» — нет */
const HAVE_PAST_NOUN_IDS = new Set([
  'n-vremya', 'n-dengi', 'n-kniga', 'n-telefon', 'n-rabota', 'n-zadanie', 'n-bilet', 'n-lekarstvo',
])

// ============================================================
// A2: СРАВНЕНИЯ (урок 18) и ЦЕНЫ В ПРОШЕДШЕМ (урок 22)
// ============================================================

/** Прилагательные с русской сравнительной степенью: «дороже», «новее»… */
export const COMP_ADJECTIVES: Word[] = ALL_WORDS.filter((w) => w.pos === 'adjective' && !!w.ruComp)

/** Товары для сравнений и цен: еда/напитки/вещи (осмысленные пары) */
const COMP_NOUNS = ALL_NOUNS.filter(
  (n) => n.nounClass === 'food' || n.nounClass === 'drink' ||
    (n.nounClass === 'thing' && n.id !== 'n-menu' && n.id !== 'n-schet'),
)

/** Товары «¿Cuánto costó…?» в прошлом: вещи + билет + одежда */
const COST_PAST_NOUNS: Word[] = ALL_NOUNS.filter(
  (n) => n.nounClass === 'thing' || n.nounClass === 'food' || n.nounClass === 'drink',
).filter((n) => n.id !== 'n-menu' && n.id !== 'n-schet')

/** Форма испанского прошедшего (indefinido) по инфинитиву и лицу:
 *  регулярные — по окончанию, неправильные — таблица. Код переехал в
 *  лёгкий модуль ./es-past.ts — его же читает глосс оси pasado
 *  дрилла «Conjugaciones» (shared/conj.ts) */

// ============================================================
// A2 ВОЛНА 2: IMPERFECTO (урок 24), FUTURO SIMPLE (урок 50→25),
// ВОЗВРАТНЫЕ (урок 23) — испанская морфология для глоссов
// ============================================================

/** Imperfecto: неправильных почти нет (ser, ir) */
const ES_IMP_IRREGULAR: Record<string, Record<EsPerson, string>> = {
  ser: { '1s': 'era', '2s': 'eras', '3s': 'era', '1p': 'éramos', '2p': 'eran', '3p': 'eran' },
  ir: { '1s': 'iba', '2s': 'ibas', '3s': 'iba', '1p': 'íbamos', '2p': 'iban', '3p': 'iban' },
  // ver — неправильный в imperfecto: veía (не «vía» — это «дорога»)
  // (аудит фраз; зеркало фикса vamos)
  ver: { '1s': 'veía', '2s': 'veías', '3s': 'veía', '1p': 'veíamos', '2p': 'veían', '3p': 'veían' },
}

const ES_IMP_ENDINGS: Record<string, Record<string, string>> = {
  ar: { '1s': 'aba', '2s': 'abas', '3s': 'aba', '1p': 'ábamos', '2p': 'aban', '3p': 'aban' },
  er: { '1s': 'ía', '2s': 'ías', '3s': 'ía', '1p': 'íamos', '2p': 'ían', '3p': 'ían' },
  ir: { '1s': 'ía', '2s': 'ías', '3s': 'ía', '1p': 'íamos', '2p': 'ían', '3p': 'ían' },
}

/** Форма испанского imperfecto (привычное прошлое) по инфинитиву и лицу.
 *  Возвратные — с частицей: «me levantaba» */
export function esImpForm(inf: string, person: EsPerson): string {
  const single = inf.includes(' / ') ? inf.split(' / ').pop()!.trim() : inf
  const base = single.endsWith('se') ? single.slice(0, -2) : single
  const irr = ES_IMP_IRREGULAR[base]?.[person]
  const stem = base.slice(0, -2)
  // «oír» кончается на «ír» — ключ окончаний без ударения (oí → oía)
  const end = base.slice(-2).normalize('NFD').replace(/\u0301/g, '').normalize('NFC')
  const p = person === '2p' ? '3p' : person
  const form = irr ?? stem + (ES_IMP_ENDINGS[end]?.[p] ?? '')
  if (!single.endsWith('se')) return form
  const part: Record<string, string> = { '1s': 'me', '2s': 'te', '3s': 'se', '1p': 'nos', '2p': 'se', '3p': 'se' }
  return `${part[p]!} ${form}`
}

/** Futuro simple: неправильные основы хранят ПОЛНЫЕ формы */
const ES_FUT_IRREGULAR: Record<string, Record<EsPerson, string>> = {
  ser: { '1s': 'seré', '2s': 'serás', '3s': 'será', '1p': 'seremos', '2p': 'serán', '3p': 'serán' },
  ir: { '1s': 'iré', '2s': 'irás', '3s': 'irá', '1p': 'iremos', '2p': 'irán', '3p': 'irán' },
  estar: { '1s': 'estaré', '2s': 'estarás', '3s': 'estará', '1p': 'estaremos', '2p': 'estarán', '3p': 'estarán' },
  tener: { '1s': 'tendré', '2s': 'tendrás', '3s': 'tendrá', '1p': 'tendremos', '2p': 'tendrán', '3p': 'tendrán' },
  hacer: { '1s': 'haré', '2s': 'harás', '3s': 'hará', '1p': 'haremos', '2p': 'harán', '3p': 'harán' },
  poder: { '1s': 'podré', '2s': 'podrás', '3s': 'podrá', '1p': 'podremos', '2p': 'podrán', '3p': 'podrán' },
  querer: { '1s': 'querré', '2s': 'querrás', '3s': 'querrá', '1p': 'querremos', '2p': 'querrán', '3p': 'querrán' },
  saber: { '1s': 'sabré', '2s': 'sabrás', '3s': 'sabrá', '1p': 'sabremos', '2p': 'sabrán', '3p': 'sabrán' },
  decir: { '1s': 'diré', '2s': 'dirás', '3s': 'dirá', '1p': 'diremos', '2p': 'dirán', '3p': 'dirán' },
  venir: { '1s': 'vendré', '2s': 'vendrás', '3s': 'vendrá', '1p': 'vendremos', '2p': 'vendrán', '3p': 'vendrán' },
  poner: { '1s': 'pondré', '2s': 'pondrás', '3s': 'pondrá', '1p': 'pondremos', '2p': 'pondrán', '3p': 'pondrán' },
  salir: { '1s': 'saldré', '2s': 'saldrás', '3s': 'saldrá', '1p': 'saldremos', '2p': 'saldrán', '3p': 'saldrán' },
  // современная норма без ударения на «i» (oiré, oirás…)
  oír: { '1s': 'oiré', '2s': 'oirás', '3s': 'oirá', '1p': 'oiremos', '2p': 'oirán', '3p': 'oirán' },
}

/** Форма испанского futuro simple: инфинитив целиком + é/ás/á/emos/án.
 *  Возвратные — с частицей: «me levantaré» */
export function esFutForm(inf: string, person: EsPerson): string {
  const single = inf.includes(' / ') ? inf.split(' / ').pop()!.trim() : inf
  const base = single.endsWith('se') ? single.slice(0, -2) : single
  const irr = ES_FUT_IRREGULAR[base]?.[person]
  const p = person === '2p' ? '3p' : person
  const form = irr ?? base + ({ '1s': 'é', '2s': 'ás', '3s': 'á', '1p': 'emos', '2p': 'án', '3p': 'án' }[p]!)
  if (!single.endsWith('se')) return form
  const part: Record<string, string> = { '1s': 'me', '2s': 'te', '3s': 'se', '1p': 'nos', '2p': 'se', '3p': 'se' }
  return `${part[p]!} ${form}`
}

// ============================================================
// ВОЛНА 9 (уроки 80–84): PERFECTO, CONDICIONAL и запрет —
// испанская морфология глоссов зеркал уроков 76–80 vamos
// ============================================================

/** Perfecto: haber (he/has/ha/hemos/han) + participio. «вы»
 *  (ustedes) → han, как у ellos */
const ES_PERF_HABER: Record<string, string> = {
  '1s': 'he', '2s': 'has', '3s': 'ha', '1p': 'hemos', '2p': 'han', '3p': 'han',
}

/** Нерегулярные причастия: he leído (ударение), he escrito, he hecho,
 *  he visto, he vuelto — зеркало PARTICIPLE_IRREGULAR vamos */
const ES_PERF_IRREGULAR: Record<string, string> = {
  leer: 'leído', escribir: 'escrito', hacer: 'hecho', ver: 'visto',
  decir: 'dicho', volver: 'vuelto', poner: 'puesto', abrir: 'abierto',
}

/** Форма испанского perfecto (урок 84, зеркало perfecto vamos:
 *  отрезок НЕ закрыт — hoy, esta semana → he trabajado). Возвратные —
 *  «me he levantado». Ударение в причастии только после гласной
 *  основы: leer → leído, но comer → comido (не «comído») */
export function esPerfForm(inf: string, person: EsPerson): string {
  const single = inf.includes(' / ') ? inf.split(' / ').pop()!.trim() : inf
  const base = single.endsWith('se') ? single.slice(0, -2) : single
  const stem = base.slice(0, -2)
  const end = base.slice(-2)
  const part = ES_PERF_IRREGULAR[base] ?? (end === 'ar'
    ? `${stem}ado`
    : /[aeiouáéíóú]$/.test(stem) ? `${stem}ído` : `${stem}ido`)
  const haber = ES_PERF_HABER[person] ?? 'ha'
  if (!single.endsWith('se')) return `${haber} ${part}`
  const refl: Record<string, string> = { '1s': 'me', '2s': 'te', '3s': 'se', '1p': 'nos', '2p': 'se', '3p': 'se' }
  return `${refl[person]!} ${haber} ${part}`
}

/** Condicional: неправильные основы совпадают с futuro (podría,
 *  haría) — хранят ПОЛНЫЕ формы (зеркало урока 77 vamos) */
const ES_COND_IRREGULAR: Record<string, Record<EsPerson, string>> = {
  poder: { '1s': 'podría', '2s': 'podrías', '3s': 'podría', '1p': 'podríamos', '2p': 'podrían', '3p': 'podrían' },
  tener: { '1s': 'tendría', '2s': 'tendrías', '3s': 'tendría', '1p': 'tendríamos', '2p': 'tendrían', '3p': 'tendrían' },
  hacer: { '1s': 'haría', '2s': 'harías', '3s': 'haría', '1p': 'haríamos', '2p': 'harían', '3p': 'harían' },
  querer: { '1s': 'querría', '2s': 'querrías', '3s': 'querría', '1p': 'querríamos', '2p': 'querrían', '3p': 'querrían' },
  saber: { '1s': 'sabría', '2s': 'sabrías', '3s': 'sabría', '1p': 'sabríamos', '2p': 'sabrían', '3p': 'sabrían' },
  decir: { '1s': 'diría', '2s': 'dirías', '3s': 'diría', '1p': 'diríamos', '2p': 'dirían', '3p': 'dirían' },
  venir: { '1s': 'vendría', '2s': 'vendrías', '3s': 'vendría', '1p': 'vendríamos', '2p': 'vendrían', '3p': 'vendrían' },
  poner: { '1s': 'pondría', '2s': 'pondrías', '3s': 'pondría', '1p': 'pondríamos', '2p': 'pondrían', '3p': 'pondrían' },
  salir: { '1s': 'saldría', '2s': 'saldrías', '3s': 'saldría', '1p': 'saldríamos', '2p': 'saldrían', '3p': 'saldrían' },
}

/** Форма испанского condicional (урок 81, зеркало condicional vamos:
 *  «мягкая» модальность «бы» — podría, me gustaría, debería):
 *  инфинитив целиком + ía/ías/ía/íamos/ían. Возвратные — «me quedaría» */
export function esCondForm(inf: string, person: EsPerson): string {
  const single = inf.includes(' / ') ? inf.split(' / ').pop()!.trim() : inf
  const base = single.endsWith('se') ? single.slice(0, -2) : single
  const irr = ES_COND_IRREGULAR[base]?.[person]
  const p = person === '2p' ? '3p' : person
  const end = { '1s': 'ía', '2s': 'ías', '3s': 'ía', '1p': 'íamos', '2p': 'ían', '3p': 'ían' }[p]!
  const form = irr ?? base + end
  if (!single.endsWith('se')) return form
  const part: Record<string, string> = { '1s': 'me', '2s': 'te', '3s': 'se', '1p': 'nos', '2p': 'se', '3p': 'se' }
  return `${part[p]!} ${form}`
}

/** Отрицательный императив «ты»: no + subjuntivo 2s — «наоборот»:
 *  -ar → -es (no hables), -er/-ir → -as (no comas). Нерегулярные —
 *  как present 1s + as (no digas, no vengas, no hagas) */
const ES_IMP_NEG_T: Record<string, string> = {
  decir: 'digas', hacer: 'hagas', venir: 'vengas', tener: 'tengas',
  poner: 'pongas', salir: 'salgas', oír: 'oigas', ser: 'seas',
  ir: 'vayas', saber: 'sepas', dar: 'des', estar: 'estés',
}

/** Форма испанского запрета «ты» (урок 82, зеркало impNeg vamos:
 *  no hables / no comas — «форма наоборот») */
export function esImpNegForm(inf: string): string {
  const single = inf.includes(' / ') ? inf.split(' / ').pop()!.trim() : inf
  const irr = ES_IMP_NEG_T[single]
  if (irr) return irr
  const stem = single.slice(0, -2)
  return stem + (single.slice(-2) === 'ar' ? 'es' : 'as')
}

/** Возвратные: частица по лицу + форма основы. Таблица для стем-изменений
 *  (despertarse → me despierto, acostarse → me acuesto), остальные —
 *  регулярные по -ar основе */
const ES_REFL_IRREGULAR: Record<string, Record<EsPerson, string>> = {
  despertarse: { '1s': 'me despierto', '2s': 'te despiertas', '3s': 'se despierta', '1p': 'nos despertamos', '2p': 'se despiertan', '3p': 'se despiertan' },
  acostarse: { '1s': 'me acuesto', '2s': 'te acuestas', '3s': 'se acuesta', '1p': 'nos acostamos', '2p': 'se acuestan', '3p': 'se acuestan' },
}

/** Форма испанского возвратного глагола по инфинитиву и лицу:
 *  levantarse + yo → «me levanto» */
export function esReflForm(inf: string, person: EsPerson): string {
  const single = inf.includes(' / ') ? inf.split(' / ').pop()!.trim() : inf
  if (!single.endsWith('se')) return esVerbForm(single, person)
  const irr = ES_REFL_IRREGULAR[single]?.[person]
  if (irr) return irr
  const p = person === '2p' ? '3p' : person
  const part: Record<string, string> = { '1s': 'me', '2s': 'te', '3s': 'se', '1p': 'nos', '2p': 'se', '3p': 'se' }
  // основа без -se: levantarse → levantar (иначе «levantarseo»)
  return `${part[p]!} ${esVerbForm(single.slice(0, -2), person)}`
}

/** Русское будущее «буду» по лицу подлежащего */
function budu(pron: Word): string {
  const person = pron.pronoun?.person ?? '1s'
  const table: Record<EsPerson, string> = {
    '1s': 'буду', '2s': 'будешь', '3s': 'будет', '1p': 'будем', '2p': 'будете', '3p': 'будут',
  }
  return table[person]!
}

/** Числа 1–10 и 2–10 (числительные урока 6) */
const NUMS_1_10: Word[] = ['num-odin', 'num-dva', 'num-tri', 'num-chetyre', 'num-pyat', 'num-shest', 'num-sem', 'num-vosem', 'num-devyat', 'num-desyat'].map(getWord)
const NUMS_2_10 = NUMS_1_10.slice(1)

/** Дни недели (урок 76) и месяцы (77) — календарные оси */
const DAYS_ALL: Word[] = ['n-ponedelnik', 'n-vtornik', 'n-sreda', 'n-chetverg', 'n-pyatnitsa', 'n-subbota', 'n-voskresenye'].map(getWord)
const MONTHS_ALL: Word[] = ['n-yanvar', 'n-fevral', 'n-mart', 'n-aprel', 'n-may', 'n-iyun', 'n-iyul', 'n-avgust', 'n-sentyabr', 'n-oktyabr', 'n-noyabr', 'n-dekabr'].map(getWord)

/** Календарные и мерные слова ТОЛЬКО в своих шаблонах:
 *  «Это мой понедельник», «Градус новый», «Сколько стоит март» — нет */
const CALENDAR_IDS: ReadonlySet<string> = new Set([
  ...DAYS_ALL.map((w) => w.id), ...MONTHS_ALL.map((w) => w.id), 'n-gradus',
  'n-vremya', 'n-den', 'n-noch', 'n-utro', 'n-vecher', 'n-chas', 'n-minuta',
])

/** Профессии для «Мой папа — врач»: тот же род, что у подлежащего */
const PROFS_DAVAI: Word[] = ['n-vrach', 'n-uchitel', 'n-uchitelnitsa', 'n-student', 'n-studentka',
  'n-ingeniero', 'n-cocinero', 'n-abogado', 'n-programmist', 'n-elektrik', 'n-voditel', 'n-mehanik'].map(getWord)

/** Глаголы для «Надо/должен работать» — дело есть у всех */
const MUST_INF_VERBS: Word[] = ['v-rabotat', 'v-chitat', 'v-govorit', 'v-idti', 'v-gotovit', 'v-otdykhat', 'v-zvonit', 'v-platit'].map(getWord)
const DAY_ACTION_VERBS: Word[] = ['v-rabotat', 'v-gulyat', 'v-chitat', 'v-gotovit', 'v-otdykhat', 'v-zvonit'].map(getWord)

/** «Я собираюсь…» — словарного глагола нет, формы литеральные */
const SOBIRAYUS_FORMS: Record<string, string> = {
  '1s': 'собираюсь', '2s': 'собираешься', '3s': 'собирается',
  '1p': 'собираемся', '2p': 'собираетесь', '3p': 'собираются',
}

/** Испанские косвенные местоимения для gustar (урок 13) */
const ES_DAT_PRON: Record<string, string> = {
  yo: 'me', 'tú': 'te', 'él': 'le', 'ella': 'le', nosotros: 'nos', ustedes: 'les',
}

/** Испанские дни во мн.ч.: на -es не меняются (los martes), меняются
 *  только sábado → sábados и domingo → domingos */
const ES_DAY_PLURAL: Record<string, string> = {
  lunes: 'lunes', martes: 'martes', 'miércoles': 'miércoles', jueves: 'jueves',
  viernes: 'viernes', 'sábado': 'sábados', domingo: 'domingos',
}

/** Фразы-формулы (для шаблонов «формула = фраза») */
const GREETINGS = wordsByPos('phrase').filter((p) => !['ph-dayte', 'ph-skolko-stoit', 'ph-schet-please', 'ph-u-vas-est', 'ph-ya-ne-ponimayu', 'ph-govorite-medlennee', 'ph-polozhite', 'ph-vkliuchite', 'ph-vykliuchite', 'ph-vy-ne-mogli-by', 'ph-mne-by'].includes(p.id))
const SERVICE_PHRASES = ['ph-ya-ne-ponimayu', 'ph-govorite-medlennee', 'ph-skolko-stoit', 'ph-schet-please', 'ph-u-vas-est', 'ph-vy-ne-mogli-by', 'ph-mne-by'].map(getWord)

// Императив (урок 14+, зеркало t-imp-* в VAMOS): формы impT/impNegT/esImp —
// в данных глаголов (verbs.ts). Гейт ph-dayte — императив осмыслен
// вместе с «Дайте, пожалуйста»
export const IMP_BARE_VERBS: Word[] = ['v-smotret', 'v-slushat', 'v-chitat', 'v-govorit'].map(getWord)
export const IMP_PLACE_VERBS: Word[] = ['v-smotret', 'v-idti'].map(getWord)
/** Испанский запрет «tú» (сослагательное): mira → no mires */
const ES_IMP_NEG: Record<string, string> = {
  'v-smotret': 'mires',
  'v-idti': 'vengas',
}

// Вежливый императив «вы» (зеркало usted-шаблонов VAMOS, урок 33):
// формы impVy/impNegVy/esImpVy — в данных глаголов (verbs.ts)
export const IMP_VY_BARE_VERBS: Word[] = ['v-smotret', 'v-slushat', 'v-chitat', 'v-govorit'].map(getWord)
export const IMP_VY_PLACE_VERBS: Word[] = ['v-smotret', 'v-idti'].map(getWord)
/** Испанский запрет «usted» (сослагательное): mira → no mire */
const ES_IMP_NEG_VY: Record<string, string> = {
  'v-smotret': 'mire',
  'v-idti': 'venga',
}
/** Вежливые бытовые просьбы формулами: положите/включите/выключите */
const HOUSEHOLD_VY: Word[] = ['ph-polozhite', 'ph-vkliuchite', 'ph-vykliuchite'].map(getWord)

// Прямое дополнение — местоимение (зеркало t-pron-do): его/её/их —
// формы .acc местоимений; испанский перевод — cliticos lo/la/los
export const OBJ_PRONOUNS: Word[] = ['p-on', 'p-ona', 'p-oni'].map(getWord)
export const OBJ_VERBS: Word[] = ['v-liubit', 'v-slushat'].map(getWord)
const OBJ_ES_CLITIC: Record<string, string> = {
  'p-on': 'lo',
  'p-ona': 'la',
  'p-oni': 'los',
}
/** Conocer по лицам для «Я никого не знаю» (saber не идёт к людям) */
const ES_CONOCER: Record<string, string> = {
  '1s': 'conozco', '2s': 'conoces', '3s': 'conoce',
  '1p': 'conocemos', '2p': 'conocen', '3p': 'conocen',
}

// ============================================================
// Хелперы юнитов
// ============================================================

function free(role: string, words: Word[] | ((chosen: Fill) => Word[])): Unit {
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
    detFilterReadsNoun: opts.detFilterReadsNoun,
    notSameNounAs: opts.notSameNounAs,
  }
}
const POSS = 'poss-dem' as const

// ============================================================
// Шаблоны
// ============================================================

/** Точки в конце повествовательных предложений нет (зеркало vamos):
 *  «Сегодня холодно», «Дайте, пожалуйста, рис». Вопрос «?» и «!» остаются */
function trimFinalDot(s: string): string {
  return s.replace(/\.+$/, '').trimEnd()
}

function tpl(
  id: string,
  lesson: number,
  group: string,
  requires: string[],
  variants: PhraseKind[],
  units: Unit[],
  render: (fill: Fill, kind: PhraseKind) => string,
  es: (fill: Fill, kind: PhraseKind) => string,
  alt?: (fill: Fill, kind: PhraseKind) => string[],
): Template {
  return {
    id,
    lesson,
    group,
    requires,
    variants,
    units,
    render: (fill, kind) => trimFinalDot(render(fill, kind)),
    es: (fill, kind) => trimFinalDot(es(fill, kind)),
    ...(alt ? { alt: (fill: Fill, kind: PhraseKind) => alt(fill, kind).map(trimFinalDot) } : {}),
  }
}

// ============================================================
// ВОЛНА B1 (уроки 85–120): пулы слов для новых шаблонов.
// Определены ДО массива TEMPLATES — оси юнитов вычисляются
// при построении массива; рендеры (ES_REFLEXIVE и т.п.) —
// ленивы, могут быть ниже.
// ============================================================

/** Совершенные глаголы с дополнением (уроки 89–90, 118): «уже
 *  сделал», «завтра куплю» — forms хранит будущее */
export const PERF_B1_VERBS: Word[] = [
  'v-sdelat', 'v-prochitat', 'v-napisat', 'v-kupit', 'v-poluchit', 'v-povtorit', 'v-obyasnit',
].map(getWord)

/** Родительный ед.ч. при «много» — несчётные: много времени/работы;
 *  остальные — родительный мн.ч. (много книг) */
export const MNOGO_GEN_SG: ReadonlySet<string> = new Set(['n-vremya', 'n-rabota'])

/** «Много + родительный»: ручной список естественных сочетаний
 *  (много книг/людей/друзей/дней/времени; «много работ» не запрещено —
 *  несчётная через MNOGO_GEN_SG) */
export const MNOGO_NOUNS: Word[] = [
  'n-kniga', 'n-pregunta', 'n-drug', 'n-podruga', 'n-chelovek', 'n-dengi',
  'n-mashina', 'n-dom', 'n-chas', 'n-minuta', 'n-den', 'n-rabota', 'n-vremya',
].map(getWord)

/** Профессии для «стать кем»: одушевлённые-носители профессий
 *  (без родни: «стать мамой» не говорим) */
export const B1_PROFESSIONS: Word[] = [
  'n-vrach', 'n-uchitel', 'n-uchitelnitsa', 'n-student', 'n-studentka',
  'n-cocinero', 'n-camarero', 'n-policia', 'n-ingeniero', 'n-enfermera',
  'n-vendedor', 'n-taxista', 'n-conductor', 'n-abogado', 'n-programmist',
  'n-voditel', 'n-elektrik', 'n-perevodchik', 'n-mehanik', 'n-buhgalter',
].map(getWord)

/** Полные глаголы без дополнения для «потому что» (94) */
export const B1_BARE_VERBS: Word[] = [
  'v-rabotat', 'v-gulyat', 'v-chitat', 'v-otdykhat', 'v-tancevat',
].map(getWord)

/** Глаголы места для «где живёт / говорят, что» (114–115) */
export const B1_PLACE_VERBS: Word[] = [
  'v-zhit', 'v-rabotat', 'v-gulyat',
].map(getWord)

/** Совершенные глаголы движения для «когда придёт» (114b) */
export const B1_SAY_VERBS: Word[] = [
  'v-pridti', 'v-priehat', 'v-vernutsya', 'v-pozvonit',
].map(getWord)

/** Испанские возвратные местоимения по лицу (irse: me fui) */
const ES_REFLEXIVE: Record<EsPerson, string> = {
  '1s': 'me', '2s': 'te', '3s': 'se', '1p': 'nos', '2p': 'se', '3p': 'se',
}

/** estar по лицу (состояния «кажется, что занят») */
const ES_ESTAR: Record<EsPerson, string> = {
  '1s': 'estoy', '2s': 'estás', '3s': 'está', '1p': 'estamos', '2p': 'están', '3p': 'están',
}

/** ВОЛНА B2 (уроки 121–160): пулы слов для новых шаблонов.
 *  Определены до TEMPLATES — оси юнитов вычисляются при построении
 *  массива; испанские формы-константы (habría sabido, vendría) —
 *  таблицы ниже. */

/** Глаголы «если бы знал» — несовершенные, прошедшее по лицу (121) */
export const B2_SI_VERBS: Word[] = ['v-znat', 'v-moch', 'v-otdochnut', 'v-prochitat'].map(getWord)

/** Глаголы второй части «я бы позвонил» (121) */
export const B2_COND_VERBS: Word[] = ['v-pozvonit', 'v-priehat', 'v-skazat', 'v-pomoch', 'v-kupit'].map(getWord)

/** Догадки: наверное / должно быть / видимо (123) */
export const SUPPOSE_MARKERS: Word[] = ['adv-naverno', 'adv-dolzhno-byt', 'adv-vidimo'].map(getWord)

/** Догадка о прошлом: движение прочь/прибытие (123) — испанская
 *  форма «уже se habrá ido» — таблица ES_HABRA */
export const B2_SUPPOSE_VERBS: Word[] = ['v-uyti', 'v-vyiti', 'v-priehat', 'v-reshit'].map(getWord)

/** «не только… но и»: несовершенные без дополнения (125) */
export const B2_NOTONLY_VERBS: Word[] = [
  'v-chitat', 'v-rabotat', 'v-gulyat', 'v-govorit', 'v-tancevat', 'v-gotovit', 'v-smotret',
].map(getWord)

/** «несмотря на»: происшествия-препятствия (126) */
export const B2_DESPITE_NOUNS: Word[] = ['n-dozhd', 'n-sneg', 'n-avariya', 'n-probka'].map(getWord)

/** «несмотря на»: выход/прибытие вопреки (126) */
export const B2_DESPITE_VERBS: Word[] = ['v-vyiti', 'v-priehat', 'v-poehat'].map(getWord)

/** Сроки «к пятнице» — дни недели (130) */
export const B2_DEADLINE_DAYS: Word[] = DAYS_ALL

/** Сроки: будущие совершенные с дополнением (130) */
export const B2_DEADLINE_VERBS: Word[] = ['v-zakonchit', 'v-napisat', 'v-sdelat'].map(getWord)

/** Сроки: документы-дополнения (130) */
export const B2_DEADLINE_NOUNS: Word[] = ['n-rabota', 'n-anketa', 'n-zayavlenie', 'n-diplom'].map(getWord)

/** «это зависит от…» (127) */
export const B2_ZAVISIT_NOUNS: Word[] = ['n-pogoda', 'n-vremya', 'n-rabota', 'n-cena-rus'].map(getWord)

/** Манера обращения (129) */
export const B2_MANNER_ADVS: Word[] = ['adv-khorosho', 'adv-plokho'].map(getWord)

/** «обращаться с…»: люди во мн.ч. (129) */
export const B2_OBRASCH_NOUNS: Word[] = ['n-klient', 'n-rebenok', 'n-podruga'].map(getWord)

/** Испанское прошедшее сослагательного для «Si + hubiera…» (121) */
const ES_SI_HUBIERA: Record<string, string> = {
  'v-znat': 'Si lo hubiera sabido',
  'v-moch': 'Si hubiera podido',
  'v-otdochnut': 'Si hubiera descansado',
  'v-prochitat': 'Si lo hubiera leído',
}

/** Испанское condicional compuesto «habría llamado» (121) */
const ES_HABRIA: Record<string, string> = {
  'v-pozvonit': 'habría llamado',
  'v-priehat': 'habría venido',
  'v-skazat': 'habría dicho',
  'v-pomoch': 'habría ayudado',
  'v-kupit': 'habría comprado',
}

/** Испанское «ya habrá + participio» — догадка о прошлом (123) */
const ES_HABRA: Record<string, string> = {
  'v-uyti': 'se habrá ido',
  'v-vyiti': 'habrá salido',
  'v-priehat': 'habrá llegado',
  'v-reshit': 'habrá resuelto el problema',
}

/** Испанское condicional simple для косвенного вопроса «приеду ли я» (154) */
const ES_COND_LI: Record<string, string> = {
  'v-pridti': 'vendría',
  'v-priehat': 'vendría',
  'v-vernutsya': 'volvería',
  'v-pozvonit': 'llamaría',
}

/** Догадки: испанский вариант без альтернативных пар «/» (123) */
const ES_SUPPOSE: Record<string, string> = {
  'adv-naverno': 'seguramente',
  'adv-dolzhno-byt': 'debe de ser',
  'adv-vidimo': 'por lo visto',
}

/** Пожелание «хоть бы… кончился» — испанский целиком (156) */
const ES_OJALA: Record<string, string> = {
  'n-dozhd': '¡Ojalá pare la lluvia!',
  'n-sneg': '¡Ojalá pare la nieve!',
}

/** Испанские мн.ч. с артиклем «a los clientes»: el → los, la → las */
function esPluralEs(noun: Word): string {
  const es = esPrimary(noun)
  if (es.startsWith('el ')) return 'los ' + esPlural(es.slice(3))
  if (es.startsWith('la ')) return 'las ' + esPlural(es.slice(3))
  return esPlural(es)
}

/** Испанский род подлежащего-местоимения (она → f) */
function esGenderOfPron(pron: Word): 'm' | 'f' {
  return (pron.pronoun?.impliedGender ?? 'm') === 'f' ? 'f' : 'm'
}

export const TEMPLATES: Template[] = [
  // 1. Приветствия: формула = фраза
  tpl('t-greet', 1, 'saludos', [], ['aff'],
    [free('x', GREETINGS)],
    (fill) => (fill['x'] as Word).ruAccent || (fill['x'] as Word).ru,
    // составной глосс идиомы («Meter la pata / quedar mal») в тексте
    // фразы берём ПЕРВЫМ вариантом — « / » живёт в карточке слова
    (fill) => esClean(capitalize((fill['x'] as Word).es.split('/')[0].trim())),
  ),

  // 2. Спасательные фразы
  tpl('t-service', 11, 'saludos', [], ['aff'],
    [free('x', SERVICE_PHRASES)],
    (fill) => capitalize((fill['x'] as Word).ru),
    (fill) => esClean(capitalize((fill['x'] as Word).es.split('/')[0].trim())),
  ),

  // 3. Кто это? / Что это?
  tpl('t-who-q', 2, 'preguntas', [], ['qw'],
    [free('x', ['qw-kto', 'qw-chto'].map(getWord))],
    (fill) => capitalize(`${(fill['x'] as Word).ru} это?`),
    (fill) => ((fill['x'] as Word).id === 'qw-kto' ? '¿Quién es?' : '¿Qué es?'),
  ),

  // 3a. Я здесь / Он там — местоимения и наречия места урока 2 (зеркало
  // P4 vamos «сборка с первых уроков»): русская фраза без глагола,
  // испанский перевод — estar (Estoy aquí)
  tpl('t-pron-place', 2, 'presentación', [], ['aff', 'yesno'],
    [free('pron', SUBJECT_PRONOUNS), free('place', ['adv-zdes', 'adv-tam'].map(getWord))],
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const place = fill['place'] as Word
      const core = `${pron.ru} ${place.ru}`
      return kind === 'yesno' ? `${capitalize(core)}?` : capitalize(core)
    },
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const place = fill['place'] as Word
      const estar = esVerbForm('estar', esPersonOf(pron))
      const core = esSubject(pron, `${estar} ${place.es}`)
      return kind === 'yesno' ? `¿${core}?` : core
    },
  ),

  // 4. Это + именная группа: Это мой брат, Это книга
  tpl('t-this-is', 3, 'presentación', [], ['aff', 'neg', 'yesno'],
    [np('np', ALL_NOUNS.filter((n) => !['n-dozhd', 'n-sneg', 'n-veter', 'n-nebo', 'n-solntse', 'n-pogoda'].includes(n.id) && !CALENDAR_IDS.has(n.id)), { dets: POSS, case: 'nom', detFilter: (d) => d.id !== 'det-etot' })],
    (fill, kind) => {
      const core = `Это ${ruNp(fill, 'np')}`
      // «Это» = 3 символа (раньше slice(0, 2) отрезал «о»: «Эт не …»);
      // без детерминатора slice(3) начинается с пробела — убираем двойной
      if (kind === 'neg') return `${core.slice(0, 3)} не ${core.slice(3).trimStart()}.` // «Это не …»
      return kind === 'yesno' ? `${core}?` : `${core}.`
    },
    (fill, kind) => {
      const noun = fill['np#noun'] as Word
      const number = esNumberOf(fill, 'np')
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

  // 6. Он мой брат (семья с притяжательными).
  // detFilter possDetOk: «Я мой сын», «Ты твой сын» («Eres tu hijo») —
  // не генерируем: возвратное притяжательное при таком подлежащем — бессмыслица
  tpl('t-pron-poss', 3, 'presentación', [], ['aff', 'neg', 'yesno'],
    [free('pron', ['p-ya', 'p-ty', 'p-on', 'p-ona'].map(getWord)), np('np', NOUNS_BY_CLASS('family'), { number: 'sg', dets: 'poss', case: 'nom', detFilter: (d, chosen) => possDetOk(chosen['pron'] as Word | undefined, d), nounFilter: (n, chosen) => possFamilyOk(chosen['pron'] as Word, n, chosen) })],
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
    [free('pron', SUBJECT_PRONOUNS), np('np', ALL_NOUNS, { case: 'nom', nounFilter: (n) => TENER_NOUN_IDS.includes(n.id) && !['n-ulitsa', 'n-gorod', 'n-park', 'n-bolnitsa', 'n-kafe', 'n-kino', 'n-chelovek', 'n-bol', 'n-zhar', 'n-razmer'].includes(n.id) && n.nounClass !== 'body' })],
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
    [free('pron', ACTION_PRONOUNS), np('np', WANT_NOUNS, { dets: 'poss', case: 'acc', esBare: true, detFilter: (d, chosen) => possDetOk(chosen['pron'] as Word | undefined, d), nounFilter: (n) => verbObjCompatible(getWord('v-khotet'), n) })],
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
      const core = `${neg}${querer} ${esInfText(verb.verb?.esInf)}`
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
      const core = `${neg}${poder} ${esInfText(verb.verb?.esInf)}`
      return kind === 'yesno' ? `¿${capitalize(core)}?` : `${capitalize(core)}.`
    },
  ),

  // 11. Мне нужно читать
  tpl('t-need-inf', 11, 'querer y poder', ['adv-nuzhno'], ['aff'],
    [free('pron', ACTION_PRONOUNS), free('v', INFINITIVE_VERBS)],
    (fill) => capitalize(`${(fill['pron'] as Word).pronoun?.dat} нужно ${(fill['v'] as Word).ru}.`),
    (fill) => capitalize(`${esNecesitar(fill['pron'] as Word)} ${esInfText((fill['v'] as Word).verb?.esInf)}.`),
  ),

  // 11-b. Мне нужен врач — necesitar + лица и транспорт (выживание):
  // «Necesito un médico / un taxi» — первые фразы выживания, в общих
  // глагольных осях их не было (person/transport вне thing/food/drink).
  // Только неопределённый артикль: русский ответ без артикля однозначен
  // («врач» = un médico); определённое лицо потребовало бы личного «a».
  // «Мне нужно такси» — род согласует NEED_FORM по w.gender
  tpl('t-need-np', 11, 'querer y poder', ['adv-nuzhno'], ['aff', 'neg', 'yesno'],
    [free('pron', ACTION_PRONOUNS), np('np', NEED_NOUNS, { number: 'sg', dets: 'none', case: 'nom' })],
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const noun = fill['np#noun'] as Word
      const need = noun.gender === 'f' ? 'нужна' : noun.gender === 'n' ? 'нужно' : 'нужен'
      const neg = kind === 'neg' ? 'не ' : ''
      const core = `${pron.pronoun?.dat} ${neg}${need} ${ruNp(fill, 'np')}`
      return kind === 'yesno' ? `${capitalize(core)}?` : `${capitalize(core)}.`
    },
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const neg = kind === 'neg' ? 'no ' : ''
      const core = `${neg}${esNecesitar(pron)} ${esNp(fill, 'np', { wantUn: true })}`
      return kind === 'yesno' ? `¿${capitalize(core)}?` : `${capitalize(core)}.`
    },
  ),

  // 12. Мне нравится музыка
  tpl('t-like-np', 13, 'querer y poder', ['v-nravitsya'], ['aff', 'neg', 'yesno'],
    // погоду и страны не «любят с моим/нашим»: «нравится моя погода»,
    // «наша Америка» — не говорят (аудит фраз). Время не «нравится»:
    // «Мне нравится время», «нравится мой час», «нравятся его месяцы» —
    // не говорят (жалоба пользователя, зеркало vamos)
    [free('pron', ACTION_PRONOUNS), np('np', ALL_NOUNS, { dets: POSS, case: 'nom', nounFilter: (n) => n.nounClass !== 'body' && n.nounClass !== 'time' && n.id !== 'n-pogoda' && !LIKE_COUNTRY_IDS.has(n.id), detFilterReadsNoun: true, detFilter: (d, chosen) => d.id !== 'det-etot' || ((chosen['np#noun'] as Word | undefined)?.nounClass !== 'family') })],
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
      const number = esNumberOf(fill, 'np')
      const gust = number === 'pl' ? 'gustan' : 'gusta'
      const neg = kind === 'neg' ? 'no ' : ''
      const core = `${neg}${esDatOf(pron)} ${gust} ${esNp(fill, 'np')}`
      return kind === 'yesno' ? `¿${capitalize(core)}?` : `${capitalize(core)}.`
    },
  ),

  // 13. Я читаю книгу — possDetOk: «Я пью мой чай» / «Вы теряете твою карту»
  // не генерируем (возвратное «свой» в словаре пока нет) (аудит фраз)
  tpl('t-verb-obj', 8, 'verbo + objeto', [], ['aff', 'neg', 'yesno'],
    [free('pron', ACTION_PRONOUNS), free('v', TRANSITIVE_VERBS), np('np', OBJ_NOUNS, { dets: 'poss', case: 'acc', detFilter: (d, chosen) => possDetOk(chosen['pron'] as Word | undefined, d), nounFilter: (n, chosen) => verbObjCompatible(chosen['v'] as Word, n) })],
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
      // с остальными глаголами лица не сочетаются (см. objClasses).
      // Одушевлённому дополнению «любить» неопределённый артикль не
      // нужен («люблю кота» → «Quiero al gato», не «a un gato»)
      const obj = fill['np#noun'] as Word | undefined
      const animateObj = !!obj && (obj.nounClass === 'family' || obj.nounClass === 'person' || obj.nounClass === 'animal')
      const group = esNp(fill, 'np', {
        massBare: true,
        barePl: true,
        // «saber» с неопределённым артиклем не идиоматичен:
        // «Sé la canción» (определённый), не «Sé una canción»
        wantUn: kind !== 'neg' && verb.id !== 'v-znat' && !(verbWithPersonalA(verb) && animateObj),
        personalA: verbWithPersonalA(verb),
      })
      const core = `${neg}${esV} ${group}`
      return kind === 'yesno' ? `¿${capitalize(core)}?` : `${capitalize(core)}.`
    },
  ),

  // 13-b. Я убираю дом — limpiar только о ПОМЕЩЕНИЯХ: в общих глагольных
  // осях ubirat закрыт белым списком («Вчера я убрал книгу» — не говорят,
  // жалоба пользователя), здесь — естественное дополнение: дом
  tpl('t-ubirat', 16, 'verbo + objeto', ['v-ubirat'], ['aff', 'neg', 'yesno'],
    [free('pron', ACTION_PRONOUNS), np('np', [getWord('n-dom')], { dets: 'poss', case: 'acc', detFilter: (d, chosen) => possDetOk(chosen['pron'] as Word | undefined, d) })],
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const neg = kind === 'neg' ? 'не ' : ''
      const core = `${pron.ru} ${neg}${ruVerbForm(getWord('v-ubirat'), pron)} ${ruNp(fill, 'np')}`
      return kind === 'yesno' ? `${capitalize(core)}?` : `${capitalize(core)}.`
    },
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const esV = esVerbForm('limpiar', esPersonOf(pron))
      const neg = kind === 'neg' ? 'no ' : ''
      const core = `${neg}${esV} ${esNp(fill, 'np')}`
      return kind === 'yesno' ? `¿${capitalize(core)}?` : `${capitalize(core)}.`
    },
  ),

  // 14. Я живу в городе / работаю в школе
  tpl('t-verb-place', 8, 'verbo + lugar', [], ['aff', 'neg', 'yesno'],
    [free('pron', ACTION_PRONOUNS), free('v', PLACE_VERBS), np('np', PLACE_NOUNS, { number: 'sg', case: 'prep', nounFilter: (n, chosen) => placeOk(chosen['v'] as Word, n) })],
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const verb = fill['v'] as Word
      const noun = fill['np#noun'] as Word
      const neg = kind === 'neg' ? 'не ' : ''
      const place = PLACE_PREP_RU[noun.id] ?? `в ${ruNp(fill, 'np', 'prep')}`
      const core = `${pron.ru} ${neg}${ruVerbForm(verb, pron)} ${place}`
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

  // 14b. Я говорю с мамой — «с + творительный» ↔ «con» (аудит предлогов:
  // соответствие предлогов — русское «с» + тв. = испанское «con»;
  // раньше предлог «с» не входил ни в один шаблон).
  // Только члены семьи-«обращения»: без определителя испанское
  // «hablo con mamá» звучит естественно («con madre», «con hijo» — нет)
  tpl('t-hablar-con', 8, 'verbo + con quién', [], ['aff', 'neg', 'yesno'],
    [
      free('pron', ACTION_PRONOUNS),
      free('v', [getWord('v-govorit')]),
      np('np', ['n-mama', 'n-papa', 'n-abuelo', 'n-abuela', 'n-tio', 'n-tia'].map(getWord), {
        dets: 'poss',
        case: 'instr',
        number: 'sg',
        detFilter: (d, chosen) => possDetOk(chosen['pron'] as Word | undefined, d),
      }),
    ],
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const govorit = getWord('v-govorit')
      const neg = kind === 'neg' ? 'не ' : ''
      const group = ruNp(fill, 'np', 'instr')
      const core = `${pron.ru} ${neg}${ruVerbForm(govorit, pron)} с ${group}`
      return kind === 'yesno' ? `${capitalize(core)}?` : `${capitalize(core)}.`
    },
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const det = fill['np#det'] as Word | null
      const esV = esVerbForm('hablar', esPersonOf(pron))
      const neg = kind === 'neg' ? 'no ' : ''
      // без «мой/твой» — обращение без артикля: «Hablo con mamá»;
      // с определителем — «Hablo con mi mamá»
      const group = det ? esNp(fill, 'np') : esNp(fill, 'np', { bare: true })
      const core = `${neg}${esV} con ${group}`
      return kind === 'yesno' ? `¿${capitalize(core)}?` : `${capitalize(core)}.`
    },
  ),

  // 14c. Я иду с тобой / Ты идёшь со мной — Voy contigo / Vienes conmigo
  // (зеркало t-via-con-pron в VAMOS). Комбинации только естественные:
  // «с тобой» — с я/мы, «со мной» — все, кроме я и мы («мы идём
  // со мной», «ты идёшь с тобой» не генерируем). Без отрицания:
  // русское отрицание движения требует вида («не хожу/не поеду»)
  tpl('t-via-con-pron', 7, 'verbo + con quién', ['p-somnoy', 'p-stoboy', 'v-idti'], ['aff', 'yesno'],
    [free('pron', SUBJECT_PRONOUNS), free('v', VIA_VERBS), {
      kind: 'free',
      role: 'o',
      words: (chosen) => {
        const s = chosen['pron'] as Word | undefined
        if (!s) return CON_PRONOUNS
        // «я/мы … с тобой»; остальные — «со мной»
        if (s.id === 'p-ya' || s.id === 'p-my') return [getWord('p-stoboy')]
        return [getWord('p-somnoy')]
      },
    }],
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const o = fill['o'] as Word
      // «со мной» — эвфония уже в глоссе слова (p-somnoy)
      const core = `${pron.ru} ${ruVerbForm(v, pron)} ${o.ru}`
      return kind === 'yesno' ? `${capitalize(core)}?` : `${capitalize(core)}.`
    },
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const o = fill['o'] as Word
      const vEs = esVerbForm(v.verb?.esInf ?? v.es, esPersonOf(pron))
      // yo/tú — подлежащее опускаем (норма es-419), остальные — с ним
      const core = pron.es === 'yo' || pron.es === 'tú'
        ? `${vEs} ${o.es}`
        : `${pron.es} ${vEs} ${o.es}`
      return kind === 'yesno' ? `¿${capitalize(core)}?` : `${capitalize(core)}.`
    },
  ),

  // 15. Я иду в магазин / на работу
  tpl('t-go-to', 7, 'verbo + lugar', [], ['aff', 'neg', 'yesno'],
    [free('pron', ACTION_PRONOUNS), free('v', GO_VERBS), np('np', PLACE_NOUNS, { number: 'sg', case: 'acc', nounFilter: (n) => goPlaceOk(n) && n.id !== 'n-dom' })],
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const verb = fill['v'] as Word
      const neg = kind === 'neg' ? 'не ' : ''
      const place = placeAccRu(fill['np#noun'] as Word, ruNp(fill, 'np', 'acc'))
      const core = `${pron.ru} ${neg}${ruVerbForm(verb, pron)} ${place}`
      return kind === 'yesno' ? `${capitalize(core)}?` : `${capitalize(core)}.`
    },
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const verb = fill['v'] as Word
      const esV = esVerbForm(verb.verb?.esInf ?? verb.es, esPersonOf(pron))
      const neg = kind === 'neg' ? 'no ' : ''
      const noun = fill['np#noun'] as Word
      // страны и города без артикля: «Va a España», не «al España» (аудит фраз);
      // «на» для идиоматических мест: на работу/на улицу/на вокзал
      const esName = esNp(fill, 'np', { bare: true })
      const art = noun.es.startsWith('la ') || noun.es.startsWith('el ')
        ? (noun.es.startsWith('la ') ? 'a la' : 'al')
        : 'a'
      const core = `${neg}${esV} ${art} ${esName}`
      return kind === 'yesno' ? `¿${capitalize(core)}?` : `${capitalize(core)}.`
    },
  ),

  // 16. Где магазин? — вещи/еда/животные: «Где этот матч?», «Где моя собака?».
  // Родня — отдельным шаблоном с «мой/наш» («Где эта жена» нет —
  // жалоба-класс «странная фраза»), национальности без poss (аудит фраз)
  tpl('t-where-q', 7, 'preguntas', [], ['qw'],
    [np('np', ALL_NOUNS.filter((n) => n.nounClass !== 'family' && !NATIONALITY_IDS.has(n.id)), { dets: POSS, case: 'nom' })],
    (fill) => `Где ${ruNp(fill, 'np')}?`,
    (fill) => {
      const estar = esNumberOf(fill, 'np') === 'pl' ? 'están' : 'está'
      return `¿Dónde ${estar} ${esNp(fill, 'np')}?`
    },
  ),

  // 16b. Где моя жена? — родня только с притяжательными
  tpl('t-where-q-family', 7, 'preguntas', [], ['qw'],
    [np('np', NOUNS_BY_CLASS('family'), { dets: 'poss', case: 'nom' })],
    (fill) => `Где ${ruNp(fill, 'np')}?`,
    (fill) => {
      const estar = esNumberOf(fill, 'np') === 'pl' ? 'están' : 'está'
      return `¿Dónde ${estar} ${esNp(fill, 'np')}?`
    },
  ),

  // 17. Книга здесь
  tpl('t-here-there', 7, 'preguntas', ['adv-zdes'], ['aff', 'yesno'],
    [np('np', ALL_NOUNS, { dets: POSS, case: 'nom', detFilterReadsNoun: true, detFilter: (d, chosen) => d.id !== 'det-etot' || ((chosen['np#noun'] as Word | undefined)?.nounClass !== 'family') }), free('adv', ['adv-zdes', 'adv-tam'].map(getWord))],
    (fill, kind) => {
      const core = `${ruNp(fill, 'np')} ${(fill['adv'] as Word).ru}`
      return kind === 'yesno' ? `${capitalize(core)}?` : `${capitalize(core)}.`
    },
    (fill, kind) => {
      const estar = esNumberOf(fill, 'np') === 'pl' ? 'están' : 'está'
      const core = `${esNp(fill, 'np')} ${estar} ${(fill['adv'] as Word).es}`
      return kind === 'yesno' ? `¿${capitalize(core)}?` : `${capitalize(core)}.`
    },
  ),

  // 18. Дом большой — прилагательное согласуется с существительным
  //  и по смыслу («уставшая кровать», «Семья серая», «Мы — длинные»,
  //  «вкусный телефон», «новый дождь» — нет); части тела — только
  //  в «У меня болит» (жалобы пользователя)
  tpl('t-np-adj', 9, 'adjetivos', [], ['aff', 'neg', 'yesno'],
    [np('np', ALL_NOUNS, { dets: POSS, case: 'nom', nounFilter: (n) => n.nounClass !== 'body' && !CALENDAR_IDS.has(n.id), detFilterReadsNoun: true, detFilter: (d, chosen) => d.id !== 'det-etot' || ((chosen['np#noun'] as Word | undefined)?.nounClass !== 'family') }), free('adj', (chosen) => {
      const noun = chosen['np#noun'] as Word | null
      if (!noun) return ALL_ADJECTIVES
      // порядковые как предикат вещей — «Машина не первая», «Маланга первая» —
      // не говорим; у людей («Мы вторые») отдельная ось t-pron-adj (аудит фраз)
      return compatibleNonOrdAdjsOf(noun)
    })],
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
      const number = esNumberOf(fill, 'np')
      const gender = esGenderOf(noun)
      const ser = number === 'pl' ? 'son' : 'es'
      const adjEs = esAdjWord(adj, gender, number)
      const group = capitalize(esNp(fill, 'np'))
      if (kind === 'neg') return `${group} no ${ser} ${adjEs}.`
      return kind === 'yesno' ? `¿${group} ${ser} ${adjEs}?` : `${group} ${ser} ${adjEs}.`
    },
  ),

  // 19. Я хороший / Она красивая — только прилагательные про людей
  //  («Я удобный», «Я сухой», «Мы — длинные», «Вы — вкусные» — нет)
  tpl('t-pron-adj', 9, 'adjetivos', [], ['aff', 'neg', 'yesno'],
    [free('pron', SUBJECT_PRONOUNS), free('adj', ALL_ADJECTIVES.filter(adjPersonCompatible))],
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
      const fem = (pron.pronoun?.impliedGender ?? 'm') === 'f'
      const pl = pron.pronoun?.impliedNumber === 'pl'
      const ser = esSer(pron)
      // согласование рода И числа: Nosotros somos pequeños, Ellas son fuertes;
      // esAdjWord снимает составной глосс («exacto / preciso» → «exacto»)
      const adjEs = esAdjWord(adj, fem ? 'f' : 'm', pl ? 'pl' : 'sg')
      const neg = kind === 'neg' ? 'no ' : ''
      const skip = pron.es === 'yo' || pron.es === 'tú' || pron.es === 'ustedes'
      const subj = skip ? '' : capitalize(pron.es) + ' '
      const core = `${subj}${neg}${ser} ${adjEs}`
      return kind === 'yesno' ? `¿${capitalize(core)}?` : `${capitalize(core)}.`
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
      // «un millón de libros» — с millón испанский требует «de»
      const millionDe = count >= 1000000 ? ' de' : ''
      const numEs = count === 1 ? (esGenderOf(noun) === 'f' ? 'una' : 'un') : num.es
      // род числа: doscientas casas, quinientas libras (аудит: «doscientos plantas» нет);
      // замена -os → -as: «doscienientas» (slice) больше не появляется
      const numEsAgreed =
        esGenderOf(noun) === 'f' && /cientos$/.test(numEs) ? numEs.replace(/os$/, 'as') : numEs
      return `${capitalize(esHave(pron))} ${numEsAgreed}${millionDe} ${esNounWord(noun, number)}.`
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
      // «un millón de años» — с millón испанский требует «de»;
      // «uno años» нет — перед существительным всегда «un año»
      const years = (num.numValue ?? 0) >= 1000000 ? 'de años' : 'años'
      const numEs = (num.numValue ?? 0) === 1 ? 'un' : num.es
      return capitalize(`${esHave(pron)} ${numEs} ${years}.`)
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

  // 22b. Я живу здесь уже два года — Vivo aquí desde hace dos años
  // (зеркало t-desde-hace в VAMOS). Продолжительность ДО СИХ ПОР:
  // настоящее + «уже + время». «уже год/неделю» — ед.ч., вин.п.,
  // без «один»; «тысяча» исключена («уже тысячу лет» — нужен вин.
  // падеж, которого у числительного нет). Без отрицания: «не живу
  // здесь уже два года» — редкий, путаный смысл
  tpl('t-desde-hace', 10, 'números', ['v-zhit', 'n-god'], ['aff', 'yesno'],
    [free('pron', SUBJECT_PRONOUNS), free('v', DURATIVE_VERBS), free('num', wordsByPos('number').filter((x) => x.id !== 'num-tysyacha')), free('o', DUR_NOUNS)],
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const num = fill['num'] as Word
      const noun = fill['o'] as Word
      const count = num.numValue ?? 1
      // «уже год» (ед.ч. — винительный: «уже неделю»), дальше «уже два года»
      const dur = count === 1
        ? `уже ${DESDE_HACE_RU_SG[noun.id] ?? noun.ru}`
        : `уже ${ruNumberNoun(num, noun, count)}`
      const core = `${pron.ru} ${ruVerbForm(v, pron)} здесь ${dur}`
      return kind === 'yesno' ? `${capitalize(core)}?` : `${capitalize(core)}.`
    },
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const num = fill['num'] as Word
      const noun = fill['o'] as Word
      const count = num.numValue ?? 1
      const vEs = esVerbForm(v.verb?.esInf ?? v.es, esPersonOf(pron))
      // yo/tú — подлежащее опускаем (норма es-419)
      const subj = pron.es === 'yo' || pron.es === 'tú' ? '' : `${pron.es} `
      // «un año / una hora»; сотни согласуются: doscientas semanas;
      // «un millón de años» — с millón испанский требует «de»
      const g = esGenderOf(noun)
      let numEs = count === 1 ? (g === 'f' ? 'una' : 'un') : num.es
      if (count > 1 && g === 'f' && /cientos$/.test(numEs)) numEs = numEs.replace(/os$/, 'as')
      const de = num.id === 'num-millon' ? ' de' : ''
      const nounEs = esNounWord(noun, count === 1 ? 'sg' : 'pl')
      const core = `${subj}${vEs} aquí desde hace ${numEs}${de} ${nounEs}`
      return kind === 'yesno' ? `¿${capitalize(core)}?` : `${capitalize(core)}.`
    },
  ),

  // 23. Дайте, пожалуйста, кофе
  // alt: порядок «пожалуйста» свободен — «Дайте рис, пожалуйста» тоже верно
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
    (fill) => [`Дайте ${ruNp(fill, 'np')}, пожалуйста.`],
  ),

  // 23a. Мне бы кофе — вежливый заказ без глагола (P4, зеркало
  // t-cafe-gustaria vamos): «Мне бы кофе» — без рода говорящего,
  // me gustaría по-испански тоже нейтрально
  tpl('t-mne-by', 14, 'café y tienda', ['ph-mne-by'], ['aff'],
    [np('np', CAFE_NOUNS, { number: 'sg', dets: 'none', case: 'acc' })],
    (fill) => `Мне бы ${ruNp(fill, 'np')}.`,
    (fill) => {
      const noun = fill['np#noun'] as Word
      // «порция»: кофе/чай — un café/un té, счётные — un/una по роду глосса
      const portion = noun.id === 'n-kofe' || noun.id === 'n-chay'
      const countable = !noun.singularOnly && !noun.pluralOnly
      const gender = esGenderOf(noun)
      const un = portion || countable ? esUn(gender) + ' ' : ''
      return `Me gustaría ${un}${esNounWord(noun, 'sg')}.`
    },
  ),

  // 23b. Можно заплатить? — вопрос-разрешение (P4, зеркало
  // t-podria-pagar vamos): можно + инфинитив, испанский — ¿Puedo…?
  tpl('t-mozhno-inf', 14, 'café y tienda', ['v-platit'], ['qw'],
    [free('v', ['v-platit', 'v-smotret', 'v-primeryat'].map(getWord))],
    (fill) => `Можно ${(fill['v'] as Word).ru}?`,
    (fill) => `¿Puedo ${(fill['v'] as Word).verb?.esInf}?`,
  ),

  // 24. Сколько стоит книга? / Сколько стоят мои фрукты?
  // Согласование числа: cuesta/cuestan, стоит/стоят (как в t-qw-cost-past)
  tpl('t-cost-q', 14, 'café y tienda', [], ['qw'],
    [np('np', ALL_NOUNS.filter((n) => n.nounClass === 'thing' || n.nounClass === 'food' || n.nounClass === 'drink'), { dets: POSS, case: 'nom' })],
    (fill) => {
      const noun = fill['np#noun'] as Word
      const pl = npNumber(fill, 'np') === 'pl' || noun.pluralOnly === true
      return `Сколько ${pl ? 'стоят' : 'стоит'} ${ruNp(fill, 'np')}?`
    },
    (fill) => {
      const pl = esNumberOf(fill, 'np') === 'pl'
      return `¿Cuánto ${pl ? 'cuestan' : 'cuesta'} ${esNp(fill, 'np')}?`
    },
  ),

  // 25. Сегодня холодно
  tpl('t-weather-temp', 12, 'clima', ['adv-kholodno'], ['aff', 'neg', 'yesno'],
    [free('adv', ['adv-segodnya', 'adv-seychas'].map(getWord)), free('x', ['adv-kholodno', 'adv-zharko', 'adv-teplo'].map(getWord))],
    (fill, kind) => {
      const core = `${(fill['adv'] as Word).ru} ${kind === 'neg' ? 'не ' : ''}${(fill['x'] as Word).ru}`
      return kind === 'yesno' ? `${capitalize(core)}?` : `${capitalize(core)}.`
    },
    (fill, kind) => {
      const core = `${(fill['adv'] as Word).es} ${kind === 'neg' ? 'no ' : ''}${(fill['x'] as Word).es}`
      return kind === 'yesno' ? `¿${capitalize(core)}?` : `${capitalize(core)}.`
    },
  ),

  // 26. Сегодня идёт дождь
  tpl('t-weather-precip', 12, 'clima', ['n-dozhd'], ['aff', 'neg', 'yesno'],
    [free('adv', ['adv-segodnya', 'adv-seychas'].map(getWord)), free('n', ['n-dozhd', 'n-sneg', 'n-veter'].map(getWord))],
    (fill, kind) => {
      const noun = fill['n'] as Word
      const verb = noun.id === 'n-veter' ? 'дует' : 'идёт'
      const neg = kind === 'neg'
      // aff/yesno: «Сегодня идёт дождь»; neg — «не» перед глаголом:
      // «Сегодня дождь не идёт»
      const core = neg
        ? `${(fill['adv'] as Word).ru} ${noun.ru} не ${verb}`
        : `${(fill['adv'] as Word).ru} ${verb} ${noun.ru}`
      return kind === 'yesno' ? `${capitalize(core)}?` : `${capitalize(core)}.`
    },
    (fill, kind) => {
      const noun = fill['n'] as Word
      const es = noun.id === 'n-dozhd' ? 'está lloviendo' : noun.id === 'n-sneg' ? 'está nevando' : 'hace viento'
      const neg = kind === 'neg' ? 'no ' : ''
      const core = `${(fill['adv'] as Word).es} ${neg}${es}`
      return kind === 'yesno' ? `¿${capitalize(core)}?` : `${capitalize(core)}.`
    },
  ),

  // ==========================================================
  // A2 · ПРОШЕДШЕЕ ВРЕМЯ (уроки 15–17): «Вчера я работал»
  // ==========================================================

  // 27. Вчера я работал — маркер + действие без дополнения.
  // Русское прошедшее — ruVerbPast (род по местоимению), испанское —
  // indefinido по esInf ( irregular — таблица ES_PAST_IRREGULAR)
  tpl('t-past-bare', 15, 'pasado', ['adv-vchera-vecherom'], ['aff', 'neg', 'yesno'],
    [free('m', PAST_MARKERS), free('pron', SUBJECT_PRONOUNS), free('v', PAST_BARE_VERBS)],
    (fill, kind) => {
      const m = fill['m'] as Word
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const neg = kind === 'neg' ? 'не ' : ''
      const core = `${m.ru} ${pron.ru} ${neg}${ruPastOf(v, pron)}`
      return kind === 'yesno' ? `${capitalize(core)}?` : `${capitalize(core)}.`
    },
    (fill, kind) => {
      const m = fill['m'] as Word
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const past = esPastForm(v.verb?.esInf ?? '', esPersonOf(pron))
      const neg = kind === 'neg' ? 'no ' : ''
      const core = `${neg}${past} ${m.es}`
      if (kind === 'yesno') return `¿${capitalize(past)} ${m.es}?`
      return `${capitalize(core)}.`
    },
    // alt: обстоятельство времени свободно — «Ты не кричал на прошлой
    // неделе», «Вы работали вчера?» тоже верны
    (fill, kind) => {
      const m = fill['m'] as Word
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const neg = kind === 'neg' ? 'не ' : ''
      const core = `${pron.ru} ${neg}${ruPastOf(v, pron)} ${m.ru}`
      return [kind === 'yesno' ? `${capitalize(core)}?` : `${capitalize(core)}.`]
    },
  ),

  // 28. Вчера я прочитал книгу — прошедшее + прямое дополнение
  tpl('t-past-obj', 16, 'pasado', ['adv-vchera-vecherom'], ['aff', 'neg', 'yesno'],
    [free('m', PAST_MARKERS), free('pron', ACTION_PRONOUNS), free('v', PAST_OBJ_VERBS), np('np', OBJ_NOUNS, { dets: 'poss', case: 'acc', detFilter: (d, chosen) => possDetOk(chosen['pron'] as Word | undefined, d), nounFilter: (n, chosen) => verbObjCompatible(chosen['v'] as Word, n) })],
    (fill, kind) => {
      const m = fill['m'] as Word
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const neg = kind === 'neg' ? 'не ' : ''
      const core = `${m.ru} ${pron.ru} ${neg}${ruPastOf(v, pron)} ${ruNp(fill, 'np', 'acc')}`
      return kind === 'yesno' ? `${capitalize(core)}?` : `${capitalize(core)}.`
    },
    (fill, kind) => {
      const m = fill['m'] as Word
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const past = esPastForm(v.verb?.esInf ?? '', esPersonOf(pron))
      const neg = kind === 'neg' ? 'no ' : ''
      // «посещал семью» — личное «a» при одушевлённом дополнении
      // («Visité a la familia», как в t-verb-obj)
      const group = esNp(fill, 'np', { massBare: true, barePl: true, wantUn: kind !== 'neg', personalA: verbWithPersonalA(v) })
      const core = `${neg}${past} ${group} ${m.es}`
      if (kind === 'yesno') return `¿${capitalize(past)} ${group} ${m.es}?`
      return `${capitalize(core)}.`
    },
    // alt: обстоятельство времени — в конец: «Я не приносил рыбы
    // вчера вечером», «Она готовила мой шоколад в прошлом году?»
    (fill, kind) => {
      const m = fill['m'] as Word
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const neg = kind === 'neg' ? 'не ' : ''
      const core = `${pron.ru} ${neg}${ruPastOf(v, pron)} ${ruNp(fill, 'np', 'acc')} ${m.ru}`
      return [kind === 'yesno' ? `${capitalize(core)}?` : `${capitalize(core)}.`]
    },
  ),

  // 29. У меня была книга / У меня не было времени — tener в прошлом
  tpl('t-past-have', 17, 'pasado', ['adv-vchera-vecherom'], ['aff', 'neg', 'yesno'],
    [free('m', PAST_MARKERS), free('pron', SUBJECT_PRONOUNS), np('np', ALL_NOUNS, { case: 'nom', nounFilter: (n) => HAVE_PAST_NOUN_IDS.has(n.id) })],
    (fill, kind) => {
      const m = fill['m'] as Word
      const pron = fill['pron'] as Word
      const noun = fill['np#noun'] as Word
      const cas = kind === 'neg' ? 'gen' : 'nom'
      const group = ruNp(fill, 'np', cas)
      const g = noun.gender ?? 'm'
      const pl = npNumber(fill, 'np') === 'pl' || !!noun.pluralOnly
      const was = pl ? 'были' : g === 'f' ? 'была' : g === 'n' ? 'было' : 'был'
      const has = pron.pronoun?.hasForm ?? `у ${pron.pronoun?.gen}`
      if (kind === 'neg') return `${capitalize(m.ru)} ${has} не было ${group}.`
      return kind === 'yesno' ? `${capitalize(m.ru)} ${has} ${was} ${group}?` : `${capitalize(m.ru)} ${has} ${was} ${group}.`
    },
    (fill, kind) => {
      const m = fill['m'] as Word
      const pron = fill['pron'] as Word
      const have = esPastForm('tener', esPersonOf(pron))
      const neg = kind === 'neg' ? 'no ' : ''
      const group = kind === 'neg'
        ? esNp(fill, 'np', { bare: true, barePl: true })
        : esNp(fill, 'np', { massBare: true, barePl: true, wantUn: true })
      if (kind === 'yesno') return `¿${capitalize(m.es)} ${neg + have} ${group}?`
      return `${capitalize(m.es)} ${neg + have} ${group}.`
    },
    // alt: обстоятельство времени — в конец: «У вас не было книги
    // в прошлом месяце», «У тебя были задания вчера?»
    (fill, kind) => {
      const m = fill['m'] as Word
      const pron = fill['pron'] as Word
      const noun = fill['np#noun'] as Word
      const cas = kind === 'neg' ? 'gen' : 'nom'
      const group = ruNp(fill, 'np', cas)
      const g = noun.gender ?? 'm'
      const pl = npNumber(fill, 'np') === 'pl' || !!noun.pluralOnly
      const was = pl ? 'были' : g === 'f' ? 'была' : g === 'n' ? 'было' : 'был'
      const has = pron.pronoun?.hasForm ?? `у ${pron.pronoun?.gen}`
      const end = kind === 'yesno' ? '?' : '.'
      const core = kind === 'neg'
        ? `${has} не было ${group} ${m.ru}`
        : `${has} ${was} ${group} ${m.ru}`
      return [`${capitalize(core)}${end}`]
    },
  ),

  // 30. Вчера шёл дождь — погода в прошлом (безлично)
  tpl('t-past-weather', 15, 'pasado', ['n-dozhd', 'adv-vchera-vecherom'], ['aff', 'neg', 'yesno'],
    [free('m', PAST_MARKERS), free('n', ['n-dozhd', 'n-sneg'].map(getWord))],
    (fill, kind) => {
      const m = fill['m'] as Word
      const noun = fill['n'] as Word
      const neg = kind === 'neg' ? 'не ' : ''
      const core = `${m.ru} ${neg}шёл ${noun.ru}`
      return kind === 'yesno' ? `${capitalize(m.ru)} шёл ${noun.ru}?` : `${capitalize(core)}.`
    },
    (fill, kind) => {
      const m = fill['m'] as Word
      const noun = fill['n'] as Word
      const es = noun.id === 'n-dozhd' ? 'llovió' : 'nevó'
      const neg = kind === 'neg' ? 'no ' : ''
      if (kind === 'yesno') return `¿${capitalize(es)} ${m.es}?`
      return `${capitalize(neg + es)} ${m.es}.`
    },
  ),

  // 31. Где ты был? — вопрос о прошлом (род по местоимению)
  tpl('t-qw-donde-past', 15, 'pasado', ['adv-vchera-vecherom'], ['qw'],
    [free('pron', ['p-ty', 'p-vy', 'p-on', 'p-ona', 'p-my', 'p-oni'].map(getWord))],
    (fill) => {
      const pron = fill['pron'] as Word
      const g = pron.pronoun?.impliedGender ?? 'm'
      const pl = pron.pronoun?.impliedNumber === 'pl'
      const was = pl ? 'были' : g === 'f' ? 'была' : 'был'
      return capitalize(`где ${pron.ru} ${was}?`)
    },
    (fill) => {
      const pron = fill['pron'] as Word
      const past = esPastForm('estar', esPersonOf(pron))
      const skip = pron.es === 'tú'
      return skip ? `¿Dónde ${past}?` : `¿Dónde ${past} ${pron.es}?`
    },
  ),

  // 32. Что ты делал? — hacer в прошлом (курсовая пара ¿Qué hiciste?)
  tpl('t-qw-que-past', 17, 'pasado', ['v-delat', 'adv-vchera-vecherom'], ['qw'],
    [free('pron', ['p-ty', 'p-vy', 'p-on', 'p-ona'].map(getWord))],
    (fill) => {
      const pron = fill['pron'] as Word
      const g = pron.pronoun?.impliedGender ?? 'm'
      // «вы» (ustedes) — мн.ч.: «Что вы делали?» (не «делал»)
      const pl = pron.pronoun?.impliedNumber === 'pl'
      const was = pl ? 'делали' : g === 'f' ? 'делала' : 'делал'
      return capitalize(`что ${pron.ru} ${was}?`)
    },
    (fill) => {
      const pron = fill['pron'] as Word
      const past = esPastForm('hacer', esPersonOf(pron))
      const skip = pron.es === 'tú'
      return skip ? `¿Qué ${past}?` : `¿Qué ${past} ${pron.es}?`
    },
  ),

  // ==========================================================
  // A2 · СРАВНЕНИЯ (урок 18): «Кофе дороже воды»
  // ==========================================================

  // 31. Его машина быстрее моего — más + прилагательное + que (ruComp + genitivo).
  // Прилагательное — ПЕРВОЙ осью: оба существительных фильтруются
  // по совместимости с ним («кофе короче чая», «суп сильнее хлеба» —
  // не генерируем, жалоба пользователя «машина не менее быстрая, чем рубашка»)
  tpl('t-compar-adj', 18, 'comparaciones', ['adv-luchshe'], ['aff', 'neg', 'yesno'],
    [free('adj', COMP_ADJECTIVES), np('np1', COMP_NOUNS, { number: 'sg', dets: 'poss', case: 'nom', nounFilter: (n, chosen) => !chosen['adj'] || (adjSemCompatible(chosen['adj'] as Word, n) && compNounOk(chosen['adj'] as Word, n)) }), np('np2', COMP_NOUNS, { number: 'sg', dets: 'none', case: 'gen', notSameNounAs: 'np1', nounFilter: (n, chosen) =>
      // сравниваем однородное: «молоко старше телевизора» / «фасоль хуже
      // стены» нет (аудит фраз); цена/размер всё равно проходят —
      // «виноград дороже игрушки» — естественный вопрос
      (!chosen['adj'] || (adjSemCompatible(chosen['adj'] as Word, n) && compNounOk(chosen['adj'] as Word, n))) &&
      (!chosen['np1#noun'] || (chosen['np1#noun'] as Word).nounClass === n.nounClass) })],
    (fill, kind) => {
      const g1 = ruNp(fill, 'np1')
      const adj = fill['adj'] as Word
      const g2 = ruNp(fill, 'np2', 'gen')
      const core = `${capitalize(g1)} ${adj.ruComp} ${g2}`
      if (kind === 'neg') return `${capitalize(g1)} не ${adj.ruComp} ${g2}.`
      return kind === 'yesno' ? `${core}?` : `${core}.`
    },
    (fill, kind) => {
      const noun1 = fill['np1#noun'] as Word
      const adj = fill['adj'] as Word
      const g = esGenderOf(noun1)
      const adjEs = g === 'f' && adj.esF ? adj.esF : adj.es
      const neg = kind === 'neg' ? 'no ' : ''
      const core = `${esNp(fill, 'np1')} ${neg}es más ${adjEs} que ${esNp(fill, 'np2')}`
      return kind === 'yesno' ? `¿${capitalize(core)}?` : `${capitalize(core)}.`
    },
  ),

  // 34. Книга лучше фильма — mejor/peor БЕЗ «más»
  tpl('t-compar-mejor', 18, 'comparaciones', ['adv-luchshe'], ['aff', 'neg', 'yesno'],
    [np('np1', COMP_NOUNS, { number: 'sg', dets: 'poss', case: 'nom' }), free('x', ['adv-luchshe', 'adv-huzhe'].map(getWord)), np('np2', COMP_NOUNS, { number: 'sg', dets: 'none', case: 'gen', notSameNounAs: 'np1', nounFilter: (n, chosen) =>
      // «лучше/хуже» — однородное: «фасоль хуже стены» нет (аудит фраз)
      !chosen['np1#noun'] || (chosen['np1#noun'] as Word).nounClass === n.nounClass })],
    (fill, kind) => {
      const g1 = ruNp(fill, 'np1')
      const x = fill['x'] as Word
      const g2 = ruNp(fill, 'np2', 'gen')
      const core = `${capitalize(g1)} ${x.ru} ${g2}`
      if (kind === 'neg') return `${capitalize(g1)} не ${x.ru} ${g2}.`
      return kind === 'yesno' ? `${core}?` : `${core}.`
    },
    (fill, kind) => {
      const x = fill['x'] as Word
      const neg = kind === 'neg' ? 'no ' : ''
      const core = `${esNp(fill, 'np1')} ${neg}es ${x.es} que ${esNp(fill, 'np2')}`
      return kind === 'yesno' ? `¿${capitalize(core)}?` : `${capitalize(core)}.`
    },
  ),

  // 34b. Кофе такой же дорогой, как чай — tan + adj + como (зеркало
  // t-compar-tan-como в VAMOS). Равенство на пуле товаров t-compar-adj:
  // оба члена фильтруются по прилагательному, второй — однородный.
  // Русский: «такой/такая же» согласуется с подлежащим, отрицание —
  // «не такой» (без «же»: «не такой же» звучит спором)
  tpl('t-compar-tan-como', 18, 'comparaciones', ['adv-luchshe'], ['aff', 'neg', 'yesno'],
    [free('adj', COMP_ADJECTIVES), np('np1', COMP_NOUNS, { number: 'sg', dets: 'poss', case: 'nom', nounFilter: (n, chosen) => !chosen['adj'] || (adjSemCompatible(chosen['adj'] as Word, n) && compNounOk(chosen['adj'] as Word, n)) }), np('np2', COMP_NOUNS, { number: 'sg', dets: 'none', case: 'nom', notSameNounAs: 'np1', nounFilter: (n, chosen) =>
      // «такой же быстрый, как» — второй член того же класса:
      // «молоко такое же старое, как телевизор» нет
      (!chosen['adj'] || (adjSemCompatible(chosen['adj'] as Word, n) && compNounOk(chosen['adj'] as Word, n))) &&
      (!chosen['np1#noun'] || (chosen['np1#noun'] as Word).nounClass === n.nounClass) })],
    (fill, kind) => {
      const g1 = ruNp(fill, 'np1')
      const adj = fill['adj'] as Word
      const noun1 = fill['np1#noun'] as Word
      const g = noun1.gender ?? 'm'
      const anim = noun1.animate ?? (noun1.nounClass === 'person' || noun1.nounClass === 'family' || noun1.nounClass === 'animal')
      const adjRu = adj.adj ? ruAdjForm(adj.adj, 'nom', g, 'sg', anim) : adj.ru
      const g2 = ruNp(fill, 'np2')
      const tanRu = tanRuOf(g, kind)
      if (kind === 'neg') return `${capitalize(g1)} не ${tanRu} ${adjRu}, как ${g2}.`
      const core = `${capitalize(g1)} ${tanRu} ${adjRu}, как ${g2}`
      return kind === 'yesno' ? `${core}?` : `${core}.`
    },
    (fill, kind) => {
      const noun1 = fill['np1#noun'] as Word
      const adj = fill['adj'] as Word
      const g = esGenderOf(noun1)
      const adjEs = esAdjWord(adj, g, 'sg')
      const neg = kind === 'neg' ? 'no ' : ''
      const core = `${esNp(fill, 'np1')} ${neg}es tan ${adjEs} como ${esNp(fill, 'np2')}`
      return kind === 'yesno' ? `¿${capitalize(core)}?` : `${capitalize(core)}.`
    },
  ),

  // ==========================================================
  // A2 · ТЕЛО И ЗДОРОВЬЕ (урок 19): «У меня болит голова»
  // ==========================================================

  // 35. У меня болит голова — болит/болят по числу ЧАСТИ ТЕЛА;
  // le duele — «У него болит» (esDatOf)
  tpl('t-duele', 19, 'salud', [], ['aff', 'neg', 'yesno'],
    [free('pron', SUBJECT_PRONOUNS), np('np', BODY_PARTS, { number: 'any', dets: 'none', case: 'nom' })],
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const noun = fill['np#noun'] as Word
      const verb = npNumber(fill, 'np') === 'pl' ? 'болят' : 'болит'
      const neg = kind === 'neg' ? 'не ' : ''
      const has = pron.pronoun?.hasForm ?? `у ${pron.pronoun?.gen}`
      const core = `${capitalize(has)} ${neg}${verb} ${ruNp(fill, 'np')}`
      return kind === 'yesno' ? `${capitalize(has)} ${neg}${verb} ${ruNp(fill, 'np')}?` : `${core}.`
    },
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const dat = esDatOf(pron)
      const verb = esNumberOf(fill, 'np') === 'pl' ? 'duelen' : 'duele'
      const neg = kind === 'neg' ? 'no ' : ''
      const core = `${neg}${dat} ${verb} ${esNp(fill, 'np')}`
      return kind === 'yesno' ? `¿${capitalize(core)}?` : `${capitalize(core)}.`
    },
  ),

  // ==========================================================
  // A2 · ТРАНСПОРТ (урок 20): «Я еду на автобусе»
  // ==========================================================

  // 36. Я еду на автобусе — ехать + транспорт (preposicional).
  // Испанский: ir en + транспорт (без артикля)
  tpl('t-transport', 20, 'transporte', ['v-ekhat'], ['aff', 'yesno'],
    [free('pron', ACTION_PRONOUNS), np('np', TRANSPORT_NOUNS, { number: 'sg', dets: 'none', case: 'prep' })],
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const ekhat = getWord('v-ekhat')
      const neg = kind === 'neg' ? 'не ' : ''
      const noun = fill['np#noun'] as Word
      // корабль/лодка — «плыву», остальной транспорт — «еду»
      const go =
        noun.id === 'n-barco' && RU_SWIM_FORMS[pron.id]
          ? RU_SWIM_FORMS[pron.id]
          : ruVerbForm(ekhat, pron)
      const core = `${pron.ru} ${neg}${go} на ${ruNp(fill, 'np', 'prep')}`
      return kind === 'yesno' ? `${capitalize(core)}?` : `${capitalize(core)}.`
    },
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const v = esVerbForm('ir', esPersonOf(pron))
      const neg = kind === 'neg' ? 'no ' : ''
      const noun = fill['np#noun'] as Word
      const withSubj = `${neg}${esSubject(pron, v)} en ${esNounWord(noun, 'sg')}`
      const bare = `${neg}${v} en ${esNounWord(noun, 'sg')}`
      // yo/tú — подлежащее опускаем (esSubject), остальные — «Ella va en tren»
      if (kind === 'yesno') {
        const core = pron.es === 'yo' || pron.es === 'tú' ? bare : `${pron.es} ${neg}${v} en ${esNounWord(noun, 'sg')}`
        return `¿${capitalize(core)}?`
      }
      return `${capitalize(withSubj)}.`
    },
  ),

  // ==========================================================
  // A2 · БОЛЬШИЕ ЧИСЛА И ЦЕНЫ (урок 22): «Сколько стоил билет?»
  // ==========================================================

  // 37. Сколько стоил билет? — costar в прошедшем (род по товару)
  tpl('t-qw-cost-past', 22, 'precios', ['v-stoit', 'num-tysyacha'], ['qw'],
    [np('np', COST_PAST_NOUNS, { number: 'any', dets: 'poss', case: 'nom' })],
    (fill) => {
      const noun = fill['np#noun'] as Word
      const g = noun.gender ?? 'm'
      const pl = npNumber(fill, 'np') === 'pl'
      const stoit = pl ? 'стоили' : g === 'f' ? 'стоила' : g === 'n' ? 'стоило' : 'стоил'
      return capitalize(`сколько ${stoit} ${ruNp(fill, 'np')}?`)
    },
    (fill) => {
      const past = esNumberOf(fill, 'np') === 'pl' ? esPastForm('costar', '3p') : esPastForm('costar', '3s')
      return `¿Cuánto ${past} ${esNp(fill, 'np')}?`
    },
  ),

  // 38. Билет стоил пятьсот песо — цена в прошедшем
  tpl('t-cost-past-num', 22, 'precios', ['v-stoit', 'num-tysyacha'], ['aff', 'yesno'],
    [np('np', COST_PAST_NOUNS, { number: 'sg', dets: 'none', case: 'nom' }), free('num', ['num-dvesti', 'num-trista', 'num-chetyresta', 'num-pyatsot', 'num-shestsot', 'num-semsot', 'num-vosemsot', 'num-devyatsot', 'num-tysyacha'].map(getWord)), free('money', ['n-peso', 'n-rubli'].map(getWord))],
    (fill, kind) => {
      const noun = fill['np#noun'] as Word
      const num = fill['num'] as Word
      const money = fill['money'] as Word
      const g = noun.gender ?? 'm'
      const stoit = g === 'f' ? 'стоила' : g === 'n' ? 'стоило' : 'стоил'
      const core = `${capitalize(ruNp(fill, 'np'))} ${stoit} ${num.ru} ${ruNounForm(money, 'gen', 'pl')}`
      return kind === 'yesno' ? `${core}?` : `${core}.`
    },
    (fill, kind) => {
      const noun = fill['np#noun'] as Word
      const num = fill['num'] as Word
      const money = fill['money'] as Word
      const past = esPastForm('costar', '3s')
      const moneyEs = esNounWord(money, 'pl')
      const core = `${capitalize(esNp(fill, 'np'))} ${past} ${num.es} ${moneyEs}`
      return kind === 'yesno' ? `¿${core}?` : `${core}.`
    },
  ),

  // ==========================================================
  // A2 · ВОЗВРАТНЫЕ ГЛАГОЛЫ (урок 23): «Я встаю в семь» —
  // Me levanto a las siete. Частица me/te/se/nos/se по лицу
  // ==========================================================

  // 39. Возвратный глагол + «в N часов»: Я встаю в семь часов
  tpl('t-refl-hora', 23, 'reflexivos', ['v-vstavat'], ['aff', 'neg', 'yesno'],
    [free('pron', SUBJECT_PRONOUNS), free('num', ['num-odin', 'num-dva', 'num-tri', 'num-chetyre', 'num-pyat', 'num-shest', 'num-sem', 'num-vosem', 'num-devyat', 'num-desyat'].map(getWord)), free('v', REFL_VERBS)],
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const num = fill['num'] as Word
      const v = fill['v'] as Word
      const h = num.numValue ?? 2
      const hour = h === 1 ? 'в час' : `в ${num.ru} ${h <= 4 ? 'часа' : 'часов'}`
      const neg = kind === 'neg' ? 'не ' : ''
      const core = `${capitalize(pron.ru)} ${neg}${ruVerbForm(v, pron)} ${hour}`
      return kind === 'yesno' ? `${capitalize(pron.ru)} ${ruVerbForm(v, pron)} ${hour}?` : `${core}.`
    },
    // alt: обстоятельство времени — в начало: «В шесть часов он
    // бреется?», «В пять часов они не моются.»
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const num = fill['num'] as Word
      const v = fill['v'] as Word
      const h = num.numValue ?? 2
      const hour = h === 1 ? 'a la una' : `a las ${num.es}`
      const refl = esReflForm(v.verb?.esInf ?? '', esPersonOf(pron))
      if (kind === 'neg') return `No ${refl} ${hour}.`
      if (kind === 'yesno') return `¿${capitalize(refl)} ${hour}?`
      return `${capitalize(refl)} ${hour}.`
    },
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const num = fill['num'] as Word
      const v = fill['v'] as Word
      const h = num.numValue ?? 2
      const hour = h === 1 ? 'в час' : `в ${num.ru} ${h <= 4 ? 'часа' : 'часов'}`
      const neg = kind === 'neg' ? 'не ' : ''
      const end = kind === 'yesno' ? '?' : '.'
      return [`${capitalize(`${hour} ${pron.ru} ${neg}${ruVerbForm(v, pron)}`)}${end}`]
    },
  ),

  // 40. Часть дня + возвратный глагол: Утром я моюсь — Me ducho por la mañana.
  // Пул глаголов зависит от части дня («Утром ложусь» не генерируем)
  tpl('t-refl-daytime', 23, 'reflexivos', ['adv-utrom'], ['aff', 'neg', 'yesno'],
    [free('m', DAYTIME_MARKERS), free('pron', SUBJECT_PRONOUNS), {
      kind: 'free',
      role: 'v',
      words: (chosen) => {
        const m = chosen['m'] as Word | undefined
        if (!m) return REFL_VERBS
        const ok = DAYTIME_REFLEXIVE_VERBS[m.id]
        return ok ? REFL_VERBS.filter((v) => ok.includes(v.id)) : REFL_VERBS
      },
    }],
    (fill, kind) => {
      const m = fill['m'] as Word
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const neg = kind === 'neg' ? 'не ' : ''
      const core = `${capitalize(m.ru)} ${pron.ru} ${neg}${ruVerbForm(v, pron)}`
      return kind === 'yesno' ? `${capitalize(pron.ru)} ${ruVerbForm(v, pron)} ${m.ru}?` : `${core}.`
    },
    // alt: часть дня свободна: «Вечером они не моются.» → «Они не
    // моются вечером.», «Ты красишься утром?» → «Утром ты красишься?»
    (fill, kind) => {
      const m = fill['m'] as Word
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const refl = esReflForm(v.verb?.esInf ?? '', esPersonOf(pron))
      const neg = kind === 'neg' ? 'no ' : ''
      if (kind === 'yesno') return `¿${capitalize(refl)} ${m.es}?`
      return `${capitalize(neg + refl)} ${m.es}.`
    },
    (fill, kind) => {
      const m = fill['m'] as Word
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const neg = kind === 'neg' ? 'не ' : ''
      if (kind === 'yesno') return [`${capitalize(`${m.ru} ${pron.ru} ${ruVerbForm(v, pron)}`)}?`]
      return [`${capitalize(`${pron.ru} ${neg}${ruVerbForm(v, pron)} ${m.ru}`)}.`]
    },
  ),

  // 41. ¿A qué hora te levantas? — Во сколько ты встаёшь?
  tpl('t-qw-a-que-hora', 23, 'reflexivos', ['v-vstavat'], ['qw'],
    [free('pron', SUBJECT_PRONOUNS), free('v', REFL_VERBS)],
    (fill) => {
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      return capitalize(`во сколько ${pron.ru} ${ruVerbForm(v, pron)}?`)
    },
    (fill) => {
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const refl = esReflForm(v.verb?.esInf ?? '', esPersonOf(pron))
      const skip = pron.es === 'tú'
      return skip ? `¿A qué hora ${refl}?` : `¿A qué hora ${refl} ${pron.es}?`
    },
  ),

  // 41b. Я чищу зубы — Me cepillo los dientes (зеркало t-refl-body
  // в VAMOS). Часть тела у «мыть/чистить» — БЕЗ притяжательного:
  // по-испански с артиклем (los dientes), по-русски вообще без него
  // («мою руки», не «мою мои руки»). Часть тела своя у каждого —
  // пул зависит от глагола («мою зубы» нет — это чищу, cepillarse)
  tpl('t-refl-body', 38, 'reflexivos', ['v-cepillar-rus', 'v-lavar'], ['aff', 'neg', 'yesno'],
    [free('pron', SUBJECT_PRONOUNS), free('v', REFL_BODY_VERBS), {
      kind: 'free',
      role: 'o',
      words: (chosen) => {
        const v = chosen['v'] as Word | undefined
        const ids: string[] = v ? REFL_BODY_NOUNS[v.id] ?? [] : REFL_BODY_NOUN_LIST.map((x) => x.id)
        return ids.map(getWord)
      },
    }],
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const noun = fill['o'] as Word
      const num = REFL_BODY_NUMBER[noun.id] ?? 'sg'
      // «зубы/руки» — мн.ч., «лицо» — ед.ч.; притяжательного нет
      const bodyRu = ruNounForm(noun, 'acc', num)
      const neg = kind === 'neg' ? 'не ' : ''
      const core = `${pron.ru} ${neg}${ruVerbForm(v, pron)} ${bodyRu}`
      return kind === 'yesno' ? `${capitalize(core)}?` : `${capitalize(core)}.`
    },
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const noun = fill['o'] as Word
      const num = REFL_BODY_NUMBER[noun.id] ?? 'sg'
      // артикль по роду глосса и числу части тела: los dientes, las manos, la cara
      const g = esGenderOf(noun)
      const art = num === 'pl' ? (g === 'f' ? 'las' : 'los') : g === 'f' ? 'la' : 'el'
      const nounEs = esNounWord(noun, num)
      const refl = esReflForm(REFL_BODY_ES_INF[v.id] ?? v.verb?.esInf ?? '', esPersonOf(pron))
      if (kind === 'neg') return `No ${refl} ${art} ${nounEs}.`
      const core = `${refl} ${art} ${nounEs}`
      return kind === 'yesno' ? `¿${capitalize(core)}?` : `${capitalize(core)}.`
    },
  ),

  // ==========================================================
  // A2 · IMPERFECTO (урок 24): привычное и повторявшееся —
  // Раньше я работал — Antes trabajaba. В русском время то же,
  // что и у «вчера купил», — различие несёт испанский маркер
  // ==========================================================

  // 42. Маркер habitual + действие без дополнения: Раньше я работал
  tpl('t-imp-bare', 24, 'imperfecto', ['adv-ranshe'], ['aff', 'neg', 'yesno'],
    [free('m', IMP_MARKERS), free('pron', SUBJECT_PRONOUNS), free('v', PAST_BARE_VERBS)],
    (fill, kind) => {
      const m = fill['m'] as Word
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const neg = kind === 'neg' ? 'не ' : ''
      const core = `${m.ru} ${pron.ru} ${neg}${ruPastOf(v, pron)}`
      return kind === 'yesno' ? `${capitalize(core)}?` : `${capitalize(core)}.`
    },
    (fill, kind) => {
      const m = fill['m'] as Word
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const imp = esImpForm(v.verb?.esInf ?? '', esPersonOf(pron))
      const neg = kind === 'neg' ? 'no ' : ''
      const core = `${neg}${imp} ${m.es}`
      if (kind === 'yesno') return `¿${capitalize(imp)} ${m.es}?`
      return `${capitalize(core)}.`
    },
  ),

  // 43. Маркер habitual + прямое дополнение: Обычно я читал книгу
  tpl('t-imp-obj', 24, 'imperfecto', ['adv-ranshe'], ['aff', 'neg', 'yesno'],
    [free('m', IMP_MARKERS), free('pron', ACTION_PRONOUNS), free('v', PAST_OBJ_VERBS), np('np', OBJ_NOUNS, { dets: 'poss', case: 'acc', detFilter: (d, chosen) => possDetOk(chosen['pron'] as Word | undefined, d), nounFilter: (n, chosen) => verbObjCompatible(chosen['v'] as Word, n) })],
    (fill, kind) => {
      const m = fill['m'] as Word
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const neg = kind === 'neg' ? 'не ' : ''
      const core = `${m.ru} ${pron.ru} ${neg}${ruPastOf(v, pron)} ${ruNp(fill, 'np', 'acc')}`
      return kind === 'yesno' ? `${capitalize(core)}?` : `${capitalize(core)}.`
    },
    (fill, kind) => {
      const m = fill['m'] as Word
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const imp = esImpForm(v.verb?.esInf ?? '', esPersonOf(pron))
      const neg = kind === 'neg' ? 'no ' : ''
      // личное «a» при одушевлённом дополнении («VisitaBA a la familia»)
      const group = esNp(fill, 'np', { massBare: true, barePl: true, wantUn: kind !== 'neg', personalA: verbWithPersonalA(v) })
      const core = `${neg}${imp} ${group} ${m.es}`
      if (kind === 'yesno') return `¿${capitalize(imp)} ${group} ${m.es}?`
      return `${capitalize(core)}.`
    },
  ),

  // ==========================================================
  // A2 · FUTURO SIMPLE (урок 25): Завтра я буду работать —
  // Mañana trabajaré. Испанский: инфинитив + é/ás/á… (tendré, haré)
  // ==========================================================

  // 44. Маркер будущего + действие: Завтра я буду работать
  tpl('t-fut-bare', 25, 'futuro', ['adv-segodnya-vecherom'], ['aff', 'neg', 'yesno'],
    [free('m', FUT_MARKERS), free('pron', SUBJECT_PRONOUNS), free('v', PAST_BARE_VERBS)],
    (fill, kind) => {
      const m = fill['m'] as Word
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const neg = kind === 'neg' ? 'не ' : ''
      const core = `${m.ru} ${pron.ru} ${neg}${budu(pron)} ${v.ru}`
      return kind === 'yesno' ? `${capitalize(core)}?` : `${capitalize(core)}.`
    },
    // alt: обстоятельство времени — в конец («Ты будешь плавать
    // завтра?»); «скоро» в конце не говорят — его не переносим
    (fill, kind) => {
      const m = fill['m'] as Word
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const fut = esFutForm(v.verb?.esInf ?? '', esPersonOf(pron))
      const neg = kind === 'neg' ? 'no ' : ''
      const core = `${neg}${fut} ${m.es}`
      if (kind === 'yesno') return `¿${capitalize(fut)} ${m.es}?`
      return `${capitalize(core)}.`
    },
    (fill, kind) => {
      const m = fill['m'] as Word
      if (m.id === 'adv-skoro') return []
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const neg = kind === 'neg' ? 'не ' : ''
      const core = `${pron.ru} ${neg}${budu(pron)} ${v.ru} ${m.ru}`
      return [kind === 'yesno' ? `${capitalize(core)}?` : `${capitalize(core)}.`]
    },
  ),

  // 45. Маркер будущего + дополнение: Сегодня вечером я куплю хлеб —
  // совершенный вид у глаголов с парой (куплю, прочитаю), «буду + инф» у остальных
  tpl('t-fut-obj', 25, 'futuro', ['adv-segodnya-vecherom'], ['aff', 'neg', 'yesno'],
    [free('m', FUT_MARKERS), free('pron', ACTION_PRONOUNS), free('v', PAST_OBJ_VERBS), np('np', OBJ_NOUNS, { dets: 'poss', case: 'acc', detFilter: (d, chosen) => possDetOk(chosen['pron'] as Word | undefined, d), nounFilter: (n, chosen) => verbObjCompatible(chosen['v'] as Word, n) })],
    (fill, kind) => {
      const m = fill['m'] as Word
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const neg = kind === 'neg' ? 'не ' : ''
      const core = `${m.ru} ${pron.ru} ${neg}${futRuOf(v, pron)} ${ruNp(fill, 'np', 'acc')}`
      return kind === 'yesno' ? `${capitalize(core)}?` : `${capitalize(core)}.`
    },
    // alt: обстоятельство времени — в конец: «Завтра я буду мыть наши
    // ножи» → «Я буду мыть наши ножи завтра»; «скоро» не переносим
    (fill, kind) => {
      const m = fill['m'] as Word
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const fut = esFutForm(v.verb?.esInf ?? '', esPersonOf(pron))
      const neg = kind === 'neg' ? 'no ' : ''
      // личное «a» при одушевлённом дополнении (как в t-past-obj)
      const group = esNp(fill, 'np', { massBare: true, barePl: true, wantUn: kind !== 'neg', personalA: verbWithPersonalA(v) })
      const core = `${neg}${fut} ${group} ${m.es}`
      if (kind === 'yesno') return `¿${capitalize(fut)} ${group} ${m.es}?`
      return `${capitalize(core)}.`
    },
    (fill, kind) => {
      const m = fill['m'] as Word
      if (m.id === 'adv-skoro') return []
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const neg = kind === 'neg' ? 'не ' : ''
      const core = `${pron.ru} ${neg}${futRuOf(v, pron)} ${ruNp(fill, 'np', 'acc')} ${m.ru}`
      return [kind === 'yesno' ? `${capitalize(core)}?` : `${capitalize(core)}.`]
    },
  ),

  // 46. У меня будет время — tener в будущем; отрицание: не будет времени
  tpl('t-fut-have', 25, 'futuro', ['adv-segodnya-vecherom'], ['aff', 'neg', 'yesno'],
    [free('m', FUT_MARKERS), free('pron', SUBJECT_PRONOUNS), np('np', ALL_NOUNS, { case: 'nom', nounFilter: (n) => HAVE_PAST_NOUN_IDS.has(n.id) })],
    (fill, kind) => {
      const m = fill['m'] as Word
      const pron = fill['pron'] as Word
      const has = pron.pronoun?.hasForm ?? `у ${pron.pronoun?.gen}`
      const group = ruNp(fill, 'np', 'nom')
      const pl = npNumber(fill, 'np') === 'pl' || (fill['np#noun'] as Word).pluralOnly === true
      const be = pl ? 'будут' : 'будет'
      if (kind === 'neg') return `${capitalize(m.ru)} ${has} не будет ${ruNp(fill, 'np', 'gen')}.`
      return kind === 'yesno' ? `${capitalize(m.ru)} ${has} ${be} ${group}?` : `${capitalize(m.ru)} ${has} ${be} ${group}.`
    },
    (fill, kind) => {
      const m = fill['m'] as Word
      const pron = fill['pron'] as Word
      const fut = esFutForm('tener', esPersonOf(pron))
      const neg = kind === 'neg' ? 'no ' : ''
      const group = kind === 'neg'
        ? esNp(fill, 'np', { bare: true, barePl: true })
        : esNp(fill, 'np', { massBare: true, barePl: true, wantUn: true })
      if (kind === 'yesno') return `¿${capitalize(m.es)} ${neg + fut} ${group}?`
      return `${capitalize(m.es)} ${neg + fut} ${group}.`
    },
    // alt: обстоятельство времени — в конец: «У него будет работа
    // завтра», «Скоро у тебя не будет лекарства» → «У тебя не будет
    // лекарства скоро» звучит хуже — но «завтра»/«сегодня вечером»
    // в конце естественны
    (fill, kind) => {
      const m = fill['m'] as Word
      if (m.id === 'adv-skoro') return []
      const pron = fill['pron'] as Word
      const has = pron.pronoun?.hasForm ?? `у ${pron.pronoun?.gen}`
      if (kind === 'neg') return [`${capitalize(`${has} не будет ${ruNp(fill, 'np', 'gen')} ${m.ru}`)}.`]
      const group = ruNp(fill, 'np', 'nom')
      const pl = npNumber(fill, 'np') === 'pl' || (fill['np#noun'] as Word).pluralOnly === true
      const be = pl ? 'будут' : 'будет'
      const core = `${has} ${be} ${group} ${m.ru}`
      return [kind === 'yesno' ? `${capitalize(core)}?` : `${capitalize(core)}.`]
    },
  ),

  // 46a. Завтра я буду дома — estar в будущем + место: «estaré en casa»
  // → «буду дома» (русское «буду» совпадает с будущим «быть»);
  // en casa — идиома без артикля, остальные места — с артиклем
  tpl('t-fut-place', 25, 'futuro', ['adv-segodnya-vecherom'], ['aff', 'neg', 'yesno'],
    [free('m', FUT_MARKERS), free('pron', SUBJECT_PRONOUNS), np('np', PLACE_NOUNS, { number: 'sg', case: 'prep', nounFilter: goPlaceOk })],
    (fill, kind) => {
      const m = fill['m'] as Word
      const pron = fill['pron'] as Word
      const noun = fill['np#noun'] as Word
      const neg = kind === 'neg' ? 'не ' : ''
      const place = PLACE_PREP_RU[noun.id] ?? `в ${ruNp(fill, 'np', 'prep')}`
      const core = `${m.ru} ${pron.ru} ${neg}${budu(pron)} ${place}`
      return kind === 'yesno' ? `${capitalize(core)}?` : `${capitalize(core)}.`
    },
    // alt: обстоятельство времени — в конец: «Сегодня вечером он будет
    // в театре» → «Он будет в театре сегодня вечером»; «скоро» не переносим
    (fill, kind) => {
      const m = fill['m'] as Word
      const pron = fill['pron'] as Word
      const noun = fill['np#noun'] as Word
      const fut = esFutForm('estar', esPersonOf(pron))
      const neg = kind === 'neg' ? 'no ' : ''
      const place = noun.id === 'n-dom' ? 'casa' : esNp(fill, 'np')
      if (kind === 'yesno') return `¿${capitalize(m.es)} ${neg}${fut} en ${place}?`
      return `${capitalize(m.es)} ${neg}${fut} en ${place}.`
    },
    (fill, kind) => {
      const m = fill['m'] as Word
      if (m.id === 'adv-skoro') return []
      const pron = fill['pron'] as Word
      const noun = fill['np#noun'] as Word
      const neg = kind === 'neg' ? 'не ' : ''
      const place = PLACE_PREP_RU[noun.id] ?? `в ${ruNp(fill, 'np', 'prep')}`
      const core = `${pron.ru} ${neg}${budu(pron)} ${place} ${m.ru}`
      return [kind === 'yesno' ? `${capitalize(core)}?` : `${capitalize(core)}.`]
    },
  ),

  // 46b. Завтра я смогу работать — poder в будущем + инфинитив:
  // «podré descansar» → «смогу отдыхать» (querer в будущем без пары
  // звучит оборванно — только poder; испанский инфинитив полн. глагола)
  tpl('t-fut-poder', 25, 'futuro', ['v-moch', 'adv-segodnya-vecherom'], ['aff', 'neg', 'yesno'],
    [free('m', FUT_MARKERS), free('pron', SUBJECT_PRONOUNS), free('v', FUT_PODER_VERBS)],
    (fill, kind) => {
      const m = fill['m'] as Word
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const neg = kind === 'neg' ? 'не ' : ''
      const moch = futRuOf(getWord('v-moch'), pron)
      const core = `${m.ru} ${pron.ru} ${neg}${moch} ${v.ru}`
      return kind === 'yesno' ? `${capitalize(core)}?` : `${capitalize(core)}.`
    },
    (fill, kind) => {
      const m = fill['m'] as Word
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const fut = esFutForm('poder', esPersonOf(pron))
      const inf = esInfText(v.verb?.esInf) || v.es
      const neg = kind === 'neg' ? 'no ' : ''
      if (kind === 'yesno') return `¿${capitalize(fut)} ${inf} ${m.es}?`
      return `${capitalize(neg + fut)} ${inf} ${m.es}.`
    },
  ),

  // 47. ¿Qué harás mañana? — Что ты будешь делать завтра?
  tpl('t-qw-que-fut', 25, 'futuro', ['v-delat', 'adv-segodnya-vecherom'], ['qw'],
    [free('m', FUT_MARKERS), free('pron', ACTION_PRONOUNS)],
    (fill) => {
      const m = fill['m'] as Word
      const pron = fill['pron'] as Word
      // «скоро» — не в конце: «Что ты скоро будешь делать?» (аудит фраз)
      if (m.id === 'adv-skoro') return capitalize(`что ${pron.ru} скоро ${budu(pron)} делать?`)
      return capitalize(`что ${pron.ru} ${budu(pron)} делать ${m.ru}?`)
    },
    (fill) => {
      const m = fill['m'] as Word
      const pron = fill['pron'] as Word
      const fut = esFutForm('hacer', esPersonOf(pron))
      const skip = pron.es === 'tú'
      return skip ? `¿Qué ${fut} ${m.es}?` : `¿Qué ${fut} ${pron.es} ${m.es}?`
    },
  ),

  // 48. Смотри! / Слушай! — императив без обстоятельства
  tpl('t-imper-bare', 14, 'imperativo', ['ph-dayte'], ['aff'],
    [free('v', IMP_BARE_VERBS)],
    (fill) => capitalize((fill['v'] as Word).verb!.impT!),
    (fill) => esClean(capitalize((fill['v'] as Word).verb!.esImp!)),
  ),

  // 49. Смотри сюда / Не ходи сюда — императив + направление
  tpl('t-imper-place', 14, 'imperativo', ['ph-dayte'], ['aff', 'neg'],
    [free('v', IMP_PLACE_VERBS)],
    (fill, kind) => {
      const v = fill['v'] as Word
      const imp = kind === 'neg' ? (v.verb!.impNegT ?? v.verb!.impT!) : v.verb!.impT!
      return kind === 'neg' ? `Не ${imp} сюда.` : `${capitalize(imp)} сюда.`
    },
    (fill, kind) => {
      const v = fill['v'] as Word
      const pos = v.verb!.esImp!
      const neg = ES_IMP_NEG[v.id] ?? pos
      return kind === 'neg' ? `No ${neg} aquí.` : `${capitalize(pos)} aquí.`
    },
  ),

  // 49a. Смотрите! / Слушайте! — вежливый императив без обстоятельства
  // (зеркало usted-шаблонов VAMOS: к незнакомому, старшему, чиновнику)
  tpl('t-imper-vy-bare', 14, 'imperativo', ['ph-dayte'], ['aff'],
    [free('v', IMP_VY_BARE_VERBS)],
    (fill) => capitalize((fill['v'] as Word).verb!.impVy!),
    (fill) => esClean(capitalize((fill['v'] as Word).verb!.esImpVy!)),
  ),

  // 49b. Смотрите сюда / Не ходите сюда — вежливый императив + направление
  tpl('t-imper-vy-place', 14, 'imperativo', ['ph-dayte'], ['aff', 'neg'],
    [free('v', IMP_VY_PLACE_VERBS)],
    (fill, kind) => {
      const v = fill['v'] as Word
      const imp = kind === 'neg' ? (v.verb!.impNegVy ?? v.verb!.impVy!) : v.verb!.impVy!
      return kind === 'neg' ? `Не ${imp} сюда.` : `${capitalize(imp)} сюда.`
    },
    (fill, kind) => {
      const v = fill['v'] as Word
      const pos = v.verb!.esImpVy!
      const neg = ES_IMP_NEG_VY[v.id] ?? pos
      return kind === 'neg' ? `No ${neg} aquí.` : `${capitalize(pos)} aquí.`
    },
  ),

  // 49c. Положите сюда, пожалуйста / Включите свет, пожалуйста —
  // вежливые бытовые просьбы формулами (зеркало t-pon-place и
  // t-prende-obj VAMOS: pon/prende/apaga → положите/включите/выключите)
  tpl('t-imper-household', 14, 'imperativo', ['ph-polozhite'], ['aff'],
    [free('x', HOUSEHOLD_VY)],
    (fill) => capitalize((fill['x'] as Word).ruAccent || (fill['x'] as Word).ru),
    (fill) => esClean(capitalize((fill['x'] as Word).es)),
  ),

  // 50. Я его люблю — прямое дополнение-местоимение
  tpl('t-pron-obj', 13, 'pronombre objeto', ['p-on', 'v-liubit'], ['aff', 'neg', 'yesno'],
    [free('pron', ACTION_PRONOUNS), free('o', OBJ_PRONOUNS), free('v', OBJ_VERBS)],
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const o = fill['o'] as Word
      const v = fill['v'] as Word
      const verb = ruVerbForm(v, pron)
      const acc = o.pronoun?.acc ?? 'его'
      if (kind === 'neg') return `${capitalize(pron.ru)} ${acc} не ${verb}.`
      if (kind === 'yesno') return `${capitalize(pron.ru)} ${verb} ${acc}?`
      return `${capitalize(pron.ru)} ${verb} ${acc}.`
    },
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const o = fill['o'] as Word
      const v = fill['v'] as Word
      const esV = esVerbForm(v.verb?.esInf ?? v.es, esPersonOf(pron))
      const clitic = OBJ_ES_CLITIC[o.id] ?? 'lo'
      const neg = kind === 'neg' ? 'no ' : ''
      const core = `${neg}${clitic} ${esV}`
      return kind === 'yesno' ? `¿${capitalize(core)}?` : `${capitalize(core)}.`
    },
    // alt: местоимение-дополнение свободно: «Ты его слушаешь» /
    // «Ты слушаешь его», «Он не любит его» / «Он его не любит»
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const o = fill['o'] as Word
      const v = fill['v'] as Word
      const verb = ruVerbForm(v, pron)
      const acc = o.pronoun?.acc ?? 'его'
      if (kind === 'neg') return [`${pron.ru} не ${verb} ${acc}.`]
      return [`${pron.ru} ${acc} ${verb}${kind === 'yesno' ? '?' : '.'}`]
    },
  ),

  // 51. Я никого не знаю — conocer-семантика «знать» с отрицанием
  // alt: порядок слов свободен — «Он не знает никого» тоже верно
  tpl('t-pron-nadie', 13, 'pronombre objeto', ['p-on', 'v-znat'], ['neg'],
    [free('pron', ACTION_PRONOUNS)],
    (fill) => `${capitalize((fill['pron'] as Word).ru)} никого не ${ruVerbForm(getWord('v-znat'), fill['pron'] as Word)}.`,
    (fill) => `${capitalize(`no ${ES_CONOCER[esPersonOf(fill['pron'] as Word)]} a nadie`)}.`,
    (fill) => [`${(fill['pron'] as Word).ru} не ${ruVerbForm(getWord('v-znat'), fill['pron'] as Word)} никого.`],
  ),
  // ==========================================================
  // СТРАНЫ (урок 41): Откуда ты? — Я из России
  // ==========================================================
  tpl('t-pais-de', 41, 'страны', [], ['aff', 'yesno', 'qw'],
    [free('pais', COUNTRIES)],
    (fill, kind) => {
      const pais = fill['pais'] as Word
      if (kind === 'qw') return 'Откуда ты?'
      if (kind === 'yesno') return `Ты из ${pais.sgCases?.gen ?? pais.ru}?`
      return `Я из ${pais.sgCases?.gen ?? pais.ru}.`
    },
    (fill, kind) => {
      const pais = fill['pais'] as Word
      if (kind === 'qw') return '¿De dónde eres?'
      if (kind === 'yesno') return `¿Eres de ${pais.es}?`
      return `Soy de ${pais.es}.`
    },
  ),

  // ==========================================================
  // ВОЛНА 5 (уроки 61–75, P4): точечные дополнения A2.
  // Частотность, времена года, «каждый день», «другой…»,
  // «Где здесь…?», праздники, «уметь», «уже + прошедшее»
  // (русское зеркало perfecto compuesto vamos).
  // ==========================================================

  // Частотность: Я часто читаю; никогда — само отрицание
  // («Я никогда не читаю»): «не» входит в рендер маркера
  tpl('t-freq', 61, 'frecuencia', ['adv-chasto'], ['aff', 'neg', 'yesno'],
    [free('m', ['adv-chasto', 'adv-vsegda', 'adv-inogda', 'adv-redko', 'adv-nikogda'].map(getWord)), free('pron', ACTION_PRONOUNS), free('v', ['v-chitat', 'v-rabotat', 'v-gulyat', 'v-gotovit', 'v-slushat', 'v-smotret'].map(getWord))],
    (fill, kind) => {
      const m = fill['m'] as Word
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const verb = ruVerbForm(v, pron)
      // «никогда» = само по себе отрицание: «Я никогда не читаю» —
      // отдельного отрицания у него нет (и в yesno то же «не»)
      if (m.id === 'adv-nikogda') {
        const core = `${capitalize(pron.ru)} никогда не ${verb}`
        return kind === 'yesno' ? `${core}?` : `${core}.`
      }
      // neg: «не всегда/не часто» перед наречием; «иногда/редко не» —
      // наречие остаётся при глаголе («Иногда я не работаю»)
      if (kind === 'neg') {
        const before = m.id === 'adv-vsegda' || m.id === 'adv-chasto'
        const core = before
          ? `${capitalize(pron.ru)} не ${ruPlain(m)} ${verb}`
          : `${capitalize(ruPlain(m))} ${pron.ru} не ${verb}`
        return `${core}.`
      }
      const core = `${capitalize(pron.ru)} ${ruPlain(m)} ${verb}`
      return kind === 'yesno' ? `${core}?` : `${core}.`
    },
    (fill, kind) => {
      const m = fill['m'] as Word
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const verb = esVerbForm(v.verb?.esInf ?? '', esPersonOf(pron))
      const subj = pron.es === 'yo' || pron.es === 'tú' ? '' : pron.es + ' '
      if (m.id === 'adv-nikogda') {
        const core = `${subj}nunca ${verb}`
        return kind === 'yesno' ? `¿${capitalize(core)}?` : `${capitalize(core)}.`
      }
      if (kind === 'neg') {
        const before = m.id === 'adv-vsegda' || m.id === 'adv-chasto'
        const core = before
          ? capitalize(`${subj}no ${verb} ${m.es}`)
          : `${capitalize(m.es)} ${subj}no ${verb}`
        return `${core}.`
      }
      const core = `${m.es} ${subj}${verb}`
      return kind === 'yesno' ? `¿${capitalize(core)}?` : `${capitalize(core)}.`
    },
  ),

  // Времена года: Летом жарко, Зимой идёт снег — предикативы
  // урока 12 (жарко/холодно/тепло) + сезонные наречия
  tpl('t-seasons', 62, 'estaciones', ['n-leto'], ['aff'],
    [free('m', ['n-leto', 'n-zima', 'n-vesna', 'n-osen'].map(getWord)), free('x', ['adv-kholodno', 'adv-zharko', 'adv-teplo'].map(getWord))],
    (fill) => capitalize(`${SEASON_RU[(fill['m'] as Word).id] ?? (fill['m'] as Word).ru} ${(fill['x'] as Word).ru}.`),
    (fill) => capitalize(`En ${esBase(fill['m'] as Word)} ${(fill['x'] as Word).es}.`),
  ),

  // Каждый день: Я каждый день работаю
  tpl('t-kazhdyy-den', 65, 'frecuencia', ['a-kazhdyy'], ['aff', 'neg', 'yesno'],
    [free('pron', ACTION_PRONOUNS), free('v', ['v-chitat', 'v-rabotat', 'v-gulyat', 'v-gotovit', 'v-pisat', 'v-zvonit'].map(getWord))],
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const verb = ruVerbForm(v, pron)
      if (kind === 'neg') return `${capitalize(pron.ru)} не ${verb} каждый день.`
      const core = `${pron.ru} каждый день ${verb}`
      return kind === 'yesno' ? `${capitalize(core)}?` : `${capitalize(core)}.`
    },
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const verb = esVerbForm(v.verb?.esInf ?? '', esPersonOf(pron))
      const subj = pron.es === 'yo' || pron.es === 'tú' ? '' : pron.es + ' '
      if (kind === 'neg') return `${subj}no ${verb} cada día.`
      return kind === 'yesno' ? `¿Cada día ${verb}?` : `Cada día ${subj}${verb}.`
    },
  ),

  // Мне нужен другой адрес / другая сумка — другой + выживание
  tpl('t-drugoy-need', 65, 'querer y poder', ['a-drugoy'], ['aff', 'neg'],
    [free('pron', ACTION_PRONOUNS), np('np', ['n-adres', 'n-vrach', 'n-taxi', 'n-bilet', 'n-maleta', 'n-pasaporte', 'n-kluch', 'n-sumka', 'n-telefon'].map(getWord), { number: 'sg', dets: 'none', case: 'nom' })],
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const noun = fill['np#noun'] as Word
      const drugoy = getWord('a-drugoy')
      const g = noun.gender ?? 'm'
      const form = drugoy.adj![g === 'f' ? 'f' : g === 'n' ? 'n' : 'm']
      const need = g === 'f' ? 'нужна' : g === 'n' ? 'нужно' : 'нужен'
      const neg = kind === 'neg' ? 'не ' : ''
      return `${capitalize(pron.pronoun?.dat ?? 'мне')} ${neg}${need} ${form} ${ruPlain(noun)}.`
    },
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const noun = fill['np#noun'] as Word
      const g = esGenderOf(noun)
      const otro = g === 'f' ? 'otra' : 'otro'
      const neg = kind === 'neg' ? 'no ' : ''
      return `${capitalize(neg + esNecesitar(pron))} ${otro} ${esNounWord(noun, 'sg')}.`
    },
  ),

  // Где здесь банк? — «где здесь + место» (неопределённый артикль)
  tpl('t-donde-hay-aqui', 65, 'preguntas', ['n-gostinitsa'], ['qw'],
    [np('np', ['n-gostinitsa', 'n-bank', 'n-bankomat', 'n-apteka', 'n-kafe', 'n-magazin', 'n-kassa'].map(getWord), { number: 'sg', dets: 'none', case: 'nom' })],
    (fill) => `Где здесь ${ruPlain(fill['np#noun'] as Word)}?`,
    (fill) => {
      const noun = fill['np#noun'] as Word
      const g = esGenderOf(noun)
      return `¿Dónde hay ${esUn(g)} ${esNounWord(noun, 'sg')} aquí?`
    },
  ),

  // Праздники — формулы-поздравления
  tpl('t-novyy-god', 66, 'fiestas', ['n-novyy-god'], ['aff'],
    [],
    () => 'С Новым годом!',
    () => '¡Feliz Año Nuevo!',
  ),
  tpl('t-cumple', 66, 'fiestas', ['n-den-rozhdeniya'], ['aff'],
    [],
    () => 'С днём рождения!',
    () => '¡Feliz cumpleaños!',
  ),
  tpl('t-zhelat', 66, 'fiestas', ['n-schastye'], ['aff'],
    [],
    () => 'Я желаю тебе счастья и здоровья!',
    () => '¡Te deseo felicidad y salud!',
  ),

  // Я умею читать — уметь + инфинитив (все некарточные инфинитивы)
  tpl('t-umet', 63, 'querer y poder', ['v-umet'], ['aff', 'neg', 'yesno'],
    [free('pron', ACTION_PRONOUNS), free('v', INFINITIVE_VERBS)],
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const umet = getWord('v-umet')
      const neg = kind === 'neg' ? 'не ' : ''
      const core = `${pron.ru} ${neg}${ruVerbForm(umet, pron)} ${v.ru}`
      return kind === 'yesno' ? `${capitalize(core)}?` : `${capitalize(core)}.`
    },
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const saber = esVerbForm('saber', esPersonOf(pron))
      const neg = kind === 'neg' ? 'no ' : ''
      const core = `${neg}${saber} ${esInfText(v.verb?.esInf)}`
      return kind === 'yesno' ? `¿${capitalize(core)}?` : `${capitalize(core)}.`
    },
  ),

  // Я уже купил хлеб / Я ещё не читал книгу — «уже + прошедшее»,
  // русское зеркало perfecto compuesto (урок 74 vamos)
  tpl('t-past-uzhe', 61, 'pasado', ['adv-uzhe'], ['aff', 'neg', 'yesno'],
    [free('pron', ACTION_PRONOUNS), free('v', PAST_OBJ_VERBS), np('np', OBJ_NOUNS, { dets: 'poss', case: 'acc', detFilter: (d, chosen) => possDetOk(chosen['pron'] as Word | undefined, d), nounFilter: (n, chosen) => verbObjCompatible(chosen['v'] as Word, n) })],
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      if (kind === 'neg') return `${capitalize(pron.ru)} ещё не ${ruPastOf(v, pron)} ${ruNp(fill, 'np', 'acc')}.`
      const core = `${pron.ru} уже ${ruPastOf(v, pron)} ${ruNp(fill, 'np', 'acc')}`
      return kind === 'yesno' ? `${capitalize(core)}?` : `${capitalize(core)}.`
    },
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const past = esPastForm(v.verb?.esInf ?? '', esPersonOf(pron))
      // личное «a» при одушевлённом дополнении (как в t-past-obj)
      const group = esNp(fill, 'np', { massBare: true, barePl: true, wantUn: kind !== 'neg', personalA: verbWithPersonalA(v) })
      if (kind === 'neg') return `Todavía no ${past} ${group}.`
      return kind === 'yesno' ? `¿Ya ${past} ${group}?` : `Ya ${past} ${group}.`
    },
  ),

  // ==========================================================
  // ВОЛНА 6 (уроки 76–77, P4): календарь — «Который час?»,
  // «Сейчас три часа», дни недели, месяцы, градусы — и
  // разговорные конструкции: «Надо/должен работать», «Я тоже»,
  // «Куда ты идёшь?», «Где можно купить…?», «В магазине есть…?»,
  // «Мне бы два кофе», существительное-подлежащее, «Вчера я был
  // дома», «Я еду в Мексику», императив открывать/закрывать.
  // ==========================================================

  // Который час? — фиксированный вопрос (часы — урок 10)
  tpl('t-que-hora-es', 77, 'números', ['n-chas'], ['qw'],
    [],
    () => 'Который час?',
    () => '¿Qué hora es?',
  ),

  // Сейчас три часа — часы числом (1–10; «Son las tres»)
  tpl('t-son-las-num', 77, 'números', ['n-chas'], ['aff'],
    [free('num', NUMS_1_10)],
    (fill) => {
      const num = fill['num'] as Word
      const chas = getWord('n-chas')
      return capitalize(`Сейчас ${ruNumberNoun(num, chas, num.numValue ?? 1)}.`)
    },
    (fill) => {
      const num = fill['num'] as Word
      // один час — Es la una (единственное исключение), дальше Son las…
      if ((num.numValue ?? 1) === 1) return 'Es la una.'
      return `Son las ${num.es}.`
    },
  ),

  // Сегодня пять градусов / Сегодня минус пять градусов — погода числом
  tpl('t-hace-grados', 77, 'clima', ['n-gradus'], ['aff', 'neg'],
    [free('num', NUMS_1_10)],
    (fill, kind) => {
      const num = fill['num'] as Word
      const gradus = getWord('n-gradus')
      const minus = kind === 'neg' ? 'минус ' : ''
      return capitalize(`Сегодня ${minus}${ruNumberNoun(num, gradus, num.numValue ?? 1)}.`)
    },
    (fill, kind) => {
      const num = fill['num'] as Word
      const bajoCero = kind === 'neg' ? ' bajo cero' : ''
      return `Hoy hace ${num.es} grados${bajoCero}.`
    },
  ),

  // Это стоит пять песо / рублей — цена числом (песо и рубль — урок 13)
  tpl('t-stoit-num', 22, 'precios', ['v-stoit'], ['aff'],
    [free('num', NUMS_2_10), free('n', ['n-peso', 'n-rubli'].map(getWord))],
    (fill) => {
      const num = fill['num'] as Word
      const n = fill['n'] as Word
      return capitalize(`Это стоит ${ruNumberNoun(num, n, num.numValue ?? 2)}.`)
    },
    (fill) => {
      const num = fill['num'] as Word
      const n = fill['n'] as Word
      return `Cuesta ${num.es} ${esNounWord(n, 'pl')}.`
    },
  ),

  // Сегодня понедельник — календарный день
  tpl('t-hoy-es-dia', 76, 'números', ['n-ponedelnik'], ['aff'],
    [np('np', DAYS_ALL, { number: 'sg', dets: 'none', case: 'nom' })],
    (fill) => capitalize(`Сегодня ${ruPlain(fill['np#noun'] as Word)}.`),
    (fill) => capitalize(`Hoy es ${esBase(fill['np#noun'] as Word)}.`),
  ),

  // В понедельник я работаю — день недели + дело
  tpl('t-dia-rabota', 76, 'números', ['n-ponedelnik'], ['aff', 'neg', 'yesno'],
    [free('pron', ACTION_PRONOUNS), np('np', DAYS_ALL, { number: 'sg', dets: 'none', case: 'acc' }), free('v', DAY_ACTION_VERBS)],
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const neg = kind === 'neg' ? 'не ' : ''
      const core = `В ${ruNp(fill, 'np', 'acc')} ${pron.ru} ${neg}${ruVerbForm(v, pron)}`
      return kind === 'yesno' ? `${capitalize(core)}?` : `${capitalize(core)}.`
    },
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const verb = esVerbForm(v.verb?.esInf ?? '', esPersonOf(pron))
      const subj = pron.es === 'yo' || pron.es === 'tú' ? '' : pron.es + ' '
      const neg = kind === 'neg' ? 'no ' : ''
      const core = `${neg}${verb} ${subj}${esBase(fill['np#noun'] as Word)}`.trim()
      return kind === 'yesno' ? `¿${capitalize(core)}?` : `${capitalize(core)}.`
    },
  ),

  // По вторникам я не работаю — повторяемость через «по + дат.мн.»
  tpl('t-po-vtornikam', 76, 'números', ['n-vtornik'], ['aff', 'neg'],
    [free('pron', ACTION_PRONOUNS), np('np', DAYS_ALL, { number: 'pl', dets: 'none', case: 'dat' }), free('v', DAY_ACTION_VERBS)],
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const neg = kind === 'neg' ? 'не ' : ''
      const core = `По ${ruNp(fill, 'np', 'dat')} ${pron.ru} ${neg}${ruVerbForm(v, pron)}`
      return `${capitalize(core)}.`
    },
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const verb = esVerbForm(v.verb?.esInf ?? '', esPersonOf(pron))
      const subj = pron.es === 'yo' || pron.es === 'tú' ? '' : pron.es + ' '
      const neg = kind === 'neg' ? 'no ' : ''
      const base = esBase(fill['np#noun'] as Word)
      // испанские дни на -es не меняются во мн.ч. (los martes, los miércoles),
      // меняются только sábado → sábados и domingo → domingos
      const pluralEs = ES_DAY_PLURAL[base] ?? esPlural(base)
      return `${capitalize(neg + verb)} ${subj}los ${pluralEs}.`
    },
  ),

  // Мой день рождения в мае — месяц
  tpl('t-cumple-mes', 77, 'números', ['n-yanvar'], ['aff'],
    [np('np', MONTHS_ALL, { number: 'sg', dets: 'none', case: 'prep' })],
    (fill) => capitalize(`Мой день рождения в ${ruNp(fill, 'np', 'prep')}.`),
    (fill) => capitalize(`Mi cumpleaños es en ${esBase(fill['np#noun'] as Word)}.`),
  ),

  // В январе холодно — месяц + предикатив погоды (урок 12)
  tpl('t-v-mes', 77, 'clima', ['n-yanvar'], ['aff'],
    [np('np', MONTHS_ALL, { number: 'sg', dets: 'none', case: 'prep' }), free('x', ['adv-kholodno', 'adv-zharko', 'adv-teplo'].map(getWord))],
    (fill) => capitalize(`В ${ruNp(fill, 'np', 'prep')} ${(fill['x'] as Word).ru}.`),
    (fill) => capitalize(`En ${esBase(fill['np#noun'] as Word)} ${(fill['x'] as Word).es}.`),
  ),

  // Надо работать — безличная модальность (зеркало hay que)
  tpl('t-nuzho-inf', 11, 'querer y poder', ['adv-nuzhno'], ['aff', 'neg'],
    [free('v', MUST_INF_VERBS)],
    (fill, kind) => {
      const v = fill['v'] as Word
      const neg = kind === 'neg' ? 'Не надо ' : 'Надо '
      return capitalize(`${neg}${v.ru}.`)
    },
    (fill, kind) => {
      const v = fill['v'] as Word
      const neg = kind === 'neg' ? 'No hay que ' : 'Hay que '
      return capitalize(`${neg}${esInfText(v.verb?.esInf)}.`)
    },
  ),

  // Я должен работать — «должен/должна/должны» + tener que
  tpl('t-dolzhen-inf', 76, 'querer y poder', ['adv-dolzhen'], ['aff', 'neg'],
    [free('pron', ACTION_PRONOUNS), free('v', MUST_INF_VERBS)],
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      // род: ella — должна, nosotros/ustedes — должны, остальные — должен
      const form = pron.es === 'ella' ? 'должна' : (pron.es === 'nosotros' || pron.es === 'ustedes') ? 'должны' : 'должен'
      const neg = kind === 'neg' ? 'не ' : ''
      const core = `${pron.ru} ${neg}${form} ${v.ru}`
      return `${capitalize(core)}.`
    },
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const have = esHave(pron)
      const neg = kind === 'neg' ? 'no ' : ''
      const core = `${neg}${have} que ${esInfText(v.verb?.esInf)}`
      return `${capitalize(core)}.`
    },
  ),

  // Я собираюсь работать — «собираюсь + инфинитив» (зеркало ir a)
  tpl('t-voy-a-inf', 8, 'futuro', ['v-idti'], ['aff', 'neg', 'yesno'],
    [free('pron', ACTION_PRONOUNS), free('v', ['v-rabotat', 'v-chitat', 'v-gotovit', 'v-gulyat', 'v-otdykhat', 'v-pisat', 'v-zvonit'].map(getWord))],
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const form = SOBIRAYUS_FORMS[pron.pronoun?.person ?? '1s'] ?? 'собираюсь'
      const neg = kind === 'neg' ? 'не ' : ''
      const core = `${pron.ru} ${neg}${form} ${v.ru}`
      return kind === 'yesno' ? `${capitalize(core)}?` : `${capitalize(core)}.`
    },
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const voy = esVerbForm('ir', esPersonOf(pron))
      const neg = kind === 'neg' ? 'no ' : ''
      const core = `${neg}${voy} a ${esInfText(v.verb?.esInf)}`
      return kind === 'yesno' ? `¿${capitalize(core)}?` : `${capitalize(core)}.`
    },
  ),

  // Мне нравится читать — gustar + инфинитив
  tpl('t-like-inf', 13, 'querer y poder', ['v-nravitsya'], ['aff', 'neg'],
    [free('pron', ACTION_PRONOUNS), free('v', INFINITIVE_VERBS)],
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const neg = kind === 'neg' ? 'не ' : ''
      return `${capitalize(pron.pronoun?.dat ?? 'мне')} ${neg}нравится ${v.ru}.`
    },
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const dat = ES_DAT_PRON[pron.es] ?? 'me'
      const neg = kind === 'neg' ? 'No ' : ''
      return `${capitalize(dat)} gusta ${esInfText(v.verb?.esInf)}.`
    },
  ),

  // Сейчас я работаю — «сейчас + настоящее»
  tpl('t-seychas-v', 2, 'verbo + objeto', ['adv-seychas'], ['aff'],
    [free('pron', ACTION_PRONOUNS), free('v', ['v-rabotat', 'v-chitat', 'v-gotovit', 'v-gulyat', 'v-slushat', 'v-smotret'].map(getWord))],
    (fill) => {
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      return capitalize(`Сейчас ${pron.ru} ${ruVerbForm(v, pron)}.`)
    },
    (fill) => {
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const verb = esVerbForm(v.verb?.esInf ?? '', esPersonOf(pron))
      const subj = pron.es === 'yo' || pron.es === 'tú' ? '' : pron.es + ' '
      return capitalize(`Ahora ${subj}${verb}.`)
    },
  ),

  // Я тоже работаю / Я тоже не работаю — тоже ↔ también/tampoco
  tpl('t-tozhe-v', 76, 'frecuencia', ['adv-tozhe'], ['aff', 'neg'],
    [free('pron', ACTION_PRONOUNS), free('v', ['v-rabotat', 'v-chitat', 'v-gotovit', 'v-gulyat'].map(getWord))],
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const neg = kind === 'neg' ? 'не ' : ''
      return `${capitalize(pron.ru)} тоже ${neg}${ruVerbForm(v, pron)}.`
    },
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const verb = esVerbForm(v.verb?.esInf ?? '', esPersonOf(pron))
      // «тоже не» по-испански — tampoco («Yo también no» не говорят)
      const marker = kind === 'neg' ? 'tampoco' : 'también'
      return `${capitalize(pron.es)} ${marker} ${verb}.`
    },
  ),

  // У вас есть хлеб? — вопрос продавцу с дополнением
  tpl('t-u-vas-est-np', 14, 'café y tienda', ['ph-u-vas-est'], ['aff'],
    [np('np', ['n-khleb', 'n-voda', 'n-moloko', 'n-kofe', 'n-chay', 'n-jugo-rus', 'n-kefir', 'n-menu', 'n-bilet', 'n-sakhar'].map(getWord), { number: 'sg', dets: 'none', case: 'nom' })],
    (fill) => capitalize(`У вас есть ${ruPlain(fill['np#noun'] as Word)}?`),
    (fill) => `¿Tienen ${esNounWord(fill['np#noun'] as Word, 'sg')}?`,
  ),

  // В магазине есть хлеб? — «есть» в месте (зеркало hay)
  tpl('t-hay-en-place', 7, 'café y tienda', ['prep-v'], ['aff', 'neg', 'yesno'],
    [np('np', ['n-magazin', 'n-supermercado', 'n-bodega', 'n-pekarnya', 'n-apteka', 'n-kafe'].map(getWord), { number: 'sg', dets: 'none', case: 'prep' }), np('np2', ['n-khleb', 'n-voda', 'n-moloko', 'n-kofe', 'n-chay', 'n-helado', 'n-borsch', 'n-blin'].map(getWord), { number: 'sg', dets: 'none', case: 'nom' })],
    (fill, kind) => {
      const place = fill['np#noun'] as Word
      const loc = PLACE_PREP_RU[place.id] ?? `в ${ruNp(fill, 'np', 'prep')}`
      if (kind === 'neg') return capitalize(`${loc} нет ${ruNp(fill, 'np2', 'gen')}.`)
      const core = `${loc} есть ${ruPlain(fill['np2#noun'] as Word)}`
      return kind === 'yesno' ? `${capitalize(core)}?` : `${capitalize(core)}.`
    },
    (fill, kind) => {
      const food = esNp(fill, 'np2', { massBare: true })
      const place = esNp(fill, 'np')
      if (kind === 'neg') return `No hay ${food} en ${place}.`
      const core = `Hay ${food} en ${place}`
      return kind === 'yesno' ? `¿${capitalize(core)}?` : `${capitalize(core)}.`
    },
  ),

  // Куда ты идёшь? — направление (не «где»)
  tpl('t-adonde', 8, 'preguntas', ['v-idti'], ['qw'],
    [free('v', ['v-idti', 'v-ekhat'].map(getWord))],
    (fill) => `Куда ты ${(fill['v'] as Word).verb?.forms['2s']}?`,
    (fill) => `¿Adónde ${esVerbForm('ir', '2s')}?`,
  ),

  // Где можно купить хлеб? — «где можно + инфинитив»
  tpl('t-donde-comprar', 14, 'preguntas', ['v-pokupat'], ['qw'],
    [free('v', ['v-pokupat', 'v-nahodit'].map(getWord)), np('np', ['n-khleb', 'n-voda', 'n-moloko', 'n-mango', 'n-kefir', 'n-borsch'].map(getWord), { number: 'sg', dets: 'none', case: 'acc' })],
    (fill) => `Где можно ${(fill['v'] as Word).ru} ${ruNp(fill, 'np', 'acc')}?`,
    (fill) => `¿Dónde puedo ${(fill['v'] as Word).verb?.esInf} ${esNp(fill, 'np', { massBare: true })}?`,
  ),

  // Мне бы два кофе — заказ с числом
  tpl('t-mne-by-num', 14, 'café y tienda', ['ph-mne-by'], ['aff'],
    [free('num', NUMS_2_10), np('np', CAFE_NOUNS, { number: 'sg', dets: 'none', case: 'acc', nounFilter: (n) => (!n.singularOnly && !n.pluralOnly) || n.id === 'n-kofe' || n.id === 'n-chay' })],
    (fill) => {
      const num = fill['num'] as Word
      const noun = fill['np#noun'] as Word
      return capitalize(`Мне бы ${ruNumberNoun(num, noun, num.numValue ?? 2)}.`)
    },
    (fill) => {
      const num = fill['num'] as Word
      const noun = fill['np#noun'] as Word
      return `Me gustaría ${num.es} ${esNounWord(noun, 'pl')}.`
    },
  ),

  // Это мой первый день — порядковые (урок 40)
  tpl('t-pervyy', 40, 'adjetivos', ['a-primero-rus'], ['aff'],
    [free('ord', ['a-primero-rus', 'a-segundo-rus', 'a-tercero-rus', 'a-ultimo-rus'].map(getWord)), np('np', ['n-den', 'n-leccion', 'n-mesyats', 'n-vacaciones'].map(getWord), { dets: POSS, case: 'nom', detFilter: (d) => d.id !== 'det-etot' })],
    (fill) => {
      const ord = fill['ord'] as Word
      const noun = fill['np#noun'] as Word
      const pl = !!noun.pluralOnly || !!noun.plCases
      const g = noun.gender ?? 'm'
      const det = pl ? 'мои' : g === 'f' ? 'моя' : g === 'n' ? 'моё' : 'мой'
      const form = ord.adj![pl ? 'pl' : g === 'f' ? 'f' : g === 'n' ? 'n' : 'm']
      return `Это ${det} ${form} ${ruPlain(noun)}.`
    },
    (fill) => {
      const ord = fill['ord'] as Word
      const noun = fill['np#noun'] as Word
      const pl = !!noun.pluralOnly || !!noun.plCases
      const g = esGenderOf(noun)
      const ordEs = g === 'f' ? (ord.esF ?? ord.es) : ord.es === 'primero' ? 'primer' : ord.es
      return capitalize(`Es mi ${ordEs} ${esNounWord(noun, pl ? 'pl' : 'sg')}.`)
    },
  ),

  // Книга на столе — вещь и её место (находится)
  tpl('t-np-na-meste', 53, 'verbo + lugar', ['n-stol'], ['aff', 'neg', 'yesno'],
    [np('np', ['n-kniga', 'n-telefon', 'n-koshelek', 'n-podushka', 'n-maleta', 'n-chashka'].map(getWord), { number: 'sg', dets: 'none', case: 'nom' }), np('np2', ['n-stol', 'n-stul', 'n-krovat', 'n-suelo', 'n-komnata', 'n-kuhnya'].map(getWord), { number: 'sg', dets: 'none', case: 'prep' })],
    (fill, kind) => {
      const place = fill['np2#noun'] as Word
      const loc = PLACE_PREP_RU[place.id] ?? `в ${ruNp(fill, 'np2', 'prep')}`
      const neg = kind === 'neg' ? 'не ' : ''
      const core = `${ruPlain(fill['np#noun'] as Word)} ${neg}${loc}`
      return kind === 'yesno' ? `${capitalize(core)}?` : `${capitalize(core)}.`
    },
    (fill, kind) => {
      const estar = esNumberOf(fill, 'np') === 'pl' ? 'están' : 'está'
      const neg = kind === 'neg' ? 'no ' : ''
      const core = `${esNp(fill, 'np')} ${neg}${estar} en ${esNp(fill, 'np2')}`
      return kind === 'yesno' ? `¿${capitalize(core)}?` : `${capitalize(core)}.`
    },
  ),

  // Мой папа — врач — существительное-подлежащее + профессия того же рода
  tpl('t-np-prof', 3, 'presentación', ['n-papa'], ['aff', 'neg', 'yesno'],
    [np('np', ['n-papa', 'n-mama', 'n-brat', 'n-sestra', 'n-muzh', 'n-zhena', 'n-drug', 'n-podruga', 'n-muzhchina', 'n-zhenshchina'].map(getWord), { number: 'sg', dets: 'none', case: 'nom' }), np('n2', PROFS_DAVAI, { number: 'sg', dets: 'none', case: 'nom', nounFilter: (n, chosen) => ((chosen['np#noun'] as Word | undefined)?.gender ?? 'm') === n.gender })],
    (fill, kind) => {
      const np = ruPlain(fill['np#noun'] as Word)
      const prof = fill['n2#noun'] as Word
      // «работает врачом» — творительный профессии (тема Instrumental),
      // вместо тире: плитка «—» не слово и в цветном режиме осталась бы серой
      const profInstr = ruNounForm(prof, 'instr', 'sg')
      const neg = kind === 'neg' ? 'не ' : ''
      const core = `${np} ${neg}работает ${profInstr}`
      return kind === 'yesno' ? `${capitalize(core)}?` : `${capitalize(core)}.`
    },
    (fill, kind) => {
      const np = esNp(fill, 'np')
      const prof = esNounWord(fill['n2#noun'] as Word, 'sg')
      const neg = kind === 'neg' ? 'no ' : ''
      const core = `${np} ${neg}trabaja de ${prof}`
      return kind === 'yesno' ? `¿${capitalize(core)}?` : `${capitalize(core)}.`
    },
  ),

  // Мама читает книгу — существительное-подлежащее + глагол + дополнение
  tpl('t-np-v-obj', 8, 'verbo + objeto', ['v-chitat'], ['aff', 'neg', 'yesno'],
    [np('np', ['n-mama', 'n-papa', 'n-brat', 'n-sestra', 'n-drug', 'n-podruga', 'n-perro', 'n-gato', 'n-rebenok', 'n-muzhchina', 'n-zhenshchina'].map(getWord), { number: 'sg', dets: 'none', case: 'nom' }), free('v', ['v-chitat', 'v-pisat', 'v-gotovit', 'v-est', 'v-pit', 'v-slushat', 'v-smotret', 'v-liubit'].map(getWord)), np('o', OBJ_NOUNS, { dets: 'none', case: 'acc', nounFilter: (n, chosen) => verbObjCompatible(chosen['v'] as Word, n) })],
    (fill, kind) => {
      const subj = ruPlain(fill['np#noun'] as Word)
      const v = fill['v'] as Word
      const neg = kind === 'neg' ? 'не ' : ''
      const core = `${capitalize(subj)} ${neg}${v.verb?.forms['3s']} ${ruNp(fill, 'o', 'acc')}`
      return kind === 'yesno' ? `${core}?` : `${core}.`
    },
    (fill, kind) => {
      const subj = esNp(fill, 'np')
      const v = fill['v'] as Word
      const verb = esVerbForm(v.verb?.esInf ?? '', '3s')
      const neg = kind === 'neg' ? 'no ' : ''
      // «любит» + лицо — личное «a» (Quiere a la familia), как в t-verb-obj
      const core = `${capitalize(subj)} ${neg}${verb} ${esNp(fill, 'o', { massBare: true, personalA: verbWithPersonalA(v) })}`
      return kind === 'yesno' ? `¿${core}?` : `${core}.`
    },
  ),

  // Вчера я был дома — estar в прошедшем с местом
  tpl('t-past-byil-place', 15, 'pasado', ['adv-vchera-vecherom'], ['aff', 'neg', 'yesno'],
    [free('m', PAST_MARKERS), free('pron', SUBJECT_PRONOUNS), np('np', ['n-dom', 'n-rabota', 'n-magazin', 'n-kafe', 'n-restoran', 'n-gostinitsa', 'n-bolnitsa'].map(getWord), { number: 'sg', dets: 'none', case: 'prep' })],
    (fill, kind) => {
      const m = fill['m'] as Word
      const pron = fill['pron'] as Word
      const place = fill['np#noun'] as Word
      const loc = PLACE_PREP_RU[place.id] ?? `в ${ruNp(fill, 'np', 'prep')}`
      const g = pron.pronoun?.impliedGender ?? 'm'
      const num = pron.pronoun?.impliedNumber ?? 'sg'
      const was = num === 'pl' ? 'были' : g === 'f' ? 'была' : 'был'
      const neg = kind === 'neg' ? 'не ' : ''
      const core = `${m.ru} ${pron.ru} ${neg}${was} ${loc}`
      return kind === 'yesno' ? `${capitalize(core)}?` : `${capitalize(core)}.`
    },
    (fill, kind) => {
      const m = fill['m'] as Word
      const pron = fill['pron'] as Word
      const estuve = esPastForm('estar', esPersonOf(pron))
      const neg = kind === 'neg' ? 'no ' : ''
      if (kind === 'yesno') return `¿${capitalize(estuve)} en ${esNp(fill, 'np')} ${m.es}?`
      return `${capitalize(neg + estuve)} en ${esNp(fill, 'np')} ${m.es}.`
    },
  ),

  // Я еду в Мексику — движение в страну
  tpl('t-voy-a-pais', 41, 'страны', ['n-mexico'], ['aff', 'yesno'],
    [free('pron', ACTION_PRONOUNS), free('v', ['v-idti', 'v-ekhat'].map(getWord)), free('pais', COUNTRIES)],
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const pais = fill['pais'] as Word
      const core = `${pron.ru} ${ruVerbForm(v, pron)} в ${ruNounForm(pais, 'acc', 'sg')}`
      return kind === 'yesno' ? `${capitalize(core)}?` : `${capitalize(core)}.`
    },
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const pais = fill['pais'] as Word
      const inf = (v.verb?.esInf ?? 'ir').split(' (')[0]
      const voy = esVerbForm(inf, esPersonOf(pron))
      const core = `${voy} a ${esBase(pais)}`
      return kind === 'yesno' ? `¿${capitalize(core)}?` : `${capitalize(core)}.`
    },
  ),

  // Дайте, пожалуйста, мою сумку — вежливая просьба с вещью
  tpl('t-dayte-np', 14, 'imperativo', ['ph-dayte'], ['aff'],
    [np('np', ['n-sumka', 'n-telefon', 'n-pasaporte', 'n-koshelek', 'n-maleta', 'n-chek'].map(getWord), { dets: POSS, case: 'acc', detFilter: (d) => d.id === 'det-moy' })],
    (fill) => capitalize(`Дайте, пожалуйста, ${ruNp(fill, 'np', 'acc')}.`),
    (fill) => capitalize(`Deme ${esNp(fill, 'np')}, por favor.`),
  ),

  // Какая сегодня погода? — вопрос о погоде
  tpl('t-kakaya-pogoda', 12, 'clima', ['n-pogoda'], ['qw'],
    [],
    () => 'Какая сегодня погода?',
    () => '¿Qué tiempo hace hoy?',
  ),

  // Откройте книгу / Закройте дверь — императив новых глаголов (урок 63)
  tpl('t-imper-abrir', 63, 'imperativo', ['v-otkryvat'], ['aff', 'neg'],
    [free('v', ['v-otkryvat', 'v-zakryvat'].map(getWord)), np('np', ['n-kniga', 'n-dver', 'n-okno', 'n-shkaf'].map(getWord), { number: 'sg', dets: 'none', case: 'acc' })],
    (fill, kind) => {
      const v = fill['v'] as Word
      const neg = kind === 'neg' ? 'Не ' : ''
      return capitalize(`${neg}${v.verb?.impVy ?? v.ru} ${ruNp(fill, 'np', 'acc')}.`)
    },
    (fill, kind) => {
      const v = fill['v'] as Word
      const neg = kind === 'neg' ? 'No ' : ''
      return capitalize(`${neg}${v.verb?.esImpVy ?? v.verb?.esInf} ${esNp(fill, 'np')}.`)
    },
  ),

  // ==========================================================
  // ВОЛНА 7 — паритет с vamos (запрос пользователя: «профессии с
  // ser/adj, неодушевлённые подлежащие, манера императива, nublado
  // и др.»). Зеркала: t-noun-ser-prof, t-noun-v-do-adj,
  // t-noun-v-person, t-noun-estar-place (neg/yesno), t-pron-v-manner,
  // t-imp-manner, t-esta-nublado, t-tiempo-bueno, t-hace-clima
  // (neg/yesno), t-llueve-nieva (neg/yesno), t-hace-tiempo,
  // t-qw-cuando, t-qw-porque, t-qw-quien, t-qw-como-estar,
  // t-qw-que-duele, t-pron-adv-no-v, t-pron-v-adverb/nunca (t-freq)
  // ===================================================
  // Папа — врач: ser с профессией, тире (зеркало t-noun-ser-prof).
  // «—» — не плитка: stripPunct вырезает тире из плиток сборки
  // (раньше тире-плитка была серой — жалоба волны 6, теперь корректно)
  tpl('t-np-prof-ser', 3, 'presentación', ['n-vrach'], ['aff', 'neg', 'yesno'],
    [np('np', ['n-papa', 'n-mama', 'n-brat', 'n-sestra', 'n-muzh', 'n-zhena', 'n-drug', 'n-podruga', 'n-muzhchina', 'n-zhenshchina', 'n-abuelo', 'n-abuela'].map(getWord), { number: 'sg', dets: 'none', case: 'nom' }), np('n2', PROFS_DAVAI, { number: 'sg', dets: 'none', case: 'nom', nounFilter: (n, chosen) => n.gender === 'm' || ((chosen['np#noun'] as Word | undefined)?.gender ?? 'm') === 'f' })],
    (fill, kind) => {
      const subj = ruPlain(fill['np#noun'] as Word)
      const prof = ruPlain(fill['n2#noun'] as Word)
      if (kind === 'neg') return `${capitalize(subj)} не ${prof}.`
      return kind === 'yesno' ? `${capitalize(subj)} — ${prof}?` : `${capitalize(subj)} — ${prof}.`
    },
    (fill, kind) => {
      const subj = capitalize(esNp(fill, 'np'))
      const prof = esNounWord(fill['n2#noun'] as Word, 'sg')
      if (kind === 'neg') return `${subj} no es ${prof}.`
      return kind === 'yesno' ? `¿${subj} es ${prof}?` : `${subj} es ${prof}.`
    },
  ),

  // Мама читает интересную книгу — сущ.-подлежащее + глагол +
  // дополнение с прилагательным (зеркало t-noun-v-do-adj);
  // прилагательное согласуется с ДОПОЛНЕНИЕМ
  tpl('t-np-v-obj-adj', 9, 'verbo + objeto', ['v-chitat'], ['aff', 'neg', 'yesno'],
    [np('np', ['n-mama', 'n-papa', 'n-brat', 'n-sestra', 'n-drug', 'n-podruga', 'n-rebenok', 'n-muzhchina', 'n-zhenshchina'].map(getWord), { number: 'sg', dets: 'none', case: 'nom' }), free('v', ['v-chitat', 'v-pisat', 'v-gotovit', 'v-est', 'v-pit', 'v-slushat', 'v-smotret', 'v-liubit'].map(getWord)), np('o', OBJ_NOUNS, { dets: 'none', case: 'acc', nounFilter: (n, chosen) => verbObjCompatible(chosen['v'] as Word, n) }), free('adj', (chosen) => {
      const noun = chosen['o#noun'] as Word | null
      if (!noun) return ALL_ADJECTIVES
      return compatibleNonOrdAdjsOf(noun)
    })],
    (fill, kind) => {
      const subj = ruPlain(fill['np#noun'] as Word)
      const v = fill['v'] as Word
      const adj = fill['adj'] as Word
      const noun = fill['o#noun'] as Word
      const g = noun.gender ?? 'm'
      const anim = noun.animate ?? (noun.nounClass === 'person' || noun.nounClass === 'family')
      const adjRu = adj.adj ? ruAdjForm(adj.adj, 'acc', g, 'sg', anim) : adj.ru
      const neg = kind === 'neg' ? 'не ' : ''
      const core = `${capitalize(subj)} ${neg}${v.verb?.forms['3s']} ${adjRu} ${ruNp(fill, 'o', 'acc')}`
      return kind === 'yesno' ? `${core}?` : `${core}.`
    },
    (fill, kind) => {
      const subj = capitalize(esNp(fill, 'np'))
      const v = fill['v'] as Word
      const adj = fill['adj'] as Word
      const noun = fill['o#noun'] as Word
      const verb = esVerbForm(v.verb?.esInf ?? '', '3s')
      const neg = kind === 'neg' ? 'no ' : ''
      const adjEs = esAdjWord(adj, esGenderOf(noun), 'sg')
      // «любит» + лицо — личное «a» (как в t-np-v-obj); неопределённый
      // артикль у одушевлённого дополнения не нужен («люблю кота» →
      // «Quiero al gato»), для вещей остаётся («учит язык» → «un idioma»)
      const animateObj = noun.nounClass === 'family' || noun.nounClass === 'person' || noun.nounClass === 'animal'
      const group = esNp(fill, 'o', { massBare: true, wantUn: kind !== 'neg' && !(verbWithPersonalA(v) && animateObj), personalA: verbWithPersonalA(v) })
      const core = `${subj} ${neg}${verb} ${group} ${adjEs}`
      return kind === 'yesno' ? `¿${core}?` : `${core}.`
    },
  ),

  // Папа любит маму — сущ.-подлежащее + глагол с ЛИЦОМ (зеркало
  // t-noun-v-person): подлежащее и дополнение не совпадают;
  // дополнение — женский род (вин. = вин. без осложнений морфологии),
  // испанский — с личным «a»; «saber a» не говорят — conocer
  tpl('t-np-v-person', 4, 'verbo + objeto', ['v-liubit'], ['aff', 'neg', 'yesno'],
    [np('np', ['n-papa', 'n-mama', 'n-brat', 'n-sestra', 'n-muzh', 'n-zhena', 'n-drug', 'n-podruga', 'n-abuelo', 'n-abuela', 'n-rebenok', 'n-muzhchina', 'n-zhenshchina'].map(getWord), { number: 'sg', dets: 'none', case: 'nom' }), free('v', ['v-liubit', 'v-znat'].map(getWord)), np('o', ['n-mama', 'n-sestra', 'n-zhena', 'n-podruga', 'n-chica', 'n-abuela', 'n-tia', 'n-doch', 'n-uchitelnitsa', 'n-zhenshchina', 'n-enfermera', 'n-gato', 'n-perro'].map(getWord), { number: 'sg', dets: 'none', case: 'acc', nounFilter: (n, chosen) => n.id !== (chosen['np#noun'] as Word | undefined)?.id })],
    (fill, kind) => {
      const subj = ruPlain(fill['np#noun'] as Word)
      const v = fill['v'] as Word
      const neg = kind === 'neg' ? 'не ' : ''
      const core = `${capitalize(subj)} ${neg}${v.verb?.forms['3s']} ${ruNounForm(fill['o#noun'] as Word, 'acc', 'sg')}`
      return kind === 'yesno' ? `${core}?` : `${core}.`
    },
    (fill, kind) => {
      const subj = capitalize(esNp(fill, 'np'))
      const v = fill['v'] as Word
      // «знает» о лице — conocer, не saber (зеркало PERSON_VERBS vamos);
      // «любит» о лице/питомце — querer с личным «a». Слияние a + el = al:
      // «quiere a el gato» — не говорят (жалоба пользователя)
      const inf = v.id === 'v-znat' ? 'conocer' : v.verb?.esInf ?? ''
      const verb = esVerbForm(inf, '3s')
      const neg = kind === 'neg' ? 'no ' : ''
      const core = `${subj} ${neg}${verb} ${esPrepNp('a', esNp(fill, 'o'))}`
      return kind === 'yesno' ? `¿${core}?` : `${core}.`
    },
  ),

  // Я говорю медленно — наречия манеры (зеркало t-pron-v-manner:
  // despacio/rápido урока 20/26)
  tpl('t-v-manner', 61, 'frecuencia', ['adv-medlenno'], ['aff', 'neg', 'yesno'],
    [free('pron', ACTION_PRONOUNS), free('v', ['v-govorit', 'v-chitat', 'v-pet', 'v-rabotat'].map(getWord)), free('adv', ['adv-medlenno', 'adv-bystro', 'adv-gromko', 'adv-tikho'].map(getWord))],
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const adv = fill['adv'] as Word
      const neg = kind === 'neg' ? 'не ' : ''
      const core = `${pron.ru} ${neg}${ruVerbForm(v, pron)} ${adv.ru}`
      return kind === 'yesno' ? `${capitalize(core)}?` : `${capitalize(core)}.`
    },
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const adv = fill['adv'] as Word
      const verb = esVerbForm(v.verb?.esInf ?? '', esPersonOf(pron))
      const subj = pron.es === 'yo' || pron.es === 'tú' ? '' : pron.es + ' '
      const neg = kind === 'neg' ? 'no ' : ''
      const core = `${subj}${neg}${verb} ${adv.es}`
      return kind === 'yesno' ? `¿${capitalize(core)}?` : `${capitalize(core)}.`
    },
  ),

  // Говори медленнее, пожалуйста — императив + манера (зеркало
  // t-imp-manner); сравнительная манера звучит вежливой просьбой
  tpl('t-imper-manner', 14, 'imperativo', ['adv-medlennee'], ['aff'],
    [free('v', ['v-govorit', 'v-chitat', 'v-slushat'].map(getWord)), free('a', ['adv-medlennee', 'adv-bystree', 'adv-gromche', 'adv-tishe'].map(getWord))],
    (fill) => capitalize(`${(fill['v'] as Word).verb?.impT ?? ''} ${(fill['a'] as Word).ru}, пожалуйста.`),
    (fill) => capitalize(`${(fill['v'] as Word).verb?.esImp ?? ''} ${(fill['a'] as Word).es}, por favor.`),
  ),
  tpl('t-imper-manner-vy', 14, 'imperativo', ['adv-medlennee'], ['aff'],
    [free('v', ['v-govorit', 'v-chitat', 'v-slushat'].map(getWord)), free('a', ['adv-medlennee', 'adv-bystree', 'adv-gromche', 'adv-tishe'].map(getWord))],
    (fill) => capitalize(`${(fill['v'] as Word).verb?.impVy ?? ''} ${(fill['a'] as Word).ru}, пожалуйста.`),
    (fill) => capitalize(`${(fill['v'] as Word).verb?.esImpVy ?? ''} ${(fill['a'] as Word).es}, por favor.`),
  ),

  // Сегодня облачно — небо, безлично (зеркало t-esta-nublado:
  // Está nublado / Está despejado)
  tpl('t-nublado', 12, 'clima', ['adv-oblahno'], ['aff', 'yesno'],
    [free('adv', ['adv-segodnya', 'adv-seychas'].map(getWord)), free('x', ['adv-oblahno', 'adv-yasno'].map(getWord))],
    (fill, kind) => {
      const core = `${(fill['adv'] as Word).ru} ${(fill['x'] as Word).ru}`
      return kind === 'yesno' ? `${capitalize(core)}?` : `${capitalize(core)}.`
    },
    (fill, kind) => {
      const x = fill['x'] as Word
      const es = x.id === 'adv-yasno' ? 'está despejado' : 'está nublado'
      const core = `${(fill['adv'] as Word).es} ${es}`
      return kind === 'yesno' ? `¿${capitalize(core)}?` : `${capitalize(core)}.`
    },
  ),

  // Хорошая погода — зеркало t-tiempo-bueno (Hace buen/mal tiempo)
  tpl('t-tiempo-bueno', 12, 'clima', ['n-pogoda'], ['aff', 'yesno'],
    [free('adv', ['adv-segodnya', 'adv-seychas'].map(getWord)), free('wx', ['a-khoroshiy', 'a-plohoy'].map(getWord))],
    (fill, kind) => {
      const wx = fill['wx'] as Word
      const adjRu = wx.adj ? ruAdjForm(wx.adj, 'nom', 'f', 'sg', false) : wx.ru
      const core = `${(fill['adv'] as Word).ru} ${adjRu} погода`
      return kind === 'yesno' ? `${capitalize(core)}?` : `${capitalize(core)}.`
    },
    (fill, kind) => {
      const wx = fill['wx'] as Word
      const es = wx.id === 'a-plohoy' ? 'mal' : 'buen'
      const core = `${(fill['adv'] as Word).es} hace ${es} tiempo`
      return kind === 'yesno' ? `¿${capitalize(core)}?` : `${capitalize(core)}.`
    },
  ),

  // Два года назад — hace + время (зеркало t-hace-tiempo)
  tpl('t-hace-tiempo', 10, 'números', ['adv-nazad'], ['aff'],
    [free('num', NUMS_2_10), free('n', ['n-god', 'n-mesyats', 'n-den', 'n-nedelya', 'n-chas', 'n-minuta'].map(getWord))],
    (fill) => {
      const num = fill['num'] as Word
      const n = fill['n'] as Word
      return capitalize(`${ruNumberNoun(num, n, num.numValue ?? 2)} назад.`)
    },
    (fill) => {
      const num = fill['num'] as Word
      const n = fill['n'] as Word
      return capitalize(`Hace ${num.es} ${esNounWord(n, 'pl')}.`)
    },
  ),

  // Когда ты работаешь? / Почему ты работаешь? — вопросительные
  // слова урока 8 (зеркала t-qw-cuando / t-qw-porque)
  tpl('t-qw-kogda', 8, 'preguntas', ['qw-kogda'], ['qw'],
    [free('pron', ACTION_PRONOUNS), free('v', ['v-chitat', 'v-rabotat', 'v-gulyat', 'v-gotovit', 'v-slushat', 'v-smotret', 'v-pisat', 'v-zvonit'].map(getWord))],
    (fill) => capitalize(`Когда ${(fill['pron'] as Word).ru} ${ruVerbForm(fill['v'] as Word, fill['pron'] as Word)}?`),
    (fill) => `¿Cuándo ${esVerbForm((fill['v'] as Word).verb?.esInf ?? '', esPersonOf(fill['pron'] as Word))}?`,
  ),
  tpl('t-qw-pochemu', 8, 'preguntas', ['qw-pochemu'], ['qw'],
    [free('pron', ACTION_PRONOUNS), free('v', ['v-chitat', 'v-rabotat', 'v-gulyat', 'v-gotovit', 'v-slushat', 'v-smotret', 'v-pisat', 'v-zvonit'].map(getWord))],
    (fill) => capitalize(`Почему ${(fill['pron'] as Word).ru} ${ruVerbForm(fill['v'] as Word, fill['pron'] as Word)}?`),
    (fill) => `¿Por qué ${esVerbForm((fill['v'] as Word).verb?.esInf ?? '', esPersonOf(fill['pron'] as Word))}?`,
  ),

  // Кто говорит? — «кто» + действие (зеркало t-qw-quien)
  tpl('t-qw-quien-v', 3, 'preguntas', ['qw-kto'], ['qw'],
    [free('v', ['v-chitat', 'v-rabotat', 'v-gulyat', 'v-gotovit', 'v-slushat', 'v-smotret', 'v-pisat', 'v-zvonit'].map(getWord))],
    (fill) => capitalize(`Кто ${(fill['v'] as Word).verb?.forms['3s']}?`),
    (fill) => `¿Quién ${esVerbForm((fill['v'] as Word).verb?.esInf ?? '', '3s')}?`,
  ),

  // Как ты? / Как вы? — вежливая и дружеская форма вопроса
  // (зеркало t-qw-como-estar)
  tpl('t-qw-kak-ty', 3, 'preguntas', ['qw-kak'], ['qw'],
    [free('pron', ['p-ty', 'p-vy'].map(getWord))],
    (fill) => capitalize(`Как ${(fill['pron'] as Word).ru}?`),
    (fill) => ((fill['pron'] as Word).es === 'tú' ? '¿Cómo estás?' : '¿Cómo está usted?'),
  ),

  // Что у тебя болит? — вопрос о симптоме (зеркало t-qw-que-duele:
  // ¿Qué me duele? / ¿Qué te duele?)
  tpl('t-qw-chto-duele', 19, 'salud', ['qw-chto'], ['qw'],
    [free('pron', ['p-ya', 'p-ty'].map(getWord))],
    (fill) => capitalize(`Что у ${(fill['pron'] as Word).pronoun?.gen ?? 'меня'} болит?`),
    (fill) => `¿Qué ${(fill['pron'] as Word).es === 'tú' ? 'te' : 'me'} duele?`,
  ),

  // Я уже не работаю — «уже не» перед глаголом (зеркало
  // t-pron-adv-no-v: Ya no trabajo); «тоже не» — t-tozhe-v neg
  tpl('t-pron-uzhe-ne', 61, 'frecuencia', ['adv-uzhe'], ['neg'],
    [free('pron', ACTION_PRONOUNS), free('v', ['v-chitat', 'v-rabotat', 'v-gulyat', 'v-gotovit', 'v-slushat', 'v-smotret'].map(getWord))],
    (fill) => capitalize(`${(fill['pron'] as Word).ru} уже не ${ruVerbForm(fill['v'] as Word, fill['pron'] as Word)}.`),
    (fill) => {
      const pron = fill['pron'] as Word
      const verb = esVerbForm((fill['v'] as Word).verb?.esInf ?? '', esPersonOf(pron))
      const subj = pron.es === 'yo' || pron.es === 'tú' ? '' : pron.es + ' '
      return capitalize(`${subj}ya no ${verb}.`)
    },
  ),

  // ==========================================================
  // ВОЛНА 8 (урок 79): ДВА ПРОШЕДШИХ в одной фразе — фон
  // (несовершенный вид, imperfecto в глоссе) + эпизод
  // (совершенный вид, indefinido). Зеркало урока 75 vamos
  // (t-contr-imp-past / t-contr-antes-ahora): контраст несут
  // русские виды глаголов и испанские формы глосса. Гейт —
  // c-poka урока 79: без него «Пока…» открылось бы сразу
  // после урока 15 (маркеры прошедшего)
  // ==========================================================

  // Союз фона + длительное действие + эпизод:
  // Пока я работал, она приехала ↔ Mientras yo trabajaba, ella llegó
  tpl('t-fondo-epizod', 79, 'dos pasados', ['c-poka'], ['aff', 'neg'],
    [free('m', CONTR_MARKERS), free('pron', SUBJECT_PRONOUNS), free('v', PAST_BARE_VERBS),
     free('pron2', (chosen) => SUBJECT_PRONOUNS.filter((x) => x.id !== (chosen['pron'] as Word | undefined)?.id)),
     free('v2', (chosen) => EPISODE_VERBS.filter((x) => x.id !== (chosen['v'] as Word | undefined)?.id))],
    (fill, kind) => {
      const m = fill['m'] as Word
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const pron2 = fill['pron2'] as Word
      const v2 = fill['v2'] as Word
      const neg = kind === 'neg' ? 'не ' : ''
      const core = `${m.ru} ${pron.ru} ${ruPastOf(v, pron)}, ${pron2.ru} ${neg}${ruPastOf(v2, pron2)}`
      return `${capitalize(core)}.`
    },
    (fill, kind) => {
      const m = fill['m'] as Word
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const pron2 = fill['pron2'] as Word
      const v2 = fill['v2'] as Word
      const neg = kind === 'neg' ? 'no ' : ''
      const fondo = esImpForm(v.verb?.esInf ?? '', esPersonOf(pron))
      const epizod = esPastForm(v2.verb?.esInf ?? '', esPersonOf(pron2))
      return capitalize(`${m.es} ${pron.es} ${fondo}, ${pron2.es} ${neg}${epizod}`)
    },
  ),

  // Одно и то же действие в двух временах — минимальная пара:
  // Раньше я работал, теперь я работаю ↔ Antes yo trabajaba,
  // ahora yo trabajo. Гейт — adv-v-detstve урока 79 (пара
  // «до/теперь» требует знакомого imperfecto-фона, урок 24)
  tpl('t-antes-ahora', 79, 'dos pasados', ['adv-v-detstve'], ['aff', 'neg'],
    [free('m', CONTR_IMP_MARKERS), free('pron', SUBJECT_PRONOUNS), free('v', PAST_BARE_VERBS)],
    (fill, kind) => {
      const m = fill['m'] as Word
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const neg = kind === 'neg' ? 'не ' : ''
      const core = `${m.ru} ${pron.ru} ${ruPastOf(v, pron)}, теперь ${pron.ru} ${neg}${ruVerbForm(v, pron)}`
      return `${capitalize(core)}.`
    },
    (fill, kind) => {
      const m = fill['m'] as Word
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const neg = kind === 'neg' ? 'no ' : ''
      const imp = esImpForm(v.verb?.esInf ?? '', esPersonOf(pron))
      const pres = esVerbForm(v.verb?.esInf ?? '', esPersonOf(pron))
      return capitalize(`${m.es} ${pron.es} ${imp}, ahora ${pron.es} ${neg}${pres}`)
    },
  ),

  // ==========================================================
  // ВОЛНА 9 (уроки 80–84): зеркала уроков 76–80 vamos —
  // чередование согласных, условное «бы», запреты и «давай»,
  // направление, три прошедших по маркеру. Русская сторона несёт
  // русскую трудность, испанский глосс — форму урока vamos
  // ==========================================================

  // 80. «Я предпочитаю кофе.» ↔ «Prefiero el café» — зеркало
  // t-prefiero-np: глосс — стем-изменение e→ie (prefiero/
  // preferimos), русский — без чередования. Определённый артикль
  // в глоссе — генерика (не «un café» = один из)
  tpl('t-predpochitayu-np', 80, 'чередование', ['v-predpochitat'], ['aff', 'neg', 'yesno'],
    [free('pron', SUBJECT_PRONOUNS),
     np('o', ALL_NOUNS, { dets: 'poss', case: 'acc',
       nounFilter: (n) => n.nounClass === 'drink' || n.nounClass === 'food' })],
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const neg = kind === 'neg' ? 'не ' : ''
      const verb = ruVerbForm(getWord('v-predpochitat'), pron)
      const core = `${pron.ru} ${neg}${verb} ${ruNp(fill, 'o', 'acc')}`
      return kind === 'yesno' ? `${capitalize(core)}?` : `${capitalize(core)}.`
    },
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const neg = kind === 'neg' ? 'no ' : ''
      const verb = esWordForm(getWord('v-predpochitat'), esPersonOf(pron))
      const core = `${pron.es} ${neg}${verb} ${esNp(fill, 'o')}`
      return kind === 'yesno' ? `¿${capitalize(core)}?` : `${capitalize(core)}.`
    },
  ),

  // 80. «Я не нахожу ключ.» ↔ «No encuentro la llave» — фраза
  // выживания (зеркало t-no-encuentro-np): глосс — стем-изменение
  // o→ue (encuentro/encontramos), русский — д→ж (нахожу/находим).
  // Гейт — v-hodit урока 80 (сам нахожу известен с урока 75)
  tpl('t-ne-nahozhu-np', 80, 'чередование', ['v-hodit'], ['aff', 'neg', 'yesno'],
    [free('pron', SUBJECT_PRONOUNS),
     np('o', OBJ_NOUNS, { dets: 'poss', case: 'acc',
       nounFilter: (n) => verbObjCompatible(getWord('v-nahodit'), n) })],
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const neg = kind === 'neg' ? 'не ' : ''
      const verb = ruVerbForm(getWord('v-nahodit'), pron)
      const core = `${pron.ru} ${neg}${verb} ${ruNp(fill, 'o', 'acc')}`
      return kind === 'yesno' ? `${capitalize(core)}?` : `${capitalize(core)}.`
    },
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const neg = kind === 'neg' ? 'no ' : ''
      const verb = esWordForm(getWord('v-nahodit'), esPersonOf(pron))
      const core = `${pron.es} ${neg}${verb} ${esNp(fill, 'o')}`
      return kind === 'yesno' ? `¿${capitalize(core)}?` : `${capitalize(core)}.`
    },
  ),

  // 80. «Я обедаю в два часа.» ↔ «Almuerzo a las dos» — обед по
  // часам (зеркало t-almuerzo-hora): глосс — стем-изменение o→ue
  // (almuerzo/almorzamos), русский — регулярный обедаю
  tpl('t-obedat-hora', 80, 'чередование', ['v-obedat'], ['aff', 'neg', 'yesno'],
    [free('pron', SUBJECT_PRONOUNS), free('num', HOURS_1_10)],
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const num = fill['num'] as Word
      const h = num.numValue ?? 2
      const hour = h === 1 ? 'в час' : `в ${num.ru} ${h <= 4 ? 'часа' : 'часов'}`
      const neg = kind === 'neg' ? 'не ' : ''
      const core = `${pron.ru} ${neg}${ruVerbForm(getWord('v-obedat'), pron)} ${hour}`
      return kind === 'yesno' ? `${capitalize(core)}?` : `${capitalize(core)}.`
    },
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const num = fill['num'] as Word
      const h = num.numValue ?? 2
      const hour = h === 1 ? 'a la una' : `a las ${num.es}`
      const neg = kind === 'neg' ? 'no ' : ''
      const core = `${pron.es} ${neg}${esWordForm(getWord('v-obedat'), esPersonOf(pron))} ${hour}`
      return kind === 'yesno' ? `¿${capitalize(core)}?` : `${capitalize(core)}.`
    },
  ),

  // 81. «Мне хотелось бы отдохнуть.» ↔ «Me gustaría descansar» —
  // безличное «хотелось бы» не зависит от рода (зеркало
  // t-gustaria-inf). Гейт — v-pomoch урока 81: без него инфинитивы
  // известных глаголов открыли бы шаблон раньше condicional
  tpl('t-mne-hotelos-by', 81, 'condicional', ['v-pomoch'], ['aff', 'neg', 'yesno'],
    [free('v2', COND_VERBS)],
    (fill, kind) => {
      const v = fill['v2'] as Word
      if (kind === 'neg') return `Мне не хотелось бы ${v.ru}`
      if (kind === 'yesno') return `Тебе хотелось бы ${v.ru}?`
      return `Мне хотелось бы ${v.ru}`
    },
    (fill, kind) => {
      const v = fill['v2'] as Word
      const inf = esInfText(v.verb?.esInf) || v.es
      if (kind === 'neg') return `No me gustaría ${inf}`
      if (kind === 'yesno') return `¿Te gustaría ${inf}?`
      return `Me gustaría ${inf}`
    },
  ),

  // 81. «Не мог бы ты мне помочь?» ↔ «¿Podrías ayudarme?» —
  // вежливая просьба (развитие формулы урока 14 «вы не могли бы»
  // до шаблона с «бы»); «вы» — мн.ч. (не могли бы / podrían)
  tpl('t-ne-mog-by', 81, 'condicional', ['v-pomoch'], ['yesno'],
    [free('pron', ['p-ty', 'p-vy'].map(getWord))],
    (fill) => `Не ${ruPastOf(getWord('v-moch'), fill['pron'] as Word)} бы ${(fill['pron'] as Word).ru} мне помочь?`,
    (fill) => {
      const p = esPersonOf(fill['pron'] as Word)
      return `¿${capitalize(esCondForm('poder', p))} ayudarme?`
    },
  ),

  // 81. «Тебе следовало бы отдохнуть.» ↔ «Deberías descansar» —
  // совет через дательный + «следовало бы» (мягче, чем «должен»
  // урока 63; зеркало t-pron-deberia-inf)
  tpl('t-sledovalo-by', 81, 'condicional', ['v-otdochnut'], ['aff', 'neg', 'yesno'],
    [free('pron', SUBJECT_PRONOUNS), free('v2', COND_VERBS)],
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const v = fill['v2'] as Word
      const dat = capitalize(pron.pronoun?.dat ?? 'тебе')
      if (kind === 'neg') return `${dat} не следовало бы ${v.ru}`
      if (kind === 'yesno') return `${dat} следовало бы ${v.ru}?`
      return `${dat} следовало бы ${v.ru}`
    },
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const v = fill['v2'] as Word
      const verb = esCondForm('deber', esPersonOf(pron))
      const inf = esInfText(v.verb?.esInf) || v.es
      if (kind === 'neg') return capitalize(`${pron.es} no ${verb} ${inf}`)
      if (kind === 'yesno') return `¿${capitalize(pron.es)} ${verb} ${inf}?`
      return capitalize(`${pron.es} ${verb} ${inf}`)
    },
  ),

  // 82. «Не говори так быстро!» ↔ «¡No hables tan rápido!» —
  // запрет с образом (зеркало t-imp-no-manner): русский — «не» +
  // та же форма императива, испанский — «наоборот» (-ar → -es).
  // «кричать» только с «так»: «не кричим так быстро» — не говорят
  tpl('t-ne-imp-manner', 82, 'спасательные фразы', ['adv-tak'], ['neg'],
    [free('v', IMP_MANNER_VERBS),
     free('a', (chosen) => (chosen['v'] as Word | undefined)?.id === 'v-gritar'
       ? [getWord('adv-tak')] : IMP_MANNER_ADVS)],
    (fill) => {
      const v = fill['v'] as Word
      const a = fill['a'] as Word
      return `Не ${v.verb!.impT!} ${a.id === 'adv-tak' ? 'так' : 'так быстро'}`
    },
    (fill) => {
      const v = fill['v'] as Word
      const a = fill['a'] as Word
      return `No ${esImpNegForm(v.verb!.esInf ?? '')} ${a.id === 'adv-tak' ? 'así' : 'tan rápido'}`
    },
  ),

  // 82. «Давай петь!» ↔ «Vamos a cantar» — приглашение: русское
  // «давай» — одна формула (зеркало t-vamos-a-inf, где форма «мы»
  // ir a несёт «давай» без местоимения)
  tpl('t-davai-inf', 82, 'модальные глаголы', ['ph-davai'], ['aff', 'yesno'],
    [free('v2', DAVAI_VERBS)],
    (fill, kind) => {
      const v = fill['v2'] as Word
      return kind === 'yesno' ? `Давай ${v.ru}?` : capitalize(`давай ${v.ru}`)
    },
    (fill, kind) => {
      const v = fill['v2'] as Word
      const inf = esInfText(v.verb?.esInf) || v.es
      return kind === 'yesno' ? `¿Vamos a ${inf}?` : capitalize(`vamos a ${inf}`)
    },
  ),

  // 83. «Давай в кино!» ↔ «Vamos al cine» — приглашение с
  // направлением (зеркало t-vamos-a-place): в/на + вин. п. в
  // русской стороне, a + el = al в глоссе (a la plaza); дом —
  // «домой» без предлога ↔ «a casa» без артикля
  tpl('t-davai-place', 83, 'модальные глаголы', ['n-centr'], ['aff', 'yesno'],
    [np('pl', DAVAI_PLACE_NOUNS, { number: 'sg', case: 'acc', dets: 'none' })],
    (fill, kind) => {
      const noun = fill['pl#noun'] as Word
      const dest = placeAccRu(noun, ruNp(fill, 'pl', 'acc'))
      return kind === 'yesno' ? `Давай ${dest}?` : capitalize(`давай ${dest}`)
    },
    (fill, kind) => {
      const noun = fill['pl#noun'] as Word
      const esName = esNp(fill, 'pl', { bare: true })
      // a + el = al; a la без слияния; страны/дома без артикля
      const art = noun.es.startsWith('la ') ? 'a la'
        : noun.es.startsWith('el ') ? 'al' : 'a'
      const dest = noun.id === 'n-dom' ? 'a casa' : `${art} ${esName}`
      return kind === 'yesno' ? `¿Vamos ${dest}?` : capitalize(`vamos ${dest}`)
    },
  ),

  // 83. «Не говорите так быстро, пожалуйста.» ↔ «No hable tan
  // rápido, por favor» — вежливый запрет: форма «вы» та же, что
  // в утверждении (зеркало t-impU-no-manner; por favor обязателен)
  tpl('t-impU-ne-manner', 83, 'спасательные фразы', ['n-centr'], ['neg'],
    [free('v', IMPU_MANNER_VERBS),
     free('a', IMP_MANNER_ADVS)],
    (fill) => {
      const v = fill['v'] as Word
      const a = fill['a'] as Word
      return `Не ${v.verb!.impVy!} ${a.id === 'adv-tak' ? 'так' : 'так быстро'}, пожалуйста`
    },
    (fill) => {
      const v = fill['v'] as Word
      const a = fill['a'] as Word
      return `No ${v.verb!.esImpVy!} ${a.id === 'adv-tak' ? 'así' : 'tan rápido'}, por favor`
    },
  ),

  // 84. «На этой неделе я отдыхал, вчера я работал.» ↔ «Esta
  // semana yo he descansado, ayer yo trabajé» — минимальная пара
  // в одной фразе (зеркало t-contr-perf-indef): русский вид ОДИН
  // («отдыхал» и там и там) — время выбирает МАРКЕР, не перевод.
  // Гейт — adv-na-dnyah урока 84: без него пара открылась бы на
  // уроке 10 (сегодня/вчера уже известны)
  tpl('t-marker-past-pair', 84, 'три прошедших', ['adv-na-dnyah'], ['aff', 'neg'],
    [free('m', PERFECT_PERIOD_MARKERS), free('s', SUBJECT_PRONOUNS), free('v1', MARKER_PAIR_VERBS),
     free('m2', CLOSED_PAST_MARKERS),
     free('v2', (chosen) => MARKER_PAIR_VERBS.filter((x) => x.id !== (chosen['v1'] as Word | undefined)?.id))],
    (fill, kind) => {
      const m = fill['m'] as Word
      const pron = fill['s'] as Word
      const v1 = fill['v1'] as Word
      const m2 = fill['m2'] as Word
      const v2 = fill['v2'] as Word
      const neg = kind === 'neg' ? 'не ' : ''
      const core = `${capitalize(m.ru)} ${pron.ru} ${ruPastOf(v1, pron)}, ${m2.ru} ${pron.ru} ${neg}${ruPastOf(v2, pron)}`
      return `${core}.`
    },
    (fill, kind) => {
      const m = fill['m'] as Word
      const pron = fill['s'] as Word
      const v1 = fill['v1'] as Word
      const m2 = fill['m2'] as Word
      const v2 = fill['v2'] as Word
      const neg = kind === 'neg' ? 'no ' : ''
      const perf = esPerfForm(v1.verb?.esInf ?? '', esPersonOf(pron))
      const past = esPastForm(v2.verb?.esInf ?? '', esPersonOf(pron))
      return `${capitalize(m.es)} ${pron.es} ${perf}, ${m2.es} ${pron.es} ${neg}${past}.`
    },
  ),

  // 84. «Сегодня я ещё не ел.» ↔ «Hoy todavía no he comido» —
  // «ещё не»: результата до сих пор нет (зеркало t-perf-todavia-no);
  // по-русски несовершенный вид, глосс — perfecto. Без плитки
  // субъекта — «Я ещё не ел» звучит без «я»
  tpl('t-eshche-ne', 84, 'спасательные фразы', ['adv-na-etoy-nedele'], ['neg'],
    [free('m', PERFECT_PERIOD_MARKERS), free('v', ESHCHE_NE_VERBS)],
    (fill) => {
      const m = fill['m'] as Word
      const v = fill['v'] as Word
      return `${capitalize(m.ru)} я ещё не ${ruVerbPast(v, 'm', 'sg')}`
    },
    (fill) => {
      const m = fill['m'] as Word
      const v = fill['v'] as Word
      return `${capitalize(m.es)} todavía no ${esPerfForm(v.verb?.esInf ?? '', '1s')}`
    },
  ),

  // ==========================================================
  // ВОЛНА B1 (уроки 85–120): глаголы движения, видовые пары,
  // количество, творительный, сложные фразы (причина, цель,
  // условие), косвенная речь и безличные. Русская сторона несёт
  // русскую трудность уровня B1, испанский глосс — живой перевод
  // ==========================================================

  // 85. «Я часто хожу в парк.» — регулярное движение (ходить/ездить)
  // против однократного t-go-to; отрицание — «редко» (аноним маркера,
  // не «часто не хожу»)
  tpl('t-hodit-place', 85, 'movimiento', ['adv-chasto'], ['aff', 'neg', 'yesno'],
    [free('pron', ACTION_PRONOUNS),
     free('v', ['v-hodit', 'v-ezdit'].map(getWord)),
     np('np', PLACE_NOUNS, { number: 'sg', case: 'acc', nounFilter: (n) => goPlaceOk(n) && n.id !== 'n-dom' })],
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const marker = kind === 'neg' ? 'редко' : 'часто'
      const place = placeAccRu(fill['np#noun'] as Word, ruNp(fill, 'np', 'acc'))
      const core = `${pron.ru} ${marker} ${ruVerbForm(v, pron)} ${place}`
      return kind === 'yesno' ? `${capitalize(core)}?` : `${capitalize(core)}.`
    },
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const noun = fill['np#noun'] as Word
      const marker = kind === 'neg' ? 'rara vez' : 'a menudo'
      const esV = esWordForm(v, esPersonOf(pron))
      const esName = esNp(fill, 'np', { bare: true })
      const art = noun.es.startsWith('la ') || noun.es.startsWith('el ')
        ? (noun.es.startsWith('la ') ? 'a la' : 'al')
        : 'a'
      const core = `${esV} ${marker} ${art} ${esName}`
      return kind === 'yesno' ? `¿${capitalize(esV)} ${marker} ${art} ${esName}?` : `${capitalize(core)}.`
    },
  ),

  // 87. «Вчера он ушёл из дома.» ↔ «Ayer se fue de casa» — приставка
  // у-: направление ОТ, место ухода в родительном; salir — без «me»
  tpl('t-ushel-iz', 87, 'movimiento', [], ['aff', 'neg'],
    [free('m', PAST_MARKERS), free('pron', SUBJECT_PRONOUNS),
     free('v', ['v-uyti', 'v-uehat', 'v-vyiti'].map(getWord)),
     np('np', ['n-dom', 'n-shkola', 'n-magazin', 'n-oficina', 'n-gostinitsa', 'n-restoran', 'n-gorod', 'n-moscu', 'n-museo', 'n-teatro', 'n-kafe', 'n-universidad'].map(getWord), { number: 'sg', case: 'gen', dets: 'none' })],
    (fill, kind) => {
      const m = fill['m'] as Word
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const neg = kind === 'neg' ? 'не ' : ''
      const core = `${m.ru} ${pron.ru} ${neg}${ruPastOf(v, pron)} из ${ruNp(fill, 'np', 'gen')}`
      return `${capitalize(core)}.`
    },
    (fill, kind) => {
      const m = fill['m'] as Word
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const person = esPersonOf(pron)
      const neg = kind === 'neg' ? 'no ' : ''
      // уйти/уехать — irse (me fui); выйти — salir (salí, без «me»)
      const past = v.id === 'v-vyiti' ? esPastForm('salir', person) : esPastForm('ir', person)
      const refl = v.id === 'v-vyiti' ? '' : `${ES_REFLEXIVE[person]} `
      return capitalize(`${m.es} ${pron.es} ${neg}${refl}${past} de ${esNp(fill, 'np', { bare: true })}.`)
    },
  ),

  // 89. «Я уже прочитал книгу.» ↔ «Ya leí el libro» — совершенный
  // вид в прошедшем = результат (indefinido в глоссе); «ещё не» —
  // отрицательная пара без perfecto-аналитики
  tpl('t-perf-uzhe', 89, 'aspecto', ['adv-uzhe'], ['aff', 'neg'],
    [free('pron', ACTION_PRONOUNS), free('v', PERF_B1_VERBS),
     np('np', OBJ_NOUNS, { dets: 'poss', case: 'acc', detFilter: (d, chosen) => possDetOk(chosen['pron'] as Word | undefined, d), nounFilter: (n, chosen) => verbObjCompatible(chosen['v'] as Word, n) })],
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const marker = kind === 'neg' ? 'ещё не ' : 'уже '
      const core = `${pron.ru} ${marker}${ruPastOf(v, pron)} ${ruNp(fill, 'np', 'acc')}`
      return `${capitalize(core)}.`
    },
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const past = esPastForm(v.verb?.esInf ?? '', esPersonOf(pron))
      const marker = kind === 'neg' ? 'Todavía no ' : 'Ya '
      return `${marker}${past} ${esNp(fill, 'np', { massBare: true, barePl: true, wantUn: kind !== 'neg' })}.`
    },
  ),

  // 90. «Завтра я куплю хлеб.» ↔ «Mañana compraré el pan» — будущее
  // совершенного вида: одна форма без «буду»
  tpl('t-perf-fut', 90, 'aspecto', ['adv-zavtra'], ['aff', 'neg', 'yesno'],
    [free('m', FUT_MARKERS), free('pron', ACTION_PRONOUNS), free('v', PERF_B1_VERBS),
     np('np', OBJ_NOUNS, { dets: 'poss', case: 'acc', detFilter: (d, chosen) => possDetOk(chosen['pron'] as Word | undefined, d), nounFilter: (n, chosen) => verbObjCompatible(chosen['v'] as Word, n) })],
    (fill, kind) => {
      const m = fill['m'] as Word
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const neg = kind === 'neg' ? 'не ' : ''
      const core = `${m.ru} ${pron.ru} ${neg}${ruVerbForm(v, pron)} ${ruNp(fill, 'np', 'acc')}`
      return kind === 'yesno' ? `${capitalize(core)}?` : `${capitalize(core)}.`
    },
    (fill, kind) => {
      const m = fill['m'] as Word
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const neg = kind === 'neg' ? 'no ' : ''
      const fut = esWordForm(v, esPersonOf(pron))
      const group = esNp(fill, 'np', { massBare: true, barePl: true, wantUn: kind !== 'neg' })
      const core = `${neg}${fut} ${group} ${m.es}`
      return kind === 'yesno' ? `¿${capitalize(fut)} ${group} ${m.es}?` : `${capitalize(core)}.`
    },
  ),

  // 91. «У меня много книг.» ↔ «Tengo muchos libros» — мно́го + род.
  // мн.ч. (счётные), род. ед.ч. (несчётные: времени, работы)
  tpl('t-mnogo-gen', 91, 'cantidad', ['adv-mnogo'], ['aff', 'neg'],
    [free('pron', SUBJECT_PRONOUNS),
     np('np', MNOGO_NOUNS, { case: 'gen', dets: 'none' })],
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const noun = fill['np#noun'] as Word
      // несчётные (время, работа) — родительный ед.ч., счётные — мн.ч.
      const gen = MNOGO_GEN_SG.has(noun.id)
        ? ruGenitive(noun)
        : ruGenitivePlural(noun)
      // отрицание — «мало» (аноним «много»): У меня мало книг
      const marker = kind === 'neg' ? 'мало' : 'много'
      const core = `У ${pron.pronoun?.gen ?? 'меня'} ${marker} ${gen}`
      return `${capitalize(core)}.`
    },
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const noun = fill['np#noun'] as Word
      const gender = esGenderOf(noun)
      const singular = MNOGO_GEN_SG.has(noun.id) || noun.esInvariable
      if (kind === 'neg') {
        // Tengo poco tiempo / pocas libros
        const few = singular
          ? (gender === 'f' ? 'poca' : 'poco')
          : (gender === 'f' ? 'pocas' : 'pocos')
        const esName = singular ? esBase(noun) : esPlural(esBase(noun))
        return capitalize(`${esHave(pron)} ${few} ${esName}.`)
      }
      const esName = singular
        ? `${gender === 'f' ? 'mucha' : 'mucho'} ${esBase(noun)}`
        : `${gender === 'f' ? 'muchas' : 'muchos'} ${esPlural(esBase(noun))}`
      return capitalize(`${esHave(pron)} ${esName}.`)
    },
  ),

  // 92. «Он хочет стать врачом.» ↔ «Quiere ser médico» — стать +
  // творительный (профессии, без определителей)
  tpl('t-stat-prof', 92, 'instrumental', ['v-khotet'], ['aff', 'neg', 'yesno'],
    [free('pron', SUBJECT_PRONOUNS),
     np('np', B1_PROFESSIONS, { number: 'sg', case: 'instr', dets: 'none' })],
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const neg = kind === 'neg' ? 'не ' : ''
      const want = ruVerbForm(getWord('v-khotet'), pron)
      const core = `${pron.ru} ${neg}${want} стать ${ruNp(fill, 'np', 'instr')}`
      return kind === 'yesno' ? `${capitalize(core)}?` : `${capitalize(core)}.`
    },
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const neg = kind === 'neg' ? 'no ' : ''
      const prof = esNp(fill, 'np', { bare: true })
      const want = esQuerer(pron)
      const core = `${neg}${want} ser ${prof}`
      return kind === 'yesno' ? `¿${capitalize(want)} ser ${prof}?` : `${capitalize(core)}.`
    },
  ),

  // 93. «Я собираюсь поехать.» ↔ «Pienso ir» — план: собираться +
  // инфинитив совершенных глаголов движения/дела
  tpl('t-sobirayus-inf', 93, 'instrumental', ['v-sobiratsya'], ['aff', 'neg', 'yesno'],
    [free('pron', SUBJECT_PRONOUNS),
     free('inf', ['v-poehat', 'v-otdochnut', 'v-pozvonit', 'v-vernutsya', 'v-priehat'].map(getWord))],
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const inf = fill['inf'] as Word
      const neg = kind === 'neg' ? 'не ' : ''
      const core = `${pron.ru} ${neg}${ruVerbForm(getWord('v-sobiratsya'), pron)} ${inf.ru}`
      return kind === 'yesno' ? `${capitalize(core)}?` : `${capitalize(core)}.`
    },
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const inf = fill['inf'] as Word
      const neg = kind === 'neg' ? 'no ' : ''
      const core = `${neg}${esWordForm(getWord('v-sobiratsya'), esPersonOf(pron))} ${inf.verb?.esInf ?? ''}`
      return kind === 'yesno' ? `¿${capitalize(esWordForm(getWord('v-sobiratsya'), esPersonOf(pron)))} ${inf.verb?.esInf ?? ''}?` : `${capitalize(core)}.`
    },
  ),

  // 94. «Я не работаю, потому что читаю.» — причина: потому что
  // (porque); два простых предложения, подлежащие разные
  tpl('t-potomu-chto', 94, 'cláusulas', ['c-potomu-chto'], ['aff', 'neg'],
    [free('pron', SUBJECT_PRONOUNS), free('v', B1_BARE_VERBS),
     free('pron2', (chosen) => SUBJECT_PRONOUNS.filter((x) => x.id !== (chosen['pron'] as Word | undefined)?.id)),
     free('v2', (chosen) => B1_BARE_VERBS.filter((x) => x.id !== (chosen['v'] as Word | undefined)?.id))],
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const pron2 = fill['pron2'] as Word
      const v2 = fill['v2'] as Word
      const neg = kind === 'neg' ? 'не ' : ''
      const core = `${pron.ru} ${neg}${ruVerbForm(v, pron)}, потому что ${pron2.ru} ${ruVerbForm(v2, pron2)}`
      return `${capitalize(core)}.`
    },
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const pron2 = fill['pron2'] as Word
      const v2 = fill['v2'] as Word
      const neg = kind === 'neg' ? 'no ' : ''
      return capitalize(`${pron.es} ${neg}${esVerbForm(v.verb?.esInf ?? '', esPersonOf(pron))}, porque ${pron2.es} ${esVerbForm(v2.verb?.esInf ?? '', esPersonOf(pron2))}.`)
    },
  ),

  // 95. «Я изучаю русский язык, чтобы работать.» ↔ «Aprendo ruso para
  // trabajar» — цель: чтобы + инфинитив (одна подлежащная сторона)
  tpl('t-chtoby-inf', 95, 'cláusulas', ['c-chtoby', 'n-russkiy-yazyk'], ['aff'],
    [free('pron', SUBJECT_PRONOUNS),
     free('inf', ['v-rabotat', 'v-zhit', 'v-chitat', 'v-gulyat', 'v-otdykhat'].map(getWord))],
    (fill) => {
      const pron = fill['pron'] as Word
      const inf = fill['inf'] as Word
      const lang = getWord('n-russkiy-yazyk')
      return `${capitalize(pron.ru)} ${ruVerbForm(getWord('v-izuchat'), pron)} ${lang.ru}, чтобы ${inf.ru}.`
    },
    (fill) => {
      const pron = fill['pron'] as Word
      const inf = fill['inf'] as Word
      const lang = getWord('n-russkiy-yazyk')
      return capitalize(`${esVerbForm('estudiar', esPersonOf(pron))} ${esBase(lang)} para ${inf.verb?.esInf ?? ''}.`)
    },
  ),

  // 96. «Если пойдёт дождь, я останусь дома.» ↔ «Si llueve, me quedaré
  // en casa» — условие: если + БУДУЩЕЕ (si + presente в глоссе)
  tpl('t-esli-dozhd', 96, 'cláusulas', ['c-esli'], ['aff', 'neg'],
    [free('n', ['n-dozhd', 'n-sneg'].map(getWord)), free('pron', SUBJECT_PRONOUNS),
     free('v', ['v-ostatsya', 'v-posmotret'].map(getWord)),
     np('np', ['n-film'].map(getWord), { number: 'sg', case: 'acc', dets: 'none' })],
    (fill, kind) => {
      const n = fill['n'] as Word
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const neg = kind === 'neg' ? 'не ' : ''
      const tail = v.id === 'v-posmotret' ? `${ruVerbForm(v, pron)} ${ruNp(fill, 'np', 'acc')}` : `${ruVerbForm(v, pron)} дома`
      return `${capitalize(n.id === 'n-dozhd' ? 'Если пойдёт дождь' : 'Если пойдёт снег')}, ${pron.ru} ${neg}${tail}.`
    },
    (fill, kind) => {
      const n = fill['n'] as Word
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const neg = kind === 'neg' ? 'no ' : ''
      const si = n.id === 'n-dozhd' ? 'Si llueve' : 'Si nieva'
      const esV = esWordForm(v, esPersonOf(pron))
      // фильм — единственная опция оси: с артиклем (ver la película)
      const tail = v.id === 'v-posmotret' ? `${neg}${esV} ${esPrimary(fill['np#noun'] as Word)}` : `${neg}${esV} en casa`
      return `${si}, ${pron.es} ${tail}.`
    },
  ),

  // 114. «Он сказал, что придёт завтра.» ↔ «Dijo que vendrá mañana» —
  // косвенная речь: союз «что», время НЕ сдвигается (ventaja
  // против испанского vendría)
  tpl('t-skazal-chto', 114, 'habla indirecta', ['c-chto'], ['aff'],
    [free('pron', SUBJECT_PRONOUNS), free('m', FUT_MARKERS),
     free('v', ['v-pridti', 'v-priehat', 'v-poehat', 'v-pozvonit', 'v-vernutsya'].map(getWord))],
    (fill) => {
      const pron = fill['pron'] as Word
      const m = fill['m'] as Word
      const v = fill['v'] as Word
      return `${capitalize(pron.ru)} ${ruPastOf(getWord('v-skazat'), pron)}, что ${ruVerbForm(v, pron)} ${m.ru}.`
    },
    (fill) => {
      const pron = fill['pron'] as Word
      const m = fill['m'] as Word
      const v = fill['v'] as Word
      return capitalize(`${esPastForm('decir', esPersonOf(pron))} que ${esWordForm(v, esPersonOf(pron))} ${m.es}.`)
    },
  ),

  // 114b. «Я не знаю, где он живёт.» ↔ «No sé dónde vive» — косвенный
  // вопрос: слово вопроса сохраняется; «когда» — будущее
  tpl('t-ne-znayu-gde', 114, 'habla indirecta', ['v-znat'], ['aff', 'neg'],
    [free('pron', SUBJECT_PRONOUNS), free('qw', ['qw-gde', 'qw-kogda'].map(getWord)),
     free('pron2', (chosen) => SUBJECT_PRONOUNS.filter((x) => x.id !== (chosen['pron'] as Word | undefined)?.id)),
     free('v2', (chosen) => ((chosen['qw'] as Word | undefined)?.id === 'qw-gde' ? B1_PLACE_VERBS : B1_SAY_VERBS))],
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const qw = fill['qw'] as Word
      const pron2 = fill['pron2'] as Word
      const v2 = fill['v2'] as Word
      const neg = kind === 'neg' ? 'не ' : ''
      return `${capitalize(pron.ru)} ${neg}${ruVerbForm(getWord('v-znat'), pron)}, ${qw.ru} ${pron2.ru} ${ruVerbForm(v2, pron2)}.`
    },
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const qw = fill['qw'] as Word
      const pron2 = fill['pron2'] as Word
      const v2 = fill['v2'] as Word
      const neg = kind === 'neg' ? 'no sé' : 'sé'
      // в косвенном вопросе испанский подлежащее опускает, но форма
      // согласуется с ним: No sé dónde vives (где ТЫ живёшь)
      return capitalize(`${neg} ${qw.es} ${esWordForm(v2, esPersonOf(pron2))}.`)
    },
  ),

  // 115. «Говорят, что он работает здесь.» ↔ «Dicen que trabaja aquí» —
  // безличная формула молвы (3-е л. мн.ч. без подлежащего)
  tpl('t-govoryat-chto', 115, 'habla indirecta', ['v-govorit'], ['aff'],
    [free('pron', SUBJECT_PRONOUNS), free('v', B1_PLACE_VERBS)],
    (fill) => {
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      return `Говорят, что ${pron.ru} ${ruVerbForm(v, pron)} здесь.`
    },
    (fill) => {
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      return capitalize(`Dicen que ${pron.es} ${esVerbForm(v.verb?.esInf ?? '', esPersonOf(pron))} aquí.`)
    },
  ),

  // 115b. «Мне кажется, что он занят.» ↔ «Me parece que está ocupado» —
  // мнение + состояние через estar (краткая семантика занят/устал)
  tpl('t-kazhetsya', 115, 'habla indirecta', ['v-kazatsya'], ['aff', 'neg'],
    [free('pron', SUBJECT_PRONOUNS),
     free('adj', ['a-ustalyy', 'a-zanyatyy', 'a-bolnoy'].map(getWord))],
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const adj = fill['adj'] as Word
      const g = pron.pronoun?.impliedGender ?? 'm'
      const form = adj.adj ? ruAdjForm(adj.adj, 'nom', g, 'sg', true) : adj.ru
      const neg = kind === 'neg' ? 'не ' : ''
      return `Мне кажется, что ${pron.ru} ${neg}${form}.`
    },
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const adj = fill['adj'] as Word
      const gender = esGenderOfPron(pron)
      const neg = kind === 'neg' ? 'no ' : ''
      return `Me parece que ${pron.es} ${neg}${ES_ESTAR[esPersonOf(pron)]} ${esAdjWord(adj, gender, 'sg')}.`
    },
  ),

  // 117. «Через час я позвоню.» ↔ «Dentro de una hora llamaré» —
  // через + винительный (срок) + будущее
  tpl('t-cherez', 117, 'tiempo', ['prep-cherez'], ['aff', 'neg', 'yesno'],
    [np('np', ['n-chas', 'n-minuta', 'n-den', 'n-nedelya', 'n-mesyats', 'n-god'].map(getWord), { number: 'sg', case: 'acc', dets: 'none' }),
     free('pron', SUBJECT_PRONOUNS),
     free('v', ['v-poehat', 'v-pozvonit', 'v-vernutsya', 'v-pridti', 'v-priehat'].map(getWord))],
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const neg = kind === 'neg' ? 'не ' : ''
      const core = `Через ${ruNp(fill, 'np', 'acc')} ${pron.ru} ${neg}${ruVerbForm(v, pron)}`
      return kind === 'yesno' ? `${capitalize(core)}?` : `${capitalize(core)}.`
    },
    (fill, kind) => {
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const noun = fill['np#noun'] as Word
      const neg = kind === 'neg' ? 'no ' : ''
      const un = esGenderOf(noun) === 'f' ? 'una' : 'un'
      const fut = esWordForm(v, esPersonOf(pron))
      const core = `${neg}${fut} dentro de ${un} ${esBase(noun)}`
      return kind === 'yesno' ? `¿${capitalize(fut)} dentro de ${un} ${esBase(noun)}?` : `${capitalize(core)}.`
    },
  ),
  // ==========================================================
  // ВОЛНА B2 (уроки 121–160): сослагательное, догадка, аргументация,
  // уступка, глаголы с предлогами, сроки, косвенный вопрос «ли»,
  // пожелания. Русская трудность — «бы» + прошедшее и падежи с
  // предлогами; испанский глосс — condicional / futuro perfecto
  // ==========================================================

  // 121. «Если бы я знал, я бы позвонил.» ↔ «Si lo hubiera sabido,
  // habría llamado» — сослагательное: «бы» в обеих частях
  tpl('t-esli-by', 121, 'condicional', ['c-esli-by'], ['aff'],
    [free('v1', B2_SI_VERBS),
     free('pron', SUBJECT_PRONOUNS),
     free('v2', (chosen) => B2_COND_VERBS.filter((x) => x.id !== (chosen['v1'] as Word | undefined)?.id))],
    (fill) => {
      const v1 = fill['v1'] as Word
      const pron = fill['pron'] as Word
      const v2 = fill['v2'] as Word
      return `Если бы ${pron.ru} ${ruPastOf(v1, pron)}, ${pron.ru} бы ${ruPastOf(v2, pron)}.`
    },
    (fill) => {
      const v1 = fill['v1'] as Word
      const pron = fill['pron'] as Word
      const v2 = fill['v2'] as Word
      const si = ES_SI_HUBIERA[v1.id] ?? 'Si lo hubiera sabido'
      const habria = ES_HABRIA[v2.id] ?? 'habría llamado'
      return `${si}, ${pron.es} ${habria}.`
    },
  ),

  // 122. «Я хотел бы кофе.» ↔ «Querría un café» — вежливое желание:
  // прошедшее + бы (род по подлежащему: хотела бы)
  tpl('t-khotel-by', 122, 'condicional', ['v-khotet'], ['aff'],
    [free('pron', SUBJECT_PRONOUNS), np('np', WANT_NOUNS, { case: 'acc', dets: 'none', nounFilter: (n) => verbObjCompatible(getWord('v-khotet'), n) })],
    (fill) => {
      const pron = fill['pron'] as Word
      return `${capitalize(pron.ru)} ${ruPastOf(getWord('v-khotet'), pron)} бы ${ruNp(fill, 'np', 'acc')}.`
    },
    (fill) => {
      const pron = fill['pron'] as Word
      const group = esNp(fill, 'np', { bare: true, massBare: true })
      const person = esPersonOf(pron)
      const querria: Record<string, string> = {
        '1s': 'Querría', '2s': 'Querría', '3s': 'Querría',
        '1p': 'Querríamos', '2p': 'Querrían', '3p': 'Querrían',
      }
      return `${querria[person]} ${group}.`
    },
  ),

  // 123. «Он, наверное, уже ушёл.» ↔ «Seguramente ya se habrá ido» —
  // догадка о прошлом: прошедшее против futuro perfecto
  tpl('t-naverno-uzhe', 123, 'suposición', [], ['aff'],
    [free('m', SUPPOSE_MARKERS), free('pron', SUBJECT_PRONOUNS),
     free('v', (chosen) => B2_SUPPOSE_VERBS.filter((x) => x.id !== 'v-priehat' || (chosen['m'] as Word | undefined)?.id !== 'adv-dolzhno-byt'))],
    (fill) => {
      const m = fill['m'] as Word
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      return `${capitalize(pron.ru)}, ${m.ru}, уже ${ruPastOf(v, pron)}.`
    },
    (fill) => {
      const m = fill['m'] as Word
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const habra = ES_HABRA[v.id] ?? 'habrá salido'
      return `${capitalize(pron.es)}, ${ES_SUPPOSE[m.id] ?? m.es}, ya ${habra}.`
    },
  ),

  // 125. «Он не только читает, но и пишет.» ↔ «No solo lee, sino que
  // también escribe» — коннектор второй части «но и»
  tpl('t-ne-tolko', 125, 'conectores', ['c-ne-tolko'], ['aff'],
    [free('pron', SUBJECT_PRONOUNS),
     free('v1', B2_NOTONLY_VERBS),
     free('v2', (chosen) => B2_NOTONLY_VERBS.filter((x) => x.id !== (chosen['v1'] as Word | undefined)?.id))],
    (fill) => {
      const pron = fill['pron'] as Word
      const v1 = fill['v1'] as Word
      const v2 = fill['v2'] as Word
      return `${capitalize(pron.ru)} не только ${ruVerbForm(v1, pron)}, но и ${ruVerbForm(v2, pron)}.`
    },
    (fill) => {
      const pron = fill['pron'] as Word
      const v1 = fill['v1'] as Word
      const v2 = fill['v2'] as Word
      return `${capitalize(pron.es)} no solo ${esWordForm(v1, esPersonOf(pron))}, sino que también ${esWordForm(v2, esPersonOf(pron))}.`
    },
  ),

  // 126. «Несмотря на дождь, он всё-таки вышел.» ↔ «A pesar de la
  // lluvia, aun así salió» — уступка: несмотря на + винительный
  tpl('t-nesmotrya-na', 126, 'conectores', ['prep-nesmotrya-na'], ['aff'],
    [free('n', B2_DESPITE_NOUNS), free('pron', SUBJECT_PRONOUNS),
     free('v', (chosen) => B2_DESPITE_VERBS.filter((x) => x.id !== 'v-priehat' || true))],
    (fill) => {
      const n = fill['n'] as Word
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      return `Несмотря на ${ruNounForm(n, 'acc', 'sg')}, ${pron.ru} всё-таки ${ruPastOf(v, pron)}.`
    },
    (fill) => {
      const n = fill['n'] as Word
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const es = esClean(esPrimary(n))
      const peso = es.startsWith('el ') ? 'A pesar del ' + es.slice(3) : 'A pesar de ' + es
      return `${peso}, ${pron.es} aun así ${esPastForm(v.verb?.esInf ?? 'salir', esPersonOf(pron))}.`
    },
  ),

  // 127. «Это зависит от погоды.» ↔ «Eso depende del tiempo» —
  // глагол + от + родительный (проверка падежа)
  tpl('t-zaviset-ot', 127, 'verbo+preposición', ['v-zaviset'], ['aff', 'neg'],
    [free('n', B2_ZAVISIT_NOUNS)],
    (fill, kind) => {
      const n = fill['n'] as Word
      const neg = kind === 'neg' ? 'не ' : ''
      return `Это ${neg}зависит от ${ruNounForm(n, 'gen', 'sg')}.`
    },
    (fill, kind) => {
      const n = fill['n'] as Word
      const neg = kind === 'neg' ? 'no ' : ''
      const es = esClean(esPrimary(n))
      const de = es.startsWith('el ') ? 'del ' + es.slice(3) : 'de ' + es
      return `Eso ${neg}depende ${de}.`
    },
  ),

  // 129. «Он хорошо обращается с клиентами.» ↔ «Trata bien a los
  // clientes» — обращаться С + творительный мн.ч.
  tpl('t-obraschatsya-s', 129, 'verbo+preposición', ['v-obraschatsya'], ['aff', 'neg'],
    [free('m', B2_MANNER_ADVS), free('n', B2_OBRASCH_NOUNS)],
    (fill) => {
      const m = fill['m'] as Word
      const n = fill['n'] as Word
      return `Он ${m.ru} обращается с ${ruNounForm(n, 'instr', 'pl')}.`
    },
    (fill, kind) => {
      const m = fill['m'] as Word
      const n = fill['n'] as Word
      const neg = kind === 'neg' ? 'no ' : ''
      return `${neg}Trata ${m.es} a ${esPluralEs(n)}.`
    },
  ),

  // 130. «К пятнице я закончу работу.» ↔ «Para el viernes
  // terminaré el trabajo» — срок: к + дательный, будущее совершенное
  tpl('t-k-days', 130, 'tiempo', ['prep-k'], ['aff', 'neg'],
    [free('n', B2_DEADLINE_DAYS), free('pron', SUBJECT_PRONOUNS),
     free('v', B2_DEADLINE_VERBS), np('np', B2_DEADLINE_NOUNS, { case: 'acc', dets: 'none' })],
    (fill, kind) => {
      const n = fill['n'] as Word
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const neg = kind === 'neg' ? 'не ' : ''
      return `К ${ruNounForm(n, 'dat', 'sg')} ${pron.ru} ${neg}${ruVerbForm(v, pron)} ${ruNp(fill, 'np', 'acc')}.`
    },
    (fill, kind) => {
      const n = fill['n'] as Word
      const pron = fill['pron'] as Word
      const v = fill['v'] as Word
      const neg = kind === 'neg' ? 'no ' : ''
      const obj = esClean(esPrimary(fill['np#noun'] as Word))
      return `Para ${esClean(esPrimary(n))} ${neg}${esWordForm(v, esPersonOf(pron))} ${obj}.`
    },
  ),

  // 154. «Он спросил, приеду ли я завтра.» ↔ «Preguntó si vendría
  // mañana» — косвенный вопрос с «ли»: время НЕ сдвигается по-русски,
  // испанский даёт condicional
  tpl('t-sprosil-li', 154, 'habla indirecta', ['c-li'], ['aff'],
    [free('pron', SUBJECT_PRONOUNS), free('m', FUT_MARKERS),
     free('v', B1_SAY_VERBS)],
    (fill) => {
      const pron = fill['pron'] as Word
      const m = fill['m'] as Word
      const v = fill['v'] as Word
      // спросил ОН, спрашивают О НЕБЕ «я»: классический косвенный вопрос
      return `${capitalize(pron.ru)} ${ruPastOf(getWord('v-sprosit'), pron)}, ${ruVerbForm(v, getWord('p-ya'))} ли я ${m.ru}?`
    },
    (fill) => {
      const pron = fill['pron'] as Word
      const m = fill['m'] as Word
      const v = fill['v'] as Word
      const cond = ES_COND_LI[v.id] ?? 'vendría'
      return `${capitalize(esPastForm('preguntar', esPersonOf(pron)))} si ${cond} ${m.es}.`
    },
  ),

  // 156. «Хоть бы дождь кончился!» ↔ «¡Ojalá pare la lluvia!» —
  // пожелание-сослагание: хоть бы + прошедшее
  tpl('t-hot-by', 156, 'condicional', ['c-hot-by'], ['aff'],
    [free('n', ['n-dozhd', 'n-sneg'].map(getWord))],
    (fill) => {
      const n = fill['n'] as Word
      return `Хоть бы ${n.ru} ${ruVerbPast(getWord('v-konchitsya'), 'm', 'sg')}!`
    },
    (fill) => {
      const n = fill['n'] as Word
      return ES_OJALA[n.id] ?? '¡Ojalá pare la lluvia!'
    },
  ),
]

/** Сезонные наречия для t-seasons: летом/зимой/весной/осенью */
const SEASON_RU: Record<string, string> = {
  'n-leto': 'Летом',
  'n-zima': 'Зимой',
  'n-vesna': 'Весной',
  'n-osen': 'Осенью',
}

/** Пустые/неестественные места в шаблонах перемещения и локации:
 *  «иду в место», «буду в стране» — не говорят */
function goPlaceOk(n: Word): boolean {
  return n.id !== 'n-lugar' && n.id !== 'n-pais'
}

/** Все шаблоны (сортировка по уроку — стабильный порядок в списке) */
export function allTemplates(): Template[] {
  return [...TEMPLATES].sort((a, b) => a.lesson - b.lesson || a.id.localeCompare(b.id))
}

export { SUBJECT_PRONOUNS as SUBJECTS }
