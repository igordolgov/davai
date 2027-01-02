// ============================================================
// shared/data/words/expansion.ts — расширение словаря A1–A2
// (уроки 26–41, волна 3): семья II, животные, природа, еда II,
// дом и кухня, город II и направления, профессии II, тело II,
// транспорт II, одежда II, спорт и отдых, эмоции и характер,
// глаголы II, школа и работа, порядковые, страны.
//
// Зеркало расширения vamos: те же темы, русские слова.
// Регулярные существительные склоняются автоматически (ru-morph.ts);
// вручную — только нерегулярные (sgCases/plCases) и ударение (ruAccent).
// Курируемые списки сочетаемости — shared/phrases/collocations.ts.
// ============================================================

import type { Word } from '../../types'
import { a, acc, adv, n, v, forms } from './helpers'

// ============================================================
// Урок 26: семья II
// ============================================================
export const NOUNS_FAMILY2: Word[] = [
  acc(n('n-abuelo', 'дедушка', 'el abuelo', 'm', 26, 'family', { animate: true, ruAccent: 'де́душка' }), 'де́душка'),
  acc(n('n-abuela', 'бабушка', 'la abuela', 'f', 26, 'family', { animate: true, ruAccent: 'ба́бушка' }), 'ба́бушка'),
  acc(n('n-tio', 'дядя', 'el tío', 'm', 26, 'family', { animate: true, ruAccent: 'дя́дя' }), 'дя́дя'),
  acc(n('n-tia', 'тётя', 'la tía', 'f', 26, 'family', { animate: true, ruAccent: 'тётя' }), 'тётя'),
  acc(n('n-primo', 'кузен', 'el primo', 'm', 26, 'family', { animate: true, ruAccent: 'ку́зен' }), 'ку́зен'),
  acc(n('n-sobrino', 'племянник', 'el sobrino', 'm', 26, 'family', { animate: true, ruAccent: 'племя́нник' }), 'племя́нник'),
  acc(n('n-sobrina', 'племянница', 'la sobrina', 'f', 26, 'family', { animate: true, ruAccent: 'племя́нница' }), 'племя́нница'),
  acc(n('n-nieto', 'внук', 'el nieto', 'm', 26, 'family', { animate: true, ruAccent: 'внук' }), 'внук'),
  acc(n('n-nieta', 'внучка', 'la nieta', 'f', 26, 'family', { animate: true, ruAccent: 'вну́чка' }), 'вну́чка'),
  acc(n('n-padres', 'родители', 'los padres', 'm', 26, 'family', {
    animate: true,
    pluralOnly: true,
    esInvariable: true,
    plCases: { nom: 'роди́тели', gen: 'роди́телей', dat: 'роди́телям', acc: 'роди́телей', instr: 'роди́телями', prep: 'роди́телях' },
    ruAccent: 'роди́тели',
  }), 'роди́тели'),
  acc(n('n-pareja', 'пара', 'la pareja', 'f', 26, 'family', { ruAccent: 'па́ра', animate: false }), 'па́ра'),
]

// ============================================================
// Урок 27: животные
// ============================================================
export const NOUNS_ANIMALS: Word[] = [
  acc(n('n-perro', 'собака', 'el perro', 'f', 27, 'animal', { animate: true, ruAccent: 'собака́' }), 'собака́'),
  acc(n('n-gato', 'кошка', 'el gato', 'f', 27, 'animal', { animate: true, ruAccent: 'ко́шка' }), 'ко́шка'),
  acc(n('n-pajaro', 'птица', 'el pájaro', 'f', 27, 'animal', { animate: true, ruAccent: 'пти́ца' }), 'пти́ца'),
  acc(n('n-caballo', 'лошадь', 'el caballo', 'f', 27, 'animal', {
    // Р. мн. «лошадей» (плоское «лошад» неверно)
    animate: true,
    plCases: { nom: 'ло́шади', gen: 'лошаде́й', dat: 'лошадя́м', acc: 'лошаде́й', instr: 'лошадя́ми', prep: 'лошадя́х' },
    ruAccent: 'ло́шадь',
  }), 'ло́шадь'),
  acc(n('n-vaca', 'корова', 'la vaca', 'f', 27, 'animal', { animate: true, ruAccent: 'коро́ва' }), 'коро́ва'),
  acc(n('n-cerdo', 'свинья', 'el cerdo', 'f', 27, 'animal', {
    // Р. мн. «свиней» (плоское «свинь» неверно)
    animate: true,
    plCases: { nom: 'свиньи́', gen: 'сви́ней', dat: 'свинья́м', acc: 'сви́ней', instr: 'свинья́ми', prep: 'свинья́х' },
    ruAccent: 'свинья́',
  }), 'свинья́'),
  acc(n('n-oso', 'медведь', 'el oso', 'm', 27, 'animal', { animate: true, ruAccent: 'медве́дь' }), 'медве́дь'),
  acc(n('n-leon', 'лев', 'el león', 'm', 27, 'animal', {
    // беглое «е»: лев → льва, льву...; pl: львы́/льво́в
    animate: true,
    sgCases: { gen: 'льва́', dat: 'льву́', acc: 'льва́', instr: 'льво́м', prep: 'льве́' },
    plCases: { nom: 'львы́', gen: 'льво́в', dat: 'льва́м', acc: 'льво́в', instr: 'льва́ми', prep: 'льва́х' },
    ruAccent: 'лев',
  }), 'лев'),
  acc(n('n-raton', 'мышь', 'el ratón', 'f', 27, 'animal', { animate: true, ruAccent: 'мышь' }), 'мышь'),
  acc(n('n-serpiente', 'змея', 'la serpiente', 'f', 27, 'animal', {
    // Р. мн. «змей» (плоское «зме» неверно)
    animate: true,
    plCases: { nom: 'змеи́', gen: 'зме́й', dat: 'змея́м', acc: 'зме́й', instr: 'змея́ми', prep: 'змея́х' },
    ruAccent: 'змея́',
  }), 'змея́'),
  acc(n('n-petukh', 'петух', 'el gallo', 'm', 27, 'animal', { animate: true, ruAccent: 'пету́х' }), 'пету́х'),
  acc(n('n-utka', 'утка', 'el pato', 'f', 27, 'animal', { animate: true, ruAccent: 'у́тка' }), 'у́тка'),
  acc(n('n-golub', 'голубь', 'la paloma', 'm', 27, 'animal', { animate: true, ruAccent: 'го́лубь' }), 'го́лубь'),
  acc(n('n-popugay', 'попугай', 'el loro', 'm', 27, 'animal', { animate: true, ruAccent: 'попуга́й' }), 'попуга́й'),
  acc(n('n-koza', 'коза', 'la cabra', 'f', 27, 'animal', { animate: true, ruAccent: 'коза́' }), 'коза́'),
  acc(n('n-yashcheritsa', 'ящерица', 'la lagartija', 'f', 27, 'animal', { animate: true, ruAccent: 'я́щерица' }), 'я́щерица'),
]

