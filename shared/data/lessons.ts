// ============================================================
// shared/data/lessons.ts — уроки приложения.
//
// Курс русского для испаноговоорящих: заголовки и описания —
// на испанском (интерфейс DAVAI — испанский). Порядок задаёт
// curriculum.ts.
// ============================================================

import type { Word } from '../types'

/** Описание одного урока */
export interface Lesson {
  /** Номер урока (совпадает с полем Word.lesson) */
  number: number
  /** Заголовок на испанском (интерфейс) */
  titleEs: string
  /** Короткое описание на испанском (для карточки урока) */
  hintEs: string
  /** С какого урока фразы с этими словами «расцветают» */
  unlocksFrom?: string
}

/** Все уроки приложения (порядок изучения — см. curriculum.ts) */
export const LESSONS: Lesson[] = [
  { number: 1, titleEs: 'Saludos y cortesía', hintEs: 'приве́т, спаси́бо, да, нет — saluda y da las gracias' },
  { number: 2, titleEs: 'Yo y tú: pronombres y preguntas', hintEs: 'я, ты, кто, где — pregúnta «¿Quién es?» desde ya', unlocksFrom: 'Lección 4: «Кто это?» — tu primera pregunta con personas' },
  { number: 3, titleEs: 'La familia y «mi»', hintEs: 'мама, брат, мой, моя + «у меня есть» = tengo', unlocksFrom: 'Lección 3: «У меня есть брат» — tu primera frase con genitivo' },
  { number: 4, titleEs: 'Gente y profesiones', hintEs: 'я студент, она врач — sin verbo «ser»: «Я студент»', unlocksFrom: 'Lección 4: «Я студент» — sin «ser», ¡como en ruso real!' },
  { number: 5, titleEs: 'Comida y bebidas', hintEs: 'хлеб, вода, кофе + «Я хочу кофе»', unlocksFrom: 'Lección 5: «Я хочу кофе» — tu primer pedido' },
  { number: 6, titleEs: 'Números 1–10', hintEs: 'оди́н, два, три + «Мне пять лет»', unlocksFrom: 'Lección 6: «Мне пять лет» — decir la edad en ruso' },
  { number: 7, titleEs: 'Lugares y preposiciones', hintEs: 'магазин, парк + «Я иду в магазин»', unlocksFrom: 'Lección 7: «Я иду в магазин» — acusativo de dirección' },
  { number: 8, titleEs: 'Verbos I: presente', hintEs: 'работать, жить, читать — 6 formas personales', unlocksFrom: 'Lección 8: «Я работаю» — la primera conjugación completa' },
  { number: 9, titleEs: 'Adjetivos: género', hintEs: 'большой, хорошая — el adjetivo concuerda en género', unlocksFrom: 'Lección 9: «Дом большой» — el adjetivo sigue al sustantivo' },
  { number: 10, titleEs: 'El tiempo', hintEs: 'сегодня, завтра, час, день — habla del tiempo', unlocksFrom: 'Lección 10: «Сейчас день» — mañana y tarde en ruso' },
  { number: 11, titleEs: 'Querer y poder', hintEs: 'хотеть, мочь + «Мне нужно читать»', unlocksFrom: 'Lección 11: «Я хочу читать» — infinitivos con modales' },
  { number: 12, titleEs: 'El clima', hintEs: 'сегодня холодно, дождь — «¿Qué tiempo hace?»', unlocksFrom: 'Lección 12: «Сегодня холодно» — el clima sin sujeto' },
  { number: 13, titleEs: 'Cosas, dinero y aficiones', hintEs: 'книга, деньги, «Мне нравится музыка»', unlocksFrom: 'Lección 13: «Мне нравится музыка» — gustar con nominativo' },
  { number: 14, titleEs: 'En el café y en la tienda', hintEs: 'меню, счёт, «Дайте, пожалуйста, кофе»', unlocksFrom: 'Lección 14: «Дайте, пожалуйста, кофе» — ordena como en La Habana' },
]

/** Метаданные урока по номеру */
export function getLesson(number: number): Lesson | undefined {
  return LESSONS.find((l) => l.number === number)
}

/** Слова, отсортированные по урокам и исходному порядку словаря */
export function wordsOrderedByLesson(words: Word[]): Word[] {
  return [...words].sort((x, y) => x.lesson - y.lesson)
}
