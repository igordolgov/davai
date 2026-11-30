// ============================================================
// shared/data/words/nouns.ts — существительные.
// Головное слово — русское; es — испанский глосс с артиклем.
// Нерегулярные падежи — в sgCases/plCases; ударение — ruAccent.
// ============================================================

import type { NounClass, Word } from '../../types'
import { n, acc } from './helpers'

// --- семья (урок 3) ---
export const NOUNS_FAMILY: Word[] = [
  acc(n('n-semya', 'семья', 'la familia', 'f', 3, 'family', { ruAccent: 'семья́' }), 'семья́'),
  acc(n('n-mama', 'мама', 'la mamá', 'f', 3, 'family', { ruAccent: 'ма́ма' }), 'ма́ма'),
  n('n-papa', 'папа', 'el papá', 'm', 3, 'family', { ruAccent: 'па́па' }),
  acc(n('n-mat', 'мать', 'la madre', 'f', 3, 'family', {
    sgCases: { gen: 'матери', dat: 'матери', acc: 'мать', instr: 'матерью', prep: 'матери' },
    plCases: { nom: 'матери', gen: 'матерей', dat: 'матерям', acc: 'матерей', instr: 'матерями', prep: 'матерях' },
    ruAccent: 'мать',
  }), 'мать'),
  acc(n('n-otets', 'отец', 'el padre', 'm', 3, 'family', {
    plCases: { nom: 'отцы', gen: 'отцов', dat: 'отцам', acc: 'отцов', instr: 'отцами', prep: 'отцах' },
    ruAccent: 'оте́ц',
  }), 'оте́ц'),
  acc(n('n-brat', 'брат', 'el hermano', 'm', 3, 'family', {
    plCases: { nom: 'братья', gen: 'братьев', dat: 'братьям', acc: 'братьев', instr: 'братьями', prep: 'братьях' },
    ruAccent: 'брат',
  }), 'брат'),
  acc(n('n-sestra', 'сестра', 'la hermana', 'f', 3, 'family', {
    plCases: { nom: 'сёстры', gen: 'сестёр', dat: 'сёстрам', acc: 'сестёр', instr: 'сёстрами', prep: 'сёстрах' },
    ruAccent: 'сестра́',
  }), 'сестра́'),
  acc(n('n-syn', 'сын', 'el hijo', 'm', 3, 'family', {
    plCases: { nom: 'сыновья', gen: 'сыновей', dat: 'сыновьям', acc: 'сыновей', instr: 'сыновьями', prep: 'сыновьях' },
    ruAccent: 'сын',
  }), 'сын'),
  acc(n('n-doch', 'дочь', 'la hija', 'f', 3, 'family', {
    sgCases: { gen: 'дочери', dat: 'дочери', acc: 'дочь', instr: 'дочерью', prep: 'дочери' },
    plCases: { nom: 'дочери', gen: 'дочерей', dat: 'дочерям', acc: 'дочерей', instr: 'дочерями', prep: 'дочерях' },
    ruAccent: 'до́чь',
  }), 'до́чь'),
  acc(n('n-zhena', 'жена', 'la esposa', 'f', 3, 'family', {
    plCases: { nom: 'жёны', gen: 'жён', dat: 'жёнам', acc: 'жён', instr: 'жёнами', prep: 'жёнах' },
    ruAccent: 'жена́',
  }), 'жена́'),
  acc(n('n-muzh', 'муж', 'el esposo', 'm', 3, 'family', {
    plCases: { nom: 'мужья', gen: 'мужей', dat: 'мужьям', acc: 'мужей', instr: 'мужьями', prep: 'мужьях' },
    ruAccent: 'муж',
  }), 'муж'),
  acc(n('n-rebenok', 'ребёнок', 'el niño / la niña', 'm', 3, 'family', {
    animate: true,
    plCases: { nom: 'дети', gen: 'детей', dat: 'детям', acc: 'детей', instr: 'детьми', prep: 'детях' },
    ruAccent: 'ребёнок',
  }), 'ребёнок'),
  acc(n('n-drug', 'друг', 'el amigo', 'm', 3, 'family', {
    plCases: { nom: 'друзья', gen: 'друзей', dat: 'друзьям', acc: 'друзей', instr: 'друзьями', prep: 'друзьях' },
    ruAccent: 'друг',
  }), 'друг'),
  acc(n('n-podruga', 'подруга', 'la amiga', 'f', 3, 'family', { ruAccent: 'подру́га' }), 'подру́га'),
]

