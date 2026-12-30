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
  acc(n('n-suelo', 'пол', 'el suelo', 'm', 44, 'thing', {
    singularOnly: true,
    sgCases: { gen: 'пола́', dat: 'полу́', acc: 'пол', instr: 'поло́м', prep: 'на полу́' },
    ruAccent: 'по́л',
  }), 'по́л'),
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
  acc(n('n-puente', 'мост', 'el puente', 'm', 45, 'place', {
    sgCases: { gen: 'моста́', dat: 'мосту́', acc: 'мост', instr: 'мосто́м', prep: 'на мосту́' },
    ruAccent: 'мост',
  }), 'мост'),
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
    // неисчислимое по-русски: мн.ч. как ед.ч. (не «фасоли»; зеркало vamos bbfe0db)
    plCases: { nom: 'фасо́ль', gen: 'фасоле́й', dat: 'фасоля́м', acc: 'фасо́ль', instr: 'фасоля́ми', prep: 'фасоля́х' },
  }), 'фасо́ль'),
  acc(n('n-nut', 'нут', 'el garbanzo', 'm', 46, 'food', { singularOnly: true, ruAccent: 'нут' }), 'нут'),
  acc(n('n-chechevitsa', 'чечевица', 'la lenteja', 'f', 46, 'food', { singularOnly: true, ruAccent: 'чече́вица' }), 'чече́вица'),
  acc(n('n-konfeta', 'конфета', 'el caramelo', 'f', 46, 'food', {
    ruAccent: 'конфе́та',
    plCases: { nom: 'конфеты', gen: 'конфет', dat: 'конфетам', acc: 'конфеты', instr: 'конфетами', prep: 'конфетах' },
  }), 'конфе́та'),
  acc(n('n-myod', 'мёд', 'la miel', 'm', 46, 'food', { singularOnly: true, ruAccent: 'мёд' }), 'мёд'),
  acc(n('n-gazirovka', 'газировка', 'el refresco', 'f', 46, 'drink', {
    esHint: 'На Кубе refresco — любая газировка; свежий сок — jugo',
    ruAccent: 'газиро́вка',
    plCases: { nom: 'газировки', gen: 'газировок', dat: 'газировкам', acc: 'газировки', instr: 'газировками', prep: 'газировках' },
  }), 'газиро́вка'),
  acc(n('n-kokteyl', 'коктейль', 'el batido', 'm', 46, 'drink', {
    esHint: 'batido — молочный коктейль: batido de mamey, de plátano',
    ruAccent: 'кокте́йль',
    plCases: { nom: 'коктейли', gen: 'коктейлей', dat: 'коктейлям', acc: 'коктейли', instr: 'коктейлями', prep: 'коктейлях' },
  }), 'кокте́йль'),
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
    formsAccent: forms(['аренду́ю', 'аренду́ешь', 'аренду́ет', 'аренду́ем', 'аренду́ете', 'аренду́ют']),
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
  }, { ruAccent: 'предла́гать' }), 'предла́гать'),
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
    ruAccent: 'любо́вь',
    sgCases: { gen: 'любви', dat: 'любви', acc: 'любовь', instr: 'любовью', prep: 'любви' },
    plCases: { nom: 'любви', gen: 'любове́й', dat: 'любовя́м', acc: 'любви', instr: 'любовя́ми', prep: 'любовя́х' },
  }), 'любо́вь'),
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
  acc(n('n-verdad', 'правда', 'la verdad', 'f', 52, 'abstract', { singularOnly: true, ruAccent: 'пра́вда' }), 'пра́вда'),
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
    plCases: { nom: 'сту́лья', gen: 'сту́льев', dat: 'сту́льям', acc: 'сту́лья', instr: 'сту́льями', prep: 'сту́льях' },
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

// ============================================================
// УРОВЕНЬ A2, ВОЛНА 4, ПРОДОЛЖЕНИЕ (уроки 55–60): «то, что нужно
// говорить на Кубе» — насекомые, фрукты и viandas, морская еда,
// посуда, покупки. Классы автоматически попадают в пулы движка;
// курируемые списки — в collocations.ts (TENER, FOOD_DRINK).
// ============================================================

