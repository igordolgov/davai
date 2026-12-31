// ============================================================
// test/components/session-result.spec.ts — итог сессии (davai):
// проценты и кнопки; свайп справа налево по карточке = «Otra
// sesión» (дубль основной кнопки); короткий жест — не срабатывает.
// Кнопка «Escuchar en el coche» замыкает цикл практика → плеер
// (/listen; зеркало vamos).
// ============================================================
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SessionResult from '../../app/components/SessionResult.vue'

// NuxtLink — автоимпорт Nuxt (вне приложения не резолвится):
const STUBS = { NuxtLink: { props: ['to'], template: '<a :href="to"><slot /></a>' } }

function result() {
  return mount(SessionResult, {
    props: { correct: 7, wrong: 3, newWords: [{ ru: 'дом', es: 'casa' }] },
    global: { stubs: STUBS },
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

  it('кнопка «Escuchar en el coche» ведёт в /listen — цикл практика → плеер', () => {
    const w = result()
    const link = w.find('a[href="/listen"]')
    expect(link.exists()).toBe(true)
    expect(link.text()).toContain('Escuchar en el coche')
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

  it('XP сессии: «+45 XP» под кольцом; без пропа строки нет', () => {
    const w = mount(SessionResult, {
      props: { correct: 7, wrong: 3, newWords: [], xp: 45 },
    })
    expect(w.text()).toContain('+45 XP')
    // Без пропа xp (старые вызовы) строка не рисуется
    const plain = result()
    expect(plain.text()).not.toContain('+45 XP')
    expect(plain.text()).not.toContain('XP')
  })

  it('слева направо на итогах не срабатывает — жест только справа налево', async () => {
    const w = result()
    await w.trigger('pointerdown', { clientX: 160, clientY: 120 })
    await w.trigger('pointerup', { clientX: 250, clientY: 124 })
    expect(w.emitted('again')).toBeUndefined()
  })
})

describe('SessionResult: сундук (переменное подкрепление)', () => {
  it('сундук не показывается, когда сессия его не заслужила', () => {
    const w = mount(SessionResult, {
      props: { correct: 3, wrong: 1, newWords: [] },
    })
    expect(w.text()).not.toContain('Abre el cofre')
  })

  it('клик по сундуку открывает случайную награду (XP/бустер/заморозка)', async () => {
    const w = mount(SessionResult, {
      props: { correct: 7, wrong: 3, newWords: [], chest: true },
      global: { stubs: STUBS },
    })
    const chest = w.findAll('button').find((b) => b.text().includes('Abre el cofre'))
    expect(chest).toBeDefined()
    await chest!.trigger('click')
    // Закрытый сундук сменился карточкой награды: одна из трёх наград
    const text = w.text()
    const rewarded =
      text.includes('XP de bonus') || text.includes('×2 XP durante') || text.includes('Racha protegida')
    expect(rewarded).toBe(true)
    // Кнопки сессии на месте
    expect(text).toContain('Otra sesión')
  })

  it('повторный клик по открытому сундуку не перевыбирает награду', async () => {
    const w = mount(SessionResult, {
      props: { correct: 7, wrong: 3, newWords: [], chest: true },
      global: { stubs: STUBS },
    })
    await w.findAll('button').find((b) => b.text().includes('Abre el cofre'))!.trigger('click')
    const after = w.text()
    // Открытого сундука больше нет — кнопка сменилась наградой
    expect(w.findAll('button').find((b) => b.text().includes('Abre el cofre'))).toBeUndefined()
    // Карточка награды остаётся на месте
    expect(
      after.includes('XP de bonus') ||
        after.includes('×2 XP durante') ||
        after.includes('Racha protegida'),
    ).toBe(true)
  })

  it('открытие анимированное: крышка откинута, искры, одна из фраз сундука', async () => {
    const w = mount(SessionResult, {
      props: { correct: 7, wrong: 3, newWords: [], chest: true },
      global: { stubs: STUBS },
    })
    await w.findAll('button').find((b) => b.text().includes('Abre el cofre'))!.trigger('click')
    // Открытый сундук: блок с откинутой крышкой и шестью искрами
    expect(w.find('.chest--open').exists()).toBe(true)
    expect(w.findAll('.chest-spark')).toHaveLength(6)
    // Одна из шести мотивирующих/поясняющих фраз (i18n ES)
    const text = w.text()
    const anyPhrase = [
      'Cada sesión te acerca',
      'constancia gana',
      'Cinco minutos hoy',
      'aleatorio: vuelve mañana',
      'turbo ×2 dobla',
      'congelación protege la racha',
    ].some((s) => text.includes(s))
    expect(anyPhrase).toBe(true)
  })

  it('bajo el premio hay explicación de lo que significa (запрос пользователя)', async () => {
    const w = mount(SessionResult, {
      props: { correct: 7, wrong: 3, newWords: [], chest: true },
      global: { stubs: STUBS },
    })
    await w.findAll('button').find((b) => b.text().includes('Abre el cofre'))!.trigger('click')
    // Пояснение конкретно для выпавшего вида награды (одна из трёх)
    const hint = w.find('.chest-hint').text()
    const anyHint = [
      'el doble de XP', // бустер ×2: «Las próximas N respuestas…»
      'añadido a tu saldo', // бонус XP: «уже в общем счёте»
      'la racha no se rompe', // заморозка: «серия не сгорит»
    ].some((s) => hint.includes(s))
    expect(anyHint).toBe(true)
  })
})
