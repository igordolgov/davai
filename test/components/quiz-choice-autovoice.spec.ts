// ============================================================
// test/components/quiz-choice-autovoice.spec.ts — автоозвучка
// правильного ответа в «Test de opciones» (зеркало vamos
// choiceAutoVoice; запрос пользователя: «Добавь автоозвучку
// правильного ответа (по переключателю) в Тест-выбор как в
// Сборке фразы» — settings.choiceAutoVoice, по умолчанию ВКЛ):
// 1) верный ответ (ES → RU) — правильный РУССКИЙ вариант (ударная
//    форма из вариантов) произносится через 0,7 с (граница:
//    600 мс — тихо, 700 мс — голос);
// 2) неверный ответ — правильный вариант тоже произносится
//    («Верный ответ» слышен сразу);
// 3) переключатель ВЫКЛ (settings.choiceAutoVoice = false) — тишина;
// 4) экзамен (strict) — тишина: экзамен измеряет, а не учит;
// 5) ES → RU: испанский текст не озвучивается вовсе (испанская
//    озвучка убрана — прежнее решение), а ДО проверки и подавно —
//    русский ответ подсказывать нельзя;
// 6) аудио-упражнение (без answerRu) — тишина: ответ — это и есть
//    вопрос;
// 7) перемонт до паузы — тишина: таймер гасится при размонтировании.
//
// ОЗВУЧКА ВОПРОСА ДО ВЫБОРА (запрос пользователя: «оранжевые слова
// со значком динамика (новые, сверху) не автоозвучиваются — они
// должны озвучиваться и до выбора и после»; зеркало vamos — там
// звучит испанский вопрос ES → RU, здесь русский RU → ES):
// 8) RU → ES (questionRu — целевое русское слово): звучит при
//    появлении упражнения через 0,5 с (граница: 400 мс — тихо,
//    500 мс — голос);
// 9) RU → ES после ответа: слово звучит ещё раз (и до, и после);
// 10) быстрый выбор до «до»-паузы гасит её — звучит только «после»;
// 11) переключатель ВЫКЛ / экзамен (strict) — слово при появлении
//     тоже не звучит; перемонт до «до»-паузы — тишина.
// ============================================================
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import QuizChoice from '../../app/components/QuizChoice.vue'
import { resetProgress, useProgress } from '../../app/composables/useProgress'

const { speakRuMock } = vi.hoisted(() => ({ speakRuMock: vi.fn() }))
vi.mock('~/composables/useSpeech', () => ({
  speakRu: speakRuMock,
  speechAvailable: () => true,
  unlockSpeech: () => {},
}))

const BASE = {
  questionEs: 'uno',
  options: ['оди́н', 'два́', 'три́', 'четы́ре'],
  answerIndex: 2,
  answerRu: 'три',
} as const

/** RU → ES: вопрос — русское слово (цель), answerEs — испанский
 *  перевод; как wordChoiceExercise(word, …, 'ru-es') */
const RU_ES = {
  questionRu: 'один',
  options: ['uno', 'dos', 'tres', 'cuatro'],
  answerIndex: 2,
  answerEs: 'tres',
} as const

/** Кнопка-вариант с данным текстом (до раскрытия других кнопок нет) */
function optionButton(w: ReturnType<typeof mount>, text: string) {
  const b = w.findAll('button').find((x) => x.text().includes(text))
  expect(b, `вариант «${text}» не найден`).toBeTruthy()
  return b!
}

