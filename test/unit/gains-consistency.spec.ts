// ============================================================
// test/unit/gains-consistency.spec.ts — точность gainsTemplate.
//
// gainsTemplate с базовыми known-выборками (GainsPass) и T-разложением
// дельты по именным осям обязан давать ТОЧНО те же приросты, что
// разность полных пересчётов countTemplate (брутфорс): те же слова
// с приростом и те же значения. Порт vamos 4688112 (аналитический
// прирост вместо брутфорса) проверяется тем же инвариантом.
// ============================================================
import { describe, expect, it } from 'vitest'
import { gainsTemplate, countTemplate, templateReady } from '../../shared/phrases/engine'
import { allTemplates, ALL_ADJECTIVES, DETERMINERS_ALL } from '../../shared/phrases/templates'
import { ALL_WORDS } from '../../shared/data/words'
import type { Template } from '../../shared/phrases/schema'

/** Кандидаты осей шаблона (повторяет набор gainsTemplate) */
function axisCandidates(t: Template): Set<string> {
  const cand = new Set<string>()
  for (const unit of t.units) {
    if (unit.kind === 'free') {
      for (const w of typeof unit.words === 'function' ? unit.words({}) : unit.words) cand.add(w.id)
    } else {
      for (const n of unit.nouns) cand.add(n.id)
      const pool =
        unit.dets === 'none'
          ? []
          : unit.dets === 'poss'
            ? DETERMINERS_ALL.filter((d) => d.det?.kind === 'possessive')
            : unit.dets === 'dem'
              ? DETERMINERS_ALL.filter((d) => d.det?.kind === 'demonstrative')
              : DETERMINERS_ALL.filter((d) => !!d.det)
      for (const d of pool) cand.add(d.id)
      if (unit.withAdj) for (const a of ALL_ADJECTIVES) cand.add(a.id)
    }
  }
  return cand
}

/** Брутфорс: полные пересчёты для каждого кандидата */
function bruteGains(t: Template, known: Set<string>): Map<string, number> {
  const gains = new Map<string, number>()
  const base = countTemplate(t, known)
  for (const id of axisCandidates(t)) {
    if (known.has(id)) continue
    const withWord = new Set(known).add(id)
    const delta = countTemplate(t, withWord) - base
    if (delta > 0) gains.set(id, delta)
  }
  return gains
}

describe('gains-consistency: дельта = разности полных пересчётов', () => {
  // Тяжёлые формы осей (много единиц, функции-оси, notSameNounAs,
  // withAdj) + лёгкие — репрезентативный набор всех форм шаблонов
  const HEAVY_IDS = ['t-np-v-obj-adj', 't-np-adj', 't-like-np', 't-verb-obj', 't-comparison-adj', 't-pron-prof']
  const templates = allTemplates()
  const picked = templates.filter((t) => HEAVY_IDS.includes(t.id))
  // плюс все шаблоны, чьи юниты покрывают редкие флаги (detFilterReadsNoun,
  // adjRequired, функции-оси слов) — инвариант обязан держаться на них
  const rare = templates.filter((t) =>
    t.units.some(
      (u) =>
        (u.kind === 'np' && (u.detFilterReadsNoun === true || u.adjRequired === true || u.notSameNounAs !== undefined)) ||
        (u.kind === 'free' && typeof u.words === 'function'),
    ),
  )
  const checked = new Map<string, Template>()
  for (const t of [...picked, ...rare]) checked.set(t.id, t)

  it.each([...checked.values()])('$id: совпадение карт прироста', (t) => {
    // 40 известных слов + слова requires (шаблон обязан быть готов)
    const known = new Set(ALL_WORDS.slice(0, 40).map((w) => w.id))
    for (const id of t.requires) known.add(id)
    if (!templateReady(t, known)) return // нет готового варианта — пропускаем
    const fast = gainsTemplate(t, known)
    const brute = bruteGains(t, known)
    expect(fast.size).toBe(brute.size)
    for (const [id, v] of fast) expect(brute.get(id)).toBe(v)
  })

  it('тяжёлый шаблон на большом словаре: 120 известных слов', () => {
    const t = templates.find((x) => x.id === 't-np-v-obj-adj') ?? templates[0]!
    const known = new Set(ALL_WORDS.slice(0, 120).map((w) => w.id))
    const fast = gainsTemplate(t, known)
    const brute = bruteGains(t, known)
    expect(fast.size).toBe(brute.size)
    for (const [id, v] of fast) expect(brute.get(id)).toBe(v)
  })
})
