// ============================================================
// shared/phrases/engine.ts — комбинаторный движок фраз DAVAI.
//
// Три операции поверх шаблонов (schema.ts):
// 1. count(template, known) — сколько фраз собирается из известных слов
//    (точная комбинаторика, аналитическая — не перебор);
// 2. gains(template, known) — сколько фраз добавит каждое новое слово
//    (дельта по одной оси — база для «выучишь X → будешь знать Y»);
// 3. enumerate / sample — детерминированное перечисление для пагинации
//    и случайный выбор для упражнений.
// ============================================================

import type { GramNumber, RuCase, Word } from '../types'
import type { Fill, PhraseKind, Template, Unit } from './schema'
import { phraseKey } from './schema'
import { ALL_ADJECTIVES, adjNounCompatible, compatibleAdjsOf, SUBJECT_PRONOUNS, DETERMINERS_ALL } from './templates'
import { ruNp, esNp } from './templates'

// ============================================================
// Вспомогательные выборки
// ============================================================

/** Определители юнита np по набору (кеш на уровне модуля: набор
 *  вычислялся заново на каждую ветку рекурсии и каждого кандидата) */
const detWordsCache = new Map<string, Word[]>()
function detWordsOf(set: 'poss' | 'dem' | 'poss-dem' | 'none'): Word[] {
  if (set === 'none') return []
  let cached = detWordsCache.get(set)
  if (!cached) {
    const poss = DETERMINERS_ALL.filter((d) => d.det?.kind === 'possessive')
    const dem = DETERMINERS_ALL.filter((d) => d.det?.kind === 'demonstrative')
    cached = set === 'poss' ? poss : set === 'dem' ? dem : [...poss, ...dem]
    detWordsCache.set(set, cached)
  }
  return cached
}

// ============================================================
// Мемоизация выборок на один проход прироста (gainsTemplate).
// Фильтры осей (nounFilter/detFilter — функции над выбранными
// словами) и совместимость прилагательных НЕ зависят от состава
// известных слов, но при подсчёте прироста countTemplate вызывается
// заново на каждого кандидата (известные слова меняются на одно
// слово) — фильтры пересчитывали одни и те же коллокации сотни раз:
// страница «Слова» (60 × opportunityFor) на этом блокировала UI
// на десятки секунд. Кешируем выборку ДО проверки known (чистая
// функция от юнита и выбранных слов) — проверка known дешёвая.
// ============================================================
interface CountMemo {
  /** nounFilter-фильтрованные существительные (known-независимые) */
  rawNouns: Map<string, Word[]>
  /** detFilter-фильтрованные определители (known-независимые) */
  rawDets: Map<string, Word[]>
  /** прилагательные, совместимые с существительным (known-независимые) */
  rawAdjs: Map<string, Word[]>
  /** итоговые выборки внутри одного вызова countTemplate (known постоянен) */
  dets: Map<string, (Word | null)[]>
}
function newMemo(): CountMemo {
  return { rawNouns: new Map(), rawDets: new Map(), rawAdjs: new Map(), dets: new Map() }
}
/** Сигнатура выбранных слов: только словные записи заполнения */
function chosenKey(chosen: Fill): string {
  const parts: string[] = []
  for (const k of Object.keys(chosen)) {
    const v = chosen[k]
    if (v && typeof v === 'object' && 'id' in v) parts.push(k + ':' + (v as Word).id)
  }
  parts.sort()
  return parts.join('|')
}

/** Числа существительного на оси: 'any' → ед.+мн., но pluralOnly/singularOnly фиксируют */
export function unitNumbers(noun: Word, unitNumber: GramNumber | 'any'): GramNumber[] {
  if (noun.pluralOnly) return unitNumber === 'sg' ? [] : ['pl']
  if (noun.singularOnly) return unitNumber === 'pl' ? [] : ['sg']
  return unitNumber === 'any' ? ['sg', 'pl'] : [unitNumber]
}

/** Число оси np (может зависеть от выбранного местоимения) */
function npUnitNumber(unit: Extract<Unit, { kind: 'np' }>, chosen: Fill): GramNumber | 'any' {
  return typeof unit.number === 'function' ? unit.number(chosen) : unit.number
}

/** Совместимо ли прилагательное с существительным */
export function adjCompatible(adj: Word, noun: Word): boolean {
  return !!adj.adj && adjNounCompatible(adj, noun)
}

