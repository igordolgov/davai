// ============================================================
// test/components/quiz-build-speech.spec.ts — микрофон «Di la frase»
// в QuizBuild DAVAI (Web Speech API, mocked, ru-RU):
// 1) без API (Firefox) кнопки нет;
// 2) с API клик запускает распознавание («Parar»);
// 3) верная фраза → answered(true) + «¡Correcto!»;
// 4) неверная → answered НЕ эмитится, «Reconocido …» + «Repetir»;
// 5) no-speech / not-allowed → поясняющие строки;
// 6) в поэтапном режиме микрофона нет.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import QuizBuild from '../../app/components/QuizBuild.vue'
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

  /** Реальный движок после stop()/abort() всегда шлёт onend */
  stop() {
    this.onend?.()
  }

  abort() {
    this.onend?.()
  }

  /** Симуляция финального результата движка */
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
  tiles: ['я', 'работаю', 'сегодня', 'дом', 'читаю'],
  answerTiles: ['я', 'работаю'],
  hint: 'Trabajo',
} as const

describe('QuizBuild DAVAI: микрофон «Di la frase»', () => {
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

  it('без Web Speech API (Firefox) кнопки микрофона нет', () => {
    const w = mount(QuizBuild, { props: { ...BASE } })
    expect(w.text()).not.toContain('Di la frase')
  })

  it('с API кнопка есть; клик запускает распознавание («Parar»)', async () => {
    defineMock()
    const w = mount(QuizBuild, { props: { ...BASE } })
    const mic = w.findAll('button').find((b) => b.text().includes('Di la frase'))
    expect(mic).toBeTruthy()
    await mic!.trigger('click')
    expect(MockRecognition.instances.length).toBe(1)
    expect(MockRecognition.instances[0]!.started).toBe(true)
    expect(MockRecognition.instances[0]!.lang).toBe('ru-RU')
    expect(w.text()).toContain('Parar')
  })

  it('верная фраза принята: answered(true) и «¡Correcto!»', async () => {
    defineMock()
    const w = mount(QuizBuild, { props: { ...BASE } })
    await w.findAll('button').find((b) => b.text().includes('Di la frase'))!.trigger('click')
    MockRecognition.instances[0]!.say('Я работаю')
    await w.vm.$nextTick()
    expect(w.emitted('answered')?.[0]).toEqual([true])
    expect(w.text()).toContain('¡Correcto!')
    const built = w.findAll('[data-pos]').map((b) => b.text())
    expect(built).toEqual(['я', 'работаю'])
  })

  it('верная фраза голосом: событие «spoken» ДО «answered» (счётчик «сказано вслух»)', async () => {
    defineMock()
    const w = mount(QuizBuild, { props: { ...BASE } })
    await w.findAll('button').find((b) => b.text().includes('Di la frase'))!.trigger('click')
    MockRecognition.instances[0]!.say('Я работаю')
    await w.vm.$nextTick()
    // оба события есть, spoken — строго раньше answered:
    // счётчик произнесений должен попасть в прогресс до того,
    // как applyAnswer оценит достижения
    const emitted = w.emitted()
    expect(emitted.spoken).toBeTruthy()
    expect(emitted.answered).toBeTruthy()
    expect(Object.keys(emitted).indexOf('spoken'))
      .toBeLessThan(Object.keys(emitted).indexOf('answered'))
  })

  it('неверная фраза голосом: «spoken» НЕ эмитится (не сказано)', async () => {
    defineMock()
    const w = mount(QuizBuild, { props: { ...BASE } })
    await w.findAll('button').find((b) => b.text().includes('Di la frase'))!.trigger('click')
    MockRecognition.instances[0]!.say('Я отдыхаю')
    await w.vm.$nextTick()
    expect(w.emitted('spoken')).toBeUndefined()
    expect(w.emitted('answered')).toBeUndefined()
  })

  it('опущенное местоимение тоже принимается', async () => {
    defineMock()
    const w = mount(QuizBuild, { props: { ...BASE } })
    await w.findAll('button').find((b) => b.text().includes('Di la frase'))!.trigger('click')
    MockRecognition.instances[0]!.say('Работаю')
    await w.vm.$nextTick()
    expect(w.emitted('answered')?.[0]).toEqual([true])
  })

  it('неверная фраза: штрафа нет, «Reconocido …» + «Repetir»', async () => {
    defineMock()
    const w = mount(QuizBuild, { props: { ...BASE } })
    await w.findAll('button').find((b) => b.text().includes('Di la frase'))!.trigger('click')
    MockRecognition.instances[0]!.say('Я читаю сегодня')
    await w.vm.$nextTick()
    expect(w.emitted('answered')).toBeUndefined()
    expect(w.text()).toContain('Reconocido')
    expect(w.text()).toContain('Я читаю сегодня')
    const retry = w.findAll('button').find((b) => b.text().includes('Repetir'))
    expect(retry).toBeTruthy()
    await retry!.trigger('click')
    expect(MockRecognition.instances.length).toBe(2)
    expect(MockRecognition.instances[1]!.started).toBe(true)
  })

  it('no-speech → «No se ha oído la frase»', async () => {
    defineMock()
    const w = mount(QuizBuild, { props: { ...BASE } })
    await w.findAll('button').find((b) => b.text().includes('Di la frase'))!.trigger('click')
    MockRecognition.instances[0]!.fail('no-speech')
    await w.vm.$nextTick()
    expect(w.text()).toContain('No se ha oído la frase')
  })

  it('not-allowed → «El micrófono no está disponible»', async () => {
    defineMock()
    const w = mount(QuizBuild, { props: { ...BASE } })
    await w.findAll('button').find((b) => b.text().includes('Di la frase'))!.trigger('click')
    MockRecognition.instances[0]!.fail('not-allowed')
    await w.vm.$nextTick()
    expect(w.text()).toContain('El micrófono no está disponible')
  })

  it('в поэтапном режиме микрофона нет', () => {
    defineMock()
    const w = mount(QuizBuild, {
      props: { ...BASE, stages: [['я', 'дом'], ['работаю', 'читаю']] },
    })
    expect(w.text()).not.toContain('Di la frase')
  })
})