// ============================================================
// Урок 55: насекомые — комар кусает, таракан бегает — repelente!
// ============================================================
export const NOUNS_INSECTS: Word[] = [
  acc(n('n-mukha', 'муха', 'la mosca', 'f', 55, 'animal', { animate: true, ruAccent: 'му́ха' }), 'му́ха'),
  acc(n('n-komar', 'комар', 'el mosquito', 'm', 55, 'animal', {
    esHint: 'Комары на Кубе — главная летняя беда: repelente!',
    animate: true,
    ruAccent: 'кома́р',
    plCases: { nom: 'комары́', gen: 'комаро́в', dat: 'комара́м', acc: 'комаро́в', instr: 'комара́ми', prep: 'комара́х' },
  }), 'кома́р'),
  acc(n('n-pchela', 'пчела', 'la abeja', 'f', 55, 'animal', {
    animate: true,
    ruAccent: 'пчела́',
    plCases: { nom: 'пчёлы', gen: 'пчёл', dat: 'пчёлам', acc: 'пчёл', instr: 'пчёлами', prep: 'пчёлах' },
  }), 'пчела́'),
  acc(n('n-babochka', 'бабочка', 'la mariposa', 'f', 55, 'animal', {
    animate: true,
    ruAccent: 'ба́бочка',
    plCases: { nom: 'ба́бочки', gen: 'ба́бочек', dat: 'ба́бочкам', acc: 'ба́бочек', instr: 'ба́бочками', prep: 'ба́бочках' },
  }), 'ба́бочка'),
  acc(n('n-pauk', 'паук', 'la araña', 'm', 55, 'animal', {
    animate: true,
    ruAccent: 'пау́к',
    plCases: { nom: 'пауки́', gen: 'пауко́в', dat: 'паука́м', acc: 'пауко́в', instr: 'паука́ми', prep: 'паука́х' },
  }), 'пау́к'),
  acc(n('n-muravey', 'муравей', 'la hormiga', 'm', 55, 'animal', {
    animate: true,
    ruAccent: 'мураве́й',
    sgCases: { gen: 'муравья́', dat: 'муравью́', acc: 'муравья́', instr: 'муравьём', prep: 'муравье́' },
    plCases: { nom: 'муравьи́', gen: 'муравьёв', dat: 'муравья́м', acc: 'муравьёв', instr: 'муравья́ми', prep: 'муравья́х' },
  }), 'мураве́й'),
  acc(n('n-tarakan', 'таракан', 'la cucaracha', 'm', 55, 'animal', {
    animate: true,
    ruAccent: 'тара́кан',
    plCases: { nom: 'тарака́ны', gen: 'тарака́нов', dat: 'тарака́нам', acc: 'тарака́нов', instr: 'тарака́нами', prep: 'тарака́нах' },
  }), 'тара́кан'),
]

