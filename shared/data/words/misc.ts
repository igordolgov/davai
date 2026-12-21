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
  acc(ph('ph-pozhaluysta', 'пожалуйста', 'por favor; de nada', 1, {
    // «de nada; por favor» без пояснения читалось непонятно: какое
    // значение когда? Теперь порядок — вежливое «por favor» первым
    // (как слово работает в уроках), а esHint разводит значения
    esHint: 'al pedir — «por favor»; en respuesta a «спасибо» — «de nada»',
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
  // какой — выбор из вариантов («Какой чай ты хочешь?»); волна 7б
  acc(qw('qw-kakoy', 'какой', 'cuál', 1, { ruAccent: 'како́й' }), 'како́й'),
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
    // предикативные формы шаблона «Мне нужен врач / такси» —
    // плитки «нужен/нужна» получают роль слова «нужно» (цвет в сборке)
    ruPredForms: ['нужен', 'нужна', 'нужны'],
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
  // --- бытовые вежливые просьбы (урок 14, зеркало бытовых просьб
  // vamos урока 33: pon/prende/apaga → положите/включите/выключите);
  // формулы, как «дайте, пожалуйста» — готовые «скажите так»
  acc(ph('ph-polozhite', 'положите сюда, пожалуйста', 'ponga aquí, por favor', 14, {
    esHint: 'вежливая бытовая просьба: «Положите сюда, пожалуйста»',
    ruAccent: 'поло́жите сюда́, пожа́луйста',
  }), 'поло́жите сюда́, пожа́луйста'),
  acc(ph('ph-vkliuchite', 'включите свет, пожалуйста', 'prenda la luz, por favor', 14, {
    esHint: 'вежливая бытовая просьба: «Включите свет, пожалуйста»',
    ruAccent: 'включи́те свет, пожа́луйста',
  }), 'включи́те свет, пожа́луйста'),
  acc(ph('ph-vykliuchite', 'выключите свет, пожалуйста', 'apague la luz, por favor', 14, {
    esHint: 'вежливая бытовая просьба: «Выключите свет, пожалуйста»',
    ruAccent: 'выключи́те свет, пожа́луйста',
  }), 'выключи́те свет, пожа́луйста'),
  // --- вежливые формулы (урок 14, P4: зеркало podría/gustaría vamos) ---
  acc(ph('ph-vy-ne-mogli-by', 'вы не могли бы мне помочь', '¿podría ayudarme?', 14, {
    esHint: 'вежливая просьба через «не могли бы»: мягче, чем «помогите»',
    ruAccent: 'вы не могли́ бы мне помо́чь',
  }), 'вы не могли́ бы мне помо́чь'),
  acc(ph('ph-mne-by', 'мне бы', 'me gustaría', 14, {
    esHint: 'вежливый заказ без глагола: «Мне бы кофе» — Me gustaría un café',
    ruAccent: 'мне бы',
  }), 'мне бы'),
]

// --- A2, урок 15: маркеры прошедшего времени (одна плитка:
// «на прошлой неделе» двигается как одно слово). ТОЛЬКО в шаблонах
// прошедшего времени — в наречные оси настоящего не входят ---
export const ADVERBS_PAST: Word[] = [
  acc(adv('adv-vchera-vecherom', 'вчера вечером', 'anoche', 15, { ruAccent: 'вчера́ ве́чером' }), 'вчера́ ве́чером'),
  acc(adv('adv-na-proshloy-nedele', 'на прошлой неделе', 'la semana pasada', 15, { ruAccent: 'на про́шлой неде́ле' }), 'на про́шлой неде́ле'),
  acc(adv('adv-v-proshlom-mesyatse', 'в прошлом месяце', 'el mes pasado', 15, { ruAccent: 'в про́шлом ме́сяце' }), 'в про́шлом ме́сяце'),
  acc(adv('adv-v-proshlom-godu', 'в прошлом году', 'el año pasado', 15, { ruAccent: 'в про́шлом году́' }), 'в про́шлом году́'),
]

// --- A2, урок 18: сравнительные без «más» (mejor/peor) ---
export const COMPARATIVES: Word[] = [
  acc(adv('adv-luchshe', 'лучше', 'mejor', 18, { esHint: '«лучше» — сравнительная без «más»: книга лучше', ruAccent: 'лу́чше' }), 'лу́чше'),
  acc(adv('adv-huzhe', 'хуже', 'peor', 18, { esHint: '«хуже» — сравнительная без «más»', ruAccent: 'ху́же' }), 'ху́же'),
]

// --- A2, урок 23: части дня (возвратные глаголы, мой день).
// Русские наречия — одно слово; испанские глоссы — многословные
export const ADVERBS_DAY: Word[] = [
  acc(adv('adv-utrom', 'утром', 'por la mañana', 23, { esHint: 'Me ducho por la mañana — Я мо́юсь у́тром', ruAccent: 'у́тром' }), 'у́тром'),
  acc(adv('adv-dnyom', 'днём', 'por la tarde', 23, { esHint: 'por la tarde — после обеда, до ~20:00', ruAccent: 'днём' }), 'днём'),
  acc(adv('adv-vecherom', 'вечером', 'por la noche', 23, { esHint: 'por la noche — после ужина', ruAccent: 'ве́чером' }), 'ве́чером'),
]

// --- A2, урок 24: маркеры привычного прошлого (imperfecto).
// Противопоставление: «вчера» → купи́л (definido), «раньше» → покупа́л (imperfecto)
export const ADVERBS_IMP: Word[] = [
  acc(adv('adv-ranshe', 'раньше', 'antes', 24, { esHint: 'Antes yo trabajaba — Ра́ньше я рабо́тал', ruAccent: 'ра́ньше' }), 'ра́ньше'),
  acc(adv('adv-obychno', 'обычно', 'normalmente', 24, { ruAccent: 'обы́чно' }), 'обы́чно'),
  acc(adv('adv-kazhdyy-den', 'каждый день', 'todos los días', 24, { ruAccent: 'ка́ждый де́нь' }), 'ка́ждый де́нь'),
]

// --- A2, урок 25: маркеры будущего (futuro simple). «Завтра» — слово A1 (урок 10)
export const ADVERBS_FUT: Word[] = [
  acc(adv('adv-segodnya-vecherom', 'сегодня вечером', 'esta noche', 25, { ruAccent: 'сего́дня ве́чером' }), 'сего́дня ве́чером'),
  acc(adv('adv-skoro', 'скоро', 'pronto', 25, { ruAccent: 'ско́ро' }), 'ско́ро'),
]

// --- Волна 7 (паритет vamos): вопросительные «когда/почему» (урок 8),
// «назад» (урок 10), манера сравнительная (урок 11, как «говорите
// медленнее») и обычная (урок 61, наречия), погода II (урок 12):
// облачно/ясно — зеркало a-nublado/a-despejado vamos урока 38
export const ADVERBS_WAVE7: Word[] = [
  acc(qw('qw-kogda', 'когда', 'cuándo', 8, { ruAccent: 'когда́' }), 'когда́'),
  acc(qw('qw-pochemu', 'почему', 'por qué', 8, { ruAccent: 'почему́' }), 'почему́'),
  acc(adv('adv-nazad', 'назад', 'hace… (tiempo atrás)', 10, { ruAccent: 'наза́д' }), 'наза́д'),
  acc(adv('adv-medlennee', 'медленнее', 'más despacio', 11, { ruAccent: 'ме́дленнее' }), 'ме́дленнее'),
  acc(adv('adv-bystree', 'быстрее', 'más rápido', 11, { ruAccent: 'быстре́е' }), 'быстре́е'),
  acc(adv('adv-gromche', 'громче', 'más alto', 11, { ruAccent: 'гро́мче' }), 'гро́мче'),
  acc(adv('adv-tishe', 'тише', 'más bajo', 11, { ruAccent: 'ти́ше' }), 'ти́ше'),
  acc(adv('adv-oblahno', 'облачно', 'está nublado', 12, { ruAccent: 'о́блачно' }), 'о́блачно'),
  acc(adv('adv-yasno', 'ясно', 'está despejado', 12, { ruAccent: 'я́сно' }), 'я́сно'),
  acc(adv('adv-medlenno', 'медленно', 'despacio', 61, { ruAccent: 'ме́дленно' }), 'ме́дленно'),
  acc(adv('adv-bystro', 'быстро', 'rápido', 61, { ruAccent: 'бы́стро' }), 'бы́стро'),
  acc(adv('adv-gromko', 'громко', 'en voz alta', 61, { ruAccent: 'гро́мко' }), 'гро́мко'),
  acc(adv('adv-tikho', 'тихо', 'en voz baja', 61, { ruAccent: 'ти́хо' }), 'ти́хо'),
  // волна 7б (закрытие остатка паритета): качество/совместность,
  // «ещё» (рядом с «уже»), мета-фразы языков
  acc(adv('adv-khorosho', 'хорошо', 'bien', 61, { ruAccent: 'хорошо́' }), 'хорошо́'),
  acc(adv('adv-plokho', 'плохо', 'mal', 61, { ruAccent: 'пло́хо' }), 'пло́хо'),
  acc(adv('adv-vmeste', 'вместе', 'juntos', 61, { ruAccent: 'вме́сте' }), 'вме́сте'),
  acc(adv('adv-eshchyo', 'ещё', 'todavía; aún', 61, { ruAccent: 'е́щё' }), 'е́щё'),
  acc(adv('adv-po-ispanski', 'по-испански', 'en español', 78, {
    esHint: 'Hablo español — Я говорю́ по-испа́нски',
    ruAccent: 'по-испа́нски',
  }), 'по-испа́нски'),
  acc(adv('adv-po-russki', 'по-русски', 'en ruso', 78, {
    esHint: '¿Hablas ruso? — Ты говори́шь по-ру́сски?',
    ruAccent: 'по-ру́сски',
  }), 'по-ру́сски'),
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
  ...ADVERBS_DAY,
  ...ADVERBS_IMP,
  ...ADVERBS_FUT,
  ...ADVERBS_WAVE7,
]
