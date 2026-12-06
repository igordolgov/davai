// Выборка фраз новых шаблонов (волна 4 тем, зеркало vamos e06a8de)
import { allTemplates } from '../shared/phrases/templates.ts'
import { countTemplate, enumerateTemplate, sampleFill } from '../shared/phrases/engine.ts'
import { ALL_WORDS } from '../shared/data/words/index.ts'

const ALL = new Set(ALL_WORDS.map((w) => w.id))
const IDS = ['t-via-con-pron', 't-desde-hace', 't-compar-tan-como', 't-refl-body']
let seed = 20261206
const rand = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648 }

for (const id of IDS) {
  const t = allTemplates().find((x) => x.id === id)
  if (!t) { console.log('НЕТ ШАБЛОНА:', id); continue }
  const n = countTemplate(t, ALL)
  console.log(`\n=== ${id} (${n} фраз, варианты: ${t.variants.join(',')}) ===`)
  const seen = new Set()
  let tries = 0
  const TARGET = 24
  while (seen.size < TARGET && tries++ < TARGET * 50) {
    const fill = sampleFill(t, ALL, rand)
    if (!fill) continue
    const kind = t.variants[Math.floor(rand() * t.variants.length)]
    const ru = t.render(fill, kind)
    const es = t.es(fill, kind)
    const key = ru + '|' + kind
    if (seen.has(key)) continue
    seen.add(key)
    console.log(`  [${kind}] ${ru}\n        ${es}`)
  }
}