// ============================================================
// Урок 56: фрукты Кубы — mango, piña, papaya (lechosa), mamey
// (манго и авокадо — несклоняемые)
// ============================================================
export const NOUNS_FRUITS_CUBA: Word[] = [
  acc(n('n-mango', 'манго', 'el mango', 'n', 56, 'food', {
    ruAccent: 'ма́нго',
    sgCases: { nom: 'манго', gen: 'манго', dat: 'манго', acc: 'манго', instr: 'манго', prep: 'манго' },
    plCases: { nom: 'манго', gen: 'манго', dat: 'манго', acc: 'манго', instr: 'манго', prep: 'манго' },
  }), 'ма́нго'),
  acc(n('n-ananas', 'ананас', 'la piña', 'm', 56, 'food', {
    ruAccent: 'анана́с',
    plCases: { nom: 'анана́сы', gen: 'анана́сов', dat: 'анана́сам', acc: 'анана́сы', instr: 'анана́сами', prep: 'анана́сах' },
  }), 'анана́с'),
  acc(n('n-papaya', 'папайя', 'la papaya', 'f', 56, 'food', {
    esHint: 'На Кубе папайю называют lechosa',
    ruAccent: 'папа́йя',
    plCases: { nom: 'папа́йи', gen: 'папа́й', dat: 'папа́йям', acc: 'папа́йи', instr: 'папа́йями', prep: 'папа́йях' },
  }), 'папа́йя'),
  acc(n('n-guava', 'гуава', 'la guayaba', 'f', 56, 'food', {
    ruAccent: 'гуа́ва',
    plCases: { nom: 'гуа́вы', gen: 'гуа́в', dat: 'гуа́вам', acc: 'гуа́вы', instr: 'гуа́вами', prep: 'гуа́вах' },
  }), 'гуа́ва'),
  acc(n('n-mamey', 'мамей', 'el mamey', 'm', 56, 'food', {
    esHint: 'Красный сладкий фрукт; batido de mamey — любимый коктейль Кубы',
    ruAccent: 'маме́й',
    plCases: { nom: 'маме́и', gen: 'маме́ев', dat: 'маме́ям', acc: 'маме́и', instr: 'маме́ями', prep: 'маме́ях' },
  }), 'маме́й'),
  acc(n('n-avokado', 'авокадо', 'el aguacate', 'n', 56, 'food', {
    ruAccent: 'авока́до',
    sgCases: { nom: 'авокадо', gen: 'авокадо', dat: 'авокадо', acc: 'авокадо', instr: 'авокадо', prep: 'авокадо' },
    plCases: { nom: 'авокадо', gen: 'авокадо', dat: 'авокадо', acc: 'авокадо', instr: 'авокадо', prep: 'авокадо' },
  }), 'авока́до'),
  acc(n('n-arbuz', 'арбуз', 'la sandía', 'm', 56, 'food', {
    ruAccent: 'арбу́з',
    plCases: { nom: 'арбу́зы', gen: 'арбу́зов', dat: 'арбу́зам', acc: 'арбу́зы', instr: 'арбу́зами', prep: 'арбу́зах' },
  }), 'арбу́з'),
  acc(n('n-vinograd', 'виноград', 'la uva', 'm', 56, 'food', { singularOnly: true, ruAccent: 'виногра́д' }), 'виногра́д'),
]

