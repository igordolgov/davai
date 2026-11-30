// ============================================================
// scripts/audit-transcriptions.ts — полная сверка слов/транскрипций.
// 1) слова словаря без источника ударения (риск эвристики «последний слог»)
// 2) ключевые слова-литералы шаблонов
// 3) санитария латиницы (недопустимые символы)
// 4) перечисление фраз всех шаблонов + транскрипция → выгрузка
// Запуск: bun scripts/audit-transcriptions.ts
// ============================================================
import { ALL_WORDS } from '../shared/data/words'
import { TEMPLATES, allTemplates } from '../shared/phrases/templates'
import { walkFills } from '../shared/phrases/engine'
import { transcribeRu, transcribeWord } from '../shared/phrases/transcription'

const STRESS = '\u0301'
const VOWELS = new Set(['а', 'е', 'ё', 'и', 'о', 'у', 'ы', 'э', 'ю', 'я'])
const vowelCount = (s: string): number => [...s].filter((c) => VOWELS.has(c)).length
const hasStressMark = (s: string): boolean => s.includes(STRESS) || s.includes('ё')

// ---------- 1. Слова словаря без источника ударения ----------
console.log('=== 1. Слова (лемма ≥2 гласных) без явного ударения ни в одной форме ===')
const noStress: string[] = []
for (const w of ALL_WORDS) {
  if (vowelCount(w.ru) < 2) continue
  const forms: string[] = [w.ru, w.ruAccent ?? '']
  if (w.verb) {
    forms.push(...Object.values(w.verb.forms))
    if (w.verb.formsAccent) forms.push(...Object.values(w.verb.formsAccent))
    if (w.verb.pastM) forms.push(w.verb.pastM, w.verb.pastF ?? '', w.verb.pastPl ?? '')
  }
  if (w.adj) forms.push(...Object.values(w.adj))
  if (w.adjAccent) forms.push(...Object.values(w.adjAccent))
  if (w.det) {
    forms.push(...Object.values(w.det.forms))
    if (w.det.formsAccent) forms.push(...Object.values(w.det.formsAccent))
    for (const c of Object.values(w.det.casesAccent ?? {})) forms.push(c.m, c.f, c.pl)
  }
  if (w.numValue !== undefined && w.numForms) forms.push(...Object.values(w.numForms))
  if (w.pronoun?.ruAccent) forms.push(w.pronoun.ruAccent)
  const anyStress = forms.some((f) => f && hasStressMark(f))
  if (!anyStress) noStress.push(`${w.id} «${w.ru}» (${w.pos})`)
}
console.log(noStress.length ? noStress.join('\n') : '(нет — у всех слов ударение задано)')

// ---------- 1b. Существительные без записи в NOUN_STRESS ----------
console.log('\n=== 1b. Существительные, не покрытые таблицей ударений форм ===')
// (импортируем таблицу косвенно: сверяем через транскрипцию контрольных форм)
const nouns = ALL_WORDS.filter((w) => w.pos === 'noun')
const stressProbe: [string, string, string][] = [
  ['n-semya', 'gen', 'семьи'], ['n-voda', 'acc', 'воду'], ['n-dengi', 'dat', 'деньгам'],
  ['n-magazin', 'prep', 'магазине'], ['n-gorod', 'prep', 'городе'], ['n-dom', 'gen', 'дома'],
  ['n-rabota', 'gen', 'работы'], ['n-chelovek', 'gen', 'человека'], ['n-kniga', 'dat', 'книге'],
  ['n-minuta', 'gen-pl', 'минут'], ['n-stakan', 'gen-pl', 'стаканов'], ['n-moloko', 'gen', 'молока'],
  ['n-rabota', 'pl', 'работы'], ['n-shkola', 'prep-pl', 'школах'], ['n-muzyka', 'gen', 'музыки'],
  ['n-vremya', 'gen', 'времени'], ['n-vecher', 'prep', 'вечере'], ['n-nedelya', 'dat', 'неделе'],
  ['n-telefon', 'gen-pl', 'телефонов'], ['n-ulitsa', 'dat', 'улице'], ['n-bolnitsa', 'dat', 'больнице'],
  ['n-pogoda', 'dat', 'погоде'], ['n-frukt', 'acc-pl', 'фрукты'], ['n-kuritsa', 'gen-pl', 'куриц'],
]
let uncovered = 0
for (const [id, , form] of stressProbe) {
  const lat = transcribeRu(form, 'lat')
  // форма с ударением из таблицы даёт метку; без — метка на последнем слоге
  const hasMark = /[áéíóú]/.test(lat)
  if (!hasMark) { console.log(`  ?? ${id}: «${form}» → [${lat}]`); uncovered++ }
}
console.log(uncovered ? `${uncovered} форм без явного ударения` : '(все контрольные формы получили ударение)')

// ---------- 2. Литералы шаблонов и служебные слова ----------
console.log('\n=== 2. Литералы/служебные слова: транскрипция ===')
const literals = [
  'дует', 'идёт', 'нравится', 'нравятся', 'не', 'в', 'на', 'с', 'у',
  'Доброе', 'Доброе утро', 'до свидания', 'Холодно', 'Идёт дождь', 'Дует ветер',
  'меня зовут', 'Меня зовут', 'Мне нравится', 'Мне нравятся', 'У меня есть',
  'Он платит', 'Она платит', 'деньги', 'Деньги', 'нет денег',
]
for (const t of literals) {
  console.log(`  ${t.padEnd(18)} → [${transcribeRu(t, 'lat')}]  [${transcribeRu(t, 'cyr')}]`)
}

// ---------- 3. Санитария латиницы всего словаря ----------
console.log('\n=== 3. Латиница с недопустимыми символами (словарь) ===')
const allowed = /^[\p{L}\p{M}'\u0301\s.,;:!?()—-]*$/u
let bad = 0
for (const w of ALL_WORDS) {
  const lat = transcribeRu(w.ruAccent || w.ru, 'lat')
  if (!allowed.test(lat)) {
    console.log(`  ${w.id}: «${w.ru}» → [${lat}]`)
    bad++
  }
}
if (!bad) console.log('  (чисто)')

// ---------- 4. Все шаблоны: фразы + транскрипции ----------
console.log('\n=== 4. Выгрузка фраз (см. /tmp/phrases-audit.txt) ===')
const known = new Set(ALL_WORDS.map((w) => w.id))
const lines: string[] = []
let phraseCount = 0
for (const t of allTemplates()) {
  lines.push(`--- ${t.id} (урок ${t.lesson}) ---`)
  let n = 0
  walkFills(t, known, (fill, kind) => {
    const ru = t.render(fill, kind)
    const es = t.es(fill, kind)
    lines.push(`${ru}\t${es}\t[${transcribeRu(ru, 'lat')}]\t[${transcribeRu(ru, 'cyr')}]\t${kind}`)
    phraseCount++
    n++
    if (n >= 900) return // предохранитель
  })
}
console.log(`  фраз: ${phraseCount}`)
import { writeFileSync } from 'node:fs'
writeFileSync('/tmp/phrases-audit.txt', lines.join('\n'), 'utf-8')
