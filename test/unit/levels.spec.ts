// ============================================================
// test/unit/levels.spec.ts — каркас уровней B1/B2 (зеркало vamos
// ab8196d; davai: A1 = уроки 1–14, A2 = 15–84, B1/B2 — план волн
// контента 85–120 и 121–160).
//
// Проверяет ДВЕ семантики уровня, которые нельзя смешивать:
// — «уроки ЭТОГО уровня» (lessonsOfLevel/progressByLessons): a2 → только 15–84;
// — «слова ДО уровня включительно» (wordsOfLevel/knownWordsCount):
//   b1 → A1+A2+B1, верхний уровень → весь словарь.
// Плюс регрессию гейтов на LEVEL_ORDER (не на сравнение строк!):
// пользователь уровня b1 сохраняет доступ к экзамену и материалу a2.
// ============================================================
import { describe, expect, it } from 'vitest'
import {
  A1_LAST_LESSON,
  A2_LAST_LESSON,
  B1_LAST_LESSON,
  B2_LAST_LESSON,
  LEVEL_ORDER,
  LEVELS,
  TOP_LEVEL,
  lessonLevel,
  lessonsOfLevel,
  levelMaxLesson,
  isLevelOrEarlier,
  hasLessons,
  type LevelId,
} from '../../shared/data/lessons'
import { ALL_WORDS, WORD_COUNT } from '../../shared/data/words'
import { knownWordsCount, wordsOfLevel, wordsCountOfLevel, unlockKeys } from '../../shared/stats'
import { examGate } from '../../shared/exam'
import { emptyProgress, KNOWN_THRESHOLD, type Progress } from '../../shared/types'

/** Прогресс с выученными словами (correct >= KNOWN_THRESHOLD) */
function withKnown(ids: string[], level?: LevelId): Progress {
  const p = emptyProgress()
  for (const id of ids) p.words[id] = { correct: KNOWN_THRESHOLD, wrong: 0 }
  if (level) p.settings.level = level
  return p
}

const a1Words = ALL_WORDS.filter((w) => lessonLevel(w.lesson) === 'a1')
const a2Words = ALL_WORDS.filter((w) => lessonLevel(w.lesson) === 'a2')

describe('Уровни B1/B2: типы и константы', () => {
  it('LEVELS — по возрастанию, TOP_LEVEL — последний', () => {
    expect([...LEVELS]).toEqual(['a1', 'a2', 'b1', 'b2'])
    expect(TOP_LEVEL).toBe('b2')
    expect(LEVEL_ORDER.a1).toBeLessThan(LEVEL_ORDER.a2)
    expect(LEVEL_ORDER.a2).toBeLessThan(LEVEL_ORDER.b1)
    expect(LEVEL_ORDER.b1).toBeLessThan(LEVEL_ORDER.b2)
  })

  it('границы уровней: константы согласованы', () => {
    expect(A1_LAST_LESSON).toBe(14)
    expect(A2_LAST_LESSON).toBe(84)
    expect(B1_LAST_LESSON).toBeGreaterThan(A2_LAST_LESSON)
    expect(B2_LAST_LESSON).toBeGreaterThan(B1_LAST_LESSON)
  })

  it('lessonLevel: 1–14 A1, 15–84 A2, 85+ — B1/B2 по плану волн', () => {
    // Фактический контент — A1/A2, поведение не изменилось
    expect(lessonLevel(1)).toBe('a1')
    expect(lessonLevel(14)).toBe('a1')
    expect(lessonLevel(15)).toBe('a2')
    expect(lessonLevel(84)).toBe('a2')
    // План B1/B2: номера будущих уроков уже маршрутизируются правильно
    expect(lessonLevel(85)).toBe('b1')
    expect(lessonLevel(120)).toBe('b1')
    expect(lessonLevel(121)).toBe('b2')
    expect(lessonLevel(500)).toBe('b2')
  })

  it('уровни A1/A2 наполнены, B1/B2 — каркас без контента', () => {
    expect(lessonsOfLevel('a1').length).toBe(14)
    expect(lessonsOfLevel('a2').length).toBe(70)
    expect(lessonsOfLevel('b1').length).toBe(0)
    expect(lessonsOfLevel('b2').length).toBe(0)
    expect(hasLessons('a1')).toBe(true)
    expect(hasLessons('a2')).toBe(true)
    expect(hasLessons('b1')).toBe(false)
    expect(hasLessons('b2')).toBe(false)
  })

  it('levelMaxLesson: пустой уровень даёт границу всего курса (ничего не запирает)', () => {
    expect(levelMaxLesson('a1')).toBe(14)
    expect(levelMaxLesson('a2')).toBe(84)
    // B1/B2: план 120/160, фактического контента 84 → min даёт 84
    expect(levelMaxLesson('b1')).toBe(84)
    expect(levelMaxLesson('b2')).toBe(84)
  })

  it('isLevelOrEarlier: кумулятивная проверка номера', () => {
    expect(isLevelOrEarlier(10, 'a1')).toBe(true)
    expect(isLevelOrEarlier(14, 'a1')).toBe(true)
    expect(isLevelOrEarlier(15, 'a1')).toBe(false)
    expect(isLevelOrEarlier(84, 'a2')).toBe(true)
    expect(isLevelOrEarlier(84, 'b1')).toBe(true)
    expect(isLevelOrEarlier(85, 'a2')).toBe(false)
  })
})

