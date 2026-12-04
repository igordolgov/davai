// ============================================================
// test/components/quiz-build-colors.spec.ts — цветовое кодирование
// плиток «Construir frases» (QuizBuild):
// 1) переключатель цвета (colorTiles) красит плитки по РОЛИ слова;
// 2) НЕРАСкрашенная плитка пула (цветной режим выключен или роль
//    неизвестна) получает СЕРУЮ обводку (.word-tile--none) —
//    просьба пользователя;
// 3) собранная фраза без роли — нейтрально серая (.word-tile--plain).
// ============================================================
import { beforeAll, describe, expect, it } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import QuizBuild from '../../app/components/QuizBuild.vue'

// Ленивый импорт QuizBuild (fallback resolveTilePos) — прогреваем
// кеш модуля до mount(): динамический импорт компонента тогда
// резолвится мгновенно и плитки красятся в тесте
beforeAll(async () => {
  await import('../../shared/practice')
})

const BASE = {
  tiles: ['дела́', 'как', 'крокодил'],
  answerTiles: ['дела́', 'как'],
  hint: '¿Cómo estás?',
  tileWords: { дела: 'noun', как: 'question' },
} as const

describe('QuizBuild: цвет по роли и серая обводка нераскрашенных', () => {
  it('переключатель ВКЛ: роль красит плитку (ударение не мешает)', () => {
    const w = mount(QuizBuild, { props: { ...BASE, colorTiles: true } })
    const pool = w.findAll('button.word-tile')
    expect(pool.length).toBe(3)
    expect(pool[0]!.classes()).toContain('word-tile--noun') // дела́ → дело
    expect(pool[1]!.classes()).toContain('word-tile--question') // как
  })

  it('переключатель ВКЛ: плитка без роли — серая обводка word-tile--none', () => {
    const w = mount(QuizBuild, { props: { ...BASE, colorTiles: true } })
    const pool = w.findAll('button.word-tile')
    expect(pool[2]!.classes()).toContain('word-tile--none') // крокодил вне словаря
    expect(pool[2]!.classes()).not.toContain('word-tile--noun')
  })

  it('переключатель ВЫКЛ: все плитки пула — серая обводка word-tile--none', () => {
    const w = mount(QuizBuild, { props: { ...BASE, colorTiles: false } })
    const pool = w.findAll('button.word-tile')
    expect(pool.length).toBe(3)
    for (const b of pool) {
      expect(b.classes()).toContain('word-tile--none')
      expect(b.classes()).not.toContain('word-tile--noun')
      expect(b.classes()).not.toContain('word-tile--question')
    }
  })

  it('переключатель ВКЛ: без tileWords словарные плитки красятся через страховку', async () => {
    // tileWords не передан (старое упражнение, сбой генерации):
    // fallback resolveTilePos по всему словарю возвращает роль.
    // Роль приходит через ленивый импорт движка — ждём его резолва
    const w = mount(QuizBuild, {
      props: { tiles: ['спасибо'], answerTiles: ['спасибо'], hint: 'Gracias', colorTiles: true },
    })
    await flushPromises()
    const pool = w.findAll('button.word-tile')
    expect(pool[0]!.classes()).toContain('word-tile--plain') // формула → нейтральная
  })

  it('собранная фраза без роли — нейтрально серая (.word-tile--plain)', async () => {
    const w = mount(QuizBuild, {
      props: { tiles: ['крокодил'], answerTiles: ['крокодил'], hint: '', colorTiles: true },
    })
    // Выбираем плитку из пула — она переходит в собранную зону (data-pos)
    await w.findAll('button.word-tile')[0]!.trigger('click')
    const built = w.find('[data-pos]')
    expect(built.exists()).toBe(true)
    expect(built.classes()).toContain('word-tile--plain')
    expect(built.classes()).not.toContain('word-tile--none')
  })
})