// ============================================================
// Урок 28: природа
// ============================================================
export const NOUNS_NATURE: Word[] = [
  acc(n('n-arbol', 'дерево', 'el árbol', 'n', 28, 'thing', {
    // pl: дере́вья (не «дерева́» — регулярка с.р. на -о; зеркало vamos):
    // Р. мн. «деревьев» — с «ь» (деревьев, не «деревев»)
    plCases: { nom: 'дере́вья', gen: 'дере́вьев', dat: 'дере́вьям', acc: 'дере́вья', instr: 'дере́вьями', prep: 'дере́вьях' },
    ruAccent: 'де́рево',
  }), 'де́рево'),
  acc(n('n-flor', 'цветок', 'la flor', 'm', 28, 'thing', {
    // pl: цветы́ (не «цветки́»); Р. мн. цвето́в
    plCases: { nom: 'цветы́', gen: 'цвето́в', dat: 'цвета́м', acc: 'цветы́', instr: 'цвета́ми', prep: 'цвета́х' },
    ruAccent: 'цвето́к',
  }), 'цвето́к'),
  acc(n('n-mar', 'море', 'el mar', 'n', 28, 'place', { ruAccent: 'мо́ре' }), 'мо́ре'),
  acc(n('n-montana', 'гора', 'la montaña', 'f', 28, 'place', { ruAccent: 'гора́' }), 'гора́'),
  acc(n('n-rio', 'река', 'el río', 'f', 28, 'place', { ruAccent: 'река́' }), 'река́'),
  acc(n('n-lago', 'озеро', 'el lago', 'n', 28, 'place', { ruAccent: 'о́зеро' }), 'о́зеро'),
  acc(n('n-bosque', 'лес', 'el bosque', 'm', 28, 'place', {
    sgCases: { gen: 'леса', dat: 'лесу', acc: 'лес', instr: 'лесом', prep: 'лесу́' },
    ruAccent: 'лес',
  }), 'лес'),
  acc(n('n-cielo', 'небо', 'el cielo', 'n', 28, 'thing', { ruAccent: 'не́бо' }), 'не́бо'),
  acc(n('n-luna', 'луна', 'la luna', 'f', 28, 'thing', { ruAccent: 'луна́' }), 'луна́'),
  acc(n('n-estrella', 'звезда', 'la estrella', 'f', 28, 'thing', { ruAccent: 'звезда́' }), 'звезда́'),
  acc(n('n-campo', 'поле', 'el campo', 'n', 28, 'place', { ruAccent: 'по́ле' }), 'по́ле'),
]

// ============================================================
// Урок 29: еда II
// ============================================================
export const NOUNS_FOOD2: Word[] = [
  acc(n('n-naranja', 'апельсин', 'la naranja', 'm', 29, 'food', { ruAccent: 'апельси́н' }), 'апельси́н'),
  acc(n('n-limon', 'лимон', 'el limón', 'm', 29, 'food', { ruAccent: 'лимо́н' }), 'лимо́н'),
  acc(n('n-fresa', 'клубника', 'la fresa', 'f', 29, 'food', { ruAccent: 'клу́бника' }), 'клу́бника'),
  acc(n('n-papa-rus', 'картошка', 'la papa', 'f', 29, 'food', { ruAccent: 'карто́шка' }), 'карто́шка'),
  acc(n('n-cebolla', 'лук', 'la cebolla', 'm', 29, 'food', { singularOnly: true, ruAccent: 'лук' }), 'лук'),
  acc(n('n-zanahoria', 'морковь', 'la zanahoria', 'f', 29, 'food', {
    // неисчислимое по-русски: мн.ч. как ед.ч. (не «моркови»; зеркало vamos bbfe0db)
    plCases: { nom: 'морко́вь', gen: 'морко́вей', dat: 'морко́вям', acc: 'морко́вь', instr: 'морко́вями', prep: 'морко́вях' },
    ruAccent: 'морко́вь',
  }), 'морко́вь'),
  acc(n('n-pastel', 'торт', 'el pastel', 'm', 29, 'food', { ruAccent: 'торт' }), 'торт'),
  acc(n('n-helado', 'мороженое', 'el helado', 'n', 29, 'food', {
    singularOnly: true,
    // субстантивированное прилагательное: косвенные на -ого/-ому/-ым
    sgCases: { gen: 'моро́женого', dat: 'моро́женому', acc: 'моро́женое', instr: 'моро́женым', prep: 'моро́женом' },
    ruAccent: 'моро́женое',
  }), 'моро́женое'),
  acc(n('n-chocolate', 'шоколад', 'el chocolate', 'm', 29, 'food', { ruAccent: 'шокола́д' }), 'шокола́д'),
  acc(n('n-jugo-rus', 'сок', 'el jugo', 'm', 29, 'drink', { ruAccent: 'сок' }), 'сок'),
  acc(n('n-jamon', 'ветчина', 'el jamón', 'f', 29, 'food', { ruAccent: 'ветчина́' }), 'ветчина́'),
  acc(n('n-salchicha', 'колбаса', 'la salchicha', 'f', 29, 'food', { ruAccent: 'колбаса́' }), 'колбаса́'),
  acc(n('n-desayuno', 'завтрак', 'el desayuno', 'm', 29, 'food', { ruAccent: 'за́втрак' }), 'за́втрак'),
  acc(n('n-almuerzo', 'обед', 'el almuerzo', 'm', 29, 'food', { ruAccent: 'о́бед' }), 'о́бед'),
  acc(n('n-cena-rus', 'ужин', 'la cena', 'm', 29, 'food', { ruAccent: 'у́жин' }), 'у́жин'),
]

