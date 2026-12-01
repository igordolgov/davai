// ============================================================
// shared/data/words/misc.ts — приветствия, вопросы, союзы,
// предлоги, наречия, погодные предикативы.
// ============================================================

import type { Word } from '../../types'
import { ph, qw, conj, prep, adv, acc } from './helpers'

// --- урок 1: приветствия и вежливость ---
export const PHRASES_GREETINGS: Word[] = [
  acc(ph('ph-privet', 'привет', 'hola (informal)', 1, { esHint: 'solo con amigos y familia', ruAccent: 'приве́т' }), 'приве́т'),
  acc(ph('ph-zdravstvuyte', 'здравствуйте', 'buenos días (formal)', 1, { esHint: 'formal; корень «здрав» = salud', ruAccent: 'здра́вствуйте' }), 'здра́вствуйте'),
  acc(ph('ph-dobroe-utro', 'доброе утро', 'buenos días', 1, { ruAccent: 'до́брое у́тро' }), 'до́брое у́тро'),
  acc(ph('ph-dobryy-den', 'добрый день', 'buenas tardes', 1, { ruAccent: 'до́брый день' }), 'до́брый день'),
  acc(ph('ph-dobryy-vecher', 'добрый вечер', 'buenas noches', 1, { ruAccent: 'до́брый ве́чер' }), 'до́брый ве́чер'),
  acc(ph('ph-do-svidaniya', 'до свидания', 'adiós (formal)', 1, { ruAccent: 'до свида́ния' }), 'до свида́ния'),
  acc(ph('ph-poka', 'пока', 'chao', 1, { ruAccent: 'пока́' }), 'пока́'),
  acc(ph('ph-spasibo', 'спасибо', 'gracias', 1, { ruAccent: 'спаси́бо' }), 'спаси́бо'),
  acc(ph('ph-pozhaluysta', 'пожалуйста', 'de nada; por favor', 1, {
    esHint: 'respuesta a «gracias» y también «por favor»',
    ruAccent: 'пожа́луйста',
  }), 'пожа́луйста'),
  acc(ph('ph-izvinite', 'извините', 'disculpe; perdón', 1, { ruAccent: 'извини́те' }), 'извини́те'),
  acc(ph('ph-kak-dela', 'как дела', '¿cómo estás?', 1, { esHint: 'буквально «как дела» — ¿cómo van tus asuntos?', ruAccent: 'как дела́' }), 'как дела́'),
  acc(conj('conj-da', 'да', 'sí', 1, { ruAccent: 'да' }), 'да'),
  acc(adv('adv-net', 'нет', 'no', 1, { esHint: '«нет» = no; también «no hay» (у меня нет кофе)', ruAccent: 'нет' }), 'нет'),
]

// --- урок 2: вопросительные слова и наречия места ---
export const QUESTIONS: Word[] = [
  acc(qw('qw-kto', 'кто', 'quién', 2, { ruAccent: 'кто' }), 'кто'),
  acc(qw('qw-chto', 'что', 'qué', 2, { ruAccent: 'что' }), 'что'),
  acc(qw('qw-gde', 'где', 'dónde', 2, { ruAccent: 'где' }), 'где'),
  acc(qw('qw-kak', 'как', 'cómo', 2, { ruAccent: 'как' }), 'как'),
  acc(qw('qw-skolko', 'сколько', 'cuánto', 6, { ruAccent: 'ско́лько' }), 'ско́лько'),
  acc(adv('adv-zdes', 'здесь', 'aquí', 2, { ruAccent: 'здесь' }), 'здесь'),
  acc(adv('adv-tam', 'там', 'allí', 2, { ruAccent: 'там' }), 'там'),
  acc(adv('adv-seychas', 'сейчас', 'ahora', 2, { ruAccent: 'сейча́с' }), 'сейча́с'),
  acc(adv('adv-segodnya', 'сегодня', 'hoy', 10, { ruAccent: 'сего́дня' }), 'сего́дня'),
  acc(adv('adv-zavtra', 'завтра', 'mañana', 10, { ruAccent: 'за́втра' }), 'за́втра'),
  acc(adv('adv-vchera', 'вчера', 'ayer', 10, { ruAccent: 'вчера́' }), 'вчера́'),
]

// --- урок 10/11: предикативы времени и модальности ---
export const ADVERBS: Word[] = [
  acc(adv('adv-kholodno', 'холодно', 'hace frío', 12, {
    esHint: 'безлично: «Сегодня холодно» — Hoy hace frío',
    ruAccent: 'хо́лодно',
  }), 'хо́лодно'),
  acc(adv('adv-zharko', 'жарко', 'hace calor', 12, { ruAccent: 'жа́рко' }), 'жа́рко'),
  acc(adv('adv-teplo', 'тепло', 'hace bueno (templado)', 12, { ruAccent: 'тепло́' }), 'тепло́'),
  acc(adv('adv-nuzhno', 'нужно', 'necesitar (impersonal)', 11, {
    esHint: '«мне нужно + infinitivo»: Мне нужно читать',
    ruAccent: 'ну́жно',
  }), 'ну́жно'),
  acc(adv('adv-mozhno', 'можно', 'se puede; ¿puedo...?', 11, {
    esHint: 'permiso: «Можно кофе?» — ¿Puedo un café?',
    ruAccent: 'мо́жно',
  }), 'мо́жно'),
]

