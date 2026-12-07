// ============================================================
// test/unit/review.spec.ts — «Повторение»: интервальное
// повторение (флешки-SRS), слабые слова и практика по пулу.
// ============================================================

import { describe, expect, it } from 'vitest'
import { emptyProgress, type Progress, type SrsCard } from '../../shared/types'
import { mergeProgress } from '../../app/composables/useProgress'
import { srsQueue } from '../../shared/srs-queue'
import {
  srsIntervalDays,
  srsNext,
  srsReviewWord,
  srsDueCount,
  SRS_MAX_BOX,
  SRS_SESSION_LIMIT,
} from '../../shared/srs'
import { weakWords } from '../../shared/stats'
import { makeExercise } from '../../shared/practice'
import { getWord, wordsByLesson } from '../../shared/data/words'

const DAY = 86_400_000
const NOW = 1_700_000_000_000

/** Прогресс с выученными словами (порог «выучено» набран) */
function withKnown(ids: string[]): Progress {
  const p = emptyProgress()
  for (const id of ids) p.words[id] = { correct: 2, wrong: 0 }
  return p
}

describe('SRS — расписание Лейтнера', () => {
  it('верные ответы поднимают карточку: 1 → 2 → 4 → 8 → 16 дней', () => {
    let card: SrsCard = { box: 0, due: NOW }
    const days = [1, 2, 4, 8, 16]
    for (let i = 0; i < 5; i++) {
      card = srsNext(card, true, NOW)
      expect(card.box).toBe(i + 1)
      expect(card.due - NOW).toBe(days[i]! * DAY)
    }
    expect(srsIntervalDays(card.box)).toBe(16)
  })

  it('на максимальном уровне карточка остаётся и возвращается через 32 дня', () => {
    const card = srsNext({ box: SRS_MAX_BOX, due: NOW }, true, NOW)
    expect(card.box).toBe(SRS_MAX_BOX)
    expect(card.due - NOW).toBe(32 * DAY)
  })

  it('ошибка сбрасывает карточку на уровень 0 — повтор сегодня', () => {
    const card = srsNext({ box: 4, due: NOW + 8 * DAY }, false, NOW)
    expect(card).toEqual({ box: 0, due: NOW })
  })

  it('srsReviewWord: новая карточка слова после «Знаю» — уровень 1, после «Не помню» — 0', () => {
    const ok = srsReviewWord({}, 'v-zhit', true, NOW)
    expect(ok['v-zhit']).toEqual({ box: 1, due: NOW + DAY })
    const fail = srsReviewWord({}, 'v-zhit', false, NOW)
    expect(fail['v-zhit']).toEqual({ box: 0, due: NOW })
    // существующая карточка поднимается с текущего уровня
    const up = srsReviewWord({ 'v-zhit': { box: 2, due: NOW } }, 'v-zhit', true, NOW)
    expect(up['v-zhit']!.box).toBe(3)
    expect(up['v-zhit']!.due - NOW).toBe(4 * DAY)
  })
})

describe('SRS — очередь сессии', () => {
  it('новые карточки — выученные слова без карточки, по порядку уроков', () => {
    // уроки: platit 14, khotet 11, zhit 8 → сортировка по возрастанию урока
    const p = withKnown(['v-platit', 'v-khotet', 'v-zhit'])
    const queue = srsQueue(p, NOW)
    expect(queue.map((w) => w.id)).toEqual(['v-zhit', 'v-khotet', 'v-platit'])
    expect(srsDueCount(p, NOW)).toBe(3)
  })

  it('просроченные карточки идут раньше новых, по сроку; не просроченные — не попадают', () => {
    const p = withKnown(['v-zhit', 'v-rabotat', 'v-platit'])
    p.srs = {
      'v-zhit': { box: 1, due: NOW - 2 * DAY },
      'v-rabotat': { box: 2, due: NOW - DAY },
      'v-platit': { box: 3, due: NOW + 2 * DAY }, // ещё не пора
    }
    const queue = srsQueue(p, NOW)
    expect(queue.map((w) => w.id)).toEqual(['v-zhit', 'v-rabotat'])
    expect(srsDueCount(p, NOW)).toBe(2)
  })

  it('невыученные слова в очередь не попадают', () => {
    const p = emptyProgress()
    p.words['v-zhit'] = { correct: 1, wrong: 0 } // в процессе — не выучено
    expect(srsQueue(p, NOW)).toEqual([])
    expect(srsDueCount(p, NOW)).toBe(0)
  })

  it('лимит сессии обрезает очередь (удалённые из словаря слова не роняют её)', () => {
    const ids = [...wordsByLesson(1), ...wordsByLesson(2), ...wordsByLesson(3)].map((w) => w.id)
    const p = withKnown(ids)
    p.words['ghost-word'] = { correct: 2, wrong: 0 } // удалённое слово
    const queue = srsQueue(p, NOW)
    expect(queue.length).toBe(SRS_SESSION_LIMIT)
    expect(queue.every((w) => ids.includes(w.id))).toBe(true)
  })
})

