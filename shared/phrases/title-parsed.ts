// ============================================================
// shared/phrases/title-parsed.ts — разбор грамматической формулы
// в названии шаблона Конструктора («У меня есть + sustantivo»)
// на части для отрисовки пилюлями (TemplateTitle.vue).
//
// Зеркало vamos title-parsed.ts, перевернутое под davai:
// фиксированные РУССКИЕ слова (целевой язык) — простой жирный
// текст; метки частей речи на испанском (sustantivo, verbo,
// pronombre…) — цветные пилюли; семантические слоты на испанском
// (lugar, profesión, comida…) — серые пилюли пунктиром (слово,
// которое подставится из выученных).
//
// Цвета пилюль — та же легенда, что у собранной фразы
// (.word-tile--* в main.css): существительное и числительное —
// синие, местоимение — янтарная, глагол и его формы — красные,
// прилагательное — фиолетовая, наречие — зелёная.
// ============================================================

export type TitlePartKind =
  | 'noun' // sustantivo, número — синяя пилюля
  | 'pronoun' // pronombre — янтарная пилюля
  | 'verb' // verbo и его формы — красная пилюля
  | 'adj' // adjetivo — фиолетовая пилюля
  | 'adverb' // adverbio — зелёная пилюля
  | 'slot' // подставится слово из выученных — серая пилюля пунктиром
  | 'plain' // фиксированное слово (русский целевой) / помета — без пилюли
  | 'sep' // разделитель «+»

export interface TitlePart {
  text: string
  kind: TitlePartKind
}

/**
 * Метки частей речи (испанские). Длинные — первыми: «verbo
 * reflexivo» матчится раньше, чем «verbo».
 */
const POS_LABELS: ReadonlyArray<{ label: string; kind: TitlePartKind }> = [
  { label: 'verbo reflexivo', kind: 'verb' },
  { label: 'verbo modal', kind: 'verb' },
  { label: 'imperativo (usted)', kind: 'verb' },
  { label: 'imperativo (tú)', kind: 'verb' },
  { label: 'palabra interrogativa', kind: 'noun' },
  { label: 'número', kind: 'noun' },
  { label: 'pronombre', kind: 'pronoun' },
  { label: 'adjetivo', kind: 'adj' },
  { label: 'sustantivo', kind: 'noun' },
  { label: 'infinitivo', kind: 'verb' },
  { label: 'participio', kind: 'verb' },
  { label: 'gerundio', kind: 'verb' },
  { label: 'verbo', kind: 'verb' },
  { label: 'adverbio', kind: 'adverb' },
]

/**
 * Семантические слоты (сегмент целиком — название слота): туда
 * подставится слово из выученных — серая пилюля пунктиром.
 */
const SLOT_WORDS: ReadonlySet<string> = new Set([
  'lugar',
  'profesión',
  'comida',
  'bebida',
  'objeto',
  'persona',
  'animal',
  'parte del cuerpo',
  'calidad',
  'país',
  'ciudad',
  'fecha',
  'estación',
])

const CYR = /[а-яё]/i
const LAT = /[a-z]/i
const ACCENTED_LAT = /[áéíóúñü]/i

/**
 * Метка части речи в начале сегмента. После метки не должна идти
 * латинская буква («sustantivo?» — метка + «?», а «sustantivos» —
 * не «sustantivo»).
 */
function posPrefix(s: string): { label: string; kind: TitlePartKind } | null {
  for (const pos of POS_LABELS) {
    if (!s.startsWith(pos.label)) continue
    const next = s[pos.label.length]
    if (next === undefined || !(LAT.test(next) || ACCENTED_LAT.test(next))) return pos
  }
  return null
}

/**
 * Один сегмент (между « + »). Метка части речи — пилюля, всё что
 * после неё в этом сегменте — помета простым текстом. Сегмент
 * целиком из латиницы без метки: название слота (lugar…) —
 * слот-пилюля; иначе — фиксированные слова/пометы простым текстом.
 * Сегмент с кириллицей — фиксированное русское слово целевого
 * языка («у меня есть», «хоть бы») — простой жирный текст.
 */
function parseSegment(seg: string, parts: TitlePart[]): void {
  const pos = posPrefix(seg)
  if (pos) {
    parts.push({ text: pos.label, kind: pos.kind })
    const rest = seg.slice(pos.label.length)
    if (rest.trim()) parts.push({ text: rest, kind: 'plain' })
    return
  }
  if (!CYR.test(seg) && SLOT_WORDS.has(seg.trim().toLowerCase())) {
    parts.push({ text: seg, kind: 'slot' })
  } else {
    parts.push({ text: seg, kind: 'plain' })
  }
}

/**
 * Разбор названия на части. Инвариант (проверяется тестом по всем
 * шаблонам): склейка текстов частей без пробелов восстанавливает
 * исходное название — при отрисовке ничего не теряется.
 */
export function parseTemplateTitle(title: string): TitlePart[] {
  const parts: TitlePart[] = []
  title.split(' + ').forEach((seg, i) => {
    if (i > 0) parts.push({ text: '+', kind: 'sep' })
    parseSegment(seg, parts)
  })
  return parts
}