// --- люди и профессии (урок 4) ---
export const NOUNS_PEOPLE: Word[] = [
  acc(n('n-chelovek', 'человек', 'la persona', 'm', 4, 'person', {
    animate: true,
    plCases: { nom: 'люди', gen: 'людей', dat: 'людям', acc: 'людей', instr: 'людьми', prep: 'людях' },
    ruAccent: 'челове́к',
  }), 'челове́к'),
  acc(n('n-muzhchina', 'мужчина', 'el hombre', 'm', 4, 'person', { ruAccent: 'мужчи́на' }), 'мужчи́на'),
  acc(n('n-zhenshchina', 'женщина', 'la mujer', 'f', 4, 'person', { ruAccent: 'же́нщина' }), 'же́нщина'),
  acc(n('n-student', 'студент', 'el estudiante', 'm', 4, 'person', { ruAccent: 'студе́нт' }), 'студе́нт'),
  acc(n('n-studentka', 'студентка', 'la estudiante', 'f', 4, 'person', { ruAccent: 'студе́нтка' }), 'студе́нтка'),
  acc(n('n-vrach', 'врач', 'el médico', 'm', 4, 'person', { ruAccent: 'врач' }), 'врач'),
  acc(n('n-uchitel', 'учитель', 'el maestro', 'm', 4, 'person', { ruAccent: 'учи́тель' }), 'учи́тель'),
  acc(n('n-uchitelnitsa', 'учительница', 'la maestra', 'f', 4, 'person', { ruAccent: 'учи́тельница' }), 'учи́тельница'),
  acc(n('n-kubinets', 'кубинец', 'el cubano', 'm', 4, 'person', { ruAccent: 'куби́нец' }), 'куби́нец'),
  acc(n('n-kubinka', 'кубинка', 'la cubana', 'f', 4, 'person', { ruAccent: 'куби́нка' }), 'куби́нка'),
  n('n-russkiy', 'русский', 'el ruso', 'm', 4, 'person', {
    sgCases: { gen: 'русского', dat: 'русскому', acc: 'русского', instr: 'русским', prep: 'русском' },
    plCases: { nom: 'русские', gen: 'русских', dat: 'русским', acc: 'русских', instr: 'русскими', prep: 'русских' },
    ruAccent: 'ру́сский',
  }),
  n('n-russkaya', 'русская', 'la rusa', 'f', 4, 'person', {
    sgCases: { gen: 'русской', dat: 'русской', acc: 'русскую', instr: 'русской', prep: 'русской' },
    plCases: { nom: 'русские', gen: 'русских', dat: 'русским', acc: 'русских', instr: 'русскими', prep: 'русских' },
    ruAccent: 'ру́сская',
  }),
]

