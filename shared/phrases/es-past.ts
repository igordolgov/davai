// ============================================================
// shared/phrases/es-past.ts — испанское прошедшее (indefinido):
// регулярные формы по окончанию + таблица неправильных.
//
// Лёгкий модуль без словаря: потребители — шаблоны фраз
// (t-past-*, уроки 15–17) и глосс дрилла «Conjugaciones»
// (shared/conj.ts, ось pasado) — зеркало.fix vamos 04cf72f:
// «почему не везде показывается перевод» — у оси past дрилла
// испанского глосса не было вовсе.
// ============================================================

import type { VerbPerson } from '../types'

/** Лицо испанского спряжения (2p слот совместимости, в курсе не спрашивается) */
export type EsPerson = VerbPerson

/** Неправильные основы indefinido (ключ — инфинитив без « / » варианта) */
const ES_PAST_IRREGULAR: Record<string, Record<EsPerson, string>> = {
  ir: { '1s': 'fui', '2s': 'fuiste', '3s': 'fue', '1p': 'fuimos', '2p': 'fueron', '3p': 'fueron' },
  estar: { '1s': 'estuve', '2s': 'estuviste', '3s': 'estuvo', '1p': 'estuvimos', '2p': 'estuvieron', '3p': 'estuvieron' },
  tener: { '1s': 'tuve', '2s': 'tuviste', '3s': 'tuvo', '1p': 'tuvimos', '2p': 'tuvieron', '3p': 'tuvieron' },
  hacer: { '1s': 'hice', '2s': 'hiciste', '3s': 'hizo', '1p': 'hicimos', '2p': 'hicieron', '3p': 'hicieron' },
  querer: { '1s': 'quise', '2s': 'quisiste', '3s': 'quiso', '1p': 'quisimos', '2p': 'quisieron', '3p': 'quisieron' },
  poder: { '1s': 'pude', '2s': 'pudiste', '3s': 'pudo', '1p': 'pudimos', '2p': 'pudieron', '3p': 'pudieron' },
  saber: { '1s': 'supe', '2s': 'supiste', '3s': 'supo', '1p': 'supimos', '2p': 'supieron', '3p': 'supieron' },
  decir: { '1s': 'dije', '2s': 'dijiste', '3s': 'dijo', '1p': 'dijimos', '2p': 'dijeron', '3p': 'dijeron' },
  venir: { '1s': 'vine', '2s': 'viniste', '3s': 'vino', '1p': 'vinimos', '2p': 'vinieron', '3p': 'vinieron' },
  traer: { '1s': 'traje', '2s': 'trajiste', '3s': 'trajo', '1p': 'trajimos', '2p': 'trajeron', '3p': 'trajeron' },
  leer: { '1s': 'leí', '2s': 'leíste', '3s': 'leyó', '1p': 'leímos', '2p': 'leyeron', '3p': 'leyeron' },
  oír: { '1s': 'oí', '2s': 'oíste', '3s': 'oyó', '1p': 'oímos', '2p': 'oyeron', '3p': 'oyeron' },
  jugar: { '1s': 'jugué', '2s': 'jugaste', '3s': 'jugó', '1p': 'jugamos', '2p': 'jugaron', '3p': 'jugaron' },
  pagar: { '1s': 'pagué', '2s': 'pagaste', '3s': 'pagó', '1p': 'pagamos', '2p': 'pagaron', '3p': 'pagaron' },
  buscar: { '1s': 'busqué', '2s': 'buscaste', '3s': 'buscó', '1p': 'buscamos', '2p': 'buscaron', '3p': 'buscaron' },
  empezar: { '1s': 'empecé', '2s': 'empezaste', '3s': 'empezó', '1p': 'empezamos', '2p': 'empezaron', '3p': 'empezaron' },
  // ver — неправильный в indefinido: vi/vio (регулярка давала «vió/ví»)
  // (аудит фраз; зеркало фикса vamos)
  ver: { '1s': 'vi', '2s': 'viste', '3s': 'vio', '1p': 'vimos', '2p': 'vieron', '3p': 'vieron' },
  // explicar → expliqué (c→qu перед e), repetir → repitió (e→i в 3л),
  // alcanzar → alcancé (c→qu): орфографические/стем-изменения
  // indefinido (B1-глаголы: объяснить, повторить, успеть)
  explicar: { '1s': 'expliqué', '2s': 'explicaste', '3s': 'explicó', '1p': 'explicamos', '2p': 'explicaron', '3p': 'explicaron' },
  repetir: { '1s': 'repetí', '2s': 'repetiste', '3s': 'repitió', '1p': 'repetimos', '2p': 'repitieron', '3p': 'repitieron' },
  alcanzar: { '1s': 'alcancé', '2s': 'alcancaste', '3s': 'alcancó', '1p': 'alcancamos', '2p': 'alcancaron', '3p': 'alcancaron' },
  // reír/sonreír: ударное «í» выпадает в 3л (rió), -ír в стем не
  // режется — без таблицы регулярка давала «Re anoche» вместо «Rió»
  reír: { '1s': 'reí', '2s': 'reíste', '3s': 'rió', '1p': 'reímos', '2p': 'rieron', '3p': 'rieron' },
  sonreír: { '1s': 'sonreí', '2s': 'sonreíste', '3s': 'sonrió', '1p': 'sonreímos', '2p': 'sonrieron', '3p': 'sonrieron' },
}

const ES_PAST_ENDINGS: Record<string, Record<string, string>> = {
  ar: { '1s': 'é', '2s': 'aste', '3s': 'ó', '1p': 'amos', '2p': 'aron', '3p': 'aron' },
  er: { '1s': 'í', '2s': 'iste', '3s': 'ió', '1p': 'imos', '2p': 'ieron', '3p': 'ieron' },
  ir: { '1s': 'í', '2s': 'iste', '3s': 'ió', '1p': 'imos', '2p': 'ieron', '3p': 'ieron' },
}

/** Форма испанского прошедшего (indefinido) по инфинитиву и лицу */
export function esPastForm(inf: string, person: EsPerson): string {
  // составной глосс («amar / querer») спрягается по второму глаголу
  const single = inf.includes(' / ') ? inf.split(' / ').pop()!.trim() : inf
  const irr = ES_PAST_IRREGULAR[single]?.[person]
  if (irr) return irr
  const stem = single.slice(0, -2)
  const end = single.slice(-2)
  const p = person === '2p' ? '3p' : person
  return stem + (ES_PAST_ENDINGS[end]?.[p] ?? '')
}
