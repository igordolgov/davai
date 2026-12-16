// ============================================================
// test/components/badge-card.spec.ts — карточка достижения:
// бейдж статуса «Conseguido/Bloqueado» остаётся на странице
// достижений и убран в компактном режиме главной — там
// показываются только полученные, чип выглядел лишней кнопкой
// (запрос пользователя).
// ============================================================
import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import BadgeCard from '../../app/components/BadgeCard.vue'
import { ACHIEVEMENTS } from '../../shared/achievements'

describe('BadgeCard', () => {
  const ach = ACHIEVEMENTS.find((a) => a.id === 'first-word')!

  it('полный режим (страница достижений) — бейдж статуса на месте', () => {
    const wrapper = mount(BadgeCard, { props: { achievement: ach, unlocked: true } })
    expect(wrapper.text()).toContain(ach.titleEs)
    expect(wrapper.text()).toContain('Conseguido')
  })

  it('неполученное — бейдж «Bloqueado»', () => {
    const wrapper = mount(BadgeCard, { props: { achievement: ach, unlocked: false } })
    expect(wrapper.text()).toContain('Bloqueado')
  })

  it('компактный (главная) — бейдж статуса не показывается', () => {
    const wrapper = mount(BadgeCard, { props: { achievement: ach, unlocked: true, compact: true } })
    expect(wrapper.text()).toContain(ach.titleEs)
    expect(wrapper.text()).not.toContain('Conseguido')
    expect(wrapper.text()).not.toContain('Bloqueado')
  })
})