describe('Уровни B1/B2: две семантики счётчиков', () => {
  it('wordsOfLevel: кумулятивно — a1 ⊊ a2; пустой b1 совпадает с a2', () => {
    const a1 = wordsOfLevel('a1')
    const a2 = wordsOfLevel('a2')
    const b1 = wordsOfLevel('b1')
    const b2 = wordsOfLevel('b2')
    expect(a1.size).toBe(a1Words.length)
    expect(a2.size).toBe(WORD_COUNT) // весь словарь курса — A1+A2
    expect(b1.size).toBe(a2.size) // B1 без контента: слова до B1 = весь словарь
    expect(b2.size).toBe(b1.size)
    for (const id of a1) expect(a2.has(id)).toBe(true)
  })

  it('knownWordsCount: a1 не считает A2-слова, a2 — весь словарь', () => {
    const p = withKnown([...a1Words.slice(0, 5).map((w) => w.id), ...a2Words.slice(0, 5).map((w) => w.id)])
    expect(knownWordsCount(p, 'a1')).toBe(5)
    expect(knownWordsCount(p, 'a2')).toBe(10)
    // кумулятивно: b1 для пустого уровня — как a2
    expect(knownWordsCount(p, 'b1')).toBe(10)
    // верхний уровень — весь словарь (known.size)
    expect(knownWordsCount(p, 'b2')).toBe(10)
    // дефолт — TOP_LEVEL
    expect(knownWordsCount(p)).toBe(10)
  })

  it('wordsCountOfLevel: согласован с wordsOfLevel', () => {
    expect(wordsCountOfLevel('a1')).toBe(a1Words.length)
    expect(wordsCountOfLevel('a2')).toBe(WORD_COUNT)
    expect(wordsCountOfLevel('b1')).toBe(WORD_COUNT)
    expect(wordsCountOfLevel('b2')).toBe(WORD_COUNT)
  })

  it('unlockKeys: A1-пользователю A2-шаблоны не считаются ключами', () => {
    // знает всё A1: остаются только requires из A2-шаблонов, которые
    // исключены фильтром уровня — ключей нет
    const p = withKnown(a1Words.map((w) => w.id))
    expect(unlockKeys(p, 4, 'a1')).toEqual([])
    // тот же прогресс с уровнем a2: A2-шаблоны участвуют — ключи есть
    expect(unlockKeys(p, 4, 'a2').length).toBeGreaterThan(0)
  })
})

describe('Уровни B1/B2: гейты на LEVEL_ORDER', () => {
  it('регрессия: пользователь b1 сохраняет доступ к экзамену a2', () => {
    const p = withKnown(ALL_WORDS.filter((w) => w.lesson <= 20).map((w) => w.id), 'b1')
    const gate = examGate(p, 'a2')
    // уровень не запирает (b1 ≥ a2): пул уроков 1–20 достаточен —
    // экзамен доступен (до каркаса жёсткое равенство отсекало бы b1)
    expect(gate.reason).not.toBe('level')
    expect(gate.ok).toBe(true)
  })

  it('регрессия: пользователь a1 не сдаёт экзамен a2 (reason level)', () => {
    const p = withKnown(a1Words.map((w) => w.id), 'a1')
    const gate = examGate(p, 'a2')
    expect(gate.ok).toBe(false)
    expect(gate.reason).toBe('level')
  })

  it('пользователь a2 сдаёт экзамен a1 (ординал не запирает младшие уровни)', () => {
    const p = withKnown(a1Words.slice(0, 30).map((w) => w.id), 'a2')
    const gate = examGate(p, 'a1')
    expect(gate.reason).not.toBe('level')
  })
})
