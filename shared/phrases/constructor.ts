// ============================================================
// shared/phrases/constructor.ts — «Конструктор фраз»
// (страница /phrases, зеркало vamos 5fc6bd7 + 8ab8a51).
//
// Концепция: пользователь выбирает тип предложения → шаблон →
// видит готовую случайную фразу, собранную из ВЫУЧЕННЫХ слов.
// Кнопка «Armar al azar» генерирует новую фразу того же шаблона.
// Палитры слов нет — пользователь наблюдает паттерн в разных
// лексических вариациях (enriched input / input flooding).
//
// Зеркальные отличия от vamos (davai: цель — русский, UI — es-419):
// — «сгенерированная фраза» → sampleFill + render (русский текст)
//   и es (испанский перевод);
// — токены ролевой раскраски — по РУССКОЙ фразе (wordForms даёт
//   русские формы слова);
// — подписи слотов и формулы плиток — на испанском;
// — worked-примеры (guidedFill) в davai пока нет: первая сборка
//   шаблона идёт обычным случайным генератором (волна 2).
// ============================================================

import type { LevelId } from '../data/lessons'
import { lessonLevel, LEVEL_ORDER } from '../data/lessons'
import { ALL_WORDS } from '../data/words'
import { wordForms } from '../practice'
import type { Word } from '../types'
import { allTemplates } from './templates'
import { countTemplate, sampleFill, templateReady } from './engine'
import type { Fill, PhraseKind, Template, Unit } from './schema'

// ============================================================
// Педагогический резолвер: трудность шаблона
// ============================================================

/**
 * Трудность шаблона независимо от урока (урок ≠ трудность: учащийся
 * может знать слова урока 5, но не знать урока 3). Явная difficulty
 * переопределяет урок — иначе гейт по уровню урока как раньше.
 */
export function templateDifficulty(t: Template): LevelId {
  return t.difficulty ?? lessonLevel(t.lesson)
}

// ============================================================
// Типы предложения (ТЗ: statement | question | negative)
// ============================================================

/** Тип предложения в конструкторе */
export type ConstructorType = 'statement' | 'question' | 'negative'

/** Варианты шаблонов, обслуживающие тип предложения */
export const TYPE_KINDS: Record<ConstructorType, PhraseKind[]> = {
  statement: ['aff'],
  question: ['yesno', 'qw'],
  negative: ['neg'],
}

/** Шаблон поддерживает тип предложения? */
export function templateHasType(t: Template, type: ConstructorType): boolean {
  return TYPE_KINDS[type].some((k) => t.variants.includes(k))
}

/**
 * Какой вариант шаблона использовать для генерации. У вопросительного
 * предпочитаем «qw» (с вопросительным словом) — «yesno» остаётся
 * шаблонам без вопросительного слова.
 */
export function kindForType(t: Template, type: ConstructorType): PhraseKind | null {
  for (const k of TYPE_KINDS[type]) if (t.variants.includes(k)) return k
  return null
}

// ============================================================
// MasteryGate (mastery learning, Bloom): сложная конструкция
// открывается после прочного освоения базовой
// ============================================================

/** Что вернул замок: порог не набран */
export interface TemplateLock {
  /** Базовый шаблон, чьё освоение открывает замок */
  prevId: string
  /** Сколько верных сборок нужно */
  threshold: number
  /** Сколько уже есть */
  have: number
}

/**
 * Замок шаблона по masteryGate: шаблон закрыт, пока у prevTemplateId
 * меньше threshold верных сборок (агрегат по progress.phrases — сумма
 * correct по вариантам из templateProgressOf). Открыт (null) — без
 * masteryGate или порог набран.
 */
export function templateLock(
  t: Template,
  mastery: Record<string, number> | undefined,
): TemplateLock | null {
  const g = t.masteryGate
  if (!g) return null
  const have = mastery?.[g.prevTemplateId] ?? 0
  return have >= g.threshold ? null : { prevId: g.prevTemplateId, threshold: g.threshold, have }
}

