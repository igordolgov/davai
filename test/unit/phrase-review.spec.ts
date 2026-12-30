// ============================================================
// test/unit/phrase-review.spec.ts — слой прогрессии и повторения
// ФРАЗ (зеркало vamos review.spec, применимая часть davai):
// SM-2 на уровне PhraseKey и агрегат прогресса шаблона
// (точки уровней 1–3 для плиток Конструктора).
// ============================================================

import { describe, it, expect } from 'vitest'
import {
  EASE_MIN,
  EASE_MAX,
  phraseReviewInit,
  phraseReviewNext,
  duePhraseKeys,
  parsePhraseKey,
  templateProgressOf,
  templateBuildCount,
  TEMPLATE_LEVEL_OK,
} from '../../shared/phrases/review'

const DAY = 86_400_000

describe('SM-2 на уровне PhraseKey', () => {
  it('начальное состояние: к повторению сразу, ease 2.5', () => {
    const st = phraseReviewInit(1_000)
    expect(st).toEqual({ nextReview: 1_000, ease: 2.5, reps: 0, lapses: 0 })
  })

  it('верный ответ: интервал 1 → 6 → ~ease дней, ease растёт к EASE_MAX', () => {
    const now = 1_000_000
    const s1 = phraseReviewNext(phraseReviewInit(now), true, now)
    expect(s1.reps).toBe(1)
    expect(s1.nextReview - now).toBe(DAY)
    const s2 = phraseReviewNext(s1, true, now)
    expect(s2.reps).toBe(2)
    expect(s2.nextReview - now).toBe(6 * DAY)
    const s3 = phraseReviewNext(s2, true, now)
    expect(s3.nextReview - now).toBe(Math.round(6 * Math.pow(s3.ease, 1)) * DAY)
    expect(s3.ease).toBeCloseTo(2.8) // 2.5 + 0.1 × 3 — кэп EASE_MAX
    expect(EASE_MAX).toBe(2.8)
  })

  it('ошибка: reps=0, lapses+1, ease падает с полом EASE_MIN, повтор сразу', () => {
    const now = 2_000_000
    const st = phraseReviewNext({ nextReview: now, ease: 2.5, reps: 3, lapses: 1 }, false, now)
    expect(st.reps).toBe(0)
    expect(st.lapses).toBe(2)
    expect(st.ease).toBeCloseTo(2.3)
    expect(st.nextReview).toBe(now)
    // Пол снизу: серия ошибок не уронит ease ниже EASE_MIN
    let cur = st
    for (let i = 0; i < 10; i++) cur = phraseReviewNext(cur, false, now)
    expect(cur.ease).toBe(EASE_MIN)
  })

  it('duePhraseKeys: срок наступил — по возрастанию nextReview', () => {
    const now = 12_000
    const store = {
      'a|0|aff': { nextReview: 12_000, ease: 2.5, reps: 1, lapses: 0 },
      'b|0|aff': { nextReview: 11_000, ease: 2.5, reps: 1, lapses: 0 },
      'c|0|aff': { nextReview: 20_000, ease: 2.5, reps: 1, lapses: 0 },
    }
    expect(duePhraseKeys(store, now)).toEqual(['b|0|aff', 'a|0|aff'])
    expect(duePhraseKeys(undefined, now)).toEqual([])
  })
})

describe('Разбор ключа фразы (parsePhraseKey)', () => {
  it('первый «|» отделяет шаблон, последний — вариант', () => {
    expect(parsePhraseKey('t-have-pos|0.2.1|aff')).toEqual({ templateId: 't-have-pos', kind: 'aff' })
    expect(parsePhraseKey('t-x|0|qw')).toEqual({ templateId: 't-x', kind: 'qw' })
  })

  it('битые ключи — null (без разделителей, чужой вариант)', () => {
    expect(parsePhraseKey('no-separators')).toBeNull()
    expect(parsePhraseKey('t-x|0|wrong')).toBeNull()
    expect(parsePhraseKey('|0|aff')).toBeNull()
  })
})

describe('Прогресс шаблона (уровни 1–3)', () => {
  it('агрегат по ключам: суммы correct/practiced по вариантам', () => {
    const progress = {
      phrases: {
        't-have-pos|0|aff': { practiced: 5, correct: 4 },
        't-have-pos|1|aff': { practiced: 3, correct: 2 },
        't-have-pos|0|neg': { practiced: 2, correct: 1 },
      },
    }
    const agg = templateProgressOf(progress)
    const tp = agg['t-have-pos']!
    expect(tp.correct.aff).toBe(6)
    expect(tp.practiced.aff).toBe(8)
    expect(tp.correct.neg).toBe(1)
    expect(tp.correct.yesno).toBe(0)
  })

  it('уровень: aff ≥ 3 открывает 2, +neg ≥ 3 открывает 3', () => {
    const mk = (correct: Record<string, number>) => ({
      phrases: Object.fromEntries(
        Object.entries(correct).map(([k, v]) => [`t-x|0|${k}`, { practiced: v, correct: v }]),
      ),
    })
    expect(templateProgressOf(mk({ aff: 2 }))['t-x']!.level).toBe(1)
    expect(templateProgressOf(mk({ aff: TEMPLATE_LEVEL_OK }))['t-x']!.level).toBe(2)
    expect(
      templateProgressOf(mk({ aff: TEMPLATE_LEVEL_OK, neg: TEMPLATE_LEVEL_OK }))['t-x']!.level,
    ).toBe(3)
  })

  it('qw не участвует в уровнях: чистый qw-шаблон остаётся на уровне 1', () => {
    const progress = { phrases: { 't-q|0|qw': { practiced: 9, correct: 9 } } }
    expect(templateProgressOf(progress)['t-q']!.level).toBe(1)
  })

  it('освоение mastery: доля от 3×3 с кэпом 1', () => {
    const mk = (correct: Record<string, number>) => ({
      phrases: Object.fromEntries(
        Object.entries(correct).map(([k, v]) => [`t-x|0|${k}`, { practiced: v, correct: v }]),
      ),
    })
    expect(templateProgressOf(mk({ aff: 3 }))['t-x']!.mastery).toBeCloseTo(3 / 9)
    const full = templateProgressOf(mk({ aff: 3, neg: 3, yesno: 3 }))['t-x']!
    expect(full.mastery).toBe(1)
  })

  it('templateBuildCount — сумма верных по всем вариантам', () => {
    const progress = {
      phrases: {
        't-x|0|aff': { practiced: 4, correct: 3 },
        't-x|0|qw': { practiced: 2, correct: 2 },
      },
    }
    expect(templateBuildCount(templateProgressOf(progress)['t-x']!)).toBe(5)
  })

  it('битые ключи пропускаются без ошибок', () => {
    expect(templateProgressOf({ phrases: { 'мусор': { practiced: 1, correct: 1 } } })).toEqual({})
  })
})
