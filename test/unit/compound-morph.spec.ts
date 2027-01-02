// ============================================================
// test/unit/compound-morph.spec.ts — морфология составных
// существительных и заднеязычных прилагательных.
//
// Регрессии (сорвались в tile-roles: плитка «рождении» без роли;
// фраза «Где твои день рождении» — так не говорят):
// 1) составные с прилагательным («испанский язык», «Новый год»):
//    голова склоняется сама, определение согласуется — раньше
//    регулярные правила применялись ко всей строке («русский
//    языки», «Новый года», «испанского языка»);
// 2) замороженная конструкция «день рождения»: «дня рождения»,
//    «дни рождения», «днями рождения» — не «день рождении»;
// 3) заднеязычные прилагательные (-кий/-гий/-хий): ед.ч. твёрдые
//    косвенные («маленького», не «маленькего»; «лёгкой», не
//    «лёгкей»), мн.ч. и твор. «ие/им/ими»;
// 4) «третий» — мягкая основа на «-ь»: третьего/третья/третьи
//    (ruA() давал «третего/третяя»).
// ============================================================
import { describe, expect, it } from 'vitest'
import { ALL_WORDS } from '../../shared/data/words'
import { ruAdjForm, ruNounForm, ruGenitivePlural, ruPlural } from '../../shared/phrases/ru-morph'
import { wordForms } from '../../shared/practice'
import type { AdjectiveForms, Word } from '../../shared/types'

function word(id: string): Word {
  const w = ALL_WORDS.find((x) => x.id === id)
  expect(w, `слово ${id} не найдено`).toBeTruthy()
  return w!
}

describe('Составные существительные (голова + согласованное определение)', () => {
  it('«испанский язык»: «испанского языка», «испанскому языку»', () => {
    const w = word('n-ispanskiy-yazyk')
    expect(ruNounForm(w, 'gen', 'sg')).toBe('испанского языка')
    expect(ruNounForm(w, 'dat', 'sg')).toBe('испанскому языку')
    expect(ruNounForm(w, 'instr', 'sg')).toBe('испанским языком')
    expect(ruNounForm(w, 'prep', 'sg')).toBe('испанском языке')
    expect(ruNounForm(w, 'acc', 'sg')).toBe('испанский язык')
  })

  it('«испанский язык» мн.ч.: «испанские языки», «испанских языков»', () => {
    const w = word('n-ispanskiy-yazyk')
    expect(ruPlural(w)).toBe('испанские языки')
    expect(ruGenitivePlural(w)).toBe('испанских языков')
    expect(ruNounForm(w, 'dat', 'pl')).toBe('испанским языкам')
    expect(ruNounForm(w, 'instr', 'pl')).toBe('испанскими языками')
    expect(ruNounForm(w, 'acc', 'pl')).toBe('испанские языки')
  })

  it('«русский язык» и «Новый год»: определение согласуется, заглавная держится', () => {
    const yazyk = word('n-russkiy-yazyk')
    expect(ruNounForm(yazyk, 'gen', 'sg')).toBe('русского языка')
    expect(ruPlural(yazyk)).toBe('русские языки')
    const god = word('n-novyy-god')
    expect(ruNounForm(god, 'gen', 'sg')).toBe('Нового года')
    expect(ruNounForm(god, 'dat', 'sg')).toBe('Новому году')
    expect(ruPlural(god)).toBe('Новые года')
    expect(ruGenitivePlural(god)).toBe('Новых годов')
  })

  it('«день рождения» — замороженная конструкция: не «день рождении»', () => {
    const w = word('n-den-rozhdeniya')
    // ед.ч.: голова «день» склоняется, «рождения» не меняется
    expect(ruNounForm(w, 'nom', 'sg')).toBe('день рождения')
    expect(ruNounForm(w, 'gen', 'sg')).toBe('дня рождения')
    expect(ruNounForm(w, 'dat', 'sg')).toBe('дню рождения')
    expect(ruNounForm(w, 'instr', 'sg')).toBe('днём рождения')
    expect(ruNounForm(w, 'prep', 'sg')).toBe('дне рождения')
    // мн.ч.: «дни рождения», косвенные — «днями рождения»
    expect(ruPlural(w)).toBe('дни рождения')
    expect(ruGenitivePlural(w)).toBe('дней рождения')
    expect(ruNounForm(w, 'dat', 'pl')).toBe('дням рождения')
    expect(ruNounForm(w, 'instr', 'pl')).toBe('днями рождения')
    expect(ruNounForm(w, 'prep', 'pl')).toBe('днях рождения')
  })
})

