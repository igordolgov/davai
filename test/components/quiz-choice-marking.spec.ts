// ============================================================
// test/components/quiz-choice-marking.spec.ts — ЗЕРКАЛО vamos
// для «Test de opciones» (запрос пользователя: «перепутаны слова,
// которые должны озвучиваться сначала (перед выбором); эти слова
// в vamos оранжевые и имеют иконку динамика — в davai всё
// наоборот»).
//
// В vamos оранжевый заголовок с 🔊 — вопрос на ЦЕЛЕВОМ языке
// (испанский): новое слово, звучит до и после выбора. В davai
// цель — русский, поэтому:
// 1) RU → ES (questionRu — новое РУССКОЕ слово): заголовок
//    оранжевый (text-primary) со значком 🔊 РЯДОМ уже ДО выбора;
//    клик по 🔊 произносит слово (произношение перевод не
//    подсказывает);
// 2) ES → RU (questionEs — знакомый испанский): вопрос серый
//    (text-base-content/60), без text-primary и без своего 🔊 —
//    транскрипция с 🔊 стоит в слоте ПРАВИЛЬНОГО русского ответа,
//    невидимом до проверки и видимом после (существующее
//    поведение слота).
// ============================================================
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import QuizChoice from '../../app/components/QuizChoice.vue'
import { resetProgress } from '../../app/composables/useProgress'

const { speakRuMock } = vi.hoisted(() => ({ speakRuMock: vi.fn() }))
vi.mock('~/composables/useSpeech', () => ({
  speakRu: speakRuMock,
  speechAvailable: () => true,
  unlockSpeech: () => {},
}))

/** ES → RU: вопрос — знакомый испанский, ответ — русский (цель) */
const BASE = {
  questionEs: 'uno',
  options: ['оди́н', 'два́', 'три́', 'четы́ре'],
  answerIndex: 2,
  answerRu: 'три',
} as const

/** RU → ES: вопрос — новое русское слово (цель), как
 *  wordChoiceExercise(word, …, 'ru-es') */
const RU_ES = {
  questionRu: 'один',
  options: ['uno', 'dos', 'tres', 'cuatro'],
  answerIndex: 2,
  answerEs: 'tres',
} as const

/** Кнопка-вариант с данным текстом */
function optionButton(w: ReturnType<typeof mount>, text: string) {
  const b = w.findAll('button').find((x) => x.text().includes(text))
  expect(b, `вариант «${text}» не найден`).toBeTruthy()
  return b!
}

/** Кнопки озвучки (SpeakButton: title=«Escuchar») — у вариантов
 *  кнопок title нет, так что фильтр ловит только значки 🔊 */
function speakButtons(w: ReturnType<typeof mount>) {
  return w.findAll('button').filter((b) => b.attributes('title') === 'Escuchar')
}

describe('QuizChoice: оранжевый + 🔊 — на новом русском слове (зеркало vamos)', () => {
  beforeEach(() => {
    resetProgress()
    speakRuMock.mockClear()
  })

  it('RU → ES: русский вопрос — оранжевый заголовок с 🔊 уже ДО выбора', async () => {
    const w = mount(QuizChoice, { props: { ...RU_ES } })
    await flushPromises()
    const h2 = w.find('h2')
    expect(h2.exists()).toBe(true)
    expect(h2.classes()).toContain('text-primary')
    expect(h2.text()).toContain('один')
    // один 🔊 — рядом с вопросом; транскрипции до проверки нет
    expect(speakButtons(w).length).toBe(1)
    await speakButtons(w)[0]!.trigger('click')
    expect(speakRuMock).toHaveBeenCalledWith('один')
    // после проверки 🔊 остаётся у вопроса + появляется у транскрипции
    await optionButton(w, 'tres').trigger('click')
    await flushPromises()
    expect(speakButtons(w).length).toBe(2)
  })

  it('ES → RU: испанский вопрос — серый, без text-primary и без своего 🔊', async () => {
    const w = mount(QuizChoice, { props: { ...BASE } })
    await flushPromises()
    // оранжевого заголовка нет вовсе — вопрос теперь <p>
    expect(w.find('h2').exists()).toBe(false)
    const q = w.findAll('p').find((p) => p.text().includes('uno'))
    expect(q, 'вопрос «uno» не найден').toBeTruthy()
    expect(q!.classes()).toContain('text-base-content/60')
    expect(q!.classes()).not.toContain('text-primary')
    // транскрипция с 🔊 — в невидимом слоте русского ответа:
    // до проверки не показывается и места не занимать нельзя
    const slot = w.find('.min-h-10')
    expect(slot.exists()).toBe(true)
    expect(slot.classes()).toContain('invisible')
    expect(speakButtons(w).length).toBe(1)
  })

  it('ES → RU: 🔊 у русского ответа виден и звучит только ПОСЛЕ проверки', async () => {
    const w = mount(QuizChoice, { props: { ...BASE } })
    await flushPromises()
    await optionButton(w, 'три́').trigger('click')
    await flushPromises()
    // слот раскрылся
    expect(w.find('.min-h-10').classes()).not.toContain('invisible')
    // 🔊 один — у транскрипции русского ответа
    const spk = speakButtons(w)
    expect(spk.length).toBe(1)
    await spk[0]!.trigger('click')
    expect(speakRuMock).toHaveBeenCalledWith('три́')
  })
})
