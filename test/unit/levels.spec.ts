// ============================================================
// test/unit/levels.spec.ts — каркас уровней B1/B2 (зеркало
// ab8196d): ординалы вместо строк, границы уровней, пустые
// уровни не запирают контент, кумулятивные счётчики слов,
// гейты экзаменов «b1 сохраняет доступ к a2».
//
// Проверяет ДВЕ семантики уровня, которые нельзя смешивать:
// — «уроки ЭТОГО уровня» (lessonsOfLevel/progressByLessons): a2 → только 15–84;
// — «слова ДО уровня включительно» (wordsOfLevel/knownWordsCount):
//   b1 → A1+A2+B1, верхний уровень → весь словарь.
// Плюс регрессию гейтов на LEVEL_ORDER (не на сравнение строк!):
// пользователь уровня b1 сохраняет доступ к экзамену и материалу a2.
// ============================================================

import { describe, it, expect } from 'vitest'
import {
  LEVELS,
  LEVEL_ORDER,
  TOP_LEVEL,
  A1_LAST_LESSON,
  A2_LAST_LESSON,
  B1_LAST_LESSON,
  B2_LAST_LESSON,
  lessonLevel,
  lessonsOfLevel,
  hasLessons,
  levelMaxLesson,
  isLevelOrEarlier,
  type LevelId,
} from '../../shared/data/lessons'
import { emptyProgress, KNOWN_THRESHOLD, type Progress } from '../../shared/types'
import {
  knownWordsCount,
  wordsCountOfLevel,
  wordsOfLevel,
  progressByLessons,
  phraseStatsOfLevel,
  totalPhrases,
  unlockKeys,
} from '../../shared/stats'
import { ALL_WORDS, WORD_COUNT } from '../../shared/data/words'
import { examGate } from '../../shared/exam'

/** Прогресс с выученными словами */
function withWords(ids: string[], level?: LevelId): Progress {
  const p = emptyProgress()
  for (const id of ids) {
    p.words[id] = { correct: KNOWN_THRESHOLD, wrong: 0, knownAt: 1 }
  }
  if (level) p.settings.level = level
  return p
}

const a1Words = ALL_WORDS.filter((w) => lessonLevel(w.lesson) === 'a1')
const a2Words = ALL_WORDS.filter((w) => lessonLevel(w.lesson) === 'a2')

describe('Константы уровней', () => {
  it('LEVELS в порядке переключателя, ординалы монотонны', () => {
    expect([...LEVELS]).toEqual(['a1', 'a2', 'b1', 'b2'])
    expect(LEVEL_ORDER).toEqual({ a1: 1, a2: 2, b1: 3, b2: 4 })
    expect(TOP_LEVEL).toBe('b2')
    for (let i = 1; i < LEVELS.length; i++) {
      expect(LEVEL_ORDER[LEVELS[i]!]!).toBeGreaterThan(LEVEL_ORDER[LEVELS[i - 1]!]!)
    }
  })

  it('границы волн контента: A1=14, A2=84, B1=120, B2=160', () => {
    expect(A1_LAST_LESSON).toBe(14)
    expect(A2_LAST_LESSON).toBe(84)
    expect(B1_LAST_LESSON).toBeGreaterThan(A2_LAST_LESSON)
    expect(B2_LAST_LESSON).toBeGreaterThan(B1_LAST_LESSON)
    expect(B1_LAST_LESSON).toBe(120)
    expect(B2_LAST_LESSON).toBe(160)
  })
})

describe('lessonLevel: границы уровней', () => {
  it('14 → a1, 15 → a2, 84 → a2, 85 → b1, 120 → b1, 121 → b2, 500 → b2', () => {
    expect(lessonLevel(1)).toBe('a1')
    expect(lessonLevel(14)).toBe('a1')
    expect(lessonLevel(15)).toBe('a2')
    expect(lessonLevel(84)).toBe('a2')
    expect(lessonLevel(85)).toBe('b1')
    expect(lessonLevel(120)).toBe('b1')
    expect(lessonLevel(121)).toBe('b2')
    expect(lessonLevel(500)).toBe('b2')
  })
})

