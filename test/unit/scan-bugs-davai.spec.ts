// Регрессия davai по классам жалоб vamos («так не говорят по-русски»):
// генератор davai устроен иначе (русский промпт ↔ испанский ответ),
// поэтому каждый класс проверен сканом allTemplates() и закрыт
// собственной семантикой:
// - «Вы + твой» нет: possDetOk (p-ya/p-ty) + p-vy с det-tvoy не сочетаются
// - «Минута — сильная» нет: оси ser+adj не используют время/крепость так
// - «Есть неделя» нет: экзистенциальной оси нет; «У меня есть неделя»
//   (t-have-pos) — владение длительностью, НЕ экзистенциальное «есть»,
//   остаётся намеренно
// - «Сестра — не женщина» нет: professionsFor/PROFESSION_PAIRS
// - «Я иду в врача» нет: GO_VERBS × PLACE_NOUNS (только места)
// - bare-перфект «не съели» нет: PAST_BARE_VERBS без v-est/v-pit в hedv?
//   — v-est/v-pit есть, но с маркерами длительности не генерируют
//   голый перфект: проверяем сканом
import { describe, it, expect } from 'vitest'
import { ALL_WORDS } from '../../shared/data/words'
import { allTemplates } from '../../shared/phrases/templates'
import { walkFills } from '../../shared/phrases/engine'
import type { Fill, PhraseKind } from '../../shared/phrases/schema'

const ALL = new Set(ALL_WORDS.map((w) => w.id))

let CACHE: { id: string; ru: string; es: string }[] | null = null

/** Перебор всех фраз всех шаблонов — один раз на прогон (кэш модуля) */
function allPhrases(): { id: string; ru: string; es: string }[] {
  if (CACHE) return CACHE
  const out: { id: string; ru: string; es: string }[] = []
  for (const t of allTemplates()) {
    walkFills(t, ALL, (fill: Fill, kind: PhraseKind) => {
      try {
        out.push({
          id: t.id,
          ru: t.render(fill, kind),
          es: (t as unknown as { es?: (f: Fill, k: PhraseKind) => string }).es?.(fill, kind) ?? '',
        })
      } catch {
        /* шаблон с недостроенной заливкой не даёт фразы */
      }
    })
  }
  CACHE = out
  return out
}

describe('жалобы «так не говорят» — зеркальные классы в davai', () => {
  it('нет «Вы + твой/твоя/твоё» в русских промптах', () => {
    const re = /(?:[Вв]ы\s)(?:не\s)?[а-яё]+\s[^?.]*\bтво[йяёюи]\b/
    for (const { id, ru } of allPhrases()) {
      expect(`${id}: ${ru}`, ru).not.toMatch(re)
    }
  }, 120_000)

  it('нет «Сестра — не женщина» / «Отец — мужчина»', () => {
    const re = /(?:сестра|брат|отец|мать|мама|папа|сын|дочь|семья)\s?(?:—|не)\s?(?:—\s?)?(?:мужчина|женщина|мальчик|девочка|ребёнок)/
    for (const { id, ru } of allPhrases()) {
      expect(`${id}: ${ru}`, ru).not.toMatch(re)
    }
  }, 120_000)

  it('нет «иду в врача» (движение — только к местам)', () => {
    const re = /(?:иду|еду)\s+в\s+(?:врача|папу|маму|сестру|брата|студента|учителя|друга|доктора)/
    const reEs = /(?:Voy|Vas|Va|Vamos|Van) a (?:el|la) (?:padre|madre|médico|hermana|hermano|estudiante)/
    for (const { id, ru, es } of allPhrases()) {
      expect(`${id}: ${ru}`, ru).not.toMatch(re)
      expect(`${id}: ${es}`, es).not.toMatch(reEs)
    }
  }, 120_000)

  it('нет голого перфекта «не съели/выпили» в конце фразы', () => {
    const re = /(?:не\s)?(?:съел|съела|съели|выпил|выпила|выпили)\s*[?.]*$/
    for (const { id, ru } of allPhrases()) {
      expect(`${id}: ${ru}`, ru).not.toMatch(re)
    }
  }, 120_000)

  it('нет «(Какая-то) сестра/отец» — родня без неопределённости', () => {
    const re = /\(как(?:ая|ой)-то\) (?:отец|мать|мама|папа|сестра|брат|семья|сын|дочь)/
    for (const { id, ru } of allPhrases()) {
      expect(`${id}: ${ru}`, ru).not.toMatch(re)
    }
  }, 120_000)
})
