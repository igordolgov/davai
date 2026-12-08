// ============================================================
// test/components/quiz-say.spec.ts — «Di la frase» (QuizSay.vue,
// зеркало vamos): микрофон ru-RU + нечёткая сверка + подсветка
// слов + самооценка «Cuenta como correcta» + запасной ввод
// кириллицей (Firefox). Web Speech API mocked.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import QuizSay from '../../app/components/QuizSay.vue'
import { applySpeechOutcome, resetProgress } from '../../app/composables/useProgress'
import type { SpeechRecognitionLike } from '../../app/composables/useSpeechRecognition'

class MockRecognition implements SpeechRecognitionLike {
  static instances: MockRecognition[] = []
  lang = ''
  continuous = false
  interimResults = false
  maxAlternatives = 1
  onresult: ((e: unknown) => void) | null = null
  onerror: ((e: { error: string }) => void) | null = null
  onend: (() => void) | null = null
  started = false

  constructor() {
    MockRecognition.instances.push(this)
  }

  start() {
    this.started = true
  }

  stop() {
    this.onend?.()
  }

  abort() {
    this.onend?.()
  }

  say(text: string) {
    const item = Object.assign([{ transcript: text }], { isFinal: true, length: 1 })
    const results = Object.assign([item], { length: 1 })
    this.onresult?.({ resultIndex: 0, results })
  }

  fail(code: string) {
    this.onerror?.({ error: code })
  }
}

function defineMock() {
  Object.defineProperty(window, 'webkitSpeechRecognition', {
    value: MockRecognition,
    configurable: true,
    writable: true,
  })
}

const BASE = {
  questionEs: 'Trabajo',
  answerRu: 'Я работаю',
  typeAnswer: 'я работаю',
} as const

async function pressMic(w: ReturnType<typeof mount>) {
  await w.findAll('button').find((b) => b.text().includes('Di la frase'))!.trigger('click')
}

