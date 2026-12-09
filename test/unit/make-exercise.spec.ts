// ============================================================
// test/unit/make-exercise.spec.ts — makeExercise на богатом
// прогрессе (изолированный файл: движок чувствителен к порядку
// инициализации модулей в одном spec-файле).
// ============================================================

import { describe, it, expect } from 'vitest'
import { emptyProgress } from '../../shared/types'
import { ALL_WORDS, getWord } from '../../shared/data/words'
import { makeExercise, buildExercise, hasPracticeMaterial, lessonPool, normalizePhraseKey, type Exercise } from '../../shared/practice'
import { TEMPLATES } from '../../shared/phrases/templates'
import type { Fill } from '../../shared/phrases/schema'

/** Прогресс со словами первых N уроков (correct = 2 — «выучено») */
function richProgress(N = 13) {
  const p = emptyProgress()
  for (const w of ALL_WORDS.filter((w) => w.lesson <= N)) {
    p.words[w.id] = { correct: 2, wrong: 0 }
  }
  return p
}

describe('makeExercise', () => {
  it('choice — 4 варианта и верный ответ', () => {
    const ex = makeExercise('choice', richProgress())
    expect(ex).not.toBeNull()
    expect(ex!.kind).toBe('choice')
    expect(ex!.options.length).toBe(4)
    expect(ex!.options[ex!.answerIndex]).toBeTruthy()
  })

  it('build — плитки содержат ответ и лишние слова', () => {
    let ex = makeExercise('build', richProgress())
    for (let i = 0; i < 20 && !ex; i++) ex = makeExercise('build', richProgress())
    expect(ex).not.toBeNull()
    expect(ex!.kind).toBe('build')
    const answer = ex!.answerTiles!
    for (const w of answer) expect(ex!.tiles).toContain(w.toLowerCase())
    expect(ex!.tiles!.length).toBeGreaterThan(answer.length)
    expect(ex!.hint.length).toBeGreaterThan(0)
  })

  it('build принимает alt-порядок: «Дайте рис, пожалуйста»', () => {
    // Жалоба пользователя: «Деме аррос, пор фавор» — app предлагала
    // «Дайте пожалуйста рис» и не принимала «Дайте рис, пожалуйста»
    const t = TEMPLATES.find((x) => x.id === 't-polite-cafe')!
    const fill: Fill = {
      'np#noun': getWord('n-ris'),
      'np#det': null,
      'np#adj': null,
      'np#number': 'sg',
      'np#unit': t.units[0],
    }
    const ex = buildExercise(fill, 't-polite-cafe', 'aff', Math.random, 60)
    expect(ex.kind).toBe('build')
    expect(ex.answerTiles!.join(' ').toLowerCase()).toBe('дайте пожалуйста рис')
    // alt-порядок — среди допустимых ответов; эталон в них не повторяется
    expect(ex.altAnswers).toContain('дайте рис пожалуйста')
    expect(ex.altAnswers).not.toContain('дайте пожалуйста рис')
  })

  it('audio — озвучка и варианты переводов', () => {
    const ex = makeExercise('audio', richProgress())
    expect(ex).not.toBeNull()
    expect(ex!.kind).toBe('audio')
    expect(ex!.speak).toBeTruthy()
    expect(ex!.options.length).toBe(4)
  })

  it('гость без прогресса: упражнений нет — практика подскажет пройти урок', () => {
    // Общая практика закрепляет уже встречавшийся материал. У новичка его
    // нет: makeExercise возвращает null, а меню практики вместо плиток
    // показывает подсказку «пройдите урок» (hasPracticeMaterial)
    expect(makeExercise('choice', emptyProgress())).toBeNull()
    expect(makeExercise('build', emptyProgress())).toBeNull()
    expect(hasPracticeMaterial(emptyProgress())).toBe(false)
  })

  it('прошёл урок один раз: в общей практике только его слова', () => {
    // Урок 1 пройден единожды (correct = 1, ещё не «выучено»): практика
    // спрашивает именно эти слова, а не материал будущих уроков
    const p = emptyProgress()
    for (const w of ALL_WORDS.filter((w) => w.lesson <= 1)) {
      p.words[w.id] = { correct: 1, wrong: 0 }
    }
    expect(hasPracticeMaterial(p)).toBe(true)
    const ex = makeExercise('choice', p)
    expect(ex).not.toBeNull()
    for (const id of ex!.wordIds) expect(getWord(id).lesson).toBe(1)
  })

  it('прошёл уроки один раз: фразы собираются только из встречавшихся слов', () => {
    // Раньше общая практика «расширяла уровень» вверх по урокам, и во
    // фразы просачивались незнакомые слова. Теперь — только встречавшийся
    // материал (seen: хоть одна попытка) и изученное (knownSet)
    const p = emptyProgress()
    for (const w of ALL_WORDS.filter((w) => w.lesson <= 4)) {
      p.words[w.id] = { correct: 1, wrong: 0 }
    }
    let ex: Exercise | null = makeExercise('build', p)
    for (let i = 0; i < 30 && !ex; i++) ex = makeExercise('build', p)
    expect(ex).not.toBeNull()
    const seenIds = new Set(Object.keys(p.words))
    for (const id of ex!.wordIds) expect(seenIds.has(id), id).toBe(true)
  })

  it('практика по уроку — слова только этого урока', () => {
    for (let i = 0; i < 10; i++) {
      const ex = makeExercise('choice', richProgress(), Math.random, { lesson: 2 })
      expect(ex).not.toBeNull()
      for (const id of ex!.wordIds) {
        expect(getWord(id).lesson).toBe(2)
      }
    }
  })

  it('практика по уроку: даже без выученных слов сборка берёт слова урока', () => {
    // Слова урока участвуют в сборке, даже если пользователь ещё не
    // отвечал на них: новичок, открывший урок, сразу закрепляет его
    // материал (урок 1 — приветствия, урок 2 — местоимения/вопросы:
    // «Сколько вам лет», «Кто это»). Слова будущих уроков не просачиваются
    const lesson1 = new Set(lessonPool(1).map((w) => w.id))
    let ex: Exercise | null = makeExercise('build', emptyProgress(), Math.random, { lesson: 1 })
    for (let i = 0; i < 20 && !ex; i++) {
      ex = makeExercise('build', emptyProgress(), Math.random, { lesson: 1 })
    }
    expect(ex).not.toBeNull()
    for (const id of ex!.wordIds) expect(lesson1.has(id), id).toBe(true)
    // то же для урока 2 (местоимения и вопросительные)
    const lesson2 = new Set(lessonPool(2).map((w) => w.id))
    let ex2: Exercise | null = makeExercise('build', emptyProgress(), Math.random, { lesson: 2 })
    for (let i = 0; i < 20 && !ex2; i++) {
      ex2 = makeExercise('build', emptyProgress(), Math.random, { lesson: 2 })
    }
    expect(ex2).not.toBeNull()
    for (const id of ex2!.wordIds) expect(lesson2.has(id), id).toBe(true)
  })

  it('практика по уроку: во фразах только изученные слова', () => {
    const p = emptyProgress()
    // Выучены все слова уроков <= 12
    for (const w of ALL_WORDS.filter((w) => w.lesson <= 12)) {
      p.words[w.id] = { correct: 2, wrong: 0 }
    }
    const known = new Set(Object.keys(p.words))
    for (let i = 0; i < 10; i++) {
      const ex = makeExercise('build', p, Math.random, { lesson: 1 })
      expect(ex).not.toBeNull()
      // каждое слово фразы — изученное, а не «материал до уровня»
      for (const id of ex!.wordIds) expect(known.has(id), id).toBe(true)
    }
  })

  it('практика по уроку 5 «Comida y bebidas»: слова урока попадают во фразы, даже если ещё не выучены', () => {
    // Зеркало vamos (урок 21 «Еда и напитки I»): жалоба — «в Практике по
    // уроку только Тест-выбор использует слова и тему из урока». Раньше
    // заливка шаблонов сэмплировалась только из выученных слов (knownSet),
    // и урок 5 собирал фразы без единого слова урока. Теперь слова урока
    // участвуют в заливке: «урочная» доля сборок (LESSON_BUILD_SHARE ~90%)
    // — фразы СО СЛОВАМИ урока («Я хочу кофе»), остальные — обзор.
    // Слова будущих уроков по-прежнему не просачиваются
    const p = emptyProgress()
    // Выучены уроки 1–4; слова урока 5 (Comida y bebidas) — НОВЫЕ
    for (const w of ALL_WORDS.filter((w) => w.lesson <= 4)) {
      p.words[w.id] = { correct: 2, wrong: 0 }
    }
    const lesson5 = new Set(lessonPool(5).map((w) => w.id))
    let withLessonWord = 0
    for (let i = 0; i < 60; i++) {
      const ex = makeExercise('build', p, Math.random, { lesson: 5 })
      expect(ex).not.toBeNull()
      // каждое слово фразы — изученное ИЛИ слово урока 5; ничего из уроков дальше 5
      for (const id of ex!.wordIds) {
        expect(!!p.words[id] || lesson5.has(id), id).toBe(true)
        expect(getWord(id).lesson).toBeLessThanOrEqual(5)
      }
      if (ex!.wordIds.some((id) => lesson5.has(id))) withLessonWord++
    }
    // «урочность» в коридоре LESSON_BUILD_SHARE: большинство сборок —
    // со словами урока (раньше было 0 из 60; при доле 0.9 ждём ~54 из 60)
    expect(withLessonWord).toBeGreaterThanOrEqual(45)
  })

  it('практика по уроку 5: аудио-фразы тоже используют слова урока', () => {
    // Аудио-фразы собираются той же pickLessonFill — слова урока и там
    const p = emptyProgress()
    for (const w of ALL_WORDS.filter((w) => w.lesson <= 4)) {
      p.words[w.id] = { correct: 2, wrong: 0 }
    }
    const lesson5 = new Set(lessonPool(5).map((w) => w.id))
    let phraseWithLesson = 0
    let phraseTotal = 0
    for (let i = 0; i < 80; i++) {
      const ex = makeExercise('audio', p, Math.random, { lesson: 5 })
      expect(ex).not.toBeNull()
      for (const id of ex!.wordIds) expect(getWord(id).lesson).toBeLessThanOrEqual(5)
      // фраза (не слово): в speak есть пробел
      if (ex!.speak && ex!.speak.includes(' ')) {
        phraseTotal++
        if (ex!.wordIds.some((id) => lesson5.has(id))) phraseWithLesson++
      }
    }
    // среди аудио-фраз есть «урочные» со словами урока (раньше — ни одной)
    expect(phraseTotal).toBeGreaterThan(0)
    expect(phraseWithLesson).toBeGreaterThan(0)
  })

  it('вопросительные слова не появляются раньше, чем изучены', () => {
    // Выучены слова первых 2 уроков: вопросительные (урок 3) — нет.
    // Раньше «¿Cómo estás?» собирался без изученного «cómo».
    const p = emptyProgress()
    for (const w of ALL_WORDS.filter((w) => w.lesson <= 2)) {
      p.words[w.id] = { correct: 2, wrong: 0 }
    }
    const qwTokens = ['quién', 'quiénes', 'cómo', 'cuándo', 'cuánto', 'cuántos', 'cuánta', 'cuántas', 'dónde', 'qué', 'cuál', 'cuáles', 'por qué']
    for (let i = 0; i < 30; i++) {
      const ex = makeExercise('build', p)
      if (!ex) continue
      const s = (ex.answerTiles ?? []).join(' ').toLowerCase()
      const hit = qwTokens.find((t) => s.includes(t))
      expect(hit, `фраза «${s}» содержит неизученное «${hit}»`).toBeUndefined()
    }
    // В тесте-выборе вопросительные слова как НОВЫЕ слова следующего
    // урока допустимы (механика знакомства со словами) — проверяем
    // только сборку фраз: там неизученных qw быть не должно
  })

  it('помеченная «уже выучил» фраза не возвращается генератором, пока есть другие', () => {
    const p = richProgress()
    // Помечаем все фразы одного шаблона через конкретное предложение.
    // Ключ — НОРМАЛИЗОВАННЫЙ (как его хранит приложение: phraseStarKey →
    // normalizePhraseKey убирает знаки: «Дайте, пожалуйста» → «дайте пожалуйста»);
    // сырой ключ с запятыми не находился и помеченная фраза возвращалась
    let seen: string[] = []
    for (let i = 0; i < 40; i++) {
      const ex = makeExercise('build', p)
      if (ex) seen.push(normalizePhraseKey((ex.answerTiles ?? []).join(' ')))
    }
    expect(seen.length).toBeGreaterThan(0)
    const target = seen[0]!
    p.starredPhrases = { [target]: 1000 }
    // 30 генераций: помеченная фраза может появиться только если
    // всё остальное тоже помечено — здесь этого нет
    for (let i = 0; i < 30; i++) {
      const ex = makeExercise('build', p)
      if (!ex) continue
      const s = normalizePhraseKey((ex.answerTiles ?? []).join(' '))
      expect(s, `${s} — помеченная фраза вернулась`).not.toBe(target)
    }
  })
})

