// ============================================================
// shared/data/words/index.ts — сводный словарь приложения.
//
// Экспортирует все слова и быстрые индексы для движка фраз,
// страниц и статистики. Порядок уроков задаёт curriculum.ts.
// ============================================================

import type { PartOfSpeech, Word } from '../../types'
import { LESSON_WORDS } from '../curriculum'
import { ADJECTIVES } from './adjectives'
import { MISC } from './misc'
import { DETERMINERS, PRONOUNS } from './pronouns'
import { NUMBERS } from './numbers'
import { NOUNS } from './nouns'
import { VERBS } from './verbs'
import {
  ADJECTIVES_EMOTIONS,
  ADVERBS_DIRECTION,
  NOUNS_ANIMALS,
  NOUNS_BODY2,
  NOUNS_CITY2,
  NOUNS_CLOTHES2,
  NOUNS_COUNTRIES,
  NOUNS_FAMILY2,
  NOUNS_FOOD2,
  NOUNS_HOUSE2,
  NOUNS_NATIONALITY,
  NOUNS_NATURE,
  NOUNS_PROF2,
  NOUNS_SCHOOL,
  NOUNS_SPORT,
  NOUNS_TRANSPORT2,
  ORDINALS,
  VERBS_EXPANSION,
} from './expansion'
import {
  ADJECTIVES_COLORS2,
  ADJECTIVES_PEOPLE2,
  ADJECTIVES_PROPS,
  ADVERBS_PLACE3,
  NOUNS_ANIMALS2,
  NOUNS_CITY3,
  NOUNS_FOOD3,
  NOUNS_HEALTH2,
  NOUNS_HOUSE2 as NOUNS_HOUSE2_W4,
  NOUNS_ABSTRACT,
  NOUNS_HOUSE3,
  NOUNS_THINGS3, NOUNS_INSECTS, NOUNS_FRUITS_CUBA, NOUNS_SEAFOOD, NOUNS_VIANDAS, NOUNS_KITCHEN, NOUNS_SHOPPING,
  NOUNS_MISC2,
  NOUNS_TRANSPORT3,
  VERBS3,
} from './expansion2'
import {
  ADJECTIVES3,
  ADVERBS_TIME2,
  APPEARANCE2,
  BODY3,
  CHORES2,
  DETERMINERS_MORE,
  HOUSE2,
  HOLIDAYS,
  PROFESSIONS3,
  RUSSIAN_FOOD,
  SEASONS,
  SHOP2,
  TECH2,
  TRANSPORT3,
  VERBS4,
} from './expansion3'
import { ADVS_FONDO, CONJ_FONDO, DAYS, LANGUAGES_WAVE7B, MONTHS, STATES_WAVE7B, VERBS_EPISODIO } from './expansion4'
import { MISC_WAVE9, VERBS_ALTERNANCIA, VERBS_CONDICIONAL } from './expansion5'
import { B1_VERBS } from './b1-verbs'
import { B1_WORDS } from './b1'
import { B2_VERBS } from './b2-verbs'
import { B2_WORDS } from './b2'
// Лёгкая часть переехала в ../pos — re-export для совместимости
// (тесты и ленивые страницы импортируют как раньше)
export { POS_LABELS } from '../../pos'

// расширение волны 3 (уроки 26–41) уже экспортирует NOUNS_HOUSE2 —
// волну 4 импортируем под алиасом NOUNS_HOUSE2_W4

/**
 * Все слова приложения (A1: 14 уроков; A2: уроки 15–22 — переключатель).
 * Порядок уроков задаёт curriculum.ts (частотность и разговорная
 * полезность для кубинцев): здесь назначаем словам номера уроков
 * и проверяем, что план покрывает словарь целиком — без пропусков и дублей.
 */
