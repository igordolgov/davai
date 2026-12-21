// ============================================================
// shared/data/words/verbs.ts — глаголы.
// forms — настоящее время [я, ты, он/она, мы, вы, они];
// formsAccent — те же формы с ударением (Conjugación, подсказки,
// транскрипция форм во фразах); ударения сверены по словарям
// (udarenieru.ru по Зализняку, Грамота.ру, Викисловарь).
// Прошедшее время строит морфология (pastM/pastF — исключения).
// ============================================================

import type { Word } from '../../types'
import { v, acc, forms } from './helpers'

// esForms — формы настоящего времени на испанском для модального
// окна Conjugación (клик по разделу): перевод каждой русской формы.
// Латиноамериканская норма: «вы» → ustedes, форма как у ellos
// (в словаре esForms['2p'] = esForms['3p'])

// --- основные глаголы (урок 8) ---
export const VERBS_CORE: Word[] = [
  acc(v('v-rabotat', 'работать', 'trabajar', 8, {
    forms: { '1s': 'работаю', '2s': 'работаешь', '3s': 'работает', '1p': 'работаем', '2p': 'работаете', '3p': 'работают' },
    formsAccent: { '1s': 'рабо́таю', '2s': 'рабо́таешь', '3s': 'рабо́тает', '1p': 'рабо́таем', '2p': 'рабо́таете', '3p': 'рабо́тают' },
    esForms: forms(['trabajo', 'trabajas', 'trabaja', 'trabajamos', 'trabajan', 'trabajan']),
    aspect: 'imp',
    placeAdv: true,
    prepCases: [{ p: 'в', c: 'prep' }],
    esInf: 'trabajar',
    ruAccent: 'рабо́тать',
  }), 'рабо́тать'),
  acc(v('v-zhit', 'жить', 'vivir', 8, {
    forms: { '1s': 'живу', '2s': 'живёшь', '3s': 'живёт', '1p': 'живём', '2p': 'живёте', '3p': 'живут' },
    formsAccent: { '1s': 'живу́', '2s': 'живёшь', '3s': 'живёт', '1p': 'живём', '2p': 'живёте', '3p': 'живу́т' },
    esForms: forms(['vivo', 'vives', 'vive', 'vivimos', 'viven', 'viven']),
    aspect: 'imp',
    placeAdv: true,
    prepCases: [{ p: 'в', c: 'prep' }],
    esInf: 'vivir',
    ruAccent: 'жить',
  }), 'жить'),
  acc(v('v-chitat', 'читать', 'leer', 8, {
    forms: { '1s': 'читаю', '2s': 'читаешь', '3s': 'читает', '1p': 'читаем', '2p': 'читаете', '3p': 'читают' },
    formsAccent: { '1s': 'чита́ю', '2s': 'чита́ешь', '3s': 'чита́ет', '1p': 'чита́ем', '2p': 'чита́ете', '3p': 'чита́ют' },
    esForms: forms(['leo', 'lees', 'lee', 'leemos', 'leen', 'leen']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['thing'],
    esInf: 'leer',
    ruAccent: 'чита́ть',
    impT: 'чита́й',
    esImp: 'lee',
    impVy: 'чита́йте',
    esImpVy: 'lea',
  }), 'чита́ть'),
  acc(v('v-pisat', 'писать', 'escribir', 8, {
    forms: { '1s': 'пишу', '2s': 'пишешь', '3s': 'пишет', '1p': 'пишем', '2p': 'пишете', '3p': 'пишут' },
    formsAccent: { '1s': 'пишу́', '2s': 'пи́шешь', '3s': 'пи́шет', '1p': 'пи́шем', '2p': 'пи́шете', '3p': 'пи́шут' },
    esForms: forms(['escribo', 'escribes', 'escribe', 'escribimos', 'escriben', 'escriben']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['thing'],
    esInf: 'escribir',
    ruAccent: 'писа́ть',
  }), 'писа́ть'),
  acc(v('v-govorit', 'говорить', 'hablar', 8, {
    forms: { '1s': 'говорю', '2s': 'говоришь', '3s': 'говорит', '1p': 'говорим', '2p': 'говорите', '3p': 'говорят' },
    formsAccent: { '1s': 'говорю́', '2s': 'говори́шь', '3s': 'говори́т', '1p': 'говори́м', '2p': 'говори́те', '3p': 'говоря́т' },
    esForms: forms(['hablo', 'hablas', 'habla', 'hablamos', 'hablan', 'hablan']),
    aspect: 'imp',
    transitive: true,
    // «говорить» прямого дополнения в нашем словаре не берёт (языков
    // нет; «говорю время/музыку» — бессмыслица), остаётся в фразах
    // «Говорите медленнее» и в инфинитиве
    objClasses: ['language'],
    esInf: 'hablar',
    ruAccent: 'говори́ть',
    impT: 'говори́',
    esImp: 'habla',
    impVy: 'говори́те',
    esImpVy: 'hable',
  }), 'говори́ть'),
  acc(v('v-znat', 'знать', 'saber', 8, {
    forms: { '1s': 'знаю', '2s': 'знаешь', '3s': 'знает', '1p': 'знаем', '2p': 'знаете', '3p': 'знают' },
    formsAccent: { '1s': 'зна́ю', '2s': 'зна́ешь', '3s': 'зна́ет', '1p': 'зна́ем', '2p': 'зна́ете', '3p': 'зна́ют' },
    esForms: forms(['sé', 'sabes', 'sabe', 'sabemos', 'saben', 'saben']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['thing'], // «saber» + факты; для лиц было бы «conocer» — с ними не сочетаем
    esInf: 'saber',
    ruAccent: 'знать',
  }), 'знать'),
  acc(v('v-delat', 'делать', 'hacer', 8, {
    forms: { '1s': 'делаю', '2s': 'делаешь', '3s': 'делает', '1p': 'делаем', '2p': 'делаете', '3p': 'делают' },
    formsAccent: { '1s': 'де́лаю', '2s': 'де́лаешь', '3s': 'де́лает', '1p': 'де́лаем', '2p': 'де́лаете', '3p': 'де́лают' },
    esForms: forms(['hago', 'haces', 'hace', 'hacemos', 'hacen', 'hacen']),
    aspect: 'imp',
    transitive: true,
    // «делать» в нашем словаре не сочетается с прямым дополнением
    // («делаю время/чашку» — нет); пустой список — движок не подставит
    // ни одного существительного
    objClasses: [],
    esInf: 'hacer',
    ruAccent: 'де́лать',
    impT: 'де́лай',
    esImp: 'haz',
    impVy: 'де́лайте',
    esImpVy: 'haga',
  }), 'де́лать'),
  acc(v('v-dumat', 'думать', 'pensar', 8, {
    forms: { '1s': 'думаю', '2s': 'думаешь', '3s': 'думает', '1p': 'думаем', '2p': 'думаете', '3p': 'думают' },
    formsAccent: { '1s': 'ду́маю', '2s': 'ду́маешь', '3s': 'ду́мает', '1p': 'ду́маем', '2p': 'ду́маете', '3p': 'ду́мают' },
    esForms: forms(['pienso', 'piensas', 'piensa', 'pensamos', 'piensan', 'piensan']),
    aspect: 'imp',
    transitive: true,
    // «думать» без прямого дополнения («думаю музыку/жизнь» — нет)
    objClasses: [],
    esInf: 'pensar',
    ruAccent: 'ду́мать',
  }), 'ду́мать'),
  acc(v('v-slushat', 'слушать', 'escuchar', 8, {
    forms: { '1s': 'слушаю', '2s': 'слушаешь', '3s': 'слушает', '1p': 'слушаем', '2p': 'слушаете', '3p': 'слушают' },
    formsAccent: { '1s': 'слу́шаю', '2s': 'слу́шаешь', '3s': 'слу́шает', '1p': 'слу́шаем', '2p': 'слу́шаете', '3p': 'слу́шают' },
    esForms: forms(['escucho', 'escuchas', 'escucha', 'escuchamos', 'escuchan', 'escuchan']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['music'], // слушаю музыку
    esInf: 'escuchar',
    ruAccent: 'слу́шать',
    impT: 'слу́шай',
    esImp: 'escucha',
    impVy: 'слу́шайте',
    esImpVy: 'escuche',
  }), 'слу́шать'),
  acc(v('v-smotret', 'смотреть', 'mirar', 8, {
    forms: { '1s': 'смотрю', '2s': 'смотришь', '3s': 'смотрит', '1p': 'смотрим', '2p': 'смотрите', '3p': 'смотрят' },
    formsAccent: { '1s': 'смотрю́', '2s': 'смо́тришь', '3s': 'смо́трит', '1p': 'смо́трим', '2p': 'смо́трите', '3p': 'смо́трят' },
    esForms: forms(['miro', 'miras', 'mira', 'miramos', 'miran', 'miran']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['sport'], // смотрю футбол/спорт (фильмов в словаре нет)
    esInf: 'mirar',
    ruAccent: 'смотре́ть',
    impT: 'смотри́',
    esImp: 'mira',
    impVy: 'смотри́те',
    esImpVy: 'mire',
  }), 'смотре́ть'),
  acc(v('v-idti', 'идти', 'ir (a pie)', 8, {
    forms: { '1s': 'иду', '2s': 'идёшь', '3s': 'идёт', '1p': 'идём', '2p': 'идёте', '3p': 'идут' },
    formsAccent: { '1s': 'иду́', '2s': 'идёшь', '3s': 'идёт', '1p': 'идём', '2p': 'идёте', '3p': 'иду́т' },
    esForms: forms(['voy', 'vas', 'va', 'vamos', 'van', 'van']),
    aspect: 'imp',
    pastM: 'шёл',
    pastF: 'шла',
    pastPl: 'шли',
    prepCases: [{ p: 'в', c: 'acc' }, { p: 'на', c: 'acc' }],
    esInf: 'ir',
    ruAccent: 'идти́',
    impT: 'иди́',
    impNegT: 'ходи́',
    esImp: 'ven',
    impVy: 'иди́те',
    impNegVy: 'ходи́те',
    esImpVy: 'venga',
  }), 'идти́'),
  acc(v('v-ekhat', 'ехать', 'ir (en vehículo)', 8, {
    forms: { '1s': 'еду', '2s': 'едешь', '3s': 'едет', '1p': 'едем', '2p': 'едете', '3p': 'едут' },
    formsAccent: { '1s': 'е́ду', '2s': 'е́дешь', '3s': 'е́дет', '1p': 'е́дем', '2p': 'е́дете', '3p': 'е́дут' },
    esForms: forms(['voy', 'vas', 'va', 'vamos', 'van', 'van']),
    aspect: 'imp',
    pastM: 'ехал',
    prepCases: [{ p: 'в', c: 'acc' }, { p: 'на', c: 'acc' }],
    esInf: 'ir',
    ruAccent: 'е́хать',
  }), 'е́хать'),
  acc(v('v-est', 'есть', 'comer', 8, {
    forms: { '1s': 'ем', '2s': 'ешь', '3s': 'ест', '1p': 'едим', '2p': 'едите', '3p': 'едят' },
    formsAccent: { '1s': 'е́м', '2s': 'е́шь', '3s': 'е́ст', '1p': 'еди́м', '2p': 'еди́те', '3p': 'едя́т' },
    esForms: forms(['como', 'comes', 'come', 'comemos', 'comen', 'comen']),
    aspect: 'imp',
    pastM: 'ел',
    transitive: true,
    objClasses: ['food'], // ем еду (не напитки: «ем воду» — нет)
    esInf: 'comer',
    ruAccent: 'есть',
    // запреты урока 82 (зеркало impNeg vamos): Не ешь так быстро!
    impT: 'е́шь',
    esImp: 'come',
    impVy: 'е́шьте',
    esImpVy: 'coma',
  }), 'есть'),
  acc(v('v-pit', 'пить', 'beber', 8, {
    forms: { '1s': 'пью', '2s': 'пьёшь', '3s': 'пьёт', '1p': 'пьём', '2p': 'пьёте', '3p': 'пьют' },
    formsAccent: { '1s': 'пью́', '2s': 'пьёшь', '3s': 'пьёт', '1p': 'пьём', '2p': 'пьёте', '3p': 'пью́т' },
    esForms: forms(['bebo', 'bebes', 'bebe', 'bebemos', 'beben', 'beben']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['drink'],
    esInf: 'beber',
    ruAccent: 'пить',
  }), 'пить'),
]

// --- ключевые глаголы: хотеть, мочь, любить, давать, платить, покупать ---
export const VERBS_KEY: Word[] = [
  acc(v('v-khotet', 'хотеть', 'querer', 11, {
    forms: { '1s': 'хочу', '2s': 'хочешь', '3s': 'хочет', '1p': 'хотим', '2p': 'хотите', '3p': 'хотят' },
    formsAccent: { '1s': 'хочу́', '2s': 'хо́чешь', '3s': 'хо́чет', '1p': 'хо́тим', '2p': 'хо́тите', '3p': 'хотя́т' },
    esForms: forms(['quiero', 'quieres', 'quiere', 'queremos', 'quieren', 'quieren']),
    aspect: 'imp',
    pastM: 'хотел',
    modal: true,
    transitive: true,
    objClasses: ['food', 'drink', 'thing'],
    esInf: 'querer',
    ruAccent: 'хоте́ть',
  }), 'хоте́ть'),
  acc(v('v-moch', 'мочь', 'poder', 11, {
    forms: { '1s': 'могу', '2s': 'можешь', '3s': 'может', '1p': 'можем', '2p': 'можете', '3p': 'могут' },
    formsAccent: { '1s': 'могу́', '2s': 'мо́жешь', '3s': 'мо́жет', '1p': 'мо́жем', '2p': 'мо́жете', '3p': 'мо́гут' },
    esForms: forms(['puedo', 'puedes', 'puede', 'podemos', 'pueden', 'pueden']),
    aspect: 'imp',
    pastM: 'мог',
    pastF: 'могла',
    pastPl: 'могли',
    modal: true,
    esInf: 'poder',
    ruAccent: 'мочь',
  }), 'мочь'),
  acc(v('v-liubit', 'любить', 'amar', 13, {
    forms: { '1s': 'люблю', '2s': 'любишь', '3s': 'любит', '1p': 'любим', '2p': 'любите', '3p': 'любят' },
    formsAccent: { '1s': 'люблю́', '2s': 'лю́бишь', '3s': 'лю́бит', '1p': 'лю́бим', '2p': 'лю́бите', '3p': 'лю́бят' },
    esForms: forms(['amo', 'amas', 'ama', 'amamos', 'aman', 'aman']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['family', 'person', 'thing', 'music', 'food', 'abstract', 'animal'],
    esInf: 'amar / querer',
    ruAccent: 'люби́ть',
  }), 'люби́ть'),
  acc(v('v-nravitsya', 'нравиться', 'gustar', 13, {
    forms: { '1s': 'нравлюсь', '2s': 'нравишься', '3s': 'нравится', '1p': 'нравимся', '2p': 'нравитесь', '3p': 'нравятся' },
    formsAccent: { '1s': 'нра́влюсь', '2s': 'нра́вишься', '3s': 'нра́вится', '1p': 'нра́вимся', '2p': 'нра́витесь', '3p': 'нра́вятся' },
    esForms: forms(['gusto', 'gustas', 'gusta', 'gustamos', 'gustan', 'gustan']),
    aspect: 'imp',
    special: 'like',
    esInf: 'gustar',
    ruAccent: 'нра́виться',
  }, { esHint: 'en ruso: «мне нравится + nominativo» — la cosa es el sujeto' }), 'нра́виться'),
  acc(v('v-davat', 'давать', 'dar', 11, {
    forms: { '1s': 'даю', '2s': 'даёшь', '3s': 'даёт', '1p': 'даём', '2p': 'даёте', '3p': 'дают' },
    formsAccent: { '1s': 'даю́', '2s': 'даёшь', '3s': 'даёт', '1p': 'даём', '2p': 'даёте', '3p': 'даю́т' },
    esForms: forms(['doy', 'das', 'da', 'damos', 'dan', 'dan']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['thing', 'food', 'drink', 'money'],
    esInf: 'dar',
    ruAccent: 'дава́ть',
  }), 'дава́ть'),
  // плачу́ и платя́т — ударение на окончание; пла́тишь/пла́тит/
  // пла́тим/пла́тите — ударение на ко́рень (ударение по Зализняку)
  acc(v('v-platit', 'платить', 'pagar', 14, {
    forms: { '1s': 'плачу', '2s': 'платишь', '3s': 'платит', '1p': 'платим', '2p': 'платите', '3p': 'платят' },
    formsAccent: { '1s': 'плачу́', '2s': 'пла́тишь', '3s': 'пла́тит', '1p': 'пла́тим', '2p': 'пла́тите', '3p': 'платя́т' },
    esForms: forms(['pago', 'pagas', 'paga', 'pagamos', 'pagan', 'pagan']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['money'],
    esInf: 'pagar',
    ruAccent: 'плати́ть',
  }), 'плати́ть'),
  acc(v('v-pokupat', 'покупать', 'comprar', 14, {
    forms: { '1s': 'покупаю', '2s': 'покупаешь', '3s': 'покупает', '1p': 'покупаем', '2p': 'покупаете', '3p': 'покупают' },
    formsAccent: { '1s': 'покупа́ю', '2s': 'покупа́ешь', '3s': 'покупа́ет', '1p': 'покупа́ем', '2p': 'покупа́ете', '3p': 'покупа́ют' },
    esForms: forms(['compro', 'compras', 'compra', 'compramos', 'compran', 'compran']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['thing', 'food', 'drink'],
    esInf: 'comprar',
    ruAccent: 'покупа́ть',
  }), 'покупа́ть'),
  // заказывать — «Я заказываю меню» (волна 7б, паритет vamos pedir);
  // e → i: pido/piden
  acc(v('v-zakazyvat', 'заказывать', 'pedir', 14, {
    forms: { '1s': 'заказываю', '2s': 'заказываешь', '3s': 'заказывает', '1p': 'заказываем', '2p': 'заказываете', '3p': 'заказывают' },
    formsAccent: { '1s': 'зака́зываю', '2s': 'зака́зываешь', '3s': 'зака́зывает', '1p': 'зака́зываем', '2p': 'зака́зываете', '3p': 'зака́зывают' },
    esForms: forms(['pido', 'pides', 'pide', 'pedimos', 'piden', 'piden']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['food', 'drink', 'thing'],
    esInf: 'pedir',
    ruAccent: 'зака́зывать',
  }), 'зака́зывать'),
]

// --- A2: прошедшее время (уроки 15–21) ---
// Прошедшее строит морфология (гулял/отдыхал/готовил…), формы
// прошлого в шаблонах — ruVerbPast; irregular (шёл, ел, мог) — pastM.
export const VERBS_A2: Word[] = [
  acc(v('v-gulyat', 'гулять', 'pasear', 15, {
    forms: { '1s': 'гуляю', '2s': 'гуляешь', '3s': 'гуляет', '1p': 'гуляем', '2p': 'гуляете', '3p': 'гуляют' },
    formsAccent: { '1s': 'гуля́ю', '2s': 'гуля́ешь', '3s': 'гуля́ет', '1p': 'гуля́ем', '2p': 'гуля́ете', '3p': 'гуля́ют' },
    esForms: forms(['paseo', 'paseas', 'pasea', 'paseamos', 'pasean', 'pasean']),
    aspect: 'imp',
    esInf: 'pasear',
    ruAccent: 'гуля́ть',
  }), 'гуля́ть'),
  acc(v('v-otdykhat', 'отдыхать', 'descansar', 15, {
    forms: { '1s': 'отдыхаю', '2s': 'отдыхаешь', '3s': 'отдыхает', '1p': 'отдыхаем', '2p': 'отдыхаете', '3p': 'отдыхают' },
    formsAccent: { '1s': 'отдыха́ю', '2s': 'отдыха́ешь', '3s': 'отдыха́ет', '1p': 'отдыха́ем', '2p': 'отдыха́ете', '3p': 'отдыха́ют' },
    esForms: forms(['descanso', 'descansas', 'descansa', 'descansamos', 'descansan', 'descansan']),
    aspect: 'imp',
    esInf: 'descansar',
    ruAccent: 'отдыха́ть',
  }), 'отдыха́ть'),
  acc(v('v-gotovit', 'готовить', 'cocinar', 16, {
    forms: { '1s': 'готовлю', '2s': 'готовишь', '3s': 'готовит', '1p': 'готовим', '2p': 'готовите', '3p': 'готовят' },
    formsAccent: { '1s': 'гото́влю', '2s': 'гото́вишь', '3s': 'гото́вит', '1p': 'гото́вим', '2p': 'гото́вите', '3p': 'гото́вят' },
    esForms: forms(['cocino', 'cocinas', 'cocina', 'cocinamos', 'cocinan', 'cocinan']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['food'],
    esInf: 'cocinar',
    ruAccent: 'гото́вить',
  }), 'гото́вить'),
  acc(v('v-ubirat', 'убирать', 'limpiar', 16, {
    forms: { '1s': 'убираю', '2s': 'убираешь', '3s': 'убирает', '1p': 'убираем', '2p': 'убираете', '3p': 'убирают' },
    formsAccent: { '1s': 'убира́ю', '2s': 'убира́ешь', '3s': 'убира́ет', '1p': 'убира́ем', '2p': 'убира́ете', '3p': 'убира́ют' },
    esForms: forms(['limpio', 'limpias', 'limpia', 'limpiamos', 'limpian', 'limpian']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['thing'],
    esInf: 'limpiar',
    ruAccent: 'убира́ть',
  }), 'убира́ть'),
  acc(v('v-tancevat', 'танцевать', 'bailar', 16, {
    forms: { '1s': 'танцую', '2s': 'танцуешь', '3s': 'танцует', '1p': 'танцуем', '2p': 'танцуете', '3p': 'танцуют' },
    formsAccent: { '1s': 'танцу́ю', '2s': 'танцу́ешь', '3s': 'танцу́ет', '1p': 'танцу́ем', '2p': 'танцу́ете', '3p': 'танцу́ют' },
    esForms: forms(['bailo', 'bailas', 'baila', 'bailamos', 'bailan', 'bailan']),
    aspect: 'imp',
    esInf: 'bailar',
    ruAccent: 'танцева́ть',
  }), 'танцева́ть'),
  acc(v('v-pet', 'петь', 'cantar', 16, {
    forms: { '1s': 'пою', '2s': 'поешь', '3s': 'поёт', '1p': 'поём', '2p': 'поёте', '3p': 'поют' },
    formsAccent: { '1s': 'пою́', '2s': 'поёшь', '3s': 'поёт', '1p': 'поём', '2p': 'поёте', '3p': 'пою́т' },
    esForms: forms(['canto', 'cantas', 'canta', 'cantamos', 'cantan', 'cantan']),
    aspect: 'imp',
    esInf: 'cantar',
    ruAccent: 'петь',
  }), 'петь'),
  acc(v('v-begat', 'бегать', 'correr', 16, {
    forms: { '1s': 'бегаю', '2s': 'бегаешь', '3s': 'бегает', '1p': 'бегаем', '2p': 'бегаете', '3p': 'бегают' },
    formsAccent: { '1s': 'бе́гаю', '2s': 'бе́гаешь', '3s': 'бе́гает', '1p': 'бе́гаем', '2p': 'бе́гаете', '3p': 'бе́гают' },
    esForms: forms(['corro', 'corres', 'corre', 'corremos', 'corren', 'corren']),
    aspect: 'imp',
    esInf: 'correr',
    ruAccent: 'бе́гать',
  }), 'бе́гать'),
  acc(v('v-plavat', 'плавать', 'nadar', 16, {
    forms: { '1s': 'плаваю', '2s': 'плаваешь', '3s': 'плавает', '1p': 'плаваем', '2p': 'плаваете', '3p': 'плавают' },
    formsAccent: { '1s': 'пла́ваю', '2s': 'пла́ваешь', '3s': 'пла́вает', '1p': 'пла́ваем', '2p': 'пла́ваете', '3p': 'пла́вают' },
    esForms: forms(['nado', 'nadas', 'nada', 'nadamos', 'nadan', 'nadan']),
    aspect: 'imp',
    esInf: 'nadar',
    ruAccent: 'пла́вать',
  }), 'пла́вать'),
  acc(v('v-vyigryvat', 'выигрывать', 'ganar', 16, {
    forms: { '1s': 'выигрываю', '2s': 'выигрываешь', '3s': 'выигрывает', '1p': 'выигрываем', '2p': 'выигрываете', '3p': 'выигрывают' },
    formsAccent: { '1s': 'выи́грываю', '2s': 'выи́грываешь', '3s': 'выи́грывает', '1p': 'выи́грываем', '2p': 'выи́грываете', '3p': 'выи́грывают' },
    esForms: forms(['gano', 'ganas', 'gana', 'ganamos', 'ganan', 'ganan']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['sport'],
    esInf: 'ganar',
    ruAccent: 'выи́грывать',
  }), 'выи́грывать'),
  acc(v('v-terjat', 'терять', 'perder', 16, {
    forms: { '1s': 'теряю', '2s': 'теряешь', '3s': 'теряет', '1p': 'теряем', '2p': 'теряете', '3p': 'теряют' },
    formsAccent: { '1s': 'теря́ю', '2s': 'теря́ешь', '3s': 'теря́ет', '1p': 'теря́ем', '2p': 'теря́ете', '3p': 'теря́ют' },
    esForms: forms(['pierdo', 'pierdes', 'pierde', 'perdemos', 'pierden', 'pierden']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['thing'],
    esInf: 'perder',
    ruAccent: 'теря́ть',
  }), 'теря́ть'),
  acc(v('v-igrat', 'играть', 'jugar', 17, {
    forms: { '1s': 'играю', '2s': 'играешь', '3s': 'играет', '1p': 'играем', '2p': 'играете', '3p': 'играют' },
    formsAccent: { '1s': 'игра́ю', '2s': 'игра́ешь', '3s': 'игра́ет', '1p': 'игра́ем', '2p': 'игра́ете', '3p': 'игра́ют' },
    esForms: forms(['juego', 'juegas', 'juega', 'jugamos', 'juegan', 'juegan']),
    aspect: 'imp',
    esInf: 'jugar',
    ruAccent: 'игра́ть',
  }), 'игра́ть'),
  acc(v('v-prinosit', 'приносить', 'traer', 17, {
    forms: { '1s': 'приношу', '2s': 'приносишь', '3s': 'приносит', '1p': 'приносим', '2p': 'приносите', '3p': 'приносят' },
    formsAccent: { '1s': 'приношу́', '2s': 'прино́сишь', '3s': 'прино́сит', '1p': 'прино́сим', '2p': 'прино́сите', '3p': 'прино́сят' },
    esForms: forms(['traigo', 'traes', 'trae', 'traemos', 'traen', 'traen']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['thing', 'food'],
    esInf: 'traer',
    ruAccent: 'приноси́ть',
  }), 'приноси́ть'),
  acc(v('v-slyshat', 'слышать', 'oír', 17, {
    forms: { '1s': 'слышу', '2s': 'слышишь', '3s': 'слышит', '1p': 'слышим', '2p': 'слышите', '3p': 'слышат' },
    formsAccent: { '1s': 'слы́шу', '2s': 'слы́шишь', '3s': 'слы́шит', '1p': 'слы́шим', '2p': 'слы́шите', '3p': 'слы́шат' },
    esForms: forms(['oigo', 'oyes', 'oye', 'oímos', 'oyen', 'oyen']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['music'],
    esInf: 'oír',
    ruAccent: 'слы́шать',
  }), 'слы́шать'),
  acc(v('v-puthestvovat', 'путешествовать', 'viajar', 20, {
    forms: { '1s': 'путешествую', '2s': 'путешествуешь', '3s': 'путешествует', '1p': 'путешествуем', '2p': 'путешествуете', '3p': 'путешествуют' },
    formsAccent: { '1s': 'путеше́ствую', '2s': 'путеше́ствуешь', '3s': 'путеше́ствует', '1p': 'путеше́ствуем', '2p': 'путеше́ствуете', '3p': 'путеше́ствуют' },
    esForms: forms(['viajo', 'viajas', 'viaja', 'viajamos', 'viajan', 'viajan']),
    aspect: 'imp',
    esInf: 'viajar',
    ruAccent: 'путеше́ствовать',
  }), 'путеше́ствовать'),
  acc(v('v-primeryat', 'примерять', 'probar (ropa)', 21, {
    forms: { '1s': 'примеряю', '2s': 'примеряешь', '3s': 'примеряет', '1p': 'примеряем', '2p': 'примеряете', '3p': 'примеряют' },
    formsAccent: { '1s': 'примеря́ю', '2s': 'примеря́ешь', '3s': 'примеря́ет', '1p': 'примеря́ем', '2p': 'примеря́ете', '3p': 'примеря́ют' },
    esForms: forms(['pruebo', 'pruebas', 'prueba', 'probamos', 'prueban', 'prueban']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['thing'],
    esInf: 'probar',
    ruAccent: 'примеря́ть',
  }), 'примеря́ть'),
  acc(v('v-stoit', 'стоить', 'costar', 22, {
    forms: { '1s': 'стою', '2s': 'стоишь', '3s': 'стоит', '1p': 'стоим', '2p': 'стоите', '3p': 'стоят' },
    formsAccent: { '1s': 'сто́ю', '2s': 'сто́ишь', '3s': 'сто́ит', '1p': 'сто́им', '2p': 'сто́ите', '3p': 'сто́ят' },
    esForms: forms(['cuesto', 'cuestas', 'cuesta', 'costamos', 'cuestan', 'cuestan']),
    aspect: 'imp',
    esInf: 'costar',
    ruAccent: 'сто́ить',
  }), 'сто́ить'),

  // ===== Урок 23 (A2): возвратные глаголы — мой день =====
  // Русские -ся/-сь; испанский глосс — reflexivo. Частица меняется
  // по лицу: me levanto / se levanta (таблица ES_REFL в templates.ts)
  acc(v('v-vstavat', 'вставать', 'levantarse', 23, {
    forms: { '1s': 'встаю', '2s': 'встаёшь', '3s': 'встаёт', '1p': 'встаём', '2p': 'встаёте', '3p': 'встают' },
    formsAccent: { '1s': 'встаю́', '2s': 'встаёшь', '3s': 'встаёт', '1p': 'встаём', '2p': 'встаёте', '3p': 'встаю́т' },
    esForms: forms(['me levanto', 'te levantas', 'se levanta', 'nos levantamos', 'se levantan', 'se levantan']),
    aspect: 'imp',
    esInf: 'levantarse',
    ruAccent: 'встава́ть',
  }), 'встава́ть'),

  acc(v('v-prosypatsya', 'просыпаться', 'despertarse', 23, {
    forms: { '1s': 'просыпаюсь', '2s': 'просыпаешься', '3s': 'просыпается', '1p': 'просыпаемся', '2p': 'просыпаетесь', '3p': 'просыпаются' },
    formsAccent: { '1s': 'просыпа́юсь', '2s': 'просыпа́ешься', '3s': 'просыпа́ется', '1p': 'просыпа́емся', '2p': 'просыпа́етесь', '3p': 'просыпа́ются' },
    // e → ie: me despierto
    esForms: forms(['me despierto', 'te despiertas', 'se despierta', 'nos despertamos', 'se despiertan', 'se despiertan']),
    aspect: 'imp',
    esInf: 'despertarse',
    ruAccent: 'просыпа́ться',
  }), 'просыпа́ться'),

  acc(v('v-myt', 'мыться', 'ducharse', 23, {
    forms: { '1s': 'моюсь', '2s': 'моешься', '3s': 'моется', '1p': 'моемся', '2p': 'моетесь', '3p': 'моются' },
    formsAccent: { '1s': 'мо́юсь', '2s': 'мо́ешься', '3s': 'мо́ется', '1p': 'мо́емся', '2p': 'мо́етесь', '3p': 'мо́ются' },
    esForms: forms(['me ducho', 'te duchas', 'se ducha', 'nos duchamos', 'se duchan', 'se duchan']),
    aspect: 'imp',
    esInf: 'ducharse',
    ruAccent: 'мы́ться',
  }), 'мы́ться'),

  acc(v('v-britsya', 'бриться', 'afeitarse', 23, {
    forms: { '1s': 'бреюсь', '2s': 'бреешься', '3s': 'бреется', '1p': 'бреемся', '2p': 'бреетесь', '3p': 'бреются' },
    formsAccent: { '1s': 'бре́юсь', '2s': 'бре́ешься', '3s': 'бре́ется', '1p': 'бре́емся', '2p': 'бре́етесь', '3p': 'бре́ются' },
    esForms: forms(['me afeito', 'te afeitas', 'se afeita', 'nos afeitamos', 'se afeitan', 'se afeitan']),
    aspect: 'imp',
    esInf: 'afeitarse',
    ruAccent: 'бри́ться',
  }), 'бри́ться'),

  acc(v('v-krasitsya', 'краситься', 'maquillarse', 23, {
    forms: { '1s': 'крашусь', '2s': 'красишься', '3s': 'красится', '1p': 'красимся', '2p': 'краситесь', '3p': 'красятся' },
    formsAccent: { '1s': 'кра́шусь', '2s': 'кра́сишься', '3s': 'кра́сится', '1p': 'кра́симся', '2p': 'кра́ситесь', '3p': 'кра́сятся' },
    esForms: forms(['me maquillo', 'te maquillas', 'se maquilla', 'nos maquillamos', 'se maquillan', 'se maquillan']),
    aspect: 'imp',
    esInf: 'maquillarse',
    ruAccent: 'кра́ситься',
  }), 'кра́ситься'),

  acc(v('v-lozhitsya', 'ложиться', 'acostarse', 23, {
    forms: { '1s': 'ложусь', '2s': 'ложишься', '3s': 'ложится', '1p': 'ложимся', '2p': 'ложитесь', '3p': 'ложатся' },
    formsAccent: { '1s': 'ложу́сь', '2s': 'ло́жишься', '3s': 'ло́жится', '1p': 'ло́жимся', '2p': 'ло́житесь', '3p': 'ло́жатся' },
    // o → ue: me acuesto
    esForms: forms(['me acuesto', 'te acuestas', 'se acuesta', 'nos acostamos', 'se acuestan', 'se acuestan']),
    aspect: 'imp',
    esInf: 'acostarse',
    ruAccent: 'ложи́ться',
  }), 'ложи́ться'),
]

// --- Волна 7б (урок 78): мета-фразы — «Я изучаю русский»,
// «Скажи мне правду» (паритет vamos estudiar/decir) ---
export const VERBS_WAVE7B: Word[] = [
  acc(v('v-izuchat', 'изучать', 'estudiar', 78, {
    forms: { '1s': 'изучаю', '2s': 'изучаешь', '3s': 'изучает', '1p': 'изучаем', '2p': 'изучаете', '3p': 'изучают' },
    formsAccent: { '1s': 'изуча́ю', '2s': 'изуча́ешь', '3s': 'изуча́ет', '1p': 'изуча́ем', '2p': 'изуча́ете', '3p': 'изуча́ют' },
    esForms: forms(['estudio', 'estudias', 'estudia', 'estudiamos', 'estudian', 'estudian']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['thing'],
    esInf: 'estudiar',
    ruAccent: 'изуча́ть',
  }), 'изуча́ть'),
  acc(v('v-skazat', 'сказать', 'decir', 78, {
    // формы настоящего у совершенного вида — будущее время:
    // «скажу/скажешь…» (как FUT_RU_PERF у куплю/прочитаем)
    forms: { '1s': 'скажу', '2s': 'скажешь', '3s': 'скажет', '1p': 'скажем', '2p': 'скажете', '3p': 'скажут' },
    formsAccent: { '1s': 'ска́жу', '2s': 'ска́жешь', '3s': 'ска́жет', '1p': 'ска́жем', '2p': 'ска́жете', '3p': 'ска́жут' },
    // e → i: digo/dices; guttural g перед e
    esForms: forms(['digo', 'dices', 'dice', 'decimos', 'dicen', 'dicen']),
    aspect: 'perf',
    transitive: true,
    objClasses: ['thing', 'abstract'],
    esInf: 'decir',
    impT: 'скажи́',
    esImp: 'di',
    impVy: 'скажи́те',
    esImpVy: 'diga',
    ruAccent: 'сказа́ть',
  }), 'сказа́ть'),
]

export const VERBS: Word[] = [...VERBS_CORE, ...VERBS_KEY, ...VERBS_A2, ...VERBS_WAVE7B]
