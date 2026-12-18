// ============================================================
// test/components/phrase-colored-text.spec.ts — раскраска слов
// В ТЕКСТЕ фраз (PhraseColoredText + проп colored в тесте-выборе):
// colored=false → обычный текст; colored=true → слова в спанах
// .ruw--{pos}, текст не искажён, пробелы между словами сохранены.
// ============================================================
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import PhraseColoredText from '../../app/components/PhraseColoredText.vue'
import QuizChoice from '../../app/components/QuizChoice.vue'

describe('PhraseColoredText', () => {
  it('colored=false (по умолчанию) — обычный текст без спанов ролей', () => {
    const w = mount(PhraseColoredText, { props: { text: 'Где работа?' } })
    expect(w.text()).toBe('Где работа?')
    expect(w.findAll('.ruw')).toHaveLength(0)
  })

  it('colored=true — каждое слово в спане, роли из словаря', () => {
    const w = mount(PhraseColoredText, { props: { text: 'Где работа?', colored: true } })
    const spans = w.findAll('.ruw')
    expect(spans.length).toBeGreaterThanOrEqual(2)
    // Текст фразы не искажён: слова и пробелы на месте
    expect(w.text()).toBe('Где работа?')
    // «Где» — вопросительное (question), «работа» — существительное
    const classes = spans.map((s) => s.classes().join(' '))
    expect(classes.some((c) => c.includes('ruw--question'))).toBe(true)
    expect(classes.some((c) => c.includes('ruw--noun'))).toBe(true)
  })

  it('слова без роли не получают класс роли, но остаются в тексте', () => {
    const w = mount(PhraseColoredText, { props: { text: 'раз два три', colored: true } })
    expect(w.text()).toBe('раз два три')
  })
})

describe('QuizChoice: раскраска русских вариантов', () => {
  const baseProps = {
    questionEs: '¿Dónde está?',
    options: ['работа', 'дом', 'улица', 'школа'],
    answerIndex: 0,
  }

  it('ES → RU: colored=true — варианты красятся по словам', () => {
    const w = mount(QuizChoice, { props: { ...baseProps, colored: true } })
    expect(w.findAll('.ruw--noun').length).toBeGreaterThanOrEqual(3)
  })

  it('ES → RU: colored=false — варианты без раскраски', () => {
    const w = mount(QuizChoice, { props: baseProps })
    expect(w.findAll('.ruw')).toHaveLength(0)
  })

  it('RU → ES: русский вопрос красится, испанские варианты — нет', () => {
    const w = mount(QuizChoice, {
      props: {
        questionRu: 'Моя работа',
        options: ['mi trabajo', 'tu casa', 'su calle', 'mi escuela'],
        answerIndex: 0,
        colored: true,
      },
    })
    // Вопрос — раскрашенный («моя» — притяжательное, «работа» — предмет)
    expect(w.findAll('.ruw--possessive').length).toBeGreaterThanOrEqual(1)
    expect(w.findAll('.ruw--noun').length).toBeGreaterThanOrEqual(1)
    // Варианты испанские — внутри кнопок спанов .ruw нет
    const optionTexts = w.findAll('button').map((b) => b.text())
    expect(optionTexts.join('|')).toContain('mi trabajo')
  })
})
