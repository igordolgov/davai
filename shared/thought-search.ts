// ============================================================
// shared/thought-search.ts — «Traductor de ideas» v2 (волна 3,
// зеркало vamos). Испаноговорящий пишет мысль ПО-ИСПАНСКИ,
// находим фразы курса, которые её выражают (русские реплики).
//
// Индекс — детерминированная выборка фраз генератора
// (walkFillsBounded: бюджет листьев на шаблон, несколько проходов
// с offset — покрывают разные слова на осях).
//
// Поиск (v2 — зеркало обновления переводчика vamos):
// 1. Точное слово (длинные дороже коротких) либо общий префикс от
//    4 букв («cuesta» ↔ «cuestan», «trabajo» ↔ «trabajamos»).
// 2. НЕЧЁТКИЙ поиск: токены запроса, которых нет в словаре индекса,
//    сопоставляются по расстоянию Дамерау–Левенштейна («qiero» →
//    «quiero», «dodne» → «donde»). Допуск — 1 для слов 4–5 букв,
//    2 для слов от 6 букв; короткие (служебные) слова опечаткам
//    не соответствуют. Нечёткое совпадение даёт меньше очков и
//    поднимается только когда точных/стемовых совпадений нет.
// 3. РАЗНООБРАЗИЕ: все варианты одной ЗАЛИВКИ шаблона
//    (утверждение/отрицание/вопрос) имеют один ключ «семьи»
//    (шаблон + все слова заливки с ролями и числом). В выдаче
//    семья представлена ОДНОЙ формой, выбранной по полярности
//    запроса: «no» → отрицание, вопросительное слово → вопрос,
//    иначе утверждение. Один слот = одно РАЗНОЕ выражение.
// 5. РАЗНООБРАЗИЕ КОНСТРУКЦИЙ (v3, зеркало vamos 14c721a, жалоба
//    «всё равно однотипные»): семья лечила дубли форм одной заливки,
//    но выдачу по-прежнему заполняла одна КОНСТРУКЦИЯ с разным
//    наполнителем: «donde esta el banco» — 24 × «¿Dónde está X?»,
//    «quiero agua» — 24 × «Quiero X». Ключ КОНСТРУКЦИИ = шаблон +
//    финитный глагол (роль v); выдача ROUND-ROBIN: сначала лучший
//    представитель каждой конструкции, затем второй у каждой…
//    Инфинитив в роли v («Necesito trabajar») — наполнитель (как
//    роль v2 в vamos): «Мне нужно работать/учиться/спать» — ОДНА
//    конструкция (однотипный ряд даёт фиксированное «нужно»).
//
// 6. IDF-ВЕСА (v3): очки совпадений умножаются на вес токена
//    запроса — log(1 + N / частота). Редкий токен («banco», «médico»)
//    отличает нужные фразы, частый («donde», «yo», «de») есть почти
//    везде — без весов запрос «donde esta el banco» заполняли фразы
//    с «donde» («¿Dónde trabajas?», «¿Dónde vives?»). Вопросительные
//    слова — потолок 2.5: qw-шаблонов мало, и в ИНДЕКСЕ «donde»
//    реже «banco», из-за чего вес выворачивал выдачу.
//
// 7. СТЕМ-ПРАВИЛО (v3): для глагольных форм (esForms/esInf) остатки
//    до 2 букв как раньше («escribe» ↔ «escribimos»), для прочих
//    слов только до 1 — иначе «pero» матчил «perro» (общий «per»,
//    остатки 1/2).
// 4. ЯДРО ВЫЖИВАНИЯ: seed-проходы с ОГРАНИЧЕННЫМ known (все слова,
//    кроме не-ядровых существительных: уроки ≤ 22 + выживательные
//    ID поздних уроков; числа ≤ 22; прилагательные ≤ 13 — иначе
//    оси качеств раздувают пространства). Меньший словарь → меньше
//    subtree → stride 1 при достаточном бюджете → ПОЛНЫЙ обход
//    «местоимения × все глаголы × ядро существительных»:
//    базовые сочетания («Quiero agua») не могут потеряться.
//
// 8. ПОИСК ПО ВСЕМ СЛОВАМ ВМЕСТЕ + ИСКЛЮЧЕНИЯ (v4, зеркало vamos
//    835fa60: жалобы «тормозит» и «показывались только фразы, где
//    слова вместе»): индекс — ИНВЕРТИРОВАННЫЙ (токен → индексы
//    фраз): кандидаты — ПЕРЕСЕЧЕНИЕ постингов всех значимых токенов
//    запроса (служебные «yo/mi/en/el» не в счёт), скоринг — только
//    по кандидатам (десятки-сотни вместо всех ~100k). Фраза без
//    хотя бы одного значимого токена — НЕ показывается: «donde esta
//    el banco» больше не разбавляется «¿Dónde está el aeropuerto?».
//    Слова запроса — ЧИПЫ над выдачей: клик — исключить слово
//    («donde esta el banco» − «donde» → все фразы о банке).
//    Токен без точных совпадений расширяется: стем-семейство
//    (бакеты по префиксу 3 букв), затем нечёткое (опечатки).
//
// Отличие от vamos: синонимов из данных здесь нет — в davai
// поля ru/es строки, а не списки вариантов; формы покрывает стем.
// Seed — только шаблоны уроков ≤ 13: в движке davai нет
// thin-прореживания vamos, полные оси det×num×adj делают
// seed-пространства в 5 раз больше — гиганты (прошедшее,
// императив, будущее, сравнения) остаются на семплинге.
//
// Модуль тяжёлый (тянет словарь и шаблоны) — страницей
// импортируется динамически. Сборка индекса — секунды тяжёлого
// CPU, поэтому индекс КЭШИРУЕТСЯ дважды (см. getThoughtIndexAsync):
// мемоизация промиса на сессию + снимок в IndexedDB между сессиями
// (асинхронно, поток возвращается браузеру между группами).
// ============================================================
import type { Fill, PhraseKind } from './phrases/schema'
import type { Word } from './types'
import { TEMPLATES } from './phrases/templates'
import { walkFillsBounded } from './phrases/engine'
import { ALL_WORDS } from './data/words'

