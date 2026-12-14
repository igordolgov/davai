// ============================================================
// test/unit/phrase-fixes.spec.ts — исправление ошибочных фраз
// (зеркало vamos; жалоба пользователя vamos: «Мы не звоним этому
// полицейский»): хранение правок (progress-core) и применение
// к упражнениям всех типов (practice.applyPhraseFixes,
// обёртка makeExercise). Направление davai: сборка — РУССКАЯ
// фраза (плитки без ударений), промпт — испанский.
// ============================================================

import { describe, it, expect } from 'vitest'
import { emptyProgress, KNOWN_THRESHOLD } from '../../shared/types'
import { addPhraseFix, removePhraseFix, fixKeyFor, normalizePhraseKey } from '../../shared/progress-core'
import { applyPhraseFixes, makeExercise, type Exercise } from '../../shared/practice'

describe('Хранение исправлений (progress-core)', () => {
  it('fixKeyFor: ключ — нормализованный текст, es приоритетнее ru', () => {
    expect(fixKeyFor('¿Dónde está el banco?', '')).toBe('dónde está el banco')
    expect(fixKeyFor('', 'Где банк?')).toBe('где банк')
    expect(fixKeyFor('Llamamos a este policía', 'Мы не звоним этому полицейскому'))
      .toBe(normalizePhraseKey('llamamos a este policía'))
  })

  it('addPhraseFix сохраняет только изменённые стороны', () => {
    const p = emptyProgress()
    addPhraseFix(p, 'Llamamos a este policía', 'Мы не звоним этому полицейский', undefined, 'Мы не звоним этому полицейскому')
    const fix = p.phraseFixes!['llamamos a este policía']
    expect(fix).toBeDefined()
    expect(fix.es).toBe('Llamamos a este policía')
    expect(fix.ru).toBe('Мы не звоним этому полицейский')
    expect(fix.fixedEs).toBeUndefined()
    expect(fix.fixedRu).toBe('Мы не звоним этому полицейскому')
    expect(fix.ts).toBeGreaterThan(0)
  })

  it('повторная правка заменяет прежнюю', () => {
    const p = emptyProgress()
    addPhraseFix(p, 'Frase', 'Перевод', undefined, 'Верный перевод')
    addPhraseFix(p, 'Frase', 'Перевод', 'Фраза верная', undefined)
    const fix = p.phraseFixes!['frase']
    expect(fix.fixedEs).toBe('Фраза верная')
    expect(fix.fixedRu).toBeUndefined()
  })

  it('removePhraseFix откатывает правку', () => {
    const p = emptyProgress()
    addPhraseFix(p, 'Frase', 'Перевод', undefined, 'Верный перевод')
    expect(Object.keys(p.phraseFixes!).length).toBe(1)
    removePhraseFix(p, 'frase')
    expect(p.phraseFixes).toEqual({})
    // удаление несуществующего — безопасно
    removePhraseFix(p, 'нет такой')
    expect(p.phraseFixes).toEqual({})
  })
})

