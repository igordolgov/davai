// ============================================================
// test/components/dialogue-player.spec.ts — проигрывание
// мини-диалога (волна 3, зеркало vamos, переписка в WhatsApp):
// 1) шапка чата: имя партнёра; партнёрская реплика видна с переводом;
// 2) активный ход показывает задание и 3 варианта;
// 3) промах: без «done», +1 ошибка, перевод варианта («Significa»);
// 4) верный выбор: зелёная реплика учащегося справа (пузырь
//    с галочками и кнопкой озвучки), диалог движется;
// 5) в конце — итог и «Otra vez» сбрасывает состояние;
// 6) варианты формулировок (alt): выбор базового/альтернативного
//    варианта детерминирован Math.random (заглушка); «Otra vez»
//    пересобирает проигрывание.
// ============================================================
import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import DialoguePlayer from '../../app/components/DialoguePlayer.vue'
import type { Dialogue } from '../../shared/dialogues'

const DIALOGUE: Dialogue = {
  id: 'd-test',
  title: 'Prueba',
  scene: 'Escena de prueba',
  partner: 'María',
  level: 1,
  turns: [
    { who: 'partner', text: 'Привет!', gloss: '¡Hola!' },
    {
      who: 'me',
      task: 'Bien, gracias',
      correct: { text: 'Хорошо, спасибо', gloss: 'Bien, gracias' },
      wrong: [
        { text: 'Пока', gloss: 'Adiós' },
        { text: 'Спасибо', gloss: 'Gracias' },
      ],
    },
    { who: 'partner', text: 'Пока!', gloss: '¡Adiós!' },
    {
      who: 'me',
      task: 'Hasta luego',
      correct: { text: 'До встречи', gloss: 'Hasta luego' },
      wrong: [
        { text: 'Добрый день', gloss: 'Buenos días' },
        { text: 'Извините', gloss: 'Perdón' },
      ],
    },
  ],
}

/** Кнопки-варианты активного хода (контейнер .dlg-options) */
function optionButtons(w: ReturnType<typeof mount>) {
  const wrap = w.find('.dlg-options')
  expect(wrap.exists()).toBe(true)
  return wrap.findAll('button')
}

