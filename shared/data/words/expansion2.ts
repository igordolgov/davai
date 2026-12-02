// ============================================================
// shared/data/words/expansion2.ts — волна 4 (уроки 42–51):
// добивание CEFR A1–A2 до полного покрытия (зеркало волн 3
// урока 58+ идёт в оба направления: цвета II, здоровье II,
// дом II, город III, еда III, животные II, глаголы III,
// транспорт III, наречия места, misc).
//
// Головное слово — русское, глосс — испанский. Регулярные
// существительные склоняются автоматически (ru-morph.ts);
// вручную — нерегулярные sgCases/plCases и ударение (ruAccent).
// Курируемые списки сочетаемости — shared/phrases/collocations.ts.
// ============================================================

import type { Word } from '../../types'
import { a, acc, adv, n, num, v, forms } from './helpers'

// ============================================================
// Урок 42: цвета II
// ============================================================
export const ADJECTIVES_COLORS2: Word[] = [
  acc(a('a-gris', 'серый', 'gris', 42, 'gris', { ruAccent: 'се́рый' }), 'се́рый'),
  acc(a('a-marron', 'коричневый', 'marrón', 42, 'marrón', { ruAccent: 'кори́чневый' }), 'кори́чневый'),
  acc(a('a-rosa', 'розовый', 'rosa', 42, 'rosa', { ruAccent: 'ро́зовый' }), 'ро́зовый'),
  acc(a('a-naranja', 'оранжевый', 'anaranjado', 42, 'anaranjada', { ruAccent: 'ора́нжевый' }), 'ора́нжевый'),
  acc(a('a-morado', 'фиолетовый', 'morado', 42, 'morada', { ruAccent: 'фиоле́товый' }), 'фиоле́товый'),
]

// ============================================================
// Урок 43: здоровье II — У меня кашель, Мне нужен рецепт
// ============================================================
export const NOUNS_HEALTH2: Word[] = [
  acc(n('n-resfriado', 'простуда', 'el resfriado', 'f', 43, 'abstract', { singularOnly: true, ruAccent: 'просту́да' }), 'просту́да'),
  acc(n('n-gripe', 'грипп', 'la gripe', 'm', 43, 'abstract', { singularOnly: true, ruAccent: 'грипп' }), 'грипп'),
  acc(n('n-tos', 'кашель', 'la tos', 'm', 43, 'abstract', { singularOnly: true, ruAccent: 'ка́шель' }), 'ка́шель'),
  acc(n('n-pastilla', 'таблетка', 'la pastilla', 'f', 43, 'thing', {
    ruAccent: 'табле́тка',
    plCases: { nom: 'таблетки', gen: 'таблеток', dat: 'таблеткам', acc: 'таблетки', instr: 'таблетками', prep: 'таблетках' },
  }), 'табле́тка'),
  acc(n('n-receta', 'рецепт', 'la receta', 'm', 43, 'thing', { ruAccent: 'реце́пт' }), 'реце́пт'),
  acc(n('n-cita', 'запись', 'la cita', 'f', 43, 'abstract', { ruAccent: 'за́пись' }), 'за́пись'),
  acc(n('n-piel', 'кожа', 'la piel', 'f', 43, 'body', { ruAccent: 'ко́жа' }), 'ко́жа'),
  acc(n('n-labio', 'губа', 'el labio', 'f', 43, 'body', { ruAccent: 'губа́' }), 'губа́'),
]

// ============================================================
// Урок 44: дом II — Кухня чистая, Диван старый (чашка/стакан — урок 22)
// + свойства предметов: Диван удобный, Полотенце мокрое
// ============================================================
export const ADJECTIVES_PROPS: Word[] = [
  acc(a('a-comodo', 'удобный', 'cómodo', 44, 'cómoda', { ruAccent: 'у́добный' }), 'у́добный'),
  acc(a('a-seco', 'сухой', 'seco', 44, 'seca', { ruAccent: 'сухо́й' }), 'сухо́й'),
  acc(a('a-mojado', 'мокрый', 'mojado', 44, 'mojada', { ruAccent: 'мо́крый' }), 'мо́крый'),
  acc(a('a-pesado', 'тяжёлый', 'pesado', 44, 'pesada', { ruAccent: 'тяжёлый' }), 'тяжёлый'),
  acc(a('a-ligero', 'лёгкий', 'ligero', 44, 'ligera', { ruAccent: 'лёгкий' }), 'лёгкий'),
]