// ============================================================
// Урок 30: дом и кухня
// ============================================================
export const NOUNS_HOUSE2: Word[] = [
  acc(n('n-sala', 'гостиная', 'la sala', 'f', 30, 'place', {
    // субстантивированное прилагательное на «-ая»: косвенные на «-ой»
    sgCases: { gen: 'гости́ной', dat: 'гости́ной', acc: 'гости́ную', instr: 'гости́ной', prep: 'гости́ной' },
    plCases: { nom: 'гости́ные', gen: 'гости́ных', dat: 'гости́ным', acc: 'гости́ные', instr: 'гости́ными', prep: 'гости́ных' },
    ruAccent: 'гости́ная',
  }), 'гости́ная'),
  acc(n('n-jardin', 'сад', 'el jardín', 'm', 30, 'place', {
    sgCases: { gen: 'сада', dat: 'саду', acc: 'сад', instr: 'садом', prep: 'саду́' },
    ruAccent: 'сад',
  }), 'сад'),
  acc(n('n-pared', 'стена', 'la pared', 'f', 30, 'thing', { ruAccent: 'стена́' }), 'стена́'),
  acc(n('n-nevera', 'холодильник', 'la nevera', 'm', 30, 'thing', { ruAccent: 'холоди́льник' }), 'холоди́льник'),
  acc(n('n-plato', 'тарелка', 'el plato', 'f', 30, 'thing', { ruAccent: 'таре́лка' }), 'таре́лка'),
  acc(n('n-tenedor', 'вилка', 'el tenedor', 'f', 30, 'thing', { ruAccent: 'ви́лка' }), 'ви́лка'),
  acc(n('n-cuchara', 'ложка', 'la cuchara', 'f', 30, 'thing', { ruAccent: 'ло́жка' }), 'ло́жка'),
  acc(n('n-cuchillo', 'нож', 'el cuchillo', 'm', 30, 'thing', { ruAccent: 'нож' }), 'нож'),
  acc(n('n-toalla', 'полотенце', 'la toalla', 'n', 30, 'thing', { ruAccent: 'полоте́нце' }), 'полоте́нце'),
  acc(n('n-jabon', 'мыло', 'el jabón', 'n', 30, 'thing', { ruAccent: 'мы́ло' }), 'мы́ло'),
  acc(n('n-espejo', 'зеркало', 'el espejo', 'n', 30, 'thing', { ruAccent: 'зерка́ло' }), 'зерка́ло'),
  acc(n('n-lampara', 'лампа', 'la lámpara', 'f', 30, 'thing', { ruAccent: 'ла́мпа' }), 'ла́мпа'),
]

// ============================================================
// Урок 31: город II и направления
// ============================================================
export const NOUNS_CITY2: Word[] = [
  acc(n('n-museo', 'музей', 'el museo', 'm', 31, 'place', { ruAccent: 'музе́й' }), 'музе́й'),
  acc(n('n-iglesia', 'церковь', 'la iglesia', 'f', 31, 'place', {
    sgCases: { gen: 'це́ркви', dat: 'це́ркви', acc: 'це́рковь', instr: 'це́рковью', prep: 'це́ркви' },
    plCases: { nom: 'це́ркви', gen: 'церкве́й', dat: 'церквя́м', acc: 'це́ркви', instr: 'церквя́ми', prep: 'церквя́х' },
    ruAccent: 'це́рковь',
  }), 'це́рковь'),
  acc(n('n-biblioteca', 'библиотека', 'la biblioteca', 'f', 31, 'place', { ruAccent: 'библиоте́ка' }), 'библиоте́ка'),
  acc(n('n-oficina', 'офис', 'la oficina', 'm', 31, 'place', { ruAccent: 'о́фис' }), 'о́фис'),
  acc(n('n-plaza', 'площадь', 'la plaza', 'f', 31, 'place', { ruAccent: 'пло́щадь' }), 'пло́щадь'),
  acc(n('n-supermercado', 'супермаркет', 'el supermercado', 'm', 31, 'place', { ruAccent: 'супермарке́т' }), 'супермарке́т'),
  acc(n('n-bar', 'бар', 'el bar', 'm', 31, 'place', { ruAccent: 'бар' }), 'бар'),
  acc(n('n-teatro', 'театр', 'el teatro', 'm', 31, 'place', { ruAccent: 'теа́тр' }), 'теа́тр'),
  acc(n('n-esquina', 'угол', 'la esquina', 'm', 31, 'place', {
    sgCases: { gen: 'угла́', dat: 'углу́', acc: 'у́гол', instr: 'у́глом', prep: 'углу́' },
    plCases: { nom: 'углы́', gen: 'угло́в', dat: 'угла́м', acc: 'углы́', instr: 'угла́ми', prep: 'угла́х' },
    ruAccent: 'у́гол',
  }), 'у́гол'),
  acc(n('n-semaforo', 'светофор', 'el semáforo', 'm', 31, 'thing', { ruAccent: 'светофо́р' }), 'светофо́р'),
]

