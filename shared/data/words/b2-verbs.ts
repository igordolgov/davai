// ============================================================
// shared/data/words/b2-verbs.ts — глаголы волны B2 (уроки 121–160).
//
// Глаголы с предлогами (зависеть от, полагаться на, настаивать на…),
// глаголы изменения и оценки (улучшать, оценивать…), тематика верхнего
// порога (бизнес, происшествия, закон, технологии). Формы сверены по
// словарям (udarenieru.ru по Зализняку, Грамота.ру, Викисловарь).
//
// Особенность совершенного вида: поле forms хранит БУДУЩЕЕ
// (совершенного настоящего в русском нет), esForms — futuro simple.
// Нерегулярные прошедшие: привык (г выпадает), вложил, вызвал,
// сдал, победил, достиг (л выпадает), запретил (и→щ в будущем).
// ============================================================

import type { Word } from '../../types'
import { v, acc, forms } from './helpers'

export const B2_VERBS: Word[] = [
  // --- ГЛАГОЛЫ С ПРЕДЛОГАМИ (127–129) ---

  // 127. зависеть — «Это зависит от погоды»; + от + родительный
  acc(v('v-zaviset', 'зависеть', 'depender (de)', 127, {
    forms: { '1s': 'завишу', '2s': 'зависишь', '3s': 'зависит', '1p': 'зависим', '2p': 'зависите', '3p': 'зависят' },
    formsAccent: { '1s': 'зави́шу', '2s': 'зави́сишь', '3s': 'зави́сит', '1p': 'зави́сим', '2p': 'зави́сите', '3p': 'зави́сят' },
    esForms: forms(['dependo', 'dependes', 'depende', 'dependemos', 'dependen', 'dependen']),
    aspect: 'imp',
    esInf: 'depender',
    ruAccent: 'зави́сеть',
  }), 'зави́сеть'),
  // 127. полагаться — «На меня можно положиться»; + на + винительный
  acc(v('v-polagatsya', 'полагаться', 'confiar (en)', 127, {
    forms: { '1s': 'полагаюсь', '2s': 'полагаешься', '3s': 'полагается', '1p': 'полагаемся', '2p': 'полагаетесь', '3p': 'полагаются' },
    formsAccent: { '1s': 'полага́юсь', '2s': 'полага́ешься', '3s': 'полага́ется', '1p': 'полага́емся', '2p': 'полага́етесь', '3p': 'полага́ются' },
    esForms: forms(['confío', 'confías', 'confía', 'confiamos', 'confían', 'confían']),
    aspect: 'imp',
    esInf: 'confiar',
    ruAccent: 'полага́ться',
  }), 'полага́ться'),
  // 127. сомневаться — «Я сомневаюсь в этом»; + в + предложный
  acc(v('v-somnevatsya', 'сомневаться', 'dudar (de)', 127, {
    forms: { '1s': 'сомневаюсь', '2s': 'сомневаешься', '3s': 'сомневается', '1p': 'сомневаемся', '2p': 'сомневаетесь', '3p': 'сомневаются' },
    formsAccent: { '1s': 'сомнева́юсь', '2s': 'сомнева́ешься', '3s': 'сомнева́ется', '1p': 'сомнева́емся', '2p': 'сомнева́етесь', '3p': 'сомнева́ются' },
    esForms: forms(['dudo', 'dudas', 'duda', 'dudamos', 'dudan', 'dudan']),
    aspect: 'imp',
    esInf: 'dudar',
    ruAccent: 'сомнева́ться',
  }), 'сомнева́ться'),

  // 128. добиваться — «добиваться успеха» (+ родительный без предлога)
  acc(v('v-dobivatsya', 'добиваться', 'luchar por / conseguir', 128, {
    forms: { '1s': 'добиваюсь', '2s': 'добиваешься', '3s': 'добивается', '1p': 'добиваемся', '2p': 'добиваетесь', '3p': 'добиваются' },
    formsAccent: { '1s': 'добива́юсь', '2s': 'добива́ешься', '3s': 'добива́ется', '1p': 'добива́емся', '2p': 'добива́етесь', '3p': 'добива́ются' },
    esForms: forms(['lucho', 'luchas', 'lucha', 'luchamos', 'luchan', 'luchan']),
    aspect: 'imp',
    esInf: 'luchar por',
    ruAccent: 'добива́ться',
  }), 'добива́ться'),
  // 128. настаивать — «Я настаиваю на своём»; + на + предложный
  acc(v('v-nastivat', 'настаивать', 'insistir (en)', 128, {
    forms: { '1s': 'настаиваю', '2s': 'настаиваешь', '3s': 'настаивает', '1p': 'настаиваем', '2p': 'настаиваете', '3p': 'настаивают' },
    formsAccent: { '1s': 'наста́иваю', '2s': 'наста́иваешь', '3s': 'наста́ивает', '1p': 'наста́иваем', '2p': 'наста́иваете', '3p': 'наста́ивают' },
    esForms: forms(['insisto', 'insistes', 'insiste', 'insistimos', 'insisten', 'insisten']),
    aspect: 'imp',
    esInf: 'insistir',
    ruAccent: 'наста́ивать',
  }), 'наста́ивать'),
  // 128. отказываться — «Он отказался от предложения»; + от + родительный
  acc(v('v-otkazyvatsya', 'отказываться', 'negarse / renunciar', 128, {
    forms: { '1s': 'отказываюсь', '2s': 'отказываешься', '3s': 'отказывается', '1p': 'отказываемся', '2p': 'отказываетесь', '3p': 'отказываются' },
    formsAccent: { '1s': 'отка́зываюсь', '2s': 'отка́зываешься', '3s': 'отка́зывается', '1p': 'отка́зываемся', '2p': 'отка́зываетесь', '3p': 'отка́зываются' },
    esForms: forms(['me niego', 'te niegas', 'se niega', 'nos negamos', 'se niegan', 'se niegan']),
    aspect: 'imp',
    // пара к несовершенному от v-otkazatsya (B1, урок 116)
    aspectPair: 'v-otkazatsya',
    esInf: 'negarse',
    ruAccent: 'отка́зываться',
  }), 'отка́зываться'),

  // 129. привыкать — «Я привыкаю к погоде»; + к + дательный
  acc(v('v-privykat', 'привыкать', 'acostumbrarse (a)', 129, {
    forms: { '1s': 'привыкаю', '2s': 'привыкаешь', '3s': 'привыкает', '1p': 'привыкаем', '2p': 'привыкаете', '3p': 'привыкают' },
    formsAccent: { '1s': 'привыка́ю', '2s': 'привыка́ешь', '3s': 'привыка́ет', '1p': 'привыка́ем', '2p': 'привыка́ете', '3p': 'привыка́ют' },
    esForms: forms(['me acostumbro', 'te acostumbras', 'se acostumbra', 'nos acostumbramos', 'se acostumbran', 'se acostumbran']),
    aspect: 'imp',
    aspectPair: 'v-privyknut',
    esInf: 'acostumbrarse',
    ruAccent: 'привыка́ть',
  }), 'привыка́ть'),
  // 129. привыкнуть — совершенный: привык/привыкла (г выпадает, «привыкла» без г)
  acc(v('v-privyknut', 'привыкнуть', 'acostumbrarse (ya)', 129, {
    forms: { '1s': 'привыкну', '2s': 'привыкнешь', '3s': 'привыкнет', '1p': 'привыкнем', '2p': 'привыкнете', '3p': 'привыкнут' },
    formsAccent: { '1s': 'привы́кну', '2s': 'привы́кнешь', '3s': 'привы́кнет', '1p': 'привы́кнем', '2p': 'привы́кнете', '3p': 'привы́кнут' },
    esForms: forms(['me acostumbraré', 'te acostumbrarás', 'se acostumbrará', 'nos acostumbraremos', 'se acostumbrarán', 'se acostumbrarán']),
    aspect: 'perf',
    aspectPair: 'v-privykat',
    pastM: 'привык',
    pastF: 'привыкла',
    pastPl: 'привыкли',
    esInf: 'acostumbrarse',
    ruAccent: 'привы́кнуть',
  }), 'привы́кнуть'),
  // 129. обращаться — «Он хорошо обращается с клиентами»; + с + творительный
  acc(v('v-obraschatsya', 'обращаться', 'tratar (a alguien)', 129, {
    forms: { '1s': 'обращаюсь', '2s': 'обращаешься', '3s': 'обращается', '1p': 'обращаемся', '2p': 'обращаетесь', '3p': 'обращаются' },
    formsAccent: { '1s': 'обраща́юсь', '2s': 'обраща́ешься', '3s': 'обраща́ется', '1p': 'обраща́емся', '2p': 'обраща́етесь', '3p': 'обраща́ются' },
    esForms: forms(['trato', 'tratas', 'trata', 'tratamos', 'tratan', 'tratan']),
    aspect: 'imp',
    esInf: 'tratar',
    ruAccent: 'обраща́ться',
  }), 'обраща́ться'),

  // 130. закончить — совершенный для срока «К пятнице я закончу»
  acc(v('v-zakonchit', 'закончить', 'terminar (y listo)', 130, {
    forms: { '1s': 'закончу', '2s': 'закончишь', '3s': 'закончит', '1p': 'закончим', '2p': 'закончите', '3p': 'закончат' },
    formsAccent: { '1s': 'зако́нчу', '2s': 'зако́нчишь', '3s': 'зако́нчит', '1p': 'зако́нчим', '2p': 'зако́нчите', '3p': 'зако́нчат' },
    esForms: forms(['terminaré', 'terminarás', 'terminará', 'terminaremos', 'terminarán', 'terminarán']),
    aspect: 'perf',
    aspectPair: 'v-zakanchivat',
    transitive: true,
    objClasses: ['thing', 'abstract'],
    esInf: 'terminar',
    ruAccent: 'зако́нчить',
  }), 'зако́нчить'),

  // --- ТЕМАТИЧЕСКИЕ ВЕРБЫ (131–150) ---

  // 131. уволиться — совершенный -ся: уволился/уволилась
  acc(v('v-uvolitsya', 'уволиться', 'renunciar / dejar el trabajo', 131, {
    forms: { '1s': 'уволюсь', '2s': 'уволишься', '3s': 'уволится', '1p': 'уволимся', '2p': 'уволитесь', '3p': 'уволятся' },
    formsAccent: { '1s': 'уволю́сь', '2s': 'уво́лишься', '3s': 'уво́лится', '1p': 'уво́лимся', '2p': 'уво́литесь', '3p': 'уво́лятся' },
    esForms: forms(['renunciaré', 'renunciarás', 'renunciará', 'renunciaremos', 'renunciarán', 'renunciarán']),
    aspect: 'perf',
    esInf: 'renunciar',
    ruAccent: 'уволи́ться',
  }), 'уволи́ться'),
  // 131. увольнять — «Его уволили» (часто в пассивном смысле)
  acc(v('v-uvolnyat', 'увольнять', 'despedir', 131, {
    forms: { '1s': 'увольняю', '2s': 'увольняешь', '3s': 'увольняет', '1p': 'увольняем', '2p': 'увольняете', '3p': 'увольняют' },
    formsAccent: { '1s': 'увольня́ю', '2s': 'увольня́ешь', '3s': 'увольня́ет', '1p': 'увольня́ем', '2p': 'увольня́ете', '3p': 'увольня́ют' },
    esForms: forms(['despido', 'despides', 'despide', 'despedimos', 'despiden', 'despiden']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['person', 'family'],
    esInf: 'despedir',
    ruAccent: 'увольня́ть',
  }), 'увольня́ть'),

  // 132. вложить — совершенный: вложу/вложишь; вложил (произношение «влжил»)
  acc(v('v-vlozhit', 'вложить', 'invertir (dinero)', 132, {
    forms: { '1s': 'вложу', '2s': 'вложишь', '3s': 'вложит', '1p': 'вложим', '2p': 'вложите', '3p': 'вложат' },
    formsAccent: { '1s': 'вложу́', '2s': 'вло́жишь', '3s': 'вло́жит', '1p': 'вло́жим', '2p': 'вло́жите', '3p': 'вло́жат' },
    esForms: forms(['invertiré', 'invertirás', 'invertirá', 'invertiremos', 'invertirán', 'invertirán']),
    aspect: 'perf',
    aspectPair: 'v-vlazhivat',
    transitive: true,
    objClasses: ['money'],
    esInf: 'invertir',
    ruAccent: 'вложи́ть',
  }), 'вложи́ть'),
  acc(v('v-vlazhivat', 'вкладывать', 'invertir (proceso)', 132, {
    forms: { '1s': 'вкладываю', '2s': 'вкладываешь', '3s': 'вкладывает', '1p': 'вкладываем', '2p': 'вкладываете', '3p': 'вкладывают' },
    formsAccent: { '1s': 'вкла́дываю', '2s': 'вкла́дываешь', '3s': 'вкла́дывает', '1p': 'вкла́дываем', '2p': 'вкла́дываете', '3p': 'вкла́дывают' },
    esForms: forms(['invierto', 'inviertes', 'invierte', 'invertimos', 'invierten', 'invierten']),
    aspect: 'imp',
    aspectPair: 'v-vlozhit',
    transitive: true,
    objClasses: ['money'],
    esInf: 'invertir',
    ruAccent: 'вкла́дывать',
  }), 'вкла́дывать'),

  // 134. вызвать — «вызвать полицию / врача»; вызвал/вызвала
  acc(v('v-vyzvat', 'вызвать', 'llamar (hacer venir)', 134, {
    forms: { '1s': 'вызову', '2s': 'вызовешь', '3s': 'вызовет', '1p': 'вызовем', '2p': 'вызовете', '3p': 'вызовут' },
    formsAccent: { '1s': 'вы́зову', '2s': 'вы́зовешь', '3s': 'вы́зовет', '1p': 'вы́зовем', '2p': 'вы́зовете', '3p': 'вы́зовут' },
    esForms: forms(['llamaré', 'llamarás', 'llamará', 'llamaremos', 'llamarán', 'llamarán']),
    aspect: 'perf',
    aspectPair: 'v-vyzyvat',
    transitive: true,
    objClasses: ['person', 'abstract'],
    esInf: 'llamar',
    ruAccent: 'вы́звать',
  }), 'вы́звать'),
  acc(v('v-vyzyvat', 'вызывать', 'llamar (proceso)', 134, {
    forms: { '1s': 'вызываю', '2s': 'вызываешь', '3s': 'вызывает', '1p': 'вызываем', '2p': 'вызываете', '3p': 'вызывают' },
    formsAccent: { '1s': 'вызыва́ю', '2s': 'вызыва́ешь', '3s': 'вызыва́ет', '1p': 'вызыва́ем', '2p': 'вызыва́ете', '3p': 'вызыва́ют' },
    esForms: forms(['llamo', 'llamas', 'llama', 'llamamos', 'llaman', 'llaman']),
    aspect: 'imp',
    aspectPair: 'v-vyzvat',
    transitive: true,
    objClasses: ['person', 'abstract'],
    esInf: 'llamar',
    ruAccent: 'вызыва́ть',
  }), 'вызыва́ть'),

  // 135. голосовать — «голосовать на выборах»
  acc(v('v-golosovat', 'голосовать', 'votar', 135, {
    forms: { '1s': 'голосую', '2s': 'голосуешь', '3s': 'голосует', '1p': 'голосуем', '2p': 'голосуете', '3p': 'голосуют' },
    formsAccent: { '1s': 'голосу́ю', '2s': 'го́лосуешь', '3s': 'го́лосует', '1p': 'го́лосуем', '2p': 'го́лосуете', '3p': 'голосу́ют' },
    esForms: forms(['voto', 'votas', 'vota', 'votamos', 'votan', 'votan']),
    aspect: 'imp',
    esInf: 'votar',
    ruAccent: 'голосова́ть',
  }), 'голосова́ть'),

  // 136. защищать/защитить — чередование щ/ш: защищу́, защи́тишь
  acc(v('v-zaschischat', 'защищать', 'proteger / defender', 136, {
    forms: { '1s': 'защищаю', '2s': 'защищаешь', '3s': 'защищает', '1p': 'защищаем', '2p': 'защищаете', '3p': 'защищают' },
    formsAccent: { '1s': 'защи́щаю', '2s': 'защи́щаешь', '3s': 'защи́щает', '1p': 'защи́щаем', '2p': 'защи́щаете', '3p': 'защи́щают' },
    esForms: forms(['protejo', 'proteges', 'protege', 'protegemos', 'protegen', 'protegen']),
    aspect: 'imp',
    aspectPair: 'v-zaschitit',
    transitive: true,
    objClasses: ['person', 'family', 'abstract', 'animal'],
    esInf: 'proteger',
    ruAccent: 'защищать',
  }), 'защищать'),
  acc(v('v-zaschitit', 'защитить', 'proteger (y listo)', 136, {
    forms: { '1s': 'защищу', '2s': 'защитишь', '3s': 'защитит', '1p': 'защитим', '2p': 'защитите', '3p': 'защитят' },
    formsAccent: { '1s': 'защищу́', '2s': 'защи́тишь', '3s': 'защи́тит', '1p': 'защи́тим', '2p': 'защи́тите', '3p': 'защи́тят' },
    esForms: forms(['protegeré', 'protegerás', 'protegerá', 'protegeremos', 'protegerán', 'protegerán']),
    aspect: 'perf',
    aspectPair: 'v-zaschischat',
    transitive: true,
    objClasses: ['person', 'family', 'abstract', 'animal'],
    esInf: 'proteger',
    ruAccent: 'защити́ть',
  }), 'защити́ть'),

  // 137. поступить — «поступить в университет»; поступил/поступила
  acc(v('v-postupit', 'поступить', 'entrar (a la universidad)', 137, {
    forms: { '1s': 'поступлю', '2s': 'поступишь', '3s': 'поступит', '1p': 'поступим', '2p': 'поступите', '3p': 'поступят' },
    formsAccent: { '1s': 'поступлю́', '2s': 'посту́пишь', '3s': 'посту́пит', '1p': 'посту́пим', '2p': 'посту́пите', '3p': 'посту́пят' },
    esForms: forms(['entraré', 'entrarás', 'entrará', 'entraremos', 'entrarán', 'entrarán']),
    aspect: 'perf',
    aspectPair: 'v-postupat',
    esInf: 'entrar',
    ruAccent: 'поступи́ть',
  }), 'поступи́ть'),
  acc(v('v-postupat', 'поступать', 'entrar (proceso)', 137, {
    forms: { '1s': 'поступаю', '2s': 'поступаешь', '3s': 'поступает', '1p': 'поступаем', '2p': 'поступаете', '3p': 'поступают' },
    formsAccent: { '1s': 'поступа́ю', '2s': 'поступа́ешь', '3s': 'поступа́ет', '1p': 'поступа́ем', '2p': 'поступа́ете', '3p': 'поступа́ют' },
    esForms: forms(['entro', 'entras', 'entra', 'entramos', 'entran', 'entran']),
    aspect: 'imp',
    aspectPair: 'v-postupit',
    esInf: 'entrar',
    ruAccent: 'поступа́ть',
  }), 'поступа́ть'),
  // 137. сдать — «сдать экзамен»: сдам, сдашь, сдаст, сдадим, сдадите, сдадут
  acc(v('v-sdat', 'сдать', 'aprobar (un examen)', 137, {
    forms: { '1s': 'сдам', '2s': 'сдашь', '3s': 'сдаст', '1p': 'сдадим', '2p': 'сдадите', '3p': 'сдадут' },
    formsAccent: { '1s': 'сдам', '2s': 'сдашь', '3s': 'сда́ст', '1p': 'сда́дим', '2p': 'сда́дите', '3p': 'сда́дут' },
    esForms: forms(['aprobaré', 'aprobarás', 'aprobará', 'aprobaremos', 'aprobarán', 'aprobarán']),
    aspect: 'perf',
    transitive: true,
    objClasses: ['abstract', 'thing'],
    esInf: 'aprobar',
    ruAccent: 'сдать',
  }), 'сдать'),

  // 138. технологии: обновить/настроить + пары
  acc(v('v-obnovit', 'обновить', 'actualizar', 138, {
    forms: { '1s': 'обновлю', '2s': 'обновишь', '3s': 'обновит', '1p': 'обновим', '2p': 'обновите', '3p': 'обновят' },
    formsAccent: { '1s': 'обновлю́', '2s': 'обно́вишь', '3s': 'обно́вит', '1p': 'обно́вим', '2p': 'обно́вите', '3p': 'обно́вят' },
    esForms: forms(['actualizaré', 'actualizarás', 'actualizará', 'actualizaremos', 'actualizarán', 'actualizarán']),
    aspect: 'perf',
    aspectPair: 'v-obnovlyat',
    transitive: true,
    objClasses: ['thing', 'abstract'],
    esInf: 'actualizar',
    ruAccent: 'обнови́ть',
  }), 'обнови́ть'),
  acc(v('v-obnovlyat', 'обновлять', 'actualizar (proceso)', 138, {
    forms: { '1s': 'обновляю', '2s': 'обновляешь', '3s': 'обновляет', '1p': 'обновляем', '2p': 'обновляете', '3p': 'обновляют' },
    formsAccent: { '1s': 'обновля́ю', '2s': 'обновля́ешь', '3s': 'обновля́ет', '1p': 'обновля́ем', '2p': 'обновля́ете', '3p': 'обновля́ют' },
    esForms: forms(['actualizo', 'actualizas', 'actualiza', 'actualizamos', 'actualizan', 'actualizan']),
    aspect: 'imp',
    aspectPair: 'v-obnovit',
    transitive: true,
    objClasses: ['thing', 'abstract'],
    esInf: 'actualizar',
    ruAccent: 'обновля́ть',
  }), 'обновля́ть'),
  acc(v('v-nastroit', 'настроить', 'configurar', 138, {
    forms: { '1s': 'настрою', '2s': 'настроишь', '3s': 'настроит', '1p': 'настроим', '2p': 'настроите', '3p': 'настроят' },
    formsAccent: { '1s': 'настро́ю', '2s': 'настро́ишь', '3s': 'настро́ит', '1p': 'настро́им', '2p': 'настро́ите', '3p': 'настро́ят' },
    esForms: forms(['configuraré', 'configurarás', 'configurará', 'configuraremos', 'configurarán', 'configurarán']),
    aspect: 'perf',
    aspectPair: 'v-nastroivat',
    transitive: true,
    objClasses: ['thing'],
    esInf: 'configurar',
    ruAccent: 'настро́ить',
  }), 'настро́ить'),
  acc(v('v-nastroivat', 'настраивать', 'configurar (proceso)', 138, {
    forms: { '1s': 'настраиваю', '2s': 'настраиваешь', '3s': 'настраивает', '1p': 'настраиваем', '2p': 'настраиваете', '3p': 'настраивают' },
    formsAccent: { '1s': 'настра́иваю', '2s': 'настра́иваешь', '3s': 'настра́ивает', '1p': 'настра́иваем', '2p': 'настра́иваете', '3p': 'настра́ивают' },
    esForms: forms(['configuro', 'configuras', 'configura', 'configuramos', 'configuran', 'configuran']),
    aspect: 'imp',
    aspectPair: 'v-nastroit',
    transitive: true,
    objClasses: ['thing'],
    esInf: 'configurar',
    ruAccent: 'настра́ивать',
  }), 'настра́ивать'),

  // 140. победить — побежу, победишь, победит, победим, победите, победят
  acc(v('v-pobedit', 'победить', 'ganar / vencer', 140, {
    forms: { '1s': 'побежу', '2s': 'победишь', '3s': 'победит', '1p': 'победим', '2p': 'победите', '3p': 'победят' },
    formsAccent: { '1s': 'побежу́', '2s': 'побе́дишь', '3s': 'побе́дит', '1p': 'побе́дим', '2p': 'побе́дите', '3p': 'побе́дят' },
    esForms: forms(['ganaré', 'ganarás', 'ganará', 'ganaremos', 'ganarán', 'ganarán']),
    aspect: 'perf',
    transitive: true,
    objClasses: ['person', 'abstract', 'sport'],
    esInf: 'ganar',
    ruAccent: 'победи́ть',
  }), 'победи́ть'),

  // 141. кухня: варить, запекать, смешивать
  acc(v('v-varit', 'варить', 'hervir / cocinar', 141, {
    forms: { '1s': 'варю', '2s': 'варишь', '3s': 'варит', '1p': 'варим', '2p': 'варите', '3p': 'варят' },
    formsAccent: { '1s': 'ва́рю', '2s': 'ва́ришь', '3s': 'ва́рит', '1p': 'ва́рим', '2p': 'ва́рите', '3p': 'ва́рят' },
    esForms: forms(['hiervo', 'hierves', 'hierve', 'hervimos', 'hierven', 'hierven']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['food'],
    esInf: 'cocinar',
    ruAccent: 'ва́рить',
  }), 'ва́рить'),
  acc(v('v-zapekat', 'запекать', 'hornear', 141, {
    forms: { '1s': 'запекаю', '2s': 'запекаешь', '3s': 'запекает', '1p': 'запекаем', '2p': 'запекаете', '3p': 'запекают' },
    formsAccent: { '1s': 'запека́ю', '2s': 'запека́ешь', '3s': 'запека́ет', '1p': 'запека́ем', '2p': 'запека́ете', '3p': 'запека́ют' },
    esForms: forms(['horneo', 'horneas', 'hornea', 'horneamos', 'hornean', 'hornean']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['food'],
    esInf: 'hornear',
    ruAccent: 'запека́ть',
  }), 'запека́ть'),
  acc(v('v-smeshivat', 'смешивать', 'mezclar', 141, {
    forms: { '1s': 'смешиваю', '2s': 'смешиваешь', '3s': 'смешивает', '1p': 'смешиваем', '2p': 'смешиваете', '3p': 'смешивают' },
    formsAccent: { '1s': 'сме́шиваю', '2s': 'сме́шиваешь', '3s': 'сме́шивает', '1p': 'сме́шиваем', '2p': 'сме́шиваете', '3p': 'сме́шивают' },
    esForms: forms(['mezclo', 'mezclas', 'mezcla', 'mezclamos', 'mezclan', 'mezclan']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['food', 'thing'],
    esInf: 'mezclar',
    ruAccent: 'сме́шивать',
  }), 'сме́шивать'),

  // 144. оценка: ценить, оценивать, заслуживать, осуждать
  acc(v('v-tsenit', 'ценить', 'valorar / apreciar', 144, {
    forms: { '1s': 'ценю', '2s': 'ценишь', '3s': 'ценит', '1p': 'ценим', '2p': 'цените', '3p': 'ценят' },
    formsAccent: { '1s': 'ценю́', '2s': 'це́нишь', '3s': 'це́нит', '1p': 'це́ним', '2p': 'це́ните', '3p': 'це́нят' },
    esForms: forms(['valoro', 'valoras', 'valora', 'valoramos', 'valoran', 'valoran']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['person', 'abstract', 'thing'],
    esInf: 'valorar',
    ruAccent: 'цени́ть',
  }), 'цени́ть'),
  acc(v('v-otsenivat', 'оценивать', 'evaluar / valorar', 144, {
    forms: { '1s': 'оцениваю', '2s': 'оцениваешь', '3s': 'оценивает', '1p': 'оцениваем', '2p': 'оцениваете', '3p': 'оценивают' },
    formsAccent: { '1s': 'оце́ниваю', '2s': 'оце́ниваешь', '3s': 'оце́нивает', '1p': 'оце́ниваем', '2p': 'оце́ниваете', '3p': 'оце́нивают' },
    esForms: forms(['evalúo', 'evalúas', 'evalúa', 'evaluamos', 'evalúan', 'evalúan']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['abstract', 'thing', 'person'],
    esInf: 'evaluar',
    ruAccent: 'оце́нивать',
  }), 'оце́нивать'),
  acc(v('v-zasluzhivat', 'заслуживать', 'merecer', 144, {
    forms: { '1s': 'заслуживаю', '2s': 'заслуживаешь', '3s': 'заслуживает', '1p': 'заслуживаем', '2p': 'заслуживаете', '3p': 'заслуживают' },
    formsAccent: { '1s': 'заслу́живаю', '2s': 'заслу́живаешь', '3s': 'заслу́живает', '1p': 'заслу́живаем', '2p': 'заслу́живаете', '3p': 'заслу́живают' },
    esForms: forms(['merezco', 'mereces', 'merece', 'merecemos', 'merecen', 'merecen']),
    aspect: 'imp',
    aspectPair: 'v-zasluzhit',
    transitive: true,
    objClasses: ['abstract'],
    esInf: 'merecer',
    ruAccent: 'заслу́живать',
  }), 'заслу́живать'),
  acc(v('v-osuzhdat', 'осуждать', 'condenar / criticar', 144, {
    forms: { '1s': 'осуждаю', '2s': 'осуждаешь', '3s': 'осуждает', '1p': 'осуждаем', '2p': 'осуждаете', '3p': 'осуждают' },
    formsAccent: { '1s': 'осужда́ю', '2s': 'осужда́ешь', '3s': 'осужда́ет', '1p': 'осужда́ем', '2p': 'осужда́ете', '3p': 'осужда́ют' },
    esForms: forms(['condeno', 'condenas', 'condena', 'condenamos', 'condenan', 'condenan']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['person', 'abstract'],
    esInf: 'condenar',
    ruAccent: 'осужда́ть',
  }), 'осужда́ть'),

  // 145. изменения: улучшать, ухудшать, увеличивать, сокращать
  acc(v('v-uluchshat', 'улучшать', 'mejorar', 145, {
    forms: { '1s': 'улучшаю', '2s': 'улучшаешь', '3s': 'улучшает', '1p': 'улучшаем', '2p': 'улучшаете', '3p': 'улучшают' },
    formsAccent: { '1s': 'улучша́ю', '2s': 'улучша́ешь', '3s': 'улучша́ет', '1p': 'улучша́ем', '2p': 'улучша́ете', '3p': 'улучша́ют' },
    esForms: forms(['mejoro', 'mejoras', 'mejora', 'mejoramos', 'mejoran', 'mejoran']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['abstract', 'thing'],
    esInf: 'mejorar',
    ruAccent: 'улучша́ть',
  }), 'улучша́ть'),
  acc(v('v-uhudshat', 'ухудшать', 'empeorar', 145, {
    forms: { '1s': 'ухудшаю', '2s': 'ухудшаешь', '3s': 'ухудшает', '1p': 'ухудшаем', '2p': 'ухудшаете', '3p': 'ухудшают' },
    formsAccent: { '1s': 'ухудша́ю', '2s': 'ухудша́ешь', '3s': 'ухудша́ет', '1p': 'ухудша́ем', '2p': 'ухудша́ете', '3p': 'ухудша́ют' },
    esForms: forms(['empeoro', 'empeoras', 'empeora', 'empeoramos', 'empeoran', 'empeoran']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['abstract', 'thing'],
    esInf: 'empeorar',
    ruAccent: 'ухудша́ть',
  }), 'ухудша́ть'),
  acc(v('v-uvelichivat', 'увеличивать', 'aumentar', 145, {
    forms: { '1s': 'увеличиваю', '2s': 'увеличиваешь', '3s': 'увеличивает', '1p': 'увеличиваем', '2p': 'увеличиваете', '3p': 'увеличивают' },
    formsAccent: { '1s': 'увели́чиваю', '2s': 'увели́чиваешь', '3s': 'увели́чивает', '1p': 'увели́чиваем', '2p': 'увели́чиваете', '3p': 'увели́чивают' },
    esForms: forms(['aumento', 'aumentas', 'aumenta', 'aumentamos', 'aumentan', 'aumentan']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['abstract', 'money', 'thing'],
    esInf: 'aumentar',
    ruAccent: 'увели́чивать',
  }), 'увели́чивать'),
  acc(v('v-sokraschat', 'сокращать', 'reducir / recortar', 145, {
    forms: { '1s': 'сокращаю', '2s': 'сокращаешь', '3s': 'сокращает', '1p': 'сокращаем', '2p': 'сокращаете', '3p': 'сокращают' },
    formsAccent: { '1s': 'сокраща́ю', '2s': 'сокраща́ешь', '3s': 'сокраща́ет', '1p': 'сокраща́ем', '2p': 'сокраща́ете', '3p': 'сокраща́ют' },
    esForms: forms(['reduzco', 'reduces', 'reduce', 'reducimos', 'reducen', 'reducen']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['abstract', 'money', 'thing'],
    esInf: 'reducir',
    ruAccent: 'сокраща́ть',
  }), 'сокраща́ть'),

  // 148. эмоции: переживать, обижаться
  acc(v('v-perezhivat', 'переживать', 'preocuparse (por)', 148, {
    forms: { '1s': 'переживаю', '2s': 'переживаешь', '3s': 'переживает', '1p': 'переживаем', '2p': 'переживаете', '3p': 'переживают' },
    formsAccent: { '1s': 'пережива́ю', '2s': 'пережива́ешь', '3s': 'пережива́ет', '1p': 'пережива́ем', '2p': 'пережива́ете', '3p': 'пережива́ют' },
    esForms: forms(['me preocupo', 'te preocupas', 'se preocupa', 'nos preocupamos', 'se preocupan', 'se preocupan']),
    aspect: 'imp',
    esInf: 'preocuparse',
    ruAccent: 'пережива́ть',
  }), 'пережива́ть'),
  acc(v('v-obizhatsya', 'обижаться', 'ofenderse / enojarse', 148, {
    forms: { '1s': 'обижаюсь', '2s': 'обижаешься', '3s': 'обижается', '1p': 'обижаемся', '2p': 'обижаетесь', '3p': 'обижаются' },
    formsAccent: { '1s': 'обижа́юсь', '2s': 'обижа́ешься', '3s': 'обижа́ется', '1p': 'обижа́емся', '2p': 'обижа́етесь', '3p': 'обижа́ются' },
    esForms: forms(['me ofendo', 'te ofendes', 'se ofende', 'nos ofendemos', 'se ofenden', 'se ofenden']),
    aspect: 'imp',
    esInf: 'ofenderse',
    ruAccent: 'обижа́ться',
  }), 'обижа́ться'),

  // 153. оказаться — «Оказалось, что он прав»; оказался/оказалась
  acc(v('v-okazatsya', 'оказаться', 'resultar (ser)', 153, {
    forms: { '1s': 'окажусь', '2s': 'окажешься', '3s': 'окажется', '1p': 'окажемся', '2p': 'окажетесь', '3p': 'окажутся' },
    formsAccent: { '1s': 'окажу́сь', '2s': 'ока́жешься', '3s': 'ока́жется', '1p': 'ока́жемся', '2p': 'ока́жетесь', '3p': 'ока́жутся' },
    esForms: forms(['resultaré', 'resultarás', 'resultará', 'resultaremos', 'resultarán', 'resultarán']),
    aspect: 'perf',
    esInf: 'resultar',
    ruAccent: 'оказа́ться',
  }), 'оказа́ться'),

  // 154. спросить — «Он спросил, приеду ли я» (сов. к спрашивать)
  acc(v('v-sprosit', 'спросить', 'preguntar', 154, {
    forms: { '1s': 'спрошу', '2s': 'спросишь', '3s': 'спросит', '1p': 'спросим', '2p': 'спросите', '3p': 'спросят' },
    formsAccent: { '1s': 'спрошу́', '2s': 'спро́сишь', '3s': 'спро́сит', '1p': 'спро́сим', '2p': 'спро́сите', '3p': 'спро́сят' },
    esForms: forms(['preguntaré', 'preguntarás', 'preguntará', 'preguntaremos', 'preguntarán', 'preguntarán']),
    aspect: 'perf',
    transitive: true,
    objClasses: ['person', 'abstract'],
    esInf: 'preguntar',
    ruAccent: 'спроси́ть',
  }), 'спроси́ть'),

  // 154. обещать — «Он обещал, что приедет»
  acc(v('v-obeschat', 'обещать', 'prometer', 154, {
    forms: { '1s': 'обещаю', '2s': 'обещаешь', '3s': 'обещает', '1p': 'обещаем', '2p': 'обещаете', '3p': 'обещают' },
    formsAccent: { '1s': 'обеща́ю', '2s': 'обеща́ешь', '3s': 'обеща́ет', '1p': 'обеща́ем', '2p': 'обеща́ете', '3p': 'обеща́ют' },
    esForms: forms(['prometo', 'prometes', 'promete', 'prometemos', 'prometen', 'prometen']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['abstract'],
    esInf: 'prometer',
    ruAccent: 'обеща́ть',
  }), 'обеща́ть'),

  // 156. кончиться — «Дождь кончился» (без 1-2 лица в живой речи)
  acc(v('v-konchitsya', 'кончиться', 'terminarse / parar', 156, {
    forms: { '1s': 'кончусь', '2s': 'кончишься', '3s': 'кончится', '1p': 'кончимся', '2p': 'кончитесь', '3p': 'кончатся' },
    formsAccent: { '1s': 'ко́нчусь', '2s': 'ко́нчишься', '3s': 'ко́нчится', '1p': 'ко́нчимся', '2p': 'ко́нчитесь', '3p': 'ко́нчатся' },
    esForms: forms(['terminará', 'terminará', 'terminará', 'terminarán', 'terminarán', 'terminarán']),
    aspect: 'perf',
    esInf: 'terminarse',
    ruAccent: 'ко́нчиться',
  }), 'ко́нчиться'),

  // 158. позволить/запретить — позволю/позволишь, запрещу/запретишь
  acc(v('v-pozvolit', 'позволить', 'permitir', 158, {
    forms: { '1s': 'позволю', '2s': 'позволишь', '3s': 'позволит', '1p': 'позволим', '2p': 'позволите', '3p': 'позволят' },
    formsAccent: { '1s': 'позволю́', '2s': 'по́зволишь', '3s': 'по́зволит', '1p': 'по́зволим', '2p': 'по́зволите', '3p': 'по́зволят' },
    esForms: forms(['permitiré', 'permitirás', 'permitirá', 'permitiremos', 'permitirán', 'permitirán']),
    aspect: 'perf',
    aspectPair: 'v-pozvolyat',
    esInf: 'permitir',
    ruAccent: 'позволи́ть',
  }), 'позволи́ть'),
  acc(v('v-pozvolyat', 'позволять', 'permitir (proceso)', 158, {
    forms: { '1s': 'позволяю', '2s': 'позволяешь', '3s': 'позволяет', '1p': 'позволяем', '2p': 'позволяете', '3p': 'позволяют' },
    formsAccent: { '1s': 'позволя́ю', '2s': 'позволя́ешь', '3s': 'позволя́ет', '1p': 'позволя́ем', '2p': 'позволя́ете', '3p': 'позволя́ют' },
    esForms: forms(['permito', 'permites', 'permite', 'permitimos', 'permiten', 'permiten']),
    aspect: 'imp',
    aspectPair: 'v-pozvolit',
    esInf: 'permitir',
    ruAccent: 'позволя́ть',
  }), 'позволя́ть'),
  acc(v('v-zapretit', 'запретить', 'prohibir', 158, {
    forms: { '1s': 'запрещу', '2s': 'запретишь', '3s': 'запретит', '1p': 'запретим', '2p': 'запретите', '3p': 'запретят' },
    formsAccent: { '1s': 'запрещу́', '2s': 'запре́тишь', '3s': 'запре́тит', '1p': 'запре́тим', '2p': 'запре́тите', '3p': 'запре́тят' },
    esForms: forms(['prohibiré', 'prohibirás', 'prohibirá', 'prohibiremos', 'prohibirán', 'prohibirán']),
    aspect: 'perf',
    esInf: 'prohibir',
    ruAccent: 'запрети́ть',
  }), 'запрети́ть'),

  // 159. достичь — достигну, достигнешь; достиг/достигла (л выпадает)
  acc(v('v-dostich', 'достичь', 'alcanzar / lograr', 159, {
    forms: { '1s': 'достигну', '2s': 'достигнешь', '3s': 'достигнет', '1p': 'достигнем', '2p': 'достигнете', '3p': 'достигнут' },
    formsAccent: { '1s': 'дости́гну', '2s': 'дости́гнешь', '3s': 'дости́гнет', '1p': 'дости́гнем', '2p': 'дости́гнете', '3p': 'дости́гнут' },
    esForms: forms(['alcanzaré', 'alcanzarás', 'alcanzará', 'alcanzaremos', 'alcanzarán', 'alcanzarán']),
    aspect: 'perf',
    // л выпадает: достиг/достигла/достигли (не «достигл»)
    pastM: 'достиг',
    pastF: 'достигла',
    pastPl: 'достигли',
    transitive: true,
    objClasses: ['abstract'],
    esInf: 'alcanzar',
    ruAccent: 'дости́чь',
  }), 'дости́чь'),
  acc(v('v-zasluzhit', 'заслужить', 'merecer (y obtener)', 159, {
    forms: { '1s': 'заслужу', '2s': 'заслужишь', '3s': 'заслужит', '1p': 'заслужим', '2p': 'заслужите', '3p': 'заслужат' },
    formsAccent: { '1s': 'заслужу́', '2s': 'заслу́жишь', '3s': 'заслу́жит', '1p': 'заслу́жим', '2p': 'заслу́жите', '3p': 'заслу́жат' },
    esForms: forms(['mereceré', 'merecerás', 'merecerá', 'mereceremos', 'merecerán', 'merecerán']),
    aspect: 'perf',
    aspectPair: 'v-zasluzhivat',
    transitive: true,
    objClasses: ['abstract'],
    esInf: 'merecer',
    ruAccent: 'заслужи́ть',
  }), 'заслужи́ть'),
]
