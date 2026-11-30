// ============================================================
// test/components/word-card.spec.ts — карточка слова (Palabras):
// спряжение глагола показывается с УДАРЕНИЕМ (formsAccent) и
// без ошибочных форм («Он платит», не «Он плачет»).
// ============================================================
import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import WordCard from '../../app/components/WordCard.vue'
import { getWord } from '../../shared/data/words'

describe('WordCard: Conjugación', () => {
  it('платить — формы с ударением, «плачет» не показывается', () => {
    const wrapper = mount(WordCard, { props: { word: getWord('v-platit') } })
    const text = wrapper.text()
    // Формы с ударением (я/ты/он…)
    expect(text).toContain('плачу́')
    expect(text).toContain('пла́тишь')
    expect(text).toContain('пла́тит')
    expect(text).toContain('пла́тим')
    expect(text).toContain('пла́тите')
    expect(text).toContain('платя́т')
    // Исправленная ошибка: «Он плачет» — форма «плакать», не «платить»
    expect(text).not.toContain('плачешь')
    expect(text).not.toContain('плачет')
    // Заголовок карточки и раздел
    expect(text).toContain('плати́ть')
    expect(text).toContain('Conjugación')
  })

  it('существительное — без блока Conjugación', () => {
    const wrapper = mount(WordCard, { props: { word: getWord('n-mama') } })
    expect(wrapper.text()).not.toContain('Conjugación')
  })
})
