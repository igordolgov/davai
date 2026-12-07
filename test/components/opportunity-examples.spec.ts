// ============================================================
// test/components/opportunity-examples.spec.ts — живые примеры
// фраз в карточках «Oportunidades»: «выучишь X → сможешь сказать
// "Я хочу этот кофе"». Цифра «+N» рядом с примерами перестаёт
// быть абстракцией. (Зеркало vamos.)
// ============================================================
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import OpportunityCard from '../../app/components/OpportunityCard.vue'
import UnlockKeyCard from '../../app/components/UnlockKeyCard.vue'
import { ALL_WORDS } from '../../shared/data/words'
import type { EnumeratedPhrase } from '../../shared/phrases/engine'

// NuxtLink — автоимпорт Nuxt (вне приложения не резолвится):
// заменяем на <a>, сохраняющий слот
const STUBS = { NuxtLink: { template: '<a><slot /></a>' } }

const EXAMPLES: EnumeratedPhrase[] = [
  {
    key: 't-x|d-a|aff',
    templateId: 't-x',
    kind: 'aff',
    es: 'Quiero este café',
    ru: 'Я хочу этот кофе',
    words: [],
  },
  {
    key: 't-x|d-b|aff',
    templateId: 't-x',
    kind: 'aff',
    es: 'Este es mi padre',
    ru: 'Это мой отец',
    words: [],
  },
]

describe('OpportunityCard — живые примеры у проекции', () => {
  it('показывает прирост и примеры «выучишь — сможешь сказать»', () => {
    const w = mount(OpportunityCard, {
      props: { word: ALL_WORDS[0]!, newPhrases: 1234, totalAfter: 5678, examples: EXAMPLES },
      global: { stubs: STUBS },
    })
    const text = w.text()
    // заголовок примеров + сами фразы (ru — что скажет, es — источник)
    expect(text).toContain('Si lo aprendes, podrás decir:')
    expect(text).toContain('Я хочу этот кофе')
    expect(text).toContain('Este es mi padre')
    // цифра прироста (формат es-ES зависит от ICU: без разделителя)
    expect(text).toContain('1234')
    expect(text).toContain('5678')
  })

  it('без примеров блока «сможешь сказать» нет (скелетон/ошибка выборки)', () => {
    const w = mount(OpportunityCard, {
      props: { word: ALL_WORDS[0]!, newPhrases: 10, totalAfter: 20 },
      global: { stubs: STUBS },
    })
    expect(w.text()).not.toContain('Si lo aprendes, podrás decir:')
  })
})

describe('UnlockKeyCard — примеры открывающихся фраз', () => {
  const unlock = {
    words: [ALL_WORDS[0]!],
    templates: 4,
    potential: 22000,
  }

  it('показывает ключ и примеры', () => {
    const w = mount(UnlockKeyCard, {
      props: { unlock, examples: EXAMPLES },
    })
    const text = w.text()
    expect(text).toContain('Si lo aprendes, podrás decir:')
    expect(text).toContain('Я хочу этот кофе')
  })

  it('без примеров блока нет', () => {
    const w = mount(UnlockKeyCard, { props: { unlock } })
    expect(w.text()).not.toContain('Si lo aprendes, podrás decir:')
  })
})