/** Вариант перевода мысли: русская реплика + испанское выражение */
export interface ThoughtHit {
  /** Реплика на языке обучения (русский) — то, что нужно сказать */
  ru: string
  /** Испанское выражение, по которому искали */
  es: string
  templateId: string
  lesson: number
  group: string
  /** Форма фразы: утверждение / отрицание / да-нет вопрос / вопросительное слово */
  kind: PhraseKind
  /** Ключ «семьи»: одно выражение во всех своих формах (для дедупликации выдачи) */
  family: string
  /** Ключ «конструкции»: каркас фразы (шаблон + финитный глагол) без наполнителя */
  constr: string
}

/** Индекс поиска: фразы с предвычисленными токенами */
export interface ThoughtIndex {
  phrases: Array<ThoughtHit & { tokens: Set<string> }>
  /** Ленивый кэш первого поиска: уникальные токены индекса */
  vocab?: Set<string>
  vocabList?: string[]
  /** Ленивый кэш: частота токена в индексе (для IDF-веса) */
  freq?: Map<string, number>
  /** Инвертированный индекс: токен → индексы фраз (возрастают) —
   *  AND-кандидаты через пересечение, вместо прохода всех фраз */
  postings?: Map<string, number[]>
  /** Префикс 3 буквы → токены словаря — стем-расширение без
   *  полного прохода словаря (общий префикс ≥3 ⇔ один бакет) */
  stemBuckets?: Map<string, string[]>
  /** Кэш нечётких карт между поисками («qiero» дважды — один Дамерау) */
  fuzzyCache?: Map<string, Map<string, number>>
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

/** Канон одного исходного токена запроса («mis» → «mi», «esta» → «este») */
function canonOf(tk: string): string {
  return ES_FORM_BASE[tk] ?? tk
}

/**
 * Служебные слова запроса, не требующиеся во «вместе»: местоимения,
 * артикли, притяжательные, предлоги и союзы. Запрос «quiero agua»
 * и «yo quiero agua» ищут одинаково; полярность НЕ служебная
 * («no» остаётся обязательным, иначе «no quiero» показал бы и утверждения).
 * «que» — вопросительное — НЕ служебное; «esta/este» — форма estar —
 * тоже не в списке (иначе «donde esta el banco» потеряет глагол).
 */
const SKIP_AND_TOKENS: ReadonlySet<string> = new Set([
  // местоимения-подлежащие и дополнения (él → el после NFD)
  'yo', 'tu', 'el', 'ella', 'usted', 'nosotros', 'nosotras',
  'vosotros', 'vosotras', 'ustedes', 'ellos', 'ellas',
  'me', 'te', 'lo', 'la', 'le', 'los', 'las', 'les', 'nos', 'os', 'se',
  // артикли и притяжательные
  'un', 'una', 'unos', 'unas',
  'mi', 'mis', 'tus', 'su', 'sus', 'nuestro', 'nuestra', 'nuestros', 'nuestras',
  'vuestro', 'vuestra', 'vuestros', 'vuestras',
  // предлоги и союзы
  'a', 'al', 'de', 'del', 'en', 'con', 'por', 'para', 'sin', 'sobre',
  'entre', 'hacia', 'desde', 'hasta',
  'y', 'e', 'o', 'u', 'pero', 'porque',
])

/**
 * Ключ «семьи» заливки: шаблон + все слова заливки С ролями и
 * числом (role=noun#num=sg). Без kind — поэтому утверждение,
 * отрицание и вопрос одной заливки попадают в одну семью.
 * Число включено: «книга» и «книги» — разные выражения.
 */
function familyKeyOf(templateId: string, fill: Fill): string {
  const parts: string[] = []
  for (const [k, v] of Object.entries(fill)) {
    if (v && typeof v === 'object' && 'id' in v) parts.push(`${k}=${(v as { id: string }).id}`)
    else parts.push(`${k}=${String(v ?? '')}`)
  }
  parts.sort()
  return `${templateId}|${parts.join(',')}`
}

/**
 * Шаблоны, где роль v — ИНФИНИТИВ-наполнитель (INFINITIVE_VERBS):
 * «Я хочу читать / Я могу читать / Мне нужно читать» — конструкцию
 * задаёт фиксированные «хочу/могу/нужно», а не переменный инфинитив
 * (как роль v2 в vamos). У слов-лексем davai w.ru всегда инфинитив,
 * поэтому отличить конечную форму по «-ть» нельзя — список явный.
 */
const INF_V_TEMPLATES = new Set(['t-want-inf', 't-can-inf', 't-need-inf'])

/**
 * Ключ «конструкции» заливки: каркас фразы без наполнителя —
 * шаблон + финитный глагол (роль v). «Quiero agua», «Ella quiere
 * agua», «Quiero arroz» — одна конструкция; «Bebo agua» — другая;
 * «¿Dónde está X?» — одна конструкция для всех мест. В шаблонах
 * INF_V_TEMPLATES роль v — инфинитив: наполнитель.
 */
function constructionKeyOf(templateId: string, fill: Fill): string {
  if (!INF_V_TEMPLATES.has(templateId)) {
    const v = fill['v']
    if (v && typeof v === 'object' && 'id' in v) {
      const wv = v as Word
      if (wv.pos === 'verb') return `${templateId}|${wv.id}`
    }
  }
  return templateId
}

/**
 * Выживательные существительные из поздних уроков: такси, счёт,
 * меню, имя, вопрос/ответ, проблема, песо. По урокам стоят поздно,
 * но для переводчика мысли «Necesito un taxi» критичны.
 */
const SURVIVAL_NOUN_IDS = new Set([
  'n-taxi', 'n-menu', 'n-problema', 'n-pregunta', 'n-respuesta', 'n-nombre', 'n-peso',
])

/**
 * Ядро выживания: самые нужные существительные курса (уроки ≤ 22 —
 * люди, время, места, еда, вода — плюс SURVIVAL_NOUN_IDS). Крупные
 * числа исключаются: ось чисел раздувает шаблоны «у меня есть N…»;
 * прилагательные — только ранние уроки (оси качеств схлопываются:
 * в движке davai нет thin-прореживания vamos, полные оси det×num×adj
 * делают seed-пространства в 5 раз больше). Seed-проходы строят
 * индекс только на этом ядре, но со ВСЕМИ глаголами и местоимениями —
 * базовые сочетания попадают в индекс гарантированно, а не
 * «повезёт-не-повезёт» при stride-семплинге.
 */
function buildSeedKnown(): Set<string> {
  const core = new Set(
    ALL_WORDS.filter(
      (w) =>
        (w.pos === 'noun' && (w.lesson <= 22 || SURVIVAL_NOUN_IDS.has(w.id))) ||
        (w.pos === 'number' && w.lesson <= 22) ||
        (w.pos === 'adjective' && w.lesson <= 13),
    ).map((w) => w.id),
  )
  return new Set(
    ALL_WORDS.filter(
      (w) =>
        core.has(w.id) ||
        (w.pos !== 'noun' && w.pos !== 'number' && w.pos !== 'adjective'),
    ).map((w) => w.id),
  )
}

export interface BuildOptions {
  maxLeaves?: number
  passes?: number
  /** Бюджет seed-проходов (обход ядра выживания); тестам и
   *  быстрым проверкам — меньше */
  seedMaxLeaves?: number
  /** Число seed-проходов; тестам и быстрым проверкам — меньше */
  seedPasses?: number
}

/** Внутренний контекст сборки индекса (общий для sync/async версий) */
interface BuildCtx {
  known: Set<string>
  seedKnown: Set<string>
  seedLessonMax: number
  seedMaxLeaves: number
  seedPasses: number
  maxLeaves: number
  passes: number
  seen: Set<string>
  phrases: ThoughtIndex['phrases']
  suffixCache: Map<string, number[]>
  seedSuffixCache: Map<string, number[]>
}

function makeBuildCtx(opts: BuildOptions): BuildCtx {
  return {
    known: new Set(ALL_WORDS.map((w) => w.id)),
    seedKnown: buildSeedKnown(),
    // Seed — только уроки ≤ 13 (verb-obj, np-adj, num-have, like-np):
    // бюджет 16000 при обходе «глубина-первым» покрывает yo × все
    // глаголы × ядро («Quiero agua», «Ella es mi mamá» — тесты).
    // Гиганты без thin-прореживания — прошедшее время (16, 100k),
    // императив (24), будущее (25), сравнения (18) — остаются на
    // семплинге: бюджет 52k × 2 прохода давал сборку 16 с.
    seedLessonMax: 13,
    seedMaxLeaves: opts.seedMaxLeaves ?? 16000,
    seedPasses: opts.seedPasses ?? 1,
    maxLeaves: opts.maxLeaves ?? 200,
    passes: opts.passes ?? 6,
    seen: new Set<string>(),
    phrases: [],
    suffixCache: new Map<string, number[]>(),
    seedSuffixCache: new Map<string, number[]>(),
  }
}

/** Обработка одного шаблона: seed-проходы по ядру + обычные проходы-семплы */
function walkTemplate(t: (typeof TEMPLATES)[number], ctx: BuildCtx): void {
  // Колбэк заливки общий для seed- и обычных проходов: рендер,
  // дедупликация по тексту и запись в индекс
  const visitFill = (fill: Fill, kind: PhraseKind): void => {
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
    if (ctx.seen.has(key)) return
    ctx.seen.add(key)
    ctx.phrases.push({
      ru,
      es,
      templateId: t.id,
      lesson: t.lesson,
      group: t.group,
      kind,
      family: familyKeyOf(t.id, fill),
      constr: constructionKeyOf(t.id, fill),
      tokens: tokensOf(es),
    })
  }

  if (t.lesson <= ctx.seedLessonMax) {
    for (let r = 0; r < ctx.seedPasses; r++) {
      walkFillsBounded(
        t,
        ctx.seedKnown,
        visitFill,
        { maxLeaves: ctx.seedMaxLeaves, offset: r * 5, suffixCache: ctx.seedSuffixCache },
      )
    }
  }
  for (let r = 0; r < ctx.passes; r++) {
    walkFillsBounded(
      t,
      ctx.known,
      visitFill,
      { maxLeaves: ctx.maxLeaves, offset: r * 7, suffixCache: ctx.suffixCache },
    )
  }
}

/**
 * Построить индекс (синхронно): для каждого шаблона — сначала
 * seed-проходы по ядру выживания, затем несколько проходов
 * walkFillsBounded по всему словарю с разными offset. Для каждой
 * заливки — все варианты шаблона (утверждение/отрицание/вопрос),
 * в выдаче семья сводится к одной форме (см. searchThought).
 * Дубликаты фраз убираются.
 */
export function buildThoughtIndex(opts: BuildOptions = {}): ThoughtIndex {
  const ctx = makeBuildCtx(opts)
  for (const t of TEMPLATES) walkTemplate(t, ctx)
  return { phrases: ctx.phrases }
}

/**
 * Асинхронная сборка индекса: тот же алгоритм и тот же результат, но
 * поток возвращается браузеру между группами шаблонов — страница не
 * подвисает, «Preparando la búsqueda…» честно отражает состояние.
 * Запускается страницей сразу после монтирования, к первому запросу
 * индекс обычно уже готов.
 */
export async function buildThoughtIndexAsync(
  opts: BuildOptions & { chunk?: number } = {},
): Promise<ThoughtIndex> {
  const chunk = opts.chunk ?? 6
  const ctx = makeBuildCtx(opts)
  for (let i = 0; i < TEMPLATES.length; i++) {
    walkTemplate(TEMPLATES[i]!, ctx)
    if (i % chunk === chunk - 1) await new Promise((resolve) => setTimeout(resolve, 0))
  }
  return { phrases: ctx.phrases }
}

// ============================================================
// Кэш индекса: сессия + IndexedDB (зеркало vamos)
//
// Страница «Traductor de ideas» строила индекс ЗАНОВО при каждом
// монтировании (промис сборки был локальной переменной компонента,
// а не модуля): каждый визит страницы стоил полную сборку —
// секунды тяжёлого CPU (жалоба «дикие тормоза»). Два уровня кэша:
// (1) СЕССИЯ — getThoughtIndexAsync мемоизирует промис на уровне
//     модуля: сколько бы раз страница ни монтировалась, сборка
//     выполняется один раз на сессию.
// (2) СЕССИИ — готовый индекс сохраняется в IndexedDB под ключом-
//     версией (хэш определений шаблонов и словаря + формат
//     снапшота). Первая загрузка следующей сессии читает готовый
//     индекс за десятки миллисекунд вместо полной сборки.
//     Изменились шаблоны или словарь — версия другая: снимок
//     игнорируется, строится и сохраняется новый.
// В Node/SSR (indexedDB нет) постоянный кэш просто не используется.
// Ошибки хранилища (приватный режим, переполнение квоты) не должны
// ломать страницу: все операции IDB разрешаются в null/void.
// ============================================================

/** Формат снапшота: менять при изменении полей ThoughtHit или
 *  способа индексации (tokensOf) — снимки старого формата
 *  игнорируются по версии */
const INDEX_SNAPSHOT_FORMAT = 1

const IDB_NAME = 'davai-cache'
const IDB_STORE = 'thought-index'

let versionCache: string | null = null

/**
 * Версия индекса: хэш определений шаблонов (юниты, варианты,
 * requires) и словаря. Любое изменение осей или лексики меняет
 * версию — устаревший снимок IndexedDB не подмешивается.
 * render/es — функции, JSON их не сериализует: их изменения
 * ловит константа INDEX_SNAPSHOT_FORMAT.
 */
export function thoughtIndexVersion(): string {
  if (versionCache) return versionCache
  let payload = `fmt${INDEX_SNAPSHOT_FORMAT};t${TEMPLATES.length};w${ALL_WORDS.length};`
  try {
    payload += JSON.stringify(TEMPLATES) + JSON.stringify(ALL_WORDS)
  } catch {
    // Циклические ссылки и пр. — дешёвый фолбэк: id/уроки шаблонов и id слов
    payload +=
      TEMPLATES.map((t) => `${t.id}:${t.lesson}:${t.variants.join('')}`).join(',') +
      '|' +
      ALL_WORDS.map((w) => w.id).join(',')
  }
  let h1 = 0x811c9dc5
  let h2 = 0x01000193
  for (let i = 0; i < payload.length; i++) {
    const c = payload.charCodeAt(i)
    h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0
    h2 = Math.imul(h2 + c, 0x85ebca6b) >>> 0
  }
  versionCache = `ti-${h1.toString(36)}-${h2.toString(36)}`
  return versionCache
}

const KIND_CODE: Record<PhraseKind, string> = { aff: 'a', neg: 'n', yesno: 'y', qw: 'q' }
const KIND_OF_CODE: Record<string, PhraseKind> = { a: 'aff', n: 'neg', y: 'yesno', q: 'qw' }

/**
 * Снимок индекса для IndexedDB: колонки вместо объектов — компактнее
 * и быстрее разбирается. lesson/group не хранятся — выводятся из
 * templateId по текущим шаблонам (версия гарантирует, что шаблон
 * существует). Токены не хранятся — восстанавливаются tokensOf(es)
 * детерминированно.
 */
export interface ThoughtIndexSnapshot {
  v: string
  n: number
  ru: string[]
  es: string[]
  tid: string[]
  kind: string[]
  family: string[]
  constr: string[]
}

/** Снимок индекса (для сохранения и для тестов) */
export function thoughtIndexSnapshot(index: ThoughtIndex, v: string): ThoughtIndexSnapshot {
  const n = index.phrases.length
  const s: ThoughtIndexSnapshot = { v, n, ru: [], es: [], tid: [], kind: [], family: [], constr: [] }
  for (const p of index.phrases) {
    s.ru.push(p.ru)
    s.es.push(p.es)
    s.tid.push(p.templateId)
    s.kind.push(KIND_CODE[p.kind])
    s.family.push(p.family)
    s.constr.push(p.constr)
  }
  return s
}

/**
 * Восстановить индекс из снимка (токены выводятся заново).
 * Возвращает null, если снимок битый или чужой (шаблон из другой
 * версии, длины колонок не сходятся) — caller строит индекс заново.
 */
export function thoughtIndexFromSnapshot(s: ThoughtIndexSnapshot): ThoughtIndex | null {
  if (!s || typeof s.n !== 'number' || s.n <= 0) return null
  if (
    s.ru.length !== s.n || s.es.length !== s.n || s.tid.length !== s.n ||
    s.kind.length !== s.n || s.family.length !== s.n || s.constr.length !== s.n
  ) {
    return null
  }
  const meta = new Map<string, { lesson: number; group: string }>()
  for (const t of TEMPLATES) meta.set(t.id, { lesson: t.lesson, group: t.group })
  const phrases: ThoughtIndex['phrases'] = []
  for (let i = 0; i < s.n; i++) {
    const tid = s.tid[i]!
    const m = meta.get(tid)
    if (!m) return null
    phrases.push({
      ru: s.ru[i]!,
      es: s.es[i]!,
      templateId: tid,
      lesson: m.lesson,
      group: m.group,
      kind: KIND_OF_CODE[s.kind[i]!] ?? 'aff',
      family: s.family[i]!,
      constr: s.constr[i]!,
      tokens: tokensOf(s.es[i]!),
    })
  }
  return { phrases }
}

function idbAvailable(): boolean {
  try {
    return typeof indexedDB !== 'undefined' && indexedDB !== null
  } catch {
    return false
  }
}

function idbOpen(): Promise<IDBDatabase | null> {
  if (!idbAvailable()) return Promise.resolve(null)
  return new Promise((resolve) => {
    let req: IDBOpenDBRequest
    try {
      req = indexedDB.open(IDB_NAME, 1)
    } catch {
      resolve(null)
      return
    }
    req.onupgradeneeded = () => {
      try {
        if (!req.result.objectStoreNames.contains(IDB_STORE)) req.result.createObjectStore(IDB_STORE)
      } catch {}
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => resolve(null)
    req.onblocked = () => resolve(null)
  })
}

async function idbGetSnapshot(key: string): Promise<ThoughtIndexSnapshot | null> {
  const db = await idbOpen()
  if (!db) return null
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly')
      const req = tx.objectStore(IDB_STORE).get(key)
      req.onsuccess = () => resolve((req.result as ThoughtIndexSnapshot | undefined) ?? null)
      req.onerror = () => resolve(null)
    } catch {
      resolve(null)
    }
  })
}

