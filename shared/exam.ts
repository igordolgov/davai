// ============================================================
// shared/exam.ts — экзамен-режим (/exam): реестр экзаменов и пул.
//
// Строгая проверка уровня: 20 вопросов из ПОЙДЕННОГО материала
// (слова и фразы уроков, которые пользователь уже встречал),
// льготы практики отключены:
// — одна попытка на вопрос (нет круга «повторение ошибок»);
// — нет адаптивной сложности (после двух ошибок не упрощаем);
// — нет XP за ответ, прогресс слов и дневная цель не трогаются
//   (экзамен — измерение, а не учёба);
// — нет «Di la frase»: микрофон зависит от окружения и браузера —
//   в экзамене это несправедливый фактор.
//
// Результат — процент верных (см. exam-core.ts); порог сдан →
// бейдж + разовый бонус XP. Пытаться можно сколько угодно:
// лучший результат сохраняется.
//
// Зеркало vamos f592658 с реестрами курса davai: A1 = уроки 1–14
// (A1_LAST_LESSON), A2 = весь курс (1–84) кумулятивно.
// ============================================================

import type { Progress, Word } from './types'
import { levelMaxLesson, LEVEL_ORDER, type LevelId } from './data/lessons'
import { practicePool } from './practice'
import type { Exercise, ExerciseKind } from './practice'
import { WORDS_BY_ID } from './data/words'

// Чистая арифметика попыток — из лёгкого ядра (re-export для страниц:
// они импортируют одним модулем и не думают, где что лежит)
export {
  EXAM_QUESTIONS,
  EXAM_PASS_PERCENT,
  EXAM_BONUS_XP,
  EXAM_TIME_LIMITS,
  EXAM_TIME_DEFAULT_SEC,
  EXAM_TIMEOUT_NEXT_MS,
  examPercent,
  applyExamResult,
  mergeExamRecords,
  type ExamId,
  type ExamOutcome,
} from './exam-core'

import { EXAM_QUESTIONS, EXAM_BONUS_XP } from './exam-core'
import type { ExamId } from './exam-core'

/** Минимум материала в пуле: меньше — экзамен не показываем,
 *  иначе 20 вопросов выроются из дюжины слов и процент ничего
 *  не измерит */
export const EXAM_MIN_POOL = 30

/** Определение одного экзамена */
export interface ExamDef {
  id: ExamId
  /** Уровень, который подтверждает экзамен */
  level: LevelId
  /** Разовый бонус XP за ПЕРВУЮ сдачу (addXp учитывает бустер ×2) */
  bonusXp: number
}

/** Экзамены приложения (порядок = порядок в меню) */
export const EXAMS: ExamDef[] = [
  // A1: уроки 1–14 — базовый словарь и present/futuro
  { id: 'a1', level: 'a1', bonusXp: EXAM_BONUS_XP.a1 },
  // A2: весь курс (1–84) — pasado, аспект, imperativo, Conjugaciones;
  // кумулятивно: итоговый экзамен проверяет и материал A1
  { id: 'a2', level: 'a2', bonusXp: EXAM_BONUS_XP.a2 },
  // B1: уроки 1–120 кумулятивно — движение, видовые пары, падежи,
  // сложные фразы; гейт уровня сравнивает ординалы (пользователь b2
  // сохраняет доступ к экзамену b1)
  { id: 'b1', level: 'b1', bonusXp: EXAM_BONUS_XP.b1 },
]

/** Бонус XP за первую сдачу конкретного экзамена */
export function examBonusXp(examId: ExamId): number {
  return EXAM_BONUS_XP[examId] ?? 0
}

/** Описание экзамена по id */
export function examDef(id: string): ExamDef | undefined {
  return EXAMS.find((e) => e.id === id)
}

/**
 * Пул экзамена: слова диапазона уровня, которые пользователь УЖЕ
 * встречал (уроки, практика) или выучил. Незнакомые слова будущих
 * уроков не спрашиваем — экзамен меряет пройденное, а не «вперед».
 * Для A1 — только уроки 1–14; для A2 — весь курс (кумулятивно).
 */