function buildAllWords(): Word[] {
  const lessonOf = new Map<string, number>()
  LESSON_WORDS.forEach((ids, i) => {
    for (const id of ids) {
      if (lessonOf.has(id)) throw new Error(`curriculum.ts: слово ${id} в уроках ${lessonOf.get(id)} и ${i + 1}`)
      lessonOf.set(id, i + 1)
    }
  })
  const raw: Word[] = [
    ...PRONOUNS,
    ...DETERMINERS,
    ...VERBS,
    ...NOUNS,
    ...ADJECTIVES,
    ...NUMBERS,
    ...MISC,
    // Волна 4 (уроки 42–51): добивание A1–A2 до полного покрытия
    ...ADJECTIVES_COLORS2,
    ...NOUNS_HEALTH2,
    ...ADJECTIVES_PROPS,
    ...NOUNS_HOUSE2_W4,
    ...NOUNS_CITY3,
    ...NOUNS_FOOD3,
    ...NOUNS_ANIMALS2,
    ...VERBS3,
    ...NOUNS_TRANSPORT3,
    ...ADVERBS_PLACE3,
    ...ADJECTIVES_PEOPLE2,
    ...NOUNS_MISC2,
    ...NOUNS_ABSTRACT,
    ...NOUNS_HOUSE3,
    ...NOUNS_THINGS3,
    // Волна 4, продолжение (уроки 55–60): «то, что нужно говорить на Кубе»
    ...NOUNS_INSECTS,
    ...NOUNS_FRUITS_CUBA,
    ...NOUNS_SEAFOOD,
    ...NOUNS_VIANDAS,
    ...NOUNS_KITCHEN,
    ...NOUNS_SHOPPING,
    // Волна 5 (уроки 61–75, P4): точечные дополнения A2
    ...ADVERBS_TIME2,
    ...SEASONS,
    ...VERBS4,
    ...ADJECTIVES3,
    ...DETERMINERS_MORE,
    ...HOLIDAYS,
    ...RUSSIAN_FOOD,
    ...HOUSE2,
    ...SHOP2,
    ...PROFESSIONS3,
    ...TRANSPORT3,
    ...TECH2,
    ...APPEARANCE2,
    ...BODY3,
    ...CHORES2,
    // Волна 6 (уроки 76–77, P4): календарь — дни и месяцы
    ...DAYS,
    ...MONTHS,
    // Волна 7б (урок 78): языки и состояния — закрытие остатка паритета
    ...LANGUAGES_WAVE7B,
    ...STATES_WAVE7B,
    // Волна 8 (урок 79): два прошедших — фон + эпизод (зеркало урока 75 vamos)
    ...CONJ_FONDO,
    ...ADVS_FONDO,
    ...VERBS_EPISODIO,
    // Волна 9 (уроки 80–84): зеркала уроков 76–80 vamos — чередование
    // согласных, условное «бы», запреты/давай, направление, маркеры
    ...VERBS_ALTERNANCIA,
    ...VERBS_CONDICIONAL,
    ...MISC_WAVE9,
    // Волна B1 (уроки 85–120): глаголы движения, видовые пары,
    // пороговая тематика — см. b1-verbs.ts / b1.ts
    ...B1_VERBS,
    ...B1_WORDS,
    // Волна B2 (уроки 121–160): сослагательное, коннекторы, глаголы
    // с предлогами, верхний порог — см. b2-verbs.ts / b2.ts
    ...B2_VERBS,
    ...B2_WORDS,
    // Расширение A1–A2 (уроки 26–41)
    ...NOUNS_FAMILY2,
    ...NOUNS_ANIMALS,
    ...NOUNS_NATURE,
    ...NOUNS_FOOD2,
    ...NOUNS_HOUSE2,
    ...NOUNS_CITY2,
    ...ADVERBS_DIRECTION,
    ...NOUNS_PROF2,
    ...NOUNS_BODY2,
    ...NOUNS_TRANSPORT2,
    ...NOUNS_CLOTHES2,
    ...NOUNS_SPORT,
    ...NOUNS_SCHOOL,
    ...NOUNS_COUNTRIES,
    ...NOUNS_NATIONALITY,
    ...ADJECTIVES_EMOTIONS,
    ...ORDINALS,
    ...VERBS_EXPANSION,
  ]
  return raw.map((w) => {
    const lesson = lessonOf.get(w.id)
    if (!lesson) throw new Error(`curriculum.ts: слово ${w.id} не входит ни в один урок`)
    return lesson !== w.lesson ? { ...w, lesson } : w
  })
}

export const ALL_WORDS: Word[] = buildAllWords()

/** Количество слов в словаре (для статистики и дашборда) */
export const WORD_COUNT = ALL_WORDS.length

/** Быстрый поиск слова по идентификатору */
export const WORDS_BY_ID: Readonly<Record<string, Word>> = Object.fromEntries(
  ALL_WORDS.map((w) => [w.id, w]),
)

/** Получить слово по id (с проверкой существования) */
export function getWord(id: string): Word {
  const w = WORDS_BY_ID[id]
  if (!w) throw new Error(`Неизвестный идентификатор слова: ${id}`)
  return w
}

/** Безопасный поиск по id (возвращает undefined, если слова нет) */
export function findWord(id: string): Word | undefined {
  return WORDS_BY_ID[id]
}

/** Слова по частям речи (для страницы «Слова» и статистики) */
export function wordsByPos(pos: PartOfSpeech): Word[] {
  return ALL_WORDS.filter((w) => w.pos === pos)
}

/** Слова конкретного урока в исходном порядке */
export function wordsByLesson(lesson: number): Word[] {
  return ALL_WORDS.filter((w) => w.lesson === lesson)
}

