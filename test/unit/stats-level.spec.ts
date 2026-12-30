// ============================================================
// test/unit/stats-level.spec.ts — счётчики фраз в границах уровня
// (зеркало vamos; жалоба: «выучил все слова, а „puedes decir“
// меньше»): phraseStatsOfLevel считает обе цифры по словам уровня,
// и при пройденном уровне они совпадают.
// ============================================================

import { describe, it, expect } from 'vitest'
import { emptyProgress, KNOWN_THRESHOLD, type Progress } from '../../shared/types'
import { phraseStatsOfLevel, totalPhrases, srsForecast, inProgressWordList } from '../../shared/stats'
import { lessonLevel } from '../../shared/data/lessons'
import { ALL_WORDS } from '../../shared/data/words'

/** Прогресс с выученными словами */
function withWords(ids: string[]): Progress {
  const p = emptyProgress()
  for (const id of ids) {
    p.words[id] = { correct: KNOWN_THRESHOLD, wrong: 0, knownAt: 1 }
  }
  return p
}

describe('Palabras en curso: пул целевой сессии (зеркало vamos)', () => {
  it('inProgressWordList: слово входит с 1-го верного ответа, выходит при пороге', () => {
    // Целевая сессия карточки на главной (/practice?pool=progress):
    // в смешанной практике список не убывал (вход по 1-му верному,
    // выход по 2-му) — целевая сессия доводит слова до порога
    const p = emptyProgress()
    p.words['v-rabotat'] = { correct: 1, wrong: 0 } // в процессе
    p.words['v-zhit'] = { correct: 0, wrong: 2 } // попытки были, верных нет — НЕ в процессе
    p.words['p-ya'] = { correct: KNOWN_THRESHOLD, wrong: 0, knownAt: 1 } // выучено
    const list = inProgressWordList(p)
    expect(list.map((w) => w.id)).toEqual(['v-rabotat'])
    // после верного ответа слово покидает пул — счётчик на главной уменьшается
    p.words['v-rabotat'] = { correct: 2, wrong: 0, knownAt: 2 }
    expect(inProgressWordList(p)).toEqual([])
  })
})

describe('phraseStatsOfLevel: в границах уровня', () => {
  it('весь словарь выучен: b2 совпадает с глобальным тоталом, a2 меньше (волна B1)', () => {
    const full = withWords(ALL_WORDS.map((w) => w.id))
    const b2 = phraseStatsOfLevel(full, 'b2')
    expect(b2.total).toBe(totalPhrases())
    expect(b2.known).toBe(b2.total) // всё выучено — дубль прячет сам себя
    const a1Words = ALL_WORDS.filter((w) => lessonLevel(w.lesson) === 'a1').map((w) => w.id)
    const a1Done = phraseStatsOfLevel(withWords(a1Words), 'a1')
    expect(a1Done.known).toBe(a1Done.total)
    expect(a1Done.total).toBeLessThan(b2.total)
    // a2 кумулятивен до урока 84: волна B1 открыла фразы поверх
    const a2 = phraseStatsOfLevel(withWords(ALL_WORDS.filter((w) => lessonLevel(w.lesson) !== 'b1').map((w) => w.id)), 'a2')
    expect(a2.known).toBe(a2.total)
    expect(a2.total).toBeLessThan(b2.total)
  })

  it('начинающий: «puedes decir» ниже «posibles» уровня', () => {
    const a1Words = ALL_WORDS.filter((w) => lessonLevel(w.lesson) === 'a1')
      .slice(0, 8).map((w) => w.id)
    const beginner = phraseStatsOfLevel(withWords(a1Words), 'a1')
    expect(beginner.known).toBeLessThan(beginner.total)
    expect(beginner.total).toBeGreaterThan(0)
  })

  it('«Уже знал» A2-слов при уровне A1 не раздувает счётчик уровня', () => {
    const a1Words = ALL_WORDS.filter((w) => lessonLevel(w.lesson) === 'a1').map((w) => w.id)
    const a1Done = phraseStatsOfLevel(withWords(a1Words), 'a1')
    const starred = withWords([...a1Words])
    const a2Word = ALL_WORDS.find((w) => lessonLevel(w.lesson) === 'a2')
    if (!a2Word) return
    starred.words[a2Word.id] = { correct: 0, wrong: 0, star: 1000 }
    const scoped = phraseStatsOfLevel(starred, 'a1')
    expect(scoped.total).toBe(a1Done.total)
  })
})

describe('srsForecast: раскладка карточек по дням', () => {
  const DAY = 86_400_000
  const now = 1_700_000_000_000

  it('просрочка — в «hoy», окно 7 дней, остальное — «más tarde»', () => {
    const p = emptyProgress()
    const ids = ['w-due-past', 'w-due-now', 'w-tomorrow', 'w-day3', 'w-day6', 'w-far']
    // карточки бывают только у выученных слов — помечаем их выученными
    for (const id of ids) p.words[id] = { correct: KNOWN_THRESHOLD, wrong: 0, knownAt: 1 }
    p.srs = {
      'w-due-past': { box: 1, due: now - 3 * DAY },
      'w-due-now': { box: 1, due: now - 1 },
      'w-tomorrow': { box: 2, due: now + DAY },
      'w-day3': { box: 3, due: now + 3 * DAY + 3600_000 },
      'w-day6': { box: 4, due: now + 6 * DAY },
      'w-far': { box: 5, due: now + 20 * DAY },
    }
    const f = srsForecast(p, now, 7)
    expect(f.days).toEqual([2, 1, 0, 1, 0, 0, 1])
    expect(f.later).toBe(1)
    // без карточек — нули; карточка невыученного слова не считается
    expect(srsForecast(emptyProgress(), now).days).toEqual([0, 0, 0, 0, 0, 0, 0])
    const unknown = emptyProgress()
    unknown.srs = { 'x-unknown-id': { box: 1, due: now } }
    expect(srsForecast(unknown, now).days[0]).toBe(0)
  })
})
