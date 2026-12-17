// ============================================================
// test/unit/practice-bag.spec.ts — «мешок без возврата» (usedWordIds)
// и подсказка малого пула (practiceHint). Зеркало vamos.
// Изолированный файл: движок чувствителен к порядку инициализации
// модулей в одном spec-файле.
// ============================================================

import { describe, it, expect } from 'vitest'
import { emptyProgress } from '../../shared/types'
import { getWord } from '../../shared/data/words'
import { makeExercise, practiceHint, lessonPool, PRACTICE_HINT_THRESHOLD } from '../../shared/practice'

/** Всегда 0 — детерминированный выбор первого элемента */
const zero = () => 0

describe('Мешок без возврата (opts.usedWordIds)', () => {
  it('выбирает только неиспользованные слова, пока они есть', () => {
    const p = emptyProgress()
    const pool = ['p-ya', 'p-ty', 'p-on'].map(getWord)
    const ex = makeExercise('choice', p, zero, {
      pool,
      usedWordIds: new Set(['p-ya']),
    })
    expect(ex).not.toBeNull()
    // rand=0 → первый элемент мешка: «p-ya» использовано — не выбирается
    expect(ex!.wordIds).not.toContain('p-ya')
    expect(ex!.wordIds).toContain('p-ty')
  })

  it('когда мешок исчерпан — второй круг по всему пулу', () => {
    const p = emptyProgress()
    const pool = ['p-ya', 'p-ty', 'p-on'].map(getWord)
    const ex = makeExercise('choice', p, zero, {
      pool,
      usedWordIds: new Set(['p-ya', 'p-ty', 'p-on']),
    })
    expect(ex).not.toBeNull()
    // Все слова использованы — мешок пуст, откат на весь пул
    expect(ex!.wordIds).toContain('p-ya')
  })

  it('без usedWordIds поведение прежнее — выбор из всего пула', () => {
    const p = emptyProgress()
    const pool = ['p-ya', 'p-ty', 'p-on'].map(getWord)
    const ex = makeExercise('choice', p, zero, { pool })
    expect(ex).not.toBeNull()
    expect(ex!.wordIds).toContain('p-ya')
  })
})

describe('Подсказка малого пула (practiceHint)', () => {
  it('малый пул — счётчик и входной урок, который его пополнит', () => {
    const p = emptyProgress()
    for (const id of ['p-ya', 'p-ty', 'p-on']) {
      p.words[id] = { correct: 1, wrong: 0 }
    }
    expect(practiceHint(p)).toEqual({ count: 3, lesson: 1 })
  })

  it('пул от порога — подсказки нет', () => {
    const p = emptyProgress()
    const enough = lessonPool(1).slice(0, PRACTICE_HINT_THRESHOLD)
    for (const id of enough) p.words[id] = { correct: 2, wrong: 0 }
    expect(practiceHint(p)).toBeNull()
  })

  it('пустой пул — подсказки нет (новичку показывается баннер входного урока)', () => {
    expect(practiceHint(emptyProgress())).toBeNull()
  })
})