describe('Закрепление урока: тема урока в сборках', () => {
  /** Детерминированный ГПСЧ (LCG) — статистические тесты без «прыжков» */
  function seededRand(seed = 42) {
    let s = seed
    return () => {
      s = (s * 1103515245 + 12345) % 2147483648
      return s / 2147483648
    }
  }

  /** «Урочная» сборка/фраза: есть слово урока ИЛИ шаблон принадлежит
   *  уроку (грамматическая тема — например, прошедшее время урока 15).
   *  id шаблона восстанавливается из phraseKey («t-id|0|aff») */
  function isLessonBuild(ex: Exercise, lesson: number): boolean {
    const lessonIds = new Set(lessonPool(lesson).map((w) => w.id))
    const templateId = (ex.phraseKey ?? '').split('|')[0]
    return (
      ex.wordIds.some((id) => lessonIds.has(id)) ||
      TEMPLATES.find((t) => t.id === templateId)?.lesson === lesson
    )
  }

  it('сборки фраз по уроку предпочитают слова урока (тема, а не только обзор)', () => {
    // Все слова уроков 1–13 «выучены»: сборки могут использовать любой
    // пройденный материал, но закрепление урока 13 (книга, музыка,
    // кино…) должно по возможности собирать фразы СО словами урока.
    // Раньше шаблон выбирался равномерно из всех доступных — тема
    // урока выпадала редко, практика состояла почти целиком
    // из старого материала
    const N = 13
    const p = richProgress(N)
    const rand = seededRand(11)
    const lessonIds = new Set(lessonPool(N).map((w) => w.id))
    let onTopic = 0
    let onTopicOrGrammar = 0
    let total = 0
    for (let i = 0; i < 60; i++) {
      const ex = makeExercise('build', p, rand, { lesson: N })
      if (!ex) continue
      total++
      if (ex.wordIds.some((id) => lessonIds.has(id))) onTopic++
      if (isLessonBuild(ex, N)) onTopicOrGrammar++
    }
    expect(total).toBeGreaterThan(40)
    expect(onTopic).toBeGreaterThan(total * 0.3)
    // слова урока или грамматическая тема урока — заметное большинство:
    // целевая доля LESSON_BUILD_SHARE = 0.9, наблюдается 85–95%
    expect(onTopicOrGrammar / total).toBeGreaterThan(0.8)
  })

  it('доля «урочных» сборок — в коридоре 85–95% и на грамматике A2', () => {
    // Урок 15 (Pasado I): тема урока — прошедшее время. Фраза может не
    // содержать слов урока, но собрана из шаблона урока (t-past-bare
    // и др.) — это тоже «урочная» сборка
    const N = 15
    const p = richProgress(N)
    const rand = seededRand(42)
    let total = 0
    let onTopic = 0
    for (let i = 0; i < 80; i++) {
      const ex = makeExercise('build', p, rand, { lesson: N })
      if (!ex) continue
      total++
      if (isLessonBuild(ex, N)) onTopic++
    }
    expect(total).toBeGreaterThan(60)
    expect(onTopic / total).toBeGreaterThan(0.8)
  })

  it('аудио-режим включает фразы: услышь целую фразу — выбери перевод', () => {
    // Раньше аудио было только по отдельным словам. Половина аудио —
    // фразы (AUDIO_PHRASE_SHARE = 0.5, с откатами на слово на бедных
    // шаблонах наблюдается ~45–55%); у фразы 4 варианта с пояснениями
    const p = richProgress(13)
    const rand = seededRand(5)
    let total = 0
    let phrases = 0
    for (let i = 0; i < 60; i++) {
      const ex = makeExercise('audio', p, rand)
      if (!ex) continue
      total++
      if (!ex.phraseKey) continue
      phrases++
      // озвучка — вся фраза; после проверки показывается текст
      expect(ex.speak).toBeTruthy()
      expect(ex.options.length).toBe(4)
      // верный вариант — испанский перевод услышанной фразы
      expect(ex.options[ex.answerIndex]).toBe(ex.questionEs)
      // у каждого отвлекающего — пояснение «es «фраза»»
      for (const o of ex.options) {
        if (o === ex.questionEs) continue
        expect(ex.optionNotes?.[o], o).toMatch(/^es «.+»$/)
      }
    }
    expect(total).toBeGreaterThan(50)
    expect(phrases / total).toBeGreaterThan(0.3)
  })

  it('фразы-аудио по уроку — на теме урока (та же доля, что у сборок)', () => {
    const N = 15
    const p = richProgress(N)
    const rand = seededRand(11)
    let phrases = 0
    let onTopic = 0
    for (let i = 0; i < 80; i++) {
      const ex = makeExercise('audio', p, rand, { lesson: N })
      if (!ex?.phraseKey) continue
      phrases++
      if (isLessonBuild(ex, N)) onTopic++
    }
    // фразы-аудио реально собираются в практике по уроку
    expect(phrases).toBeGreaterThan(15)
    expect(onTopic / phrases).toBeGreaterThan(0.75)
  })
})

