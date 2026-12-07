// ============================================================
// test/unit/spoken.spec.ts — «сказано вслух»: счётчик произнесений
// (микрофон «Construir frases» и кнопка «Di la frase» на «Mis frases»),
// слияние при синке, речевые достижения, живые примеры у проекций
// и личная коллекция с индексом переводов. (Зеркало vamos.)
// ============================================================

import { describe, expect, it } from 'vitest'
import { mergeProgress } from '../../app/composables/useProgress'
import { emptyProgress, type Progress } from '../../shared/types'
import {
  bumpSpokenPhrase,
  spokenTotal,
  likePhrase,
  normalizePhraseKey,
  knownSet,
} from '../../shared/progress-core'
import { makeExercise } from '../../shared/practice'
import {
  knownPhraseIndex,
  myPhrases,
  opportunityExamplesBulk,
  unlockExamples,
  unlockKeys,
} from '../../shared/stats'
import { ACHIEVEMENTS, evaluateAchievements } from '../../shared/achievements'
import { ALL_WORDS } from '../../shared/data/words'

/** Богатый набор: слова уроков ≤13 — шаблоны собираются */
function richProgress(N = 13): Progress {
  const p = emptyProgress()
  for (const w of ALL_WORDS.filter((w) => w.lesson <= N)) {
    p.words[w.id] = { correct: 2, wrong: 0 }
  }
  return p
}

describe('Сказано вслух: счётчик и слияние', () => {
  it('bumpSpokenPhrase считает произнесения по ключу, spokenTotal суммирует', () => {
    const p = emptyProgress()
    expect(spokenTotal(p)).toBe(0)
    bumpSpokenPhrase(p, 'я работаю')
    bumpSpokenPhrase(p, 'я работаю')
    bumpSpokenPhrase(p, 'где банк')
    expect(p.spokenPhrases?.['я работаю']).toBe(2)
    expect(p.spokenPhrases?.['где банк']).toBe(1)
    expect(spokenTotal(p)).toBe(3)
  })

  it('mergeProgress: счётчики произнесений — максимум (без двойного счёта)', () => {
    const local = emptyProgress()
    local.spokenPhrases = { 'я работаю': 3, 'привет': 1 }
    const remote = emptyProgress()
    remote.spokenPhrases = { 'я работаю': 5 }
    const m = mergeProgress(local, remote)
    // сервер «видел» больше — берём его счётчик, локальный не теряется
    expect(m.spokenPhrases?.['я работаю']).toBe(5)
    expect(m.spokenPhrases?.['привет']).toBe(1)
    // у клиентов без счётчиков поле просто не появляется
    const m2 = mergeProgress(emptyProgress(), emptyProgress())
    expect(m2.spokenPhrases).toBeUndefined()
  })

  it('достижения: spoken-1 после первого произнесения, spoken-25/100 по мере роста', () => {
    const p = emptyProgress()
    // до произнесений речевых бейджей нет
    expect(evaluateAchievements(p, 1).some((a) => a.id.startsWith('spoken-'))).toBe(false)
    bumpSpokenPhrase(p, 'я работаю')
    const got = evaluateAchievements(p, 2)
    expect(got.map((a) => a.id)).toContain('spoken-1')
    expect(got.map((a) => a.id)).not.toContain('spoken-25')
    // 24 разных фразы сверх первой = 25 произнесений
    for (let i = 0; i < 24; i++) bumpSpokenPhrase(p, `frase numero ${i}`)
    const got25 = evaluateAchievements(p, 3)
    expect(got25.map((a) => a.id)).toContain('spoken-25')
    expect(got25.map((a) => a.id)).not.toContain('spoken-100')
    expect(spokenTotal(p)).toBe(25)
  })

  it('старый бейдж «Cien frases dichas» переименован: он про практику, а не про речь', () => {
    // честные названия: «dichas en voz alta» — только про микрофон
    // (spoken-*), сборка плитками — «practicadas» (phrases-practiced-*)
    expect(ACHIEVEMENTS.some((a) => a.id === 'phrases-practiced-100')).toBe(true)
    expect(ACHIEVEMENTS.some((a) => a.id === 'phrases-said-100')).toBe(false)
    expect(ACHIEVEMENTS.filter((a) => a.id.startsWith('spoken-')).length).toBe(3)
  })
})

