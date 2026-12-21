// ============================================================
// test/unit/feedback.spec.ts — вероятностная обратная связь
// (shared/feedback.ts): классификация промаха по разнице с
// эталоном и вероятностная подводка к верному ответу.
// Зеркало vamos 49a6d02 (Волна 1 педагогических фич).
// ============================================================

import { describe, it, expect } from 'vitest'
import {
  classifyTypedDiff,
  pickWrongLead,
  scaffoldLevel,
  hintSuffix,
  hintMask,
  type AnswerDiff,
  type Scaffold,
} from '../../shared/feedback'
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
  it('es содержит все ключи feedback.* и лестницы опор', () => {
    const keys = [
      'feedback.diffEnding',
      'feedback.diffNear',
      'feedback.softReturn',
      'feedback.softCompare',
      'practice.hint',
      'practice.hintMore',
      'practice.hintLen',
      'conj.hintEnding',
    ]
    for (const k of keys) {
      expect(DICTS.es[k]).toBeTruthy()
    }
  })
})

describe('Лестница опор (ZPD, Волна 2)', () => {
  it('серия верных постепенно снимает опору: full → light → none', () => {
    expect(scaffoldLevel(0)).toBe<Scaffold>('full')
    expect(scaffoldLevel(1)).toBe<Scaffold>('full')
    expect(scaffoldLevel(2)).toBe<Scaffold>('light')
    expect(scaffoldLevel(3)).toBe<Scaffold>('light')
    expect(scaffoldLevel(4)).toBe<Scaffold>('none')
    expect(scaffoldLevel(10)).toBe<Scaffold>('none')
  })

  it('подсказка-окончание направляет, не раскрывая ответ', () => {
    expect(hintSuffix('работала')).toBe('-ла')
    expect(hintSuffix('читайте')).toBe('-те')
    expect(hintSuffix('сказал')).toBe('-ал')
    // коротким словам — только последняя буква: две из трёх — это ответ
    expect(hintSuffix('ёл')).toBe('-л')
    // ударная последняя буква — одна (в т.ч. диакритика отдельным
    // символом): именно ударение различает формы
    expect(hintSuffix('писала́')).toBe('-а́')
    expect(hintSuffix('')).toBe('')
  })

  it('маска показывает скелет формы: первая буква слова + точки', () => {
    expect(hintMask('работала')).toBe('Р •••••••')
    expect(hintMask('ёл')).toBe('Ё •')
    expect(hintMask('много года')).toBe('М •••• Г •••')
    expect(hintMask('а')).toBe('А')
    expect(hintMask('  ')).toBe('')
  })
})