// ============================================================
// Скрытые шаблоны: фиксированные формулы (приветствия, вежливость,
// «какая погода?», «который час», праздники) — собирать из плиток
// нечего, они и так целиком в практике. Шаблоны с осями (t-nublado,
// t-weather-precip, t-hace-grados…) остаются — они собираются.
// ============================================================

export const CONSTRUCTOR_HIDDEN_IDS: ReadonlySet<string> = new Set([
  't-greet',
  't-service',
  't-qw-kak-ty',
  't-kakaya-pogoda',
  't-que-hora-es',
  't-cumple',
  't-novyy-god',
  't-zhelat',
])

/**
 * Пулы шаблонов по типам предложения. Шаблон проходит фильтр, если:
 * 1) уровень урока шаблона ≤ уровня пользователя (level gate);
 * 2) все requires выучены (только выученные слова);
 * 3) в шаблоне есть хоть одна собираемая фраза (countTemplate > 0).
 * Сортировка — педагогический приоритет: урок, длина паттерна, id
 * (короткие простые паттерны первыми — ТЗ byPedagogicalPriority).
 */
export function constructorPools(
  level: LevelId,
  known: Set<string>,
): Record<ConstructorType, Template[]> {
  const maxOrder = LEVEL_ORDER[level]
  const master = allTemplates()
    .filter((t) => !CONSTRUCTOR_HIDDEN_IDS.has(t.id))
    // Зона ближайшего развития (Vygotsky): трудность шаблона — это
    // не обязательно его урок; explicit difficulty переопределяет
    // lessonLevel (см. templateDifficulty)
    .filter((t) => LEVEL_ORDER[templateDifficulty(t)] <= maxOrder)
    .filter((t) => t.requires.every((id) => known.has(id)))
    .filter((t) => countTemplate(t, known) > 0)
    .sort(
      (a, b) =>
        a.lesson - b.lesson ||
        a.units.length - b.units.length ||
        a.id.localeCompare(b.id),
    )
  const res: Record<ConstructorType, Template[]> = {
    statement: [],
    question: [],
    negative: [],
  }
  for (const t of master) {
    for (const type of Object.keys(res) as ConstructorType[]) {
      if (templateHasType(t, type)) res[type].push(t)
    }
  }
  return res
}

// ============================================================
// Слоты: подписи-«скелет» шаблона для экрана фразы (es-419)
// ============================================================

/** Подписи осей по роли свободной оси (когда слова оси — функция
 *  от заполнения и часть речи первого слова не узнать) */
const ROLE_LABELS: Record<string, string> = {
  s: 'Quién',
  pron: 'Quién',
  pron2: 'Quién',
  v: 'Acción',
  v1: 'Acción',
  v2: 'Acción',
  inf: 'Acción',
  o: 'Qué',
  n: 'Quién/Qué',
  x: 'Quién/Qué',
  wx: 'Quién/Qué',
  a: 'Rasgo',
  adj: 'Rasgo',
  adv: 'Circunstancia',
  m: 'Grado',
  m2: 'Grado',
  num: 'Cuánto',
  ord: 'Orden',
  money: 'Cuánto',
  pais: 'País',
  place: 'Lugar',
  qw: 'Pregunta',
}

/** Подписи по части речи первого слова статической оси */
const POS_LABELS: Record<string, string> = {
  pronoun: 'Quién',
  noun: 'Quién/Qué',
  verb: 'Acción',
  adjective: 'Rasgo',
  adverb: 'Circunstancia',
  number: 'Cuánto',
  question: 'Pregunta',
  determiner: 'Determinante',
  preposition: 'Preposición',
  conjunction: 'Conector',
  construction: 'Construcción',
}

function axisLabel(unit: Extract<Unit, { kind: 'free' }>): string {
  if (Array.isArray(unit.words) && unit.words.length > 0) {
    return POS_LABELS[unit.words[0]!.pos] ?? ROLE_LABELS[unit.role] ?? 'Palabra'
  }
  return ROLE_LABELS[unit.role] ?? 'Palabra'
}