export const ADVERBS_DIRECTION: Word[] = [
  acc(adv('adv-derecha', 'направо', 'a la derecha', 31, { ruAccent: 'напра́во' }), 'напра́во'),
  acc(adv('adv-izquierda', 'налево', 'a la izquierda', 31, { ruAccent: 'нале́во' }), 'нале́во'),
  acc(adv('adv-recto', 'прямо', 'todo recto', 31, { ruAccent: 'пря́мо' }), 'пря́мо'),
]

// ============================================================
// Урок 32: профессии II
// ============================================================
export const NOUNS_PROF2: Word[] = [
  acc(n('n-cocinero', 'повар', 'el cocinero', 'm', 32, 'person', { animate: true, ruAccent: 'по́вар' }), 'по́вар'),
  acc(n('n-camarero', 'официант', 'el camarero', 'm', 32, 'person', { animate: true, ruAccent: 'официа́нт' }), 'официа́нт'),
  acc(n('n-policia', 'полицейский', 'el policía', 'm', 32, 'person', {
    animate: true,
    sgCases: { gen: 'полице́йского', dat: 'полице́йскому', acc: 'полице́йского', instr: 'полице́йским', prep: 'полице́йском' },
    plCases: { nom: 'полице́йские', gen: 'полице́йских', dat: 'полице́йским', acc: 'полице́йских', instr: 'полице́йскими', prep: 'полице́йских' },
    ruAccent: 'полице́йский',
  }), 'полице́йский'),
  acc(n('n-ingeniero', 'инженер', 'el ingeniero', 'm', 32, 'person', { animate: true, ruAccent: 'инжене́р' }), 'инжене́р'),
  acc(n('n-enfermera', 'медсестра', 'la enfermera', 'f', 32, 'person', { animate: true, ruAccent: 'медсестра́' }), 'медсестра́'),
  acc(n('n-vendedor', 'продавец', 'el vendedor', 'm', 32, 'person', { animate: true, ruAccent: 'продаве́ц' }), 'продаве́ц'),
  acc(n('n-taxista', 'таксист', 'el taxista', 'm', 32, 'person', { animate: true, ruAccent: 'такси́ст' }), 'такси́ст'),
  acc(n('n-conductor', 'водитель', 'el conductor', 'm', 32, 'person', { animate: true, ruAccent: 'води́тель' }), 'води́тель'),
  acc(n('n-jefe', 'начальник', 'el jefe', 'm', 32, 'person', { animate: true, ruAccent: 'нача́льник' }), 'нача́льник'),
]

// ============================================================
// Урок 33: тело II
// ============================================================
export const NOUNS_BODY2: Word[] = [
  acc(n('n-boca', 'рот', 'la boca', 'm', 33, 'body', { ruAccent: 'рот' }), 'рот'),
  acc(n('n-nariz', 'нос', 'la nariz', 'm', 33, 'body', { ruAccent: 'нос' }), 'нос'),
  acc(n('n-oreja', 'ухо', 'la oreja', 'n', 33, 'body', {
    // нерегулярное мн.ч.: ухо → уши, Р. ушей
    plCases: { nom: 'у́ши', gen: 'уше́й', dat: 'у́шам', acc: 'у́ши', instr: 'у́шами', prep: 'у́шах' },
    ruAccent: 'у́хо',
  }), 'у́хо'),
  acc(n('n-pelo-rus', 'волосы', 'el pelo', 'm', 33, 'body', {
    pluralOnly: true,
    esInvariable: true,
    plCases: { nom: 'во́лосы', gen: 'воло́с', dat: 'воло́сам', acc: 'во́лосы', instr: 'волоса́ми', prep: 'воло́сах' },
    ruAccent: 'во́лосы',
  }), 'во́лосы'),
  acc(n('n-cara-rus', 'лицо', 'la cara', 'n', 33, 'body', { ruAccent: 'лицо́' }), 'лицо́'),
  acc(n('n-dedo-rus', 'палец', 'el dedo', 'm', 33, 'body', { ruAccent: 'па́лец' }), 'па́лец'),
  acc(n('n-hombro', 'плечо', 'el hombro', 'n', 33, 'body', {
    // нерегулярное мн.ч.: плечо → плечи, Р. плеч
    plCases: { nom: 'пле́чи', gen: 'пле́ч', dat: 'плеча́м', acc: 'пле́чи', instr: 'плеча́ми', prep: 'плеча́х' },
    ruAccent: 'плечо́',
  }), 'плечо́'),
  acc(n('n-rodilla', 'колено', 'la rodilla', 'n', 33, 'body', { ruAccent: 'коле́но' }), 'коле́но'),
  acc(n('n-cuello', 'шея', 'el cuello', 'f', 33, 'body', { ruAccent: 'ше́я' }), 'ше́я'),
  acc(n('n-corazon-rus', 'сердце', 'el corazón', 'n', 33, 'body', { singularOnly: true, ruAccent: 'се́рдце' }), 'се́рдце'),
]

