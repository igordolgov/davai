// ============================================================
// shared/data/words/b1-verbs.ts — глаголы волны B1 (уроки 85–120).
//
// Глаголы движения (идти/ходить, ехать/ездить, приставки при-/у-/за-),
// видовые пары (делать/сделать, читать/прочитать…), модальные и
// пороговая лексика уровня B1. Формы сверены по словарям
// (udarenieru.ru по Зализняку, Грамота.ру, Викисловарь).
//
// Особенность совершенного вида: поле forms хранит БУДУЩЕЕ
// (совершенное настоящее в русском отсутствует), esForms —
// соответствующий futuro simple. Прошедшее строит морфология,
// нерегулярные (пошёл, ушёл, вошёл) — pastM/pastF/pastPl.
// ============================================================

import type { Word } from '../../types'
import { v, acc, forms } from './helpers'

// --- ГЛАГОЛЫ ДВИЖЕНИЯ (85–88) ---

// 85. пойти — совершенный вид идти: «пойду» = будущее (iré)
export const B1_VERBS: Word[] = [
  acc(v('v-poyti', 'пойти', 'ir (una vez, a pie)', 85, {
    forms: { '1s': 'пойду', '2s': 'пойдёшь', '3s': 'пойдёт', '1p': 'пойдём', '2p': 'пойдёте', '3p': 'пойдут' },
    formsAccent: { '1s': 'пойду́', '2s': 'пойдёшь', '3s': 'пойдёт', '1p': 'пойдём', '2p': 'пойдёте', '3p': 'пойду́т' },
    esForms: forms(['iré', 'irás', 'irá', 'iremos', 'irán', 'irán']),
    aspect: 'perf',
    aspectPair: 'v-idti',
    prepCases: [{ p: 'в', c: 'acc' }, { p: 'на', c: 'acc' }],
    esInf: 'ir',
    ruAccent: 'по́йти',
  }), 'по́йти'),

  // 86. ездить — многонаправленный транспорт («езжу на автобус
  // каждую неделю»); не видовая пара к ехать, а «регулярное»
  // противопоставление (как ходить к идти)
  acc(v('v-ezdit', 'ездить', 'ir (en vehículo, a menudo)', 86, {
    forms: { '1s': 'езжу', '2s': 'ездишь', '3s': 'ездит', '1p': 'ездим', '2p': 'ездите', '3p': 'ездят' },
    formsAccent: { '1s': 'езжу́', '2s': 'е́здишь', '3s': 'е́здит', '1p': 'е́здим', '2p': 'е́здите', '3p': 'е́здят' },
    esForms: forms(['voy', 'vas', 'va', 'vamos', 'van', 'van']),
    aspect: 'imp',
    prepCases: [{ p: 'в', c: 'acc' }, { p: 'на', c: 'acc' }],
    esInf: 'ir',
    ruAccent: 'е́здить',
  }), 'е́здить'),
  // приезжать — несовершенная пара к приехать (79): «приезжаю сюда
  // каждое лето» (vengo cada verano), «приеду завтра» (llegaré mañana)
  acc(v('v-priezzhat', 'приезжать', 'venir (a menudo)', 86, {
    forms: { '1s': 'приезжаю', '2s': 'приезжаешь', '3s': 'приезжает', '1p': 'приезжаем', '2p': 'приезжаете', '3p': 'приезжают' },
    formsAccent: { '1s': 'приезжа́ю', '2s': 'приезжа́ешь', '3s': 'приезжа́ет', '1p': 'приезжа́ем', '2p': 'приезжа́ете', '3p': 'приезжа́ют' },
    esForms: forms(['vengo', 'vienes', 'viene', 'venimos', 'vienen', 'vienen']),
    aspect: 'imp',
    aspectPair: 'v-priehat',
    prepCases: [{ p: 'в', c: 'acc' }, { p: 'на', c: 'acc' }],
    esInf: 'venir',
    ruAccent: 'приезжа́ть',
  }), 'приезжа́ть'),

  // 87. приставка у-: «уходить» — направление ОТ (ir(se) de)
  acc(v('v-uyti', 'уйти', 'irse', 87, {
    forms: { '1s': 'уйду', '2s': 'уйдёшь', '3s': 'уйдёт', '1p': 'уйдём', '2p': 'уйдёте', '3p': 'уйдут' },
    formsAccent: { '1s': 'уйду́', '2s': 'уйдёшь', '3s': 'уйдёт', '1p': 'уйдём', '2p': 'уйдёте', '3p': 'уйду́т' },
    esForms: forms(['iré', 'irás', 'irá', 'iremos', 'irán', 'irán']),
    aspect: 'perf',
    aspectPair: 'v-uhodit',
    // шёл-тип: ушёл/ушла/ушли (о выпадает, не «уйшла»)
    pastM: 'ушёл',
    pastF: 'ушла',
    pastPl: 'ушли',
    esInf: 'irse',
    ruAccent: 'уйти́',
  }), 'уйти́'),
  acc(v('v-uhodit', 'уходить', 'irse (a menudo)', 87, {
    forms: { '1s': 'ухожу', '2s': 'уходишь', '3s': 'уходит', '1p': 'уходим', '2p': 'уходите', '3p': 'уходят' },
    formsAccent: { '1s': 'ухожу́', '2s': 'у́ходишь', '3s': 'у́ходит', '1p': 'у́ходим', '2p': 'у́ходите', '3p': 'уходя́т' },
    esForms: forms(['voy', 'vas', 'va', 'vamos', 'van', 'van']),
    aspect: 'imp',
    aspectPair: 'v-uyti',
    esInf: 'irse',
    ruAccent: 'уходи́ть',
  }), 'уходи́ть'),
  acc(v('v-uehat', 'уехать', 'irse (en vehículo)', 87, {
    forms: { '1s': 'уеду', '2s': 'уедешь', '3s': 'уедет', '1p': 'уедем', '2p': 'уедете', '3p': 'уедут' },
    formsAccent: { '1s': 'уе́ду', '2s': 'уе́дешь', '3s': 'уе́дет', '1p': 'уе́дем', '2p': 'уе́дете', '3p': 'уе́дут' },
    esForms: forms(['iré', 'irás', 'irá', 'iremos', 'irán', 'irán']),
    aspect: 'perf',
    esInf: 'irse',
    ruAccent: 'уе́хать',
  }), 'уе́хать'),

  // 88. приставка за-: «заглянуть» по пути (pasar por); войти —
  // совершенная пара к входить (v-entrar, урок 48)
  acc(v('v-zayti', 'зайти', 'pasar (a)', 88, {
    forms: { '1s': 'зайду', '2s': 'зайдёшь', '3s': 'зайдёт', '1p': 'зайдём', '2p': 'зайдёте', '3p': 'зайдут' },
    formsAccent: { '1s': 'зайду́', '2s': 'зайдёшь', '3s': 'зайдёт', '1p': 'зайдём', '2p': 'зайдёте', '3p': 'зайду́т' },
    esForms: forms(['pasaré', 'pasarás', 'pasará', 'pasaremos', 'pasarán', 'pasarán']),
    aspect: 'perf',
    pastM: 'зашёл',
    pastF: 'зашла',
    pastPl: 'зашли',
    esInf: 'pasar',
    ruAccent: 'зайти́',
  }), 'зайти́'),
  acc(v('v-zaehat', 'заехать', 'pasar (en vehículo)', 88, {
    forms: { '1s': 'заеду', '2s': 'заедешь', '3s': 'заедет', '1p': 'заедем', '2p': 'заедете', '3p': 'заедут' },
    formsAccent: { '1s': 'зае́ду', '2s': 'зае́дешь', '3s': 'зае́дет', '1p': 'зае́дем', '2p': 'зае́дете', '3p': 'зае́дут' },
    esForms: forms(['pasaré', 'pasarás', 'pasará', 'pasaremos', 'pasarán', 'pasarán']),
    aspect: 'perf',
    esInf: 'pasar',
    ruAccent: 'зае́хать',
  }), 'зае́хать'),
  acc(v('v-voiti', 'войти', 'entrar', 88, {
    forms: { '1s': 'войду', '2s': 'войдёшь', '3s': 'войдёт', '1p': 'войдём', '2p': 'войдёте', '3p': 'войдут' },
    formsAccent: { '1s': 'войду́', '2s': 'войдёшь', '3s': 'войдёт', '1p': 'войдём', '2p': 'войдёте', '3p': 'войду́т' },
    esForms: forms(['entraré', 'entrarás', 'entrará', 'entraremos', 'entrarán', 'entrarán']),
    aspect: 'perf',
    aspectPair: 'v-entrar',
    // вошёл-тип (как выйти): вошёл/вошла/вошли
    pastM: 'вошёл',
    pastF: 'вошла',
    pastPl: 'вошли',
    esInf: 'entrar',
    ruAccent: 'войти́',
  }), 'войти́'),

  // --- ВИДОВЫЕ ПАРЫ (89–90): совершенные «сделать/прочитать/написать» ---
  // forms = будущее (сделаю = haré), прошедшее — регулярное
  acc(v('v-sdelat', 'сделать', 'hacer (y terminar)', 89, {
    forms: { '1s': 'сделаю', '2s': 'сделаешь', '3s': 'сделает', '1p': 'сделаем', '2p': 'сделаете', '3p': 'сделают' },
    formsAccent: { '1s': 'сде́лаю', '2s': 'сде́лаешь', '3s': 'сде́лает', '1p': 'сде́лаем', '2p': 'сде́лаете', '3p': 'сде́лают' },
    esForms: forms(['haré', 'harás', 'hará', 'haremos', 'harán', 'harán']),
    aspect: 'perf',
    aspectPair: 'v-delat',
    transitive: true,
    objClasses: ['thing', 'abstract'],
    esInf: 'hacer',
    ruAccent: 'сде́лать',
  }), 'сде́лать'),
  acc(v('v-prochitat', 'прочитать', 'leer (y terminar)', 89, {
    forms: { '1s': 'прочитаю', '2s': 'прочитаешь', '3s': 'прочитает', '1p': 'прочитаем', '2p': 'прочитаете', '3p': 'прочитают' },
    formsAccent: { '1s': 'прочита́ю', '2s': 'прочита́ешь', '3s': 'прочита́ет', '1p': 'прочита́ем', '2p': 'прочита́ете', '3p': 'прочита́ют' },
    esForms: forms(['leeré', 'leerás', 'leerá', 'leeremos', 'leerán', 'leerán']),
    aspect: 'perf',
    aspectPair: 'v-chitat',
    transitive: true,
    objClasses: ['thing'],
    esInf: 'leer',
    ruAccent: 'прочита́ть',
  }), 'прочита́ть'),
  acc(v('v-napisat', 'написать', 'escribir (y terminar)', 89, {
    forms: { '1s': 'напишу', '2s': 'напишешь', '3s': 'напишет', '1p': 'напишем', '2p': 'напишете', '3p': 'напишут' },
    formsAccent: { '1s': 'напишу́', '2s': 'на́пишешь', '3s': 'на́пишет', '1p': 'на́пишем', '2p': 'на́пишете', '3p': 'на́пишут' },
    esForms: forms(['escribiré', 'escribirás', 'escribirá', 'escribiremos', 'escribirán', 'escribirán']),
    aspect: 'perf',
    aspectPair: 'v-pisat',
    transitive: true,
    objClasses: ['thing'],
    esInf: 'escribir',
    ruAccent: 'написа́ть',
  }), 'написа́ть'),

  // 90. будущее совершенного: «завтра куплю хлеб» (compraré el pan)
  acc(v('v-kupit', 'купить', 'comprar (y tenerlo)', 90, {
    forms: { '1s': 'куплю', '2s': 'купишь', '3s': 'купит', '1p': 'купим', '2p': 'купите', '3p': 'купят' },
    formsAccent: { '1s': 'куплю́', '2s': 'ку́пишь', '3s': 'ку́пит', '1p': 'ку́пим', '2p': 'ку́пите', '3p': 'ку́пят' },
    esForms: forms(['compraré', 'comprarás', 'comprará', 'compraremos', 'comprarán', 'comprarán']),
    aspect: 'perf',
    aspectPair: 'v-pokupat',
    transitive: true,
    objClasses: ['food', 'drink', 'thing'],
    esInf: 'comprar',
    ruAccent: 'купи́ть',
  }), 'купи́ть'),
  acc(v('v-poluchit', 'получить', 'recibir', 90, {
    forms: { '1s': 'получу', '2s': 'получишь', '3s': 'получит', '1p': 'получим', '2p': 'получите', '3p': 'получат' },
    formsAccent: { '1s': 'получу́', '2s': 'полу́чишь', '3s': 'полу́чит', '1p': 'полу́чим', '2p': 'полу́чите', '3p': 'полу́чат' },
    esForms: forms(['recibiré', 'recibirás', 'recibirá', 'recibiremos', 'recibirán', 'recibirán']),
    aspect: 'perf',
    transitive: true,
    objClasses: ['money', 'abstract', 'thing'],
    esInf: 'recibir',
    ruAccent: 'получи́ть',
  }), 'получи́ть'),

  // 92. стать + творительный: «Он хочет стать врачом» (quiere ser médico)
  acc(v('v-stat', 'стать', 'llegar a ser', 92, {
    forms: { '1s': 'стану', '2s': 'станешь', '3s': 'станет', '1p': 'станем', '2p': 'станете', '3p': 'станут' },
    formsAccent: { '1s': 'ста́ну', '2s': 'ста́нешь', '3s': 'ста́нет', '1p': 'ста́нем', '2p': 'ста́нете', '3p': 'ста́нут' },
    esForms: forms(['seré', 'serás', 'será', 'seremos', 'serán', 'serán']),
    aspect: 'perf',
    // «стать врачом» — имя в творительном; в испанском просто ser
    esInf: 'ser',
    ruAccent: 'ста́ть',
  }), 'ста́ть'),

  // 93. собираться + инф: «Я собираюсь поехать» (pienso ir) —
  // модальный: сочетается с инфинитивом
  acc(v('v-sobiratsya', 'собираться', 'pensar (plan)', 93, {
    forms: { '1s': 'собираюсь', '2s': 'собираешься', '3s': 'собирается', '1p': 'собираемся', '2p': 'собираетесь', '3p': 'собираются' },
    formsAccent: { '1s': 'собира́юсь', '2s': 'собира́ешься', '3s': 'собира́ется', '1p': 'собира́емся', '2p': 'собира́етесь', '3p': 'собира́ются' },
    esForms: forms(['pienso', 'piensas', 'piensa', 'pensamos', 'piensan', 'piensan']),
    aspect: 'imp',
    modal: true,
    esInf: 'pensar',
    ruAccent: 'собира́ться',
  }), 'собира́ться'),
  // позвонить — совершенная пара к звонить (63); «звонить кому» —
  // дательный без предлога («позвоню маме»)
  acc(v('v-pozvonit', 'позвонить', 'llamar (por teléfono)', 93, {
    forms: { '1s': 'позвоню', '2s': 'позвонишь', '3s': 'позвонит', '1p': 'позвоним', '2p': 'позвоните', '3p': 'позвонят' },
    formsAccent: { '1s': 'позвоню́', '2s': 'позво́нишь', '3s': 'позво́нит', '1p': 'позво́ним', '2p': 'позво́ните', '3p': 'позво́нят' },
    esForms: forms(['llamaré', 'llamarás', 'llamará', 'llamaremos', 'llamarán', 'llamarán']),
    aspect: 'perf',
    aspectPair: 'v-zvonit',
    esInf: 'llamar',
    ruAccent: 'позвони́ть',
  }), 'позвони́ть'),

  // 96. остаться: «Если пойдёт дождь, я останусь дома» (me quedaré en casa)
  acc(v('v-ostatsya', 'остаться', 'quedarse', 96, {
    forms: { '1s': 'останусь', '2s': 'останешься', '3s': 'останется', '1p': 'останемся', '2p': 'останетесь', '3p': 'останутся' },
    formsAccent: { '1s': 'оста́нусь', '2s': 'оста́нешься', '3s': 'оста́нется', '1p': 'оста́немся', '2p': 'оста́нетесь', '3p': 'оста́нутся' },
    esForms: forms(['me quedaré', 'te quedarás', 'se quedará', 'nos quedaremos', 'se quedarán', 'se quedarán']),
    aspect: 'perf',
    esInf: 'quedarse',
    ruAccent: 'оста́ться',
  }), 'оста́ться'),

  // --- ТЕМАТИЧЕСКАЯ ВОЛНА (98–113) ---

  // 98. устроиться на работу: «Я устроился в компанию» (conseguir puesto)
  acc(v('v-ustroitsya', 'устроиться', 'conseguir puesto', 98, {
    forms: { '1s': 'устроюсь', '2s': 'устроишься', '3s': 'устроится', '1p': 'устроимся', '2p': 'устроитесь', '3p': 'устроятся' },
    formsAccent: { '1s': 'устрою́сь', '2s': 'устро́ишься', '3s': 'устро́ится', '1p': 'устро́имся', '2p': 'устро́итесь', '3p': 'устроя́тся' },
    esForms: forms(['conseguiré', 'conseguirás', 'conseguirá', 'conseguiremos', 'conseguirán', 'conseguirán']),
    aspect: 'perf',
    prepCases: [{ p: 'на', c: 'acc' }],
    esInf: 'conseguir',
    ruAccent: 'устро́иться',
  }), 'устро́иться'),

  // 99. подписать договор: «Он подписал договор» (firmó el contrato)
  acc(v('v-podpisat', 'подписать', 'firmar', 99, {
    forms: { '1s': 'подпишу', '2s': 'подпишешь', '3s': 'подпишет', '1p': 'подпишем', '2p': 'подпишете', '3p': 'подпишут' },
    formsAccent: { '1s': 'подпишу́', '2s': 'по́дпишешь', '3s': 'по́дпишет', '1p': 'по́дпишем', '2p': 'по́дпишете', '3p': 'по́дпишут' },
    esForms: forms(['firmaré', 'firmarás', 'firmará', 'firmaremos', 'firmarán', 'firmarán']),
    aspect: 'perf',
    transitive: true,
    objClasses: ['abstract', 'thing'],
    esInf: 'firmar',
    ruAccent: 'подписа́ть',
  }), 'подписа́ть'),

  // 102. записаться на приём: «Я записался к врачу» (pedir cita)
  acc(v('v-zapisatsya', 'записаться', 'apuntarse / pedir cita', 102, {
    forms: { '1s': 'запишусь', '2s': 'запишешься', '3s': 'запишется', '1p': 'запишемся', '2p': 'запишетесь', '3p': 'запишутся' },
    formsAccent: { '1s': 'запишу́сь', '2s': 'за́пишешься', '3s': 'за́пишется', '1p': 'за́пишемся', '2p': 'за́пишетесь', '3p': 'за́пишутся' },
    esForms: forms(['me apuntaré', 'te apuntarás', 'se apuntará', 'nos apuntaremos', 'se apuntarán', 'se apuntarán']),
    aspect: 'perf',
    prepCases: [{ p: 'на', c: 'acc' }],
    esInf: 'apuntarse',
    ruAccent: 'записа́ться',
  }), 'записа́ться'),

  // 103. фотографировать: «Я фотографирую море» (fotografío el mar)
  acc(v('v-fotografirovat', 'фотографировать', 'fotografiar / sacar fotos', 103, {
    forms: { '1s': 'фотографирую', '2s': 'фотографируешь', '3s': 'фотографирует', '1p': 'фотографируем', '2p': 'фотографируете', '3p': 'фотографируют' },
    formsAccent: { '1s': 'фотографи́рую', '2s': 'фотографи́руешь', '3s': 'фотографи́рует', '1p': 'фотографи́руем', '2p': 'фотографи́руете', '3p': 'фотографи́руют' },
    esForms: forms(['fotografío', 'fotografías', 'fotografía', 'fotografiamos', 'fotografían', 'fotografían']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['family', 'person', 'animal', 'place'],
    esInf: 'fotografiar',
    ruAccent: 'фотографи́ровать',
  }), 'фотографи́ровать'),

  // 104. заправлять машину: esForms многословные «pongo gasolina» —
  // латиноамериканская норма (repostar — только Испания)
  acc(v('v-zapravlyat', 'заправлять', 'echar gasolina (a)', 104, {
    forms: { '1s': 'заправляю', '2s': 'заправляешь', '3s': 'заправляет', '1p': 'заправляем', '2p': 'заправляете', '3p': 'заправляют' },
    formsAccent: { '1s': 'заправля́ю', '2s': 'заправля́ешь', '3s': 'заправля́ет', '1p': 'заправля́ем', '2p': 'заправля́ете', '3p': 'заправля́ют' },
    esForms: forms(['pongo gasolina', 'pones gasolina', 'pone gasolina', 'ponemos gasolina', 'ponen gasolina', 'ponen gasolina']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['thing'],
    esInf: 'repostar',
    ruAccent: 'заправля́ть',
  }), 'заправля́ть'),

  // 105. скучать по + дат. («te extraño») и гордиться + тв.
  acc(v('v-skuchat', 'скучать', 'echar de menos / extrañar', 105, {
    forms: { '1s': 'скучаю', '2s': 'скучаешь', '3s': 'скучает', '1p': 'скучаем', '2p': 'скучаете', '3p': 'скучают' },
    formsAccent: { '1s': 'скуча́ю', '2s': 'скуча́ешь', '3s': 'скуча́ет', '1p': 'скуча́ем', '2p': 'скуча́ете', '3p': 'скуча́ют' },
    esForms: forms(['extraño', 'extrañas', 'extraña', 'extrañamos', 'extrañan', 'extrañan']),
    aspect: 'imp',
    prepCases: [{ p: 'по', c: 'dat' }],
    esInf: 'extrañar',
    ruAccent: 'скуча́ть',
  }), 'скуча́ть'),
  // гордиться + творительный без предлога («горжусь сыном»);
  // esForms — состояние (estar orgulloso), род в глоссе неизбежно м.
  acc(v('v-gorditsya', 'гордиться', 'sentirse orgulloso (de)', 105, {
    forms: { '1s': 'горжусь', '2s': 'гордишься', '3s': 'гордится', '1p': 'гордимся', '2p': 'гордитесь', '3p': 'гордятся' },
    formsAccent: { '1s': 'горжу́сь', '2s': 'горди́шься', '3s': 'горди́тся', '1p': 'горди́мся', '2p': 'горди́тесь', '3p': 'гордя́тся' },
    esForms: forms(['estoy orgulloso', 'estás orgulloso', 'está orgulloso', 'estamos orgullosos', 'están orgullosos', 'están orgullosos']),
    aspect: 'imp',
    esInf: 'orgullecer',
    ruAccent: 'горди́ться',
  }), 'горди́ться'),

  // 106. отношения: знакомиться/встречаться/ссориться/помириться — все с + тв.
  acc(v('v-znakomitsya', 'знакомиться', 'conocer(se)', 106, {
    forms: { '1s': 'знакомлюсь', '2s': 'знакомишься', '3s': 'знакомится', '1p': 'знакомимся', '2p': 'знакомитесь', '3p': 'знакомятся' },
    formsAccent: { '1s': 'знако́млюсь', '2s': 'знако́мишься', '3s': 'знако́мится', '1p': 'знако́мимся', '2p': 'знако́митесь', '3p': 'знако́мятся' },
    esForms: forms(['conozco', 'conoces', 'conoce', 'conocemos', 'conocen', 'conocen']),
    aspect: 'imp',
    prepCases: [{ p: 'с', c: 'instr' }],
    esInf: 'conocer',
    ruAccent: 'знако́миться',
  }), 'знако́миться'),
  acc(v('v-vstrechatsya', 'встречаться', 'verse / quedar (con)', 106, {
    forms: { '1s': 'встречаюсь', '2s': 'встречаешься', '3s': 'встречается', '1p': 'встречаемся', '2p': 'встречаетесь', '3p': 'встречаются' },
    formsAccent: { '1s': 'встреча́юсь', '2s': 'встреча́ешься', '3s': 'встреча́ется', '1p': 'встреча́емся', '2p': 'встреча́етесь', '3p': 'встреча́ются' },
    esForms: forms(['quedo', 'quedas', 'queda', 'quedamos', 'quedan', 'quedan']),
    aspect: 'imp',
    prepCases: [{ p: 'с', c: 'instr' }],
    esInf: 'quedar',
    ruAccent: 'встреча́ться',
  }), 'встреча́ться'),
  acc(v('v-soritsya', 'ссориться', 'pelearse (con)', 106, {
    forms: { '1s': 'ссорюсь', '2s': 'ссоришься', '3s': 'ссорится', '1p': 'ссоримся', '2p': 'ссоритесь', '3p': 'ссорятся' },
    formsAccent: { '1s': 'ссо́рюсь', '2s': 'ссо́ришься', '3s': 'ссо́рится', '1p': 'ссо́римся', '2p': 'ссо́ритесь', '3p': 'ссо́рятся' },
    esForms: forms(['peleo', 'pelas', 'pelea', 'peleamos', 'pelean', 'pelean']),
    aspect: 'imp',
    prepCases: [{ p: 'с', c: 'instr' }],
    esInf: 'pelear',
    ruAccent: 'ссо́риться',
  }), 'ссо́риться'),
  acc(v('v-pomiritsya', 'помириться', 'reconciliarse (con)', 106, {
    forms: { '1s': 'помирюсь', '2s': 'помиришься', '3s': 'помирится', '1p': 'помиримся', '2p': 'помиритесь', '3p': 'помирятся' },
    formsAccent: { '1s': 'помирю́сь', '2s': 'поми́ришься', '3s': 'поми́рится', '1p': 'поми́римся', '2p': 'поми́ритесь', '3p': 'поми́рятся' },
    esForms: forms(['reconciliaré', 'reconciliarás', 'reconciliará', 'reconciliaremos', 'reconciliarán', 'reconciliarán']),
    aspect: 'perf',
    prepCases: [{ p: 'с', c: 'instr' }],
    esInf: 'reconciliar',
    ruAccent: 'помири́ться',
  }), 'помири́ться'),

  // 109. заполнить анкету: «Заполните анкету, пожалуйста» (rellene el formulario)
  acc(v('v-zapolnit', 'заполнить', 'rellenar', 109, {
    forms: { '1s': 'заполню', '2s': 'заполнишь', '3s': 'заполнит', '1p': 'заполним', '2p': 'заполните', '3p': 'заполнят' },
    formsAccent: { '1s': 'за́полню', '2s': 'запо́лнишь', '3s': 'запо́лнит', '1p': 'запо́лним', '2p': 'запо́лните', '3p': 'запо́лнят' },
    esForms: forms(['rellenaré', 'rellenarás', 'rellenará', 'rellenaremos', 'rellenarán', 'rellenarán']),
    aspect: 'perf',
    transitive: true,
    objClasses: ['thing', 'abstract'],
    esInf: 'rellenar',
    ruAccent: 'запо́лнить',
  }), 'запо́лнить'),

  // 111. решить проблему (resolver el problema)
  acc(v('v-reshit', 'решить', 'resolver / decidir', 111, {
    forms: { '1s': 'решу', '2s': 'решишь', '3s': 'решит', '1p': 'решим', '2p': 'решите', '3p': 'решат' },
    formsAccent: { '1s': 'решу́', '2s': 'реши́шь', '3s': 'реши́т', '1p': 'реши́м', '2p': 'реши́те', '3p': 'реша́т' },
    esForms: forms(['resolveré', 'resolverás', 'resolverá', 'resolveremos', 'resolverán', 'resolverán']),
    aspect: 'perf',
    transitive: true,
    objClasses: ['abstract'],
    esInf: 'resolver',
    ruAccent: 'реши́ть',
  }), 'реши́ть'),

  // 112. договариваться о + предл., с + тв.: «Мы договорились о цене»
  acc(v('v-dogovarivatsya', 'договариваться', 'ponerse de acuerdo', 112, {
    forms: { '1s': 'договариваюсь', '2s': 'договариваешься', '3s': 'договаривается', '1p': 'договариваемся', '2p': 'договариваетесь', '3p': 'договариваются' },
    formsAccent: { '1s': 'догова́риваюсь', '2s': 'догова́риваешься', '3s': 'догова́ривается', '1p': 'догова́риваемся', '2p': 'догова́риваетесь', '3p': 'догова́риваются' },
    esForms: forms(['quedo', 'quedas', 'queda', 'quedamos', 'quedan', 'quedan']),
    aspect: 'imp',
    prepCases: [{ p: 'о', c: 'prep' }, { p: 'с', c: 'instr' }],
    esInf: 'quedar',
    ruAccent: 'догова́риваться',
  }), 'догова́риваться'),
  // позвать — «позвать друга» (llamar a venir, не по телефону)
  acc(v('v-pozvat', 'позвать', 'llamar (a venir)', 112, {
    forms: { '1s': 'позову', '2s': 'позовёшь', '3s': 'позовёт', '1p': 'позовём', '2p': 'позовёте', '3p': 'позовут' },
    formsAccent: { '1s': 'позову́', '2s': 'позовёшь', '3s': 'позовёт', '1p': 'позовём', '2p': 'позовёте', '3p': 'позову́т' },
    esForms: forms(['llamaré', 'llamarás', 'llamará', 'llamaremos', 'llamarán', 'llamarán']),
    aspect: 'perf',
    transitive: true,
    objClasses: ['person', 'family'],
    esInf: 'llamar',
    ruAccent: 'позва́ть',
  }), 'позва́ть'),

  // --- ФИНАЛЬНАЯ ВОЛНА (115–119) ---

  // 115. казаться: «Мне кажется, что он занят» (me parece que está ocupado)
  acc(v('v-kazatsya', 'казаться', 'parecer', 115, {
    forms: { '1s': 'кажусь', '2s': 'кажешься', '3s': 'кажется', '1p': 'кажемся', '2p': 'кажетесь', '3p': 'кажутся' },
    formsAccent: { '1s': 'ка́жусь', '2s': 'ка́жешься', '3s': 'ка́жется', '1p': 'ка́жемся', '2p': 'ка́жетесь', '3p': 'ка́жутся' },
    esForms: forms(['parezco', 'pareces', 'parece', 'parecemos', 'parecen', 'parecen']),
    aspect: 'imp',
    esInf: 'parecer',
    ruAccent: 'каза́ться',
  }), 'каза́ться'),

  // 116. мнение: согласиться (с + тв.), предлагать, отказаться (от + род.)
  acc(v('v-soglasit', 'согласиться', 'aceptar / estar de acuerdo', 116, {
    forms: { '1s': 'соглашусь', '2s': 'согласишься', '3s': 'согласится', '1p': 'согласимся', '2p': 'согласитесь', '3p': 'согласятся' },
    formsAccent: { '1s': 'соглашу́сь', '2s': 'согла́сишься', '3s': 'согла́сится', '1p': 'согла́симся', '2p': 'согла́ситесь', '3p': 'согла́сятся' },
    esForms: forms(['acepto', 'aceptas', 'acepta', 'aceptamos', 'aceptan', 'aceptan']),
    aspect: 'perf',
    prepCases: [{ p: 'с', c: 'instr' }],
    esInf: 'aceptar',
    ruAccent: 'согласи́ться',
  }), 'согласи́ться'),
  acc(v('v-predlagat', 'предлагать', 'proponer / ofrecer', 116, {
    forms: { '1s': 'предлагаю', '2s': 'предлагаешь', '3s': 'предлагает', '1p': 'предлагаем', '2p': 'предлагаете', '3p': 'предлагают' },
    formsAccent: { '1s': 'предлага́ю', '2s': 'предлага́ешь', '3s': 'предлага́ет', '1p': 'предлага́ем', '2p': 'предлага́ете', '3p': 'предлага́ют' },
    esForms: forms(['propongo', 'propones', 'propone', 'proponemos', 'proponen', 'proponen']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['abstract'],
    esInf: 'proponer',
    ruAccent: 'предлага́ть',
  }), 'предлага́ть'),
  acc(v('v-otkazatsya', 'отказаться', 'renunciar / rechazar', 116, {
    forms: { '1s': 'откажусь', '2s': 'откажешься', '3s': 'откажется', '1p': 'откажемся', '2p': 'откажетесь', '3p': 'откажутся' },
    formsAccent: { '1s': 'откажу́сь', '2s': 'о́ткажешься', '3s': 'о́ткажется', '1p': 'о́ткажемся', '2p': 'о́ткажетесь', '3p': 'о́ткажутся' },
    esForms: forms(['renuncio', 'renuncias', 'renuncia', 'renunciamos', 'renuncian', 'renuncian']),
    aspect: 'perf',
    prepCases: [{ p: 'от', c: 'gen' }],
    esInf: 'renunciar',
    ruAccent: 'отказа́ться',
  }), 'отказа́ться'),

  // 117. успеть: «Через час я успею» (llegaré a tiempo)
  acc(v('v-uspet', 'успеть', 'llegar a tiempo', 117, {
    forms: { '1s': 'успею', '2s': 'успеешь', '3s': 'успеет', '1p': 'успеем', '2p': 'успеете', '3p': 'успеют' },
    formsAccent: { '1s': 'успе́ю', '2s': 'успе́ешь', '3s': 'успе́ет', '1p': 'успе́ем', '2p': 'успе́ете', '3p': 'успе́ют' },
    esForms: forms(['llegaré a tiempo', 'llegarás a tiempo', 'llegará a tiempo', 'llegaremos a tiempo', 'llegarán a tiempo', 'llegarán a tiempo']),
    aspect: 'perf',
    esInf: 'alcanzar',
    ruAccent: 'успе́ть',
  }), 'успе́ть'),

  // 118. просьбы и объяснения
  acc(v('v-obyasnit', 'объяснить', 'explicar', 118, {
    forms: { '1s': 'объясню', '2s': 'объяснишь', '3s': 'объяснит', '1p': 'объясним', '2p': 'объясните', '3p': 'объяснят' },
    formsAccent: { '1s': 'объясню́', '2s': 'о́бъяснишь', '3s': 'о́бъяснит', '1p': 'о́бъясним', '2p': 'о́бъясните', '3p': 'о́бъяснят' },
    esForms: forms(['explicaré', 'explicarás', 'explicará', 'explicaremos', 'explicarán', 'explicarán']),
    aspect: 'perf',
    transitive: true,
    objClasses: ['abstract', 'thing'],
    esInf: 'explicar',
    ruAccent: 'объясни́ть',
  }), 'объясни́ть'),
  acc(v('v-izvinitsya', 'извиниться', 'disculparse', 118, {
    forms: { '1s': 'извинюсь', '2s': 'извинишься', '3s': 'извинится', '1p': 'извинимся', '2p': 'извинитесь', '3p': 'извинятся' },
    formsAccent: { '1s': 'извиню́сь', '2s': 'изви́нишься', '3s': 'изви́нится', '1p': 'изви́нимся', '2p': 'изви́нитесь', '3p': 'изви́нятся' },
    esForms: forms(['me disculparé', 'te disculparás', 'se disculpará', 'nos disculparemos', 'se disculparán', 'se disculparán']),
    aspect: 'perf',
    esInf: 'disculpar',
    ruAccent: 'изви́ниться',
  }), 'изви́ниться'),
  acc(v('v-povtorit', 'повторить', 'repetir', 118, {
    forms: { '1s': 'повторю', '2s': 'повторишь', '3s': 'повторит', '1p': 'повторим', '2p': 'повторите', '3p': 'повторят' },
    formsAccent: { '1s': 'повторю́', '2s': 'повто́ришь', '3s': 'повто́рит', '1p': 'повто́рим', '2p': 'повто́рите', '3p': 'повто́рят' },
    esForms: forms(['repetiré', 'repetirás', 'repetirá', 'repetiremos', 'repetirán', 'repetirán']),
    aspect: 'perf',
    transitive: true,
    objClasses: ['abstract', 'thing'],
    esInf: 'repetir',
    ruAccent: 'повтори́ть',
  }), 'повтори́ть'),

  // 119. выполнить задание (cumplir la tarea), заботиться о + предл.
  acc(v('v-vypolnit', 'выполнить', 'cumplir', 119, {
    forms: { '1s': 'выполню', '2s': 'выполнишь', '3s': 'выполнит', '1p': 'выполним', '2p': 'выполните', '3p': 'выполнят' },
    formsAccent: { '1s': 'вы́полню', '2s': 'вы́полнишь', '3s': 'вы́полнит', '1p': 'вы́полним', '2p': 'вы́полните', '3p': 'вы́полнят' },
    esForms: forms(['cumpliré', 'cumplirás', 'cumplirá', 'cumpliremos', 'cumplirán', 'cumplirán']),
    aspect: 'perf',
    transitive: true,
    objClasses: ['abstract'],
    esInf: 'cumplir',
    ruAccent: 'вы́полнить',
  }), 'вы́полнить'),
  acc(v('v-zabotitsya', 'заботиться', 'cuidar (de)', 119, {
    forms: { '1s': 'забочусь', '2s': 'заботишься', '3s': 'заботится', '1p': 'заботимся', '2p': 'заботитесь', '3p': 'заботятся' },
    formsAccent: { '1s': 'забо́чусь', '2s': 'забо́тишься', '3s': 'забо́тится', '1p': 'забо́тимся', '2p': 'забо́титесь', '3p': 'забо́тятся' },
    esForms: forms(['cuido', 'cuidas', 'cuida', 'cuidamos', 'cuidan', 'cuidan']),
    aspect: 'imp',
    prepCases: [{ p: 'о', c: 'prep' }],
    esInf: 'cuidar',
    ruAccent: 'забо́титься',
  }), 'забо́титься'),
]
