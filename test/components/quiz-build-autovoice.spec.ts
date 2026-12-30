// ============================================================
// test/components/quiz-build-autovoice.spec.ts — автоозвучка верной
// собранной фразы в «Construir frases» (зеркало vamos buildAutoVoice;
// запрос пользователя: «в Конструкторе нет озвучивания верной
// собранной фразы (через 3 секунды) как в других режимах (по
// переключателю)»):
// 1) верная сборка — фраза произносится целиком через 3 с (по-русски,
//    без ударений);
// 2) переключатель ВЫКЛ (settings.buildAutoVoice = false) — тишина;
// 3) экзамен (strict) — тишина: экзамен измеряет, а не учит;
// 4) неверная сборка — без озвучки.
// ============================================================
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import QuizBuild from '../../app/components/QuizBuild.vue'
import { resetProgress, useProgress } from '../../app/composables/useProgress'

const { speakRuMock } = vi.hoisted(() => ({ speakRuMock: vi.fn() }))
vi.mock('~/composables/useSpeech', () => ({
  speakRu: speakRuMock,
  speechAvailable: () => true,
  unlockSpeech: () => {},
}))

const BASE = {
  tiles: ['читаю', 'книгу', 'Я'],
  answerTiles: ['Я', 'читаю', 'книгу'],
  hint: 'Leo un libro',
  tileWords: { читаю: 'verb', книгу: 'noun', Я: 'pronoun' },
} as const

/** Собрать верную фразу и нажать «Comprobar» */
async function buildCorrect(w: ReturnType<typeof mount>) {
  const pool = w.findAll('button.word-tile')
  // порядок ответа: Я → читаю → книгу (индексы пула 2, 0, 1)
  await pool[2]!.trigger('click')
  await pool[0]!.trigger('click')
  await pool[1]!.trigger('click')
  const check = w.findAll('button').find((b) => b.text().includes('Comprobar'))
  expect(check, 'кнопка «Comprobar» не найдена').toBeTruthy()
  await check!.trigger('click')
}

describe('QuizBuild: автоозвучка верной собранной фразы', () => {
  beforeEach(() => {
    resetProgress()
    speakRuMock.mockClear()
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('верная сборка: через 0,5 с фраза произносится целиком (без ударений) — снижение паузы 3 с → 0,5 с (зеркало vamos cf19ec1); проверяем ГРАНИЦУ: 400 мс — тихо, 500 мс — голос', async () => {
    const w = mount(QuizBuild, { props: { ...BASE } })
    await buildCorrect(w)
    expect(speakRuMock).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(400)
    expect(speakRuMock).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(100)
    expect(speakRuMock).toHaveBeenCalledTimes(1)
    expect(speakRuMock).toHaveBeenCalledWith('Я читаю книгу')
  })

  it('переключатель ВЫКЛ (settings.buildAutoVoice = false) — тишина', async () => {
    const { setProgressSetting } = useProgress()
    setProgressSetting('buildAutoVoice', false)
    const w = mount(QuizBuild, { props: { ...BASE } })
    await buildCorrect(w)
    await vi.advanceTimersByTimeAsync(5000)
    expect(speakRuMock).not.toHaveBeenCalled()
  })

  it('экзамен (strict) — без озвучки: экзамен измеряет, а не учит', async () => {
    const w = mount(QuizBuild, { props: { ...BASE, strict: true } })
    await buildCorrect(w)
    await vi.advanceTimersByTimeAsync(5000)
    expect(speakRuMock).not.toHaveBeenCalled()
  })

  it('неверная сборка — без озвучки', async () => {
    const w = mount(QuizBuild, { props: { ...BASE } })
    await w.findAll('button.word-tile')[0]!.trigger('click') // читаю первым — неверно
    await w.findAll('button.word-tile')[2]!.trigger('click')
    await w.findAll('button.word-tile')[1]!.trigger('click')
    const check = w.findAll('button').find((b) => b.text().includes('Comprobar'))
    await check!.trigger('click')
    await vi.advanceTimersByTimeAsync(5000)
    expect(speakRuMock).not.toHaveBeenCalled()
  })
})