// ============================================================
// Урок 34: транспорт II и поездки
// ============================================================
export const NOUNS_TRANSPORT2: Word[] = [
  acc(n('n-taxi', 'такси', 'el taxi', 'n', 34, 'transport', {
    sgCases: { gen: 'такси', dat: 'такси', acc: 'такси', instr: 'такси', prep: 'такси' },
    ruAccent: 'такси́',
  }), 'такси́'),
  acc(n('n-metro-rus', 'метро', 'el metro', 'n', 34, 'transport', {
    sgCases: { gen: 'метро', dat: 'метро', acc: 'метро', instr: 'метро', prep: 'метро' },
    ruAccent: 'метро́',
  }), 'метро́'),
  acc(n('n-barco', 'корабль', 'el barco', 'm', 34, 'transport', { ruAccent: 'ко́рабль' }), 'ко́рабль'),
  acc(n('n-maleta', 'чемодан', 'la maleta', 'm', 34, 'thing', { ruAccent: 'чемода́н' }), 'чемода́н'),
  acc(n('n-mapa', 'карта', 'el mapa', 'f', 34, 'thing', { ruAccent: 'ка́рта' }), 'ка́рта'),
  acc(n('n-pasaporte', 'паспорт', 'el pasaporte', 'm', 34, 'thing', { ruAccent: 'па́спорт' }), 'па́спорт'),
  acc(n('n-chofer', 'шофёр', 'el chofer', 'm', 34, 'person', { animate: true, ruAccent: 'шофёр' }), 'шофёр'),
]

// ============================================================
// Урок 35: одежда II
// ============================================================
export const NOUNS_CLOTHES2: Word[] = [
  acc(n('n-falda', 'юбка', 'la falda', 'f', 35, 'thing', { ruAccent: 'ю́бка' }), 'ю́бка'),
  acc(n('n-blusa', 'блузка', 'la blusa', 'f', 35, 'thing', { ruAccent: 'блу́зка' }), 'блу́зка'),
  acc(n('n-sueter', 'свитер', 'el suéter', 'm', 35, 'thing', { ruAccent: 'сви́тер' }), 'сви́тер'),
  acc(n('n-calcetines', 'носки', 'los calcetines', 'm', 35, 'thing', {
    pluralOnly: true,
    esInvariable: true,
    plCases: { nom: 'носки́', gen: 'носко́в', dat: 'носка́м', acc: 'носки́', instr: 'носка́ми', prep: 'носках' },
    ruAccent: 'носки́',
  }), 'носки́'),
  acc(n('n-cinturon', 'ремень', 'el cinturón', 'm', 35, 'thing', { ruAccent: 'реме́нь' }), 'реме́нь'),
  acc(n('n-botas', 'сапоги', 'las botas', 'f', 35, 'thing', {
    pluralOnly: true,
    esInvariable: true,
    plCases: { nom: 'сапоги́', gen: 'сапо́г', dat: 'сапога́м', acc: 'сапоги́', instr: 'сапога́ми', prep: 'сапога́х' },
    ruAccent: 'сапоги́',
  }), 'сапоги́'),
  acc(n('n-pijama', 'пижама', 'el pijama', 'f', 35, 'thing', { ruAccent: 'пижама́' }), 'пижама́'),
  acc(n('n-lentes-rus', 'очки', 'los lentes', 'n', 35, 'thing', {
    pluralOnly: true,
    esInvariable: true,
    plCases: { nom: 'очки́', gen: 'очко́в', dat: 'очка́м', acc: 'очки́', instr: 'очка́ми', prep: 'очках' },
    ruAccent: 'очки́',
  }), 'очки́'),
  acc(n('n-bufanda', 'шарф', 'la bufanda', 'm', 35, 'thing', { ruAccent: 'шарф' }), 'шарф'),
]

// ============================================================
// Урок 36: спорт и отдых
// ============================================================
export const NOUNS_SPORT: Word[] = [
  acc(n('n-partido', 'матч', 'el partido', 'm', 36, 'sport', { ruAccent: 'матч' }), 'матч'),
  acc(n('n-equipo', 'команда', 'el equipo', 'f', 36, 'thing', { ruAccent: 'кома́нда' }), 'кома́нда'),
  acc(n('n-concierto', 'концерт', 'el concierto', 'm', 36, 'thing', { ruAccent: 'конце́рт' }), 'конце́рт'),
  acc(n('n-fiesta', 'вечеринка', 'la fiesta', 'f', 36, 'thing', { ruAccent: 'вечери́нка' }), 'вечери́нка'),
  acc(n('n-baile', 'танец', 'el baile', 'm', 36, 'thing', { ruAccent: 'та́нец' }), 'та́нец'),
  acc(n('n-guitarra', 'гитара', 'la guitarra', 'f', 36, 'thing', { ruAccent: 'гита́ра' }), 'гита́ра'),
  acc(n('n-paseo', 'прогулка', 'el paseo', 'f', 36, 'thing', { ruAccent: 'прогу́лка' }), 'прогу́лка'),
  acc(n('n-vacaciones', 'каникулы', 'las vacaciones', 'n', 36, 'abstract', {
    pluralOnly: true,
    esInvariable: true,
    plCases: { nom: 'кани́кулы', gen: 'кани́кул', dat: 'кани́кулам', acc: 'кани́кулы', instr: 'кани́кулами', prep: 'кани́кулах' },
    ruAccent: 'кани́кулы',
  }), 'кани́кулы'),
  acc(n('n-juguete', 'игрушка', 'el juguete', 'f', 36, 'thing', { ruAccent: 'игру́шка' }), 'игру́шка'),
]