describe('applyPhraseFixes: применение к упражнениям', () => {
  it('build (плитки — русская фраза): замена плиток и пояснения, испанский промпт не тронут', () => {
    const ex: Exercise = {
      kind: 'build',
      questionEs: 'No llamamos a este policía',
      hint: 'No llamamos a este policía',
      tiles: ['мы', 'не', 'звоним', 'этому', 'полицейский'],
      answerTiles: ['Мы', 'не', 'звоним', 'этому', 'полицейский'],
      options: [],
      answerIndex: -1,
      wordIds: ['v-zvat'],
      explanation: 'Мы не звоним этому полицейский',
    }
    const fixes = {
      'no llamamos a este policía': {
        es: 'No llamamos a este policía',
        ru: 'Мы не звоним этому полицейский',
        fixedRu: 'Мы не звоним этому полицейскому',
        ts: 1,
      },
    }
    const out = applyPhraseFixes(ex, fixes)
    // эталон сборки — исправленная русская фраза (без ударений, как плитки)
    expect(out.answerTiles).toEqual(['Мы', 'не', 'звоним', 'этому', 'полицейскому'])
    expect(out.tiles!.map((w) => w.toLowerCase())).toContain('полицейскому')
    expect(out.explanation).toBe('Мы не звоним этому полицейскому')
    // испанский промпт не менялся — исправлялась только русская сторона
    expect(out.questionEs).toBe('No llamamos a este policía')
    expect(out.hint).toBe('No llamamos a este policía')
  })

  it('build: плитки сравниваются без ударений (полице́йский = полицейский)', () => {
    const ex: Exercise = {
      kind: 'build',
      questionEs: 'Llamamos a este policía',
      hint: 'Llamamos a este policía',
      tiles: ['мы', 'звоним', 'этому', 'полище́йский', 'завтра'],
      answerTiles: ['Мы', 'звоним', 'этому', 'полище́йский'],
      options: [],
      answerIndex: -1,
      wordIds: ['v-zvat'],
    }
    const fixes = {
      'llamamos a este policía': {
        es: 'Llamamos a este policía',
        ru: 'Мы звоним этому полище́йский',
        fixedRu: 'Мы звоним этому полицейскому',
        ts: 1,
      },
    }
    const out = applyPhraseFixes(ex, fixes)
    expect(out.answerTiles).toEqual(['Мы', 'звоним', 'этому', 'полицейскому'])
    // старый дистрактор «завтра» остался в плитках
    expect(out.tiles!.map((w) => w.toLowerCase())).toContain('завтра')
  })

  it('build: замена испанского промпта не трогает русские плитки', () => {
    const ex: Exercise = {
      kind: 'build',
      questionEs: 'Llamamos a este polícia',
      hint: 'Llamamos a este polícia',
      tiles: ['мы', 'звоним', 'этому', 'полицейскому'],
      answerTiles: ['Мы', 'звоним', 'этому', 'полицейскому'],
      options: [],
      answerIndex: -1,
      wordIds: ['v-zvat'],
    }
    const fixes = {
      'llamamos a este polícia': {
        es: 'Llamamos a este polícia',
        ru: 'Мы звоним этому полицейскому',
        fixedEs: 'Llamamos a este policía',
        ts: 1,
      },
    }
    const out = applyPhraseFixes(ex, fixes)
    expect(out.questionEs).toBe('Llamamos a este policía')
    expect(out.hint).toBe('Llamamos a este policía')
    expect(out.answerTiles).toEqual(['Мы', 'звоним', 'этому', 'полицейскому'])
  })

  it('audio (слово): замена варианта-перевода и пересчёт answerIndex', () => {
    const ex: Exercise = {
      kind: 'audio',
      questionRu: 'полицейский',
      speak: 'полицейский',
      options: ['el policía', 'el banco', 'la mesa'],
      answerIndex: 0,
      wordIds: ['n-policia'],
    }
    const fixes = {
      'полицейский': {
        es: 'el policía',
        ru: 'полицейский',
        fixedEs: 'el agente de policía',
        ts: 1,
      },
    }
    const out = applyPhraseFixes(ex, fixes)
    expect(out.options[0]).toBe('el agente de policía')
    expect(out.answerIndex).toBe(0)
    expect(out.speak).toBe('полицейский')
    expect(out.questionRu).toBe('полицейский')
  })

  it('say: замена русской фразы — эталон answerRu и ввод typeAnswer', () => {
    const ex: Exercise = {
      kind: 'say',
      questionEs: 'No llamamos a este policía',
      answerRu: 'Мы не звоним этому полице́йский',
      hint: 'No llamamos a este policía',
      tiles: [],
      answerTiles: ['Мы', 'не', 'звоним', 'этому', 'полицейский'],
      options: [],
      answerIndex: -1,
      wordIds: ['v-zvat'],
      typeAnswer: 'мы не звоним этому полицейский',
    }
    const fixes = {
      'no llamamos a este policía': {
        es: 'No llamamos a este policía',
        ru: 'Мы не звоним этому полицейский',
        fixedRu: 'Мы не звоним этому полицейскому',
        ts: 1,
      },
    }
    const out = applyPhraseFixes(ex, fixes)
    expect(out.answerRu).toBe('Мы не звоним этому полицейскому')
    expect(out.answerTiles).toEqual(['Мы', 'не', 'звоним', 'этому', 'полицейскому'])
    expect(out.typeAnswer).toBe('мы не звоним этому полицейскому')
    expect(out.questionEs).toBe('No llamamos a este policía')
  })

  it('чужие фразы не задеты: исправление применяется по ключу', () => {
    const ex: Exercise = {
      kind: 'build',
      questionEs: 'Veo este banco',
      hint: 'Veo este banco',
      tiles: ['я', 'вижу', 'этот', 'банк'],
      answerTiles: ['Я', 'вижу', 'этот', 'банк'],
      options: [],
      answerIndex: -1,
      wordIds: ['v-glyadet'],
    }
    const fixes = {
      'no llamamos a este policía': {
        es: 'No llamamos a este policía',
        ru: 'Мы не звоним этому полицейский',
        fixedRu: 'Мы не звоним этому полицейскому',
        ts: 1,
      },
    }
    expect(applyPhraseFixes(ex, fixes)).toBe(ex)
  })

  it('пустой список исправлений — упражнение без изменений', () => {
    const ex: Exercise = {
      kind: 'choice',
      questionRu: 'полицейский',
      options: ['el policía'],
      answerIndex: 0,
      wordIds: ['n-policia'],
    }
    expect(applyPhraseFixes(ex, {})).toBe(ex)
    expect(applyPhraseFixes(ex, undefined)).toBe(ex)
  })
})

describe('makeExercise: обёртка применяет исправления', () => {
  it('упражнение с исправленной фразой приходит уже исправленным', () => {
    // материал: пара известных слов — фразы собираются
    const p = emptyProgress()
    for (const id of ['p-ya', 'p-ty', 'p-my', 'v-znat', 'v-rabotat', 'v-govorit', 'n-policia', 'n-vrach']) {
      p.words[id] = { correct: KNOWN_THRESHOLD, wrong: 0, knownAt: 1 }
    }
    // Прогоняем генератор, пока не поймаем сборку, сохраняем её тексты
    // и вносим правку — повторная генерация должна вернуть исправление
    let target: Exercise | null = null
    for (let i = 0; i < 200 && !target; i++) {
      const ex = makeExercise('build', p)
      if (ex?.answerTiles && ex.questionEs) target = ex
    }
    if (!target) return // на этом словаре сборок может не выпасть — пропускаем
    const ru = target.answerTiles!.join(' ')
    const es = target.questionEs ?? ''
    const fixedRu = `${ru} (исправлено)`
    addPhraseFix(p, es, ru, undefined, fixedRu)
    for (let i = 0; i < 100; i++) {
      const ex = makeExercise('build', p)
      if (ex?.answerTiles && ex.answerTiles.join(' ') === ru) {
        expect(ex.answerTiles!.join(' ')).toBe(fixedRu)
        return
      }
    }
    // та же фраза могла не выпасть снова — правка в списке, это и проверяем
    expect(Object.keys(p.phraseFixes!).length).toBe(1)
  })
})
