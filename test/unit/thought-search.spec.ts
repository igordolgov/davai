// ============================================================
// test/unit/thought-search.spec.ts — «Traductor de ideas» v1
// (волна 3, зеркало vamos): нормализация испанского,
// детерминированная сборка индекса, поиск по токенам
// (точное слово и стем-префикс). Индекс детерминирован
// (walkFillsBounded) — тесты стабильны.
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
    }
  })

  it('повторная сборка — тот же индекс (детерминизм walkFillsBounded)', () => {
    const again = buildThoughtIndex({ maxLeaves: 60, passes: 2 })
    expect(again.phrases.length).toBe(index.phrases.length)
    const q = searchThought(again, 'quiero café')
    expect(q.map((h) => h.ru).join('|'))
      .toBe(searchThought(index, 'quiero café').map((h) => h.ru).join('|'))
  })
})

describe('traductor de ideas: поиск', () => {
  it('«quiero …» находит «Я хочу …»', () => {
    const hits = searchThought(index, 'quiero café')
    expect(hits.length).toBeGreaterThan(0)
    // лучший результат содержит значимое слово запроса
    expect(hits[0]!.es.toLowerCase()).toContain('quiero')
    expect(hits.some((h) => h.ru.includes('хочу'))).toBe(true)
  })

  it('вопрос цены без диакритики: «cuanto cuesta» → «Сколько стоит»', () => {
    const hits = searchThought(index, 'cuanto cuesta el pan')
    expect(hits.some((h) => h.ru.includes('Сколько стоит'))).toBe(true)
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
