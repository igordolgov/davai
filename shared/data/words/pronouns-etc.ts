// ============================================================
// shared/data/words/pronouns-etc.ts — местоимения, вопросительные
// слова, наречия. У местоимений — лицо для согласования глагола
// и форма родительного для «У меня есть» (я → меня).
// ============================================================

import type { Word } from '../../types'
import { adv, p, qw } from './helpers'

// ------------------------------------------------------------
// Урок 2. Местоимения — база спряжения
// ------------------------------------------------------------

export const PRONOUNS: Word[] = [
  p('p-ya', 'я', ['yo'], 2, { person: '1s', impliedGender: 'm', impliedNumber: 'sg', ruPoss: 'меня́' }),
  p('p-ty', 'ты', ['tú'], 2, { person: '2s', impliedGender: 'm', impliedNumber: 'sg', ruPoss: 'тебя́' }, { esHint: 'informal — con amigos y familia' }),
  p('p-on', 'он', ['él'], 2, { person: '3s', impliedGender: 'm', impliedNumber: 'sg', ruPoss: 'него́' }),
  p('p-ona', 'она́', ['ella'], 2, { person: '3s', impliedGender: 'f', impliedNumber: 'sg', ruPoss: 'неё' }),
  p('p-my', 'мы', ['nosotros'], 2, { person: '1p', impliedGender: 'm', impliedNumber: 'pl', ruPoss: 'нас' }),
  p('p-vy', 'вы', ['usted', 'ustedes'], 2, { person: '2p', impliedGender: 'm', impliedNumber: 'pl', ruPoss: 'вас' }, { esHint: '«вы» = usted y también ustedes: un solo verbo, «Вы хоти́те?»' }),
  p('p-oni', 'они́', ['ellos', 'ellas'], 2, { person: '3p', impliedGender: 'm', impliedNumber: 'pl', ruPoss: 'них' }),
]

// ------------------------------------------------------------
// Урок 2. Первые вопросы: Кто это? Что это?
// ------------------------------------------------------------

export const QUESTIONS: Word[] = [
  qw('q-kto', 'кто', ['quién'], 2, { esHint: 'para personas: «Кто это?» — ¿Quién es?' }),
  qw('q-chto', 'что', ['qué'], 2, { esHint: 'para cosas: «Что это?» — ¿Qué es?' }),
  qw('q-skolko', 'ско́лько', ['cuánto', 'cuántos'], 5, { esHint: '«Ско́лько сто́ит?» — ¿Cuánto cuesta? (precio)' }),
  qw('q-gde', 'где', ['dónde'], 8, { esHint: '«Где меню́?» — ¿Dónde está el menú?' }),
  qw('q-kogda', 'когда́', ['cuándo'], 8),
]

// ------------------------------------------------------------
// Уроки 1 и 8. Наречия и слова-ответы
// ------------------------------------------------------------

export const ADVERBS: Word[] = [
  adv('a-da', 'да', ['sí'], 1),
  adv('a-net', 'нет', ['no'], 1, { esHint: 'también niega posesión: «У меня́ нет воды́» — No tengo agua' }),
  adv('a-khorosho', 'хорошо́', ['bien', 'vale'], 1, { esHint: '«Хорошо́!» — ¡Vale! / ¡Bien!' }),
  adv('a-zdes', 'здесь', ['aquí'], 8),
  adv('a-tam', 'там', ['allí', 'allá'], 8),
  adv('a-seychas', 'сейча́с', ['ahora'], 8),
  adv('a-vsegda', 'всегда́', ['siempre'], 8),
  adv('a-nikogda', 'никогда́', ['nunca'], 8, { esHint: 'con «никогда́» el verbo va negado: «Я никогда́ не рабо́таю» — Nunca trabajo' }),
]