async function idbPutSnapshot(key: string, snap: ThoughtIndexSnapshot): Promise<void> {
  const db = await idbOpen()
  if (!db) return
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite')
      tx.objectStore(IDB_STORE).put(snap, key)
      tx.oncomplete = () => resolve()
      tx.onerror = () => resolve()
      tx.onabort = () => resolve()
    } catch {
      resolve()
    }
  })
}

/** Мемоизация сборки на уровне модуля — страница монтируется
 *  сколько угодно раз, индекс строится один раз на сессию */
let sessionIndex: Promise<ThoughtIndex> | null = null

async function loadOrBuildIndex(opts: BuildOptions): Promise<ThoughtIndex> {
  const v = thoughtIndexVersion()
  const snap = await idbGetSnapshot(v)
  if (snap && snap.v === v) {
    const restored = thoughtIndexFromSnapshot(snap)
    if (restored && restored.phrases.length > 0) return restored
  }
  const index = await buildThoughtIndexAsync(opts)
  void idbPutSnapshot(v, thoughtIndexSnapshot(index, v))
  return index
}

/**
 * Индекс переводчика мыслей с двухуровневым кэшем. Сессия:
 * промис мемоизирован на уровне модуля — повторные вызовы (в т.ч.
 * после перемонтирования страницы) возвращают тот же индекс без
 * пересборки. Между сессиями: снимок в IndexedDB под версией
 * индекса — первая загрузка сессии читает готовый индекс вместо
 * секундной сборки; изменился словарь/шаблоны — снимок игнорируется
 * и после сборки сохраняется новый. В Node/SSR остаётся только
 * мемоизация. Опции учитываются только при первом вызове сессии.
 */
