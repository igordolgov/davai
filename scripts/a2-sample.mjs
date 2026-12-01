import { allTemplates } from '../shared/phrases/templates'
import { enumerateTemplate, countTemplate } from '../shared/phrases/engine'
import { ALL_WORDS } from '../shared/data/words'

const ALL = new Set(ALL_WORDS.map((w) => w.id))
const ids = ['t-past-bare','t-past-obj','t-past-have','t-past-weather','t-qw-donde-past','t-qw-que-past','t-compar-adj','t-compar-mejor','t-duele','t-transport','t-qw-cost-past','t-cost-past-num']
for (const id of ids) {
  const t = allTemplates().find((x) => x.id === id)
  const n = countTemplate(t, ALL)
  const { phrases } = enumerateTemplate(t, ALL, Math.floor(n/2), 6)
  console.log(`\n=== ${id} (${n} фраз) ===`)
  for (const p of phrases) console.log('  ', p.ru, ' → ', p.es)
}
