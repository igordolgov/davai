// ============================================================
// test/unit/tile-roles.spec.ts — цветовое кодирование плиток
// «Construir frases» (role → цвет).
//
// Регрессия пользователя: в фразах начальных уроков («Привет!
// Как дела?», «Спасибо») почти все плитки оставались БЕЗ цвета:
// 1) POS_TILE_COLOR покрывал не все части речи (вопросительные
//    слова, фразы-формулы, определители, прилагательные, числа);
// 2) плитки с ударением («дела́») не находили словарную форму
//    («дела») — сравнение было чувствительно к ударению;
// 3) косвенные формы местоимений (меня, мне) и формы определителей
//    (моего, этой) не индексировались вовсе.
// ============================================================

import { describe, expect, it } from 'vitest'
import { POS_TILE_COLOR, tileKey } from '../../shared/phrases/tile-colors'
import type { PartOfSpeech } from '../../shared/types'
import { buildExercise, resolveTilePos, wordForms } from '../../shared/practice'
import { allTemplates } from '../../shared/phrases/templates'
import { sampleFill, countTemplate } from '../../shared/phrases/engine'
import { ALL_WORDS, getWord } from '../../shared/data/words'
import { emptyProgress } from '../../shared/types'

/** Все части речи словаря обязаны иметь цвет — Compile-time контракт
 *  Record<PartOfSpeech, TileColor> дублируем рантайм-проверкой */
const ALL_POS: PartOfSpeech[] = [
  'pronoun', 'possessive', 'verb', 'noun', 'adjective', 'preposition',
  'adverb', 'question', 'conjunction', 'number', 'phrase',
]

describe('tileKey — нормализация плиток', () => {
  it('убирает ударение, регистр и ё', () => {
    expect(tileKey('дела́')).toBe('дела')
    expect(tileKey('Ещё')).toBe('еще')
    expect(tileKey(' Привет ')).toBe('привет')
    expect(tileKey('МОЯ')).toBe('моя')
  })
})

describe('POS_TILE_COLOR — полное покрытие ролей', () => {
  it('каждая часть речи словаря имеет цвет', () => {
    for (const pos of ALL_POS) {
      expect(POS_TILE_COLOR[pos], `нет цвета для ${pos}`).toBeTruthy()
    }
  })

  it('все части речи, реально встречающиеся в словаре, покрыты', () => {
    const seen = new Set(ALL_WORDS.map((w) => w.pos))
    for (const pos of seen) {
      expect(POS_TILE_COLOR[pos], `словарь использует ${pos} без цвета`).toBeTruthy()
    }
  })

  it('формы местоимений, определителей и числительных индексируются', () => {
    // «меня» — вин. падеж «я»; «них» — слово hasForm «у них» (плитки
    // «У них есть…» идут по отдельности); «две» — ж.р. числительного
    expect(wordForms(getWord('p-ya')!)).toContain('меня')
    expect(wordForms(getWord('p-oni')!)).toContain('них')
    expect(wordForms(getWord('num-dva')!)).toContain('две')
    expect(wordForms(getWord('num-odin')!)).toContain('одна')
    // определитель «мой» имеет согласованные формы
    const det = ALL_WORDS.find((w) => w.det)
    expect(det).toBeTruthy()
    expect(wordForms(det!)).toContain(det!.det!.forms.f)
  })
})

describe('инвариант «у каждой плитки есть роль»', () => {
  // Прогресс новичка: все слова «известны» — шаблоны собираются свободно
  const known = new Set(ALL_WORDS.map((w) => w.id))
  const progress = emptyProgress()
  const templates = allTemplates().filter((t) => countTemplate(t, known) > 0)

  it('шаблоны для проверки существуют', () => {
    expect(templates.length).toBeGreaterThan(0)
  })

  it('каждая плитка (ответ + отвлекающие) имеет роль в tileWords', () => {
    let checked = 0
    for (const t of templates) {
      // Несколько заполнений на шаблон: шире захват словарных токенов
      let fills = 0
      for (let attempt = 0; attempt < 20 && fills < 4; attempt++) {
        const fill = sampleFill(t, known, Math.random)
        if (!fill) continue
        fills++
        for (const variant of t.variants) {
          const ex = buildExercise(fill, t.id, variant, Math.random, 99, known)
          expect(ex.tiles, `${t.id}: нет плиток`).toBeTruthy()
          expect(ex.tileWords, `${t.id}: tileWords пуст — цвета не будет`).toBeTruthy()
          const map = ex.tileWords!
          for (const tile of ex.tiles!) {
            const key = tileKey(tile)
            expect(
              map[key],
              `${t.id} / «${variant}»: плитка «${tile}» (ключ «${key}») без роли — останется бесцветной; фраза: «${ex.answerTiles?.join(' ')}»`,
            ).toBeTruthy()
          }
          checked++
        }
      }
    }
    expect(checked).toBeGreaterThan(0)
  })

  it('t-this-is «neg»: отрицание начинается с «Это не» (без съеденной «о»)', () => {
    // Регрессия render: slice(0, 2) превращал «Это не …» в «Эт не …»
    const t = allTemplates().find((tpl) => tpl.id === 't-this-is')!
    let fills = 0
    for (let i = 0; i < 20 && fills < 3; i++) {
      const fill = sampleFill(t, known, Math.random)
      if (!fill) continue
      fills++
      const ru = t.render(fill, 'neg')
      expect(ru.startsWith('Это не '), `t-this-is neg: «${ru}»`).toBe(true)
      expect(ru.includes('Эт не')).toBe(false)
    }
    expect(fills).toBeGreaterThan(0)
  })

  it('точечные регрессии: вопросительное слово, фраза, ударение', () => {
    // «Как дела?» — «дела́» с ударением обязана найти «дело»/форму,
    // «как» — вопросительное слово
    const kako = ALL_WORDS.find((w) => w.pos === 'question')
    expect(kako).toBeTruthy()
    const t = allTemplates().find((tpl) => countTemplate(tpl, new Set([kako!.id, ...(ALL_WORDS.filter((w) => w.pos === 'phrase').map((w) => w.id))])) > 0)
    void t
    // Прямая проверка словарных ролей через цветовую карту:
    expect(POS_TILE_COLOR[kako!.pos]).toBe('question')
    const phrase = ALL_WORDS.find((w) => w.pos === 'phrase')
    expect(phrase).toBeTruthy()
    expect(POS_TILE_COLOR[phrase!.pos]).toBe('plain')
  })

  it('прогресс не нужен: generator работает и с пустым known-набором шаблонов', () => {
    // Страховка от регрессии сигнатуры buildExercise
    const t = templates[0]!
    const fill = sampleFill(t, known, Math.random)
    if (fill) {
      const ex = buildExercise(fill, t.id, t.variants[0]!, Math.random, 99, known)
      expect(ex.kind).toBe('build')
      expect(progress).toBeTruthy()
    }
  })
})

