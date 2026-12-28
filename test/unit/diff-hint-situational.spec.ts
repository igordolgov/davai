// ============================================================
// test/unit/diff-hint-situational.spec.ts — подсказки по ситуации.
//
// Порт подсказок «по ситуации» vamos 91484a4, адаптирован к русскому
// целевому языку: индекс форм по всем осям (настоящее/будущее/
// прошедшее/императив/инфинитив, 6 падежей × 2 числа, формы
// прилагательных и определителей) — подсказка называет ИМЕННО то
// правило, которое нарушено: лицо, время, вид, падеж, род, число.
// ============================================================
import { describe, expect, it } from 'vitest'
import { targetedHint, readingsFor, formsIndexSize } from '../../shared/phrases/diff-hint'

describe('diff-hint: индекс форм по всем осям', () => {
  it('глагол: настоящее, будущее (совершенный вид), прошедшее, императив, инфинитив', () => {
    // читать — несовершенный: forms — настоящее
    const chitayu = readingsFor('читаю')
    expect(chitayu.some((r) => r.wordId === 'v-chitat' && r.axis === 'pres')).toBe(true)
    // прошедшее — морфология (читал) и нерегулярное (шёл)
    expect(readingsFor('читал').some((r) => r.wordId === 'v-chitat' && r.axis === 'past')).toBe(true)
    expect(readingsFor('шёл').some((r) => r.wordId === 'v-idti' && r.axis === 'past')).toBe(true)
    // совершенный вид: forms — будущее (пойду/позвоню)
    expect(readingsFor('пойду').some((r) => r.wordId === 'v-poyti' && r.axis === 'fut')).toBe(true)
    expect(readingsFor('позвоню').some((r) => r.wordId === 'v-pozvonit' && r.axis === 'fut')).toBe(true)
    // императив и инфинитив
    expect(readingsFor('смотрите').some((r) => r.axis === 'imp')).toBe(true)
    expect(readingsFor('читать').some((r) => r.wordId === 'v-chitat' && r.axis === 'inf')).toBe(true)
  })

  it('существительное: все падежи в двух числах', () => {
    // книга: вин. ед. (книгу) и род. мн. (книг)
    expect(readingsFor('книгу').some((r) => r.wordId === 'n-kniga' && r.nCase === 'acc')).toBe(true)
    expect(readingsFor('книг').some((r) => r.wordId === 'n-kniga' && r.nCase === 'gen')).toBe(true)
    // ударение и регистр плиток: токены без ударений, в нижнем регистре
    expect(readingsFor('кни́ге').some((r) => r.nCase === 'prep')).toBe(true)
  })

  it('индекс не пуст и строится один раз', () => {
    expect(formsIndexSize()).toBeGreaterThan(500)
  })
})

describe('diff-hint: подсказка по ситуации', () => {
  it('согласование лица: «я» требует «читаю»', () => {
    const hint = targetedHint(
      ['я', 'читает', 'книгу'],
      ['я', 'читаю', 'книгу'],
    )
    expect(hint).toContain('Concordancia')
    expect(hint).toContain('«я»')
    expect(hint).toContain('читаю')
  })

  it('время: здесь pasado — «читал», не presente «читает»', () => {
    const hint = targetedHint(
      ['вчера', 'я', 'читает', 'книгу'],
      ['вчера', 'я', 'читал', 'книгу'],
    )
    expect(hint).toContain('El tiempo no coincide')
    expect(hint).toContain('pasado')
    expect(hint).toContain('presente')
  })

  it('вид: результат требует совершенный «сделал»', () => {
    const hint = targetedHint(
      ['вчера', 'я', 'делал', 'задание'],
      ['вчера', 'я', 'сделал', 'задание'],
    )
    expect(hint).toContain('Aspecto')
    expect(hint).toContain('perfectivo')
    expect(hint).toContain('сделал')
  })

  it('вид в обратную сторону: процесс — несовершенный «читал»', () => {
    const hint = targetedHint(
      ['каждый', 'день', 'я', 'прочитал', 'журнал'],
      ['каждый', 'день', 'я', 'читал', 'журнал'],
    )
    expect(hint).toContain('Aspecto')
    expect(hint).toContain('imperfectivo')
  })

  it('род прошедшего: «она» требует «читала»', () => {
    const hint = targetedHint(
      ['она', 'читал', 'книгу'],
      ['она', 'читала', 'книгу'],
    )
    expect(hint).toContain('género del pasado')
    expect(hint).toContain('читала')
  })

  it('падеж после «много» — родительный', () => {
    const hint = targetedHint(
      ['у', 'меня', 'много', 'книгу'],
      ['у', 'меня', 'много', 'книг'],
    )
    expect(hint).toContain('genitivo')
    expect(hint).toContain('много')
    expect(hint).toContain('книг')
  })

  it('творительный после «стать»', () => {
    const hint = targetedHint(
      ['он', 'стал', 'врач'],
      ['он', 'стал', 'врачом'],
    )
    expect(hint).toContain('instrumental')
    expect(hint).toContain('врачом')
  })

  it('согласование прилагательного по роду', () => {
    const hint = targetedHint(
      ['красивый', 'девушка'],
      ['красивая', 'девушка'],
    )
    expect(hint).toContain('Concordancia')
    expect(hint).toContain('femenino')
    expect(hint).toContain('красивая')
  })

  it('несколько ошибок — общий совет без конкретного правила', () => {
    const hint = targetedHint(
      ['я', 'читает', 'книга'],
      ['я', 'читаю', 'книгу'],
    )
    expect(hint).toContain('palabra por palabra')
  })

  it('порядок, лишнее и пропущенное — прежние подсказки', () => {
    expect(targetedHint(['книгу', 'я', 'читаю'], ['я', 'читаю', 'книгу'])).toContain('orden')
    expect(targetedHint(['я', 'читаю', 'книгу', 'сейчас'], ['я', 'читаю', 'книгу'])).toContain('Palabra de más')
    expect(targetedHint(['я', 'читаю'], ['я', 'читаю', 'книгу'])).toContain('Falta una palabra')
  })

  it('верная фраза и допустимый вариант — подсказки нет', () => {
    expect(targetedHint(['я', 'читаю', 'книгу'], ['я', 'читаю', 'книгу'])).toBeNull()
    // опущенное подлежащее-местоимение — допустимый вариант
    expect(targetedHint(['читаю', 'книгу'], ['я', 'читаю', 'книгу'], ['читаю книгу'])).toBeNull()
  })
})
