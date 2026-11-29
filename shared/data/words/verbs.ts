// ============================================================
// shared/data/words/verbs.ts — глаголы.
// forms — настоящее время [я, ты, он/она, мы, вы, они];
// прошедшее время строит морфология (pastM/pastF — исключения).
// ============================================================

import type { Word } from '../../types'
import { v, acc } from './helpers'

// --- основные глаголы (урок 8) ---
export const VERBS_CORE: Word[] = [
  acc(v('v-rabotat', 'работать', 'trabajar', 8, {
    forms: { '1s': 'работаю', '2s': 'работаешь', '3s': 'работает', '1p': 'работаем', '2p': 'работаете', '3p': 'работают' },
    aspect: 'imp',
    placeAdv: true,
    prepCases: [{ p: 'в', c: 'prep' }],
    esInf: 'trabajar',
    ruAccent: 'рабо́тать',
  }), 'рабо́тать'),
  acc(v('v-zhit', 'жить', 'vivir', 8, {
    forms: { '1s': 'живу', '2s': 'живёшь', '3s': 'живёт', '1p': 'живём', '2p': 'живёте', '3p': 'живут' },
    aspect: 'imp',
    placeAdv: true,
    prepCases: [{ p: 'в', c: 'prep' }],
    esInf: 'vivir',
    ruAccent: 'жить',
  }), 'жить'),
  acc(v('v-chitat', 'читать', 'leer', 8, {
    forms: { '1s': 'читаю', '2s': 'читаешь', '3s': 'читает', '1p': 'читаем', '2p': 'читаете', '3p': 'читают' },
    aspect: 'imp',
    transitive: true,
    objClasses: ['thing', 'abstract'],
    esInf: 'leer',
    ruAccent: 'чита́ть',
  }), 'чита́ть'),
  acc(v('v-pisat', 'писать', 'escribir', 8, {
    forms: { '1s': 'пишу', '2s': 'пишешь', '3s': 'пишет', '1p': 'пишем', '2p': 'пишете', '3p': 'пишут' },
    aspect: 'imp',
    transitive: true,
    objClasses: ['thing', 'abstract'],
    esInf: 'escribir',
    ruAccent: 'писа́ть',
  }), 'писа́ть'),
  acc(v('v-govorit', 'говорить', 'hablar', 8, {
    forms: { '1s': 'говорю', '2s': 'говоришь', '3s': 'говорит', '1p': 'говорим', '2p': 'говорите', '3p': 'говорят' },
    aspect: 'imp',
    transitive: true,
    objClasses: ['language', 'abstract'],
    esInf: 'hablar',
    ruAccent: 'говори́ть',
  }), 'говори́ть'),
  acc(v('v-znat', 'знать', 'saber', 8, {
    forms: { '1s': 'знаю', '2s': 'знаешь', '3s': 'знает', '1p': 'знаем', '2p': 'знаете', '3p': 'знают' },
    aspect: 'imp',
    transitive: true,
    objClasses: ['thing', 'abstract', 'person', 'family'],
    esInf: 'saber',
    ruAccent: 'знать',
  }), 'знать'),
  acc(v('v-delat', 'делать', 'hacer', 8, {
    forms: { '1s': 'делаю', '2s': 'делаешь', '3s': 'делает', '1p': 'делаем', '2p': 'делаете', '3p': 'делают' },
    aspect: 'imp',
    transitive: true,
    objClasses: ['thing', 'abstract'],
    esInf: 'hacer',
    ruAccent: 'де́лать',
  }), 'де́лать'),
  acc(v('v-dumat', 'думать', 'pensar', 8, {
    forms: { '1s': 'думаю', '2s': 'думаешь', '3s': 'думает', '1p': 'думаем', '2p': 'думаете', '3p': 'думают' },
    aspect: 'imp',
    transitive: true,
    objClasses: ['abstract'],
    esInf: 'pensar',
    ruAccent: 'ду́мать',
  }), 'ду́мать'),
  acc(v('v-slushat', 'слушать', 'escuchar', 8, {
    forms: { '1s': 'слушаю', '2s': 'слушаешь', '3s': 'слушает', '1p': 'слушаем', '2p': 'слушаете', '3p': 'слушают' },
    aspect: 'imp',
    transitive: true,
    objClasses: ['thing'],
    esInf: 'escuchar',
    ruAccent: 'слу́шать',
  }), 'слу́шать'),
  acc(v('v-smotret', 'смотреть', 'mirar', 8, {
    forms: { '1s': 'смотрю', '2s': 'смотришь', '3s': 'смотрит', '1p': 'смотрим', '2p': 'смотрите', '3p': 'смотрят' },
    aspect: 'imp',
    transitive: true,
    objClasses: ['thing', 'abstract'],
    esInf: 'mirar',
    ruAccent: 'смотре́ть',
  }), 'смотре́ть'),
  acc(v('v-idti', 'идти', 'ir (a pie)', 8, {
    forms: { '1s': 'иду', '2s': 'идёшь', '3s': 'идёт', '1p': 'идём', '2p': 'идёте', '3p': 'идут' },
    aspect: 'imp',
    pastM: 'шёл',
    pastF: 'шла',
    pastPl: 'шли',
    prepCases: [{ p: 'в', c: 'acc' }, { p: 'на', c: 'acc' }],
    esInf: 'ir',
    ruAccent: 'идти́',
  }), 'идти́'),
  acc(v('v-ekhat', 'ехать', 'ir (en vehículo)', 8, {
    forms: { '1s': 'еду', '2s': 'едешь', '3s': 'едет', '1p': 'едем', '2p': 'едете', '3p': 'едут' },
    aspect: 'imp',
    pastM: 'ехал',
    prepCases: [{ p: 'в', c: 'acc' }, { p: 'на', c: 'acc' }],
    esInf: 'ir',
    ruAccent: 'е́хать',
  }), 'е́хать'),
  acc(v('v-est', 'есть', 'comer', 8, {
    forms: { '1s': 'ем', '2s': 'ешь', '3s': 'ест', '1p': 'едим', '2p': 'едите', '3p': 'едят' },
    aspect: 'imp',
    pastM: 'ел',
    transitive: true,
    objClasses: ['food', 'drink'],
    esInf: 'comer',
    ruAccent: 'есть',
  }), 'есть'),
  acc(v('v-pit', 'пить', 'beber', 8, {
    forms: { '1s': 'пью', '2s': 'пьёшь', '3s': 'пьёт', '1p': 'пьём', '2p': 'пьёте', '3p': 'пьют' },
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
    aspect: 'imp',
    pastM: 'хотел',
    modal: true,
    transitive: true,
    objClasses: ['food', 'drink', 'thing', 'abstract'],
    esInf: 'querer',
    ruAccent: 'хоте́ть',
  }), 'хоте́ть'),
  acc(v('v-moch', 'мочь', 'poder', 11, {
    forms: { '1s': 'могу', '2s': 'можешь', '3s': 'может', '1p': 'можем', '2p': 'можете', '3p': 'могут' },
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
    aspect: 'imp',
    transitive: true,
    objClasses: ['family', 'person', 'thing', 'abstract', 'food'],
    esInf: 'amar / querer',
    ruAccent: 'люби́ть',
  }), 'люби́ть'),
  acc(v('v-nravitsya', 'нравиться', 'gustar', 13, {
    forms: { '1s': 'нравлюсь', '2s': 'нравишься', '3s': 'нравится', '1p': 'нравимся', '2p': 'нравитесь', '3p': 'нравятся' },
    aspect: 'imp',
    special: 'like',
    esHint: 'en ruso: «мне нравится + nominativo» — la cosa es el sujeto',
    esInf: 'gustar',
    ruAccent: 'нра́виться',
  }), 'нра́виться'),
  acc(v('v-davat', 'давать', 'dar', 11, {
    forms: { '1s': 'даю', '2s': 'даёшь', '3s': 'даёт', '1p': 'даём', '2p': 'даёте', '3p': 'дают' },
    aspect: 'imp',
    transitive: true,
    objClasses: ['thing', 'food', 'drink', 'money'],
    esInf: 'dar',
    ruAccent: 'дава́ть',
  }), 'дава́ть'),
  acc(v('v-platit', 'платить', 'pagar', 14, {
    forms: { '1s': 'плачу', '2s': 'плачешь', '3s': 'плачет', '1p': 'платим', '2p': 'платите', '3p': 'платят' },
    aspect: 'imp',
    transitive: true,
    objClasses: ['money'],
    esInf: 'pagar',
    ruAccent: 'плати́ть',
  }), 'плати́ть'),
  acc(v('v-pokupat', 'покупать', 'comprar', 14, {
    forms: { '1s': 'покупаю', '2s': 'покупаешь', '3s': 'покупает', '1p': 'покупаем', '2p': 'покупаете', '3p': 'покупают' },
    aspect: 'imp',
    transitive: true,
    objClasses: ['thing', 'food', 'drink'],
    esInf: 'comprar',
    ruAccent: 'покупа́ть',
  }), 'покупа́ть'),
]

export const VERBS: Word[] = [...VERBS_CORE, ...VERBS_KEY]