// --- еда и напитки (урок 5) ---
export const NOUNS_FOOD: Word[] = [
  acc(n('n-khleb', 'хлеб', 'el pan', 'm', 5, 'food', { singularOnly: true, ruAccent: 'хлеб' }), 'хлеб'),
  acc(n('n-voda', 'вода', 'el agua', 'f', 5, 'drink', { esGen: 'f',
    singularOnly: true,
    esHint: 'agua — femenino: «el agua», pero agua fresca',
    plCases: { nom: 'воды', gen: 'вод', dat: 'водам', acc: 'воды', instr: 'водами', prep: 'водах' },
    ruAccent: 'вода́',
  }), 'вода́'),
  acc(n('n-moloko', 'молоко', 'la leche', 'n', 5, 'drink', { singularOnly: true, ruAccent: 'молоко́' }), 'молоко́'),
  acc(n('n-kofe', 'кофе', 'el café', 'm', 5, 'drink', {
    singularOnly: true,
    sgCases: { gen: 'кофе', dat: 'кофе', acc: 'кофе', instr: 'кофе', prep: 'кофе' },
    plCases: { nom: 'кофе', gen: 'кофе', dat: 'кофе', acc: 'кофе', instr: 'кофе', prep: 'кофе' },
    esHint: 'en ruso «кофе» no se declina: quiero café, sin café',
    ruAccent: 'ко́фе',
  }), 'ко́фе'),
  acc(n('n-chay', 'чай', 'el té', 'm', 5, 'drink', { singularOnly: true, ruAccent: 'чай' }), 'чай'),
  acc(n('n-sakhar', 'сахар', 'el azúcar', 'm', 5, 'food', { singularOnly: true, ruAccent: 'са́хар' }), 'са́хар'),
  acc(n('n-sol', 'соль', 'la sal', 'f', 5, 'food', {
    singularOnly: true,
    plCases: { nom: 'соли', gen: 'солей', dat: 'солям', acc: 'соли', instr: 'солями', prep: 'солях' },
    ruAccent: 'соль',
  }), 'соль'),
  acc(n('n-sup', 'суп', 'la sopa', 'm', 5, 'food', { ruAccent: 'суп' }), 'суп'),
  acc(n('n-myaso', 'мясо', 'la carne', 'n', 5, 'food', { singularOnly: true, ruAccent: 'мя́со' }), 'мя́со'),
  acc(n('n-ryba', 'рыба', 'el pescado', 'f', 5, 'food', { ruAccent: 'ры́ба' }), 'ры́ба'),
  acc(n('n-syr', 'сыр', 'el queso', 'm', 5, 'food', { ruAccent: 'сыр' }), 'сыр'),
  acc(n('n-yaytso', 'яйцо', 'el huevo', 'n', 5, 'food', {
    plCases: { nom: 'яйца', gen: 'яиц', dat: 'яйцам', acc: 'яйца', instr: 'яйцами', prep: 'яйцах' },
    ruAccent: 'яйцо́',
  }), 'яйцо́'),
  acc(n('n-yabloko', 'яблоко', 'la manzana', 'n', 5, 'food', {
    plCases: { nom: 'яблоки', gen: 'яблок', dat: 'яблокам', acc: 'яблоки', instr: 'яблоками', prep: 'яблоках' },
    ruAccent: 'я́блоко',
  }), 'я́блоко'),
  acc(n('n-frukt', 'фрукт', 'la fruta', 'm', 5, 'food', {
    plCases: { nom: 'фрукты', gen: 'фруктов', dat: 'фруктам', acc: 'фрукты', instr: 'фруктами', prep: 'фруктах' },
    ruAccent: 'фру́кт',
  }), 'фру́кт'),
  acc(n('n-ris', 'рис', 'el arroz', 'm', 5, 'food', { singularOnly: true, ruAccent: 'рис' }), 'рис'),
  acc(n('n-kuritsa', 'курица', 'el pollo', 'f', 5, 'food', { ruAccent: 'ку́рица' }), 'ку́рица'),
  acc(n('n-maslo', 'масло', 'la mantequilla', 'n', 5, 'food', { singularOnly: true, ruAccent: 'ма́сло' }), 'ма́сло'),
]