describe('QuizSay: «Di la frase»', () => {
  beforeEach(() => {
    MockRecognition.instances = []
    try {
      delete (window as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition
    } catch {
      // нет такого свойства — не страшно
    }
  })

  afterEach(() => {
    try {
      delete (window as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition
    } catch {
      // уже удалено
    }
  })

  it('без Web Speech API (Firefox): поле ввода сразу, микрофона нет', () => {
    const w = mount(QuizSay, { props: { ...BASE } })
    expect(w.text()).not.toContain('Di la frase')
    expect(w.text()).toContain('El micrófono no está disponible')
    expect(w.find('input').exists()).toBe(true)
    expect(w.text()).toContain('Dilo en ruso')
    expect(w.text()).toContain('Trabajo')
  })

  it('с API: микрофон есть, клик запускает распознавание (ru-RU)', async () => {
    defineMock()
    const w = mount(QuizSay, { props: { ...BASE } })
    await pressMic(w)
    expect(MockRecognition.instances.length).toBe(1)
    expect(MockRecognition.instances[0]!.started).toBe(true)
    expect(MockRecognition.instances[0]!.lang).toBe('ru-RU')
    expect(w.text()).toContain('Parar')
  })

  it('верная фраза: spoken ДО answered, ✓ и эталон с транскрипцией', async () => {
    defineMock()
    const w = mount(QuizSay, { props: { ...BASE } })
    await pressMic(w)
    MockRecognition.instances[0]!.say('Я работаю.')
    await w.vm.$nextTick()
    const emitted = w.emitted()
    expect(emitted.spoken).toBeTruthy()
    expect(emitted.answered?.[0]).toEqual([true])
    expect(Object.keys(emitted).indexOf('spoken'))
      .toBeLessThan(Object.keys(emitted).indexOf('answered'))
    expect(w.text()).toContain('Я работаю')
  })

  it('alt-порядок слов шаблона тоже принят', async () => {
    defineMock()
    const w = mount(QuizSay, {
      props: { ...BASE, altAnswers: ['работаю я'] },
    })
    await pressMic(w)
    MockRecognition.instances[0]!.say('Работаю я')
    await w.vm.$nextTick()
    expect(w.emitted('answered')?.[0]).toEqual([true])
  })

  it('неверная фраза: подсветка слов + Repetir / Cuenta como correcta / Mostrar', async () => {
    defineMock()
    const w = mount(QuizSay, { props: { ...BASE } })
    await pressMic(w)
    MockRecognition.instances[0]!.say('Я читаю')
    await w.vm.$nextTick()
    expect(w.emitted('answered')).toBeUndefined()
    expect(w.emitted('spoken')).toBeUndefined()
    expect(w.text()).toContain('Reconocido')
    expect(w.text()).toContain('Я читаю')
    const classes = w.findAll('span').map((s) => s.classes())
    expect(classes.some((c) => c.includes('text-error'))).toBe(true)
    const retry = w.findAll('button').find((b) => b.text().includes('Repetir'))
    const accept = w.findAll('button').find((b) => b.text().includes('Cuenta como correcta'))
    const show = w.findAll('button').find((b) => b.text().includes('Mostrar respuesta'))
    expect(retry).toBeTruthy()
    expect(accept).toBeTruthy()
    expect(show).toBeTruthy()
    await retry!.trigger('click')
    expect(MockRecognition.instances.length).toBe(2)
    expect(MockRecognition.instances[1]!.started).toBe(true)
  })

  it('«Cuenta como correcta»: spoken + answered(true)', async () => {
    defineMock()
    const w = mount(QuizSay, { props: { ...BASE } })
    await pressMic(w)
    MockRecognition.instances[0]!.say('Я читаю')
    await w.vm.$nextTick()
    const accept = w.findAll('button').find((b) => b.text().includes('Cuenta como correcta'))!
    await accept.trigger('click')
    const emitted = w.emitted()
    expect(emitted.answered?.[0]).toEqual([true])
    expect(emitted.spoken).toBeTruthy()
    expect(Object.keys(emitted).indexOf('spoken'))
      .toBeLessThan(Object.keys(emitted).indexOf('answered'))
  })

  it('«Mostrar respuesta»: answered(false), без «spoken»', async () => {
    defineMock()
    const w = mount(QuizSay, { props: { ...BASE } })
    await pressMic(w)
    MockRecognition.instances[0]!.say('Я читаю')
    await w.vm.$nextTick()
    const show = w.findAll('button').find((b) => b.text().includes('Mostrar respuesta'))!
    await show.trigger('click')
    expect(w.emitted('answered')?.[0]).toEqual([false])
    expect(w.emitted('spoken')).toBeUndefined()
  })

  it('no-speech → поясняющая строка', async () => {
    defineMock()
    const w = mount(QuizSay, { props: { ...BASE } })
    await pressMic(w)
    MockRecognition.instances[0]!.fail('no-speech')
    await w.vm.$nextTick()
    expect(w.text()).toContain('No se ha oído la frase')
  })

  it('запасной путь: переключение на клавиатуру и верный набор', async () => {
    defineMock()
    const w = mount(QuizSay, { props: { ...BASE } })
    const sw = w.findAll('button').find((b) => b.text().includes('Escribir la respuesta'))!
    await sw.trigger('click')
    const input = w.find('input')
    expect(input.exists()).toBe(true)
    await input.setValue('я работаю')
    await w.findAll('button').find((b) => b.text().includes('Comprobar'))!.trigger('click')
    expect(w.emitted('answered')?.[0]).toEqual([true])
    expect(w.emitted('spoken')).toBeUndefined()
  })

  it('запасной путь: неверный набор — answered(false) и показ ответа', async () => {
    defineMock()
    const w = mount(QuizSay, { props: { ...BASE } })
    await w.findAll('button').find((b) => b.text().includes('Escribir la respuesta'))!.trigger('click')
    await w.find('input').setValue('я читаю')
    await w.findAll('button').find((b) => b.text().includes('Comprobar'))!.trigger('click')
    expect(w.emitted('answered')?.[0]).toEqual([false])
    expect(w.text()).toContain('Я работаю')
  })
})

// ============================================================
// Шкала говорения: полоса прогресса в карточке «Di la frase».
// Прогресс — модульное состояние useProgress: в начале каждого
// теста сбрасываем resetProgress() и при необходимости засеиваем
// экспортированным applySpeechOutcome.
// ============================================================
describe('QuizSay: шкала говорения', () => {
  beforeEach(() => {
    MockRecognition.instances = []
    resetProgress()
    try {
      delete (window as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition
      delete (window as { speechSynthesis?: unknown }).speechSynthesis
    } catch {
      // нет такого свойства — не страшно
    }
  })

  afterEach(() => {
    try {
      delete (window as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition
      delete (window as { speechSynthesis?: unknown }).speechSynthesis
    } catch {
      // уже удалено
    }
  })

  it('полоса шкалы видна: «Habla», уровень «Calentamiento», 0%', () => {
    const w = mount(QuizSay, { props: { ...BASE } })
    expect(w.text()).toContain('Habla')
    expect(w.text()).toContain('Calentamiento')
    expect(w.find('.tabular-nums').text()).toBe('0%')
    // пилюли дельты нет, пока ничего не отвечено
    expect(w.find('.speech-meter-pill').exists()).toBe(false)
  })

  it('верно сам, без эталона: пилюля +3%, шкала 3%', async () => {
    defineMock()
    const w = mount(QuizSay, { props: { ...BASE } })
    await pressMic(w)
    MockRecognition.instances[0]!.say('Я работаю')
    await w.vm.$nextTick()
    expect(w.find('.speech-meter-pill').text()).toBe('+3%')
    expect(w.find('.tabular-nums').text()).toBe('3%')
  })

  it('повтор за эталоном (клик по озвучке до речи): пилюля +1%', async () => {
    Object.defineProperty(window, 'speechSynthesis', {
      // голос в списке — speakRu не ждёт загрузку голосов 2 с
      value: { getVoices: () => [{ lang: 'ru-RU' }], addEventListener: () => {}, cancel: () => {}, speak: () => {} },
      configurable: true,
    })
    defineMock()
    const w = mount(QuizSay, { props: { ...BASE } })
    await w.vm.$nextTick() // SpeakButton внутри RuTranscription — после onMounted
    const refBtn = w.findAll('button').find((b) => b.attributes('aria-label') === 'Escuchar')
    expect(refBtn).toBeTruthy()
    await refBtn!.trigger('click')
    await pressMic(w)
    MockRecognition.instances[0]!.say('Я работаю')
    await w.vm.$nextTick()
    expect(w.find('.speech-meter-pill').text()).toBe('+1%')
    expect(w.find('.tabular-nums').text()).toBe('1%')
  })

  it('«Cuenta como correcta» после неверной попытки: +1% (голос был)', async () => {
    defineMock()
    const w = mount(QuizSay, { props: { ...BASE } })
    await pressMic(w)
    MockRecognition.instances[0]!.say('Я читаю')
    await w.vm.$nextTick()
    await w.findAll('button').find((b) => b.text().includes('Cuenta como correcta'))!.trigger('click')
    await w.vm.$nextTick()
    expect(w.find('.speech-meter-pill').text()).toBe('+1%')
  })

  it('«Mostrar respuesta» после неверной попытки: −1% (работаю мимо)', async () => {
    // Засеиваем шкалу выше нуля — иначе штраф уткнётся в пол (delta 0)
    applySpeechOutcome({ kind: 'spoken', listened: false })
    applySpeechOutcome({ kind: 'spoken', listened: false }) // 3 + 3 = 6
    defineMock()
    const w = mount(QuizSay, { props: { ...BASE } })
    await pressMic(w)
    MockRecognition.instances[0]!.say('Я читаю') // «работаю» не распознан
    await w.vm.$nextTick()
    await w.findAll('button').find((b) => b.text().includes('Mostrar respuesta'))!.trigger('click')
    await w.vm.$nextTick()
    expect(w.find('.speech-meter-pill').text()).toBe('-1%')
    expect(w.find('.tabular-nums').text()).toBe('5%')
  })

  it('запасной путь: верный набор — +1%, неверный — −1% по неверным словам', async () => {
    applySpeechOutcome({ kind: 'spoken', listened: false })
    applySpeechOutcome({ kind: 'spoken', listened: false }) // 6
    defineMock()
    const w = mount(QuizSay, { props: { ...BASE } })
    await w.findAll('button').find((b) => b.text().includes('Escribir la respuesta'))!.trigger('click')
    await w.find('input').setValue('я читаю')
    await w.findAll('button').find((b) => b.text().includes('Comprobar'))!.trigger('click')
    await w.vm.$nextTick()
    expect(w.find('.speech-meter-pill').text()).toBe('-1%')
    expect(w.find('.tabular-nums').text()).toBe('5%')
  })
})
