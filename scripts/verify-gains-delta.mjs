// ============================================================
// scripts/verify-gains-delta.mjs — временная верификация точности
// gainsTemplate с базовыми known-выборками (GainsPass): дельта нового
// прохода должна ТОЧНО совпадать с разностью полных пересчётов
// (брутфорс) по всем шаблонам на реальном словаре.
// Запуск: bun scripts/verify-gains-delta.mjs
// ============================================================
import { performance } from 'node:perf_hooks'
import { gainsTemplate, countTemplate, templateReady } from '../shared/phrases/engine'
import { allTemplates, ALL_ADJECTIVES, DETERMINERS_ALL } from '../shared/phrases/templates'
import { ALL_WORDS } from '../shared/data/words'

// Пулы определителей осей (повторяет detWordsOf движка)
const DET_POOLS = {
  poss: DETERMINERS_ALL.filter((d) => d.det?.kind === 'possessive'),
  dem: DETERMINERS_ALL.filter((d) => d.det?.kind === 'demonstrative'),
  'poss-dem': DETERMINERS_ALL.filter((d) => !!d.det),
}
const detPoolOf = (set) => (set === 'none' ? [] : DET_POOLS[set] ?? [])

// Составы известных слов: пустой, средний, большой (как у пользователей)
const sets = [
  new Set(ALL_WORDS.slice(0, 40).map((w) => w.id)),
  new Set(ALL_WORDS.slice(0, 120).map((w) => w.id)),
  new Set(ALL_WORDS.slice(0, 300).map((w) => w.id)),
]

const templates = allTemplates()
let checked = 0
let mismatches = 0
const t0 = performance.now()
for (const known of sets) {
  for (const t of templates) {
    if (!templateReady(t, known)) continue
    const fast = gainsTemplate(t, known)
    // брутфорс: полные пересчёты для каждого кандидата осей
    const brute = new Map()
    const base = countTemplate(t, known)
    const cand = new Set()
    for (const unit of t.units) {
      if (unit.kind === 'free') {
        const words = typeof unit.words === 'function' ? unit.words({}) : unit.words
        for (const w of words) cand.add(w.id)
      } else {
        for (const n of unit.nouns) cand.add(n.id)
        for (const d of detPoolOf(unit.dets)) cand.add(d.id)
        if (unit.withAdj) for (const a of ALL_ADJECTIVES) cand.add(a.id)
      }
    }
    for (const id of cand) {
      if (known.has(id)) continue
      const withWord = new Set(known).add(id)
      const delta = countTemplate(t, withWord) - base
      if (delta > 0) brute.set(id, delta)
    }
    checked++
    // сравнение карт: те же ключи и те же значения
    if (fast.size !== brute.size) {
      mismatches++
      console.log('SIZE', t.id, 'fast', fast.size, 'brute', brute.size)
      continue
    }
    for (const [id, v] of fast) {
      if (brute.get(id) !== v) {
        mismatches++
        console.log('VAL', t.id, id, 'fast', v, 'brute', brute.get(id))
        break
      }
    }
  }
}
const dt = performance.now() - t0
console.log(`шаблонов проверено: ${checked}, расхождений: ${mismatches}, время: ${dt.toFixed(0)} ms`)
