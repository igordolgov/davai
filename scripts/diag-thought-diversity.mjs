// Диагностика davai: топ выдачи по «donde esta el bano» и «quiero agua»
import { buildThoughtIndex, searchThought } from '../shared/thought-search.ts'

const index = buildThoughtIndex({ maxLeaves: 60, passes: 2 })
for (const q of ['donde esta el bano', 'quiero agua', 'necesito un médico']) {
  const hits = searchThought(index, q)
  console.log(`\n=== "${q}" — ${hits.length} hits, уникальных constr: ${new Set(hits.map((h) => h.constr)).size}`)
  for (const [i, h] of hits.slice(0, 10).entries()) {
    console.log(`${i + 1}. [${h.templateId}|${h.constr.split('|')[1] ?? '-'}] (${h.kind}) ${h.es} | ${h.ru}`)
  }
}
const bano = index.phrases.filter((p) => p.es.toLowerCase().includes('baño') || p.es.toLowerCase().includes('bano'))
console.log(`\nфраз с baño в индексе: ${bano.length}`)
for (const p of bano.slice(0, 10)) console.log(`   (${p.kind}) [${p.templateId}] ${p.es} | ${p.ru}`)