export function getThoughtIndexAsync(opts: BuildOptions = {}): Promise<ThoughtIndex> {
  if (!sessionIndex) sessionIndex = loadOrBuildIndex(opts)
  return sessionIndex
}

/** Длина общего префикса двух слов с начала */
function commonPrefix(a: string, b: string): number {
  const n = Math.min(a.length, b.length)
  let i = 0
  while (i < n && a[i] === b[i]) i++
  return i
}

/**
 * Испанские формы глаголов словаря (esForms/esInf): «escribe»,
 * «escribimos», «trabajar»… Стем-правило для глагольных форм
 * допускает длинные суффиксы (1–2 буквы), для остальных слов —
 * только короткие (≤1), иначе «pero» стем-матчил бы «perro»
 * (общий «per», остатки 1 и 2).
 */
const ES_VERB_FORMS: ReadonlySet<string> = (() => {
  const s = new Set<string>()
  for (const w of ALL_WORDS) {
    const vb = w.verb
    if (w.pos !== 'verb' || !vb) continue
    const inf = vb.esInf ?? w.es
    if (inf) s.add(normEs(inf))
    for (const f of Object.values(vb.esForms ?? {})) s.add(normEs(f))
  }
  return s
})()

/**
 * Стем-совпадение двух слов: общий префикс от 4 букв — «agua» ↔ «aguas»,
 * «trabajo» ↔ «trabajamos»; либо от 3 букв — для глагольных форм
 * остатки до 2 букв («escribe» ↔ «escribimos», «casa» ↔ «casas»),
 * для прочих слов только до 1 («agua» ↔ «aguas», но не
 * «pero» ↔ «perro»: остаток «rro» слишком длинный).
 */