// --- предлоги (урок 7) ---
export const PREPOSITIONS: Word[] = [
  acc(prep('prep-v', 'в', 'en (a / dentro)', 7, ['place'], {
    esHint: '«в + вин.» для направления (в магазин), «в + предл.» для места (в магазине)',
    ruAccent: 'в',
  }), 'в'),
  acc(prep('prep-na', 'на', 'en (sobre)', 7, ['place'], { ruAccent: 'на' }), 'на'),
  acc(prep('prep-u', 'у', 'en casa de; cerca de', 7, ['family', 'person'], {
    esHint: '«у + genitivo»: у меня есть = yo tengo; у мамы = en casa de mamá',
    ruAccent: 'у',
  }), 'у'),
  acc(prep('prep-s', 'с', 'con', 7, ['family', 'person', 'thing', 'food', 'drink'], {
    esHint: '«с + instrumental»: с мамой',
    ruAccent: 'с',
  }), 'с'),
  acc(prep('prep-bez', 'без', 'sin', 7, ['food', 'drink', 'thing'], {
    esHint: '«без + genitivo»: без сахара',
    ruAccent: 'без',
  }), 'без'),
  acc(prep('prep-za', 'за', 'por; para', 14, ['money', 'thing'], {
    esHint: '«за + acusativo»: за деньги, за счёт (pagar)',
    ruAccent: 'за',
  }), 'за'),
]

// --- союзы ---
export const CONJUNCTIONS: Word[] = [
  acc(conj('conj-i', 'и', 'y', 7, { ruAccent: 'и' }), 'и'),
  acc(conj('conj-no', 'но', 'pero', 7, { ruAccent: 'но' }), 'но'),
  acc(conj('conj-a', 'а', 'mientras que; y (contraste)', 7, {
    esHint: 'противопоставление: Он студент, а она врач',
    ruAccent: 'а',
  }), 'а'),
  acc(conj('conj-ili', 'или', 'o', 7, { ruAccent: 'и́ли' }), 'и́ли'),
]

// --- спасательные фразы (урок 11 и 14) ---
export const PHRASES_SERVICE: Word[] = [
  acc(ph('ph-dayte', 'дайте, пожалуйста', 'deme, por favor', 14, {
    esHint: 'вежливый заказ: «Дайте, пожалуйста, кофе»',
    ruAccent: 'да́йте, пожа́луйста',
  }), 'да́йте, пожа́луйста'),
  acc(ph('ph-skolko-stoit', 'сколько это стоит', '¿cuánto cuesta?', 14, { ruAccent: 'ско́лько э́то сто́ит' }), 'ско́лько э́то сто́ит'),
  acc(ph('ph-schet-please', 'счёт, пожалуйста', 'la cuenta, por favor', 14, { ruAccent: 'счёт, пожа́луйста' }), 'счёт, пожа́луйста'),
  acc(ph('ph-u-vas-est', 'у вас есть', '¿tiene...?', 14, {
    esHint: 'вежливый вопрос продавцу: «У вас есть вода?»',
    ruAccent: 'у вас есть',
  }), 'у вас есть'),
  acc(ph('ph-ya-ne-ponimayu', 'я не понимаю', 'no entiendo', 11, { ruAccent: 'я не понима́ю' }), 'я не понима́ю'),
  acc(ph('ph-govorite-medlennee', 'говорите медленнее', 'hable más despacio', 11, { ruAccent: 'говори́те ме́дленнее' }), 'говори́те ме́дленнее'),
]

// --- A2, урок 15: маркеры прошедшего времени (одна плитка:
// «на прошлой неделе» двигается как одно слово). ТОЛЬКО в шаблонах
// прошедшего времени — в наречные оси настоящего не входят ---
export const ADVERBS_PAST: Word[] = [
  acc(adv('adv-vchera-vecherom', 'вчера вечером', 'anoche', 15, { ruAccent: 'вчера́ ве́чером' }), 'вчера́ ве́чером'),
  acc(adv('adv-na-proshloy-nedele', 'на прошлой неделе', 'la semana pasada', 15, { ruAccent: 'на про́шлой неде́ле' }), 'на про́шлой неде́ле'),
  acc(adv('adv-v-proshlom-mesyatse', 'в прошлом месяце', 'el mes pasado', 15, { ruAccent: 'в про́шлом меся́це' }), 'в про́шлом меся́це'),
  acc(adv('adv-v-proshlom-godu', 'в прошлом году', 'el año pasado', 15, { ruAccent: 'в про́шлом году́' }), 'в про́шлом году́'),
]

// --- A2, урок 18: сравнительные без «más» (mejor/peor) ---
export const COMPARATIVES: Word[] = [
  acc(adv('adv-luchshe', 'лучше', 'mejor', 18, { esHint: '«лучше» — сравнительная без «más»: книга лучше', ruAccent: 'лу́чше' }), 'лу́чше'),
  acc(adv('adv-huzhe', 'хуже', 'peor', 18, { esHint: '«хуже» — сравнительная без «más»', ruAccent: 'ху́же' }), 'ху́же'),
]

export const MISC: Word[] = [
  ...PHRASES_GREETINGS,
  ...QUESTIONS,
  ...ADVERBS,
  ...PREPOSITIONS,
  ...CONJUNCTIONS,
  ...PHRASES_SERVICE,
  ...ADVERBS_PAST,
  ...COMPARATIVES,
]