// --- город и места (урок 7) ---
export const NOUNS_PLACES: Word[] = [
  acc(n('n-dom', 'дом', 'la casa', 'm', 7, 'place', {
    plCases: { nom: 'дома', gen: 'домов', dat: 'домам', acc: 'дома', instr: 'домами', prep: 'домах' },
    ruAccent: 'дом',
  }), 'дом'),
  acc(n('n-rabota', 'работа', 'el trabajo', 'f', 7, 'place', { singularOnly: true, ruAccent: 'рабо́та' }), 'рабо́та'),
  acc(n('n-shkola', 'школа', 'la escuela', 'f', 7, 'place', { ruAccent: 'шко́ла' }), 'шко́ла'),
  acc(n('n-magazin', 'магазин', 'la tienda', 'm', 7, 'place', { ruAccent: 'магази́н' }), 'магази́н'),
  acc(n('n-restoran', 'ресторан', 'el restaurante', 'm', 7, 'place', { ruAccent: 'рестора́н' }), 'рестора́н'),
  acc(n('n-gorod', 'город', 'la ciudad', 'm', 7, 'place', {
    plCases: { nom: 'города', gen: 'городов', dat: 'городам', acc: 'города', instr: 'городами', prep: 'городах' },
    ruAccent: 'го́род',
  }), 'го́род'),
  acc(n('n-ulitsa', 'улица', 'la calle', 'f', 7, 'place', { ruAccent: 'у́лица' }), 'у́лица'),
  acc(n('n-park', 'парк', 'el parque', 'm', 7, 'place', { ruAccent: 'парк' }), 'парк'),
  acc(n('n-bolnitsa', 'больница', 'el hospital', 'f', 7, 'place', { ruAccent: 'больни́ца' }), 'больни́ца'),
  acc(n('n-kafe', 'кафе', 'el café (bar)', 'n', 7, 'place', {
    singularOnly: true,
    sgCases: { gen: 'кафе', dat: 'кафе', acc: 'кафе', instr: 'кафе', prep: 'кафе' },
    plCases: { nom: 'кафе', gen: 'кафе', dat: 'кафе', acc: 'кафе', instr: 'кафе', prep: 'кафе' },
    esHint: '«кафе» — no se declina: en el café = «в кафе»',
    ruAccent: 'кафе́',
  }), 'кафе́'),
]

// --- время (урок 10) ---
export const NOUNS_TIME: Word[] = [
  acc(n('n-vremya', 'время', 'el tiempo', 'n', 10, 'time', {
    singularOnly: true,
    sgCases: { gen: 'времени', dat: 'времени', acc: 'время', instr: 'временем', prep: 'времени' },
    plCases: { nom: 'времена', gen: 'времён', dat: 'временам', acc: 'времена', instr: 'временами', prep: 'временах' },
    ruAccent: 'вре́мя',
  }), 'вре́мя'),
  acc(n('n-den', 'день', 'el día', 'm', 10, 'time', {
    sgCases: { gen: 'дня', dat: 'дню', acc: 'день', instr: 'днём', prep: 'дне' },
    plCases: { nom: 'дни', gen: 'дней', dat: 'дням', acc: 'дни', instr: 'днями', prep: 'днях' },
    ruAccent: 'день',
  }), 'день'),
  acc(n('n-noch', 'ночь', 'la noche', 'f', 10, 'time', {
    singularOnly: true,
    plCases: { nom: 'ночи', gen: 'ночей', dat: 'ночам', acc: 'ночи', instr: 'ночами', prep: 'ночах' },
    ruAccent: 'ночь',
  }), 'ночь'),
  acc(n('n-utro', 'утро', 'la mañana', 'n', 10, 'time', {
    plCases: { nom: 'утра', gen: 'утр', dat: 'утрам', acc: 'утра', instr: 'утрами', prep: 'утрах' },
    ruAccent: 'у́тро',
  }), 'у́тро'),
  acc(n('n-vecher', 'вечер', 'la tarde', 'm', 10, 'time', {
    plCases: { nom: 'вечера', gen: 'вечеров', dat: 'вечерам', acc: 'вечера', instr: 'вечерами', prep: 'вечерах' },
    ruAccent: 'ве́чер',
  }), 'ве́чер'),
  acc(n('n-nedelya', 'неделя', 'la semana', 'f', 10, 'time', { ruAccent: 'неде́ля' }), 'неде́ля'),
  acc(n('n-mesyats', 'месяц', 'el mes', 'm', 10, 'time', { ruAccent: 'ме́сяц' }), 'ме́сяц'),
  acc(n('n-chas', 'час', 'la hora', 'm', 10, 'time', { ruAccent: 'час' }), 'час'),
  acc(n('n-minuta', 'минута', 'el minuto', 'f', 10, 'time', { ruAccent: 'мину́та' }), 'мину́та'),
  acc(n('n-god', 'год', 'el año', 'm', 10, 'time', {
    plCases: { nom: 'года', gen: 'лет', dat: 'годам', acc: 'года', instr: 'годами', prep: 'годах' },
    ruAccent: 'год',
  }), 'год'),
  acc(n('n-zhizn', 'жизнь', 'la vida', 'f', 10, 'abstract', {
    singularOnly: true,
    plCases: { nom: 'жизни', gen: 'жизней', dat: 'жизням', acc: 'жизни', instr: 'жизнями', prep: 'жизнях' },
    ruAccent: 'жизнь',
  }), 'жизнь'),
]

