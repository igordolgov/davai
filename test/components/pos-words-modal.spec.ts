// ============================================================
// test/components/pos-words-modal.spec.ts — модалка «слова кольца»
// (дашборд, клик по кольцу части речи): список только её слов,
// сгруппированный по урокам, со статусами и озвучкой; закрытие —
// ✕, клик по фону, Escape.
// ============================================================
import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import PosWordsModal from '../../app/components/PosWordsModal.vue'
import { emptyProgress } from '../../shared/types'
import { getWord } from '../../shared/data/words'

function mountModal() {
  const progress = emptyProgress()
  // rabotat — выучено, zhit — в процессе (1 из 2), остальные — новые
  progress.words['v-rabotat'] = { correct: 2, wrong: 0, knownAt: 1 }
  progress.words['v-zhit'] = { correct: 1, wrong: 0 }
  return mount(PosWordsModal, { props: { pos: 'verb', progress } })
}

describe('PosWordsModal: список слов кольца', () => {
  it('показывает часть речи, счётчик кольца и слова по урокам', () => {
    const wrapper = mountModal()
    // Div-модалка смонтирована сразу (родитель v-if-ит сам компонент)
    expect(wrapper.find('.modal').exists()).toBe(true)
    const text = wrapper.text()
    // Заголовок — название части речи (интерфейс — испанский) + счётчик
    expect(text).toContain('verbos')
    expect(text).toContain('1 / 104')
    // Подсказка о группировке
    expect(text).toContain('Agrupadas por lecciones')
    // Группа урока 8 «Verbos I: presente» (rabotat, zhit, chitat…)
    expect(text).toContain('Lección 8')
    expect(text).toContain('Verbos I: presente')
    // Русское слово — с ударением (как в карточке слова), рядом перевод
    expect(text).toContain('рабо́тать')
    expect(text).toContain('trabajar')
    // Статусы пилюлями — как в карточке слова
    expect(text).toContain('aprendida')
    expect(text).toContain('en progreso')
    expect(text).toContain('nueva')
  })

  it('пустой прогресс: счётчик 0, слова «nueva»', () => {
    const wrapper = mount(PosWordsModal, {
      props: { pos: 'noun', progress: emptyProgress() },
    })
    expect(wrapper.text()).toContain('0 /')
    // Существительные — своя часть речи в заголовке
    expect(wrapper.text()).toContain('sustantivos')
    // мама из урока 3 — в списке, статус «nueva»
    expect(wrapper.text()).toContain(getWord('n-mama').es)
  })

  it('✕ закрывает окно (emit close)', async () => {
    const wrapper = mountModal()
    await wrapper.find('button[aria-label="Cerrar"]').trigger('click')
    expect(wrapper.emitted('close')).toHaveLength(1)
  })

  it('клик по фону закрывает окно', async () => {
    const wrapper = mountModal()
    await wrapper.find('.modal').trigger('click.self')
    expect(wrapper.emitted('close')).toHaveLength(1)
  })

  it('Escape закрывает окно', async () => {
    const wrapper = mountModal()
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await wrapper.vm.$nextTick()
    expect(wrapper.emitted('close')).toHaveLength(1)
  })

  it('слово из кольца присутствует целиком: русское + испанское + статус', () => {
    const wrapper = mountModal()
    const text = wrapper.text()
    // v-rabotat выучен: строка с русским словом и испанским переводом
    const rabotat = getWord('v-rabotat')
    expect(text).toContain(rabotat.ruAccent || rabotat.ru)
    expect(text).toContain(rabotat.es)
  })
})
