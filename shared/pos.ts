// ============================================================
// shared/pos.ts — подписи частей речи (лёгкий модуль).
// Выделен из data/words: нужен на дашборде и карточках слов,
// а весь словарь в стартовый бандл тянуть нельзя.
// ============================================================

import type { PartOfSpeech } from './types'

/** Человеческое название части речи (интерфейс — испанский) */

export const POS_LABELS: Record<PartOfSpeech, { es: string; icon: string }> = {
  pronoun: { es: 'pronombres', icon: 'user' },
  possessive: { es: 'posesivos', icon: 'handshake' },
  verb: { es: 'verbos', icon: 'activity' },
  noun: { es: 'sustantivos', icon: 'package' },
  adjective: { es: 'adjetivos', icon: 'palette' },
  preposition: { es: 'preposiciones', icon: 'compass' },
  adverb: { es: 'adverbios', icon: 'clock' },
  question: { es: 'preguntas', icon: 'circle-question-mark' },
  conjunction: { es: 'conjunciones', icon: 'link' },
  number: { es: 'números', icon: 'hash' },
  phrase: { es: 'frases', icon: 'message-circle' },
}
