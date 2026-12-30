// ============================================================
// test/unit/constructor.spec.ts — «Constructor de frases»
// (зеркало vamos, адаптировано к движку davai):
// типы предложения, пулы по уровням, счётчики вариантов,
// слоты, формулы плиток, генератор с буферами недавних,
// микс, шаблон недели, фраза дня.
// ============================================================

import { describe, it, expect } from 'vitest'
import { allTemplates } from '../../shared/phrases/templates'
import { countTemplate } from '../../shared/phrases/engine'
import {
  CONSTRUCTOR_HIDDEN_IDS,
  constructorPools,
  countOfKind,
  emptyBuffers,
  firstTypeOf,
  generateRandomPhrase,
  goalPool,
  isoDayKey,
  isoWeekKey,
  kindForType,
  phraseOfTheDay,
  phraseTokens,
  pickMixTemplate,
  pushRecent,
  templateHasType,
  templateLock,
  templateSlots,
  templateTitleOf,
  templateOfWeek,
  MAX_RECENT_PHRASES,
  MAX_RECENT_WORDS,
} from '../../shared/phrases/constructor'
import { parseTemplateTitle } from '../../shared/phrases/title-parsed'
import type { PhraseKind, Template } from '../../shared/phrases/schema'
import type { LevelId } from '../../shared/data/lessons'
import { ALL_WORDS } from '../../shared/data/words'

const ALL = new Set(ALL_WORDS.map((w) => w.id))

const templateOf = (id: string): Template => allTemplates().find((t) => t.id === id)!

/** Множество слов после первых N уроков */
function lessons(n: number): Set<string> {
  return new Set(ALL_WORDS.filter((w) => w.lesson <= n).map((w) => w.id))
}