function freeWords(unit: Extract<Unit, { kind: 'free' }>, chosen: Fill): Word[] {
  return typeof unit.words === 'function' ? unit.words(chosen) : unit.words
}

/** Существительные оси, прошедшие nounFilter (без проверки known —
 *  фильтр не зависит от состава известных слов, кеш на весь проход) */
function filteredNouns(unit: Extract<Unit, { kind: 'np' }>, chosen: Fill, memo: CountMemo): Word[] {
  const key = unit.role + '|' + chosenKey(chosen)
  const hit = memo.rawNouns.get(key)
  if (hit) return hit
  const out = unit.nounFilter
    ? unit.nouns.filter((n) => unit.nounFilter!(n, chosen))
    : unit.nouns
  memo.rawNouns.set(key, out)
  return out
}

/** Существительные оси np: известные + фильтр + запрет совпадения */
function npNouns(unit: Extract<Unit, { kind: 'np' }>, known: Set<string>, chosen: Fill, memo: CountMemo): Word[] {
  const other = unit.notSameNounAs ? chosen[`${unit.notSameNounAs}#noun`] : undefined
  const otherId =
    other && typeof other === 'object' && 'id' in other ? (other as Word).id : null
  const out: Word[] = []
  for (const n of filteredNouns(unit, chosen, memo)) {
    if (!known.has(n.id)) continue
    if (otherId !== null && n.id === otherId) continue
    out.push(n)
  }
  return out
}

/** Определители оси, прошедшие detFilter (без проверки known) */
function filteredDets(unit: Extract<Unit, { kind: 'np' }>, chosen: Fill, memo: CountMemo): Word[] {
  if (unit.dets === 'none') return []
  const key = unit.role + '|' + chosenKey(chosen)
  const hit = memo.rawDets.get(key)
  if (hit) return hit
  const out = unit.detFilter
    ? detWordsOf(unit.dets).filter((d) => unit.detFilter!(d, chosen))
    : detWordsOf(unit.dets)
  memo.rawDets.set(key, out)
  return out
}

/** Определители оси np: известные + фильтр (bare — null).
 *  known постоянен внутри одного вызова countTemplate — кеш на вызов */
function npDets(unit: Extract<Unit, { kind: 'np' }>, known: Set<string>, chosen: Fill, memo: CountMemo): (Word | null)[] {
  const key = unit.role + '|' + chosenKey(chosen)
  const hit = memo.dets.get(key)
  if (hit) return hit
  const bare: (Word | null)[] = [null]
  const out = bare.concat(filteredDets(unit, chosen, memo).filter((d) => known.has(d.id)))
  memo.dets.set(key, out)
  return out
}

/** Определители оси np ДЛЯ КОНКРЕТНОГО СУЩЕСТВИТЕЛЬНОГО: detFilter видит
 *  уже выбранное существительное оси (chosen[role#noun]) — «эта мама»,
 *  «эта жена» исключаются: родные без указательных (жалоба пользователя:
 *  «этого сына» не говорят — либо просто «сына», либо «своего/моего») */
function npDetsFor(unit: Extract<Unit, { kind: 'np' }>, noun: Word, known: Set<string>, chosen: Fill, memo: CountMemo): (Word | null)[] {
  const key = `${unit.role}#noun`
  const saved = chosen[key]
  chosen[key] = noun
  try {
    return npDets(unit, known, chosen, memo)
  } finally {
    if (saved === undefined) delete chosen[key]
    else chosen[key] = saved
  }
}

/** Прилагательные, совместимые с существительным (без проверки known).
 *  Список берётся из МОДУЛЬНОГО кеша templates (compatibleAdjsOf —
 *  общий для всех вызовов countTemplate; зеркало vamos 4688112),
 *  memo.rawAdjs остаётся как per-call слой по оси */
function compatibleAdjs(unit: Extract<Unit, { kind: 'np' }>, noun: Word, memo: CountMemo): Word[] {
  const key = unit.role + '|' + noun.id
  const hit = memo.rawAdjs.get(key)
  if (hit) return hit
  const out = compatibleAdjsOf(noun)
  memo.rawAdjs.set(key, out)
  return out
}