// ============================================================
// Урок 57: рыба и морепродукты — langosta — главное блюдо
// кубинских ресторанов; рыба (урок 5) — уже на тарелке
// ============================================================
export const NOUNS_SEAFOOD: Word[] = [
  // морепродукты — класс food, но по-русски одушевлённые:
  // «ешь нашего краба», не «наш краб» (аудит фраз; зеркало vamos)
  acc(n('n-langust', 'лангуст', 'la langosta', 'm', 57, 'food', {
    animate: true,
    esHint: 'langosta — главное блюдо кубинских ресторанов',
    ruAccent: 'лангу́ст',
    plCases: { nom: 'лангу́сты', gen: 'лангу́стов', dat: 'лангу́стам', acc: 'лангу́сты', instr: 'лангу́стами', prep: 'лангу́стах' },
  }), 'лангу́ст'),
  acc(n('n-krevetka', 'креветка', 'el camarón', 'f', 57, 'food', {
    ruAccent: 'креве́тка',
    plCases: { nom: 'кре́ветки', gen: 'кре́веток', dat: 'кре́веткам', acc: 'кре́веток', instr: 'кре́ветками', prep: 'кре́ветках' },
  }), 'креве́тка'),
  acc(n('n-krab', 'краб', 'el cangrejo', 'm', 57, 'food', {
    animate: true,
    ruAccent: 'краб',
    plCases: { nom: 'кра́бы', gen: 'кра́бов', dat: 'кра́бам', acc: 'кра́бов', instr: 'кра́бами', prep: 'кра́бах' },
  }), 'краб'),
  acc(n('n-osminog', 'осьминог', 'el pulpo', 'm', 57, 'food', {
    animate: true,
    ruAccent: 'осьмино́г',
    plCases: { nom: 'осьмино́ги', gen: 'осьмино́гов', dat: 'осьмино́гам', acc: 'осьмино́ги', instr: 'осьмино́гами', prep: 'осьмино́гах' },
  }), 'осьмино́г'),
  acc(n('n-kalmar', 'кальмар', 'el calamar', 'm', 57, 'food', {
    animate: true,
    ruAccent: 'кальма́р',
    plCases: { nom: 'кальма́ры', gen: 'кальма́ров', dat: 'кальма́рам', acc: 'кальма́ры', instr: 'кальма́рами', prep: 'кальма́рах' },
  }), 'кальма́р'),
  acc(n('n-ulitka', 'улитка', 'el caracol', 'f', 57, 'food', {
    ruAccent: 'ули́тка',
    plCases: { nom: 'ули́тки', gen: 'ули́ток', dat: 'ули́ткам', acc: 'ули́ток', instr: 'ули́тками', prep: 'ули́тках' },
  }), 'ули́тка'),
  acc(n('n-moreprodukty', 'морепродукты', 'los mariscos', 'm', 57, 'food', {
    pluralOnly: true,
    ruAccent: 'морепроду́кты',
    plCases: { nom: 'морепроду́кты', gen: 'морепроду́ктов', dat: 'морепроду́ктам', acc: 'морепроду́кты', instr: 'морепроду́ктами', prep: 'морепроду́ктах' },
  }), 'морепроду́кты'),
  acc(n('n-tunets', 'тунец', 'el atún', 'm', 57, 'food', {
    esHint: 'В бодегах продают консервированный atún',
    ruAccent: 'туне́ц',
    plCases: { nom: 'тунцы́', gen: 'тунцо́в', dat: 'тунца́м', acc: 'тунцо́в', instr: 'тунца́ми', prep: 'тунца́х' },
  }), 'туне́ц'),
  acc(n('n-sardina', 'сардина', 'la sardina', 'f', 57, 'food', {
    ruAccent: 'сарди́на',
    plCases: { nom: 'сарди́ны', gen: 'сарди́н', dat: 'сарди́нам', acc: 'сарди́ны', instr: 'сарди́нами', prep: 'сарди́нах' },
  }), 'сарди́на'),
]

// ============================================================
// Урок 58: овощи и viandas — юка/маланга/батат — гарниры Кубы;
// чеснок — база софрито (лук и перец — уроки 29, 46)
// ============================================================
export const NOUNS_VIANDAS: Word[] = [
  acc(n('n-chesnok', 'чеснок', 'el ajo', 'm', 58, 'food', {
    esHint: 'el mojo — кубинский чесночный соус',
    singularOnly: true,
    ruAccent: 'чесно́к',
    sgCases: { nom: 'чеснок', gen: 'чеснока́', dat: 'чесноку́', acc: 'чеснок', instr: 'чесноко́м', prep: 'чесноке́' },
  }), 'чесно́к'),
  acc(n('n-kapusta', 'капуста', 'el repollo', 'f', 58, 'food', {
    singularOnly: true,
    ruAccent: 'капу́ста',
    sgCases: { nom: 'капуста', gen: 'капусты', dat: 'капусте', acc: 'капусту', instr: 'капустой', prep: 'капусте' },
  }), 'капу́ста'),
  acc(n('n-ogurets', 'огурец', 'el pepino', 'm', 58, 'food', {
    ruAccent: 'огуре́ц',
    sgCases: { nom: 'огурец', gen: 'огурца́', dat: 'огурцу́', acc: 'огурец', instr: 'огурцо́м', prep: 'огурце́' },
    plCases: { nom: 'огурцы́', gen: 'огурцо́в', dat: 'огурца́м', acc: 'огурцы́', instr: 'огурца́ми', prep: 'огурца́х' },
  }), 'огуре́ц'),
  acc(n('n-tykva', 'тыква', 'la calabaza', 'f', 58, 'food', { singularOnly: true, ruAccent: 'ты́ква' }), 'ты́ква'),
  acc(n('n-yuka', 'юка', 'la yuca', 'f', 58, 'food', {
    esHint: 'yuca con mojo — главный гарнир кубинского стола',
    singularOnly: true,
    ruAccent: 'ю́ка',
    sgCases: { nom: 'юка', gen: 'ю́ки', dat: 'ю́ке', acc: 'ю́ку', instr: 'ю́кой', prep: 'ю́ке' },
  }), 'ю́ка'),
  acc(n('n-malanga', 'маланга', 'la malanga', 'f', 58, 'food', {
    esHint: 'Корень вроде картошки — vianda Кубы',
    singularOnly: true,
    ruAccent: 'мала́нга',
    sgCases: { nom: 'маланга', gen: 'мала́нги', dat: 'мала́нге', acc: 'мала́нгу', instr: 'мала́нгой', prep: 'мала́нге' },
  }), 'мала́нга'),
  acc(n('n-batat', 'батат', 'el boniato', 'm', 58, 'food', {
    esHint: 'Сладкий картофель — тоже vianda',
    singularOnly: true,
    ruAccent: 'бата́т',
    sgCases: { nom: 'батат', gen: 'бата́та', dat: 'бата́ту', acc: 'батат', instr: 'бата́том', prep: 'бата́те' },
  }), 'бата́т'),
]

