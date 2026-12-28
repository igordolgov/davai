// ============================================================
// test/unit/diff-hint.spec.ts — ситуационные подсказки сборки
// (зеркало vamos 91484a4, адаптация davai).
//
// Суть приёма: когда лишнее/пропущенное слово — форма ТОГО ЖЕ
// глагола, подсказка объясняет суть ошибки (время / лицо /
// вежливость «ты»/«вы»), а не просто «лишнее слово». Прочие ветки
// (порядок, лишнее, пропущенное, форма не-глагола) не изменены.
// ============================================================
import { describe, expect, it } from 'vitest'
import { targetedHint } from '../../shared/phrases/diff-hint'

describe('diff-hint: базовые ветки без перемен', () => {
  it('правильная сборка (в т.ч. допустимый вариант) — подсказки нет', () => {
    expect(targetedHint(['я', 'работаю'], ['я', 'работаю'])).toBeNull()
    // вариант без местоимения приходит вызывающим через altAnswers
    expect(targetedHint(['работаю'], ['я', 'работаю'], ['работаю'])).toBeNull()
    expect(targetedHint(['я', 'работаю'], ['работаю'], ['я работаю'])).toBeNull()
  })

  it('порядок: то же множество слов — общая подсказка порядка', () => {
    const hint = targetedHint(['работаю', 'я'], ['я', 'работаю'])
    expect(hint).toContain('el orden no')
  })

  it('лишнее не-глагольное слово — «Palabra de más»', () => {
    const hint = targetedHint(['я', 'работаю', 'стол'], ['я', 'работаю'])
    expect(hint).toContain('Palabra de más')
    expect(hint).toContain('стол')
  })

  it('не хватает не-глагольного слова — «Falta una palabra»', () => {
    const hint = targetedHint(['я'], ['я', 'работаю'])
    expect(hint).toContain('Falta una palabra')
  })

  it('ошибка формы не-глагола (падеж существительного) — «Palabra de más» (ветка не изменена)', () => {
    // «стола» — не форма глагола: ситуационной подсказки нет, сработает
    // прежняя ветка лишнего слова (порядок веток сохранён портом)
    const hint = targetedHint(['вижу', 'стола'], ['вижу', 'стол'])
    expect(hint).toContain('Palabra de más')
  })
})

describe('diff-hint: ситуационные подсказки форм глагола (91484a4)', () => {
  it('время: «работаю» против «работал» — тот же глагол, другая ось', () => {
    const hint = targetedHint(['вчера', 'я', 'работаю'], ['вчера', 'я', 'работал'])
    expect(hint).toContain('otro tiempo')
    expect(hint).toContain('работаю')
    expect(hint).toContain('работал')
    // суть подсказки — маркер времени, а не «лишнее слово»
    expect(hint).not.toContain('Palabra de más')
  })

  it('вежливость: «говори» против «говорите» — не время, а «ustedes»', () => {
    const hint = targetedHint(['говори'], ['говорите'])
    expect(hint).toContain('ustedes')
    expect(hint).not.toContain('otro tiempo')
  })

  it('лицо: «работаешь» против «работаю» — та же ось, другая persona', () => {
    const hint = targetedHint(['я', 'работаешь'], ['я', 'работаю'])
    expect(hint).toContain('persona')
    expect(hint).toContain('Кто'.replace('Кто', 'Quién'))
  })

  it('ударения в формах не мешают: «говори́» распознаётся как «говори»', () => {
    const hint = targetedHint(['говори́'], ['говорите'])
    expect(hint).toContain('ustedes')
  })

  it('формы разных глаголов — ситуационной подсказки нет (общие ветки)', () => {
    // «стол» — не форма глагола: подсказка остаётся «Palabra de más»
    expect(targetedHint(['стол', 'работал'], ['вчера', 'работал'])).toContain('Palabra de más')
  })
})
