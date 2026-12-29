// ============================================================
// test/unit/scan-grammar-es.spec.ts — скан классов испанской
// грамматики по всем фразам генератора (зеркало
// scan-grammar-es.spec.ts vamos; запрос пользователя:
// «Есть ли подобные ошибки в vamos? Исправь подобные правила»).
//
// Классы, которых нет в scan-bugs-davai.spec.ts (там уже живут
// слияние a+el→al / de+el→del, личное «a», семантика
// querer↔знать и saber/conocer↔любить, составной глосс):
// 1. КИРИЛЛИЦА В ES: испанский рендер не содержит букв
//    кириллицы (глосс-утечки, незаполненные плейсхолдеры) —
//    всё, что видит пользователь, обязано быть es-419.
// 2. МУСОР: undefined/NaN в любом рендере (ES и RU).
// ============================================================
import { describe, it, expect } from 'vitest'
import { ALL_WORDS } from '../../shared/data/words'
import { allTemplates } from '../../shared/phrases/templates'
import { walkFills } from '../../shared/phrases/engine'
import type { Fill, PhraseKind } from '../../shared/phrases/schema'

const ALL = new Set(ALL_WORDS.map((w) => w.id))

const CYRILLIC_RE = /[\u0400-\u04FF]/
const GARBAGE_RE = /undefined|NaN/

describe('классы испанской грамматики по всем фразам (зеркало vamos)', () => {
  it('испанский рендер без кириллицы (всё, что видит пользователь — es-419)', () => {
    for (const t of allTemplates()) {
      walkFills(t, ALL, (fill: Fill, kind: PhraseKind) => {
        let es = ''
        try {
          es = t.es(fill, kind)
        } catch {
          return // шаблон с недостроенной заливкой не даёт фразы
        }
        if (CYRILLIC_RE.test(es)) expect(`${t.id}: ${es}`, 'кириллица в испанском').toBe('')
      }, { maxLeaves: 60_000 })
    }
  }, 300_000)

  it('ни undefined, ни NaN в испанском и русском рендерах', () => {
    for (const t of allTemplates()) {
      walkFills(t, ALL, (fill: Fill, kind: PhraseKind) => {
        let es = ''
        let ru = ''
        try {
          es = t.es(fill, kind)
          ru = t.render(fill, kind)
        } catch {
          return
        }
        if (GARBAGE_RE.test(es) || GARBAGE_RE.test(ru)) {
          expect(`${t.id}: ${ru} → ${es}`, 'undefined/NaN в рендере').toBe('')
        }
      }, { maxLeaves: 60_000 })
    }
  }, 300_000)
})