/**
 * Схема слотов шаблона — подписи по юнитам в порядке перечисления:
 * «[Quién] → [Acción] → [Qué]». В davai два вида юнитов: свободная
 * ось и именная группа.
 */
export function templateSlots(t: Template): string[] {
  const out: string[] = []
  for (const u of t.units) {
    switch (u.kind) {
      case 'free':
        out.push(axisLabel(u))
        break
      case 'np':
        out.push('Quién/Qué')
        break
    }
  }
  // «Acción» рядом с «Acción» (модальный + инфинитив) не дублируем
  const dedup = out.filter((s, i) => i === 0 || s !== out[i - 1])
  // Фиксированные фразы без юнитов — шаблон целиком: подпись одна
  return dedup.length > 0 ? dedup : ['Frase']
}

// ============================================================
// Формула плитки (title): явная t.title или производная по юнитам.
// Производная называет части речи по-испански — «pronombre +
// verbo + sustantivo»; вместе с бейджем группы плитка читается.
// ============================================================

/** Слово формулы по части речи (испанская метка для пилюли) */
const POS_TITLE_WORDS: Record<string, string> = {
  pronoun: 'pronombre',
  noun: 'sustantivo',
  verb: 'verbo',
  adjective: 'adjetivo',
  adverb: 'adverbio',
  number: 'número',
  question: 'palabra interrogativa',
  determiner: 'determinante',
  preposition: 'preposición',
  conjunction: 'conector',
  construction: 'construcción',
}

/** Слово формулы по роли функциональной оси */
const ROLE_TITLE_WORDS: Record<string, string> = {
  s: 'pronombre',
  pron: 'pronombre',
  pron2: 'pronombre',
  v: 'verbo',
  v1: 'verbo',
  v2: 'verbo',
  inf: 'infinitivo',
  o: 'sustantivo',
  n: 'sustantivo',
  x: 'sustantivo',
  wx: 'palabra interrogativa',
  a: 'adjetivo',
  adj: 'adjetivo',
  adv: 'adverbio',
  m: 'adverbio',
  m2: 'adverbio',
  num: 'número',
  ord: 'número',
  money: 'número',
  pais: 'sustantivo',
  place: 'sustantivo',
  qw: 'palabra interrogativa',
}

function unitTitlePart(u: Unit): string {
  if (u.kind === 'np') {
    // Именная группа: сущ. (+ прилагательное при withAdj)
    return u.withAdj ? 'sustantivo + adjetivo' : 'sustantivo'
  }
  if (Array.isArray(u.words) && u.words.length > 0) {
    return POS_TITLE_WORDS[u.words[0]!.pos] ?? ROLE_TITLE_WORDS[u.role] ?? 'palabra'
  }
  return ROLE_TITLE_WORDS[u.role] ?? 'palabra'
}

/** Формула конструкции: явное название шаблона или вывод по юнитам */
export function templateTitleOf(t: Template): string {
  if (t.title) return t.title
  const parts = t.units.map(unitTitlePart)
  // «verbo + verbo» (модальный + инфинитив) не дублируем
  const dedup = parts.filter((s, i) => i === 0 || s !== parts[i - 1])
  return dedup.length > 0 ? dedup.join(' + ') : t.group
}

// ============================================================
// Счётчики
// ============================================================

/** Плитка экрана 2: шаблон + счётчик фраз выбранного типа */
export interface ConstructorTile {
  template: Template
  count: number
}

/**
 * Число фраз шаблона ОДНОГО варианта. Движок davai считает
 * countTemplate = (сборок заполнения) × variants.length — каждая
 * сборка рендерит ВСЕ варианты, поэтому точный счёт варианта —
 * целочисленное деление на число вариантов.
 */
export function countOfKind(t: Template, known: Set<string>, kind: PhraseKind): number {
  if (!t.variants.includes(kind)) return 0
  return Math.round(countTemplate(t, known) / t.variants.length)
}