function stemMatch(a: string, b: string): boolean {
  const c = commonPrefix(a, b)
  if (c >= 4) return true
  if (c < 3) return false
  const ra = a.length - c
  const rb = b.length - c
  if (ES_VERB_FORMS.has(a) || ES_VERB_FORMS.has(b)) return ra <= 2 && rb <= 2
  return ra <= 1 && rb <= 1
}

/**
 * Расстояние Дамерау–Левенштейна (OSA: с перестановкой соседних букв —
 * самый частый вид опечатки на клавиатуре) с ранним выходом.
 */
function editDistanceAtMost(a: string, b: string, max: number): number {
  if (a === b) return 0
  if (Math.abs(a.length - b.length) > max) return max + 1
  let prev2: number[] | null = null
  let prev: number[] = new Array(b.length + 1)
  for (let j = 0; j <= b.length; j++) prev[j] = j
  for (let i = 1; i <= a.length; i++) {
    const cur: number[] = [i]
    let rowMin = i
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      let d = Math.min(prev[j]! + 1, cur[j - 1]! + 1, prev[j - 1]! + cost)
      if (
        i > 1 && j > 1 &&
        a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1] &&
        prev2
      ) {
        d = Math.min(d, prev2[j - 2]! + 1)
      }
      cur.push(d)
      if (d < rowMin) rowMin = d
    }
    if (rowMin > max) return max + 1
    prev2 = prev
    prev = cur
  }
  return prev[b.length]!
}

