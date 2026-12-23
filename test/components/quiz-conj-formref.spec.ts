// ============================================================
// test/components/quiz-conj-formref.spec.ts — «Conjugaciones»
// (QuizConj.vue, зеркало vamos): (1) справка о форме — чип оси
// под заданием кликабелен, открывает модалку с темой Гида про эту
// форму (зеркало запроса пользователя «при нажатии на неё
// открывалась модальное окно со справкой об этой форме»);
// (2) закрытие возвращает скролл страницы
// ============================================================
import { describe, expect, it, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import QuizConj from '../../app/components/QuizConj.vue'
import { resetProgress } from '../../app/composables/useProgress'

const BASE = {
  questionRu: 'рабо́тать',
  questionEs: 'trabajar',
  typeAnswer: 'работаю',
  answerRu: 'рабо́таю',
}

function mountConj(extra: Record<string, unknown> = {}) {
  return mount(QuizConj, { props: { ...BASE, ...extra } })
}

function badgeButton(w: ReturnType<typeof mount>, label: string) {
  const btn = w.findAll('button').find((b) => b.text().includes(label))
  expect(btn, `чип оси «${label}» не найден`).toBeTruthy()
  return btn!
}

describe('QuizConj: справка о форме (зеркало vamos)', () => {
  beforeEach(() => resetProgress())

  it('клик по чипу оси открывает модалку с темой Гида', async () => {
    const w = mountConj({ conjAxis: 'present', conjFuture: false })
    await badgeButton(w, 'Presente').trigger('click')
    const dialog = w.find('dialog')
    expect(dialog.exists()).toBe(true)
    // Тема Гида «Presente: dos conjugaciones»: таблица личных форм внутри
    expect(dialog.text()).toContain('Presente')
    expect(dialog.text()).toContain('рабо́таешь')
    expect(dialog.text()).toContain('говори́т')
  })

  it('ось императива ведёт в свою тему Гида', async () => {
    const w = mountConj({ conjAxis: 'impVy', typeAnswer: 'читайте', answerRu: 'чита́йте' })
    await badgeButton(w, 'Imperativo').trigger('click')
    expect(w.find('dialog').text()).toContain('Imperativo')
  })

  it('закрытие модалки возвращает скролл страницы', async () => {
    const w = mountConj({ conjAxis: 'past', typeAnswer: 'работал', answerRu: 'рабо́тал' })
    await badgeButton(w, 'Pasado').trigger('click')
    // Открытие блокирует скролл фона (как на странице Guía)
    expect(document.documentElement.style.overflow).toBe('hidden')
    // Крест в липкой шапке — первая кнопка модалки
    await w.find('dialog').find('button')!.trigger('click')
    expect(document.documentElement.style.overflow).toBe('')
    expect(w.find('dialog').text()).not.toContain('рабо́таешь')
  })
})
