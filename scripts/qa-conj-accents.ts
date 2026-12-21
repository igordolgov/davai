// Живая проверка дрилла Conjugaciones: все русские строки показа
// меткованы, прошедшее совпадает со словарём (проверка исключений).
// Запуск: npx tsx scripts/qa-conj-accents.ts (проверка дрилла из корня davai)
import {
  conjExercise,
  conjFormAccent,
  conjPastAccent,
  conjVerbsForAxis,
  CONJ_AXES,
} from '../shared/conj'
import { ALL_WORDS } from '../shared/data/words'
import type { Word } from '../davai/shared/types'

const ACC = '\u0301'
let problems = 0
const say = (s: string) => process.stdout.write(s + '\n')

// 1. ВСЕ формы всех осей с ударением — совпадают с формой без меток,
// неметкованных многосложных быть не должно
for (const w of ALL_WORDS.filter((x) => x.pos === 'verb' && x.verb)) {
  const persons: Array<import('../shared/conj').ConjPerson> = [
    '1s', '2s', '3s', '1p', '2p', '3p', 'past-m', 'past-f', 'past-pl',
  ]
  for (const axis of ['present', 'past', 'impT', 'impVy'] as const) {
    for (const p of persons) {
      const accented = conjFormAccent(w, axis, p)
      const bare = accented.replace(/\u0301/g, '')
      if (accented !== conjFormAccent(w, axis, p)) { problems++; say(`НЕИДЕМПОТЕНТЕН: ${w.id} ${axis} ${p}`) }
      if (!accented.includes(ACC) && !accented.includes('ё')) {
        const vowels = (bare.match(/[аеиоуыэюяё]/g) ?? []).length
        if (vowels > 1) { problems++; say(`БЕЗ УДАРЕНИЯ: ${w.id} ${axis} ${p} «${accented}»`) }
      }
    }
  }
}

// 2. Упражнения: варианты «выбрать» и пояснение меткованы
let checked = 0
for (const axis of CONJ_AXES.map((a) => a.id)) {
  const pool = conjVerbsForAxis(ALL_WORDS, axis)
  for (const verb of pool) {
    const ex = conjExercise(verb, axis, Math.random, 'choice', CONJ_AXES.map((a) => a.id), pool, undefined)
    if (!ex) continue
    checked++
    for (const o of ex.options) {
      const vowels = (o.match(/[аеиоуыэюяё]/g) ?? []).length
      if (!o.includes(ACC) && !o.includes('ё') && vowels > 1) {
        problems++
        say(`ВАРИАНТ БЕЗ УДАРЕНИЯ: ${verb.id} ${axis} «${o}»`)
      }
    }
    const expl = (ex.explanation ?? '').split(' — ')[0]!
    const vowels = (expl.match(/[аеиоуыэюяё]/g) ?? []).length
    if (!expl.includes(ACC) && !expl.includes('ё') && vowels > 1) {
      problems++
      say(`ПОЯСНЕНИЕ БЕЗ УДАРЕНИЯ: ${verb.id} ${axis} «${expl}»`)
    }
  }
}
say(`проверено упражнений: ${checked}`)

// 3. Точечные исключения
const get = (id: string): Word => ALL_WORDS.find((x) => x.id === id) as Word
const cases: Array<[string, 'past-m' | 'past-f' | 'past-pl', string, string]> = [
  ['v-zhit', 'past-f', 'жила', 'жила́'],
  ['v-zhit', 'past-pl', 'жили', 'жи́ли'],
  ['v-pisat', 'past-f', 'писала', 'писала́'],
  ['v-berech', 'past-f', 'берегла', 'берегла́'],
  ['v-berech', 'past-pl', 'берегли', 'берегли́'],
  ['v-moch', 'past-f', 'могла', 'могла́'],
  ['v-est', 'past-f', 'ела', 'е́ла'],
  ['v-vyiti', 'past-f', 'вышла', 'вышла́'],
  ['v-rabotat', 'past-f', 'работала', 'рабо́тала'],
  ['v-govorit', 'past-f', 'говорила', 'говори́ла'],
  ['v-idti', 'past-f', 'шла', 'шла́'],
]
for (const [id, p, from, to] of cases) {
  const got = conjPastAccent(get(id), from, p)
  if (got !== to) { problems++; say(`ИСКЛЮЧЕНИЕ ${id} ${p}: ${from} → «${got}», ожидалось «${to}»`) }
}

say(problems === 0 ? 'OK: проблем нет' : `ПРОБЛЕМ: ${problems}`)
if (problems > 0) process.exit(1)
