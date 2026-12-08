// ============================================================
// test/unit/say-pronoun.spec.ts — «Di la frase»: пропущенное
// подлежащее-местоимение не отменяет верный ответ (зеркало
// жалобы vamos: «не засчитывается за верный ответ, если я не
// сказал местоимение — но по смыслу всё было понятно»).
//
// Два слоя терпимости:
// 1) сверка речи (shared/speech.ts) — однозначные формы прощаются
//    в любой позиции («Где работает?» ↔ «Где он работает?»);
// 2) варианты упражнения (sayExercise) — для микрофона вариант
//    с опущенным ЛЮБЫМ подлежащим (в том числе он/она/они, чьё
//    опущение в письме не поощряется); набор с клавиатуры строгий.
// ============================================================

import { describe, expect, it } from 'vitest'
import { sayExercise } from '../../shared/practice'
import { getWord } from '../../shared/data/words'
import { spokenCompare } from '../../shared/speech'
import type { Fill } from '../../shared/phrases/schema'

describe('Di la frase: опущенное подлежащее-местоимение', () => {
  // «Где он был?» — местоимение ПОСЛЕ вопросительного слова: «вслепую»
  // сверка его прощает (однозначная форма), но в письме вариант не даётся
  it('«он» в середине («Где он был?»): вариант для микрофона есть, для набора — нет', () => {
    const fill: Fill = { pron: getWord('p-on') }
    const ex = sayExercise(fill, 't-qw-donde-past', 'qw')
    expect(ex.answerRu).toBe('Где он был?')
    expect(ex.altAnswers).toContain('где был')
    // письмо строго: «пишет/был» без «он» не поощряем
    expect(ex.altTypeAnswers ?? []).not.toContain('где был')
    // сквозной путь QuizSay: распознано «Где был?» — принято
    const candidates = [ex.answerRu ?? '', ...(ex.altAnswers ?? [])]
    expect(spokenCompare('Где был?', candidates, 'ru').matched).not.toBeNull()
  })

  it('«она» в середине («Где она была?»): вариант для микрофона есть', () => {
    const fill: Fill = { pron: getWord('p-ona') }
    const ex = sayExercise(fill, 't-qw-donde-past', 'qw')
    expect(ex.answerRu).toBe('Где она была?')
    expect(ex.altAnswers).toContain('где была')
  })

  it('«я» перед глаголом: вариант и для микрофона, и для набора (как раньше)', () => {
    const fill: Fill = { pron: getWord('p-ya'), adj: getWord('a-khoroshiy') }
    const ex = sayExercise(fill, 't-pron-adj', 'aff')
    expect(ex.answerRu).toBe('Я хороший')
    expect(ex.altAnswers).toContain('хороший')
    // soy — форма только у yo: в письме пропуск допустим как раньше
    expect(ex.altTypeAnswers).toContain('хороший')
  })
})