// --- вещи и предметы (урок 13) ---
export const NOUNS_THINGS: Word[] = [
  acc(n('n-kniga', 'книга', 'el libro', 'f', 13, 'thing', { ruAccent: 'кни́га' }), 'кни́га'),
  acc(n('n-muzyka', 'музыка', 'la música', 'f', 13, 'music', { singularOnly: true, ruAccent: 'му́зыка' }), 'му́зыка'),
  acc(n('n-kino', 'кино', 'el cine', 'n', 13, 'place', {
    singularOnly: true,
    sgCases: { gen: 'кино', dat: 'кино', acc: 'кино', instr: 'кино', prep: 'кино' },
    plCases: { nom: 'кино', gen: 'кино', dat: 'кино', acc: 'кино', instr: 'кино', prep: 'кино' },
    esHint: '«кино» — no se declina: en el cine = «в кино»',
    ruAccent: 'кино́',
  }), 'кино́'),
  acc(n('n-futbol', 'футбол', 'el fútbol', 'm', 13, 'sport', { singularOnly: true, ruAccent: 'футбо́л' }), 'футбо́л'),
  acc(n('n-sport', 'спорт', 'el deporte', 'm', 13, 'sport', { singularOnly: true, ruAccent: 'спорт' }), 'спорт'),
  acc(n('n-pesnya', 'песня', 'la canción', 'f', 13, 'thing', {
    plCases: { nom: 'песни', gen: 'песен', dat: 'песням', acc: 'песни', instr: 'песнями', prep: 'песнях' },
    ruAccent: 'пе́сня',
  }), 'пе́сня'),
  acc(n('n-telefon', 'телефон', 'el teléfono', 'm', 13, 'thing', { ruAccent: 'телефо́н' }), 'телефо́н'),
  acc(n('n-kompyuter', 'компьютер', 'la computadora', 'm', 13, 'thing', { ruAccent: 'компью́тер' }), 'компью́тер'),
  acc(n('n-dengi', 'деньги', 'el dinero', 'f', 13, 'money', {
    pluralOnly: true,
    // «dinero» в испанском не употребляется во мн.ч. как «деньги»
    esInvariable: true,
    plCases: { nom: 'деньги', gen: 'денег', dat: 'деньгам', acc: 'деньги', instr: 'деньгами', prep: 'деньгах' },
    ruAccent: 'де́ньги',
  }), 'де́ньги'),
  acc(n('n-peso', 'песо', 'el peso', 'n', 13, 'money', {
    sgCases: { gen: 'песо', dat: 'песо', acc: 'песо', instr: 'песо', prep: 'песо' },
    plCases: { nom: 'песо', gen: 'песо', dat: 'песо', acc: 'песо', instr: 'песо', prep: 'песо' },
    ruAccent: 'пе́со',
  }), 'пе́со'),
  acc(n('n-rubli', 'рубль', 'el rublo', 'm', 13, 'money', {
    plCases: { nom: 'рубли', gen: 'рублей', dat: 'рублям', acc: 'рубли', instr: 'рублями', prep: 'рублях' },
    ruAccent: 'ру́бль',
  }), 'ру́бль'),
]