// ============================================================
// Случайная фраза + буферы недавних (ТЗ п. 8)
// ============================================================

/** Токен фразы для цветовой подсветки слотов: текст и класс роли
 *  (.word-tile--* в main.css — та же легенда, что у «Сборки фразы») */
export interface PhraseToken {
  text: string
  cls: string
}

/** Цвет токена по роли слова — как POS_COLOR в QuizBuild */
const TOKEN_COLOR: Partial<Record<Word['pos'], string>> = {
  verb: 'verb',
  noun: 'noun',
  adjective: 'adj',
  preposition: 'prep',
  determiner: 'prep',
  pronoun: 'pronoun',
  adverb: 'adverb',
}

/**
 * Разложить РУССКУЮ фразу на токены с классом роли. Слова фразы
 * резолвятся по формам слов заполнения (+requires): wordForms даёт
 * все падежные/глагольные формы. Служебные склейки («не», «у меня
 * есть») и пунктуация остаются нейтральными — серые, как плитки
 * .word-tile--none.
 */
export function phraseTokens(ru: string, words: Word[]): PhraseToken[] {
  const posOf = new Map<string, Word['pos']>()
  for (const w of words) {
    for (const f of wordForms(w)) if (!posOf.has(f)) posOf.set(f, w.pos)
  }
  return ru
    .split(/\s+/)
    .filter(Boolean)
    .map((tok) => {
      const bare = tok.toLowerCase().replace(/[«»()]/g, '').replace(/[?!,.;:—–-]/g, '')
      const pos = posOf.get(bare)
      const color = pos ? TOKEN_COLOR[pos] : undefined
      return { text: tok, cls: color ? `word-tile--${color}` : '' }
    })
}

/** Сгенерированная фраза (ТЗ GeneratedPhrase): ru — целевой текст,
 *  es — испанский перевод (поля зеркалят EnumeratedPhrase движка) */
export interface GeneratedPhrase {
  /** Идентичность: templateId + id слов заполнения + вариант */
  id: string
  templateId: string
  kind: PhraseKind
  /** Испанский перевод */
  es: string
  /** Русская фраза (целевой язык) */
  ru: string
  /** id слов заполнения — для буфера недавних слов */
  wordIds: string[]
  /** Токены с ролями — для подсветки слотов */
  tokens: PhraseToken[]
  /** Схема слотов шаблона («Quién → Acción → Qué») */
  slots: string[]
}

/** Ключ заполнения — как phraseKeyWithIndexes движка (движок приватный) */
export function phraseIdOf(t: Template, fill: Fill, kind: PhraseKind): string {
  const ids = Object.values(fill)
    .filter((v): v is Word => !!v && typeof v === 'object' && 'id' in v)
    .map((w) => w.id)
    .sort()
  return `${t.id}|${ids.join(',')}|${kind}`
}

function fillWordIds(fill: Fill): string[] {
  const ids: string[] = []
  for (const v of Object.values(fill)) {
    if (v && typeof v === 'object' && 'id' in v && !ids.includes(v.id)) ids.push(v.id)
  }
  return ids
}

function fillWords(fill: Fill): Word[] {
  const out: Word[] = []
  for (const v of Object.values(fill)) {
    if (v && typeof v === 'object' && 'id' in v && !out.some((w) => w.id === v.id)) {
      out.push(v as Word)
    }
  }
  return out
}

/** Слово словаря по id — для requires-слов фразы: они не в заполнении,
 *  но в тексте фразы */
function wordById(id: string): Word | undefined {
  return ALL_WORDS.find((w) => w.id === id)
}

function buildGenerated(t: Template, fill: Fill, kind: PhraseKind): GeneratedPhrase {
  const wordIds = fillWordIds(fill)
  const extra: Word[] = []
  for (const id of t.requires) {
    const w = wordById(id)
    if (w) extra.push(w)
  }
  const words = [...fillWords(fill), ...extra.filter((w) => !wordIds.includes(w.id))]
  const ru = t.render(fill, kind)
  return {
    id: phraseIdOf(t, fill, kind),
    templateId: t.id,
    kind,
    ru,
    es: t.es(fill, kind),
    wordIds,
    tokens: phraseTokens(ru, words),
    slots: templateSlots(t),
  }
}

