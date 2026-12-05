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
import { ALL_ADJECTIVES, adjNounCompatible, SUBJECT_PRONOUNS, DETERMINERS_ALL } from './templates'
import { ruNp, esNp } from './templates'

// ============================================================
// Вспомогательные выборки
// ============================================================

/** Определители юнита np по набору */
function detWordsOf(set: 'poss' | 'dem' | 'poss-dem' | 'none'): Word[] {
  if (set === 'none') return []
  const poss = DETERMINERS_ALL.filter((d) => d.det?.kind === 'possessive')
  const dem = DETERMINERS_ALL.filter((d) => d.det?.kind === 'demonstrative')
  if (set === 'poss') return poss
  if (set === 'dem') return dem
  return [...poss, ...dem]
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

/** Существительные оси np: известные + фильтр + запрет совпадения */
function npNouns(unit: Extract<Unit, { kind: 'np' }>, known: Set<string>, chosen: Fill): Word[] {
  return unit.nouns.filter((n) => {
    if (!known.has(n.id)) return false
    if (unit.nounFilter && !unit.nounFilter(n, chosen)) return false
    if (unit.notSameNounAs) {
      const other = chosen[`${unit.notSameNounAs}#noun`]
      if (other && typeof other === 'object' && 'id' in other && (other as Word).id === n.id) return false
    }
    return true
  })
}

/** Определители оси np: известные + фильтр (bare — null) */
function npDets(unit: Extract<Unit, { kind: 'np' }>, known: Set<string>, chosen: Fill): (Word | null)[] {
  const bare: (Word | null)[] = [null]
  if (unit.dets === 'none') return bare
  const words = detWordsOf(unit.dets).filter((d) => known.has(d.id) && (!unit.detFilter || unit.detFilter(d, chosen)))
  return bare.concat(words)
}

/** Прилагательные оси np: известные + совместимые (+ null) */
function npAdjs(unit: Extract<Unit, { kind: 'np' }>, noun: Word, known: Set<string>): (Word | null)[] {
  if (!unit.withAdj) return [null]
  const words = ALL_ADJECTIVES.filter((a) => known.has(a.id) && adjCompatible(a, noun))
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
  if (unit.kind === 'free') {
    return freeWords(unit, chosen).filter((w) => known.has(w.id)).length
  }
  const nouns = npNouns(unit, known, chosen)
  let ways = 0
  const numSpec = npUnitNumber(unit, chosen)
  for (const noun of nouns) {
    const nums = unitNumbers(noun, numSpec)
    if (!nums.length) continue
    const detWays = npDets(unit, known, chosen).length
    const adjWays = npAdjs(unit, noun, known).length
    ways += nums.length * detWays * adjWays
  }
  return ways
}

/**
 * Заполнение одного юнита по индексу (детерминированное перечисление).
 * Индексы идут по осям: noun × number × det × adj (np) или слова (free).
 */
function unitAt(unit: Unit, known: Set<string>, chosen: Fill, idx: number): void {
  if (unit.kind === 'free') {
    const words = freeWords(unit, chosen).filter((w) => known.has(w.id))
    chosen[unit.role] = words[idx % words.length]
    return
  }
  const nouns = npNouns(unit, known, chosen)
  let rest = idx
  const numSpec = npUnitNumber(unit, chosen)
  for (const noun of nouns) {
    const nums = unitNumbers(noun, numSpec)
    if (!nums.length) continue
    const dets = npDets(unit, known, chosen)
    const adjs = npAdjs(unit, noun, known)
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

/** Число фраз шаблона из известных слов (аналитически) */
export function countTemplate(t: Template, known: Set<string>): number {
  if (!templateReady(t, known)) return 0
  const chosen: Fill = {}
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
    const nouns = npNouns(unit, known, chosen)
    if (!nouns.length) return 0
    // Точный подсчёт: ось np раскрывается ПО КАЖДОМУ существительному —
    // фильтры последующих осей могут зависеть от выбранного существительного
    // (notSameNounAs, «сравниваем однородное»), проба одного nouns[0]
    // занижала/завышала счёт (count ≠ enumerate)
    let sum = 0
    for (const noun of nouns) {
      const nums = unitNumbers(noun, npUnitNumber(unit, chosen))
      if (!nums.length) continue
      chosen[`${unit.role}#noun`] = noun
      chosen[`${unit.role}#unit`] = unit as unknown as GramNumber | Word | null
      chosen[`${unit.role}#number`] = nums[0]
      chosen[`${unit.role}#det`] = null
      chosen[`${unit.role}#adj`] = null
      const detWays = npDets(unit, known, chosen).length
      const adjWays = npAdjs(unit, noun, known).length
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
    const delta = countTemplate(t, withWord) - base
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
    const nouns = npNouns(unit, known, chosen)
    if (!nouns.length) return null
    const noun = pick(nouns)
    const nums = unitNumbers(noun, npUnitNumber(unit, chosen))
    if (!nums.length) return null
    const dets = npDets(unit, known, chosen)
    const adjs = npAdjs(unit, noun, known)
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

export { SUBJECT_PRONOUNS }
export type { RuCase }
