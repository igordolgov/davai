// ============================================================
// test/components/word-card.spec.ts — карточка слова (Palabras):
// спряжение глагола показывается с УДАРЕНИЕМ (formsAccent) и
// без ошибочных форм («Он платит», не «Он плачет»).
// Клик по разделу Conjugación открывает модальное окно:
// формы + транскрипция с озвучкой + перевод на испанский.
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
    expect(wrapper.find('.modal').exists()).toBe(false)
  })
})

describe('WordCard: модальное окно Conjugación', () => {
  it('клик по разделу открывает окно: формы + транскрипция + перевод на испанский', async () => {
    const wrapper = mount(WordCard, { props: { word: getWord('v-chitat') } })
    // До клика модального окна нет
    expect(wrapper.find('.modal').exists()).toBe(false)

    const section = wrapper.find('[role="button"][aria-expanded]')
    expect(section.exists()).toBe(true)
    await section.trigger('click')

    const modal = wrapper.find('.modal')
    expect(modal.exists()).toBe(true)
    const text = modal.text()
    // Существующая информация — все формы с ударением
    expect(text).toContain('чита́ю')
    expect(text).toContain('чита́ешь')
    expect(text).toContain('чита́ет')
    expect(text).toContain('чита́ем')
    expect(text).toContain('чита́ете')
    expect(text).toContain('чита́ют')
    // Транскрипция каждой формы (латиница, смягчение апострофом)
    expect(text).toContain('chitáyu')
    expect(text).toContain('chitáyish')
    expect(text).toContain('chitáyut')
    // Транскрипция инфинитива
    expect(text).toContain("chitát'")
    // Перевод на испанский — ниже транскрипции (латиноам. норма:
    // «вы» → ustedes, форма как у ellos)
    expect(text).toContain('yo leo')
    expect(text).toContain('tú lees')
    expect(text).toContain('él/ella lee')
    expect(text).toContain('nosotros leemos')
    expect(text).toContain('ustedes leen')
    expect(text).toContain('ellos leen')
    // Инфинитив на испанском
    expect(text).toContain('Infinitivo: leer')
  })

  it('✕ закрывает окно', async () => {
    const wrapper = mount(WordCard, { props: { word: getWord('v-platit') } })
    await wrapper.find('[role="button"][aria-expanded]').trigger('click')
    expect(wrapper.find('.modal').exists()).toBe(true)

    const close = wrapper.find('button[aria-label="Cerrar"]')
    expect(close.exists()).toBe(true)
    await close.trigger('click')
    expect(wrapper.find('.modal').exists()).toBe(false)
  })

  it('Escape закрывает окно', async () => {
    const wrapper = mount(WordCard, { props: { word: getWord('v-rabotat') } })
    await wrapper.find('[role="button"][aria-expanded]').trigger('click')
    expect(wrapper.find('.modal').exists()).toBe(true)

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.modal').exists()).toBe(false)
  })
})
