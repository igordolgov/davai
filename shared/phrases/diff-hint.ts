// ============================================================
// shared/phrases/diff-hint.ts — подсказка при неверной сборке.
//
// Сравниваем собранную фразу с правильной (и с вариантами без
// подлежащего-местоимения): определяем ЧТО именно отличается —
// порядок слов, лишнее слово, пропущенное слово, форма слова —
// и отдаём короткую подсказку на испанском.
// ============================================================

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
  // Есть лишние слова
  const extra = b.filter((w) => !a.includes(w))
  if (extra.length) {
    return `Palabra de más: «${extra[0]}». Quita lo que no está en la frase correcta.`
  }
  // Не хватает слов
  const missing = a.filter((w) => !b.includes(w))
  if (missing.length) {
    return `Falta una palabra: «${missing[0]}». Mira de nuevo la frase correcta.`
  }
  // Та же длина, но слова разные — ошибка формы (падеж/спряжение)
  const diffIdx = b.findIndex((w, i) => w !== a[i])
  if (diffIdx >= 0 && diffIdx < a.length) {
    return `Forma incorrecta: pusiste «${b[diffIdx]}", pero la frase correcta usa «${a[diffIdx]}». Mira la terminación.`
  }
  return 'Compara tu frase con la respuesta correcta, palabra por palabra.'
}