/** Допуск опечаток для длины слова: короткие слова не матчим (см. шапку) */
function fuzzyTolerance(qt: string): number {
  if (qt.length >= 6) return 2
  if (qt.length >= 4) return 1
  return 0
}

/**
 * Нечёткая карта для одного токена запроса: токены словаря, отличающиеся
 * не более чем на допуск (замена/вставка/удаление/перестановка букв).
 */
function fuzzyMapFor(qt: string, vocabList: string[]): Map<string, number> {
  const maxDist = fuzzyTolerance(qt)
  const out = new Map<string, number>()
  if (maxDist === 0) return out
  for (const tok of vocabList) {
    if (tok === qt) continue
    if (Math.abs(tok.length - qt.length) > maxDist) continue
    const d = editDistanceAtMost(qt, tok, maxDist)
    if (d <= maxDist) out.set(tok, d)
  }
  return out
}

/**
 * Оценка совпадения запроса с фразой: сумма по токенам запроса —
 * точное слово (длинные дороже коротких) > стем-совпадение >
 * нечёткое совпадение (опечатка: 1 замена — 1.5, 2 — 1).
 * База умножается на IDF-вес токена запроса: редкий в индексе
 * токен («banco», «médico») весомее частого («donde», «yo», «de») —
 * иначе запрос «donde esta el banco» заполняют фразы с «donde»,
 * а не с банком.
 */