describe('DialoguePlayer', () => {
  it('шапка чата: имя партнёра; реплика партнёра видна с переводом; ход — задание и 3 варианта', () => {
    const w = mount(DialoguePlayer, { props: { dialogue: DIALOGUE } })
    const text = w.text()
    // шапка чата как в WhatsApp: контакт и статус
    expect(text).toContain('María')
    expect(w.find('.wa-header').exists()).toBe(true)
    expect(w.find('.wa-avatar').exists()).toBe(true)
    // реплика партнёра в белом пузыре слева
    expect(w.find('.wa-bubble-in').exists()).toBe(true)
    expect(text).toContain('Привет!')
    expect(text).toContain('¡Hola!')
    expect(text).toContain('Bien, gracias')
    expect(optionButtons(w).length).toBe(3)
    // второй шаг диалога пока скрыт
    expect(text).not.toContain('До встречи')
    // без каскада anim-pop (мелькает при каждом ходе) и с полупрозрачной
    // обводкой вариантов (.btn-soft-outline), как у плиток «Сборки фразы»
    // (зеркало правки vamos: «убери мелькание, сделай обводку мягкой»)
    expect(w.find('.anim-pop').exists()).toBe(false)
    for (const b of optionButtons(w)) expect(b.classes()).toContain('btn-soft-outline')
  })

  it('промах: без done, ошибка +1, показан перевод выбранного варианта', async () => {
    const w = mount(DialoguePlayer, { props: { dialogue: DIALOGUE } })
    const wrong = optionButtons(w).find((b) => b.text() === 'Спасибо')
    expect(wrong).toBeTruthy()
    await wrong!.trigger('click')
    expect(w.emitted('done')).toBeUndefined()
    expect(w.text()).toContain('Significa: Gracias')
    expect(optionButtons(w).length).toBe(3)
  })

  it('верный выбор: зелёная реплика справа с галочками, диалог идёт дальше', async () => {
    const w = mount(DialoguePlayer, { props: { dialogue: DIALOGUE } })
    const right = optionButtons(w).find((b) => b.text() === 'Хорошо, спасибо')
    expect(right).toBeTruthy()
    await right!.trigger('click')
    // ответ учащегося «отправлен» в чат: зелёный пузырь справа
    // с двойными галочками; партнёр ответил
    const out = w.find('.wa-bubble-out')
    expect(out.exists()).toBe(true)
    expect(out.text()).toContain('Хорошо, спасибо')
    expect(out.text()).toContain('Bien, gracias')
    expect(out.find('.wa-ticks').exists()).toBe(true)
    expect(w.find('.wa-bubble-in').exists()).toBe(true)
    expect(w.text()).toContain('Hasta luego')
  })

  it('последний верный выбор: done с числом ошибок и итог', async () => {
    const w = mount(DialoguePlayer, { props: { dialogue: DIALOGUE } })
    await optionButtons(w).find((b) => b.text() === 'Хорошо, спасибо')!.trigger('click')
    const btns = optionButtons(w)
    expect(btns.length).toBe(3)
    await btns.find((b) => b.text() === 'Добрый день')!.trigger('click') // промах
    await btns.find((b) => b.text() === 'До встречи')!.trigger('click')
    expect(w.emitted('done')).toBeTruthy()
    expect(w.emitted('done')![0]).toEqual([1])
    expect(w.text()).toContain('¡Diálogo completado!')
    expect(w.text()).toContain('Respuestas incorrectas: 1')
  })

  it('«Otra vez» сбрасывает диалог к началу', async () => {
    const w = mount(DialoguePlayer, { props: { dialogue: DIALOGUE } })
    await optionButtons(w).find((b) => b.text() === 'Хорошо, спасибо')!.trigger('click')
    await optionButtons(w).find((b) => b.text() === 'До встречи')!.trigger('click')
    expect(w.emitted('done')).toBeTruthy()
    const retry = w.findAll('button').find((b) => b.text() === 'Otra vez')
    expect(retry).toBeTruthy()
    await retry!.trigger('click')
    expect(w.text()).not.toContain('Hasta luego')
    expect(optionButtons(w).length).toBe(3)
    expect(w.emitted('done')!.length).toBe(1)
  })

  it('свайп справа налево по пройденному диалогу = «Otra vez» (без подсказки о жесте — есть кнопка); посреди диалога жест не работает', async () => {
    const w = mount(DialoguePlayer, { props: { dialogue: DIALOGUE } })
    // посреди диалога ход выбирается вариантом, не листанием
    await w.trigger('pointerdown', { clientX: 250, clientY: 100 })
    await w.trigger('pointerup', { clientX: 150, clientY: 104 })
    expect(optionButtons(w).length).toBe(3)
    expect(w.emitted('done')).toBeUndefined()
    // доходим до конца: итоговый блок, кнопка «Otra vez»;
    // подсказка о свайпе УДАЛЕНА (дубль кнопки — просьба пользователя)
    await optionButtons(w).find((b) => b.text() === 'Хорошо, спасибо')!.trigger('click')
    await optionButtons(w).find((b) => b.text() === 'До встречи')!.trigger('click')
    expect(w.emitted('done')).toBeTruthy()
    expect(w.text()).not.toContain('Desliza a la izquierda')
    expect(w.findAll('button').some((b) => b.text() === 'Otra vez')).toBe(true)
    // свайп = «Otra vez»: снова первый ход (жест остался скрытым дублем)
    await w.trigger('pointerdown', { clientX: 250, clientY: 100 })
    await w.trigger('pointerup', { clientX: 150, clientY: 104 })
    expect(w.text()).not.toContain('Hasta luego')
    expect(optionButtons(w).length).toBe(3)
    expect(w.emitted('done')!.length).toBe(1)
  })

  it('варианты формулировок: random=0 — базовый текст, random→1 — альтернативный', () => {
    const WITH_ALT: Dialogue = {
      id: 'd-alt',
      title: 'Con variantes',
      scene: 'Escena con alt-variantes',
      partner: 'Мария',
      level: 1,
      turns: [
        { who: 'partner', text: 'Привет! Как дела?', gloss: '¡Hola! ¿Qué tal?', alt: [{ text: 'Привет! Как ты?', gloss: '¡Buenas! ¿Cómo estás?' }] },
        {
          who: 'me',
          task: 'Bien, gracias',
          correct: { text: 'Хорошо, спасибо', gloss: 'Bien, gracias' },
          wrong: [
            { text: 'Пока', gloss: 'Adiós' },
            { text: 'Спасибо', gloss: 'Gracias' },
          ],
          alt: [{
            task: 'Muy bien, gracias',
            correct: { text: 'Всё отлично, спасибо', gloss: 'Muy bien, gracias' },
            wrong: [
              { text: 'Пока', gloss: 'Adiós' },
              { text: 'Спасибо', gloss: 'Gracias' },
            ],
          }],
        },
      ],
    }
    const spy = vi.spyOn(Math, 'random')
    // random = 0: базовые формулировки
    spy.mockReturnValue(0)
    const w1 = mount(DialoguePlayer, { props: { dialogue: WITH_ALT } })
    expect(w1.text()).toContain('Привет! Как дела?')
    expect(w1.text()).toContain('Bien, gracias')
    expect(optionButtons(w1).find((b) => b.text() === 'Хорошо, спасибо')).toBeTruthy()
    // random → 1: альтернативные формулировки
    spy.mockReturnValue(0.999999)
    const w2 = mount(DialoguePlayer, { props: { dialogue: WITH_ALT } })
    expect(w2.text()).toContain('Привет! Как ты?')
    expect(w2.text()).toContain('Muy bien, gracias')
    expect(optionButtons(w2).find((b) => b.text() === 'Всё отлично, спасибо')).toBeTruthy()
    expect(w2.text()).not.toContain('Привет! Как дела?')
    spy.mockRestore()
  })

  it('«Otra vez» пересобирает варианты: random→1 даёт альтернативные реплики', async () => {
    const WITH_ALT: Dialogue = {
      id: 'd-alt2',
      title: 'Con variantes 2',
      scene: 'Escena con alt-variantes',
      partner: 'Луис',
      level: 1,
      turns: [
        { who: 'partner', text: 'Привет!', gloss: '¡Hola!', alt: [{ text: 'Здравствуйте!', gloss: '¡Buenas!' }] },
        {
          who: 'me',
          task: 'Hasta luego',
          correct: { text: 'До встречи', gloss: 'Hasta luego' },
          wrong: [
            { text: 'Добрый день', gloss: 'Buenos días' },
            { text: 'Извините', gloss: 'Perdón' },
          ],
        },
      ],
    }
    const spy = vi.spyOn(Math, 'random')
    spy.mockReturnValue(0)
    const w = mount(DialoguePlayer, { props: { dialogue: WITH_ALT } })
    expect(w.text()).toContain('Привет!')
    await optionButtons(w).find((b) => b.text() === 'До встречи')!.trigger('click')
    expect(w.emitted('done')).toBeTruthy()
    spy.mockReturnValue(0.999999)
    await w.findAll('button').find((b) => b.text() === 'Otra vez')!.trigger('click')
    // новый круг — теперь альтернативная формулировка партнёра
    expect(w.text()).toContain('Здравствуйте!')
    expect(w.text()).not.toContain('Привет!')
    spy.mockRestore()
  })
})

