// ============================================================
// test/unit/thought-search.spec.ts — «Traductor de ideas» v2
// (зеркало vamos): нормализация испанского, детерминированная
// сборка индекса, поиск по токенам (точное слово и стем),
// НЕЧЁТКИЙ поиск (опечатки, Дамерау–Левенштейн), ЯДРО
// ВЫЖИВАНИЯ, дедупликация форм (семья) по полярности запроса.
// Индекс детерминирован (walkFillsBounded) — тесты стабильны.
// ============================================================
import { describe, it, expect } from 'vitest'
import {
  normEs,
  buildThoughtIndex,
  searchThought,
} from '#shared/thought-search'

const index = buildThoughtIndex({ maxLeaves: 60, passes: 2 })

describe('traductor de ideas: нормализация', () => {
  it('нижний регистр, диакритика снимается, пунктуация в мусор', () => {
    expect(normEs('¿Cuánto cuesta?')).toBe('cuanto cuesta')
    expect(normEs('¡Mañana!')).toBe('manana')
  })

  it('подсказки-маркеры «(así no se dice)» срезаются', () => {
    expect(normEs('Mi país es verano (así no se dice)')).toBe('mi pais es verano')
  })
})

describe('traductor de ideas: индекс', () => {
  it('индекс собран и непустой, фразы полные', () => {
    expect(index.phrases.length).toBeGreaterThan(500)
    for (const p of index.phrases.slice(0, 200)) {
      expect(p.ru.trim()).toBeTruthy()
      expect(p.es.trim()).toBeTruthy()
      expect(p.tokens.size).toBeGreaterThan(0)
      expect(p.lesson).toBeGreaterThan(0)
      expect(p.family).toContain('|')
      expect(['aff', 'neg', 'yesno', 'qw']).toContain(p.kind)
    }
  })

  it('повторная сборка — тот же индекс (детерминизм walkFillsBounded)', () => {
    const again = buildThoughtIndex({ maxLeaves: 60, passes: 2 })
    expect(again.phrases.length).toBe(index.phrases.length)
    const q = searchThought(again, 'quiero café')
    expect(q.map((h) => h.ru).join('|'))
      .toBe(searchThought(index, 'quiero café').map((h) => h.ru).join('|'))
  })

  it('ядро выживания: «Quiero agua» в индексе гарантированно', () => {
    expect(index.phrases.some((p) => p.es === 'Quiero agua')).toBe(true)
  })

  it('ядро выживания: «Ella es mi mamá» в индексе гарантированно', () => {
    expect(index.phrases.some((p) => p.es === 'Ella es mi mamá')).toBe(true)
  })
})

describe('traductor de ideas: поиск', () => {
  it('«quiero café» находит «Я хочу кофе»', () => {
    const hits = searchThought(index, 'quiero café')
    expect(hits.length).toBeGreaterThan(0)
    // лучший результат содержит значимое слово запроса
    expect(hits[0]!.es.toLowerCase()).toContain('quiero')
    expect(hits.some((h) => h.ru.includes('хочу'))).toBe(true)
  })

  it('разнообразие: в выдаче нет двух форм одного выражения (семья уникальна)', () => {
    const hits = searchThought(index, 'quiero agua')
    const families = hits.map((h) => h.family)
    expect(new Set(families).size).toBe(families.length)
    const aff = hits.some((h) => /quiero agua/i.test(h.es) && !/^no /i.test(h.es))
    const neg = hits.some((h) => /^no quiero agua/i.test(h.es))
    expect(aff && neg).toBe(false)
  })

  it('лимит по умолчанию 24 (после дедупликации — 24 разных выражения)', () => {
    const hits = searchThought(index, 'quiero')
    expect(hits.length).toBe(24)
    expect(new Set(hits.map((h) => h.family)).size).toBe(24)
  })

  it('полярность: «no quiero agua» → отрицательная форма', () => {
    const hits = searchThought(index, 'no quiero agua')
    expect(hits.length).toBeGreaterThan(0)
    expect(hits[0]!.kind).toBe('neg')
    expect(hits[0]!.ru.toLowerCase()).toContain('не')
    expect(/no quiero agua/i.test(hits[0]!.es)).toBe(true)
  })

  it('полярность: «donde esta el bano» → вопросительная форма', () => {
    const hits = searchThought(index, 'donde esta el bano')
    expect(hits.length).toBeGreaterThan(0)
    expect(hits[0]!.kind).toBe('qw')
    expect(hits.some((h) => h.ru.includes('Где'))).toBe(true)
  })

  it('вопрос цены без диакритики: «cuanto cuesta» → «Сколько стоит»', () => {
    const hits = searchThought(index, 'cuanto cuesta el pan')
    expect(hits.some((h) => h.ru.includes('Сколько стоит'))).toBe(true)
  })

  it('нечёткий поиск: «qiero cafe» находит «Я хочу кофе»', () => {
    const hits = searchThought(index, 'qiero cafe')
    expect(hits.length).toBeGreaterThan(0)
    expect(hits.some((h) => h.ru.includes('хочу') && /quiero caf/i.test(h.es))).toBe(true)
  })

  it('стем-префикс: «escribimos» ↔ «escribí/escribe»', () => {
    const hits = searchThought(index, 'escribimos')
    expect(hits.length).toBeGreaterThan(0)
    expect(hits.some((h) => h.es.toLowerCase().includes('escrib'))).toBe(true)
  })

  it('формы артиклей: «mis amigos» и «mi amigos» ищут одинаково', () => {
    const a = searchThought(index, 'mi perro es grande', 8).map((h) => h.es)
    const b = searchThought(index, 'mis perro es grande', 8).map((h) => h.es)
    expect(b).toEqual(a)
  })

  it('мусорный запрос — пусто; пустой запрос — пусто; лимит уважается', () => {
    expect(searchThought(index, 'zzz qqq xyzzy')).toEqual([])
    expect(searchThought(index, '')).toEqual([])
    const hits = searchThought(index, 'quiero', 5)
    expect(hits.length).toBeLessThanOrEqual(5)
  })
})