/** Прилагательные оси np: известные + совместимые (+ null) */
function npAdjs(unit: Extract<Unit, { kind: 'np' }>, noun: Word, known: Set<string>, memo: CountMemo): (Word | null)[] {
  if (!unit.withAdj) return [null]
  const words = compatibleAdjs(unit, noun, memo).filter((a) => known.has(a.id))
  if (!words.length) return unit.adjRequired ? [] : [null]
  if (unit.adjRequired) return words
  return [null, ...words]
}

// ============================================================
// Способы одного юнита
// ============================================================

/**
 * Число заполнений одного юнита (без остальных осей).
 * chosen — уже выбранные слова (для функций-фильтров).
 */
export function unitWays(unit: Unit, known: Set<string>, chosen: Fill): number {
  const memo = newMemo()
  if (unit.kind === 'free') {
    return freeWords(unit, chosen).filter((w) => known.has(w.id)).length
  }
  const nouns = npNouns(unit, known, chosen, memo)
  let ways = 0
  const numSpec = npUnitNumber(unit, chosen)
  const nounAware = unit.detFilterReadsNoun === true
  const detWaysShared = nounAware ? 0 : npDets(unit, known, chosen, memo).length
  for (const noun of nouns) {
    const nums = unitNumbers(noun, numSpec)
    if (!nums.length) continue
    // с флагом detFilter видит существительное оси (родные без указательных)
    const detWays = nounAware ? npDetsFor(unit, noun, known, chosen, memo).length : detWaysShared
    const adjWays = npAdjs(unit, noun, known, memo).length
    ways += nums.length * detWays * adjWays
  }
  return ways
}

/**
 * Заполнение одного юнита по индексу (детерминированное перечисление).
 * Индексы идут по осям: noun × number × det × adj (np) или слова (free).
 */
function unitAt(unit: Unit, known: Set<string>, chosen: Fill, idx: number): void {
  const memo = newMemo()
  if (unit.kind === 'free') {
    const words = freeWords(unit, chosen).filter((w) => known.has(w.id))
    chosen[unit.role] = words[idx % words.length]
    return
  }
  const nouns = npNouns(unit, known, chosen, memo)
  let rest = idx
  const numSpec = npUnitNumber(unit, chosen)
  const nounAware = unit.detFilterReadsNoun === true
  const detsShared = nounAware ? null : npDets(unit, known, chosen, memo)
  for (const noun of nouns) {
    const nums = unitNumbers(noun, numSpec)
    if (!nums.length) continue
    // с флагом detFilter видит существительное оси (родные без указательных)
    // — определители ПО существительному, ways ветки — по своей длине списка
    const dets = nounAware ? npDetsFor(unit, noun, known, chosen, memo) : detsShared!
    const adjs = npAdjs(unit, noun, known, memo)
    const ways = nums.length * dets.length * adjs.length
    if (rest < ways) {
      chosen[`${unit.role}#noun`] = noun
      chosen[`${unit.role}#unit`] = unit as unknown as GramNumber | Word | null
      const num = nums[rest % nums.length]
      rest = Math.floor(rest / nums.length)
      chosen[`${unit.role}#number`] = num
      const det = dets[rest % dets.length]
      rest = Math.floor(rest / dets.length)
      chosen[`${unit.role}#det`] = det
      const adj = adjs[rest % adjs.length]
      chosen[`${unit.role}#adj`] = adj
      return
    }
    rest -= ways
  }
  // не должно случаться при корректном idx
  chosen[`${unit.role}#noun`] = nouns[0]
  chosen[`${unit.role}#unit`] = unit as unknown as GramNumber | Word | null
}

/** Слова заполнения (для озвучки): всё, кроме ссылки на юнит */
function fillWords(fill: Fill): Word[] {
  const words: Word[] = []
  for (const k of Object.keys(fill)) {
    if (k.endsWith('#unit')) continue
    const v = fill[k]
    if (v && typeof v === 'object' && 'id' in v) words.push(v as Word)
  }
  return words
}

// ============================================================
// Операции над шаблонами
// ============================================================

/** Шаблон активен: все обязательные слова известны */
export function templateReady(t: Template, known: Set<string>): boolean {
  return t.requires.every((id) => known.has(id))
}

/** Число фраз шаблона из известных слов (аналитически).
 *  shared — общий known-независимый кеш фильтров на весь проход
 *  прироста (gainsTemplate передаёт один и тот же объект для всех
 *  кандидатов); без него — собственный кеш на вызов */
