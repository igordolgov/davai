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
import type { FaqItem } from '../../shared/data/faq'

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

  it('ключевые факты курса названы точно (по id тем)', () => {
    const byId = (id: string): FaqItem => {
      const item = FAQ_ITEMS.find((x) => x.id === id)
      expect(item, id).toBeDefined()
      return item!
    }
    // порог изучения слова — 2 верных ответа; «Ya lo sabía»
    expect(byId('faq-known').a).toContain('2 respuestas')
    // экзамен — 20 вопросов и 80%, лучший результат
    const exam = byId('faq-exam').a
    expect(exam).toContain('20')
    expect(exam).toContain('80%')
    // XP: +5 / +1 и формула уровня
    const xp = byId('faq-xp').a
    expect(xp).toContain('+5')
    expect(xp).toContain('+1')
    expect(xp).toContain('100·L·(L−1)')
    // границы уровней из shared/data/lessons.ts
    const cefr = byId('faq-cefr').a
    expect(cefr).toContain('1–14')
    expect(cefr).toContain('15–84')
    expect(cefr).toContain('85–120')
    // движение: иду/еду/хожу/езжу/пойду — маркированы ударением
    const motion = byId('faq-motion').a
    expect(motion).toContain('иду́')
    expect(motion).toContain('е́ду')
    expect(motion).toContain('хожу́')
    expect(motion).toContain('е́зжу')
    expect(motion).toContain('пойду́')
    // B1 уже наполнен (волна 85–120): ответ не обещает «появится потом»
    expect(byId('faq-levels').a).toContain('85')
  })
})