describe('Слабые слова', () => {
  it('только слова с ошибками: больше ошибок выше, при равных — меньше верных выше', () => {
    const p = emptyProgress()
    p.words['v-zhit'] = { correct: 1, wrong: 3 }
    p.words['v-rabotat'] = { correct: 0, wrong: 3 }
    p.words['n-dom'] = { correct: 5, wrong: 1 }
    p.words['v-khotet'] = { correct: 4, wrong: 0 } // без ошибок — не слабое
    p.words['ghost-word'] = { correct: 0, wrong: 9 } // удалённое из словаря — пропускается
    const weak = weakWords(p)
    expect(weak.map((w) => w.word.id)).toEqual(['v-rabotat', 'v-zhit', 'n-dom'])
    expect(weak[0]).toMatchObject({ correct: 0, wrong: 3 })
    expect(weakWords(p, 2)).toHaveLength(2)
  })

  it('у пользователя без ошибок список пуст', () => {
    const p = withKnown(['v-zhit'])
    expect(weakWords(p)).toEqual([])
  })
})

describe('Практика по пулу (слабые слова)', () => {
  it('makeExercise с opts.pool спрашивает только слова пула', () => {
    const p = emptyProgress()
    p.words['v-zhit'] = { correct: 5, wrong: 3 }
    p.words['n-dom'] = { correct: 1, wrong: 4 }
    for (let i = 0; i < 40; i++) {
      const ex = makeExercise('choice', p, Math.random, {
        pool: [getWord('v-zhit'), getWord('n-dom')],
      })
      expect(ex).not.toBeNull()
      expect(['v-zhit', 'n-dom']).toContain(ex!.wordIds[0])
    }
  })

  it('пустой пул — откат на общую практику (без падений)', () => {
    const p = emptyProgress()
    p.words['v-zhit'] = { correct: 2, wrong: 1 }
    const ex = makeExercise('choice', p, Math.random, { pool: [] })
    expect(ex).not.toBeNull()
    expect(ex!.wordIds[0]).toBe('v-zhit')
  })
})

describe('mergeProgress — карточки «Повторения» при синке', () => {
  it('уровень карточки — максимум; при равных уровнях — более ранний срок', () => {
    const local = withKnown(['v-zhit'])
    local.srs = { 'v-zhit': { box: 3, due: NOW + 8 * DAY } }
    const remote = withKnown(['v-zhit'])
    remote.srs = { 'v-zhit': { box: 1, due: NOW + DAY } }
    const m = mergeProgress(local, remote)
    expect(m.srs?.['v-zhit']).toEqual({ box: 3, due: NOW + 8 * DAY })

    const local2 = withKnown(['v-rabotat'])
    local2.srs = { 'v-rabotat': { box: 2, due: NOW + 500 } }
    const remote2 = withKnown(['v-rabotat'])
    remote2.srs = { 'v-rabotat': { box: 2, due: NOW + 300 } }
    expect(mergeProgress(local2, remote2).srs?.['v-rabotat']!.due).toBe(NOW + 300)
  })

  it('карточки с разных устройств объединяются', () => {
    const local = withKnown(['v-zhit'])
    local.srs = { 'v-zhit': { box: 1, due: NOW } }
    const remote = withKnown(['v-rabotat'])
    remote.srs = { 'v-rabotat': { box: 4, due: NOW } }
    const m = mergeProgress(local, remote)
    expect(m.srs?.['v-zhit']).toEqual({ box: 1, due: NOW })
    expect(m.srs?.['v-rabotat']).toEqual({ box: 4, due: NOW })
  })

  it('без карточек ключ srs не появляется (идемпотентность слияния)', () => {
    const local = withKnown(['v-zhit'])
    const remote = withKnown(['v-zhit'])
    const m = mergeProgress(local, remote)
    expect(m.srs).toBeUndefined()
    expect(m).toEqual(mergeProgress(m, remote))
  })
})