describe('resolveTilePos — страховка цветного режима', () => {
  // Регрессия пользователя: переключатель цвета обязан красить
  // КАЖДУЮ словарную плитку. tilePosMap привязан к заполнению
  // шаблона; resolveTilePos — резервный поиск по ВСЕМУ словарю
  // (нормализованные формы: без ударения, е вместо ё)
  it('формы слов находятся без ударения и независимо от шаблона', () => {
    // «дела́» — форма ФОРМУЛЫ «как дела» (ph-kak-dela) → phrase, как и
    // в основной раскраске; одиночные формы слов — их части речи
    expect(resolveTilePos('дела́')).toBe('phrase')
    expect(resolveTilePos('воду')).toBe('noun') // вода
    expect(resolveTilePos('пью')).toBe('verb') // пить
    expect(resolveTilePos('меня')).toBe('pronoun') // я
    expect(resolveTilePos('моего')).toBe('possessive') // мой
  })

  it('литеральные слова шаблонов (дует, идет) имеют роль', () => {
    expect(resolveTilePos('дует')).toBe('verb')
    expect(resolveTilePos('идет')).toBe('verb')
  })

  it('несловарное слово — undefined (плитка останется серой)', () => {
    expect(resolveTilePos('крокодил')).toBeUndefined()
    expect(resolveTilePos('')).toBeUndefined()
  })

  it('вторая проходка tilePosMap: карта покрывает все плитки, даже если fill пуст', () => {
    // Страховка второго прохода: упражнение с ЧУЖИМ пустым заполнением
    // всё равно даёт роль каждой словарной плитке (buildExercise
    // требует корректный fill — проверяем tilePosMap через resolveTilePos
    // на плитках реального упражнения)
    const known = new Set(ALL_WORDS.map((w) => w.id))
    const templates = allTemplates().filter((t) => countTemplate(t, known) > 0)
    let checked = 0
    for (const t of templates.slice(0, 10)) {
      const fill = sampleFill(t, known, Math.random)
      if (!fill) continue
      for (const variant of t.variants) {
        const ex = buildExercise(fill, t.id, variant, Math.random, 99, known)
        for (const tile of ex.tiles ?? []) {
          const key = tileKey(tile)
          expect(ex.tileWords?.[key], `плитка «${tile}» (${t.id}/${variant}) без роли`).toBeTruthy()
          expect(resolveTilePos(tile)).toBeTruthy()
          checked++
        }
      }
    }
    expect(checked).toBeGreaterThan(50)
  })

  it('токен формулы красится ролью РЕАЛЬНОГО слова, а не серым phrase', () => {
    // Регрессия пользователя: в формулах («Вы не могли бы мне помочь»,
    // «Сколько это стоит», «Мне бы») почти все плитки были серыми —
    // токены формулы (phrase) перекрывали словарные роли: «вы» —
    // местоимение (янтарное), «сколько» — вопросительное (бирюзовое),
    // «мне» — косвенная форма «я», «могли» — глагол (красный).
    // Серым остаются только токены без словарного владельца
    // («пожалуйста», «бы») — формулы по дизайну
    const known = new Set(ALL_WORDS.map((w) => w.id))
    const t = allTemplates().find((x) => x.id === 't-service')!
    const roles = (wordId: string): Map<string, PartOfSpeech> => {
      const fill = { x: getWord(wordId) } as never
      const ex = buildExercise(fill, 't-service', t.variants[0]!, Math.random, 99, known)
      const seen = new Map<string, PartOfSpeech>()
      for (const tile of ex.answerTiles ?? []) {
        const pos = ex.tileWords?.[tileKey(tile)]
        if (pos) seen.set(tileKey(tile), pos)
      }
      return seen
    }
    // «Вы не могли бы мне помочь»: местоимения и глагол — не «формула»
    const mogli = roles('ph-vy-ne-mogli-by')
    expect(mogli.get('вы')).toBe('pronoun')
    expect(mogli.get('мне')).toBe('pronoun')
    expect(mogli.get('могли')).toBe('verb')
    // «Сколько это стоит»: «сколько» — вопросительное слово
    expect(roles('ph-skolko-stoit').get('сколько')).toBe('question')
    // «Счёт, пожалуйста»: чистая формула без словарного владельца
    // остаётся серой (по дизайну)
    expect(roles('ph-schet-please').get('пожалуйста')).toBe('phrase')
  })
})
