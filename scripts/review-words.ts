// ============================================================
// scripts/review-words.ts — выгрузка всего словаря с формами и
// транскрипциями (lat + cyr) для ручной проверки орфографии и
// транскрипции. Запуск: bun scripts/review-words.ts > /tmp/review.txt
// ============================================================
import { ALL_WORDS } from '../shared/data/words'
import { transcribeRu } from '../shared/phrases/transcription'

const rows: string[] = []

function row(label: string, text: string): void {
  const lat = transcribeRu(text, 'lat')
  const cyr = transcribeRu(text, 'cyr')
  rows.push(`${label}\t${text}\t[${lat}]\t[${cyr}]`)
}

for (const w of ALL_WORDS) {
  rows.push(`=== ${w.id}\t${w.ru}\t${w.es}\t${w.pos}\tурок ${w.lesson}`)
  row('ru', w.ru)
  if (w.ruAccent && w.ruAccent !== w.ru) row('ruAccent', w.ruAccent)
  if (w.verb) {
    for (const [k, f] of Object.entries(w.verb.forms)) row(`verb.${k}`, f)
    for (const [k, f] of Object.entries(w.verb.pastM ? { pastM: w.verb.pastM, pastF: w.verb.pastF ?? '', pastPl: w.verb.pastPl ?? '' } : {})) {
      if (f) row(`verb.${k}`, f)
    }
  }
  if (w.adj) for (const [k, f] of Object.entries(w.adj)) row(`adj.${k}`, f)
  if (w.nounPlural) row('nounPlural', w.nounPlural)
  if (w.pronoun) {
    for (const [k, f] of Object.entries(w.pronoun)) {
      if (typeof f === 'string' && k !== 'person') row(`pron.${k}`, f)
    }
  }
  if (w.det) {
    for (const [k, f] of Object.entries(w.det.forms)) row(`det.${k}`, f)
  }
  if (w.pos === 'phrase') row('phrase', w.ru)
}

console.log(rows.join('\n'))