describe('Заднеязычные прилагательные (-кий/-гий/-хий)', () => {
  const malenkiy = () => word('a-malenkiy').adj as AdjectiveForms
  const ligero = () => word('a-ligero').adj as AdjectiveForms

  it('ед.ч. косвенные твёрдые: «маленького», не «маленькего»', () => {
    const a = malenkiy()
    expect(ruAdjForm(a, 'gen', 'm', 'sg', false)).toBe('маленького')
    expect(ruAdjForm(a, 'dat', 'm', 'sg', false)).toBe('маленькому')
    expect(ruAdjForm(a, 'instr', 'm', 'sg', false)).toBe('маленьким')
    expect(ruAdjForm(a, 'prep', 'm', 'sg', false)).toBe('маленьком')
    // ж.р. косвенные на «-ой», не «-ей»
    expect(ruAdjForm(a, 'gen', 'f', 'sg', false)).toBe('маленькой')
    expect(ruAdjForm(a, 'acc', 'f', 'sg', false)).toBe('маленькую')
  })

  it('«лёгкий»: «лёгкого/лёгкому/лёгким/лёгком», не «лёгкего»', () => {
    const a = ligero()
    expect(ruAdjForm(a, 'gen', 'm', 'sg', false)).toBe('лёгкого')
    expect(ruAdjForm(a, 'dat', 'm', 'sg', false)).toBe('лёгкому')
    expect(ruAdjForm(a, 'instr', 'm', 'sg', false)).toBe('лёгким')
    expect(ruAdjForm(a, 'prep', 'm', 'sg', false)).toBe('лёгком')
    expect(ruAdjForm(a, 'gen', 'f', 'sg', false)).toBe('лёгкой')
  })

  it('мн.ч. «ие/их/им/ими»: «маленькие», «маленькими»', () => {
    const a = malenkiy()
    expect(ruAdjForm(a, 'nom', 'm', 'pl', false)).toBe('маленькие')
    expect(ruAdjForm(a, 'gen', 'm', 'pl', false)).toBe('маленьких')
    expect(ruAdjForm(a, 'dat', 'm', 'pl', false)).toBe('маленьким')
    expect(ruAdjForm(a, 'instr', 'm', 'pl', false)).toBe('маленькими')
    // вин. неодушевлённые мн.ч. = им. (вижу маленькие дома)
    expect(ruAdjForm(a, 'acc', 'm', 'pl', false)).toBe('маленькие')
    expect(ruAdjForm(a, 'acc', 'm', 'pl', true)).toBe('маленьких')
  })

  it('мягкие и твёрдые прилагательные не сломаны: «хорошего», «красивого»', () => {
    const good = word('a-khoroshiy').adj as AdjectiveForms
    // шипящая основа ведёт себя как мягкая (как раньше)
    expect(ruAdjForm(good, 'gen', 'm', 'sg', false)).toBe('хорошего')
    expect(ruAdjForm(good, 'gen', 'f', 'sg', false)).toBe('хорошей')
    expect(ruAdjForm(good, 'instr', 'm', 'sg', false)).toBe('хорошим')
    // твёрдый «-ый» — без изменений
    const kras = word('a-krasivyy').adj as AdjectiveForms
    expect(ruAdjForm(kras, 'gen', 'm', 'sg', false)).toBe('красивого')
    expect(ruAdjForm(kras, 'dat', 'm', 'sg', false)).toBe('красивому')
    expect(ruAdjForm(kras, 'prep', 'm', 'sg', false)).toBe('красивом')
    expect(ruAdjForm(kras, 'gen', 'f', 'sg', false)).toBe('красивой')
  })
})

describe('«третий» — мягкая основа на «-ь»', () => {
  const tretiy = () => word('a-tercero-rus').adj as AdjectiveForms

  it('словарные формы: третья/третье/третьи (не «третяя»)', () => {
    const a = tretiy()
    expect(a.f).toBe('третья')
    expect(a.n).toBe('третье')
    expect(a.pl).toBe('третьи')
  })

  it('косвенные: третьего/третьему/третьим (не «третего»)', () => {
    const a = tretiy()
    expect(ruAdjForm(a, 'gen', 'm', 'sg', false)).toBe('третьего')
    expect(ruAdjForm(a, 'dat', 'm', 'sg', false)).toBe('третьему')
    expect(ruAdjForm(a, 'instr', 'm', 'sg', false)).toBe('третьим')
    expect(ruAdjForm(a, 'gen', 'f', 'sg', false)).toBe('третьей')
    expect(ruAdjForm(a, 'gen', 'm', 'pl', false)).toBe('третьих')
  })
})

describe('wordForms: токены составных форм находят роль', () => {
  it('«испанского» и «дни» — отдельные формы слова-фразы', () => {
    const forms = wordForms(word('n-ispanskiy-yazyk'))
    expect(forms).toContain('испанского')
    expect(forms).toContain('испанскими')
    const den = wordForms(word('n-den-rozhdeniya'))
    expect(den).toContain('дни')
    expect(den).toContain('дня')
    expect(den).toContain('рождения')
  })
})
