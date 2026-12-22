// ============================================================
// shared/achievements.ts — бейджи-достижения.
//
// Каждое достижение — условие над прогрессом. Вычисляется на
// клиенте, полученные сохраняются в progress.achievements.
// ============================================================

import type { Progress } from './types'
import { ALL_WORDS } from './data/words'
import { LESSONS } from './data/lessons'
import { knownSet, spokenTotal } from './progress-core'
import { phraseStats, progressByLessons } from './stats'
import { currentStreak } from './streak'
import { levelFromXp } from './gamify'

/** Описание достижения */
export interface Achievement {
  id: string
  icon: string
  titleEs: string
  descEs: string
  /** Проверка: получено ли достижение при данном прогрессе */
  check: (ctx: AchievementContext) => boolean
}

/** Контекст проверки (вычисляется один раз за прогон) */
export interface AchievementContext {
  known: Set<string>
  wordsKnown: number
  phrasesKnown: number
  answersCorrect: number
  streak: number
  lessonsDone: number
  /** Сколько фраз собрано на практике (Σ practiced по всем фразам) */
  phrasesPracticed: number
  /** Есть фраза, собранная без ошибок с первого раза */
  phraseFirstTry: boolean
  /** Сколько фраз произнесено вслух в микрофон (Σ по spokenPhrases) */
  spokenTotal: number
  /** Текущий уровень XP (см. gamify.levelFromXp) */
  level: number
  /** Сданные экзамены (/exam): id'ы с взятой датой первой сдачи */
  examsPassed: string[]
}

/** Все достижения приложения */
export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first-word',
    icon: 'sprout',
    titleEs: 'Primera palabra',
    descEs: 'Aprende tu primera palabra',
    check: (c) => c.wordsKnown >= 1,
  },
  {
    id: 'words-10',
    icon: 'letter-text',
    titleEs: 'Diez palabras',
    descEs: 'Aprende 10 palabras',
    check: (c) => c.wordsKnown >= 10,
  },
  {
    id: 'words-50',
    icon: 'library',
    titleEs: 'Cincuenta',
    descEs: 'Aprende 50 palabras',
    check: (c) => c.wordsKnown >= 50,
  },
  {
    id: 'words-100',
    icon: 'star',
    titleEs: 'Cien palabras',
    descEs: 'Aprende 100 palabras',
    check: (c) => c.wordsKnown >= 100,
  },
  {
    id: 'words-200',
    icon: 'graduation-cap',
    titleEs: 'Ciento cincuenta',
    descEs: 'Aprende 150 palabras',
    check: (c) => c.wordsKnown >= 150,
  },
  {
    id: 'words-all',
    icon: 'crown',
    titleEs: 'Diccionario completo',
    descEs: 'Aprende todo el diccionario',
    check: (c) => c.wordsKnown >= ALL_WORDS.length,
  },
  {
    id: 'phrases-100',
    icon: 'message-circle',
    titleEs: 'Cien frases',
    descEs: 'Desbloquea 100 frases',
    check: (c) => c.phrasesKnown >= 100,
  },
  {
    id: 'phrases-1000',
    icon: 'mic',
    titleEs: 'Mil frases',
    descEs: 'Desbloquea 1000 frases',
    check: (c) => c.phrasesKnown >= 1000,
  },
  {
    id: 'phrases-10000',
    icon: 'sparkle',
    titleEs: 'Diez mil frases',
    descEs: 'Desbloquea 10 000 frases',
    check: (c) => c.phrasesKnown >= 10000,
  },
  {
    id: 'phrases-100000',
    icon: 'flame',
    titleEs: 'Cien mil frases',
    descEs: 'Desbloquea 100 000 frases',
    check: (c) => c.phrasesKnown >= 100000,
  },
  {
    id: 'phrases-practiced-100',
    icon: 'mic',
    titleEs: 'Cien frases practicadas',
    descEs: 'Construye 100 frases en la práctica',
    check: (c) => c.phrasesPracticed >= 100,
  },
  {
    id: 'spoken-1',
    icon: 'mic',
    titleEs: 'Primera en voz alta',
    descEs: 'Di una frase al micrófono',
    check: (c) => c.spokenTotal >= 1,
  },
  {
    id: 'spoken-25',
    icon: 'mic',
    titleEs: 'Veinticinco dichas',
    descEs: 'Di 25 frases en voz alta',
    check: (c) => c.spokenTotal >= 25,
  },
  {
    id: 'spoken-100',
    icon: 'volume-2',
    titleEs: 'Cien en voz alta',
    descEs: 'Di 100 frases en voz alta — ya hablas',
    check: (c) => c.spokenTotal >= 100,
  },
  {
    id: 'phrase-first-try',
    icon: 'medal',
    titleEs: 'A la primera',
    descEs: 'Construye una frase sin errores a la primera',
    check: (c) => c.phraseFirstTry,
  },
  {
    id: 'streak-3',
    icon: 'zap',
    titleEs: 'Tres días',
    descEs: 'Estudia 3 días seguidos',
    check: (c) => c.streak >= 3,
  },
  {
    id: 'streak-7',
    icon: 'calendar',
    titleEs: 'Semana de fuerza',
    descEs: 'Estudia 7 días seguidos',
    check: (c) => c.streak >= 7,
  },
  {
    id: 'streak-30',
    icon: 'trophy',
    titleEs: 'Mes de hábito',
    descEs: 'Estudia 30 días seguidos',
    check: (c) => c.streak >= 30,
  },
  {
    id: 'answers-50',
    icon: 'target',
    titleEs: 'Cincuenta respuestas',
    descEs: 'Da 50 respuestas correctas',
    check: (c) => c.answersCorrect >= 50,
  },
  {
    id: 'answers-200',
    icon: 'award',
    titleEs: 'Doscientas respuestas',
    descEs: 'Da 200 respuestas correctas',
    check: (c) => c.answersCorrect >= 200,
  },
  {
    id: 'first-lesson',
    icon: 'rocket',
    titleEs: 'Despegue',
    descEs: 'Completa la primera lección',
    check: (c) => c.lessonsDone >= 1,
  },
  {
    id: 'lessons-10',
    icon: 'compass',
    titleEs: 'Diez lecciones',
    descEs: 'Completa 10 lecciones',
    check: (c) => c.lessonsDone >= 10,
  },
  {
    id: 'all-pronouns',
    icon: 'user',
    titleEs: 'Todos los pronombres',
    descEs: 'Aprende todos los pronombres',
    check: (c) => ALL_WORDS.filter((w) => w.pos === 'pronoun').every((w) => c.known.has(w.id)),
  },
  {
    id: 'all-prepositions',
    icon: 'compass',
    titleEs: 'Maestro de preposiciones',
    descEs: 'Aprende todas las preposiciones: se abren miles de frases',
    check: (c) => ALL_WORDS.filter((w) => w.pos === 'preposition').every((w) => c.known.has(w.id)),
  },
  {
    id: 'verbs-25',
    icon: 'activity',
    titleEs: 'Veinticinco verbos',
    descEs: 'Aprende 25 verbos',
    check: (c) => ALL_WORDS.filter((w) => w.pos === 'verb' && c.known.has(w.id)).length >= 25,
  },
  // Уровни XP: вехи длинной прогрессии (см. gamify.ts) — бейдж на
  // пятом, десятом и двадцатом уровне
  {
    id: 'level-5',
    icon: 'zap',
    titleEs: 'Nivel 5',
    descEs: 'Alcanza el nivel 5',
    check: (c) => c.level >= 5,
  },
  {
    id: 'level-10',
    icon: 'rocket',
    titleEs: 'Nivel 10',
    descEs: 'Alcanza el nivel 10',
    check: (c) => c.level >= 10,
  },
  {
    id: 'level-20',
    icon: 'trophy',
    titleEs: 'Nivel 20',
    descEs: 'Alcanza el nivel 20',
    check: (c) => c.level >= 20,
  },
  // Экзамены (/exam): бейдж за первую сдачу порога (80%) каждого уровня —
  // подтверждение уровня без подсказок и повторных попыток на вопрос
  {
    id: 'exam-a1',
    icon: 'medal',
    titleEs: 'Examen A1',
    descEs: 'Aprueba el examen A1: 20 preguntas sin pistas, umbral 80%',
    check: (c) => c.examsPassed.includes('a1'),
  },
  {
    id: 'exam-a2',
    icon: 'graduation-cap',
    titleEs: 'Examen A2',
    descEs: 'Aprueba el examen final A2 — todo el curso bajo control',
    check: (c) => c.examsPassed.includes('a2'),
  },
]