// ============================================================
// Урок 59: посуда и кухня — la olla a presión — сердце
// кубинской кухни, pilón — ступка для чеснока
// (тарелка/вилка/ложка/нож — урок 30)
// ============================================================
export const NOUNS_KITCHEN: Word[] = [
  acc(n('n-kastryulya', 'кастрюля', 'la olla', 'f', 59, 'thing', {
    esHint: 'la olla a presión — скороварка: сердце каждой кубинской кухни',
    ruAccent: 'кастрю́ля',
    plCases: { nom: 'кастрю́ли', gen: 'кастрю́ль', dat: 'кастрю́лям', acc: 'кастрю́ли', instr: 'кастрю́лями', prep: 'кастрю́лях' },
  }), 'кастрю́ля'),
  acc(n('n-skovoroda', 'сковорода', 'la sartén', 'f', 59, 'thing', {
    ruAccent: 'сковорода́',
    sgCases: { nom: 'сковорода', gen: 'сковороды́', dat: 'сковороде́', acc: 'сковороду́', instr: 'сковородо́й', prep: 'сковороде́' },
    plCases: { nom: 'сковоро́ды', gen: 'сковоро́д', dat: 'сковоро́дам', acc: 'сковоро́ды', instr: 'сковоро́дами', prep: 'сковоро́дах' },
  }), 'сковорода́'),
  acc(n('n-durshlag', 'дуршлаг', 'el colador', 'm', 59, 'thing', {
    ruAccent: 'дуршла́г',
    plCases: { nom: 'дуршла́ги', gen: 'дуршла́гов', dat: 'дуршла́гам', acc: 'дуршла́ги', instr: 'дуршла́гами', prep: 'дуршла́гах' },
  }), 'дуршла́г'),
  acc(n('n-butylka', 'бутылка', 'la botella', 'f', 59, 'thing', {
    ruAccent: 'буты́лка',
    plCases: { nom: 'буты́лки', gen: 'буты́лок', dat: 'буты́лкам', acc: 'буты́лки', instr: 'буты́лками', prep: 'буты́лках' },
  }), 'буты́лка'),
  acc(n('n-kuvshin', 'кувшин', 'la jarra', 'm', 59, 'thing', {
    ruAccent: 'кувши́н',
    plCases: { nom: 'кувши́ны', gen: 'кувши́нов', dat: 'кувши́нам', acc: 'кувши́ны', instr: 'кувши́нами', prep: 'кувши́нах' },
  }), 'кувши́н'),
  acc(n('n-bokal', 'бокал', 'la copa', 'm', 59, 'thing', {
    ruAccent: 'бока́л',
    plCases: { nom: 'бока́лы', gen: 'бока́лов', dat: 'бока́лам', acc: 'бока́лы', instr: 'бока́лами', prep: 'бока́лах' },
  }), 'бока́л'),
  acc(n('n-salfetka', 'салфетка', 'la servilleta', 'f', 59, 'thing', {
    ruAccent: 'са́лфетка',
    plCases: { nom: 'са́лфетки', gen: 'са́лфеток', dat: 'са́лфеткам', acc: 'са́лфетки', instr: 'са́лфетками', prep: 'са́лфетках' },
  }), 'са́лфетка'),
  acc(n('n-stupka', 'ступка', 'el pilón', 'f', 59, 'thing', {
    esHint: 'Деревянная ступка для чеснока и специй — pilón',
    ruAccent: 'сту́пка',
    plCases: { nom: 'сту́пки', gen: 'сту́пок', dat: 'сту́пкам', acc: 'сту́пки', instr: 'сту́пками', prep: 'сту́пках' },
  }), 'сту́пка'),
]

