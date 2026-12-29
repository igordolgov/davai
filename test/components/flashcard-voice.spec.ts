// ============================================================
// test/components/flashcard-voice.spec.ts — переключатель озвучки
// в «Tarjetas» (зеркало vamos cardAutoVoice; запрос пользователя:
// «В Карточках добавь переключатель отключения озвучивания»):
// 1) по умолчанию переворот произносит русское слово (в жесте клика);
// 2) autoVoice=false — тишина при перевороте, значок озвучки
//    на обороте остаётся (SpeakButton на месте);
// 3) на странице «Tarjetas» (review.vue) переключатель в меню
//    пишет настройку, в шапке сессии — значок с aria-pressed,
//    состояние доезжает до Flashcard (:auto-voice).
// ============================================================
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import Flashcard from '../../app/components/Flashcard.vue'
import Review from '../../app/pages/review.vue'
import { resetProgress, useProgress } from '../../app/composables/useProgress'

const { speakRuMock } = vi.hoisted(() => ({ speakRuMock: vi.fn() }))
vi.mock('~/composables/useSpeech', () => ({
  speakRu: speakRuMock,
  speechAvailable: () => true,
  unlockSpeech: () => {},
}))

const WORD = {
  id: 'n-semya',
  es: 'la familia',
  ru: 'семья',
  pos: 'noun' as const,
  gender: 'f' as const,
  lesson: 3,
  nounClass: 'family',
}

/** Страница «Tarjetas»: useRouter — авто-импорт Nuxt, в тестах
 *  подкладываем глобальную заглушку до монтирования */
function mountReview() {
  ;(globalThis as unknown as Record<string, unknown>).useRouter = () => ({ push: vi.fn() })
  return mount(Review, { global: { stubs: { EmptyState: true } } })
}

describe('Flashcard: озвучка при перевороте по переключателю', () => {
  it('по умолчанию переворот произносит русское слово', async () => {
    const w = mount(Flashcard, { props: { word: WORD } })
    expect(speakRuMock).not.toHaveBeenCalled()
    await w.find('[role="button"]').trigger('click')
    expect(speakRuMock).toHaveBeenCalledTimes(1)
    expect(speakRuMock).toHaveBeenCalledWith('семья')
  })

  it('autoVoice=false — переворот молчит, значок озвучки в транскрипции на месте', async () => {
    const w = mount(Flashcard, { props: { word: WORD, autoVoice: false } })
    // лицо: транскрипция со своим значком озвучки — ручной путь
    // послушать слово до переворота
    expect(w.findComponent({ name: 'RuTranscription' }).exists()).toBe(true)
    await w.find('[role="button"]').trigger('click')
    expect(speakRuMock).not.toHaveBeenCalled()
    // оборот: перевод на месте
    expect(w.text()).toContain('la familia')
  })
})

describe('Страница «Tarjetas»: переключатель озвучки', () => {
  beforeEach(() => {
    resetProgress()
    speakRuMock.mockClear()
  })

  it('в меню есть переключатель «Pronunciar las tarjetas»; клик пишет настройку', async () => {
    const w = mountReview()
    await flushPromises()
    const label = w.findAll('label').find((l) => l.text().includes('Pronunciar las tarjetas'))
    expect(label, 'переключатель озвучки в меню не найден').toBeTruthy()
    const input = label!.find('input[type="checkbox"]')
    // по умолчанию включена
    expect((input.element as HTMLInputElement).checked).toBe(true)
    await input.setValue(false)
    expect(useProgress().progress.value.settings.cardAutoVoice).toBe(false)
    await input.setValue(true)
    expect(useProgress().progress.value.settings.cardAutoVoice).toBe(true)
  })

  it('в шапке сессии — значок-переключатель (aria-pressed), состояние доезжает до Flashcard', async () => {
    // выученное слово с просроченной карточкой — сессия стартует
    const p = useProgress().progress.value
    p.words['n-semya'] = { correct: 3, wrong: 0, knownAt: 1 }
    p.srs = { 'n-semya': { box: 1, due: Date.now() - 1000 } }
    const w = mountReview()
    await flushPromises()
    const start = w.findAll('button').find((b) => b.text().includes('Repasar'))
    expect(start, 'кнопка «Repasar» не найдена').toBeTruthy()
    await start!.trigger('click')
    const iconBtn = w
      .findAll('button')
      .find((b) => b.attributes('aria-label') === 'Pronunciar las tarjetas')
    expect(iconBtn, 'значок-переключатель в шапке сессии не найден').toBeTruthy()
    expect(iconBtn!.attributes('aria-pressed')).toBe('true')
    // выключили — настройка поменялась и aria перерисовалась
    await iconBtn!.trigger('click')
    expect(iconBtn!.attributes('aria-pressed')).toBe('false')
    expect(useProgress().progress.value.settings.cardAutoVoice).toBe(false)
    // Flashcard получил autoVoice=false: переворот молчит
    await w.find('[role="button"]').trigger('click')
    expect(speakRuMock).not.toHaveBeenCalled()
  })
})
