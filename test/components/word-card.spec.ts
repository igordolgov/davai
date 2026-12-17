// ============================================================
// test/components/word-card.spec.ts — карточка слова (Palabras):
// спряжение глагола показывается с УДАРЕНИЕМ (formsAccent) и
// без ошибочных форм («Он платит», не «Он плачет»).
// Клик по разделу Conjugación открывает модальное окно:
// формы + транскрипция с озвучкой + перевод на испанский.
// Раздел Formas у прилагательных — то же окно: формы по родам
// (подпись рода — на испанском) + перевод каждой формы.
// У существительных род — в скобках, на испанском, серым.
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

  it('существительное — без блока Conjugación, род в скобках на испанском', () => {
    const wrapper = mount(WordCard, { props: { word: getWord('n-mama') } })
    expect(wrapper.text()).not.toContain('Conjugación')
    expect(wrapper.find('.modal').exists()).toBe(false)
    // Род РУССКОГО слова — на испанском, в скобках
    expect(wrapper.text()).toContain('(femenino)')
    expect(wrapper.text()).not.toContain('жен.')
  })

  it('существительное среднего рода — (neutro)', () => {
    const wrapper = mount(WordCard, { props: { word: getWord('n-yabloko') } })
    expect(wrapper.text()).toContain('(neutro)')
  })

  it('прилагательное — раздел Formas с формами с ударением, кликабельный', () => {
    const wrapper = mount(WordCard, { props: { word: getWord('a-bolshoy') } })
    const text = wrapper.text()
    expect(text).toContain('Formas:')
    // Формы с ударением уже в карточке (как у глаголов в Conjugación)
    expect(text).toContain('больша́я')
    expect(text).toContain('большо́е')
    expect(text).toContain('больши́е')
    // Клик по разделу открывает окно
    const section = wrapper.find('[role="button"][aria-expanded]')
    expect(section.exists()).toBe(true)
    expect(section.attributes('aria-label')).toBe('Formas: transcripción, audio y traducción')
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
    // Транскрипция каждой формы (латиница, смягчение апострофом;
    // финальное е в «чита́ете» — иканье → it'i, в «чита́ешь» — ыканье после ш → yish)
    expect(text).toContain('chitáyu')
    expect(text).toContain('chitáyish')
    expect(text).toContain("chitáyit'i")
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

describe('WordCard: модальное окно Formas (прилагательные)', () => {
  it('клик по разделу открывает окно: формы + транскрипция + перевод на испанский', async () => {
    const wrapper = mount(WordCard, { props: { word: getWord('a-krasivyy') } })
    // До клика модального окна нет
    expect(wrapper.find('.modal').exists()).toBe(false)

    const section = wrapper.find('[role="button"][aria-expanded]')
    expect(section.exists()).toBe(true)
    await section.trigger('click')

    const modal = wrapper.find('.modal')
    expect(modal.exists()).toBe(true)
    const text = modal.text()
    // Заголовок — Formas (не Conjugación), блок Infinitivo — только у глаголов
    expect(text).toContain('Formas: краси́вый')
    expect(text).not.toContain('Infinitivo')
    // Формы с ударением
    expect(text).toContain('краси́вая')
    expect(text).toContain('краси́вое')
    expect(text).toContain('краси́вые')
    // Род подписью на испанском
    expect(text).toContain('masculino')
    expect(text).toContain('femenino')
    expect(text).toContain('neutro')
    expect(text).toContain('plural')
    // Транскрипция каждой формы (латиница, смягчение апострофом)
    expect(text).toContain("kras'íviy")
    expect(text).toContain("kras'ívaya")
    expect(text).toContain("kras'íviya") // финальное е после гласной → [ийа]
    // Перевод форм на испанский — ниже транскрипции
    expect(text).toContain('bonitos')
    expect(text).toContain('bonita')
  })

  it('✕ закрывает окно, Escape — тоже', async () => {
    const wrapper = mount(WordCard, { props: { word: getWord('a-bolshoy') } })
    await wrapper.find('[role="button"][aria-expanded]').trigger('click')
    expect(wrapper.find('.modal').exists()).toBe(true)
    expect(wrapper.find('.modal').text()).toContain('больши́е')
    expect(wrapper.find('.modal').text()).toContain('grandes')

    await wrapper.find('button[aria-label="Cerrar"]').trigger('click')
    expect(wrapper.find('.modal').exists()).toBe(false)

    await wrapper.find('[role="button"][aria-expanded]').trigger('click')
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.modal').exists()).toBe(false)
  })
})