describe('makeExercise say («Di la frase»)', () => {
  it('say — промпт на испанском, эталон на русском, есть ввод кириллицей', () => {
    let ex: Exercise | null = null
    for (let i = 0; i < 20 && !ex; i++) ex = makeExercise('say', richProgress())
    expect(ex).not.toBeNull()
    expect(ex!.kind).toBe('say')
    // промпт — испанская фраза (что сказать), эталон — русская
    expect(ex!.questionEs).toBeTruthy()
    expect(ex!.answerRu).toBeTruthy()
    // запасной путь (Firefox) — набрать кириллицей: typeAnswer без
    // ударений в нижнем регистре, совпадает с эталоном после нормализации
    expect(normalizePhraseKey(ex!.typeAnswer ?? '')).toBe(normalizePhraseKey(ex!.answerRu))
    expect(ex!.hint).toBeTruthy()
  })

  it('say — тот же отбор материала, что у build: без встречавшихся слов фразы нет', () => {
    expect(makeExercise('say', emptyProgress())).toBeNull()
  })

  it('say — практикуется по уроку, как build', () => {
    const p = richProgress()
    // «Урочность» фраз ведётся долей LESSON_BUILD_SHARE (0.9): меньшая
    // часть упражнений — общий пул встречавшихся фраз, у них слов урока
    // может не быть. Проверяем ДОЛЮ на серии упражнений (как в build-
    // тесте выше) — единственный выбор флаковал в ~12% прогонов
    const lessonWords = lessonPool(13).map((w) => w.id)
    let onTopic = 0
    const phrases = 30
    for (let i = 0; i < phrases; i++) {
      const ex = makeExercise('say', p, Math.random, { lesson: 13 })
      expect(ex).not.toBeNull()
      expect(ex!.kind).toBe('say')
      if (ex!.wordIds.some((id) => lessonWords.includes(id))) onTopic++
    }
    expect(onTopic / phrases).toBeGreaterThan(0.75)
  })
})