describe('QuizChoice: автоозвучка правильного ответа', () => {
  beforeEach(() => {
    resetProgress()
    speakRuMock.mockClear()
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('верный ответ (ES → RU): правильный вариант произносится после паузы', async () => {
    const w = mount(QuizChoice, { props: { ...BASE } })
    await optionButton(w, 'три́').trigger('click')
    expect(speakRuMock).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(600)
    expect(speakRuMock).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(100)
    expect(speakRuMock).toHaveBeenCalledTimes(1)
    // ударная форма из вариантов (options[answerIndex]), не answerRu
    expect(speakRuMock).toHaveBeenCalledWith('три́')
  })

  it('неверный ответ: правильный вариант тоже произносится', async () => {
    const w = mount(QuizChoice, { props: { ...BASE } })
    await optionButton(w, 'оди́н').trigger('click')
    await vi.advanceTimersByTimeAsync(700)
    expect(speakRuMock).toHaveBeenCalledTimes(1)
    expect(speakRuMock).toHaveBeenCalledWith('три́')
  })

  it('переключатель ВЫКЛ (settings.choiceAutoVoice = false) — тишина', async () => {
    const { setProgressSetting } = useProgress()
    setProgressSetting('choiceAutoVoice', false)
    const w = mount(QuizChoice, { props: { ...BASE } })
    await optionButton(w, 'три́').trigger('click')
    await vi.advanceTimersByTimeAsync(5000)
    expect(speakRuMock).not.toHaveBeenCalled()
  })

  it('экзамен (strict) — без озвучки: экзамен измеряет, а не учит', async () => {
    const w = mount(QuizChoice, { props: { ...BASE, strict: true } })
    await optionButton(w, 'три́').trigger('click')
    await vi.advanceTimersByTimeAsync(5000)
    expect(speakRuMock).not.toHaveBeenCalled()
  })

  it('ES → RU: до выбора тишина — русский ответ не подсказывается', async () => {
    const w = mount(QuizChoice, { props: { ...BASE } })
    await vi.advanceTimersByTimeAsync(1000)
    expect(speakRuMock).not.toHaveBeenCalled()
  })

  it('RU → ES: русское слово звучит при появлении упражнения (до выбора)', async () => {
    const w = mount(QuizChoice, { props: { ...RU_ES } })
    await vi.advanceTimersByTimeAsync(400)
    expect(speakRuMock).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(100)
    expect(speakRuMock).toHaveBeenCalledTimes(1)
    expect(speakRuMock).toHaveBeenCalledWith('один')
  })

  it('RU → ES: после ответа слово звучит ещё раз (и до, и после)', async () => {
    const w = mount(QuizChoice, { props: { ...RU_ES } })
    await vi.advanceTimersByTimeAsync(500)
    expect(speakRuMock).toHaveBeenCalledTimes(1)
    await optionButton(w, 'tres').trigger('click')
    await vi.advanceTimersByTimeAsync(600)
    expect(speakRuMock).toHaveBeenCalledTimes(1)
    await vi.advanceTimersByTimeAsync(100)
    expect(speakRuMock).toHaveBeenCalledTimes(2)
    expect(speakRuMock).toHaveBeenLastCalledWith('один')
  })

  it('RU → ES: быстрый выбор до «до»-паузы гасит её — без дубля', async () => {
    const w = mount(QuizChoice, { props: { ...RU_ES } })
    await vi.advanceTimersByTimeAsync(100)
    await optionButton(w, 'tres').trigger('click')
    // 500 мс после монта: «до»-таймер сработал бы — погашен
    await vi.advanceTimersByTimeAsync(500)
    expect(speakRuMock).not.toHaveBeenCalled()
    // 700 мс после ответа — «после»-озвучка
    await vi.advanceTimersByTimeAsync(200)
    expect(speakRuMock).toHaveBeenCalledTimes(1)
    expect(speakRuMock).toHaveBeenCalledWith('один')
  })

  it('переключатель ВЫКЛ: слово при появлении тоже не звучит', async () => {
    const { setProgressSetting } = useProgress()
    setProgressSetting('choiceAutoVoice', false)
    const w = mount(QuizChoice, { props: { ...RU_ES } })
    await vi.advanceTimersByTimeAsync(5000)
    expect(speakRuMock).not.toHaveBeenCalled()
  })

  it('экзамен (strict): вопрос при появлении не звучит', async () => {
    const w = mount(QuizChoice, { props: { ...RU_ES, strict: true } })
    await vi.advanceTimersByTimeAsync(5000)
    expect(speakRuMock).not.toHaveBeenCalled()
  })

  it('перемонт до «до»-паузы — таймер погашен, тишина', async () => {
    const w = mount(QuizChoice, { props: { ...RU_ES } })
    await vi.advanceTimersByTimeAsync(100)
    w.unmount()
    await vi.advanceTimersByTimeAsync(5000)
    expect(speakRuMock).not.toHaveBeenCalled()
  })

  it('аудио-упражнение (без answerRu) — тишина: ответ — это и есть вопрос', async () => {
    const w = mount(QuizChoice, {
      props: { options: BASE.options, answerIndex: BASE.answerIndex },
    })
    await optionButton(w, 'три́').trigger('click')
    await vi.advanceTimersByTimeAsync(5000)
    expect(speakRuMock).not.toHaveBeenCalled()
  })

  it('перемонт до паузы — таймер погашен, тишина', async () => {
    const w = mount(QuizChoice, { props: { ...BASE } })
    await optionButton(w, 'три́').trigger('click')
    await vi.advanceTimersByTimeAsync(100)
    w.unmount()
    await vi.advanceTimersByTimeAsync(5000)
    expect(speakRuMock).not.toHaveBeenCalled()
  })
})
