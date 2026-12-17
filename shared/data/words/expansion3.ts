// ============================================================
// shared/data/words/expansion3.ts — волна 5 (уроки 61–70, P4):
// точечные дополнения A2 (зеркало плана аудита A1–A2): наречия
// времени и частотности, времена года, глаголы IV, прилагательные
// III, определители и город, праздники, русская еда, дом II,
// магазин и деньги II, профессии III.
//
// Головное слово — русское, глосс — испанский. Регулярные
// существительные склоняются автоматически (ru-morph.ts);
// вручную — нерегулярные sgCases/plCases и ударение (ruAccent).
// Курируемые списки сочетаемости — shared/phrases/collocations.ts.
// ============================================================

import type { Word } from '../../types'
import { a, acc, adv, n, ph, v, forms } from './helpers'

// ============================================================
// Урок 61: наречия времени и частотности — Я часто читаю,
// Я никогда не курю, Я уже купил хлеб
// ============================================================
export const ADVERBS_TIME2: Word[] = [
  acc(adv('adv-davno', 'давно', 'hace mucho tiempo', 61, { ruAccent: 'давно́' }), 'давно́'),
  acc(adv('adv-nedavno', 'недавно', 'hace poco tiempo', 61, { ruAccent: 'неда́вно' }), 'неда́вно'),
  acc(adv('adv-chasto', 'часто', 'a menudo', 61, { ruAccent: 'ча́сто' }), 'ча́сто'),
  acc(adv('adv-redko', 'редко', 'raramente', 61, { ruAccent: 'ре́дко' }), 'ре́дко'),
  acc(adv('adv-vsegda', 'всегда', 'siempre', 61, { ruAccent: 'всегда́' }), 'всегда́'),
  acc(adv('adv-nikogda', 'никогда', 'nunca', 61, { ruAccent: 'никогда́' }), 'никогда́'),
  acc(adv('adv-inogda', 'иногда', 'a veces', 61, { ruAccent: 'иногда́' }), 'иногда́'),
  acc(adv('adv-uzhe', 'уже', 'ya', 61, { ruAccent: 'у́же' }), 'у́же'),
]

// ============================================================
// Урок 62: времена года — Летом жарко, Зимой идёт снег
// ============================================================
export const SEASONS: Word[] = [
  acc(n('n-leto', 'лето', 'el verano', 'n', 62, 'time', { ruAccent: 'ле́то' }), 'ле́то'),
  acc(n('n-zima', 'зима', 'el invierno', 'f', 62, 'time', { ruAccent: 'зима́' }), 'зима́'),
  acc(n('n-vesna', 'весна', 'la primavera', 'f', 62, 'time', {
    sgCases: { gen: 'весны́', dat: 'весне́', acc: 'весну́', instr: 'весно́й', prep: 'весне́' },
    ruAccent: 'весна́',
  }), 'весна́'),
  acc(n('n-osen', 'осень', 'el otoño', 'f', 62, 'time', {
    sgCases: { gen: 'о́сени', dat: 'о́сени', acc: 'о́сень', instr: 'о́сенью', prep: 'о́сени' },
    ruAccent: 'о́сень',
  }), 'о́сень'),
  acc(a('a-teplyy', 'тёплый', 'cálido', 62, 'cálida', { ruAccent: 'тёплый' }), 'тёплый'),
  acc(a('a-prohladnyy', 'прохладный', 'fresco', 62, 'fresca', { ruAccent: 'прохла́дный' }), 'прохла́дный'),
  acc(a('a-dozhdlivyy', 'дождливый', 'lluvioso', 62, 'lluviosa', { ruAccent: 'дождли́вый' }), 'дождли́вый'),
  acc(a('a-snezhnyy', 'снежный', 'nevado', 62, 'nevada', { ruAccent: 'сне́жный' }), 'сне́жный'),
]