// ============================================================
// Буферы недавних фраз/слов (ТЗ п. 8.4): максимум 3 id фраз и
// 15 id слов, FIFO. Без буфера кнопка «Armar al azar» при
// маленьком пуле выдавала бы одни и те же фразы.
// ============================================================

export const MAX_RECENT_PHRASES = 3
export const MAX_RECENT_WORDS = 15

export interface RecentBuffers {
  phraseIds: string[]
  wordIds: string[]
}

export function emptyBuffers(): RecentBuffers {
  return { phraseIds: [], wordIds: [] }
}

export function pushRecent(buf: RecentBuffers, phrase: GeneratedPhrase): void {
  buf.phraseIds = [...buf.phraseIds, phrase.id].slice(-MAX_RECENT_PHRASES)
  buf.wordIds = [...buf.wordIds, ...phrase.wordIds].slice(-MAX_RECENT_WORDS)
}

/**
 * Случайная фраза шаблона из выученных слов. Жёсткий запрет — фраза
 * из буфера недавних (не показывается дважды подряд и в окне 3);
 * мягкое предпочтение — слова, не встречавшиеся в последних фразах
 * (попытки до тех пор, пока не найдётся «свежее» заполнение или не
 * кончатся попытки). null — шаблон не собирается.
 */
export function generateRandomPhrase(
  t: Template,
  known: Set<string>,
  kind: PhraseKind,
  recent: RecentBuffers,
  rand: () => number = Math.random,
  maxAttempts = 24,
): GeneratedPhrase | null {
  if (!kind || !t.variants.includes(kind) || !templateReady(t, known)) return null
  let best: { fill: Fill; overlap: number } | null = null
  for (let i = 0; i < maxAttempts; i++) {
    const fill = sampleFill(t, known, rand)
    if (!fill) return null
    const id = phraseIdOf(t, fill, kind)
    if (recent.phraseIds.includes(id)) continue
    const overlap = fillWordIds(fill).filter((w) => recent.wordIds.includes(w)).length
    if (!best || overlap < best.overlap) best = { fill, overlap }
    if (best.overlap === 0) break
  }
  return best ? buildGenerated(t, best.fill, kind) : null
}

// ============================================================
// «Собери сам по цели» (генеративное ядро): карта коммуникативных
// целей. Данные t.goal в davai появятся в волне 2 — пока пул пуст,
// экран не показывается (кнопка скрывается по goals.length)
// ============================================================

/**
 * Карта целей «Собери сам»: шаблоны с t.goal среди играбельных
 * (замки и скрытые уже отфильтрованы вызывающим). Порядок — по уроку
 * (от простого к сложному).
 */
export function goalPool(playable: Template[]): Template[] {
  return playable
    .filter((t) => !!t.goal)
    .sort((a, b) => a.lesson - b.lesson || a.id.localeCompare(b.id))
}

// ============================================================
// «Микс шаблонов» и «Шаблон недели» (интерливинг и автономия)
// ============================================================

/**
 * Микс шаблонов: выбрать шаблон для следующей фразы сессии. Жёсткое
 * ограничение — не более 2 фраз подряд из одного шаблона (если кроме
 * «последних двух» ничего нет — разрешаем любой); мягкий вес —
 * шаблоны, встречавшиеся чаще, выпадают реже (w = 1 / (1 + count)).
 * Пустой пул → null.
 */