export const NOUNS_HOUSE2: Word[] = [
  acc(n('n-suelo', 'пол', 'el suelo', 'm', 44, 'thing', { singularOnly: true, ruAccent: 'по́л' }), 'по́л'),
  acc(n('n-estufa', 'плита', 'la estufa', 'f', 44, 'thing', { ruAccent: 'плита́' }), 'плита́'),
  acc(n('n-sofa', 'диван', 'el sofá', 'm', 44, 'thing', { ruAccent: 'дива́н' }), 'дива́н'),
  acc(n('n-alfombra', 'ковёр', 'la alfombra', 'm', 44, 'thing', {
    ruAccent: 'ковёр',
    sgCases: { gen: 'ковра', dat: 'ковру', acc: 'ковёр', instr: 'ковром', prep: 'ковре' },
    plCases: { nom: 'ковры', gen: 'ковров', dat: 'коврам', acc: 'ковры', instr: 'коврами', prep: 'коврах' },
  }), 'ковёр'),
  acc(n('n-escalera', 'лестница', 'la escalera', 'f', 44, 'thing', { ruAccent: 'ле́стница' }), 'ле́стница'),
]

// ============================================================
// Урок 45: город III, работа и деньги II — Завод далеко,
// Почта рядом, Совещение в понедельник
// ============================================================
export const NOUNS_CITY3: Word[] = [
  acc(n('n-fabrica', 'завод', 'la fábrica', 'm', 45, 'place', { ruAccent: 'заво́д' }), 'заво́д'),
  acc(n('n-correo', 'почта', 'el correo', 'f', 45, 'place', { ruAccent: 'по́чта' }), 'по́чта'),
  acc(n('n-puente', 'мост', 'el puente', 'm', 45, 'place', { ruAccent: 'мост' }), 'мост'),
  acc(n('n-gasolinera', 'заправка', 'la gasolinera', 'f', 45, 'place', {
    ruAccent: 'запра́вка',
    plCases: { nom: 'заправки', gen: 'заправок', dat: 'заправкам', acc: 'заправки', instr: 'заправками', prep: 'заправках' },
  }), 'запра́вка'),
  acc(n('n-reunion', 'совещание', 'la reunión', 'n', 45, 'abstract', {
    ruAccent: 'совеща́ние',
    plCases: { nom: 'совещания', gen: 'совещаний', dat: 'совещаниям', acc: 'совещания', instr: 'совещаниями', prep: 'совещаниях' },
  }), 'совеща́ние'),
  acc(n('n-moneda', 'монета', 'la moneda', 'f', 45, 'money', { ruAccent: 'моне́та' }), 'моне́та'),
  acc(n('n-tarjeta', 'карточка', 'la tarjeta', 'f', 45, 'thing', {
    ruAccent: 'ка́рточка',
    plCases: { nom: 'карточки', gen: 'карточек', dat: 'карточкам', acc: 'карточки', instr: 'карточками', prep: 'карточках' },
  }), 'ка́рточка'),
]

// ============================================================
// Урок 46: еда III — Мне нравится салат, Я ем фасоль
// ============================================================
export const NOUNS_FOOD3: Word[] = [
  acc(n('n-ensalada', 'салат', 'la ensalada', 'm', 46, 'food', { ruAccent: 'сала́т' }), 'сала́т'),
  acc(n('n-pimiento', 'перец', 'el pimiento', 'm', 46, 'food', { ruAccent: 'пе́рец' }), 'пе́рец'),
  acc(n('n-galleta', 'печенье', 'la galleta', 'n', 46, 'food', {
    ruAccent: 'пе́ченье',
    plCases: { nom: 'печенья', gen: 'печений', dat: 'печеньям', acc: 'печенья', instr: 'печеньями', prep: 'печеньях' },
  }), 'пе́ченье'),
  acc(n('n-maiz', 'кукуруза', 'el maíz', 'f', 46, 'food', { ruAccent: 'кукуру́за' }), 'кукуру́за'),
  acc(n('n-frijol', 'фасоль', 'el frijol', 'f', 46, 'food', {
    ruAccent: 'фасо́ль',
    plCases: { nom: 'фасоли', gen: 'фасолей', dat: 'фасолям', acc: 'фасоли', instr: 'фасолями', prep: 'фасолях' },
  }), 'фасо́ль'),
]

