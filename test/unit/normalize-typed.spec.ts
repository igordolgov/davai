// ============================================================
// test/unit/normalize-typed.spec.ts — нормализация набранного
// ответа (shared/progress-core.ts, зеркало vamos): многоточие
// «…» (U+2026) и три точки — пунктуация, не различие с эталоном
// (скриншоты урока 83 в vamos: верные «Me molesta que» и
// «siento que...» браковались «сверь окончание» из-за хвостового
// «…» эталона «me molesta que…»).
// ============================================================
import { describe, it, expect } from 'vitest'
import { normalizeTyped } from '../../shared/progress-core'

describe('normalizeTyped: многоточие — пунктуация, не различие', () => {
  it('«…» вычищается, ответ без точек = эталону с многоточием', () => {
    expect(normalizeTyped('как только…')).toBe('как только')
    expect(normalizeTyped('Как только')).toBe('как только')
    expect(normalizeTyped('как только...')).toBe('как только')
    expect(normalizeTyped('не могли бы вы…')).toBe(normalizeTyped('Не могли бы вы'))
    // многоточие не склеивает слова
    expect(normalizeTyped('что…бы')).toBe('что бы')
    // прежние гарантии не сломаны
    expect(normalizeTyped('фраза,спасибо')).toBe('фраза спасибо')
    expect(normalizeTyped('Ёлка')).toBe('елка')
  })
})