// ============================================================
// Урок 39: школа и работа
// ============================================================
export const NOUNS_SCHOOL: Word[] = [
  acc(n('n-cuaderno', 'тетрадь', 'el cuaderno', 'f', 39, 'thing', { ruAccent: 'тетра́дь' }), 'тетра́дь'),
  acc(n('n-mochila', 'рюкзак', 'la mochila', 'm', 39, 'thing', { ruAccent: 'рюкза́к' }), 'рюкза́к'),
  acc(n('n-clase-rus', 'класс', 'la clase', 'm', 39, 'place', { ruAccent: 'класс' }), 'класс'),
  acc(n('n-examen', 'экзамен', 'el examen', 'm', 39, 'thing', { ruAccent: 'экза́мен' }), 'экза́мен'),
  acc(n('n-universidad', 'университет', 'la universidad', 'm', 39, 'place', { ruAccent: 'университе́т' }), 'университе́т'),
  acc(n('n-empresa', 'фирма', 'la empresa', 'f', 39, 'place', { ruAccent: 'фи́рма' }), 'фи́рма'),
  acc(n('n-sueldo', 'зарплата', 'el sueldo', 'f', 39, 'money', { ruAccent: 'зарпла́та' }), 'зарпла́та'),
  acc(n('n-colega', 'коллега', 'el colega', 'm', 39, 'person', { animate: true, ruAccent: 'колле́га' }), 'колле́га'),
  acc(n('n-precio', 'цена', 'el precio', 'f', 39, 'money', { ruAccent: 'цена́' }), 'цена́'),
  acc(n('n-internet', 'интернет', 'internet', 'm', 39, 'thing', {
    sgCases: { gen: 'интерне́та', dat: 'интерне́ту', acc: 'интерне́т', instr: 'интерне́том', prep: 'интерне́те' },
    ruAccent: 'интерне́т',
  }), 'интерне́т'),
  acc(n('n-mensaje', 'сообщение', 'el mensaje', 'n', 39, 'thing', { ruAccent: 'сообще́ние' }), 'сообще́ние'),
  acc(n('n-televisor', 'телевизор', 'el televisor', 'm', 39, 'thing', { ruAccent: 'телеви́зор' }), 'телеви́зор'),
]

// ============================================================
// Урок 41: страны и национальности
// ============================================================
export const NOUNS_COUNTRIES: Word[] = [
  acc(n('n-pais', 'страна', 'el país', 'f', 41, 'place', { ruAccent: 'страна́' }), 'страна́'),
  acc(n('n-rusia', 'Россия', 'Rusia', 'f', 41, 'place', {
    sgCases: { gen: 'Росси́и', dat: 'Росси́и', acc: 'Росси́ю', instr: 'Росси́ей', prep: 'Росси́и' },
    ruAccent: 'Ро́ссия',
  }), 'Ро́ссия'),
  acc(n('n-moscu', 'Москва', 'Moscú', 'f', 41, 'place', {
    sgCases: { gen: 'Москвы́', dat: 'Москве́', acc: 'Москву́', instr: 'Москво́й', prep: 'Москве́' },
    ruAccent: 'Москва́',
  }), 'Москва́'),
  acc(n('n-espana', 'Испания', 'España', 'f', 41, 'place', {
    sgCases: { gen: 'Испа́нии', dat: 'Испа́нии', acc: 'Испа́нию', instr: 'Испа́нией', prep: 'Испа́нии' },
    ruAccent: 'Испа́ния',
  }), 'Испа́ния'),
  acc(n('n-mexico', 'Мексика', 'México', 'f', 41, 'place', {
    sgCases: { gen: 'Ме́ксики', dat: 'Ме́ксике', acc: 'Ме́ксику', instr: 'Ме́ксикой', prep: 'Ме́ксике' },
    ruAccent: 'Ме́ксика',
  }), 'Ме́ксика'),
  acc(n('n-america', 'Америка', 'América', 'f', 41, 'place', {
    sgCases: { gen: 'Аме́рики', dat: 'Аме́рике', acc: 'Аме́рику', instr: 'Аме́рикой', prep: 'Аме́рике' },
    ruAccent: 'Аме́рика',
  }), 'Аме́рика'),
]

export const NOUNS_NATIONALITY: Word[] = [
  acc(n('n-rusia-nac', 'россиянин', 'el ruso', 'm', 41, 'person', { animate: true, ruAccent: 'россия́нин' }), 'россия́нин'),
  acc(n('n-espanol-nac', 'испанец', 'el español', 'm', 41, 'person', { animate: true, ruAccent: 'испа́нец' }), 'испа́нец'),
  acc(n('n-mexicano', 'мексиканец', 'el mexicano', 'm', 41, 'person', { animate: true, ruAccent: 'мексика́нец' }), 'мексика́нец'),
  acc(n('n-americano', 'американец', 'el americano', 'm', 41, 'person', { animate: true, ruAccent: 'америка́нец' }), 'америка́нец'),
]

