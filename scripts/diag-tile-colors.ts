// Диагностика раскраски davai: перебор упражнений «сборки фразы»,
// подсчёт плиток без роли (серых) и группировка по словам.
// Зеркало аудита vamos (48254cb): «серых плиток 450 → 11».
import { allTemplates } from '../shared/phrases/templates.ts'
import { sampleFill, templateReady, countTemplate } from '../shared/phrases/engine.ts'
import { buildExercise } from '../shared/practice.ts'
import { ALL_WORDS } from '../shared/data/words/index.ts'
import { tileKey } from '../shared/phrases/tile-colors.ts'

const known = new Set(ALL_WORDS.map((w) => w.id)) // весь словарь — худший для отвлекающих, лучший для покрытия
console.log('словарь:', ALL_WORDS.length, 'слов')

let seed = 987654321
const rand = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648 }

const grayCount = new Map<string, number>() // плитка → сколько раз серая
let totalTiles = 0
let totalEx = 0
let exWithGray = 0
const grayExamples = new Map<string, string>() // плитка → пример фразы

const t0 = Date.now()
for (const t of allTemplates()) {
  if (!templateReady(t, known) || countTemplate(t, known) === 0) continue
  const perTemplate = Math.max(4, Math.min(30, Math.ceil(countTemplate(t, known) / 400)))
  let done = 0
  let tries = 0
  const seenFills = new Set<string>()
  while (done < perTemplate && tries++ < perTemplate * 60) {
    const fill = sampleFill(t, known, rand)
    if (!fill) continue
    const fkey = Object.entries(fill).map(([k, v]) => k + ':' + ((v as any)?.id ?? v ?? '-')).join(',')
    if (seenFills.has(fkey)) continue
    seenFills.add(fkey)
    for (const kind of t.variants) {
      const ex = buildExercise(fill, t.id, kind, rand, 999, known)
      totalEx++
      let hasGray = false
      const covered = new Set([...(ex.answerTiles ?? []), ...(ex.tiles ?? [])].map((w) => tileKey(w)))
      for (const tile of new Set([...(ex.answerTiles ?? []), ...(ex.tiles ?? [])])) {
        totalTiles++
        const k = tileKey(tile)
        const pos = ex.tileWords?.[k]
        if (!pos) {
          hasGray = true
          grayCount.set(k, (grayCount.get(k) ?? 0) + 1)
          if (!grayExamples.has(k)) grayExamples.set(k, `${t.id} | ${t.render(fill, kind)} | ${t.es(fill, kind)}`)
        }
      }
      if (hasGray) exWithGray++
    }
    done++
  }
}

console.log(`упражнений: ${totalEx}, плиток (уник. на упр.): ${totalTiles}, упражнений с серыми: ${exWithGray}`)
const sorted = [...grayCount.entries()].sort((a, b) => b[1] - a[1])
console.log(`уникальных серых плиток: ${sorted.length}`)
for (const [k, n] of sorted.slice(0, 80)) {
  console.log(`  «${k}» ×${n}  ← ${grayExamples.get(k)}`)
}
console.log('мс:', Date.now() - t0)