function phraseScore(
  queryTokens: string[],
  tokens: Set<string>,
  fuzzy: ReadonlyMap<string, ReadonlyMap<string, number>>,
  weights: ReadonlyMap<string, number>,
): number {
  let score = 0
  for (const qt of queryTokens) {
    let base = 0
    if (tokens.has(qt)) {
      base = qt.length >= 3 ? 3 : 1
    } else {
      for (const pt of tokens) {
        if (stemMatch(qt, pt)) {
          base = 2
          break
        }
      }
      if (base === 0) {
        const m = fuzzy.get(qt)
        if (m) {
          for (const pt of tokens) {
            const d = m.get(pt)
            if (d !== undefined) {
              base = d === 1 ? 1.5 : 1
              break
            }
          }
        }
      }
    }
    if (base > 0) score += base * (weights.get(qt) ?? 1)
  }
  return score
}

/** Вопросительные слова запроса — сигнал показывать вопросительную форму семьи */
const QW_TOKENS = new Set([
  'donde', 'cuando', 'cuanto', 'cuantos', 'cuantas', 'como', 'que',
  'quien', 'quienes', 'cual', 'cuales', 'adonde',
])

/**
 * Поиск мысли: показываем ТОЛЬКО фразы, где есть ВСЕ значимые слова
 * запроса вместе (v4, зеркало vamos 835fa60). Служебные слова
 * («yo», «mi», «en», артикли) не считаются обязательными — иначе
 * «quiero agua» отсекало бы «Yo quiero agua»; «no» — обязательно
 * (полярность). Слова-чипы запроса можно исключить из поиска
 * (exclude — исходные слова запроса после normEs).
 *
 * Скорость: инвертированный индекс (токен → индексы фраз) — кандидаты
 * это пересечение постингов, скоринг только по кандидатам; полного
 * прохода всех фраз больше нет.
 *
 * Дедупликация по семье (v2): одно выражение — одна форма. Какая
 * именно — решает полярность запроса: есть «no» → отрицание,
 * вопросительное слово → вопрос, иначе утверждение.
 *
 * Разнообразие конструкций (v3): выдача ROUND-ROBIN по конструкциям
 * (шаблон + финитный глагол) — любое окно выдачи содержит разные
 * каркасы. Лимит по умолчанию 24.
 */