// ============================================================
// Урок 63: глаголы IV — Я умею готовить, Я звоню маме,
// Помогите мне, Я боюсь
// ============================================================
export const VERBS4: Word[] = [
  acc(v('v-umet', 'уметь', 'saber (hacer algo)', 63, {
    forms: { '1s': 'умею', '2s': 'умеешь', '3s': 'умеет', '1p': 'умеем', '2p': 'умеете', '3p': 'умеют' },
    formsAccent: { '1s': 'уме́ю', '2s': 'уме́ешь', '3s': 'уме́ет', '1p': 'уме́ем', '2p': 'уме́ете', '3p': 'уме́ют' },
    esForms: forms(['sé', 'sabes', 'sabe', 'sabemos', 'saben', 'saben']),
    aspect: 'imp',
    esInf: 'saber',
    ruAccent: 'уме́ть',
  }), 'уме́ть'),
  acc(v('v-probovat', 'пробовать', 'probar', 63, {
    forms: { '1s': 'пробую', '2s': 'пробуешь', '3s': 'пробует', '1p': 'пробуем', '2p': 'пробуете', '3p': 'пробуют' },
    formsAccent: { '1s': 'про́бую', '2s': 'про́буешь', '3s': 'про́бует', '1p': 'про́буем', '2p': 'про́буете', '3p': 'про́буют' },
    esForms: forms(['pruebo', 'pruebas', 'prueba', 'probamos', 'prueban', 'prueban']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['food'],
    esInf: 'probar',
    ruAccent: 'про́бовать',
  }), 'про́бовать'),
  acc(v('v-vybirat', 'выбирать', 'elegir', 63, {
    forms: { '1s': 'выбираю', '2s': 'выбираешь', '3s': 'выбирает', '1p': 'выбираем', '2p': 'выбираете', '3p': 'выбирают' },
    formsAccent: { '1s': 'выбира́ю', '2s': 'выбира́ешь', '3s': 'выбира́ет', '1p': 'выбира́ем', '2p': 'выбира́ете', '3p': 'выбира́ют' },
    esForms: forms(['elijo', 'eliges', 'elige', 'elegimos', 'eligen', 'eligen']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['thing', 'food'],
    esInf: 'elegir',
    ruAccent: 'выбира́ть',
  }), 'выбира́ть'),
  acc(v('v-pomogat', 'помогать', 'ayudar', 63, {
    forms: { '1s': 'помогаю', '2s': 'помогаешь', '3s': 'помогает', '1p': 'помогаем', '2p': 'помогаете', '3p': 'помогают' },
    formsAccent: { '1s': 'помога́ю', '2s': 'помога́ешь', '3s': 'помога́ет', '1p': 'помога́ем', '2p': 'помога́ете', '3p': 'помога́ют' },
    esForms: forms(['ayudo', 'ayudas', 'ayuda', 'ayudamos', 'ayudan', 'ayudan']),
    aspect: 'imp',
    esInf: 'ayudar',
    ruAccent: 'помога́ть',
  }), 'помога́ть'),
  acc(v('v-zvonit', 'звонить', 'llamar (por teléfono)', 63, {
    forms: { '1s': 'звоню', '2s': 'звонишь', '3s': 'звонит', '1p': 'звоним', '2p': 'звоните', '3p': 'звонят' },
    formsAccent: { '1s': 'звоню́', '2s': 'зво́нишь', '3s': 'зво́нит', '1p': 'зво́ним', '2p': 'зво́ните', '3p': 'зво́нят' },
    esForms: forms(['llamo', 'llamas', 'llama', 'llamamos', 'llaman', 'llaman']),
    aspect: 'imp',
    esInf: 'llamar',
    ruAccent: 'звони́ть',
  }), 'звони́ть'),
  acc(v('v-zakryvat', 'закрывать', 'cerrar', 63, {
    forms: { '1s': 'закрываю', '2s': 'закрываешь', '3s': 'закрывает', '1p': 'закрываем', '2p': 'закрываете', '3p': 'закрывают' },
    formsAccent: { '1s': 'закрыва́ю', '2s': 'закрыва́ешь', '3s': 'закрыва́ет', '1p': 'закрыва́ем', '2p': 'закрыва́ете', '3p': 'закрыва́ют' },
    esForms: forms(['cierro', 'cierras', 'cierra', 'cerramos', 'cierran', 'cierran']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['thing', 'place'],
    esInf: 'cerrar',
    ruAccent: 'закрыва́ть',
    impT: 'закро́й',
    esImp: 'cierra',
    impVy: 'закро́йте',
    esImpVy: 'cierre',
  }), 'закрыва́ть'),
  acc(v('v-otkryvat', 'открывать', 'abrir', 63, {
    forms: { '1s': 'открываю', '2s': 'открываешь', '3s': 'открывает', '1p': 'открываем', '2p': 'открываете', '3p': 'открывают' },
    formsAccent: { '1s': 'открыва́ю', '2s': 'открыва́ешь', '3s': 'открыва́ет', '1p': 'открыва́ем', '2p': 'открыва́ете', '3p': 'открыва́ют' },
    esForms: forms(['abro', 'abres', 'abre', 'abrimos', 'abren', 'abren']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['thing', 'place'],
    esInf: 'abrir',
    ruAccent: 'открыва́ть',
    impT: 'откро́й',
    esImp: 'abre',
    impVy: 'откро́йте',
    esImpVy: 'abra',
  }), 'открыва́ть'),
  acc(v('v-brat', 'брать', 'tomar', 63, {
    forms: { '1s': 'беру', '2s': 'берёшь', '3s': 'берёт', '1p': 'берём', '2p': 'берёте', '3p': 'берут' },
    formsAccent: { '1s': 'беру́', '2s': 'берёшь', '3s': 'берёт', '1p': 'берём', '2p': 'берёте', '3p': 'беру́т' },
    esForms: forms(['tomo', 'tomas', 'toma', 'tomamos', 'toman', 'toman']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['thing', 'food'],
    esInf: 'tomar',
    ruAccent: 'бра́ть',
  }), 'бра́ть'),
  acc(v('v-nosit', 'носить', 'llevar (puesto)', 63, {
    forms: { '1s': 'ношу', '2s': 'носишь', '3s': 'носит', '1p': 'носим', '2p': 'носите', '3p': 'носят' },
    formsAccent: { '1s': 'но́шу', '2s': 'но́сишь', '3s': 'но́сит', '1p': 'но́сим', '2p': 'но́сите', '3p': 'но́сят' },
    esForms: forms(['llevo', 'llevas', 'lleva', 'llevamos', 'llevan', 'llevan']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['thing'],
    esInf: 'llevar',
    ruAccent: 'носи́ть',
  }), 'носи́ть'),
  acc(v('v-stavit', 'ставить', 'poner', 63, {
    forms: { '1s': 'ставлю', '2s': 'ставишь', '3s': 'ставит', '1p': 'ставим', '2p': 'ставите', '3p': 'ставят' },
    formsAccent: { '1s': 'ста́влю', '2s': 'ста́вишь', '3s': 'ста́вит', '1p': 'ста́вим', '2p': 'ста́вите', '3p': 'ста́вят' },
    esForms: forms(['pongo', 'pones', 'pone', 'ponemos', 'ponen', 'ponen']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['thing'],
    esInf: 'poner',
    ruAccent: 'ста́вить',
  }), 'ста́вить'),
  acc(v('v-nadeyatsya', 'надеяться', 'esperar', 63, {
    forms: { '1s': 'надеюсь', '2s': 'надеешься', '3s': 'надеется', '1p': 'надеемся', '2p': 'надеетесь', '3p': 'надеются' },
    formsAccent: { '1s': 'наде́юсь', '2s': 'наде́ешься', '3s': 'наде́ется', '1p': 'наде́емся', '2p': 'наде́етесь', '3p': 'наде́ются' },
    esForms: forms(['espero', 'esperas', 'espera', 'esperamos', 'esperan', 'esperan']),
    aspect: 'imp',
    esInf: 'esperar',
    ruAccent: 'наде́яться',
  }), 'наде́яться'),
  acc(v('v-bojatsya', 'бояться', 'tener miedo', 63, {
    forms: { '1s': 'боюсь', '2s': 'боишься', '3s': 'боится', '1p': 'боимся', '2p': 'боитесь', '3p': 'боятся' },
    formsAccent: { '1s': 'бою́сь', '2s': 'бо́ишься', '3s': 'бо́ится', '1p': 'бои́мся', '2p': 'бои́тесь', '3p': 'бо́ятся' },
    esForms: forms(['tengo miedo', 'temes', 'teme', 'tememos', 'temen', 'temen']),
    aspect: 'imp',
    esInf: 'tener miedo',
    ruAccent: 'бо́яться',
  }), 'бо́яться'),
]

// ============================================================
// Урок 64: прилагательные III — Моя комната чистая,
// Он больной, Это важно
// ============================================================
export const ADJECTIVES3: Word[] = [
  acc(a('a-chistyy', 'чистый', 'limpio', 64, 'limpia', { ruAccent: 'чи́стый' }), 'чи́стый'),
  acc(a('a-gryaznyy', 'грязный', 'sucio', 64, 'sucia', { ruAccent: 'гря́зный' }), 'гря́зный'),
  acc(a('a-svobodnyy', 'свободный', 'libre', 64, 'libre', { ruAccent: 'свобо́дный' }), 'свобо́дный'),
  acc(a('a-zanyatyy', 'занятый', 'ocupado', 64, 'ocupada', { ruAccent: 'заня́тый' }), 'заня́тый'),
  acc(a('a-zdorovyy', 'здоровый', 'sano', 64, 'sana', { ruAccent: 'здоро́вый' }), 'здоро́вый'),
  acc(a('a-bolnoy', 'больной', 'enfermo', 64, 'enferma', { ruAccent: 'больно́й' }), 'больно́й'),
  acc(a('a-vazhnyy', 'важный', 'importante', 64, 'importante', { ruAccent: 'ва́жный' }), 'ва́жный'),
  acc(a('a-izvestnyy', 'известный', 'conocido', 64, 'conocida', { ruAccent: 'изве́стный' }), 'изве́стный'),
  acc(a('a-gromkiy', 'громкий', 'ruidoso', 64, 'ruidosa', { ruAccent: 'гро́мкий' }), 'гро́мкий'),
  acc(a('a-tikhiy', 'тихий', 'silencioso', 64, 'silenciosa', { ruAccent: 'ти́хий' }), 'ти́хий'),
  acc(a('a-shirokiy', 'широкий', 'ancho', 64, 'ancha', { ruAccent: 'широ́кий' }), 'широ́кий'),
  acc(a('a-uzkiy', 'узкий', 'estrecho', 64, 'estrecha', { ruAccent: 'у́зкий' }), 'у́зкий'),
]

// ============================================================
// Урок 65: определители и город — Мне нужен другой адрес,
// Где здесь банк?
// ============================================================
export const DETERMINERS_MORE: Word[] = [
  acc(a('a-kazhdyy', 'каждый', 'cada', 65, 'cada', { ruAccent: 'ка́ждый' }), 'ка́ждый'),
  acc(a('a-drugoy', 'другой', 'otro', 65, 'otra', { ruAccent: 'друго́й' }), 'друго́й'),
  acc(a('a-samyy', 'самый', 'el más', 65, undefined, { ruAccent: 'са́мый' }), 'са́мый'),
  acc(a('a-takoy', 'такой', 'tal; así', 65, undefined, { ruAccent: 'тако́й' }), 'тако́й'),
  acc(n('n-gostinitsa', 'гостиница', 'el hotel', 'f', 65, 'place', { ruAccent: 'гости́ница' }), 'гости́ница'),
  acc(n('n-adres', 'адрес', 'la dirección', 'm', 65, 'thing', { ruAccent: 'а́дрес' }), 'а́дрес'),
  acc(n('n-bank', 'банк', 'el banco', 'm', 65, 'place', { ruAccent: 'банк' }), 'банк'),
  acc(n('n-bankomat', 'банкомат', 'el cajero (automático)', 'm', 65, 'thing', { ruAccent: 'банкома́т' }), 'банкома́т'),
]

// ============================================================
// Урок 66: праздники — С Новым годом! С днём рождения!
// Я желаю тебе счастья
// ============================================================
export const HOLIDAYS: Word[] = [
  acc(n('n-prazdnik', 'праздник', 'la fiesta (día festivo)', 'm', 66, 'time', { ruAccent: 'пра́здник' }), 'пра́здник'),
  acc(n('n-den-rozhdeniya', 'день рождения', 'el cumpleaños', 'm', 66, 'time', { ruAccent: 'день рожде́ния' }), 'день рожде́ния'),
  acc(n('n-novyy-god', 'Новый год', 'el Año Nuevo', 'm', 66, 'time', { ruAccent: 'Но́вый год' }), 'Но́вый год'),
  acc(n('n-svecha', 'свеча', 'la vela', 'f', 66, 'thing', {
    sgCases: { gen: 'свечи́', dat: 'свече́', acc: 'свечу́', instr: 'свечо́й', prep: 'свече́' },
    plCases: { nom: 'све́чи', gen: 'све́чей', dat: 'све́чам', acc: 'све́чи', instr: 'све́чами', prep: 'све́чах' },
    ruAccent: 'свеча́',
  }), 'свеча́'),
  acc(n('n-schastye', 'счастье', 'la felicidad', 'n', 66, 'abstract', { singularOnly: true, ruAccent: 'сча́стье' }), 'сча́стье'),
  acc(v('v-pozdravlyat', 'поздравлять', 'felicitar', 66, {
    forms: { '1s': 'поздравляю', '2s': 'поздравляешь', '3s': 'поздравляет', '1p': 'поздравляем', '2p': 'поздравляете', '3p': 'поздравляют' },
    formsAccent: { '1s': 'поздравля́ю', '2s': 'поздравля́ешь', '3s': 'поздравля́ет', '1p': 'поздравля́ем', '2p': 'поздравля́ете', '3p': 'поздравля́ют' },
    esForms: forms(['felicito', 'felicitas', 'felicita', 'felicitamos', 'felicitan', 'felicitan']),
    aspect: 'imp',
    esInf: 'felicitar',
    ruAccent: 'поздравля́ть',
  }), 'поздравля́ть'),
  acc(v('v-zhelat', 'желать', 'desear', 66, {
    forms: { '1s': 'желаю', '2s': 'желаешь', '3s': 'желает', '1p': 'желаем', '2p': 'желаете', '3p': 'желают' },
    formsAccent: { '1s': 'жела́ю', '2s': 'жела́ешь', '3s': 'жела́ет', '1p': 'жела́ем', '2p': 'жела́ете', '3p': 'жела́ют' },
    esForms: forms(['deseo', 'deseas', 'desea', 'deseamos', 'desean', 'desean']),
    aspect: 'imp',
    esInf: 'desear',
    ruAccent: 'жела́ть',
  }), 'жела́ть'),
]

// ============================================================
// Урок 67: русская еда — Мне нравится борщ,
// Это блины со сгущёнкой
// ============================================================
export const RUSSIAN_FOOD: Word[] = [
  acc(n('n-blin', 'блин', 'el blin (crepa rusa)', 'm', 67, 'food', {
    plCases: { nom: 'бли́ны', gen: 'бли́нов', dat: 'бли́нам', acc: 'бли́ны', instr: 'бли́нами', prep: 'бли́нах' },
    ruAccent: 'блин',
  }), 'блин'),
  acc(n('n-borsch', 'борщ', 'el borsch', 'm', 67, 'food', { ruAccent: 'борщ' }), 'борщ'),
  acc(n('n-kasha', 'каша', 'la kasha (gachas)', 'f', 67, 'food', { singularOnly: true, ruAccent: 'ка́ша' }), 'ка́ша'),
  acc(n('n-varenye', 'варенье', 'la mermelada rusa (varenié)', 'n', 67, 'food', { singularOnly: true, ruAccent: 'ва́ренье' }), 'ва́ренье'),
  acc(n('n-tvorog', 'творог', 'el tvorog (queso cottage)', 'm', 67, 'food', { singularOnly: true, ruAccent: 'тво́рог' }), 'тво́рог'),
  acc(n('n-smetana', 'сметана', 'la crema agria (smetana)', 'f', 67, 'food', { singularOnly: true, ruAccent: 'смета́на' }), 'смета́на'),
  acc(n('n-kefir', 'кефир', 'el kéfir', 'm', 67, 'drink', { singularOnly: true, ruAccent: 'кефи́р' }), 'кефи́р'),
  acc(n('n-grechka', 'гречка', 'el alforfón (grechka)', 'f', 67, 'food', { singularOnly: true, ruAccent: 'гре́чка' }), 'гре́чка'),
  acc(n('n-lapsha', 'лапша', 'los fideos', 'f', 67, 'food', { singularOnly: true, ruAccent: 'лапша́' }), 'лапша́'),
  acc(n('n-pelmeni', 'пельмени', 'los pelmeni (empanadillas rusas)', 'm', 67, 'food', {
    pluralOnly: true,
    plCases: { nom: 'пельме́ни', gen: 'пельме́ней', dat: 'пельме́ням', acc: 'пельме́ни', instr: 'пельме́нями', prep: 'пельме́нях' },
    ruAccent: 'пельме́ни',
  }), 'пельме́ни'),
  acc(n('n-ikra', 'икра', 'el caviar (ikra)', 'f', 67, 'food', { ruAccent: 'икра́' }), 'икра́'),
  acc(n('n-sguschyonka', 'сгущёнка', 'la leche condensada', 'f', 67, 'food', { singularOnly: true, ruAccent: 'сгущёнка' }), 'сгущёнка'),
]

// ============================================================
// Урок 68: дом II — Занавеска новая, Люстра на потолке
// ============================================================
export const HOUSE2: Word[] = [
  acc(n('n-zanaveska', 'занавеска', 'la cortina', 'f', 68, 'thing', { ruAccent: 'зана́веска' }), 'зана́веска'),
  acc(n('n-podushka', 'подушка', 'la almohada', 'f', 68, 'thing', { ruAccent: 'поду́шка' }), 'поду́шка'),
  acc(n('n-odeyalo', 'одеяло', 'la frazada (edredón)', 'n', 68, 'thing', {
    sgCases: { gen: 'одея́ла', dat: 'одея́лу', acc: 'одея́ло', instr: 'одея́лом', prep: 'одея́ле' },
    plCases: { nom: 'одея́ла', gen: 'одея́л', dat: 'одея́лам', acc: 'одея́ла', instr: 'одея́лами', prep: 'одея́лах' },
    ruAccent: 'одея́ло',
  }), 'одея́ло'),
  acc(n('n-shkaf', 'шкаф', 'el armario', 'm', 68, 'thing', {
    sgCases: { gen: 'шка́фа', dat: 'шка́фу', acc: 'шкаф', instr: 'шка́фом', prep: 'шка́фе' },
    plCases: { nom: 'шка́фы', gen: 'шка́фов', dat: 'шка́фам', acc: 'шка́фы', instr: 'шка́фами', prep: 'шка́фах' },
    ruAccent: 'шкаф',
  }), 'шкаф'),
  acc(n('n-veshalka', 'вешалка', 'la percha', 'f', 68, 'thing', { ruAccent: 'ве́шалка' }), 'ве́шалка'),
  acc(n('n-rozetka', 'розетка', 'el enchufe', 'f', 68, 'thing', { ruAccent: 'розе́тка' }), 'розе́тка'),
  acc(n('n-potolok', 'потолок', 'el techo', 'm', 68, 'place', {
    sgCases: { gen: 'потолка́', dat: 'потолку́', acc: 'потолок', instr: 'потолко́м', prep: 'потолке́' },
    ruAccent: 'потоло́к',
  }), 'потоло́к'),
  acc(n('n-koridor', 'коридор', 'el pasillo', 'm', 68, 'place', {
    sgCases: { gen: 'коридо́ра', dat: 'коридо́ру', acc: 'коридор', instr: 'коридо́ром', prep: 'коридо́ре' },
    plCases: { nom: 'коридо́ры', gen: 'коридо́ров', dat: 'коридо́рам', acc: 'коридо́ры', instr: 'коридо́рами', prep: 'коридо́рах' },
    ruAccent: 'коридо́р',
  }), 'коридо́р'),
  acc(n('n-balkon', 'балкон', 'el balcón', 'm', 68, 'place', {
    sgCases: { gen: 'балко́на', dat: 'балко́ну', acc: 'балкон', instr: 'балко́ном', prep: 'балко́не' },
    plCases: { nom: 'балко́ны', gen: 'балко́нов', dat: 'балко́нам', acc: 'балко́ны', instr: 'балко́нами', prep: 'балко́нах' },
    ruAccent: 'балко́н',
  }), 'балко́н'),
  acc(n('n-zamok', 'замок', 'la cerradura', 'm', 68, 'thing', {
    sgCases: { gen: 'замка́', dat: 'замку́', acc: 'замок', instr: 'замко́м', prep: 'замке́' },
    plCases: { nom: 'замки́', gen: 'замко́в', dat: 'замка́м', acc: 'замки́', instr: 'замка́ми', prep: 'замка́х' },
    ruAccent: 'за́мок',
  }), 'за́мок'),
]

// ============================================================
// Урок 69: магазин и деньги II — У меня нет наличных,
// Где сдача? Я коплю на поездку
// ============================================================
export const SHOP2: Word[] = [
  acc(n('n-koshelek', 'кошелёк', 'la cartera', 'm', 69, 'thing', {
    sgCases: { gen: 'кошелька́', dat: 'кошельку́', acc: 'кошелёк', instr: 'кошелько́м', prep: 'кошельке́' },
    plCases: { nom: 'кошельки́', gen: 'кошелько́в', dat: 'кошелька́м', acc: 'кошельки́', instr: 'кошелька́ми', prep: 'кошелька́х' },
    ruAccent: 'кошелёк',
  }), 'кошелёк'),
  acc(n('n-sdacha', 'сдача', 'el cambio (de vuelta)', 'f', 69, 'thing', { singularOnly: true, ruAccent: 'сда́ча' }), 'сда́ча'),
  acc(n('n-chek', 'чек', 'el recibo', 'm', 69, 'thing', {
    sgCases: { gen: 'чека́', dat: 'чеку́', acc: 'чек', instr: 'чеко́м', prep: 'чеке́' },
    plCases: { nom: 'чеки́', gen: 'чеко́в', dat: 'чека́м', acc: 'чеки́', instr: 'чека́ми', prep: 'чека́х' },
    ruAccent: 'чек',
  }), 'чек'),
  acc(n('n-skidka', 'скидка', 'el descuento', 'f', 69, 'abstract', { ruAccent: 'ски́дка' }), 'ски́дка'),
  acc(n('n-kassa', 'касса', 'la caja', 'f', 69, 'place', { ruAccent: 'ка́сса' }), 'ка́сса'),
  acc(n('n-paket', 'пакет', 'la bolsa', 'm', 69, 'thing', {
    sgCases: { gen: 'паке́та', dat: 'паке́ту', acc: 'пакет', instr: 'паке́том', prep: 'паке́те' },
    plCases: { nom: 'паке́ты', gen: 'паке́тов', dat: 'паке́там', acc: 'паке́ты', instr: 'паке́тами', prep: 'паке́тах' },
    ruAccent: 'паке́т',
  }), 'паке́т'),
  acc(n('n-nalichnye', 'наличные', 'el efectivo', 'm', 69, 'thing', { pluralOnly: true, ruAccent: 'нали́чные' }), 'нали́чные'),
  acc(v('v-ahorrar', 'копить', 'ahorrar', 69, {
    forms: { '1s': 'коплю', '2s': 'копишь', '3s': 'копит', '1p': 'копим', '2p': 'копите', '3p': 'копят' },
    formsAccent: { '1s': 'коплю́', '2s': 'ко́пишь', '3s': 'ко́пит', '1p': 'ко́пим', '2p': 'ко́пите', '3p': 'ко́пят' },
    esForms: forms(['ahorro', 'ahorras', 'ahorra', 'ahorramos', 'ahorran', 'ahorran']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['money'],
    esInf: 'ahorrar',
    ruAccent: 'копи́ть',
  }), 'копи́ть'),
]

// ============================================================
// Урок 70: профессии III — Кто это? Это программист
// ============================================================
export const PROFESSIONS3: Word[] = [
  acc(n('n-voditel', 'водитель', 'el conductor', 'm', 70, 'person', {
    animate: true,
    sgCases: { gen: 'води́теля', dat: 'води́телю', acc: 'води́теля', instr: 'води́телем', prep: 'води́теле' },
    plCases: { nom: 'води́тели', gen: 'води́телей', dat: 'води́телям', acc: 'води́телей', instr: 'води́телями', prep: 'води́телях' },
    ruAccent: 'води́тель',
  }), 'води́тель'),
  acc(n('n-programmist', 'программист', 'el programador', 'm', 70, 'person', { animate: true, ruAccent: 'программи́ст' }), 'программи́ст'),
  acc(n('n-elektrik', 'электрик', 'el electricista', 'm', 70, 'person', { animate: true, ruAccent: 'эле́ктрик' }), 'эле́ктрик'),
  acc(n('n-mehanik', 'механик', 'el mecánico', 'm', 70, 'person', { animate: true, ruAccent: 'ме́ханик' }), 'ме́ханик'),
  acc(n('n-santehnik', 'сантехник', 'el plomero', 'm', 70, 'person', { animate: true, ruAccent: 'санте́хник' }), 'санте́хник'),
  acc(n('n-stroitel', 'строитель', 'el constructor', 'm', 70, 'person', {
    animate: true,
    sgCases: { gen: 'строи́теля', dat: 'строи́телю', acc: 'строи́теля', instr: 'строи́телем', prep: 'строи́теле' },
    plCases: { nom: 'строи́тели', gen: 'строи́телей', dat: 'строи́телям', acc: 'строи́телей', instr: 'строи́телями', prep: 'строи́телях' },
    ruAccent: 'строи́тель',
  }), 'строи́тель'),
  acc(n('n-ohrannik', 'охранник', 'el guardia', 'm', 70, 'person', { animate: true, ruAccent: 'охра́нник' }), 'охра́нник'),
  acc(n('n-buhgalter', 'бухгалтер', 'el contador', 'm', 70, 'person', { animate: true, ruAccent: 'бухга́лтер' }), 'бухга́лтер'),
  acc(n('n-kurjer', 'курьер', 'el mensajero', 'm', 70, 'person', { animate: true, ruAccent: 'курье́р' }), 'курье́р'),
]

// ============================================================
// Урок 71: транспорт и дорога — На маршрутке быстрее,
// Светофор на перекрёстке
// ============================================================
export const TRANSPORT3: Word[] = [
  acc(n('n-trolleybus', 'троллейбус', 'el trolebús', 'm', 71, 'transport', {
    sgCases: { gen: 'троллейбуса', dat: 'троллейбусу', acc: 'троллейбус', instr: 'троллейбусом', prep: 'троллейбусе' },
    plCases: { nom: 'троллейбусы', gen: 'троллейбусов', dat: 'троллейбусам', acc: 'троллейбусы', instr: 'троллейбусами', prep: 'троллейбусах' },
    ruAccent: 'тролле́йбус',
  }), 'тролле́йбус'),
  acc(n('n-tramvay', 'трамвай', 'el tranvía', 'm', 71, 'transport', {
    sgCases: { gen: 'трамва́я', dat: 'трамва́ю', acc: 'трамва́й', instr: 'трамва́ем', prep: 'трамва́е' },
    plCases: { nom: 'трамва́и', gen: 'трамва́ев', dat: 'трамва́ям', acc: 'трамва́и', instr: 'трамва́ями', prep: 'трамва́ях' },
    ruAccent: 'трамва́й',
  }), 'трамва́й'),
  acc(n('n-marshrutka', 'маршрутка', 'la guagua de ruta', 'f', 71, 'transport', { ruAccent: 'маршру́тка' }), 'маршру́тка'),
  acc(n('n-perekryostok', 'перекрёсток', 'el cruce', 'm', 71, 'place', {
    sgCases: { gen: 'перекрёстка', dat: 'перекрёстку', acc: 'перекрёсток', instr: 'перекрёстком', prep: 'перекрёстке' },
    plCases: { nom: 'перекрёстки', gen: 'перекрёстков', dat: 'перекрёсткам', acc: 'перекрёстки', instr: 'перекрёстками', prep: 'перекрёстках' },
    ruAccent: 'перекрёсток',
  }), 'перекрёсток'),
  acc(n('n-peshehod', 'пешеход', 'el peatón', 'm', 71, 'person', {
    animate: true,
    sgCases: { gen: 'пешехода', dat: 'пешеходу', acc: 'пешехода', instr: 'пешеходом', prep: 'пешеходе' },
    plCases: { nom: 'пешеходы', gen: 'пешеходов', dat: 'пешеходам', acc: 'пешеходов', instr: 'пешеходами', prep: 'пешеходах' },
    ruAccent: 'пешехо́д',
  }), 'пешехо́д'),
  acc(n('n-shosse', 'шоссе', 'la carretera', 'n', 71, 'place', { singularOnly: true, ruAccent: 'шоссе́' }), 'шоссе́'),
  acc(n('n-probka', 'пробка', 'el tapón (atasco)', 'f', 71, 'abstract', { ruAccent: 'про́бка' }), 'про́бка'),
  acc(n('n-avariya', 'авария', 'el accidente', 'f', 71, 'abstract', { ruAccent: 'ава́рия' }), 'ава́рия'),
]

// ============================================================
// Урок 72: техника и связь — У меня есть наушники,
// Экран большой
// ============================================================
export const TECH2: Word[] = [
  acc(n('n-zvonok', 'звонок', 'la llamada', 'm', 72, 'thing', {
    sgCases: { gen: 'звонка́', dat: 'звонку́', acc: 'звонок', instr: 'звонко́м', prep: 'звонке́' },
    plCases: { nom: 'звонки́', gen: 'звонко́в', dat: 'звонка́м', acc: 'звонки́', instr: 'звонка́ми', prep: 'звонка́х' },
    ruAccent: 'звоно́к',
  }), 'звоно́к'),
  acc(n('n-zaryadka', 'зарядка', 'el cargador', 'f', 72, 'thing', { singularOnly: true, ruAccent: 'заря́дка' }), 'заря́дка'),
  acc(n('n-naushniki', 'наушники', 'los auriculares', 'm', 72, 'thing', {
    pluralOnly: true,
    plCases: { nom: 'нау́шники', gen: 'нау́шников', dat: 'нау́шникам', acc: 'нау́шники', instr: 'нау́шниками', prep: 'нау́шниках' },
    ruAccent: 'нау́шники',
  }), 'нау́шники'),
  acc(n('n-ekran', 'экран', 'la pantalla', 'm', 72, 'thing', {
    sgCases: { gen: 'экрана', dat: 'экрану', acc: 'экран', instr: 'экраном', prep: 'экране' },
    plCases: { nom: 'экраны', gen: 'экранов', dat: 'экранам', acc: 'экраны', instr: 'экранами', prep: 'экранах' },
    ruAccent: 'экра́н',
  }), 'экра́н'),
  acc(n('n-klaviatura', 'клавиатура', 'el teclado', 'f', 72, 'thing', { ruAccent: 'клавиату́ра' }), 'клавиату́ра'),
  acc(n('n-mysh', 'мышь', 'el ratón', 'f', 72, 'thing', { animate: false, ruAccent: 'мышь' }), 'мышь'),
]

// ============================================================
// Урок 73: внешность и характер II — Он молодой,
// Она весёлая
// ============================================================
export const APPEARANCE2: Word[] = [
  acc(a('a-vysokyy', 'высокий', 'alto', 73, 'alta', { ruAccent: 'высо́кий' }), 'высо́кий'),
  acc(a('a-nizkiy', 'низкий', 'bajo', 73, 'baja', { ruAccent: 'ни́зкий' }), 'ни́зкий'),
  acc(a('a-molodoy', 'молодой', 'joven', 73, 'joven', { ruAccent: 'молодо́й' }), 'молодо́й'),
  acc(a('a-sedoy', 'седой', 'canoso', 73, 'canosa', { ruAccent: 'седо́й' }), 'седо́й'),
  acc(a('a-veselyy', 'весёлый', 'alegre', 73, 'alegre', { ruAccent: 'весёлый' }), 'весёлый'),
  acc(a('a-skromnyy', 'скромный', 'modesto', 73, 'modesta', { ruAccent: 'скро́мный' }), 'скро́мный'),
  acc(a('a-modnyy', 'модный', 'de moda', 73, undefined, { ruAccent: 'мо́дный' }), 'мо́дный'),
]

// ============================================================
// Урок 74: тело III — У меня болит зуб (зуб уже есть),
// Лоб, язык, ноготь
// ============================================================
export const BODY3: Word[] = [
  // щека́ — ударение на последний слог (пользователь: слова «щёка» нет,
  // есть «щека» [sh'iká]; мн.ч. щёки/щёк/щёкам — «ё» всегда ударная)
  acc(n('n-sheka', 'щека', 'la mejilla', 'f', 74, 'body', {
    sgCases: { gen: 'щеки́', dat: 'щеке́', acc: 'щёку', instr: 'щеко́й', prep: 'щеке́' },
    plCases: { nom: 'щёки', gen: 'щёк', dat: 'щёкам', acc: 'щёки', instr: 'щёками', prep: 'щёках' },
    ruAccent: 'щека́',
  }), 'щека́'),
  acc(n('n-lob', 'лоб', 'la frente', 'm', 74, 'body', {
    sgCases: { gen: 'лба', dat: 'лбу', acc: 'лоб', instr: 'лбом', prep: 'лбу' },
    plCases: { nom: 'лбы', gen: 'лбов', dat: 'лбам', acc: 'лбы', instr: 'лбами', prep: 'лбах' },
    ruAccent: 'лоб',
  }), 'лоб'),
  acc(n('n-yazyk', 'язык', 'la lengua', 'm', 74, 'body', {
    sgCases: { gen: 'языка́', dat: 'языку́', acc: 'язык', instr: 'языко́м', prep: 'языке́' },
    plCases: { nom: 'языки́', gen: 'языко́в', dat: 'языка́м', acc: 'языки́', instr: 'языка́ми', prep: 'языка́х' },
    ruAccent: 'язы́к',
  }), 'язы́к'),
  acc(n('n-nogot', 'ноготь', 'la uña', 'm', 74, 'body', {
    sgCases: { gen: 'но́гтя', dat: 'но́гтю', acc: 'но́готь', instr: 'но́гтем', prep: 'но́гте' },
    plCases: { nom: 'но́гти', gen: 'но́гтей', dat: 'но́гтям', acc: 'но́гти', instr: 'но́гтями', prep: 'но́гтях' },
    ruAccent: 'но́готь',
  }), 'но́готь'),
  acc(n('n-kost', 'кость', 'el hueso', 'f', 74, 'body', {
    sgCases: { gen: 'кости', dat: 'кости', acc: 'кость', instr: 'костью', prep: 'кости' },
    plCases: { nom: 'кости', gen: 'костей', dat: 'костям', acc: 'кости', instr: 'костями', prep: 'костях' },
    ruAccent: 'кость',
  }), 'кость'),
  acc(n('n-myshca', 'мышца', 'el músculo', 'f', 74, 'body', {
    sgCases: { gen: 'мы́шцы', dat: 'мы́шце', acc: 'мы́шцу', instr: 'мы́шцей', prep: 'мы́шце' },
    plCases: { nom: 'мы́шцы', gen: 'мы́шц', dat: 'мы́шцам', acc: 'мы́шцы', instr: 'мы́шцами', prep: 'мы́шцах' },
    ruAccent: 'мы́шца',
  }), 'мы́шца'),
  acc(n('n-legkie', 'лёгкие', 'los pulmones', 'n', 74, 'body', {
    pluralOnly: true,
    plCases: { nom: 'лёгкие', gen: 'лёгких', dat: 'лёгким', acc: 'лёгкие', instr: 'лёгкими', prep: 'лёгких' },
    ruAccent: 'лёгкие',
  }), 'лёгкие'),
]

// ============================================================
// Урок 75: домашние дела и глаголы V — Я глажу рубашку,
// Он обещает помочь
// ============================================================
export const CHORES2: Word[] = [
  acc(v('v-gladit', 'гладить', 'planchar', 75, {
    forms: { '1s': 'глажу', '2s': 'гладишь', '3s': 'гладит', '1p': 'гладим', '2p': 'гладите', '3p': 'гладят' },
    formsAccent: { '1s': 'гла́жу', '2s': 'гла́дишь', '3s': 'гла́дит', '1p': 'гла́дим', '2p': 'гла́дите', '3p': 'гла́дят' },
    esForms: forms(['planchо', 'planchas', 'plancha', 'planchamos', 'planchan', 'planchan']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['thing'],
    esInf: 'planchar',
    ruAccent: 'гла́дить',
  }), 'гла́дить'),
  acc(v('v-stirat', 'стирать', 'lavar (la ropa)', 75, {
    forms: { '1s': 'стираю', '2s': 'стираешь', '3s': 'стирает', '1p': 'стираем', '2p': 'стираете', '3p': 'стирают' },
    formsAccent: { '1s': 'стира́ю', '2s': 'стира́ешь', '3s': 'стира́ет', '1p': 'стира́ем', '2p': 'стира́ете', '3p': 'стира́ют' },
    esForms: forms(['lavo', 'lavas', 'lava', 'lavamos', 'lavan', 'lavan']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['thing'],
    esInf: 'lavar',
    ruAccent: 'стира́ть',
  }), 'стира́ть'),
  acc(v('v-veshat', 'вешать', 'colgar', 75, {
    forms: { '1s': 'вешаю', '2s': 'вешаешь', '3s': 'вешает', '1p': 'вешаем', '2p': 'вешаете', '3p': 'вешают' },
    formsAccent: { '1s': 'ве́шаю', '2s': 'ве́шаешь', '3s': 'ве́шает', '1p': 'ве́шаем', '2p': 'ве́шаете', '3p': 'ве́шают' },
    esForms: forms(['cuelgo', 'cuelgas', 'cuelga', 'colgamos', 'cuelgan', 'cuelgan']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['thing'],
    esInf: 'colgar',
    ruAccent: 'ве́шать',
  }), 'ве́шать'),
  acc(v('v-podmetat', 'подметать', 'barrer', 75, {
    forms: { '1s': 'подметаю', '2s': 'подметаешь', '3s': 'подметает', '1p': 'подметаем', '2p': 'подметаете', '3p': 'подметают' },
    formsAccent: { '1s': 'подмета́ю', '2s': 'подмета́ешь', '3s': 'подмета́ет', '1p': 'подмета́ем', '2p': 'подмета́ете', '3p': 'подмета́ют' },
    esForms: forms(['barro', 'barres', 'barre', 'barremos', 'barren', 'barren']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['place'],
    esInf: 'barrer',
    ruAccent: 'подмета́ть',
  }), 'подмета́ть'),
  acc(v('v-polivat', 'поливать', 'regar', 75, {
    forms: { '1s': 'поливаю', '2s': 'поливаешь', '3s': 'поливает', '1p': 'поливаем', '2p': 'поливаете', '3p': 'поливают' },
    formsAccent: { '1s': 'полива́ю', '2s': 'полива́ешь', '3s': 'полива́ет', '1p': 'полива́ем', '2p': 'полива́ете', '3p': 'полива́ют' },
    esForms: forms(['riego', 'riegas', 'riega', 'regamos', 'riegan', 'riegan']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['thing'],
    esInf: 'regar',
    ruAccent: 'полива́ть',
  }), 'полива́ть'),
  acc(v('v-shit', 'шить', 'coser', 75, {
    forms: { '1s': 'шью', '2s': 'шьёшь', '3s': 'шьёт', '1p': 'шьём', '2p': 'шьёте', '3p': 'шьют' },
    formsAccent: { '1s': 'шью', '2s': 'шьёшь', '3s': 'шьёт', '1p': 'шьём', '2p': 'шьёте', '3p': 'шью́т' },
    esForms: forms(['coso', 'coses', 'cose', 'cosemos', 'cosen', 'cosen']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['thing'],
    esInf: 'coser',
    ruAccent: 'ши́ть',
  }), 'ши́ть'),
  acc(v('v-vyazat', 'вязать', 'tejer', 75, {
    forms: { '1s': 'вяжу', '2s': 'вяжешь', '3s': 'вяжет', '1p': 'вяжем', '2p': 'вяжете', '3p': 'вяжут' },
    formsAccent: { '1s': 'вя́жу', '2s': 'вя́жешь', '3s': 'вя́жет', '1p': 'вя́жем', '2p': 'вя́жете', '3p': 'вя́жут' },
    esForms: forms(['tejo', 'tejes', 'teje', 'tejemos', 'tejen', 'tejen']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['thing'],
    esInf: 'tejer',
    ruAccent: 'вя́зать',
  }), 'вя́зать'),
  acc(v('v-pokazyvat', 'показывать', 'mostrar', 75, {
    forms: { '1s': 'показываю', '2s': 'показываешь', '3s': 'показывает', '1p': 'показываем', '2p': 'показываете', '3p': 'показывают' },
    formsAccent: { '1s': 'пока́зываю', '2s': 'пока́зываешь', '3s': 'пока́зывает', '1p': 'пока́зываем', '2p': 'пока́зываете', '3p': 'пока́зывают' },
    esForms: forms(['muestro', 'muestras', 'muestra', 'mostramos', 'muestran', 'muestran']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['thing', 'place'],
    esInf: 'mostrar',
    ruAccent: 'пока́зывать',
  }), 'пока́зывать'),
  acc(v('v-nahodit', 'находить', 'encontrar', 75, {
    forms: { '1s': 'нахожу', '2s': 'находишь', '3s': 'находит', '1p': 'находим', '2p': 'находите', '3p': 'находят' },
    formsAccent: { '1s': 'нахожу́', '2s': 'на́ходишь', '3s': 'на́ходит', '1p': 'на́ходим', '2p': 'на́ходите', '3p': 'на́ходят' },
    esForms: forms(['encuentro', 'encuentras', 'encuentra', 'encontramos', 'encuentran', 'encuentran']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['thing'],
    esInf: 'encontrar',
    ruAccent: 'находи́ть',
  }), 'находи́ть'),
  acc(v('v-pryat', 'прятать', 'esconder', 75, {
    forms: { '1s': 'прячу', '2s': 'прячешь', '3s': 'прячет', '1p': 'прячем', '2p': 'прячете', '3p': 'прячут' },
    formsAccent: { '1s': 'пря́чу', '2s': 'пря́чешь', '3s': 'пря́чет', '1p': 'пря́чем', '2p': 'пря́чете', '3p': 'пря́чут' },
    esForms: forms(['escondo', 'escondes', 'esconde', 'escondemos', 'esconden', 'esconden']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['thing'],
    esInf: 'esconder',
    ruAccent: 'пря́тать',
  }), 'пря́тать'),
  acc(v('v-brosat', 'бросать', 'tirar', 75, {
    forms: { '1s': 'бросаю', '2s': 'бросаешь', '3s': 'бросает', '1p': 'бросаем', '2p': 'бросаете', '3p': 'бросают' },
    formsAccent: { '1s': 'броса́ю', '2s': 'броса́ешь', '3s': 'броса́ет', '1p': 'броса́ем', '2p': 'броса́ете', '3p': 'броса́ют' },
    esForms: forms(['tiro', 'tiras', 'tira', 'tiramos', 'tiran', 'tiran']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['thing'],
    esInf: 'tirar',
    ruAccent: 'броса́ть',
  }), 'броса́ть'),
  acc(v('v-obeschatsya', 'обещать', 'prometer', 75, {
    forms: { '1s': 'обещаю', '2s': 'обещаешь', '3s': 'обещает', '1p': 'обещаем', '2p': 'обещаете', '3p': 'обещают' },
    formsAccent: { '1s': 'обеща́ю', '2s': 'обеща́ешь', '3s': 'обеща́ет', '1p': 'обеща́ем', '2p': 'обеща́ете', '3p': 'обеща́ют' },
    esForms: forms(['prometo', 'prometes', 'promete', 'prometemos', 'prometen', 'prometen']),
    aspect: 'imp',
    esInf: 'prometer',
    ruAccent: 'обеща́ть',
  }), 'обеща́ть'),
  acc(v('v-sovetovat', 'советовать', 'aconsejar', 75, {
    forms: { '1s': 'советую', '2s': 'советуешь', '3s': 'советует', '1p': 'советуете', '2p': 'советуете', '3p': 'советуют' },
    formsAccent: { '1s': 'сове́тую', '2s': 'сове́туешь', '3s': 'сове́тует', '1p': 'сове́туете', '2p': 'сове́туете', '3p': 'сове́туют' },
    esForms: forms(['aconsejo', 'aconsejas', 'aconseja', 'aconsejamos', 'aconsejan', 'aconsejan']),
    aspect: 'imp',
    esInf: 'aconsejar',
    ruAccent: 'сове́товать',
  }), 'сове́товать'),
  acc(v('v-zakanchivat', 'заканчивать', 'terminar', 75, {
    forms: { '1s': 'заканчиваю', '2s': 'заканчиваешь', '3s': 'заканчивает', '1p': 'заканчиваем', '2p': 'заканчиваете', '3p': 'заканчивают' },
    formsAccent: { '1s': 'заканчива́ю', '2s': 'заканчива́ешь', '3s': 'заканчива́ет', '1p': 'заканчива́ем', '2p': 'заканчива́ете', '3p': 'заканчива́ют' },
    esForms: forms(['termino', 'terminas', 'termina', 'terminamos', 'terminan', 'terminan']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['thing', 'abstract'],
    esInf: 'terminar',
    ruAccent: 'заканчива́ть',
  }), 'заканчива́ть'),
]
