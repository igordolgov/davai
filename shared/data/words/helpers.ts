// ============================================================
// shared/data/words/helpers.ts — фабрики для компактного описания словаря.
//
// Головное слово — русское, глосс — испанский.
// ruAccent — форма с ударением (ко́фе) для карточек: ударение —
// одна из главных трудностей кубинцев в русском.
// ============================================================

import type {
  AdjectiveForms,
  DeterminerData,
  Gender,
  GramNumber,
  NounClass,
  PronounData,
  VerbData,
  Word,
} from '../../types'

/** Формы глагола из массива [я, ты, он/она, мы, вы, они] */
export function forms(arr: [string, string, string, string, string, string]): Record<import('../../types').VerbPerson, string> {
  return { '1s': arr[0], '2s': arr[1], '3s': arr[2], '1p': arr[3], '2p': arr[4], '3p': arr[5] }
}

/** Глагол: ru — инфинитив, es — испанский глосс */
export function v(
  id: string,
  ru: string,
  es: string,
  lesson: number,
  verb: VerbData,
  extra: Partial<Word> = {},
): Word {
  return { id, pos: 'verb', ru, es, lesson, verb, ...extra }
}

/** Существительное: ru — им.п. ед.ч., es — глосс с артиклем (показывает род исп.) */
export function n(
  id: string,
  ru: string,
  es: string,
  gender: Gender,
  lesson: number,
  cls: NounClass,
  extra: Partial<Word> = {},
): Word {
  return { id, pos: 'noun', ru, es, gender, lesson, nounClass: cls, ...extra }
}

/** Формы им.п. прилагательного по мужской форме: хороший → хорошая/хорошее/хорошие */
export function ruA(m: string): AdjectiveForms {
  const stem = m.slice(0, -2)
  const end = m.slice(-2)
  const lastStem = stem.slice(-1)
  const sib = 'жшчщ'.includes(lastStem)
  const velar = 'кгх'.includes(lastStem)
  if (end === 'ий') {
    // свежий/хороший → свежая/свежее/свежие; синий → синяя/синее/синие.
    // ж.р.: после шипящих и заднеязычных — «ая» (свежая, маленькая),
    // после мягких — «яя» (синяя). ср.р.: после заднеязычных — «ое»
    // (маленькое), иначе «ее» (свежее, хорошее)
    return {
      m,
      f: stem + (sib || velar ? 'ая' : 'яя'),
      n: stem + (velar ? 'ое' : 'ее'),
      pl: stem + 'ие',
    }
  }
  if (end === 'ой') {
    // большой → большая/большое/большие; простой → простые
    return { m, f: stem + 'ая', n: stem + 'ое', pl: stem + (sib || velar ? 'ие' : 'ые') }
  }
  // новый → новая/новое/новые
  return { m, f: stem + 'ая', n: stem + 'ое', pl: stem + 'ые' }
}

/** Прилагательное: ru — м.р., es — глосс (м.р.), esF — жен. форма исп. */
export function a(
  id: string,
  ru: string,
  es: string,
  lesson: number,
  esF?: string,
  extra: Partial<Word> = {},
): Word {
  return { id, pos: 'adjective', ru, es, esF, lesson, adj: ruA(ru), ...extra }
}

/** Личное местоимение */
export function p(
  id: string,
  ru: string,
  es: string,
  lesson: number,
  pron: PronounData,
  extra: Partial<Word> = {},
): Word {
  return { id, pos: 'pronoun', ru, es, lesson, pronoun: pron, ...extra }
}

/** Определитель (мой, этот) с согласованием */
export function d(
  id: string,
  ru: string,
  es: string,
  lesson: number,
  det: DeterminerData,
  extra: Partial<Word> = {},
): Word {
  return { id, pos: 'possessive', ru, es, lesson, det, ...extra }
}

/** Предлог */
export function prep(id: string, ru: string, es: string, lesson: number, nounClasses: NounClass[], extra: Partial<Word> = {}): Word {
  return { id, pos: 'preposition', ru, es, lesson, nounClasses, ...extra }
}

/** Наречие */
export function adv(id: string, ru: string, es: string, lesson: number, extra: Partial<Word> = {}): Word {
  return { id, pos: 'adverb', ru, es, lesson, ...extra }
}

/** Вопросительное слово */
export function qw(id: string, ru: string, es: string, lesson: number, extra: Partial<Word> = {}): Word {
  return { id, pos: 'question', ru, es, lesson, ...extra }
}

/** Союз */
export function conj(id: string, ru: string, es: string, lesson: number, extra: Partial<Word> = {}): Word {
  return { id, pos: 'conjunction', ru, es, lesson, ...extra }
}

/** Числительное */
export function num(id: string, ru: string, es: string, lesson: number, extra: Partial<Word> = {}): Word {
  return { id, pos: 'number', ru, es, lesson, ...extra }
}

/** Вежливая фраза-формула (спасибо, до свидания, дайте) */
export function ph(id: string, ru: string, es: string, lesson: number, extra: Partial<Word> = {}): Word {
  return { id, pos: 'phrase', ru, es, lesson, ...extra }
}

/** Форма с ударением: acc('кофе','ко́фе') — комбинированное ударение U+0301 */
export function acc(word: Word, accent: string): Word {
  return { ...word, ruAccent: accent }
}

export type { GramNumber }