describe('lessonsOfLevel и hasLessons', () => {
  it('A1 = 14 уроков, A2 = 70 (15–84), B1 = 36 (85–120, волна контента)', () => {
    expect(lessonsOfLevel('a1')).toHaveLength(14)
    const a2 = lessonsOfLevel('a2')
    expect(a2).toHaveLength(70)
    expect(a2[0]!.number).toBe(15)
    expect(a2.at(-1)!.number).toBe(84)
    const b1 = lessonsOfLevel('b1')
    expect(b1).toHaveLength(36)
    expect(b1[0]!.number).toBe(85)
    expect(b1.at(-1)!.number).toBe(120)
    expect(hasLessons('a1')).toBe(true)
    expect(hasLessons('a2')).toBe(true)
    expect(hasLessons('b1')).toBe(true)
  })

  it('B2 наполнен (волна 121–160) — hasLessons true', () => {
    const b2 = lessonsOfLevel('b2')
    expect(b2).toHaveLength(40)
    expect(b2[0]!.number).toBe(121)
    expect(b2.at(-1)!.number).toBe(160)
    expect(hasLessons('b2')).toBe(true)
  })
})

describe('levelMaxLesson: пустой уровень ничего не запирает', () => {
  it('a1 = 14, a2 = 84, b1 = 120; пустой b2 = весь словарь', () => {
    expect(levelMaxLesson('a1')).toBe(14)
    // уровни доросли до своих планов: гейт = план, а не LESSONS.length
    expect(levelMaxLesson('a2')).toBe(84)
    expect(levelMaxLesson('b1')).toBe(120)
    // B2 дорос до плана: гейт = 160, не LESSONS.length
    expect(levelMaxLesson('b2')).toBe(160)
  })
})

describe('isLevelOrEarlier: сравнение ординалами', () => {
  it('урок 84 видим на a2 и на b1; урок 85 — только с b1', () => {
    expect(isLevelOrEarlier(10, 'a1')).toBe(true)
    expect(isLevelOrEarlier(14, 'a1')).toBe(true)
    expect(isLevelOrEarlier(15, 'a1')).toBe(false)
    expect(isLevelOrEarlier(84, 'a2')).toBe(true)
    expect(isLevelOrEarlier(84, 'b1')).toBe(true)
    expect(isLevelOrEarlier(85, 'a2')).toBe(false)
    expect(isLevelOrEarlier(85, 'b1')).toBe(true)
    expect(isLevelOrEarlier(121, 'b1')).toBe(false)
    expect(isLevelOrEarlier(121, 'b2')).toBe(true)
  })
})

describe('Кумулятивные счётчики слов', () => {
  const a1Ids = a1Words.map((w) => w.id)
  const a2Ids = a2Words.map((w) => w.id)
  const b1Ids = ALL_WORDS.filter((w) => lessonLevel(w.lesson) === 'b1').map((w) => w.id)

  it('knownWordsCount кумулятивен: a1 < a2 < b1; b2 = весь словарь', () => {
    const p = withWords([a1Ids[0]!, a2Ids[0]!, b1Ids[0]!])
    expect(knownWordsCount(p, 'a1')).toBe(1)
    expect(knownWordsCount(p, 'a2')).toBe(2)
    expect(knownWordsCount(p, 'b1')).toBe(3)
    expect(knownWordsCount(p, 'b2')).toBe(3)
    expect(knownWordsCount(p)).toBe(3) // дефолт TOP_LEVEL = весь словарь
  })

  it('knownWordsCount: a1 не считает A2-слова', () => {
    const p = withWords([...a1Ids.slice(0, 5), ...a2Ids.slice(0, 5)])
    expect(knownWordsCount(p, 'a1')).toBe(5)
    expect(knownWordsCount(p, 'a2')).toBe(10)
    expect(knownWordsCount(p, 'b1')).toBe(10)
    expect(knownWordsCount(p)).toBe(10)
  })

  it('wordsCountOfLevel: a1 — уроки 1–14, a2 — 1–84, b1/b2 — весь словарь', () => {
    expect(wordsCountOfLevel('a1')).toBe(a1Ids.length)
    expect(wordsCountOfLevel('a2')).toBe(a1Ids.length + a2Ids.length)
    // B1 = 1088 (весь словарь 1–120? нет: 1088 слов на 160 уроков —
    // слова B2 вошли, поэтому b1 кумулятивно = слова уроков 1–120)
    expect(wordsCountOfLevel('b1')).toBe(ALL_WORDS.filter((w) => w.lesson <= 120).length)
    expect(wordsCountOfLevel('b2')).toBe(WORD_COUNT)
  })

  it('wordsOfLevel: b2 = все слова (кумулятивно), b1 — до урока 120, a1 — свой диапазон', () => {
    expect(wordsOfLevel('b1').size).toBe(ALL_WORDS.filter((w) => w.lesson <= 120).length)
    expect(wordsOfLevel('b2').size).toBe(WORD_COUNT)
    expect(wordsOfLevel('a1').size).toBe(a1Ids.length)
    expect(wordsOfLevel('a2').size).toBe(a1Ids.length + a2Ids.length)
  })

  it('unlockKeys: A1-пользователю A2-шаблоны не считаются ключами', () => {
    // знает всё A1: остаются только requires из A2-шаблонов, которые
    // исключены фильтром уровня — ключей нет
    const p = withWords(a1Ids)
    expect(unlockKeys(p, 4, 'a1')).toEqual([])
    // тот же прогресс с уровнем a2: A2-шаблоны участвуют — ключи есть
    expect(unlockKeys(p, 4, 'a2').length).toBeGreaterThan(0)
  })
})