export function examPool(progress: Progress, examId: ExamId): Word[] {
  const def = examDef(examId)
  if (!def) return []
  const max = levelMaxLesson(def.level)
  // practicePool уже даёт «встречавшийся материал» (в процессе +
  // выученное), но «выученное» не ограничивает уроками — слова A2
  // просочились бы в экзамен A1. Фильтруем диапазон сами
  return practicePool(progress, max).filter((w) => w.lesson <= max)
}

/** Результат гейта экзамена */
export interface ExamGate {
  /** Экзамен можно сдавать */
  ok: boolean
  /** Слов в пуле (для сообщений) */
  count: number
  /** Причина отказа: пусто / мало материала / уровень не включён */
  reason?: 'empty' | 'few' | 'level'
}

/** Гейт экзамена: достаточно ли материала (и включён ли уровень) */
export function examGate(progress: Progress, examId: ExamId): ExamGate {
  const def = examDef(examId)
  if (!def) return { ok: false, count: 0, reason: 'empty' }
  // Экзамен подтверждает уровень — сам уровень должен быть включён
  // на странице уроков (settings.level), иначе сдача «на бумаге».
  // Сравнение по ординалам, не по равенству: пользователь уровня b1
  // сохраняет доступ к экзамену a2 (регрессия жёсткой проверки)
  const activeLevel = progress.settings.level ?? 'a1'
  if (LEVEL_ORDER[def.level] > LEVEL_ORDER[activeLevel]) {
    return { ok: false, count: 0, reason: 'level' }
  }
  const count = examPool(progress, examId).length
  if (count === 0) return { ok: false, count, reason: 'empty' }
  if (count < EXAM_MIN_POOL) return { ok: false, count, reason: 'few' }
  return { ok: true, count }
}

/**
 * Набор типов вопросов экзамена: фиксированная смесь БЕЗ адаптивности —
 * каждый тип представлен в каждой попытке. «Di la frase» исключён
 * (микрофон — несправедливый фактор: шум, браузер, права).
 * Раскладка на 20: выбор 6, сборка 6, аудио 4, ввод 4.
 */
export function examKindBag(rand: () => number = Math.random): ExerciseKind[] {
  const bag: ExerciseKind[] = [
    ...Array<ExerciseKind>(6).fill('choice'),
    ...Array<ExerciseKind>(6).fill('build'),
    ...Array<ExerciseKind>(4).fill('audio'),
    ...Array<ExerciseKind>(4).fill('active'),
  ]
  // Fisher–Yates на месте
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[bag[i], bag[j]] = [bag[j]!, bag[i]!]
  }
  return bag
}

/** Есть ли хоть какой-то сдабываемый экзамен (карточка на дашборде) */
export function hasExamMaterial(progress: Progress): boolean {
  return EXAMS.some((e) => examGate(progress, e.id).ok)
}

/**
 * Урок упражнения (для разбора попытки по темам — по мотивам
 * Полиглота, где экзамен показывает оценку по каждому уроку).
 * Фраза смешивает слова разных уроков — берём МАКСИМАЛЬНЫЙ: тема
 * фразы всегда моложе своих слов (шаблон урока N живёт на словаре
 * 1–N), поэтому старший урок слова — честный прокси темы вопроса.
 * Для словного упражнения это точный номер урока.
 */
export function exerciseLesson(ex: Exercise): number {
  let lesson = 0
  for (const id of ex.wordIds) {
    const w = WORDS_BY_ID[id]
    if (w && w.lesson > lesson) lesson = w.lesson
  }
  return lesson
}

/** Слагаемое разбора: урок → верных/неверных в этой попытке */
export interface ExamLessonStat {
  lesson: number
  correct: number
  wrong: number
}

/**
 * Разбор попытки по урокам: только темы с ошибками, отсортированные
 * по числу промахов (сверху — то, что стоит потренировать перед
 * пересдачей). Чистые темы не показываем: они не требуют действия.
 */
export function examLessonBreakdown(stats: Record<number, { correct: number; wrong: number }>): ExamLessonStat[] {
  return Object.entries(stats)
    .map(([n, s]) => ({ lesson: Number(n), correct: s.correct, wrong: s.wrong }))
    .filter((s) => s.wrong > 0)
    .sort((a, b) => b.wrong - a.wrong || b.lesson - a.lesson)
}
