// ============================================================
// test/unit/feedback.spec.ts — вероятностная обратная связь
// (shared/feedback.ts): классификация промаха по разнице с
// эталоном и вероятностная подводка к верному ответу.
// Зеркало vamos 49a6d02 (Волна 1 педагогических фич).
// ============================================================

import { describe, it, expect } from 'vitest'
import { classifyTypedDiff, pickWrongLead, type AnswerDiff } from '../../shared/feedback'
import { DICTS } from '../../shared/i18n'

describe('Классификация промаха', () => {
  it('точное совпадение — exact (до фидбека не доходит, для полноты)', () => {
    expect(classifyTypedDiff('работал', ['работал'])).toBe<AnswerDiff>('exact')
    expect(classifyTypedDiff('  Работал. ', ['работал'])).toBe<AnswerDiff>('exact')
  })

  it('расходятся только ударения/ё — accent', () => {
    expect(classifyTypedDiff('писала', ['писала́'])).toBe<AnswerDiff>('accent')
    expect(classifyTypedDiff('ел', ['ёл'])).toBe<AnswerDiff>('accent')
  })

  it('основа совпадает, расходится конец — ending (окончание несёт род/число/лицо)', () => {
    expect(classifyTypedDiff('работал', ['работала'])).toBe<AnswerDiff>('ending')
    expect(classifyTypedDiff('делают', ['делает'])).toBe<AnswerDiff>('ending')
    expect(classifyTypedDiff('читай', ['читайте'])).toBe<AnswerDiff>('ending')
  })

  it('мульти-слово: различается одно слово на концах — ending', () => {
    expect(classifyTypedDiff('новая дом', ['новый дом'])).toBe<AnswerDiff>('ending')
    expect(classifyTypedDiff('много год', ['много года'])).toBe<AnswerDiff>('ending')
  })

  it('малая правка не на хвосте — near («пара букв не сходится»)', () => {
    expect(classifyTypedDiff('думает', ['делает'])).toBe<AnswerDiff>('near')
    expect(classifyTypedDiff('гвоорит', ['говорит'])).toBe<AnswerDiff>('near')
  })

  it('далёкий текст — far: направляющей нет, тон выбирает подводка', () => {
    expect(classifyTypedDiff('работать', ['спать'])).toBe<AnswerDiff>('far')
    expect(classifyTypedDiff('читаю', ['слушаю'])).toBe<AnswerDiff>('far')
    expect(classifyTypedDiff('', ['работай'])).toBe<AnswerDiff>('far')
  })

  it('берётся самый информативный класс из допустимых эталонов', () => {
    expect(classifyTypedDiff('работала', ['работал', 'работало'])).toBe<AnswerDiff>('ending')
    expect(classifyTypedDiff('писала', ['писала́', 'читал'])).toBe<AnswerDiff>('accent')
  })
})

describe('Вероятностная подводка к верному ответу', () => {
  it('направляющие классы показываются всегда — не случайны', () => {
    for (let i = 0; i < 20; i++) {
      expect(pickWrongLead('ending', Math.random)).toBe('feedback.diffEnding')
      expect(pickWrongLead('near', Math.random)).toBe('feedback.diffNear')
    }
  })

  it('без классификации — вероятностный тон: метка / мягкая / сравнение', () => {
    expect(pickWrongLead('far', () => 0.1)).toBe('practice.answerWas')
    expect(pickWrongLead('far', () => 0.49)).toBe('practice.answerWas')
    expect(pickWrongLead('far', () => 0.5)).toBe('feedback.softReturn')
    expect(pickWrongLead('far', () => 0.74)).toBe('feedback.softReturn')
    expect(pickWrongLead('far', () => 0.75)).toBe('feedback.softCompare')
    expect(pickWrongLead('far', () => 0.9)).toBe('feedback.softCompare')
    expect(pickWrongLead('accent', () => 0.3)).toBe('practice.answerWas')
  })
})

describe('Словарь: ключи подводок на месте', () => {
  it('es содержит все ключи feedback.*', () => {
    const keys = ['feedback.diffEnding', 'feedback.diffNear', 'feedback.softReturn', 'feedback.softCompare']
    for (const k of keys) {
      expect(DICTS.es[k]).toBeTruthy()
    }
  })
})
