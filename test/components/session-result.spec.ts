// ============================================================
// test/components/session-result.spec.ts — итог сессии (davai):
// проценты и кнопки; свайп справа налево по карточке = «Otra
// sesión» (дубль основной кнопки); короткий жест — не срабатывает.
// ============================================================
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SessionResult from '../../app/components/SessionResult.vue'

function result() {
  return mount(SessionResult, {
    props: { correct: 7, wrong: 3, newWords: [{ ru: 'дом', es: 'casa' }] },
  })
}

describe('SessionResult', () => {
  it('показывает процент, новые слова, кнопки и подсказку свайпа', () => {
    const w = result()
    expect(w.text()).toContain('70%')
    expect(w.text()).toContain('дом — casa')
    expect(w.text()).toContain('Otra sesión')
    expect(w.text()).toContain('Al inicio')
    expect(w.text()).toContain('Desliza a la izquierda')
  })

  it('кнопки: «Otra sesión» emits again, «Al inicio» emits finish', async () => {
    const w = result()
    await w.findAll('button').find((b) => b.text() === 'Otra sesión')!.trigger('click')
    await w.findAll('button').find((b) => b.text() === 'Al inicio')!.trigger('click')
    expect(w.emitted('again')).toHaveLength(1)
    expect(w.emitted('finish')).toHaveLength(1)
  })

  it('свайп справа налево по карточке = «Otra sesión»', async () => {
    const w = result()
    await w.trigger('pointerdown', { clientX: 250, clientY: 120 })
    await w.trigger('pointerup', { clientX: 160, clientY: 124 })
    expect(w.emitted('again')).toHaveLength(1)
    expect(w.emitted('finish')).toBeUndefined()
  })

  it('короткий жест ничего не перезапускает', async () => {
    const w = result()
    await w.trigger('pointerdown', { clientX: 250, clientY: 120 })
    await w.trigger('pointerup', { clientX: 230, clientY: 122 })
    expect(w.emitted('again')).toBeUndefined()
  })

  it('слева направо на итогах не срабатывает — жест только справа налево', async () => {
    const w = result()
    await w.trigger('pointerdown', { clientX: 160, clientY: 120 })
    await w.trigger('pointerup', { clientX: 250, clientY: 124 })
    expect(w.emitted('again')).toBeUndefined()
  })
})
