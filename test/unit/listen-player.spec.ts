// ============================================================
// test/unit/listen-player.spec.ts — «Escuchar al volante» (useListen;
// зеркало listen-player.spec.ts vamos, инверсия языков):
// 1) темп плеера из настроек: паузы recall/gap, скорость речи —
//    computed поверх settings.listen* (дефолты 2500/3500/0.92);
// 2) формат ru-only: испанской фазы нет, recall длиннее, индекс
//    сдвигается без фазы 'native' (иначе та же фраза дважды);
// 3) Screen Wake Lock: захват при start/resume, снятие при
//    pause/stop, пере-захват после системного release при возврате
//    на вкладку (visibilitychange);
// 4) полный круг стейт-машины на дефолтных паузах: RU → пауза → ES.
// Речь (speakRu/speakEs) и chime мокаются — проверяется машина.
// ============================================================
// @vitest-environment happy-dom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { defineComponent } from 'vue'
import { mount } from '@vue/test-utils'

vi.mock('../../app/composables/useSpeech', () => ({
  warmUpVoices: vi.fn(),
  speakEs: vi.fn(),
  speakRu: vi.fn(),
}))

vi.mock('../../app/composables/useSound', () => ({
  playChime: vi.fn(() => Promise.resolve()),
}))

import { useListen, type ListenItem } from '../../app/composables/useListen'
import { useProgress } from '../../app/composables/useProgress'
import { speakEs, speakRu } from '../../app/composables/useSpeech'

const items: ListenItem[] = [
  { templateId: 't1', kind: 'aff', es: 'Muchas gracias', ru: 'Большое спасибо' },
  { templateId: 't2', kind: 'aff', es: 'Hasta luego', ru: 'До свидания' },
]

/** onEnd срабатывает сразу — фазы идут друг за другом без речи */
function speakAutoEnd(): void {
  vi.mocked(speakEs).mockImplementation((_t, opts) => {
    opts?.onEnd?.()
    return Promise.resolve()
  })
  vi.mocked(speakRu).mockImplementation((_t, opts) => {
    opts?.onEnd?.()
    return Promise.resolve()
  })
}

/**
 * useListen вешает visibilitychange в onMounted — вне компонента
 * он не регистрируется, поэтому композабл вызывается внутри mount()
 */
function setupListen() {
  let api!: ReturnType<typeof useListen>
  const Comp = defineComponent({
    setup() {
      api = useListen()
      return () => null
    },
  })
  const w = mount(Comp)
  active = w
  return { api }
}

/** Мок Screen Wake Lock API (happy-dom его не знает) */
function installWakeLock() {
  const release = vi.fn(() => Promise.resolve())
  const sentinel = { release, addEventListener: vi.fn() }
  const request = vi.fn(() => Promise.resolve(sentinel))
  Object.defineProperty(navigator, 'wakeLock', {
    value: { request },
    configurable: true,
  })
  return { release, request, sentinel }
}

let active: { unmount: () => void } | null = null

beforeEach(() => {
  vi.useFakeTimers()
  vi.clearAllMocks()
  // Общий стейт useProgress между тестами — сбрасываем настройки
  const { progress } = useProgress()
  progress.value.settings = {}
})

afterEach(() => {
  active?.unmount()
  active = null
  vi.useRealTimers()
  delete (navigator as unknown as { wakeLock?: unknown }).wakeLock
})

describe('useListen: темп плеера из настроек', () => {
  it('дефолты: recall 2500, gap 3500, rate 0.92, формат ru-es', () => {
    const { api } = setupListen()
    expect(api.recallPauseMs.value).toBe(2500)
    expect(api.gapPauseMs.value).toBe(3500)
    expect(api.speechRate.value).toBe(0.92)
    expect(api.pattern.value).toBe('ru-es')
  })

  it('настройки применяются на лету (computed поверх settings.listen*)', () => {
    const { api } = setupListen()
    const { progress } = useProgress()
    progress.value.settings = { listenRecallMs: 4000, listenGapMs: 5000, listenRate: 0.85 }
    expect(api.recallPauseMs.value).toBe(4000)
    expect(api.gapPauseMs.value).toBe(5000)
    expect(api.speechRate.value).toBe(0.85)
    expect(api.pattern.value).toBe('ru-es')
  })

  it('скорость речи доходит до speakRu/speakEs (rate)', async () => {
    const { progress } = useProgress()
    progress.value.settings = { listenRate: 0.85 }
    speakAutoEnd()
    const { api } = setupListen()
    api.start(items)
    await Promise.resolve()
    // Изучаемая фраза — РУССКАЯ, звучит первой (инверсия vamos)
    expect(vi.mocked(speakRu)).toHaveBeenCalledWith(
      'Большое спасибо',
      expect.objectContaining({ immediate: true, rate: 0.85 }),
    )
    vi.advanceTimersByTime(2500) // recall-пауза → native
    // Перевод — испанский
    expect(vi.mocked(speakEs)).toHaveBeenCalledWith(
      'Muchas gracias',
      expect.objectContaining({ immediate: true, rate: 0.85 }),
    )
  })
})

