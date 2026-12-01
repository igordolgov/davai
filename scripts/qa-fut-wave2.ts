// QA: обход всех заполнений t-fut-place и t-fut-poder — ищем мусорные сочетания
import { allTemplates } from '../shared/phrases/templates'
import { walkFills } from '../shared/phrases/engine'
import { ALL_WORDS } from '../shared/data/words'

const T = (id: string) => {
  const t = allTemplates().find((x) => x.id === id)
  if (!t) throw new Error('нет шаблона ' + id)
  return t
}

const known = new Set(ALL_WORDS.map((w) => w.id))

for (const id of ['t-fut-place', 't-fut-poder']) {
  const t = T(id)
  console.log('=== ' + id + ' ===')
  const pairs: string[] = []
  const seen = new Set<string>()
  walkFills(t, known, (fill, kind) => {
    const ru = t.render(fill, kind)
    const es = t.es(fill, kind)
    const key = ru + '|' + es
    if (seen.has(key)) return
    seen.add(key)
    pairs.push(kind.padEnd(5) + ' | ' + ru + ' | ' + es)
  })
  console.log(pairs.slice(0, 40).join('\n'))
  console.log('всего уникальных пар:', pairs.length)
}
