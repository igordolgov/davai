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
 * Формы одного слова сводятся к базовой — иначе «mis amigos» не находит
 * «Mi amigo» из-за числа артикля. Только служебные (артикли-притяжательные
 * и указательные в формах числа/рода); значимые слова покрывает стем.
 */
const ES_FORM_BASE: Record<string, string> = {
  mis: 'mi', tus: 'tu', sus: 'su', nuestras: 'nuestro', nuestros: 'nuestro',
  vuestras: 'vuestro', vuestros: 'vuestro', esta: 'este', estos: 'este', estas: 'este',
  esa: 'ese', esos: 'ese', esas: 'ese',
}

/** Токены с нормализацией форм */
function tokensOf(s: string): Set<string> {
  const out = new Set<string>()
  for (const tk of normEs(s).split(' ')) out.add(ES_FORM_BASE[tk] ?? tk)
  return out
}

/**
 * Построить индекс: для каждого шаблона — несколько проходов
 * walkFillsBounded с разными offset. Один проход с большим stride
 * берёт на верхней оси всегда первую опцию (местоимение, глагол) —
 * проходы с разными offset покрывают разные слова на осях
 * (зеркало аудита vamos: «переводчик находит очень мало фраз»). Для
 * каждой заливки — все варианты шаблона. Дубликаты убираются.
 */
export function buildThoughtIndex(opts: { maxLeaves?: number; passes?: number } = {}): ThoughtIndex {
  // Пространство davai компактнее vamos; несколько проходов по maxLeaves
  // с offset дают широкое покрытие осей без раздувания времени сборки
  const maxLeaves = opts.maxLeaves ?? 200
  const passes = opts.passes ?? 6
  const known = new Set(ALL_WORDS.map((w) => w.id))
  const seen = new Set<string>()
  const phrases: ThoughtIndex['phrases'] = []
  const suffixCache = new Map<string, number[]>()

  for (const t of TEMPLATES) {
    for (let r = 0; r < passes; r++) {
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
            tokens: tokensOf(es),
          })
        },
        { maxLeaves, offset: r * 7, suffixCache },
      )
    }
  }
  return { phrases }
}

/** Длина общего префикса двух слов с начала */
function commonPrefix(a: string, b: string): number {
  const n = Math.min(a.length, b.length)
  let i = 0
  while (i < n && a[i] === b[i]) i++
  return i
}

/**
 * Стем-совпадение двух слов: общий префикс от 4 букв — «agua» ↔ «aguas»,
 * «trabajo» ↔ «trabajamos»; либо от 3 букв при коротких остатках
 * (≤2 с каждой стороны) — «casa» ↔ «casas», но не «para» ↔ «paro».
 */
function stemMatch(a: string, b: string): boolean {
  const c = commonPrefix(a, b)
  if (c >= 4) return true
  return c >= 3 && a.length - c <= 2 && b.length - c <= 2
}

/**
 * Оценка совпадения запроса с фразой: сумма по токенам запроса —
 * точное слово (длинные дороже коротких) или стем-совпадение (см. stemMatch).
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
      if (stemMatch(qt, pt)) {
        best = 2
        break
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
  const queryTokens = [...tokensOf(query)]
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