describe('useListen: формат ru-only (без перевода)', () => {
  it('recall длиннее без настройки: минимум 4000 мс', () => {
    const { api } = setupListen()
    const { progress } = useProgress()
    progress.value.settings = { listenPattern: 'ru-only' }
    expect(api.recallPauseMs.value).toBe(4000)
    // Явная настройка выше минимума — уважается
    progress.value.settings = { listenPattern: 'ru-only', listenRecallMs: 6000 }
    expect(api.recallPauseMs.value).toBe(6000)
    // Явная настройка ниже минимума — поднимается до 4000
    progress.value.settings = { listenPattern: 'ru-only', listenRecallMs: 1500 }
    expect(api.recallPauseMs.value).toBe(4000)
  })

  it('испанской фазы нет: recall → сразу gap со сдвигом индекса', async () => {
    const { progress } = useProgress()
    progress.value.settings = { listenPattern: 'ru-only' }
    speakAutoEnd()
    const { api } = setupListen()
    api.start(items)
    await Promise.resolve()
    expect(api.phase.value).toBe('recall')
    vi.advanceTimersByTime(4000)
    // ES не звучала вовсе, индекс перешёл на следующую фразу,
    // пошла пауза между фразами
    expect(vi.mocked(speakEs)).not.toHaveBeenCalled()
    expect(api.index.value).toBe(1)
    expect(api.phase.value).toBe('gap')
    vi.advanceTimersByTime(3500)
    await Promise.resolve()
    // Вторая фраза — снова только RU
    expect(vi.mocked(speakRu)).toHaveBeenCalledTimes(2)
    expect(vi.mocked(speakRu)).toHaveBeenLastCalledWith(
      'До свидания',
      expect.objectContaining({ rate: 0.92 }),
    )
    expect(vi.mocked(speakEs)).not.toHaveBeenCalled()
  })
})

describe('useListen: стейт-машина на дефолтных паузах (ru-es)', () => {
  it('полный круг: RU → 2500 → ES → сдвиг → gap 3500 → chime → следующая', async () => {
    speakAutoEnd()
    const { api } = setupListen()
    api.start(items)
    await Promise.resolve()
    expect(api.phase.value).toBe('recall')
    vi.advanceTimersByTime(2499)
    expect(api.phase.value).toBe('recall') // ещё пауза
    vi.advanceTimersByTime(1)
    // recall-таймер сработал → native; ES в моке закончилась мгновенно
    // (onEnd синхронный) → фаза уже ускакала в gap со сдвигом индекса
    expect(vi.mocked(speakEs)).toHaveBeenCalledWith('Muchas gracias', expect.anything())
    expect(api.index.value).toBe(1)
    expect(api.phase.value).toBe('gap')
    vi.advanceTimersByTime(3499)
    expect(api.phase.value).toBe('gap')
    vi.advanceTimersByTime(1)
    await Promise.resolve()
    // chime → target второй фразы; RU-мок синхронный, поэтому к моменту
    // проверки фаза уже в её recall-паузе — главное, что круг замкнулся
    expect(api.phase.value).toBe('recall')
    expect(vi.mocked(speakRu)).toHaveBeenLastCalledWith('До свидания', expect.anything())
  })

  it('pause на recall-паузе её отменяет (gen-защита), resume начинает с chime', async () => {
    speakAutoEnd()
    const { api } = setupListen()
    api.start(items)
    await Promise.resolve()
    expect(api.phase.value).toBe('recall')
    api.pause()
    vi.advanceTimersByTime(10_000)
    expect(api.phase.value).toBe('recall') // стоит на месте
    api.resume()
    await Promise.resolve()
    // chime → target; RU-мок синхронный — к моменту проверки фаза
    // уже в recall — позиция та же, плеер снова идёт
    expect(api.playing.value).toBe(true)
    expect(api.phase.value).toBe('recall')
    expect(api.index.value).toBe(0) // позиция не потеряна
  })
})

describe('useListen: Screen Wake Lock', () => {
  it('захват при start, снятие при pause, повторный захват при resume, снятие при stop', async () => {
    const wl = installWakeLock()
    speakAutoEnd()
    const { api } = setupListen()
    api.start(items)
    await Promise.resolve()
    await Promise.resolve()
    expect(wl.request).toHaveBeenCalledWith('screen')
    api.pause()
    expect(wl.release).toHaveBeenCalledTimes(1)
    api.resume()
    await Promise.resolve()
    await Promise.resolve()
    expect(wl.request).toHaveBeenCalledTimes(2)
    api.stop()
    expect(wl.release).toHaveBeenCalledTimes(2)
  })

  it('система сняла лок (release) — при возврате на вкладку пере-захват', async () => {
    const wl = installWakeLock()
    speakAutoEnd()
    const { api } = setupListen()
    api.start(items)
    await Promise.resolve()
    await Promise.resolve()
    expect(wl.request).toHaveBeenCalledTimes(1)
    // Система сняла лок — слушатель 'release' сбросил ref
    const releaseCb = wl.sentinel.addEventListener.mock.calls.find(
      ([t]) => t === 'release',
    )?.[1] as () => void
    releaseCb()
    // Вернулись на вкладку, плеер играет — лок должен вернуться
    Object.defineProperty(document, 'hidden', { value: false, configurable: true })
    document.dispatchEvent(new Event('visibilitychange'))
    await Promise.resolve()
    await Promise.resolve()
    expect(wl.request).toHaveBeenCalledTimes(2)
  })

  it('уход с вкладки ставит плеер на паузу (проверка сохранённого поведения)', async () => {
    installWakeLock()
    speakAutoEnd()
    const { api } = setupListen()
    api.start(items)
    await Promise.resolve()
    expect(api.playing.value).toBe(true)
    Object.defineProperty(document, 'hidden', { value: true, configurable: true })
    document.dispatchEvent(new Event('visibilitychange'))
    expect(api.playing.value).toBe(false)
    Object.defineProperty(document, 'hidden', { value: false, configurable: true })
    document.dispatchEvent(new Event('visibilitychange'))
    // Не играет — пере-захвата быть не должно
    expect(api.playing.value).toBe(false)
  })
})