// ============================================================
// Урок 47: животные II и природа II — У меня есть кролик,
// Остров далеко
// ============================================================
export const NOUNS_ANIMALS2: Word[] = [
  acc(n('n-oveja', 'овца', 'la oveja', 'f', 47, 'animal', { animate: true, ruAccent: 'овца́' }), 'овца́'),
  acc(n('n-tortuga', 'черепаха', 'la tortuga', 'f', 47, 'animal', { animate: true, ruAccent: 'черепа́ха' }), 'черепа́ха'),
  acc(n('n-mono', 'обезьяна', 'el mono', 'f', 47, 'animal', { animate: true, ruAccent: 'обезья́на' }), 'обезья́на'),
  acc(n('n-conejo', 'кролик', 'el conejo', 'm', 47, 'animal', { animate: true, ruAccent: 'кро́лик' }), 'кро́лик'),
  acc(n('n-lobo', 'волк', 'el lobo', 'm', 47, 'animal', { animate: true, ruAccent: 'волк' }), 'волк'),
  acc(n('n-planta', 'растение', 'la planta', 'n', 47, 'thing', {
    ruAccent: 'расте́ние',
    plCases: { nom: 'растения', gen: 'растений', dat: 'растениям', acc: 'растения', instr: 'растениями', prep: 'растениях' },
  }), 'расте́ние'),
  acc(n('n-isla', 'остров', 'la isla', 'm', 47, 'place', {
    ruAccent: 'о́стров',
    plCases: { nom: 'острова', gen: 'островов', dat: 'островам', acc: 'острова', instr: 'островами', prep: 'островах' },
  }), 'о́стров'),
]

