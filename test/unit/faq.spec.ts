// ============================================================
// test/unit/faq.spec.ts — «Preguntas frecuentes» (ЧаВо; запрос
// пользователя: «добавим... чаво... — то, что максимально облегчит
// изучение испаноговорящим»).
//
// Инварианты: достаточно вопросов, уникальные id, непустые q/a,
// ссылки ведут на реальные маршруты приложения, контент —
// испанский (без русских слов интерфейса внутри ответов).
// ============================================================
import { describe, expect, it } from 'vitest'
import { FAQ_ITEMS } from '../../shared/data/faq'

/** Маршруты, которые реально существуют в приложении */
const KNOWN_ROUTES = [
  '/', '/lessons', '/words', '/practice', '/review', '/reference', '/exam',
  '/progress', '/opportunities', '/achievements', '/settings', '/faq',
  '/phrases', '/dialogues', '/thoughts', '/lessons/1', '/lessons/15',
]

describe('ЧаВо: данные', () => {
  it('вопросов достаточно для справки по всем разделам приложения', () => {
    expect(FAQ_ITEMS.length).toBeGreaterThanOrEqual(12)
  })

  it('id уникальны, q и a непусты', () => {
    const ids = new Set(FAQ_ITEMS.map((i) => i.id))
    expect(ids.size).toBe(FAQ_ITEMS.length)
    for (const item of FAQ_ITEMS) {
      expect(item.id).toMatch(/^faq-/)
      expect(item.q.length).toBeGreaterThan(5)
      expect(item.a.length).toBeGreaterThan(30)
    }
  })

  it('ссылки «попробовать» ведут на реальные маршруты', () => {
    for (const item of FAQ_ITEMS) {
      if (item.to) expect(KNOWN_ROUTES).toContain(item.to)
    }
  })

  it('покрыты ключевые разделы: практика, экзамен, уровни, SRS, данные', () => {
    const all = FAQ_ITEMS.map((i) => `${i.q} ${i.a}`).join(' ').toLowerCase()
    for (const keyword of ['práctica', 'examen', 'a2', 'srs', 'conjugaciones', 'transcripción']) {
      expect(all).toContain(keyword)
    }
  })

  it('контент на испанском: в вопросах нет русских слов', () => {
    // Вопросы не содержат кириллицы (русские слова-примеры в ответах
    // допустимы — это материал курса)
    for (const item of FAQ_ITEMS) {
      expect(item.q).not.toMatch(/[\u0400-\u04FF]/)
    }
  })
})