// --- кафе и магазин (урок 14) ---
export const NOUNS_CAFE: Word[] = [
  acc(n('n-menu', 'меню', 'el menú', 'n', 14, 'thing', {
    singularOnly: true,
    sgCases: { gen: 'меню', dat: 'меню', acc: 'меню', instr: 'меню', prep: 'меню' },
    plCases: { nom: 'меню', gen: 'меню', dat: 'меню', acc: 'меню', instr: 'меню', prep: 'меню' },
    esHint: '«меню» — neutro en ruso, no se declina',
    ruAccent: 'меню́',
  }), 'меню́'),
  acc(n('n-schet', 'счёт', 'la cuenta', 'm', 14, 'thing', {
    plCases: { nom: 'счета', gen: 'счетов', dat: 'счетам', acc: 'счета', instr: 'счетами', prep: 'счетах' },
    ruAccent: 'счёт',
  }), 'счёт'),
  acc(n('n-chashka', 'чашка', 'la taza', 'f', 14, 'thing', { ruAccent: 'ча́шка' }), 'ча́шка'),
  acc(n('n-stakan', 'стакан', 'el vaso', 'm', 14, 'thing', { ruAccent: 'стака́н' }), 'стака́н'),
  acc(n('n-sumka', 'сумка', 'la bolsa', 'f', 14, 'thing', { ruAccent: 'су́мка' }), 'су́мка'),
]

// --- погода (урок 12) ---
export const NOUNS_WEATHER: Word[] = [
  acc(n('n-pogoda', 'погода', 'el tiempo (clima)', 'f', 12, 'abstract', { singularOnly: true, ruAccent: 'пого́да' }), 'пого́да'),
  acc(n('n-solntse', 'солнце', 'el sol', 'n', 12, 'abstract', { singularOnly: true, ruAccent: 'со́лнце' }), 'со́лнце'),
  acc(n('n-dozhd', 'дождь', 'la lluvia', 'm', 12, 'abstract', {
    singularOnly: true,
    // «дождь» склоняется особняком: дожда́, дождю́, дождём (механика
    // дала бы «дожя»); ударение — NOUN_STRESS в transcription.ts
    sgCases: { gen: 'дожда', dat: 'дождю', acc: 'дождь', instr: 'дождём', prep: 'дожде' },
    ruAccent: 'дождь',
  }), 'дождь'),
  acc(n('n-sneg', 'снег', 'la nieve', 'm', 12, 'abstract', { singularOnly: true, ruAccent: 'снег' }), 'снег'),
  acc(n('n-veter', 'ветер', 'el viento', 'm', 12, 'abstract', {
    singularOnly: true,
    sgCases: { gen: 'ветра', dat: 'ветру', acc: 'ветер', instr: 'ветром', prep: 'ветре' },
    ruAccent: 'ве́тер',
  }), 'ве́тер'),
]

export const NOUNS: Word[] = [
  ...NOUNS_FAMILY,
  ...NOUNS_PEOPLE,
  ...NOUNS_FOOD,
  ...NOUNS_PLACES,
  ...NOUNS_TIME,
  ...NOUNS_THINGS,
  ...NOUNS_WEATHER,
  ...NOUNS_CAFE,
]

export type { NounClass }