// ============================================================
// Урок 48: глаголы III — Я вожу машину, Он обнимает сына,
// Я арендую дом
// ============================================================
export const VERBS3: Word[] = [
  acc(v('v-manejar', 'водить', 'manejar', 48, {
    forms: forms(['вожу', 'водишь', 'водит', 'водим', 'водите', 'водят']),
    formsAccent: forms(['вожу́', 'во́дишь', 'во́дит', 'во́дим', 'во́дите', 'во́дят']),
    esForms: forms(['manejo', 'manejas', 'maneja', 'manejamos', 'manejan', 'manejan']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['thing'],
    esInf: 'manejar',
  }, { ruAccent: 'води́ть' }), 'води́ть'),
  acc(v('v-odiar', 'ненавидеть', 'odiar', 48, {
    forms: forms(['ненавижу', 'ненавидишь', 'ненавидит', 'ненавидим', 'ненавидите', 'ненавидят']),
    formsAccent: forms(['ненави́жу', 'ненави́дишь', 'ненави́дит', 'ненави́дим', 'ненави́дите', 'ненави́дят']),
    esForms: forms(['odio', 'odias', 'odia', 'odiamos', 'odian', 'odian']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['food', 'drink', 'person', 'family'],
    esInf: 'odiar',
  }, { ruAccent: 'ненави́деть' }), 'ненави́деть'),
  acc(v('v-sonreir', 'улыбаться', 'sonreír', 48, {
    forms: forms(['улыбаюсь', 'улыбаешься', 'улыбается', 'улыбаемся', 'улыбаетесь', 'улыбаются']),
    formsAccent: forms(['улыба́юсь', 'улыба́ешься', 'улыба́ется', 'улыба́емся', 'улыба́етесь', 'улыба́ются']),
    esForms: forms(['sonrío', 'sonríes', 'sonríe', 'sonreímos', 'sonríen', 'sonríen']),
    aspect: 'imp',
    esInf: 'sonreír',
  }, { ruAccent: 'улыба́ться' }), 'улыба́ться'),
  acc(v('v-besar', 'целовать', 'besar', 48, {
    forms: forms(['целую', 'целуешь', 'целует', 'целуем', 'целуете', 'целуют']),
    formsAccent: forms(['целу́ю', 'целу́ешь', 'целу́ет', 'целу́ем', 'целу́ете', 'целу́ют']),
    esForms: forms(['beso', 'besas', 'besa', 'besamos', 'besan', 'besan']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['person', 'family'],
    esInf: 'besar',
  }, { ruAccent: 'целова́ть' }), 'целова́ть'),
  acc(v('v-abrazar', 'обнимать', 'abrazar', 48, {
    forms: forms(['обнимаю', 'обнимаешь', 'обнимает', 'обнимаем', 'обнимаете', 'обнимают']),
    formsAccent: forms(['обнима́ю', 'обнима́ешь', 'обнима́ет', 'обнима́ем', 'обнима́ете', 'обнима́ют']),
    esForms: forms(['abrazo', 'abrazas', 'abraza', 'abrazamos', 'abrazan', 'abrazan']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['person', 'family'],
    esInf: 'abrazar',
  }, { ruAccent: 'обнима́ть' }), 'обнима́ть'),
  acc(v('v-entrar', 'входить', 'entrar', 48, {
    forms: forms(['вхожу', 'входишь', 'входит', 'входим', 'входите', 'входят']),
    formsAccent: forms(['вхожу́', 'вхо́дишь', 'вхо́дит', 'вхо́дим', 'вхо́дите', 'вхо́дят']),
    esForms: forms(['entro', 'entras', 'entra', 'entramos', 'entran', 'entran']),
    aspect: 'imp',
    esInf: 'entrar',
  }, { ruAccent: 'входи́ть' }), 'входи́ть'),
  acc(v('v-servir', 'служить', 'servir', 48, {
    forms: forms(['служу', 'служишь', 'служит', 'служим', 'служите', 'служат']),
    formsAccent: forms(['служу́', 'слу́жишь', 'слу́жит', 'слу́жим', 'слу́жите', 'слу́жат']),
    esForms: forms(['sirvo', 'sirves', 'sirve', 'servimos', 'sirven', 'sirven']),
    aspect: 'imp',
    esInf: 'servir',
  }, { ruAccent: 'служи́ть' }), 'служи́ть'),
  acc(v('v-alquilar', 'арендовать', 'alquilar', 48, {
    forms: forms(['арендую', 'арендуешь', 'арендует', 'арендуем', 'арендуете', 'арендуют']),
    formsAccent: forms(['аре́ндую', 'аре́ндуешь', 'аре́ндует', 'аре́ндуем', 'аре́ндуете', 'аре́ндуют']),
    esForms: forms(['alquilo', 'alquilas', 'alquila', 'alquilamos', 'alquilan', 'alquilan']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['thing', 'place'],
    esInf: 'alquilar',
  }, { ruAccent: 'арендова́ть' }), 'арендова́ть'),
  acc(v('v-regresar', 'возвращаться', 'regresar', 48, {
    forms: forms(['возвращаюсь', 'возвращаешься', 'возвращается', 'возвращаемся', 'возвращаетесь', 'возвращаются']),
    formsAccent: forms(['возвраща́юсь', 'возвраща́ешься', 'возвраща́ется', 'возвраща́емся', 'возвраща́етесь', 'возвраща́ются']),
    esForms: forms(['regreso', 'regresas', 'regresa', 'regresamos', 'regresan', 'regresan']),
    aspect: 'imp',
    esInf: 'regresar',
  }, { ruAccent: 'возвраща́ться' }), 'возвраща́ться'),
  acc(v('v-invitar', 'приглашать', 'invitar', 48, {
    forms: forms(['приглашаю', 'приглашаешь', 'приглашает', 'приглашаем', 'приглашаете', 'приглашают']),
    formsAccent: forms(['приглаша́ю', 'приглаша́ешь', 'приглаша́ет', 'приглаша́ем', 'приглаша́ете', 'приглаша́ют']),
    esForms: forms(['invito', 'invitas', 'invita', 'invitamos', 'invitan', 'invitan']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['person', 'family'],
    esInf: 'invitar',
  }, { ruAccent: 'приглаша́ть' }), 'приглаша́ть'),
  acc(v('v-ofrecer', 'предлагать', 'ofrecer', 48, {
    forms: forms(['предлагаю', 'предлагаешь', 'предлагает', 'предлагаем', 'предлагаете', 'предлагают']),
    formsAccent: forms(['предла́гаю', 'предла́гаешь', 'предла́гает', 'предла́гаем', 'предла́гаете', 'предла́гают']),
    esForms: forms(['ofrezco', 'ofreces', 'ofrece', 'ofrecemos', 'ofrecen', 'ofrecen']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['food', 'drink', 'thing'],
    esInf: 'ofrecer',
  }, { ruAccent: 'предлага́ть' }), 'предлага́ть'),
]

// ============================================================
// Урок 49: транспорт III и связь — Я еду на машине,
// Где мой фотоаппарат? Я слушаю радио
// ============================================================
export const NOUNS_TRANSPORT3: Word[] = [
  acc(n('n-mashina', 'машина', 'el carro', 'f', 49, 'transport', { ruAccent: 'маши́на' }), 'маши́на'),
  acc(n('n-vuelo', 'рейс', 'el vuelo', 'm', 49, 'abstract', { ruAccent: 'рейс' }), 'рейс'),
  acc(n('n-radio', 'радио', 'la radio', 'n', 49, 'thing', {
    ruAccent: 'ра́дио',
    sgCases: { gen: 'радио', dat: 'радио', acc: 'радио', instr: 'радио', prep: 'радио' },
    plCases: { nom: 'радио', gen: 'радио', dat: 'радио', acc: 'радио', instr: 'радио', prep: 'радио' },
    singularOnly: true,
    esInvariable: true,
  }), 'ра́дио'),
  acc(n('n-video', 'видео', 'el video', 'n', 49, 'thing', {
    ruAccent: 'ви́део',
    sgCases: { gen: 'видео', dat: 'видео', acc: 'видео', instr: 'видео', prep: 'видео' },
    plCases: { nom: 'видео', gen: 'видео', dat: 'видео', acc: 'видео', instr: 'видео', prep: 'видео' },
    singularOnly: true,
    esInvariable: true,
  }), 'ви́део'),
  acc(n('n-piano', 'пианино', 'el piano', 'n', 49, 'music', {
    ruAccent: 'пиани́но',
    sgCases: { gen: 'пианино', dat: 'пианино', acc: 'пианино', instr: 'пианино', prep: 'пианино' },
    plCases: { nom: 'пианино', gen: 'пианино', dat: 'пианино', acc: 'пианино', instr: 'пианино', prep: 'пианино' },
    singularOnly: true,
    esInvariable: true,
  }), 'пиани́но'),
  acc(n('n-camara', 'фотоаппарат', 'la cámara', 'm', 49, 'thing', { ruAccent: 'фотоаппара́т' }), 'фотоаппара́т'),
]

// ============================================================
// Урок 50: наречия места — Наверное да, Кошка наверху,
// Рядом магазин
// ============================================================
export const ADVERBS_PLACE3: Word[] = [
  acc(adv('adv-quizas', 'наверное', 'quizás', 50), 'наве́рное'),
  acc(adv('adv-arriba', 'наверху', 'arriba', 50), 'наверху́'),
  acc(adv('adv-abajo', 'внизу', 'abajo', 50), 'внизу́'),
  acc(adv('adv-delante', 'впереди', 'delante (de)', 50), 'впереди́'),
  acc(adv('adv-detras', 'позади', 'detrás (de)', 50), 'позади́'),
  acc(adv('adv-enfrente', 'напротив', 'enfrente (de)', 50), 'напро́тив'),
  acc(adv('adv-cerca', 'рядом', 'cerca (de)', 50), 'ря́дом'),
]

// ============================================================
// Урок 51: люди, одежда и misc — Юрист работает здесь,
// Сапоги новые, Первый миллион + люди: Он женат, Она холостая
// ============================================================
export const ADJECTIVES_PEOPLE2: Word[] = [
  acc(a('a-sorprendido', 'удивлённый', 'sorprendido', 51, 'sorprendida', { ruAccent: 'удивлённый' }), 'удивлённый'),
  acc(a('a-enamorado', 'влюблённый', 'enamorado', 51, 'enamorada', { ruAccent: 'влюблённый' }), 'влюблённый'),
  acc(a('a-antipatico', 'несимпатичный', 'antipático', 51, 'antipática', { ruAccent: 'несимпати́чный' }), 'несимпати́чный'),
  acc(a('a-casado', 'женатый', 'casado', 51, 'casada', { ruAccent: 'же́натый' }), 'же́натый'),
  acc(a('a-soltero', 'холостой', 'soltero', 51, 'soltera', { ruAccent: 'холосто́й' }), 'холосто́й'),
]

export const NOUNS_MISC2: Word[] = [
  acc(n('n-abogado', 'юрист', 'el abogado', 'm', 51, 'person', { animate: true, ruAccent: 'юри́ст' }), 'юри́ст'),
  acc(n('n-empleado', 'сотрудник', 'el empleado', 'm', 51, 'person', { animate: true, ruAccent: 'сотру́дник' }), 'сотру́дник'),
  acc(n('n-peluquero', 'парикмахер', 'el peluquero', 'm', 51, 'person', { animate: true, ruAccent: 'парикма́хер' }), 'парикма́хер'),
  acc(n('n-chica', 'девушка', 'la chica', 'f', 51, 'person', {
    animate: true,
    ruAccent: 'де́вушка',
    plCases: { nom: 'девушки', gen: 'девушек', dat: 'девушкам', acc: 'девушек', instr: 'девушками', prep: 'девушках' },
  }), 'де́вушка'),
  acc(n('n-leccion', 'урок', 'la lección', 'm', 51, 'abstract', {
    ruAccent: 'уро́к',
    sgCases: { gen: 'урока', dat: 'уроку', acc: 'урок', instr: 'уроком', prep: 'уроке' },
    plCases: { nom: 'уроки', gen: 'уроков', dat: 'урокам', acc: 'уроки', instr: 'уроками', prep: 'уроках' },
  }), 'уро́к'),
  acc(n('n-bota', 'сапог', 'la bota', 'm', 51, 'thing', {
    ruAccent: 'сапо́г',
    plCases: { nom: 'сапоги', gen: 'сапог', dat: 'сапогам', acc: 'сапоги', instr: 'сапогами', prep: 'сапогах' },
  }), 'сапо́г'),
  acc(n('n-guante', 'перчатка', 'el guante', 'f', 51, 'thing', {
    ruAccent: 'перча́тка',
    plCases: { nom: 'перчатки', gen: 'перчаток', dat: 'перчаткам', acc: 'перчатки', instr: 'перчатками', prep: 'перчатках' },
  }), 'перча́тка'),
  acc(n('n-boton', 'пуговица', 'el botón', 'f', 51, 'thing', { ruAccent: 'пу́говица' }), 'пу́говица'),
  acc(n('n-nacionalidad', 'национальность', 'la nacionalidad', 'f', 51, 'abstract', {
    ruAccent: 'национа́льность',
    plCases: { nom: 'национальности', gen: 'национальностей', dat: 'национальностям', acc: 'национальности', instr: 'национальностями', prep: 'национальностях' },
  }), 'национа́льность'),
  acc(num('num-millon', 'миллион', 'un millón', 51, { numValue: 1000000 }), 'миллио́н'),
  acc(n('n-mitad', 'половина', 'la mitad', 'f', 51, 'abstract', { ruAccent: 'полови́на' }), 'полови́на'),
]

// ============================================================
// Урок 52: абстрактные понятия — Я знаю ответ, У меня есть идея
// (зеркало урока 31 в vamos — слово/имя/место/идея...)
// ============================================================
export const NOUNS_ABSTRACT: Word[] = [
  acc(n('n-mundo', 'мир', 'el mundo', 'm', 52, 'abstract', { ruAccent: 'мир' }), 'мир'),
  acc(n('n-amor', 'любовь', 'el amor', 'f', 52, 'abstract', {
    singularOnly: true,
    ruAccent: 'любовь',
    sgCases: { gen: 'любви', dat: 'любви', acc: 'любовь', instr: 'любовью', prep: 'любви' },
  }), 'любовь'),
  acc(n('n-problema', 'проблема', 'el problema', 'f', 52, 'abstract', { ruAccent: 'пробле́ма' }), 'пробле́ма'),
  acc(n('n-pregunta', 'вопрос', 'la pregunta', 'm', 52, 'abstract', { ruAccent: 'вопро́с' }), 'вопро́с'),
  acc(n('n-respuesta', 'ответ', 'la respuesta', 'm', 52, 'abstract', { ruAccent: 'отве́т' }), 'отве́т'),
  acc(n('n-palabra', 'слово', 'la palabra', 'n', 52, 'abstract', { ruAccent: 'сло́во' }), 'сло́во'),
  acc(n('n-nombre', 'имя', 'el nombre', 'n', 52, 'abstract', {
    ruAccent: 'и́мя',
    sgCases: { gen: 'имени', dat: 'имени', acc: 'имя', instr: 'именем', prep: 'имени' },
    plCases: { nom: 'имена', gen: 'имён', dat: 'именам', acc: 'имена', instr: 'именами', prep: 'именах' },
  }), 'и́мя'),
  acc(n('n-cosa', 'вещь', 'la cosa', 'f', 52, 'thing', { ruAccent: 'вещь' }), 'вещь'),
  acc(n('n-lugar', 'место', 'el lugar', 'n', 52, 'place', { ruAccent: 'ме́сто' }), 'ме́сто'),
  acc(n('n-parte', 'часть', 'la parte', 'f', 52, 'abstract', {
    ruAccent: 'часть',
    plCases: { nom: 'части', gen: 'частей', dat: 'частям', acc: 'части', instr: 'частями', prep: 'частях' },
  }), 'часть'),
  acc(n('n-manera', 'способ', 'la manera', 'm', 52, 'abstract', { ruAccent: 'спо́соб' }), 'спо́соб'),
  acc(n('n-razon', 'причина', 'la razón', 'f', 52, 'abstract', { ruAccent: 'причи́на' }), 'причи́на'),
  acc(n('n-verdad', 'правда', 'la verdad', 'f', 52, 'abstract', { ruAccent: 'пра́вда' }), 'пра́вда'),
  acc(n('n-idea', 'идея', 'la idea', 'f', 52, 'abstract', {
    ruAccent: 'иде́я',
    sgCases: { nom: 'идея', gen: 'идеи', dat: 'идее', acc: 'идею', instr: 'идеей', prep: 'идее' },
    plCases: { nom: 'идеи', gen: 'идей', dat: 'идеям', acc: 'идеи', instr: 'идеями', prep: 'идеях' },
  }), 'иде́я'),
  acc(n('n-historia', 'история', 'la historia', 'f', 52, 'abstract', {
    ruAccent: 'исто́рия',
    sgCases: { nom: 'история', gen: 'истории', dat: 'истории', acc: 'историю', instr: 'историей', prep: 'истории' },
    plCases: { nom: 'истории', gen: 'историй', dat: 'историям', acc: 'истории', instr: 'историями', prep: 'историях' },
  }), 'исто́рия'),
]

// ============================================================
// Урок 53: дом и мебель — Стол в комнате, Дверь открыта
// (зеркало урока 13 в vamos — комната/кухня/стол/стул/дверь/окно/кровать)
// ============================================================
export const NOUNS_HOUSE3: Word[] = [
  acc(n('n-komnata', 'комната', 'la habitación', 'f', 53, 'place', { ruAccent: 'ко́мната' }), 'ко́мната'),
  acc(n('n-kuhnya', 'кухня', 'la cocina', 'f', 53, 'place', {
    ruAccent: 'ку́хня',
    sgCases: { nom: 'кухня', gen: 'кухни', dat: 'кухне', acc: 'кухню', instr: 'кухней', prep: 'кухне' },
    plCases: { nom: 'кухни', gen: 'кухонь', dat: 'кухням', acc: 'кухни', instr: 'кухнями', prep: 'кухнях' },
  }), 'ку́хня'),
  acc(n('n-stol', 'стол', 'la mesa', 'm', 53, 'thing', { ruAccent: 'стол' }), 'стол'),
  acc(n('n-stul', 'стул', 'la silla', 'm', 53, 'thing', {
    ruAccent: 'стул',
    plCases: { nom: 'стулья', gen: 'стульев', dat: 'стульям', acc: 'стулья', instr: 'стульями', prep: 'стульях' },
  }), 'стул'),
  acc(n('n-dver', 'дверь', 'la puerta', 'f', 53, 'thing', {
    ruAccent: 'дверь',
    plCases: { nom: 'двери', gen: 'дверей', dat: 'дверям', acc: 'двери', instr: 'дверями', prep: 'дверях' },
  }), 'дверь'),
  acc(n('n-okno', 'окно', 'la ventana', 'n', 53, 'thing', {
    ruAccent: 'окно́',
    plCases: { nom: 'окна', gen: 'окон', dat: 'окнам', acc: 'окна', instr: 'окнами', prep: 'окнах' },
  }), 'окно́'),
  acc(n('n-krovat', 'кровать', 'la cama', 'f', 53, 'thing', {
    ruAccent: 'крова́ть',
    plCases: { nom: 'кровати', gen: 'кроватей', dat: 'кроватям', acc: 'кровати', instr: 'кроватями', prep: 'кроватях' },
  }), 'крова́ть'),
  acc(n('n-vannaya', 'ванная', 'el baño', 'f', 53, 'place', {
    singularOnly: true,
    ruAccent: 'ва́нная',
    sgCases: { nom: 'ванная', gen: 'ванной', dat: 'ванной', acc: 'ванную', instr: 'ванной', prep: 'ванной' },
  }), 'ва́нная'),
]

// ============================================================
// Урок 54: вещи I и II — Где мой ключ? Часы новые
// (зеркало уроков 15–16 в vamos — ключ/часы/одежда/рубашка/ботинок/
// подарок/письмо/бумага/карандаш/ручка/фото/фильм)
// ============================================================
export const NOUNS_THINGS3: Word[] = [
  acc(n('n-kluch', 'ключ', 'la llave', 'm', 54, 'thing', { ruAccent: 'ключ' }), 'ключ'),
  acc(n('n-chasy', 'часы', 'el reloj', 'm', 54, 'thing', {
    pluralOnly: true,
    ruAccent: 'часы́',
    plCases: { nom: 'часы', gen: 'часов', dat: 'часам', acc: 'часы', instr: 'часами', prep: 'часах' },
    esInvariable: false,
  }), 'часы́'),
  acc(n('n-odezhda', 'одежда', 'la ropa', 'f', 54, 'thing', { singularOnly: true, ruAccent: 'оде́жда' }), 'оде́жда'),
  acc(n('n-rubashka', 'рубашка', 'la camisa', 'f', 54, 'thing', {
    ruAccent: 'руба́шка',
    plCases: { nom: 'рубашки', gen: 'рубашек', dat: 'рубашкам', acc: 'рубашки', instr: 'рубашками', prep: 'рубашках' },
  }), 'руба́шка'),
  acc(n('n-botinok', 'ботинок', 'el zapato', 'm', 54, 'thing', {
    ruAccent: 'боти́нок',
    sgCases: { nom: 'ботинок', gen: 'ботинка', dat: 'ботинку', acc: 'ботинок', instr: 'ботинком', prep: 'ботинке' },
    plCases: { nom: 'ботинки', gen: 'ботинок', dat: 'ботинкам', acc: 'ботинки', instr: 'ботинками', prep: 'ботинках' },
  }), 'боти́нок'),
  acc(n('n-podarok', 'подарок', 'el regalo', 'm', 54, 'thing', {
    ruAccent: 'пода́рок',
    sgCases: { nom: 'подарок', gen: 'подарка', dat: 'подарку', acc: 'подарок', instr: 'подарком', prep: 'подарке' },
    plCases: { nom: 'подарки', gen: 'подарков', dat: 'подаркам', acc: 'подарки', instr: 'подарками', prep: 'подарках' },
  }), 'пода́рок'),
  acc(n('n-pismo', 'письмо', 'la carta', 'n', 54, 'thing', { ruAccent: 'письмо́' }), 'письмо́'),
  acc(n('n-bumaga', 'бумага', 'el papel', 'f', 54, 'thing', { ruAccent: 'бума́га' }), 'бума́га'),
  acc(n('n-karandash', 'карандаш', 'el lápiz', 'm', 54, 'thing', { ruAccent: 'каранда́ш' }), 'каранда́ш'),
  acc(n('n-ruchka', 'ручка', 'la pluma', 'f', 54, 'thing', {
    ruAccent: 'ру́чка',
    plCases: { nom: 'ручки', gen: 'ручек', dat: 'ручкам', acc: 'ручки', instr: 'ручками', prep: 'ручках' },
  }), 'ру́чка'),
  acc(n('n-foto', 'фото', 'la foto', 'n', 54, 'thing', {
    singularOnly: true,
    ruAccent: 'фо́то',
    sgCases: { nom: 'фото', gen: 'фото', dat: 'фото', acc: 'фото', instr: 'фото', prep: 'фото' },
    plCases: { nom: 'фото', gen: 'фото', dat: 'фото', acc: 'фото', instr: 'фото', prep: 'фото' },
  }), 'фо́то'),
  acc(n('n-film', 'фильм', 'la película', 'm', 54, 'thing', { ruAccent: 'фильм' }), 'фильм'),
]
