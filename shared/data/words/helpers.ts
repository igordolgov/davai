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

const RU_VOWELS = 'аеёиоуыэюя'

/** Индекс ударной гласной: гласная + U+0301 или «ё» (всегда ударна) */
function stressedVowelIdx(w: string): number {
  for (let i = 0; i < w.length; i++) {
    const c = w[i]!
    if (c === 'ё') return i
    if (RU_VOWELS.includes(c) && w[i + 1] === '\u0301') return i
  }
  return -1
}

/** Поставить ударение после гласной на позиции i («ё» и уже ударные — без изменений) */
function accentVowelAt(w: string, i: number): string {
  if (i < 0 || i >= w.length) return w
  if (w[i] === 'ё' || w[i + 1] === '\u0301') return w
  return w.slice(0, i + 1) + '\u0301' + w.slice(i + 1)
}

/**
 * Формы прилагательного с ударением — из ударной мужской формы
 * (большо́й → больша́я/большо́е/больши́е: у «-ой» ударение на
 * окончание во всех родах; но́вый → но́вая/но́вое/но́вые: у «-ый/-ий»
 * — на ту же гласную основы). Раздел «Formas» и транскрипция форм.
 */
export function ruAAcc(mAcc: string): AdjectiveForms {
  const m = mAcc.replace(/\u0301/g, '')
  const plain = ruA(m)
  const stress = stressedVowelIdx(mAcc)
  if (stress < 0) return plain

  let lastVowel = -1
  for (let i = 0; i < m.length; i++) if (RU_VOWELS.includes(m[i]!)) lastVowel = i
  const stemLen = m.length - 2 // окончание м.р. — две буквы (ый/ий/ой)

  if (stress === lastVowel && stress >= stemLen) {
    // -ой: ударение на окончание — первая гласная окончания каждой формы
    const accEnd = (form: string): string => {
      const stem = form.slice(0, stemLen)
      const end = form.slice(stemLen)
      for (let i = 0; i < end.length; i++) {
        if (RU_VOWELS.includes(end[i]!)) return stem + accentVowelAt(end, i)
      }
      return form
    }
    return { m: mAcc, f: accEnd(plain.f), n: accEnd(plain.n), pl: accEnd(plain.pl) }
  }
  // ударение на основу: та же гласная основы (позиция в mAcc и в
  // формах совпадает — метки U+0301 в формах отсутствуют)
  const accStem = (form: string): string => accentVowelAt(form, stress)
  return { m: mAcc, f: accStem(plain.f), n: accStem(plain.n), pl: accStem(plain.pl) }
}

/**
 * Испанское мн.ч.: гласная в конце → +s, согласная → +es; обрабатывает
 * каждое слово фразы, включая скобки: rico (sabroso) → ricos (sabrosos).
 * Особые правила:
 * — слова на -ón/-ión (ударение уходит): botón → botones, lección → lecciones;
 * — слова на -z: lápiz → lápices (z → c).
 * Для мн.ч. формы прилагательного и существительного в «Formas».
 */
export function esPlural(es: string): string {
  return es.replace(/[a-záéíóúñü]+/gi, (w) => {
    const lw = w.normalize('NFC').toLowerCase()
    if (lw.endsWith('z')) return w.slice(0, -1) + 'ces'
    // ударение уходит: lección → lecciones, jamón → jamones
    if (lw.endsWith('ón')) return w.slice(0, -2) + 'ones'
    if (/[úéí]s$/.test(lw)) return w.replace(/ú/g, 'u').replace(/é/g, 'e').replace(/í/g, 'i') + 'es'
    return /[aeiouáéíóúü]$/.test(lw) ? w + 's' : w + 'es'
  })
}

/** Прилагательное: ru — м.р., es — глосс (м.р.), esF — жен. форма исп.
 *  Составной глосс («exacto / preciso») хранится в es/esF целиком
 *  (для карточки слова), но таблица форм adjEs строится по ПЕРВОМУ
 *  варианту: «exacto», «exacta», «exactos» — « / » не для склонения */
export function a(
  id: string,
  ru: string,
  es: string,
  lesson: number,
  esF?: string,
  extra: Partial<Word> = {},
): Word {
  const esM = es.split('/')[0].trim()
  const esFem = (esF ?? esM).split('/')[0].trim()
  return {
    id,
    pos: 'adjective',
    ru,
    es,
    esF,
    lesson,
    adj: ruA(ru),
    // перевод форм на испанский для модального окна «Formas»:
    // ср.р. в испанском нейтральной формы нет — как у мужской
    adjEs: { m: esM, f: esFem, n: esM, pl: esPlural(esM) },
    ...extra,
  }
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

/** Форма с ударением: acc('кофе','ко́фе') — комбинированное ударение U+0301.
 *  У прилагательных заодно строит формы с ударением (Formas):
 *  acc(a('a-bolshoy',…), 'большо́й') → adjAccent { больша́я, большо́е, больши́е }.
 *  Заданное вручную adjAccent (в extra) приоритетнее: у «третий»
 *  ruAAcc наследует неверный стем ruA («тре́тяя») — формы в данных */
export function acc(word: Word, accent: string): Word {
  const out: Word = { ...word, ruAccent: accent }
  if (word.pos === 'adjective' && word.adj) out.adjAccent = word.adjAccent ?? ruAAcc(accent)
  return out
}

export type { GramNumber }
