// ============================================================
// shared/phrases/diff-hint.ts — подсказка при неверной сборке.
//
// Сравниваем собранную фразу с правильной (и с вариантами без
// подлежащего-местоимения): определяем ЧТО именно отличается —
// порядок слов, лишнее слово, пропущенное слово, форма слова —
// и отдаём короткую подсказку на испанском.
//
// Ситуационные подсказки (зеркало vamos 91484a4, адаптация):
// индекс FORMS — токен → все прочтения-формы глаголов по осям
// дрилла (presente/pasado/императивы). Если «лишнее» и
// «пропущенное» — формы ОДНОГО глагола, подсказка объясняет СУТЬ
// ошибки (время / лицо / вежливость), а не просто «лишнее слово»:
// у русской фразы одно прошедшее — форму испанский студент выбирает
// по маркеру времени; «говори» против «говорите» — не время, а
// вежливость. Индекс ленивый и строится один раз.
// ============================================================

import { ALL_WORDS } from '../data/words'
import { conjForm, CONJ_AXES, type ConjAxis, type ConjPerson } from '../conj'
import { stripAccent } from './ru-morph'

interface VerbFormRef {
  verbId: string
  axis: ConjAxis
}

/** Токен → прочтения (глагол × ось). Без ударений, в нижнем регистре */
const FORMS = new Map<string, VerbFormRef[]>()
let formsBuilt = false

function buildForms(): void {
  if (formsBuilt) return
  formsBuilt = true
  for (const w of ALL_WORDS) {
    if (w.pos !== 'verb' || !w.verb) continue
    for (const axis of CONJ_AXES) {
      // императив не спрягается по лицам — одна форма на ось
      const persons: ConjPerson[] =
        axis.id === 'past'
          ? ['past-m', 'past-f', 'past-pl']
          : axis.id === 'present'
            ? ['1s', '2s', '3s', '1p', '2p', '3p']
            : ['2s']
      for (const person of persons) {
        const form = conjForm(w, axis.id, person)
        if (!form) continue
        const token = stripAccent(form).toLowerCase()
        const refs = FORMS.get(token) ?? []
        if (!refs.some((r) => r.verbId === w.id && r.axis === axis.id)) {
          refs.push({ verbId: w.id, axis: axis.id })
        }
        FORMS.set(token, refs)
      }
    }
  }
}

type VerbMismatch = 'axis' | 'person' | 'politeness'

/** Оба токена — формы одного глагола? Какая разница между ними */
function verbMismatch(bt: string, at: string): VerbMismatch | null {
  buildForms()
  const bRefs = FORMS.get(bt)
  const aRefs = FORMS.get(at)
  if (!bRefs?.length || !aRefs?.length) return null
  // пары только внутри одного глагола: совпадение формы двух разных
  // глаголов (омонимичные формы) отношение не создаёт
  const pairs = bRefs.flatMap((r) => aRefs.filter((a2) => a2.verbId === r.verbId).map((a2) => ({ r, a2 })))
  if (pairs.length === 0) return null
  const politeness = pairs.some(
    ({ r, a2 }) => (r.axis === 'impT' && a2.axis === 'impVy') || (r.axis === 'impVy' && a2.axis === 'impT'),
  )
  if (politeness) return 'politeness'
  const sameAxis = pairs.some(({ r, a2 }) => r.axis === a2.axis)
  return sameAxis ? 'person' : 'axis'
}

/** Ситуационная подсказка времени/лица/вежливости — null, если это не оно */
function situationalVerbHint(bt: string, at: string): string | null {
  const kind = verbMismatch(stripAccent(bt).toLowerCase(), stripAccent(at).toLowerCase())
  if (!kind) return null
  if (kind === 'axis') {
    return `«${bt}» es el mismo verbo en otro tiempo. Mira el marcador de tiempo de la frase: aquí se necesita «${at}».`
  }
  if (kind === 'politeness') {
    return `«${bt}» es el imperativo de «tú»; la frase pide la forma de «ustedes»: «${at}».`
  }
  return `«${bt}» es otra persona del mismo verbo. ¿Quién hace la acción en la frase? Aquí se necesita «${at}».`
}

/**
 * Первое слово с начала фразы, где собранная отличается от верной.
 * Слова для сравнения — в нижнем регистре (плитки тоже в нижнем).
 */
export function targetedHint(
  built: string[],
  answer: string[],
  altAnswers?: string[],
): string | null {
  const norm = (arr: string[]) => arr.map((w) => w.toLowerCase().replace(/[¿?¡!.,]/g, '')).filter(Boolean)
  const b = norm(built)
  const answers = [norm(answer), ...(altAnswers ?? []).map((a) => norm(a.split(' ')))]
  // Совпала с верной или с допустимым вариантом — подсказки нет
  if (answers.some((a) => a.join(' ') === b.join(' '))) return null

  const a = answers[0]!
  // «кто? что делает?» — то же множество слов, другой порядок
  if (b.length === a.length && [...b].sort().join(' ') === [...a].sort().join(' ')) {
    return 'Las palabras correctas — pero el orden no. En ruso: quién → qué hace → qué/dónde.'
  }
  // Ситуационная пара: лишнее + пропущенное — формы одного глагола
  // (время/лицо/вежливость). Объясняем суть, а не «лишнее слово»
  const extra = b.filter((w) => !a.includes(w))
  const missing = a.filter((w) => !b.includes(w))
  if (extra.length && missing.length) {
    const hint = situationalVerbHint(extra[0]!, missing[0]!)
    if (hint) return hint
  }
  // Есть лишние слова
  if (extra.length) {
    return `Palabra de más: «${extra[0]}». Quita lo que no está en la frase correcta.`
  }
  // Не хватает слов
  if (missing.length) {
    return `Falta una palabra: «${missing[0]}». Mira de nuevo la frase correcta.`
  }
  // Та же длина, но слова разные — ошибка формы (падеж/спряжение):
  // сначала ситуационная подсказка времени/лица, затем общий вид
  const diffIdx = b.findIndex((w, i) => w !== a[i])
  if (diffIdx >= 0 && diffIdx < a.length) {
    const hint = situationalVerbHint(b[diffIdx]!, a[diffIdx]!)
    if (hint) return hint
    return `Forma incorrecta: pusiste «${b[diffIdx]}", pero la frase correcta usa «${a[diffIdx]}». Mira la terminación.`
  }
  return 'Compara tu frase con la respuesta correcta, palabra por palabra.'
}