/**
 * Вычислить контекст достижений из прогресса.
 */
export function achievementContext(progress: Progress): AchievementContext {
  const known = knownSet(progress)
  const lessons = progressByLessons(progress)
  // Речевые счётчики: сколько фраз собрано и есть ли «без ошибок с первого раза»
  let phrasesPracticed = 0
  let phraseFirstTry = false
  for (const pp of Object.values(progress.phrases)) {
    phrasesPracticed += pp.practiced
    if (pp.practiced === 1 && pp.correct === 1) phraseFirstTry = true
  }
  return {
    known,
    wordsKnown: known.size,
    phrasesKnown: phraseStats(progress).known,
    answersCorrect: progress.answers.correct,
    streak: currentStreak(progress),
    lessonsDone: lessons.filter((l) => l.ratio >= 1).length,
    phrasesPracticed,
    phraseFirstTry,
    spokenTotal: spokenTotal(progress),
    level: levelFromXp(progress.xp ?? 0),
    examsPassed: Object.entries(progress.exams ?? {})
      .filter(([, r]) => r.passedAt !== undefined)
      .map(([id]) => id),
  }
}

/**
 * Применить достижения: возвращает список НАЧАЛЬНЫХ достижений
 * (для уведомлений) и обновляет progress.achievements.
 */
export function evaluateAchievements(progress: Progress, now: number = Date.now()): Achievement[] {
  const ctx = achievementContext(progress)
  const newly: Achievement[] = []
  for (const a of ACHIEVEMENTS) {
    if (!progress.achievements[a.id] && a.check(ctx)) {
      progress.achievements[a.id] = now
      newly.push(a)
    }
  }
  return newly
}