export function countTemplate(t: Template, known: Set<string>, shared?: CountMemo): number {
  if (!templateReady(t, known)) return 0
  const chosen: Fill = {}
  const memo: CountMemo = shared ? { ...shared, dets: new Map() } : newMemo()
  // Рекурсивный подсчёт: свободные оси ветвятся (фильтры следующих осей
  // могут зависеть от выбранного слова), именные — умножаются
  const rec = (i: number): number => {
    if (i === t.units.length) return 1
    const unit = t.units[i]
    if (unit.kind === 'free') {
      const words = (typeof unit.words === 'function' ? unit.words(chosen) : unit.words).filter((x) => known.has(x.id))
      let sum = 0
      for (const w of words) {
        chosen[unit.role] = w
        sum += rec(i + 1)
      }
      delete chosen[unit.role]
      return sum
    }
    const nouns = npNouns(unit, known, chosen, memo)
    if (!nouns.length) return 0
    // Число и определители оси зависят только от выбранных слов ДРУГИХ
    // осей (detFilter читает chosen['pron'] и т.п.), поэтому по умолчанию
    // вычисляются ОДИН РАЗ на узел. Флаг detFilterReadsNoun — исключение:
    // detFilter видит своё существительное оси («эта мама» — родные без
    // указательных, жалоба пользователя), определители ПО существительному
    const numSpec = npUnitNumber(unit, chosen)
    const nounAware = unit.detFilterReadsNoun === true
    const detWaysShared = nounAware ? 0 : npDets(unit, known, chosen, memo).length
    // Последняя именная ось: rec(i+1) === 1 — рекурсия и мутации chosen
    // не нужны, считаем сумму по существительным напрямую (узлов
    // рекурсии здесь больше всего — прирост перебирает сотни кандидатов)
    if (i === t.units.length - 1) {
      let sum = 0
      for (const noun of nouns) {
        const nums = unitNumbers(noun, numSpec)
        if (!nums.length) continue
        const detWays = nounAware ? npDetsFor(unit, noun, known, chosen, memo).length : detWaysShared
        if (!detWays) continue
        sum += nums.length * detWays * npAdjs(unit, noun, known, memo).length
      }
      return sum
    }
    // Точный подсчёт: ось np раскрывается ПО КАЖДОМУ существительному —
    // фильтры последующих осей могут зависеть от выбранного существительного
    // (notSameNounAs, «сравниваем однородное»), проба одного nouns[0]
    // занижала/завышала счёт (count ≠ enumerate)
    let sum = 0
    for (const noun of nouns) {
      const nums = unitNumbers(noun, numSpec)
      if (!nums.length) continue
      chosen[`${unit.role}#noun`] = noun
      chosen[`${unit.role}#unit`] = unit as unknown as GramNumber | Word | null
      chosen[`${unit.role}#number`] = nums[0]
      chosen[`${unit.role}#det`] = null
      chosen[`${unit.role}#adj`] = null
      const adjWays = npAdjs(unit, noun, known, memo).length
      const detWays = nounAware ? npDetsFor(unit, noun, known, chosen, memo).length : detWaysShared
      if (detWays && adjWays) sum += nums.length * detWays * adjWays * rec(i + 1)
      delete chosen[`${unit.role}#noun`]
      delete chosen[`${unit.role}#unit`]
      delete chosen[`${unit.role}#number`]
      delete chosen[`${unit.role}#det`]
      delete chosen[`${unit.role}#adj`]
    }
    return sum
  }
  return rec(0) * t.variants.length
}

/**
 * Сколько фраз добавит каждое новое слово (для страницы «Возможности»).
 * Возвращает map wordId → число новых фраз.
 */
export function gainsTemplate(t: Template, known: Set<string>): Map<string, number> {
  const gains = new Map<string, number>()
  if (!templateReady(t, known)) return gains
  const chosen: Fill = {}
  const base = countTemplate(t, known)
  // Общий кеш фильтров на всех кандидатов: фильтры (nounFilter/detFilter,
  // совместимость прилагательных) не зависят от состава известных слов,
  // меняется только проверка known внутри countTemplate
  const memo = newMemo()
  // кандидаты — все слова, входящие в оси шаблона
  const candidates = new Set<string>()
  for (const unit of t.units) {
    if (unit.kind === 'free') {
      const words = typeof unit.words === 'function' ? unit.words(chosen) : unit.words
      for (const w of words) candidates.add(w.id)
    } else {
      for (const n of unit.nouns) candidates.add(n.id)
      for (const d of detWordsOf(unit.dets)) candidates.add(d.id)
      if (unit.withAdj) for (const a of ALL_ADJECTIVES) candidates.add(a.id)
    }
  }
  for (const id of candidates) {
    if (known.has(id)) continue
    const withWord = new Set(known).add(id)
    const delta = countTemplate(t, withWord, memo) - base
    if (delta > 0) gains.set(id, delta)
  }
  return gains
}

