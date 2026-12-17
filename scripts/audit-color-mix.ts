// ============================================================
// scripts/audit-color-mix.ts — как выглядит цветной режим ГЛАЗАМИ
// УЧЕНИКА: для каждого урока семплируем упражнения практики
// («Сборка фразы»), считаем долю плиток пула по цветам:
// verb/noun/pronoun/adverb/attr/question = «настоящий» цвет;
// prep/plain = серый (выглядит как без цвета); none = обводка.
// Запуск: bun scripts/audit-color-mix.ts
// ============================================================
import { ALL_WORDS } from '../shared/data/words'
import { LESSONS } from '../shared/data/lessons'
import { LESSON_BUILD_SHARE } from '../shared/practice'
import { allTemplates } from '../shared/phrases/templates'
import { sampleFill } from '../shared/phrases/engine'
import { buildExercise, resolveTilePos } from '../shared/practice'
import { POS_TILE_COLOR, tileKey } from '../shared/phrases/tile-colors'

const ALL = new Set(ALL_WORDS.map((w) => w.id))
const byLesson = (L: number) => new Set(ALL_WORDS.filter((w) => w.lesson <= L).map((w) => w.id))
const templates = allTemplates()

const REAL = new Set(['verb', 'noun', 'pronoun', 'adverb', 'attr', 'question'])

for (let L = 2; L <= Math.min(LESSONS.length, 24); L += 2) {
  const known = byLesson(L)
  const counts = new Map<string, number>()
  let n = 0
  let attempts = 0
  while (n < 60 && attempts < 600) {
    attempts++
    const t = templates[Math.floor(Math.random() * templates.length)]!
    const fill = sampleFill(t, known, Math.random)
    if (!fill) continue
    // доля сборки ~ LESSON_BUILD_SHARE: считаем только build-упражнения
    const ex = buildExercise(fill, t.id, 'aff', Math.random, L, known)
    if (ex.kind !== 'build') continue
    n++
    const seen = new Set<string>()
    for (const tile of [...(ex.tiles ?? [])]) {
      const k = tileKey(tile)
      if (seen.has(k)) continue
      seen.add(k)
      const pos = ex.tileWords?.[k] ?? resolveTilePos(tile)
      const color = pos ? POS_TILE_COLOR[pos] : undefined
      const bucket = color ?? 'none'
      counts.set(bucket, (counts.get(bucket) ?? 0) + 1)
    }
  }
  const total = [...counts.values()].reduce((a, b) => a + b, 0)
  const real = [...counts.entries()].filter(([c]) => REAL.has(c)).reduce((a, [, b]) => a + b, 0)
  const grey = (counts.get('prep') ?? 0) + (counts.get('plain') ?? 0)
  const none = counts.get('none') ?? 0
  const pct = (v: number) => ((v / total) * 100).toFixed(0).padStart(3)
  const parts = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([c, v]) => `${c}:${pct(v)}%`)
    .join(' ')
  console.log(`урок ${String(L).padStart(2)}: цветных ${pct(real)}% | серых ${pct(grey)}% | none ${pct(none)}%   [${parts}]`)
}
console.log(`\nLESSON_BUILD_SHARE = ${LESSON_BUILD_SHARE} — доля «Сборки фразы» в сессии практики`)