// ============================================================
// Урок 60: за покупками на Кубе — бодега по карточкам (la libreta),
// агрорынок; меры рынка — media libra de carne, una docena de huevos
// (цена — урок 39, продавец — урок 32)
// ============================================================
export const NOUNS_SHOPPING: Word[] = [
  acc(n('n-bodega', 'бодега', 'la bodega', 'f', 60, 'place', {
    esHint: 'Бодега — продуктовая лавка по карточкам (la libreta)',
    ruAccent: 'боде́га',
    plCases: { nom: 'боде́ги', gen: 'боде́г', dat: 'боде́гам', acc: 'боде́ги', instr: 'боде́гами', prep: 'боде́гах' },
  }), 'боде́га'),
  acc(n('n-pekarnya', 'пекарня', 'la panadería', 'f', 60, 'place', {
    ruAccent: 'пека́рня',
    sgCases: { nom: 'пекарня', gen: 'пека́рни', dat: 'пека́рне', acc: 'пека́рню', instr: 'пека́рней', prep: 'пека́рне' },
    plCases: { nom: 'пека́рни', gen: 'пека́рен', dat: 'пека́рням', acc: 'пека́рни', instr: 'пека́рнями', prep: 'пека́рнях' },
  }), 'пека́рня'),
  acc(n('n-agrorynok', 'агрорынок', 'el agromercado', 'm', 60, 'place', {
    esHint: 'Рынок сельхозпродукции: там свежие фрукты и овощи',
    ruAccent: 'агроры́нок',
    sgCases: { nom: 'агрорынок', gen: 'агроры́нка', dat: 'агроры́нку', acc: 'агрорынок', instr: 'агроры́нком', prep: 'агроры́нке' },
    plCases: { nom: 'агроры́нки', gen: 'агроры́нков', dat: 'агроры́нкам', acc: 'агроры́нки', instr: 'агроры́нками', prep: 'агроры́нках' },
  }), 'агроры́нок'),
  acc(n('n-duzhina', 'дюжина', 'la docena', 'f', 60, 'thing', {
    esHint: 'una docena de huevos — дюжина яиц; на Кубе яйца продают дюжинами',
    ruAccent: 'дю́жина',
    plCases: { nom: 'дю́жины', gen: 'дю́жин', dat: 'дю́жинам', acc: 'дю́жины', instr: 'дю́жинами', prep: 'дю́жинах' },
  }), 'дю́жина'),
  acc(n('n-funt', 'фунт', 'la libra', 'm', 60, 'thing', {
    esHint: 'На агрорынках взвешивают в libras: media libra — полфунта',
    ruAccent: 'фунт',
    plCases: { nom: 'фу́нты', gen: 'фу́нтов', dat: 'фу́нтам', acc: 'фу́нты', instr: 'фу́нтами', prep: 'фу́нтах' },
  }), 'фунт'),
  acc(n('n-kilogramm', 'килограмм', 'el kilo', 'm', 60, 'thing', {
    ruAccent: 'килогра́мм',
    plCases: { nom: 'килогра́ммы', gen: 'килогра́ммов', dat: 'килогра́ммам', acc: 'килогра́ммы', instr: 'килогра́ммами', prep: 'килогра́ммах' },
  }), 'килогра́мм'),
]