// ============================================================
// Перечисление и случайные выборки
// ============================================================

export interface EnumeratedPhrase {
  key: string
  templateId: string
  kind: PhraseKind
  es: string
  ru: string
  /** Все слова фразы (для озвучки и практики) */
  words: Word[]
}

/** Детерминированное перечисление фраз шаблона с пропуском (offset) */
export function enumerateTemplate(
  t: Template,
  known: Set<string>,
  offset: number,
  limit: number,
): { phrases: EnumeratedPhrase[]; total: number } {
  const phrases: EnumeratedPhrase[] = []
  let seen = 0
  const chosen: Fill = {}
  const indexes: number[] = []

  const walk = (unitIdx: number): void => {
    if (phrases.length >= limit) return
    if (unitIdx === t.units.length) {
      for (const kind of t.variants) {
        if (seen >= offset && phrases.length < limit) {
          const ru = t.render(chosen, kind)
          const es = t.es(chosen, kind)
          phrases.push({
            key: phraseKey(t.id, [...indexes], kind),
            templateId: t.id,
            kind,
            ru,
            es,
            words: fillWords(chosen),
          })
        }
        seen++
      }
      return
    }
    const unit = t.units[unitIdx]
    const ways = unitWays(unit, known, chosen)
    for (let i = 0; i < ways && phrases.length < limit; i++) {
      // запоминаем и восстанавливаем выбранное (одна ось — новое поле)
      const saved: Fill = {}
      for (const k of unitKeys(unit)) saved[k] = chosen[k]
      unitAt(unit, known, chosen, i)
      indexes[unitIdx] = i
      walk(unitIdx + 1)
      for (const k of unitKeys(unit)) {
        if (saved[k] === undefined) delete chosen[k]
        else chosen[k] = saved[k]
      }
    }
  }
  walk(0)
  const total = countTemplate(t, known)
  return { phrases, total }
}

/** Ключи заполнения, принадлежащие юниту */
function unitKeys(unit: Unit): string[] {
  if (unit.kind === 'free') return [unit.role]
  return [`${unit.role}#noun`, `${unit.role}#det`, `${unit.role}#adj`, `${unit.role}#number`, `${unit.role}#unit`]
}

/** Случайное заполнение шаблона из известных слов (для упражнений) */
export function sampleFill(t: Template, known: Set<string>, rand: () => number = Math.random): Fill | null {
  const chosen: Fill = {}
  const pick = <T,>(arr: T[]): T => arr[Math.floor(rand() * arr.length)]
  for (const unit of t.units) {
    if (unit.kind === 'free') {
      const words = freeWords(unit, chosen).filter((w) => known.has(w.id))
      if (!words.length) return null
      chosen[unit.role] = pick(words)
      continue
    }
    const nouns = npNouns(unit, known, chosen, newMemo())
    if (!nouns.length) return null
    const noun = pick(nouns)
    const nums = unitNumbers(noun, npUnitNumber(unit, chosen))
    if (!nums.length) return null
    const dets = npDets(unit, known, chosen, newMemo())
    const adjs = npAdjs(unit, noun, known, newMemo())
    if (!dets.length || !adjs.length) return null
    chosen[`${unit.role}#noun`] = noun
    chosen[`${unit.role}#unit`] = unit as unknown as GramNumber | Word | null
    chosen[`${unit.role}#number`] = pick(nums)
    chosen[`${unit.role}#det`] = dets.length ? pick(dets) : null
    chosen[`${unit.role}#adj`] = adjs.length ? pick(adjs) : null
  }
  return chosen
}