describe('Mis frases: коллекция и индекс переводов', () => {
  it('лайкнутая фраза находится в индексе: ru/es/урок, счётчик произнесений', () => {
    const p = richProgress()
    let ex = makeExercise('build', p, () => 0.42)
    for (let i = 0; i < 20 && !ex; i++) ex = makeExercise('build', p, Math.random)
    expect(ex).toBeTruthy()
    expect(ex!.kind).toBe('build')
    const key = likePhrase(p, ex!, 1000)
    expect(key).toBeTruthy()
    const index = knownPhraseIndex(p)
    const hit = index.get(key!)
    // фраза, собранная из известных слов, обязана найтись перечислением
    expect(hit).toBeTruthy()
    expect(normalizePhraseKey(hit!.ru)).toBe(key)
    expect(hit!.es.length).toBeGreaterThan(0)
    expect(hit!.lesson).toBeGreaterThan(0)
    // коллекция: свежие сверху, счётчик произнесений из прогресса
    const mine = myPhrases(p)
    expect(mine[0]!.key).toBe(key)
    expect(mine[0]!.ru).toBe(hit!.ru)
    expect(mine[0]!.es).toBe(hit!.es)
    expect(mine[0]!.spoken).toBe(0)
    bumpSpokenPhrase(p, key!)
    expect(myPhrases(p)[0]!.spoken).toBe(1)
  })

  it('ключ без перевода (legacy/чужой ключ): каптизованный ru, перевод пуст', () => {
    const p = richProgress()
    p.likedPhrases = { 'моя фраза неизвестна': 500 }
    const mine = myPhrases(p)
    expect(mine[0]!.key).toBe('моя фраза неизвестна')
    expect(mine[0]!.ru).toBe('Моя фраза неизвестна')
    expect(mine[0]!.es).toBeNull()
    expect(mine[0]!.lesson).toBeNull()
  })

  it('пустая коллекция — пустой список', () => {
    expect(myPhrases(richProgress())).toEqual([])
  })
})

describe('Живые примеры у проекций', () => {
  it('opportunityExamplesBulk: примеры содержат слово-кандидат, без повторов, ≤3', () => {
    const p = richProgress(13)
    // кандидаты — слова уроков 14–16 (не выучены)
    const candidates = ALL_WORDS.filter((w) => w.lesson > 13 && w.lesson <= 16).map((w) => w.id)
    expect(candidates.length).toBeGreaterThan(0)
    const bulk = opportunityExamplesBulk(knownSet(p), candidates)
    // хотя бы у одного кандидата нашлись примеры на фронте шаблонов
    const withExamples = candidates.filter((id) => (bulk.get(id) ?? []).length > 0)
    expect(withExamples.length).toBeGreaterThan(0)
    for (const id of withExamples) {
      const list = bulk.get(id)!
      expect(list.length).toBeLessThanOrEqual(3)
      const texts = new Set<string>()
      for (const ex of list) {
        // фраза обязана содержать слово, за которое получила кредит
        expect(ex.words.some((w) => w.id === id)).toBe(true)
        expect(ex.ru.length).toBeGreaterThan(0)
        expect(ex.es.length).toBeGreaterThan(0)
        texts.add(normalizePhraseKey(ex.ru))
      }
      // дедупликация сработала
      expect(texts.size).toBe(list.length)
    }
  })

  it('известное слово не получает примеров (новых фраз оно не открывает)', () => {
    const p = richProgress(13)
    const knownId = ALL_WORDS.find((w) => w.lesson <= 13)!.id
    const bulk = opportunityExamplesBulk(knownSet(p), [knownId])
    expect(bulk.get(knownId)).toEqual([])
  })

  it('unlockExamples: примеры из открывающихся ключом шаблонов', () => {
    const p = richProgress(13)
    const keys = unlockKeys(p, 4)
    expect(keys.length).toBeGreaterThan(0)
    const ex = unlockExamples(knownSet(p), keys[0]!.words.map((w) => w.id))
    expect(ex.length).toBeGreaterThan(0)
    for (const e of ex) {
      expect(e.ru).toBeTruthy()
      expect(e.es).toBeTruthy()
    }
  })
})