// ============================================================
// Урок 37: эмоции и характер (прилагательные)
// ============================================================
export const ADJECTIVES_EMOTIONS: Word[] = [
  acc(a('a-zloy', 'злой', 'enojado', 37, 'enojada', { ruAccent: 'зло́й' }), 'зло́й'),
  acc(a('a-nervioso-rus', 'нервный', 'nervioso', 37, 'nerviosa', { ruAccent: 'не́рвный' }), 'не́рвный'),
  acc(a('a-aburrido-rus', 'скучный', 'aburrido', 37, 'aburrida', { ruAccent: 'ску́чный' }), 'ску́чный'),
  acc(a('a-simpatico-rus', 'симпатичный', 'simpático', 37, 'simpática', { ruAccent: 'симпати́чный' }), 'симпати́чный'),
  acc(a('a-serio-rus', 'серьёзный', 'serio', 37, 'seria', { ruAccent: 'серьёзный' }), 'серьёзный'),
  acc(a('a-inteligente-rus', 'умный', 'inteligente', 37, 'inteligente', { ruAccent: 'у́мный' }), 'у́мный'),
  acc(a('a-tonto', 'глупый', 'tonto', 37, 'tonta', { ruAccent: 'глу́пый' }), 'глу́пый'),
  acc(a('a-gordo-rus', 'толстый', 'gordo', 37, 'gorda', { ruAccent: 'то́лстый' }), 'то́лстый'),
  acc(a('a-delgado-rus', 'худой', 'delgado', 37, 'delgada', { ruAccent: 'худо́й' }), 'худо́й'),
  acc(a('a-lleno-rus', 'полный', 'lleno', 37, 'llena', { ruAccent: 'по́лный' }), 'по́лный'),
  acc(a('a-vacio-rus', 'пустой', 'vacío', 37, 'vacía', { ruAccent: 'пусто́й' }), 'пусто́й'),
  acc(a('a-abierto-rus', 'открытый', 'abierto', 37, 'abierta', { ruAccent: 'откры́тый' }), 'откры́тый'),
  acc(a('a-cerrado-rus', 'закрытый', 'cerrado', 37, 'cerrada', { ruAccent: 'закры́тый' }), 'закры́тый'),
  acc(a('a-peligroso', 'опасный', 'peligroso', 37, 'peligrosa', { ruAccent: 'опа́сный' }), 'опа́сный'),
]

// ============================================================
// Урок 40: порядковые числа (прилагательные)
// ============================================================
export const ORDINALS: Word[] = [
  acc(a('a-primero-rus', 'первый', 'primero', 40, 'primera', { ruAccent: 'пе́рвый' }), 'пе́рвый'),
  acc(a('a-segundo-rus', 'второй', 'segundo', 40, 'segunda', { ruAccent: 'второ́й' }), 'второ́й'),
  // «третий» — мягкая основа на «-ь»: третья/третье/третьи (ruA()
  // срезает «-ий» и даёт «третяя» — так не говорят); формы — явно,
  // с ударением для модального окна Formas
  acc(a('a-tercero-rus', 'третий', 'tercero', 40, 'tercera', {
    ruAccent: 'тре́тий',
    adj: { m: 'третий', f: 'третья', n: 'третье', pl: 'третьи' },
    adjAccent: { m: 'тре́тий', f: 'тре́тья', n: 'тре́тье', pl: 'тре́тьи' },
  }), 'тре́тий'),
  acc(a('a-ultimo-rus', 'последний', 'último', 40, 'última', { ruAccent: 'после́дний' }), 'после́дний'),
]