/** Полный перебор всех заполнений (для тестов и скриптов качества) */
export function walkFills(
  t: Template,
  known: Set<string>,
  cb: (fill: Fill, kind: PhraseKind) => void,
): void {
  const chosen: Fill = {}
  const walk = (unitIdx: number): void => {
    if (unitIdx === t.units.length) {
      for (const kind of t.variants) cb({ ...chosen }, kind)
      return
    }
    const unit = t.units[unitIdx]
    const ways = unitWays(unit, known, chosen)
    for (let i = 0; i < ways; i++) {
      const saved: Fill = {}
      for (const k of unitKeys(unit)) saved[k] = chosen[k]
      unitAt(unit, known, chosen, i)
      walk(unitIdx + 1)
      for (const k of unitKeys(unit)) {
        if (saved[k] === undefined) delete chosen[k]
        else chosen[k] = saved[k]
      }
    }
  }
  walk(0)
}

/** Произведение способов заполнения юнитов после i-го (пулы статичны) */
function buildSuffixBounded(t: Template, known: Set<string>): number[] {
  const suffix: number[] = new Array(t.units.length + 1)
  suffix[t.units.length] = 1
  for (let i = t.units.length - 1; i >= 0; i--) {
    let ways = 0
    try {
      ways = unitWays(t.units[i]!, known, {})
    } catch {
      ways = 0
    }
    suffix[i] = ways * suffix[i + 1]!
  }
  return suffix
}

/**
 * Ограниченный обход заполнений с бюджетом (порт walkFills vamos).
 * Если пространство комбинаторики больше бюджета, на каждом уровне
 * варианты перебираются с шагом (stride) — выборка остаётся
 * детерминированной и покрывает всё пространство ПОНЕМНОГУ, а не
 * первые N фраз подряд. Для живых примеров у проекций, где нужен
 * широкий охват при малой цене. offset смещает старт перебора на
 * каждом уровне ((offset*7) % ways): несколько проходов с разными
 * offset покрывают разные слова на осях, где stride больше числа
 * опций — иначе один проход всегда берёт только первую опцию.
 * suffixCache кэширует оценку suffix между проходами (unitWays дорогой).
 * Возвращает число вызовов cb.
 */
export function walkFillsBounded(
  t: Template,
  known: Set<string>,
  cb: (fill: Fill, kind: PhraseKind) => void,
  opts: { maxLeaves?: number; offset?: number; suffixCache?: Map<string, number[]> } = {},
): number {
  if (!templateReady(t, known)) return 0
  const maxLeaves = opts.maxLeaves ?? 100_000
  const offset = opts.offset ?? 0

  // Произведение способов заполнения юнитов после i-го (пулы статичны).
  // unitWays может зависеть от уже выбранных слов (фильтры «профессии
  // по якорю» и т.п.) — с пустым chosen такие фильтры падают: считаем
  // оценку, только когда она безопасна, иначе 0 (шаг станет 1 —
  // бюджет всё равно ограничит обход). Кэш keyed по id шаблона.
  const cached = opts.suffixCache?.get(t.id)
  const suffix = cached ?? buildSuffixBounded(t, known)
  if (!cached) opts.suffixCache?.set(t.id, suffix)

  let budget = maxLeaves
  let visited = 0
  const chosen: Fill = {}

  const walk = (unitIdx: number): void => {
    if (budget <= 0) return
    if (unitIdx === t.units.length) {
      for (const kind of t.variants) {
        cb({ ...chosen }, kind)
        visited++
      }
      budget -= t.variants.length
      return
    }
    const unit = t.units[unitIdx]!
    const ways = unitWays(unit, known, chosen)
    if (ways === 0) return
    // Листьев под этим узлом: варианты × остаток пути × варианты фразы
    const subtreeLeaves = ways * suffix[unitIdx + 1]! * t.variants.length
    const stride = Math.max(1, Math.ceil(subtreeLeaves / Math.max(1, budget)))
    // старт с offset: (offset*7) % ways — множитель раскидывает смещения
    // по осям с разной длиной (местоимения, глаголы…)
    const start = (offset * 7) % ways
    for (let k = 0; k < ways; k += stride) {
      const saved: Fill = {}
      for (const k of unitKeys(unit)) saved[k] = chosen[k]
      unitAt(unit, known, chosen, (start + k) % ways)
      walk(unitIdx + 1)
      for (const k of unitKeys(unit)) {
        if (saved[k] === undefined) delete chosen[k]
        else chosen[k] = saved[k]
      }
      if (budget <= 0) return
    }
  }

  walk(0)
  return visited
}

export { SUBJECT_PRONOUNS }
export type { RuCase }
