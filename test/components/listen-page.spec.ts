// ============================================================
// listen-page.spec.ts — экран «Escuchar al volante» (/listen,
// зеркало vamos-теста, инверсия языков): показ текста фраз
// (запрос пользователя: «нижнюю часть (текст фраз) не видно на
// мобильном» → «чтобы текст показывался по переключателю в этом
// окне. И можно сделать текст крупнее», повторён для davai):
// 1) по умолчанию текст текущей фразы показывается и крупный
//    (text-xl): listenShowText пусто → true; фаза target —
//    РУССКАЯ фраза (целевой язык davai);
// 2) переключатель «Mostrar el texto» в окне плеера пишет
//    settings.listenShowText; выключили — текст скрыт классом
//    invisible (контейнер ОСТАЁТСЯ в DOM — кнопки не уезжают),
//    включили — вернулся;
// 3) настройка выключена при старте — контейнер в DOM с invisible,
//    переключатель погашен (страница остаётся чистым аудио-плеером).
// Плеер (useListen) мокается: его стейт-машина покрыта
// listen-player.spec.ts — здесь проверяется только экран.
// ============================================================
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import ListenPage from '../../app/pages/listen.vue'
import { resetProgress, useProgress } from '../../app/composables/useProgress'

vi.mock('~/composables/useSpeech', () => ({
  speakRu: vi.fn(() => Promise.resolve()),
  speakEs: vi.fn(() => Promise.resolve()),
  warmUpVoices: vi.fn(),
}))
vi.mock('~/composables/useSound', () => ({
  playChime: vi.fn(() => Promise.resolve()),
}))

const { ITEM } = vi.hoisted(() => ({
  ITEM: {
    templateId: 't1',
    kind: 'aff' as const,
    ru: 'Привет, как дела?',
    es: 'Hola, ¿qué tal?',
  },
}))

vi.mock('~/composables/useListen', async () => {
  const { ref } = await import('vue')
  const queue = ref([ITEM])
  const index = ref(0)
  const phase = ref<'idle' | 'chime' | 'target' | 'recall' | 'native' | 'gap'>('target')
  const playing = ref(true)
  const pattern = ref<'ru-es' | 'ru-only'>('ru-es')
  return {
    buildListenQueue: vi.fn(() => [ITEM]),
    useListen: () => ({
      queue, index, phase, playing, pattern,
      start: vi.fn(), pause: vi.fn(), resume: vi.fn(), skip: vi.fn(), stop: vi.fn(),
    }),
  }
})

/** Подпись фазы («RU»/«ES») — первый <p> текстового блока фразы */
function phaseLabel(w: ReturnType<typeof mount>) {
  return w.findAll('p').find((p) => p.text() === 'RU' || p.text() === 'ES')
}

/** Контейнер текстового блока: всегда в DOM при playing — класс
 *  invisible (visibility:hidden) скрывает содержимое без сдвига
 *  кнопок (запрос пользователя: «кнопки не уезжали») */
function textBlock(w: ReturnType<typeof mount>) {
  return w.find('.min-h-20')
}

/** NuxtLink — автоимпорт Nuxt: вне приложения резолвится с warn */
function mountListen() {
  return mount(ListenPage, {
    global: { components: { NuxtLink: { template: '<a><slot /></a>' } } },
  })
}

describe('Страница «Escuchar al volante»: показ текста фраз', () => {
  beforeEach(() => {
    resetProgress()
  })

  it('по умолчанию текст показывается (RU-фаза), он крупный (text-xl)', async () => {
    const w = mountListen()
    await flushPromises()
    const label = phaseLabel(w)
    expect(label, 'текстового блока фразы нет на экране').toBeTruthy()
    expect(label!.text()).toBe('RU') // фаза target в моке — русский
    expect(w.text()).toContain('Привет, как дела?')
    // «текст крупнее»: сама фраза — text-xl (было text-base)
    const phrase = w.findAll('p').find((p) => p.classes().includes('text-xl'))
    expect(phrase, 'фраза не набрана крупным шрифтом').toBeTruthy()
    expect(phrase!.text()).toBe('Привет, как дела?')
    // переключатель на месте и включён; контейнер видим (без invisible)
    const toggle = w.find('input[type="checkbox"]')
    expect(toggle.exists()).toBe(true)
    expect((toggle.element as HTMLInputElement).checked).toBe(true)
    expect(textBlock(w).classes()).not.toContain('invisible')
    w.unmount()
  })

  it('переключатель пишет listenShowText; выкл — invisible, кнопки на месте', async () => {
    const w = mountListen()
    await flushPromises()
    const toggle = w.find('input[type="checkbox"]')
    await toggle.setValue(false)
    expect(useProgress().progress.value.settings.listenShowText).toBe(false)
    // контейнер ОСТАЁТСЯ в DOM (layout стабилен), содержимое скрыто
    const block = textBlock(w)
    expect(block.exists(), 'контейнер текста выгружен — кнопки уедут').toBe(true)
    expect(block.classes()).toContain('invisible')
    // Skip-кнопки и переключатель никуда не делись
    expect(w.findAll('button[aria-label="Saltar"]').length).toBe(1)
    expect(w.text()).toContain('Mostrar el texto')
    await toggle.setValue(true)
    expect(useProgress().progress.value.settings.listenShowText).toBe(true)
    expect(textBlock(w).classes()).not.toContain('invisible')
    w.unmount()
  })

  it('listenShowText=false при старте — invisible, переключатель погашен', async () => {
    const { setProgressSetting } = useProgress()
    setProgressSetting('listenShowText', false)
    const w = mountListen()
    await flushPromises()
    const block = textBlock(w)
    expect(block.exists()).toBe(true)
    expect(block.classes()).toContain('invisible')
    const toggle = w.find('input[type="checkbox"]')
    expect((toggle.element as HTMLInputElement).checked).toBe(false)
    // плеер при этом жив: кнопка Play/Pause на месте
    const play = w.findAll('button').find((b) => b.attributes('aria-label') === 'Pausa')
    expect(play, 'кнопка плеера пропала вместе с текстом').toBeTruthy()
    w.unmount()
  })
})