// ============================================================
// Урок 38: глаголы II
// ============================================================
export const VERBS_EXPANSION: Word[] = [
  acc(v('v-preguntar', 'спрашивать', 'preguntar', 38, {
    forms: forms(['спрашиваю', 'спрашиваешь', 'спрашивает', 'спрашиваем', 'спрашиваете', 'спрашивают']),
    formsAccent: forms(['спра́шиваю', 'спра́шиваешь', 'спра́шивает', 'спра́шиваем', 'спра́шиваете', 'спра́шивают']),
    esForms: forms(['pregunto', 'preguntas', 'pregunta', 'preguntamos', 'preguntan', 'preguntan']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['person', 'family'],
    esInf: 'preguntar',
    ruAccent: 'спра́шивать',
  }), 'спра́шивать'),
  acc(v('v-responder', 'отвечать', 'responder', 38, {
    forms: forms(['отвечаю', 'отвечаешь', 'отвечает', 'отвечаем', 'отвечаете', 'отвечают']),
    formsAccent: forms(['отвеча́ю', 'отвеча́ешь', 'отвеча́ет', 'отвеча́ем', 'отвеча́ете', 'отвеча́ют']),
    esForms: forms(['respondo', 'respondes', 'responde', 'respondemos', 'responden', 'responden']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['person', 'family'],
    esInf: 'responder',
    ruAccent: 'отвеча́ть',
  }), 'отвеча́ть'),
  acc(v('v-vender-rus', 'продавать', 'vender', 38, {
    forms: forms(['продаю', 'продаёшь', 'продаёт', 'продаём', 'продаёте', 'продают']),
    formsAccent: forms(['продаю́', 'продаёшь', 'продаёт', 'продаём', 'продаёте', 'продаю́т']),
    esForms: forms(['vendo', 'vendes', 'vende', 'vendemos', 'venden', 'venden']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['thing', 'food', 'drink'],
    esInf: 'vender',
    ruAccent: 'продава́ть',
  }), 'продава́ть'),
  acc(v('v-gastar', 'тратить', 'gastar', 38, {
    forms: forms(['трачу', 'тратишь', 'тратит', 'тратим', 'тратите', 'тратят']),
    formsAccent: forms(['тра́чу', 'тра́тишь', 'тра́тит', 'тра́тим', 'тра́тите', 'тра́тят']),
    esForms: forms(['gasto', 'gastas', 'gasta', 'gastamos', 'gastan', 'gastan']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['money'],
    esInf: 'gastar',
    ruAccent: 'тра́тить',
  }), 'тра́тить'),
  acc(v('v-reir-rus', 'смеяться', 'reír', 38, {
    forms: forms(['смеюсь', 'смеёшься', 'смеётся', 'смеёмся', 'смеётесь', 'смеются']),
    formsAccent: forms(['смею́сь', 'смеёшься', 'смеётся', 'смеёмся', 'смеётесь', 'смею́тся']),
    esForms: forms(['río', 'ríes', 'ríe', 'reímos', 'ríen', 'ríen']),
    aspect: 'imp',
    esInf: 'reír',
    ruAccent: 'смея́ться',
  }), 'смея́ться'),
  acc(v('v-lavar', 'мыть', 'lavar', 38, {
    forms: forms(['мою', 'моешь', 'моет', 'моем', 'моете', 'моют']),
    formsAccent: forms(['мо́ю', 'мо́ешь', 'мо́ет', 'мо́ем', 'мо́ете', 'мо́ют']),
    esForms: forms(['lavo', 'lavas', 'lava', 'lavamos', 'lavan', 'lavan']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['thing'],
    esInf: 'lavar',
    ruAccent: 'мыть',
  }), 'мыть'),
  acc(v('v-cepillar-rus', 'чистить', 'cepillar', 38, {
    forms: forms(['чищу', 'чистишь', 'чистит', 'чистим', 'чистите', 'чистят']),
    formsAccent: forms(['чи́щу', 'чи́стишь', 'чи́стит', 'чи́стим', 'чи́стите', 'чи́стят']),
    esForms: forms(['cepillo', 'cepillas', 'cepilla', 'cepillamos', 'cepillan', 'cepillan']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['thing'],
    esInf: 'cepillar',
    ruAccent: 'чи́стить',
  }), 'чи́стить'),
  acc(v('v-visitar', 'посещать', 'visitar', 38, {
    forms: forms(['посещаю', 'посещаешь', 'посещает', 'посещаем', 'посещаете', 'посещают']),
    formsAccent: forms(['посеща́ю', 'посеща́ешь', 'посеща́ет', 'посеща́ем', 'посеща́ете', 'посеща́ют']),
    esForms: forms(['visito', 'visitas', 'visita', 'visitamos', 'visitan', 'visitan']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['person', 'family', 'place'],
    esInf: 'visitar',
    ruAccent: 'посеща́ть',
  }), 'посеща́ть'),
  acc(v('v-olvidar', 'забывать', 'olvidar', 38, {
    forms: forms(['забываю', 'забываешь', 'забывает', 'забываем', 'забываете', 'забывают']),
    formsAccent: forms(['забыва́ю', 'забыва́ешь', 'забыва́ет', 'забыва́ем', 'забыва́ете', 'забыва́ют']),
    esForms: forms(['olvido', 'olvidas', 'olvida', 'olvidamos', 'olvidan', 'olvidan']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['thing', 'abstract'],
    esInf: 'olvidar',
    ruAccent: 'забыва́ть',
  }), 'забыва́ть'),
  acc(v('v-ensenar-rus', 'учить', 'enseñar', 38, {
    forms: forms(['учу', 'учишь', 'учит', 'учим', 'учите', 'учат']),
    formsAccent: forms(['учу́', 'у́чишь', 'у́чит', 'у́чим', 'у́чите', 'у́чат']),
    esForms: forms(['enseño', 'enseñas', 'enseña', 'enseñamos', 'enseñan', 'enseñan']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['person', 'family', 'language'],
    esInf: 'enseñar',
    ruAccent: 'учи́ть',
  }), 'учи́ть'),
  acc(v('v-dibujar', 'рисовать', 'dibujar', 38, {
    forms: forms(['рисую', 'рисуешь', 'рисует', 'рисуем', 'рисуете', 'рисуют']),
    formsAccent: forms(['рису́ю', 'рису́ешь', 'рису́ет', 'рису́ем', 'рису́ете', 'рису́ют']),
    esForms: forms(['dibujo', 'dibujas', 'dibuja', 'dibujamos', 'dibujan', 'dibujan']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['thing', 'animal'],
    esInf: 'dibujar',
    ruAccent: 'рисова́ть',
  }), 'рисова́ть'),
  acc(v('v-cambiar', 'менять', 'cambiar', 38, {
    forms: forms(['меняю', 'меняешь', 'меняет', 'меняем', 'меняете', 'меняют']),
    formsAccent: forms(['меня́ю', 'меня́ешь', 'меня́ет', 'меня́ем', 'меня́ете', 'меня́ют']),
    esForms: forms(['cambio', 'cambias', 'cambia', 'cambiamos', 'cambian', 'cambian']),
    aspect: 'imp',
    transitive: true,
    objClasses: ['thing', 'money'],
    esInf: 'cambiar',
    ruAccent: 'меня́ть',
  }), 'меня́ть'),
  acc(v('v-llorar', 'плакать', 'llorar', 38, {
    forms: forms(['плачу', 'плачешь', 'плачет', 'плачем', 'плачете', 'плачут']),
    formsAccent: forms(['пла́чу', 'пла́чешь', 'пла́чет', 'пла́чем', 'пла́чете', 'пла́чут']),
    esForms: forms(['lloro', 'lloras', 'llora', 'lloramos', 'lloran', 'lloran']),
    aspect: 'imp',
    esInf: 'llorar',
    ruAccent: 'пла́кать',
  }), 'пла́кать'),
  acc(v('v-gritar', 'кричать', 'gritar', 38, {
    forms: forms(['кричу', 'кричишь', 'кричит', 'кричим', 'кричите', 'кричат']),
    formsAccent: forms(['кричу́', 'кричи́шь', 'кричи́т', 'кричи́м', 'кричи́те', 'крича́т']),
    esForms: forms(['grito', 'gritas', 'grita', 'gritamos', 'gritan', 'gritan']),
    aspect: 'imp',
    esInf: 'gritar',
    ruAccent: 'крича́ть',
    // запреты урока 82 (зеркало impNeg/impU vamos): Не кричи так!
    impT: 'кричи́',
    esImp: 'grita',
    impVy: 'кричи́те',
    esImpVy: 'grite',
  }), 'крича́ть'),
]
