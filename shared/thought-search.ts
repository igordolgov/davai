// ============================================================
// shared/thought-search.ts — «Traductor de ideas» v1 (волна 3,
// зеркало vamos). Испаноговорящий пишет мысль ПО-ИСПАНСКИ,
// находим фразы курса, которые её выражают (русские реплики).
//
// Индекс — детерминированная выборка фраз генератора
// (walkFillsBounded: бюджет листьев на шаблон, пространство
// комбинаторики обходится с шагом, варианты aff/neg/qw), поиск —
// по нормализованным испанским токенам: без диакритики/пунктуации
// («cuanto» ↔ «¿Cuánto?»), точное слово либо общий префикс от 4
// букв («cuesta» ↔ «cuestan», «trabajo» ↔ «trabajamos»).
//
// Почему walkFillsBounded, а не полная заливка: пространство
// davai ~2.5 млн фраз — полный обход невозможен; bounded-обход
// спускается по ограниченному пути (~1 с на весь индекс) и
// детерминирован (одинаковые результаты между запусками).
//
// Модуль тяжёлый (тянет словарь и шаблоны) — страницей
// импортируется динамически, индекс строится один раз на сессию.
// ============================================================
import { TEMPLATES } from './phrases/templates'
import { walkFillsBounded } from './phrases/engine'
import { ALL_WORDS } from './data/words'

/** Вариант перевода мысли: русская фраза + испанский + источник */
export interface ThoughtHit {
  /** Реплика на языке обучения (русский) — то, что нужно сказать */
  ru: string
  /** Испанское выражение, по которому искали */
  es: string
  templateId: string
  lesson: number
  group: string
}

/** Индекс поиска: фразы с предвычисленными токенами */
export interface ThoughtIndex {
  phrases: Array<ThoughtHit & { tokens: Set<string> }>
}

/**
 * Нормализация строки для поиска: нижний регистр, диакритика
 * снимается (NFD), срез подсказок-маркеров «(así no se dice)»,
 * пунктуация → пробелы.
 */
export function normEs(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/\([^)]*\)/g, ' ')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .join(' ')
}

/**
 * Построить индекс: для каждого шаблона — не более maxLeaves
 * заливок (шаг обхода покрывает всё пространство понемногу),
 * для каждой — все варианты шаблона. Дубликаты убираются.
 */
export function buildThoughtIndex(opts: { maxLeaves?: number } = {}): ThoughtIndex {
  // Пространство davai компактнее vamos: сборка ~0.2 с на 80 листьях,
  // поэтому бюджет выше (300) — шире покрытие словаря в выдаче (~1 с)
  const maxLeaves = opts.maxLeaves ?? 300
  const known = new Set(ALL_WORDS.map((w) => w.id))
  const seen = new Set<string>()
  const phrases: ThoughtIndex['phrases'] = []

  for (const t of TEMPLATES) {
    walkFillsBounded(
      t,
      known,
      (fill, kind) => {
        let ru: string
        let es: string
        try {
          ru = t.render(fill, kind)
          es = t.es(fill, kind)
        } catch {
          return
        }
        if (!ru.trim() || !es.trim()) return
        const key = ru + '\n' + es
        if (seen.has(key)) return
        seen.add(key)
        phrases.push({
          ru,
          es,
          templateId: t.id,
          lesson: t.lesson,
          group: t.group,
          tokens: new Set(normEs(es).split(' ')),
        })
      },
      { maxLeaves },
    )
  }
  return { phrases }
}

/**
 * Оценка совпадения запроса с фразой: сумма по токенам запроса —
 * точное слово (длинные дороже коротких) или общий префикс от 4 букв
 * (стем: «cuesta» ↔ «cuestan», «trabajo» ↔ «trabajamos»).
 */
function phraseScore(queryTokens: string[], tokens: Set<string>): number {
  let score = 0
  for (const qt of queryTokens) {
    if (tokens.has(qt)) {
      score += qt.length >= 3 ? 3 : 1
      continue
    }
    let best = 0
    for (const pt of tokens) {
      const m = Math.min(qt.length, pt.length)
      if (m >= 4 && (pt.startsWith(qt) || qt.startsWith(pt))) {
        best = Math.max(best, 2)
        if (best === 2) break
      }
    }
    score += best
  }
  return score
}

/**
 * Поиск мысли: топ совпадений по числу совпавших слов; при равенстве
 * — ближе по длине фразы к длине запроса, затем по уроку.
 */
export function searchThought(
  index: ThoughtIndex,
  query: string,
  limit = 12,
): ThoughtHit[] {
  const queryTokens = normEs(query).split(' ')
  if (queryTokens.length === 0) return []

  const scored: Array<{ hit: ThoughtHit; score: number; len: number }> = []
  for (const p of index.phrases) {
    const score = phraseScore(queryTokens, p.tokens)
    if (score > 0) {
      const { tokens: _tokens, ...hit } = p
      scored.push({ hit, score, len: p.tokens.size })
    }
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score
    const target = queryTokens.length
    return Math.abs(a.len - target) - Math.abs(b.len - target)
      || a.hit.lesson - b.hit.lesson
      || a.hit.es.localeCompare(b.hit.es)
  })

  return scored.slice(0, limit).map((s) => s.hit)
}
