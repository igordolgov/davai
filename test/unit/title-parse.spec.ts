// ============================================================
// test/unit/title-parse.spec.ts — разбор формулы названия шаблона
// Конструктора на пилюли (зеркало vamos title-parse.spec,
// перевернутое под davai: метки частей речи — испанские,
// фиксированные слова целевого языка — кириллица простым текстом).
// ============================================================

import { describe, it, expect } from 'vitest'
import { parseTemplateTitle } from '../../shared/phrases/title-parsed'
import { allTemplates } from '../../shared/phrases/templates'
import { templateTitleOf } from '../../shared/phrases/constructor'

describe('parseTemplateTitle: базовые случаи', () => {
  it('метки частей речи — пилюли нужного вида', () => {
    const parts = parseTemplateTitle('pronombre + verbo + sustantivo')
    expect(parts.map((p) => p.kind)).toEqual(['pronoun', 'sep', 'verb', 'sep', 'noun'])
    expect(parts[0]!.text).toBe('pronombre')
    expect(parts[2]!.text).toBe('verbo')
    expect(parts[4]!.text).toBe('sustantivo')
  })

  it('длинные метки раньше коротких: verbo reflexivo — не verbo + reflexivo', () => {
    const parts = parseTemplateTitle('verbo reflexivo')
    expect(parts.length).toBe(1)
    expect(parts[0]).toEqual({ text: 'verbo reflexivo', kind: 'verb' })
  })

  it('помета после метки — простой текст («sustantivo (ед. ч.)»)', () => {
    const parts = parseTemplateTitle('sustantivo (ед. ч.)')
    expect(parts[0]).toEqual({ text: 'sustantivo', kind: 'noun' })
    expect(parts[1]).toEqual({ text: ' (ед. ч.)', kind: 'plain' })
  })

  it('фиксированные русские слова целевого языка — простой текст (не слот)', () => {
    const parts = parseTemplateTitle('У меня есть + sustantivo')
    expect(parts[0]).toEqual({ text: 'У меня есть', kind: 'plain' })
    expect(parts[2]!.kind).toBe('noun')
  })

  it('семантический слот на испанском — серая пилюля пунктиром', () => {
    const parts = parseTemplateTitle('verbo + lugar')
    expect(parts[2]).toEqual({ text: 'lugar', kind: 'slot' })
    const parts2 = parseTemplateTitle('verbo + profesión')
    expect(parts2[2]!.kind).toBe('slot')
  })

  it('числительное — синяя пилюля (noun), как в легенде vamos', () => {
    expect(parseTemplateTitle('número + sustantivo')[0]!.kind).toBe('noun')
    expect(parseTemplateTitle('número + sustantivo')[2]!.kind).toBe('noun')
  })

  it('инвариант: склейка частей без пробелов восстанавливает исходную строку', () => {
    for (const title of [
      'pronombre + verbo + sustantivo',
      'У меня есть + sustantivo',
      'verbo reflexivo + infinitivo',
      'adjetivo + sustantivo + adjetivo',
      'Хоть бы + verbo',
      'palabra interrogativa + verbo',
    ]) {
      const joined = parseTemplateTitle(title)
        .map((p) => p.text)
        .join('')
        .replace(/\s+/g, '')
      expect(joined).toBe(title.replace(/\s+/g, ''))
    }
  })
})

describe('Формулы всех шаблонов davai разбираются без потерь', () => {
  it('templateTitleOf всех шаблонов: инвариант склейки и без «undefined»', () => {
    for (const t of allTemplates()) {
      const title = templateTitleOf(t)
      const joined = parseTemplateTitle(title)
        .map((p) => p.text)
        .join('')
        .replace(/\s+/g, '')
      expect(joined, title).toBe(title.replace(/\s+/g, ''))
      expect(title).not.toContain('undefined')
    }
  })
})