export function pickMixTemplate(
  pool: Template[],
  recent: string[],
  rand: () => number = Math.random,
): Template | null {
  if (pool.length === 0) return null
  // Жёсткое окно «≤ 2 подряд»: исключаем шаблоны из двух последних
  const window = recent.slice(-2)
  const hard = pool.filter((t) => !window.includes(t.id))
  const candidates = hard.length > 0 ? hard : pool
  const counts = new Map<string, number>()
  for (const id of recent) counts.set(id, (counts.get(id) ?? 0) + 1)
  // Взвешенная жеребьёвка: свежие шаблоны тяжелее
  const weights = candidates.map((t) => 1 / (1 + (counts.get(t.id) ?? 0)))
  const total = weights.reduce((a, b) => a + b, 0)
  let r = rand() * total
  for (let i = 0; i < candidates.length; i++) {
    r -= weights[i]!
    if (r <= 0) return candidates[i]!
  }
  return candidates[candidates.length - 1]!
}

/**
 * «Шаблон недели»: один выделенный шаблон недели среди доступных.
 * Выбор ДЕТЕРМИНИРОВАННЫЙ и стабильный в течение недели —
 * hash(weekKey + templateId), чтобы у всех сессий недели он совпадал
 * и не прыгал при смене уровня/словаря. Пустой пул → null.
 */
export function templateOfWeek(pool: Template[], weekKey: string): Template | null {
  if (pool.length === 0) return null
  let best: { t: Template; h: number } | null = null
  for (const t of pool) {
    const h = strHash(`${weekKey}#${t.id}`)
    if (!best || h > best.h) best = { t, h }
  }
  return best?.t ?? null
}

/** ISO-неделя ключом «2026-W05»: смена недели меняет шаблон недели */
export function isoWeekKey(d: Date = new Date()): string {
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))
  const day = date.getUTCDay() || 7
  date.setUTCDate(date.getUTCDate() + 4 - day)
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1))
  const week = Math.ceil(((date.getTime() - yearStart.getTime()) / DAY_MS + 1) / 7)
  return `${date.getUTCFullYear()}-W${String(week).padStart(2, '0')}`
}

const DAY_MS = 86_400_000

/** Стабильный 32-битный hash строки (FNV-1a) — для «шаблона недели» */
function strHash(s: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}

// ============================================================
// «Фраза дня»: детерминированная фраза суток + кнопка «Compartir».
// Шаблон — hash(dayKey + id), заполнение — seeded PRNG: у всех
// сессий дня (и после перезагрузки) фраза одна и та же
// ============================================================

/** Ключ суток «2026-12-27» (локальная дата — день меняется в полночь) */
export function isoDayKey(d: Date = new Date()): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/** Детерминированный PRNG (mulberry32) от строкового seed */
export function seededRandom(seed: string): () => number {
  let h = strHash(seed) || 1
  return () => {
    h = (h + 0x6d2b79f5) | 0
    let x = Math.imul(h ^ (h >>> 15), 1 | h)
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296
  }
}

/** Первый поддерживаемый шаблоном тип предложения
 *  (statement → question → negative) — для фразы дня и микса */
export function firstTypeOf(t: Template): ConstructorType | null {
  for (const type of ['statement', 'question', 'negative'] as ConstructorType[]) {
    if (templateHasType(t, type)) return type
  }
  return null
}

/**
 * Фраза дня: кандидаты по убыванию hash суток, берётся ПЕРВЫЙ,
 * который реально собирается из выученных слов (requires/countTemplate)
 * — жребий стабилен весь день: заполнение seeded PRNG, буферы пусты.
 * null — пул пуст или не собрался ни один кандидат.
 */
export function phraseOfTheDay(
  pool: Template[],
  known: Set<string>,
  dayKey: string,
): GeneratedPhrase | null {
  const ranked = pool
    .map((t) => ({ t, h: strHash(`${dayKey}#${t.id}`) }))
    .sort((a, b) => b.h - a.h)
    .slice(0, 12)
  for (const { t } of ranked) {
    const type = firstTypeOf(t)
    const kind = type ? kindForType(t, type) : null
    if (!kind) continue
    const p = generateRandomPhrase(t, known, kind, emptyBuffers(), seededRandom(`day:${dayKey}:${t.id}`))
    if (p) return p
  }
  return null
}