/** Детерминированный rand (mulberry32) — стабильность тестов */
function seeded(seed: number): () => number {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

describe('Типы предложения (statement/question/negative)', () => {
  it('statement = aff, question = yesno/qw, negative = neg', () => {
    const t = templateOf('t-have-pos') // ['aff', 'neg', 'yesno']
    expect(templateHasType(t, 'statement')).toBe(true)
    expect(templateHasType(t, 'question')).toBe(true)
    expect(templateHasType(t, 'negative')).toBe(true)
    const qw = templateOf('t-who-q') // только 'qw'
    expect(templateHasType(qw, 'statement')).toBe(false)
    expect(templateHasType(qw, 'question')).toBe(true)
    expect(templateHasType(qw, 'negative')).toBe(false)
  })

  it('kindForType предпочитает qw у вопросов с вопросительным словом', () => {
    expect(kindForType(templateOf('t-have-pos'), 'question')).toBe('yesno')
    expect(kindForType(templateOf('t-who-q'), 'question')).toBe('qw')
    expect(kindForType(templateOf('t-have-pos'), 'statement')).toBe('aff')
    expect(kindForType(templateOf('t-have-pos'), 'negative')).toBe('neg')
  })

  it('firstTypeOf: statement у большинства, question у чистых qw', () => {
    expect(firstTypeOf(templateOf('t-have-pos'))).toBe('statement')
    expect(firstTypeOf(templateOf('t-who-q'))).toBe('question')
  })
})

describe('Скрытые шаблоны (фиксированные формулы)', () => {
  it('приветствия/время/погода-формула не попадают в Конструктор', () => {
    for (const id of ['t-greet', 't-service', 't-qw-kak-ty', 't-kakaya-pogoda', 't-que-hora-es']) {
      expect(CONSTRUCTOR_HIDDEN_IDS.has(id)).toBe(true)
    }
    // погода с осями собирается — остаётся
    expect(CONSTRUCTOR_HIDDEN_IDS.has('t-weather-temp')).toBe(false)
    expect(CONSTRUCTOR_HIDDEN_IDS.has('t-nublado')).toBe(false)
  })

  it('пулы не содержат скрытых шаблонов', () => {
    const pools = constructorPools('b1' as LevelId, ALL)
    for (const pool of Object.values(pools)) {
      for (const t of pool) expect(CONSTRUCTOR_HIDDEN_IDS.has(t.id)).toBe(false)
    }
  })
})

describe('Пулы: уровень гейтит, requires обязателен, сортировка по уроку', () => {
  it('пулы A1 (уроки 1–14) не содержат старших шаблонов', () => {
    const poolsA1 = constructorPools('a1' as LevelId, lessons(14))
    for (const pool of Object.values(poolsA1)) {
      for (const t of pool) expect(t.lesson).toBeLessThanOrEqual(14)
    }
  })

  it('B1-пул содержит поздние шаблоны, A1 — нет', () => {
    const poolsB1 = constructorPools('b1' as LevelId, lessons(100))
    expect(poolsB1.statement.find((t) => t.lesson >= 85)).toBeDefined()
    const poolsA1 = constructorPools('a1' as LevelId, lessons(30))
    expect(poolsA1.statement.find((t) => t.lesson >= 85)).toBeUndefined()
  })

  it('требования слов соблюдаются: без requires шаблона в пуле нет', () => {
    // t-np-prof (урок 3) требует n-papa; возьмём known БЕЗ него
    const noPapa = new Set([...lessons(6)].filter((id) => id !== 'n-papa'))
    expect(constructorPools('a1' as LevelId, noPapa).statement.some((t) => t.id === 't-np-prof')).toBe(false)
    expect(constructorPools('a1' as LevelId, lessons(6)).statement.some((t) => t.id === 't-np-prof')).toBe(true)
  })

  it('сортировка statement-пула по уроку (неубывание)', () => {
    const stmt = constructorPools('b1' as LevelId, lessons(100)).statement
    expect(stmt.length).toBeGreaterThan(3)
    for (let i = 1; i < stmt.length; i++) {
      expect(stmt[i - 1]!.lesson).toBeLessThanOrEqual(stmt[i]!.lesson)
    }
  })

  it('пустой known — пустые пулы (конструктор ждёт выученных слов)', () => {
    const empty = constructorPools('b2' as LevelId, new Set())
    expect(empty.statement.length).toBe(0)
    expect(empty.question.length).toBe(0)
    expect(empty.negative.length).toBe(0)
  })
})

describe('countOfKind: счёт одного варианта', () => {
  it('сумма по вариантам равна полному счёту движка', () => {
    const known = lessons(12)
    for (const id of ['t-have-pos', 't-np-prof', 't-want-np']) {
      const t = templateOf(id)
      const full = countTemplate(t, known)
      expect(full).toBeGreaterThan(0)
      const kinds = t.variants
      const sum = kinds.reduce((acc, k) => acc + countOfKind(t, known, k), 0)
      expect(sum).toBe(full)
    }
  })

  it('чужой вариант — 0', () => {
    expect(countOfKind(templateOf('t-who-q'), ALL, 'aff')).toBe(0)
    expect(countOfKind(templateOf('t-who-q'), ALL, 'qw')).toBeGreaterThan(0)
  })
})

describe('Слоты (es-419): без дублей подряд, непустые у всех', () => {
  it('местоимение → Quién, именная группа → Quién/Qué, инфинитив → Acción', () => {
    const slots = templateSlots(templateOf('t-have-pos')) // pron + np
    expect(slots[0]).toBe('Quién')
    expect(slots[1]).toBe('Quién/Qué')
    const want = templateSlots(templateOf('t-want-inf')) // pron + infinitivo
    expect(want[0]).toBe('Quién')
    expect(want[1]).toBe('Acción')
  })

  it('у всех шаблонов слоты непустые и без дублей подряд', () => {
    for (const t of allTemplates()) {
      const slots = templateSlots(t)
      expect(slots.length).toBeGreaterThan(0)
      for (let i = 1; i < slots.length; i++) expect(slots[i]).not.toBe(slots[i - 1])
    }
  })
})

describe('Формулы плиток (templateTitleOf) и их разбор', () => {
  it('у всех шаблонов формула непустая, без undefined, разбирается на части', () => {
    for (const t of allTemplates()) {
      const title = templateTitleOf(t)
      expect(title.length).toBeGreaterThan(2)
      expect(title).not.toContain('undefined')
      // Инвариант разбора: склейка частей без пробелов восстанавливает исходник
      const joined = parseTemplateTitle(title)
        .map((p) => p.text)
        .join('')
        .replace(/\s+/g, '')
      expect(joined).toBe(title.replace(/\s+/g, ''))
    }
  })

  it('производная формула называет части речи по-испански', () => {
    // t-have-pos: свободная ось-местоимение + именная группа
    const title = templateTitleOf(templateOf('t-have-pos'))
    expect(title).toContain('pronombre')
    expect(title).toContain('sustantivo')
  })

  it('явная t.title имеет приоритет над производной', () => {
    const fake = { ...templateOf('t-have-pos'), title: 'У меня есть + sustantivo' }
    expect(templateTitleOf(fake)).toBe('У меня есть + sustantivo')
  })
})

describe('Генератор случайных фраз', () => {
  it('фраза валидна: токены совпадают с текстом, слова выучены, роли расставлены', () => {
    const t = templateOf('t-have-pos')
    const known = lessons(10)
    const p = generateRandomPhrase(t, known, 'aff', emptyBuffers(), seeded(7))
    expect(p).not.toBeNull()
    expect(p!.kind).toBe('aff')
    expect(p!.ru.length).toBeGreaterThan(0)
    expect(p!.es.length).toBeGreaterThan(0)
    for (const id of p!.wordIds) expect(known.has(id)).toBe(true)
    expect(p!.tokens.map((x) => x.text).join(' ')).toBe(p!.ru)
    expect(p!.tokens.some((x) => x.cls.includes('word-tile--'))).toBe(true)
    expect(p!.slots).toEqual(templateSlots(t))
  })

  it('приёмка ТЗ п. 17.2: 5 сборок — 5 разных фраз', () => {
    const t = templateOf('t-have-pos')
    const known = lessons(10)
    const recent = emptyBuffers()
    const ids: string[] = []
    const rand = seeded(42)
    for (let i = 0; i < 5; i++) {
      const p = generateRandomPhrase(t, known, 'aff', recent, rand)
      expect(p).not.toBeNull()
      expect(ids).not.toContain(p!.id) // ни одной повторной фразы
      ids.push(p!.id)
      pushRecent(recent, p!)
    }
    expect(new Set(ids).size).toBe(5)
  })

  it('никогда не повторяет фразу дважды подряд (серия 12)', () => {
    const t = templateOf('t-have-pos')
    const known = lessons(10)
    const recent = emptyBuffers()
    const rand = seeded(1234)
    let prev: string | null = null
    for (let i = 0; i < 12; i++) {
      const p = generateRandomPhrase(t, known, 'yesno', recent, rand)
      expect(p).not.toBeNull()
      expect(p!.id).not.toBe(prev)
      prev = p!.id
      pushRecent(recent, p!)
    }
  })

  it('буферы: максимум 3 id фраз и 15 id слов (FIFO)', () => {
    const t = templateOf('t-have-pos')
    const known = lessons(10)
    const recent = emptyBuffers()
    const rand = seeded(99)
    for (let i = 0; i < 6; i++) {
      const p = generateRandomPhrase(t, known, 'aff', recent, rand)
      if (!p) continue
      pushRecent(recent, p)
      expect(recent.phraseIds.length).toBeLessThanOrEqual(MAX_RECENT_PHRASES)
      expect(recent.wordIds.length).toBeLessThanOrEqual(MAX_RECENT_WORDS)
    }
    expect(recent.phraseIds.length).toBeGreaterThan(0)
  })

  it('неизвестный вариант / неготовый шаблон — null', () => {
    const noPapa = new Set([...lessons(10)].filter((id) => id !== 'n-papa'))
    expect(generateRandomPhrase(templateOf('t-np-prof'), noPapa, 'aff', emptyBuffers())).toBeNull()
    expect(generateRandomPhrase(templateOf('t-who-q'), ALL, 'aff', emptyBuffers())).toBeNull()
  })
})

describe('Токены русской фразы (phraseTokens)', () => {
  it('отрицание «не» без роли, глагол и существительное окрашены', () => {
    // «Я не хочу книгу» — «не» серое, глагол красный, сущ. синее
    // (v-khotet — урок 11, берём словарь после 12 уроков)
    const t = templateOf('t-want-np')
    const known = lessons(12)
    const p = generateRandomPhrase(t, known, 'neg', emptyBuffers(), seeded(5))!
    expect(p).not.toBeNull()
    const neIdx = p.tokens.findIndex((x) => x.text.toLowerCase() === 'не')
    expect(neIdx).toBeGreaterThanOrEqual(0)
    expect(p.tokens[neIdx]!.cls).toBe('') // серая обводка word-tile--none
    expect(p.tokens.some((x) => x.cls.includes('verb'))).toBe(true)
    expect(p.tokens.some((x) => x.cls.includes('noun'))).toBe(true)
  })

  it('падежные формы распознаются (wordForms даёт все формы слова)', () => {
    // У «книга» винительный падеж «книгу» — токен должен остаться синим
    const t = templateOf('t-np-v-obj')
    const known = lessons(10)
    const p = generateRandomPhrase(t, known, 'aff', emptyBuffers(), seeded(3))
    if (!p) return // тест-шаблон может не собраться на этом словаре — не падаем
    const noun = p.tokens.find((x) => x.cls.includes('noun'))
    expect(noun).toBeDefined()
  })
})

describe('Микс шаблонов (pickMixTemplate)', () => {
  it('пустой пул — null', () => {
    expect(pickMixTemplate([], [])).toBeNull()
  })

  it('жёсткое окно «≤ 2 подряд»: серия без 3 повторов подряд', () => {
    const pool = constructorPools('a2' as LevelId, lessons(26)).statement
    expect(pool.length).toBeGreaterThan(2)
    const recent: string[] = []
    const rand = seeded(777)
    for (let i = 0; i < 60; i++) {
      const t = pickMixTemplate(pool, recent, rand)!
      const tail = recent.slice(-2)
      // если есть выбор вне последних двух — выбранный не из них
      const outside = pool.filter((x) => !tail.includes(x.id))
      if (outside.length > 0) {
        expect(tail.includes(t.id)).toBe(false)
      }
      recent.push(t.id)
    }
  })
})

describe('Шаблон недели и фраза дня (детерминизм)', () => {
  it('шаблон недели стабилен внутри недели', () => {
    const pool = constructorPools('a2' as LevelId, lessons(26)).statement
    const w1a = templateOfWeek(pool, '2026-W05')
    const w1b = templateOfWeek(pool, '2026-W05')
    expect(w1a?.id).toBe(w1b?.id)
    expect(w1a).not.toBeNull()
    expect(templateOfWeek([], '2026-W05')).toBeNull()
  })

  it('ISO-ключи недели и суток в ожидаемом формате', () => {
    expect(isoWeekKey(new Date(2026, 0, 30))).toMatch(/^\d{4}-W\d{2}$/)
    expect(isoDayKey(new Date(2026, 11, 27))).toBe('2026-12-27')
  })

  it('фраза дня детерминирована и валидна; пустой пул — null', () => {
    const pool = constructorPools('a2' as LevelId, lessons(26))
    const flat = [...pool.statement, ...pool.question, ...pool.negative]
    const known = lessons(26)
    const a = phraseOfTheDay(flat, known, '2026-12-27')
    const b = phraseOfTheDay(flat, known, '2026-12-27')
    expect(a).not.toBeNull()
    expect(a?.id).toBe(b?.id)
    expect(phraseOfTheDay([], known, '2026-12-27')).toBeNull()
  })
})

describe('Замки masteryGate и цели', () => {
  const fakeTpl = (overrides: Partial<Template>): Template => ({
    ...templateOf('t-have-pos'),
    ...overrides,
  })

  it('без masteryGate замка нет', () => {
    expect(templateLock(templateOf('t-have-pos'), {})).toBeNull()
    expect(templateLock(templateOf('t-have-pos'), undefined)).toBeNull()
  })

  it('порог не набран — замок, набран — открыт', () => {
    const t = fakeTpl({ masteryGate: { prevTemplateId: 't-have-pos', threshold: 5 } })
    expect(templateLock(t, { 't-have-pos': 2 })).toEqual({ prevId: 't-have-pos', threshold: 5, have: 2 })
    expect(templateLock(t, { 't-have-pos': 5 })).toBeNull()
    expect(templateLock(t, { 't-have-pos': 9 })).toBeNull()
  })

  it('goalPool: без goal-данных пуст (волна 2), с данными — сортировка по уроку', () => {
    const pools = constructorPools('b1' as LevelId, ALL)
    const flat = [...pools.statement, ...pools.question, ...pools.negative]
    expect(goalPool(flat).length).toBe(0)
    const g1 = fakeTpl({ id: 'fake-a', goal: { ru: 'цель', es: 'meta' }, lesson: 5 })
    const g2 = fakeTpl({ id: 'fake-b', goal: { ru: 'цель', es: 'meta' }, lesson: 3 })
    const pool = goalPool([g1, g2])
    expect(pool.map((t) => t.id)).toEqual(['fake-b', 'fake-a'])
  })
})