export function searchThought(
  index: ThoughtIndex,
  query: string,
  limit = 24,
  exclude: ReadonlySet<string> = new Set(),
): ThoughtHit[] {
  // Исходные токены запроса (чипы исключают ИМЕННО их)
  const rawTokens = normEs(query).split(' ').filter(Boolean)
  if (rawTokens.length === 0) return []

  // Канонические токены без исключённых — для СКОРИНГА и полярности:
  // «necesito un medico» поднимает «Necesito un médico» среди форм
  const queryTokens = [...new Set(rawTokens.filter((raw) => !exclude.has(raw)).map(canonOf))]
  // Значимые токены — для AND «все слова вместе» (служебные — вне фильтра)
  const activeTokens = queryTokens.filter((t) => !SKIP_AND_TOKENS.has(t))
  if (activeTokens.length === 0) return []

  // Ленивые структуры поиска: словарь, частоты, постинги, стем-бакеты
  if (!index.vocabList) {
    const vocab = new Set<string>()
    const freq = new Map<string, number>()
    const postings = new Map<string, number[]>()
    for (let i = 0; i < index.phrases.length; i++) {
      for (const tk of index.phrases[i]!.tokens) {
        vocab.add(tk)
        freq.set(tk, (freq.get(tk) ?? 0) + 1)
        const list = postings.get(tk)
        if (list) list.push(i)
        else postings.set(tk, [i])
      }
    }
    const buckets = new Map<string, string[]>()
    for (const tk of vocab) {
      if (tk.length < 3) continue
      const key = tk.slice(0, 3)
      const list = buckets.get(key)
      if (list) list.push(tk)
      else buckets.set(key, [tk])
    }
    index.vocab = vocab
    index.vocabList = [...vocab]
    index.freq = freq
    index.postings = postings
    index.stemBuckets = buckets
    index.fuzzyCache = new Map()
  }

  // Нечёткие карты: только для токенов, которых нет в словаре (опечатки),
  // с кэшем между поисками — Дамерау по словарю недёшев
  const fuzzy = new Map<string, Map<string, number>>()
  for (const qt of queryTokens) {
    if (index.vocab!.has(qt)) continue
    const cached = index.fuzzyCache!.get(qt)
    if (cached) {
      fuzzy.set(qt, cached)
      continue
    }
    const m = fuzzyMapFor(qt, index.vocabList!)
    if (m.size) {
      index.fuzzyCache!.set(qt, m)
      fuzzy.set(qt, m)
    }
  }

  /**
   * Индексы фраз токена запроса с РАСШИРЕНИЕМ: точный токен плюс
   * стем-семейство (словоформы: «casa» → «casas», «trabajo» →
   * «trabajamos»); если точного нет —
   * только стем; нет и стема — нечёткое семейство (опечатки «qiero» →
   * «quiero»). null = токен вообще не представлен — AND невозможен.
   */
  const tokenIds = (qt: string): number[] | null => {
    const exact = index.postings!.get(qt) ?? []
    const ids = [...exact]
    if (qt.length >= 3) {
      const bucket = index.stemBuckets!.get(qt.slice(0, 3)) ?? []
      for (const tok of bucket) {
        if (tok !== qt && stemMatch(qt, tok)) ids.push(...(index.postings!.get(tok) ?? []))
      }
    }
    if (ids.length === 0) {
      const m = fuzzy.get(qt)
      if (m) {
        for (const tok of m.keys()) ids.push(...(index.postings!.get(tok) ?? []))
      }
    }
    if (ids.length === 0) return null
    ids.sort((a, b) => a - b)
    return ids
  }

  // AND-кандидаты: пересечение постингов всех значимых токенов
  let candIds: number[] | null = null
  for (const qt of activeTokens) {
    const ids = tokenIds(qt)
    if (!ids || ids.length === 0) return []
    if (!candIds) {
      candIds = ids
      continue
    }
    // пересечение двух отсортированных списков
    const merged: number[] = []
    let a = 0
    let b = 0
    while (a < candIds.length && b < ids.length) {
      const x = candIds[a]!
      const y = ids[b]!
      if (x === y) {
        merged.push(x)
        a++
        b++
      } else if (x < y) a++
      else b++
    }
    candIds = merged
    if (candIds.length === 0) return []
  }
  if (!candIds || candIds.length === 0) return []

  // IDF-вес токенов запроса: log(1 + N / (1 + частота)) — редкий
  // токен отличает нужные фразы, частый есть почти везде.
  // Вопросительные слова — исключение: qw-шаблонов мало, поэтому
  // в ИНДЕКСЕ «donde» реже «banco», и без потолка запрос
  // «donde esta el banco» начинался с «¿Dónde trabajas?» (вес
  // «donde»), а не с фраз о банке. Потолок 2.5 — вес
  // содержательного токена для служебного слова.
  const N = index.phrases.length
  const weights = new Map<string, number>()
  for (const qt of queryTokens) {
    const w = Math.log(1 + N / (1 + (index.freq!.get(qt) ?? 0)))
    weights.set(qt, QW_TOKENS.has(qt) ? Math.min(w, 2.5) : w)
  }

  // Полярность запроса → приоритет формы внутри семьи (по активным словам)
  const hasNeg = queryTokens.includes('no')
  const hasQw = queryTokens.some((tk) => QW_TOKENS.has(tk))
  const KIND_PRIORITY: PhraseKind[][] = [
    ['qw', 'aff', 'neg', 'yesno'],
    ['neg', 'aff', 'yesno', 'qw'],
    ['aff', 'neg', 'yesno', 'qw'],
  ]
  const priority = hasQw ? KIND_PRIORITY[0]! : hasNeg ? KIND_PRIORITY[1]! : KIND_PRIORITY[2]!
  const kindRank = (k: PhraseKind): number => {
    const i = priority.indexOf(k)
    return i === -1 ? priority.length : i
  }

  const scored: Array<{ hit: ThoughtHit; score: number; len: number }> = []
  for (const i of candIds) {
    const p = index.phrases[i]!
    const score = phraseScore(queryTokens, p.tokens, fuzzy, weights)
    if (score > 0) {
      scored.push({ hit: p, score, len: p.tokens.size })
    }
  }

  // Дедупликация по семье: «Quiero agua» / «No quiero agua» /
  // «¿Quieres agua?» — одна семья, показываем одну форму
  const byFamily = new Map<string, { hit: ThoughtHit; score: number; len: number }>()
  for (const s of scored) {
    const cur = byFamily.get(s.hit.family)
    if (!cur) {
      byFamily.set(s.hit.family, s)
      continue
    }
    const rk = kindRank(s.hit.kind)
    const ck = kindRank(cur.hit.kind)
    if (rk < ck || (rk === ck && s.hit.es.length < cur.hit.es.length)) {
      byFamily.set(s.hit.family, s)
    }
  }

  const best = [...byFamily.values()]
  best.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score
    const target = queryTokens.length
    return Math.abs(a.len - target) - Math.abs(b.len - target)
      || a.hit.lesson - b.hit.lesson
      || a.hit.es.localeCompare(b.hit.es)
  })

  // Round-robin по конструкциям: группы в порядке лучшего очка,
  // внутри группы — по очкам; кандидат = (номер в группе, очки).
  const groups = new Map<string, Array<{ score: number; len: number; hit: ThoughtHit }>>()
  for (const s of best) {
    const g = groups.get(s.hit.constr)
    if (g) g.push({ score: s.score, len: s.len, hit: s.hit })
    else groups.set(s.hit.constr, [{ score: s.score, len: s.len, hit: s.hit }])
  }
  const cands: Array<{ round: number; score: number; len: number; hit: ThoughtHit }> = []
  for (const g of groups.values()) {
    g.forEach((s, i) => cands.push({ round: i, score: s.score, len: s.len, hit: s.hit }))
  }
  const target = queryTokens.length
  cands.sort(
    (a, b) =>
      a.round - b.round ||
      b.score - a.score ||
      Math.abs(a.len - target) - Math.abs(b.len - target) ||
      a.hit.lesson - b.hit.lesson ||
      a.hit.es.localeCompare(b.hit.es),
  )

  return cands.slice(0, limit).map((c) => c.hit)
}