describe('progressByLessons: семантика «уроки ЭТОГО уровня»', () => {
  it('a1 — 14 карточек, a2 — 70, b1 — 36, b2 — 40', () => {
    const p = emptyProgress()
    expect(progressByLessons(p, 'a1')).toHaveLength(14)
    expect(progressByLessons(p, 'a2')).toHaveLength(70)
    expect(progressByLessons(p, 'b1')).toHaveLength(36)
    expect(progressByLessons(p, 'b2')).toHaveLength(40)
  })
})

describe('phraseStatsOfLevel: кумулятивная семантика', () => {
  it('b1 > a2, b2 > b1 (волна B2 открыла фразы), b2 = глобальный тотал, a1 < a2', () => {
    const p = emptyProgress()
    const a2 = phraseStatsOfLevel(p, 'a2')
    const b1 = phraseStatsOfLevel(p, 'b1')
    const b2 = phraseStatsOfLevel(p, 'b2')
    expect(b1.total).toBeGreaterThan(a2.total)
    expect(b2.total).toBeGreaterThan(b1.total)
    expect(b2.total).toBe(totalPhrases())
    const a1 = phraseStatsOfLevel(p, 'a1')
    expect(a1.total).toBeLessThan(a2.total)
  })
})

describe('examGate: ординалы вместо жёсткой проверки', () => {
  it('пользователь a1 не сдаёт экзамен a2 (reason level)', () => {
    const p = withWords(ALL_WORDS.map((w) => w.id), 'a1')
    const gate = examGate(p, 'a2')
    expect(gate.ok).toBe(false)
    expect(gate.reason).toBe('level')
  })

  it('пользователь b1 СОХРАНЯЕТ доступ к экзамену a2 (регрессия «a2 !== level»)', () => {
    const p = withWords(ALL_WORDS.map((w) => w.id), 'b1')
    const gate = examGate(p, 'a2')
    expect(gate.ok).toBe(true)
    // экзамен b1 в реестре отсутствует (контент-гейт: волна экзамена ещё не добавлена)
    expect(examGate(p, 'a1')).toEqual({ ok: true, count: expect.any(Number) })
  })

  it('пользователь a2 сдаёт экзамен a1 (ординал не запирает младшие уровни)', () => {
    const p = withWords(a1Words.slice(0, 30).map((w) => w.id), 'a2')
    const gate = examGate(p, 'a1')
    expect(gate.reason).not.toBe('level')
  })
})

describe('Type-safety LevelId', () => {
  it('все значения LEVELS — валидные ключи LEVEL_ORDER', () => {
    for (const lv of LEVELS) {
      expect(typeof LEVEL_ORDER[lv as LevelId]).toBe('number')
    }
  })
})
