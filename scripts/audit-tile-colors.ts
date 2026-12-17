// ============================================================
// scripts/audit-tile-colors.ts — аудит цветного режима «Construir».
// Для всех шаблонов × видов фраз строим упражнения (как практика),
// резолвим роль каждой плитки (tilePosMap / resolveTilePos) и
// считаем: сколько плиток получили цвет, сколько осталось серыми,
// и какие именно слова чаще всего остаются без роли.
// Запуск: bun scripts/audit-tile-colors.ts
// ============================================================
import { ALL_WORDS } from '../shared/data/words'
import { allTemplates } from '../shared/phrases/templates'
import { walkFillsBounded } from '../shared/phrases/engine'
import { buildExercise } from '../shared/practice'
import { tileKey } from '../shared/phrases/tile-colors'
import { resolveTilePos } from '../shared/practice'
import { stripPunct } from '../shared/phrases/schema'
import { stripAccent } from '../shared/phrases/ru-morph'

const known = new Set(ALL_WORDS.map((w) => w.id))
const suffixCache = new Map<string, number[]>()

const totalTiles = new Map<string, number>() // key -> count (answer tiles only)
const uncolored = new Map<string, number>()
const uncoloredExamples = new Map<string, string[]>()
const templatesWithGrey = new Set<string>()
const templateGreyShare = new Map<string, { grey: number; total: number }>()

let sumTotal = 0
let sumGrey = 0

for (const t of allTemplates()) {
  let visited = 0
  walkFillsBounded(t, known, (fill, kind) => {
    if (visited++ > 40) return
    const ex = buildExercise(fill, t.id, kind, Math.random, 999, known)
    if (ex.kind !== 'build') return
    const greyHere: string[] = []
    const seen = new Set<string>()
    for (const tile of ex.answerTiles) {
      const k = tileKey(tile)
      if (seen.has(k)) continue
      seen.add(k)
      totalTiles.set(k, (totalTiles.get(k) ?? 0) + 1)
      sumTotal++
      const pos = ex.tileWords?.[k] ?? resolveTilePos(tile)
      if (!pos) {
        sumGrey++
        greyHere.push(tile)
        uncolored.set(k, (uncolored.get(k) ?? 0) + 1)
        if (!uncoloredExamples.has(k)) uncoloredExamples.set(k, [])
        const exs = uncoloredExamples.get(k)!
        if (exs.length < 3) exs.push(`${t.id}: «${t.render(fill, kind)}»`)
        templatesWithGrey.add(t.id)
        const sh = templateGreyShare.get(t.id) ?? { grey: 0, total: 0 }
        sh.grey++
        templateGreyShare.set(t.id, sh)
      }
      const sh = templateGreyShare.get(t.id) ?? { grey: 0, total: 0 }
      sh.total++
      templateGreyShare.set(t.id, sh)
    }
  }, { maxLeaves: 41, suffixCache })
}

console.log(`=== Аудит цветного режима: плитки ответов всех шаблонов ===`)
console.log(`Уникальных плиток: ${totalTiles.size}, из них без цвета: ${uncolored.size}`)
console.log(`Плиток всего (с повторами): ${sumTotal}, серых: ${sumGrey} (${((sumGrey / sumTotal) * 100).toFixed(1)}%)`)
console.log(`Шаблонов с серыми плитками: ${templatesWithGrey.size} из ${allTemplates().length}`)

console.log(`\n=== Топ-50 серых плиток (частота в упражнениях) ===`)
const sorted = [...uncolored.entries()].sort((a, b) => b[1] - a[1]).slice(0, 50)
for (const [k, n] of sorted) {
  console.log(`  ${k.padEnd(16)} ×${n}  примеры: ${uncoloredExamples.get(k)!.join(' | ')}`)
}

console.log(`\n=== Шаблоны с наибольшей долей серых плиток ===`)
const tSorted = [...templateGreyShare.entries()]
  .map(([id, s]) => ({ id, share: s.grey / s.total, ...s }))
  .filter((x) => x.grey > 0)
  .sort((a, b) => b.share - a.share)
  .slice(0, 30)
for (const x of tSorted) {
  console.log(`  ${x.id.padEnd(24)} ${x.grey}/${x.total} серых (${(x.share * 100).toFixed(0)}%)`)
}
