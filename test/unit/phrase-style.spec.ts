// ============================================================
// test/unit/phrase-style.spec.ts — стиль русских промптов.
//
// Зеркало спека vamos: инварианты стиля, заявленные при исправлении
// жалоб пользователя («Наша сестра — девушка», «Люди не помогает»,
// «Этот кубинец ищет этого сына»). В davai эти классы фраз почти не
// генерируются (все подлежащие — местоимения, у шаблона не больше
// одной оси с определителями, слова «novia» нет, родные не берут
// «этот») — спек держит эти гарантии от регрессий при добавлении
// новых шаблонов.
// ============================================================

import { describe, it, expect } from 'vitest'
import { TEMPLATES } from '../../shared/phrases/templates'
import { walkFills } from '../../shared/phrases/engine'
import { ALL_WORDS } from '../../shared/data/words'
import type { Word } from '../../shared/types'

/** Все формы «этот» и «тот» */
const DEMO_RE =
  /\b(этот|эта|это|эти|этого|этой|эту|этим|этих|тот|та|то|те|того|той|ту|тем|тех)\b/gi

/** Родные и близкие: «эта мама», «этот папа» — не говорят
 *  (либо просто «мама», либо «моей/своей мамы» — зеркало правки
 *  «этого сына» в vamos) */
const RELATIVE_IDS = new Set([
  'n-mama', 'n-papa', 'n-mat', 'n-otets', 'n-syn', 'n-doch', 'n-brat', 'n-sestra',
  'n-abuelo', 'n-abuela', 'n-tio', 'n-tia', 'n-muzh', 'n-zhena', 'n-drug', 'n-podruga',
  'n-rebenok', 'n-semya', 'n-vnuk', 'n-vnuchka', 'n-plemyannik',
])

/** Слова, по-русски всегда мн.ч.: глагол при них не может быть 3sg */
const PLURAL_ONLY_RE = /\b(люди|очки|деньги|волосы|каникулы|брюки|духи)\b/
const SINGULAR_VERB_RE = /\b(помогает|ищет|видит|знает|ждёт|несёт|берёт|читает|покупает|носит)\b/

/** Дет-оси шаблона: np-юниты с ненулевым набором определителей */
function detAxes(t: (typeof TEMPLATES)[number]): number {
  return t.units.filter(
    (u) => u.kind === 'np' && u.dets !== 'none',
  ).length
}

/** Детерминированный ПСЧ (mulberry32) — воспроизводимый словарь */
function rng(seed: number): () => number {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 14), 0x1a2b3c4d)) >>> 0
    return ((t ^ (t >>> 15)) >>> 0) / 4294967296
  }
}

/** Средний словарь (~15% словаря + ключевые слова): полный walkFills
 *  по нему укладывается в секунды, комбинации покрывает плотно */
function midSet(): Set<string> {
  const r = rng(20261213)
  const s = new Set<string>()
  for (const w of ALL_WORDS) {
    if (r() < 0.15) s.add(w.id)
    // гарантируем участников проверок: местоимения, определители
    // (в т.ч. det-etot), родня, мн.-ч. слова, глаголы
    if (
      w.pos === 'pronoun' || w.pos === 'determiner' || w.pos === 'verb' ||
      w.ru.includes('девушк') || w.ru.includes('люд') ||
      RELATIVE_IDS.has(w.id) || ['n-ochki', 'n-dengi', 'n-volosy'].includes(w.id)
    ) s.add(w.id)
  }
  return s
}

describe('Стиль русских промптов', () => {
  it('у шаблона не больше одной оси с определителями — второй «этот» в предложении не возникает структурно', () => {
    const bad = TEMPLATES.filter((t) => detAxes(t) > 1).map((t) => t.id)
    // при добавлении шаблона с двумя det-осями нужен запрет двух
    // указательных (зеркало notDemonstrativeAs в vamos)
    expect(bad, 'шаблоны с двумя det-осями').toEqual([])
  })

  it('двух указательных в одном промпте нет (средний словарь, полный перебор)', () => {
    const known = midSet()
    for (const t of TEMPLATES) {
      const bad: string[] = []
      walkFills(t, known, (fill, kind) => {
        if (kind !== 'aff') return
        const ru = t.render(fill, kind)
        const demos = ru.match(DEMO_RE)
        if (demos && demos.length >= 2 && bad.length < 5) bad.push(ru)
      })
      expect(bad, t.id).toEqual([])
    }
  })

  it('родные не сочетаются с указательными (средний словарь, полный перебор)', () => {
    const known = midSet()
    for (const t of TEMPLATES) {
      const bad: string[] = []
      walkFills(t, known, (fill, kind) => {
        if (kind !== 'aff') return
        for (const key of Object.keys(fill)) {
          if (!key.endsWith('#noun')) continue
          const noun = fill[key] as Word
          const det = fill[key.replace('#noun', '#det')] as Word | null | undefined
          if (
            noun && RELATIVE_IDS.has(noun.id) &&
            det && typeof det === 'object' && 'id' in det &&
            (det as Word).det?.kind === 'demonstrative' &&
            bad.length < 5
          ) {
            bad.push(`${t.id}: ${t.render(fill, kind)}`)
          }
        }
      })
      expect(bad, t.id).toEqual([])
    }
  })

  it('мн.-ч. слова не сочетаются с глаголом 3 ед.ч. (средний словарь, полный перебор)', () => {
    const known = midSet()
    for (const t of TEMPLATES) {
      const bad: string[] = []
      walkFills(t, known, (fill, kind) => {
        if (kind !== 'aff') return
        const ru = t.render(fill, kind)
        if (PLURAL_ONLY_RE.test(ru) && SINGULAR_VERB_RE.test(ru) && bad.length < 5) {
          bad.push(`${t.id}: ${ru}`)
        }
      })
      expect(bad, t.id).toEqual([])
    }
  })

  it('двусмысленного партнёрского (novia ↔ девушка) в словаре нет — «девушка» только chica', () => {
    // Жалоба пользователя: по-русски «она — девушка» значит и «молодая
    // женщина», и «чья-то девушка». В vamos пара novia — «девушка»
    // исключена из предикатов; в davai слова novia нет вовсе —
    // «девушка» преподаётся только как la chica, двусмысленности нет
    const devushka = ALL_WORDS.filter((w) => w.ru.includes('девушк'))
    expect(devushka.length).toBeGreaterThan(0)
    for (const w of devushka) expect(w.es, w.id).toContain('chica')
  })
})
