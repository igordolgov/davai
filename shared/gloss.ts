// ============================================================
// shared/gloss.ts — пословный разбор русской фразы.
//
// При неверном ответе помимо правила показывается «разбор»:
// каждое слово фразы — с переводом из словаря. Личные формы
// глаголов распознаются (работаю → работать): строится
// индекс всех словарных форм (база, падежные формы, спряжение,
// формы прилагательных, множественное число).
// ============================================================

import type { Word } from './types'
import { RU_CASES, type RuCase } from './types'
import { ALL_WORDS } from './data/words'
import { ruNounForm, stripAccent } from './phrases/ru-morph'

/** Одно слово разбора: само слово и его перевод (null — нет в словаре) */
export interface GlossEntry {
  ru: string
  /** Перевод слова или формы; null — слова нет в словаре */
  es: string | null
  /** Базовая форма, если это личная форма глагола (работаю → работать) */
  base?: string
}

type IndexHit = { word: Word; es: string | null }

let formIndex: Map<string, IndexHit> | null = null

/** Индекс всех словарных форм: русская форма (ниже регистром) → слово */
function index(): Map<string, IndexHit> {
  if (formIndex) return formIndex
  const map = new Map<string, IndexHit>()
  const put = (ru: string, word: Word) => {
    const key = stripAccent(ru).toLowerCase()
    if (key && !map.has(key)) map.set(key, { word, es: null })
  }
  const putEs = (ru: string, word: Word, es: string) => {
    const key = stripAccent(ru).toLowerCase()
    if (key && !map.has(key)) map.set(key, { word, es })
  }
  for (const w of ALL_WORDS) {
    put(w.ru, w)
    if (w.ruAccent) put(w.ruAccent, w)
    // существительные: падежные формы с переводом-глоссом
    if (w.pos === 'noun') {
      for (const cas of RU_CASES as RuCase[]) {
        for (const num of ['sg', 'pl'] as const) {
          if (w.pluralOnly && num === 'sg') continue
          if (w.singularOnly && num === 'pl') continue
          putEs(ruNounForm(w, cas, num), w, w.es)
        }
      }
    }
    if (w.verb) {
      // инфинитив + все личные формы с переводом «esInf / глосс»
      putEs(w.ru, w, w.verb.esInf ?? w.es)
      for (const f of Object.values(w.verb.forms)) putEs(f, w, w.verb.esInf ?? w.es)
    }
    if (w.adj) {
      for (const f of [w.adj.m, w.adj.f, w.adj.n, w.adj.pl]) putEs(f, w, w.es)
    }
    if (w.nounPlural) putEs(w.nounPlural, w, w.es)
  }
  formIndex = map
  return map
}

/** Очистить токен от пунктуации и ударения */
function cleanToken(token: string): string {
  return stripAccent(token.replace(/[¿?¡!.,;:«»]/g, '')).trim()
}

/**
 * Разбор фразы по словам: для каждого слова — перевод из словаря.
 * Личные формы глаголов узнаются: работаю → работать (esInf).
 */
export function glossSentence(text: string): GlossEntry[] {
  return text
    .split(/\s+/)
    .map(cleanToken)
    .filter(Boolean)
    .map((ru) => {
      const hit = index().get(ru.toLowerCase())
      if (hit) {
        return {
          ru,
          es: hit.es ?? hit.word.es,
          base: hit.word.verb ? hit.word.ru : undefined,
        }
      }
      return { ru, es: null }
    })
}

/**
 * Готовый текст разбора для показа: «работаю — trabajar · книгу — el libro …».
 * Слова без перевода пропускаются; если переведённых нет — null.
 */
export function glossLine(text: string): string | null {
  const parts = glossSentence(text)
    .filter((e) => e.es)
    .map((e) => `${e.ru} — ${e.es}`)
  return parts.length ? parts.join(' · ') : null
}
