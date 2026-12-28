// ============================================================
// shared/phrases/collocations.ts — белый список сочетаемости.
//
// Генератор фраз собирает слова по шаблонам, и без ограничений
// сочетаемости он порождает абсурд: «уставшая кровать»
// (cansado не описывает неодушевлённое), «пишу кровать»
// (escribir не сочетается с cama), «Они не тоже работают»
// (отрицание не ставится перед всеми наречиями), «Мы читаем
// дешёвую жизнь?» (leer не сочетается с vida), «Она может мочь?»
// (модальный не сочетается с модальным), «No hay la comida»
// (hay — без определённого артикля), «У неё есть три отца»,
// «Una maestra ve a la maestra» (подлежащее = дополнение).
//
// Здесь — ручные белые списки пар:
// 1. ADJ_NOUN_CLASSES + ADJ_NOUN_EXCEPTIONS: какие КЛАССЫ
//    существительных может описывать прилагательное (+ отдельные
//    существительные-исключения). Прилагательные без записи
//    считаются универсальными (хороший/большой/новый сочетаются
//    со всем). Классы, а не отдельные пары — подсчёт фраз
//    остаётся аналитическим и точным.
// 2. VERB_OBJ_ALLOWED: для глагола — разрешённые классы
//    дополнения ПЛЮС отдельные существительные-исключения
//    (escribir → книга, письмо, слово; tener → семья,
//    имущество, время; leer → только книга, письмо…).
//    Запись заменяет собой грубые objClasses из данных глагола.
// 3. TENER_NOUN_IDS / TENER_PLURAL_IDS: существительные,
//    естественно звучащие в конструкциях «У меня есть…»
//    и «У меня есть два/три/четыре…» (padre/madre исключены:
//    у человека не бывает трёх отцов).
// 4. PREVERB_NEG_OK / NEG_BEFORE_ADVERB_RU: допустимость
//    «no + наречие». «No siempre» — корректно; «No también»,
//    «No casi» — нет (для них отрицание строится иначе).
// ============================================================

import type { NounClass, Word } from '../types'

// ============================================================
// 1. Прилагательное × существительное
// ============================================================

/** Классы существительных, которые прилагательное описывает корректно.
 *  Пустой список = только существительные из ADJ_NOUN_EXCEPTIONS. */
export const ADJ_NOUN_CLASSES: Record<string, readonly NounClass[]> = {
  // ==== Реальные прилагательные словаря (a-* из adjectives.ts) ====
  // Вкус: только еда и напитки — «вкусный телефон», «вкусный человек» — нет
  'a-vkusnyy': ['food', 'drink'],
  // Цена: предметы, еда, напитки; места — только с ценой (исключения):
  // «дешёвая школа», «дешёвый парк» — нет
  'a-dorogoy': ['thing', 'food', 'drink'],
  'a-deshevy': ['thing', 'food', 'drink'],
  // Длина: предметы и места — «Мы — длинные», «длинный кофе» — не
  // генерируем (жалоба пользователя); про людей тоже не говорят
  'a-dlinnyy': ['thing', 'place'],
  'a-korotkiy': ['thing', 'place'],
  // Сила: люди и напитки («крепкий кофе»); дождь/ветер/боль/лекарство —
  // исключения: «сильный суп», «слабый хлеб» — нет
  'a-silnyy': ['person', 'family', 'drink'],
  'a-slabyy': ['person', 'family', 'drink'],
  // Красота: люди и осязаемое («красивые деньги» — нет)
  'a-krasivyy': ['person', 'family', 'thing', 'place'],

  // ==== B1 (уроки 105–107): эмоции и характер — только одушевлённые ====
  // грустный/честный/ленивый/надёжный/жадный/рад — о людях;
  // «честная книга», «ленивое море» — нет
  'a-grustnyy': ['person', 'family'],
  'a-chestnyy': ['person', 'family'],
  'a-lenivyy': ['person', 'family'],
  'a-nadezhnyy': ['person', 'family'],
  'a-zhadnyy': ['person', 'family'],
  'a-rad': ['person', 'family'],
  // спокойный: человек, место, ночь/день (спокойное море — figurатив нет)
  'a-spokoynyy': ['person', 'family', 'place', 'time'],

  // ==== Записи ниже — ключи-заготовки из vamos (a-caro, a-blanco, a-zloy…):
  // таких id в словаре davai нет — строки инертны, оставлены для мержа ====

  // Состояния человека (estar): только одушевлённые
  'a-cansado': ['person', 'family'],
  'a-contento': ['person', 'family'],
  'a-triste': ['person', 'family'],
  'a-feliz': ['person', 'family'],
  'a-enfermo': ['person', 'family'],
  'a-ocupado': ['person', 'family'],
  'a-libre': ['person', 'family'],
  'a-tranquilo': ['person', 'family', 'place', 'abstract', 'time'], // спокойный человек, спокойная ночь

  // Температура: предметы, еда, напитки (не люди)
  'a-caliente': ['food', 'drink', 'thing'],
  'a-frio': ['food', 'drink', 'thing'],

  // Чистота: предметы, места, напитки
  'a-limpio': ['thing', 'place', 'drink'],
  'a-sucio': ['thing', 'place', 'drink'],

  // Возраст: только люди (молодое вино — figurатив, не берём)
  'a-joven': ['person', 'family'],

  // Характер и эмоции (урок 37, волна 3): только одушевлённые
  'a-zloy': ['person', 'family'],
  'a-nervioso-rus': ['person', 'family'],
  'a-simpatico-rus': ['person', 'family'],
  'a-serio-rus': ['person', 'family'],
  'a-inteligente-rus': ['person', 'family'],
  'a-tonto': ['person', 'family'],
  'a-gordo-rus': ['person', 'family', 'animal'],
  'a-delgado-rus': ['person', 'family', 'animal'],
  // скучающий человек / скучная книга — только произведения и занятия
  // («скучная дверь/чашка» — нет; аудит сочетаемости)
  'a-aburrido-rus': ['person', 'family'],

  // Заполненность и состояния предметов (урок 37)
  // полный/пустой — вместилища и помещения: «полный стакан/автобус»,
  // «пустая комната»; не «полное молоко», «пустой телефон» (аудит сочетаемости)
  'a-lleno-rus': [],
  'a-vacio-rus': [],
  // открытый/закрытый — двери, окна, книги и заведения: «открытый
  // телефон» — нет (аудит сочетаемости)
  'a-abierto-rus': [],
  'a-cerrado-rus': [],
  // опасный — улица/море/лестница и опасные звери: «опасная чашка» — нет
  'a-peligroso': [],
  'a-comodo': [],
  'a-seco': ['thing'],
  'a-mojado': ['thing'],
  'a-pesado': ['thing'],
  'a-ligero': ['thing'],
  // Люди (уроки 42–51): удивлённый/влюблённый/несимпатичный/женатый/холостой
  'a-sorprendido': ['person', 'family'],
  'a-enamorado': ['person', 'family'],
  'a-antipatico': ['person', 'family'],
  'a-casado': ['person', 'family'],
  'a-soltero': ['person', 'family'],

  // Внешность и размер: люди и осязаемое
  'a-bonito': ['person', 'family', 'thing', 'place'],
  'a-feo': ['person', 'family', 'thing', 'place'],
  'a-alto': ['person', 'family', 'thing', 'place'], // высокий человек, высокий дом
  'a-bajo': ['person', 'family', 'thing', 'place'],

  // ==== Волна 5 (уроки 61–75, P4): точечные дополнения A2 ====
  // Чистота (зеркало limpio/sucio): предметы, места, напитки
  'a-chistyy': ['thing', 'place', 'drink'],
  'a-gryaznyy': ['thing', 'place', 'drink'],
  // Свободный/занятый: люди и помещения («свободный стол/номер»)
  'a-svobodnyy': ['person', 'family', 'place'],
  'a-zanyatyy': ['person', 'family', 'place'],
  // Здоровье: только одушевлённые («здоровая книга» — нет)
  'a-zdorovyy': ['person', 'family'],
  'a-bolnoy': ['person', 'family'],
  // Громкость: голоса, устройства и помещения
  'a-gromkiy': ['person', 'thing', 'place', 'abstract'],
  'a-tikhiy': ['person', 'thing', 'place', 'abstract'],
  // Ширина: предметы и места
  'a-shirokiy': ['thing', 'place'],
  'a-uzkiy': ['thing', 'place'],
  // Температура: еда, напитки, предметы («тёплый человек» — figurатив, нет)
  'a-teplyy': ['food', 'drink', 'thing'],
  'a-prohladnyy': ['food', 'drink', 'thing'],
  // Погода существительное не описывает: «дождливая книга» — нет
  // (тема времён года — отдельный шаблон t-seasons с контролируемым рендером)
  'a-dozhdlivyy': [],
  'a-snezhnyy': [],
  // Определители-прилагательные: в общие оси не идут («самая книга»,
  // «каждые книги», «такой вода» — не говорят); живут в своих
  // шаблонах (t-drugoy-need, t-kazhdyy-den)
  'a-kazhdyy': [],
  'a-samyy': [],
  'a-takoy': [],
  // Внешность II (урок 73): люди + осязаемое для размера
  'a-vysokyy': ['person', 'family', 'thing', 'place'],
  'a-nizkiy': ['person', 'family', 'thing', 'place'],
  'a-molodoy': ['person', 'family'],
  'a-sedoy': ['person', 'family'],
  'a-veselyy': ['person', 'family'],
  'a-skromnyy': ['person', 'family'],
  'a-modnyy': ['person', 'family', 'thing'],
  // Известный: люди, места, произведения
  'a-izvestnyy': ['person', 'family', 'place', 'thing', 'abstract'],

  // Сложность: только задачи, языки и отдельные понятия —
  // «лёгкая кровать», «трудное молоко» — не генерируем
  'a-facil': [],
  'a-dificil': [],

  // Значимость и интерес: понятия, языки, книги, люди, время, спорт, музыка
  'a-importante': ['abstract', 'language', 'person', 'time'],
  'a-interesante': ['abstract', 'language', 'thing', 'person', 'time', 'sport', 'music'],

  // Скорость: люди и транспорт — «быстрая фотография» — не генерируем
  'a-rapido': ['person', 'family'],
  'a-lento': ['person', 'family'],

  // Цена: предметы, еда, места (не абстрактное — «дешёвая любовь» невозможна)
  'a-caro': ['thing', 'food', 'drink', 'place'],
  'a-barato': ['thing', 'food', 'drink', 'place'],

  // Цвета: предметы, еда, напитки, места («белый дом»), не люди
  'a-blanco': ['thing', 'food', 'drink', 'place'],
  'a-negro': ['thing', 'food', 'drink', 'place'],
  'a-rojo': ['thing', 'food', 'drink', 'place'],
  'a-verde': ['thing', 'food', 'drink', 'place'],
  'a-azul': ['thing', 'food', 'drink', 'place'],
  'a-amarillo': ['thing', 'food', 'drink', 'place'],
  // Цвета II (урок 42, волна 4): предметы, еда, напитки, животные («серая
  // кошка»); не места — «оранжевый парк», «розовая школа» — нет
  // (аудит сочетаемости)
  'a-gris': ['thing', 'food', 'drink', 'animal'],
  'a-marron': ['thing', 'food', 'drink', 'animal'],
  'a-rosa': ['thing', 'food', 'drink', 'animal'],
  'a-naranja': ['thing', 'food', 'drink', 'animal'],
  'a-morado': ['thing', 'food', 'drink', 'animal'],

  // Вкус и богатство: еда/напитки — «вкусный», люди/семья — «богатый»
  'a-rico': ['food', 'drink', 'person', 'family'],
  'a-dulce': ['food', 'drink'],
  'a-delicioso': ['food', 'drink'],

  // Знаменитость и бедность: люди, места, произведения
  'a-famoso': ['person', 'family', 'place', 'thing'],
  'a-pobre': ['person', 'family', 'place'],

  // Погода (урок 38): облака/ясность — только о погоде (климате),
  // в общие пулы не попадают: «ясная книга», «облачный стол» — нет
  'a-nublado': [],
  'a-despejado': [],
}

/** Отдельные существительные, разрешённые поверх классов */
export const ADJ_NOUN_EXCEPTIONS: Record<string, readonly string[]> = {
  // лёгкий/трудный — только задачи, языки и понятия: «лёгкая кровать» — нет
  'a-facil': ['n-zadanie', 'n-palabra', 'n-leccion', 'n-den'],
  'a-dificil': ['n-zadanie', 'n-palabra', 'n-leccion', 'n-vremya', 'n-zhizn'],
  // быстрый/медленный — люди, машина, ответ
  'a-rapido': ['n-mashina', 'n-avtobus', 'n-respuesta'],
  'a-lento': ['n-mashina', 'n-avtobus'],
  // дешёвый/дорогой — жизнь и музыка: «жизнь здесь дешёвая»
  'a-caro': ['n-zhizn', 'n-muzyka'],
  'a-barato': ['n-zhizn', 'n-muzyka'],
  // богатый — о городе: «богатый город»
  'a-rico': ['n-gorod'],
  // ==== Реальные прилагательные словаря ====
  // длинный/короткий — произведения и день: «длинная книга»,
  // «длинная песня», «длинный день» (un día largo — обычная фраза)
  'a-dlinnyy': ['n-kniga', 'n-pesnya', 'n-igra', 'n-den'],
  'a-korotkiy': ['n-kniga', 'n-pesnya', 'n-igra', 'n-den'],
  // сила — о дожде, ветре, боли и лекарствах: «сильный дождь», «слабая боль»
  'a-silnyy': ['n-dozhd', 'n-veter', 'n-bol', 'n-lekarstvo'],
  'a-slabyy': ['n-dozhd', 'n-veter', 'n-bol', 'n-lekarstvo'],
  // цена — о местах с ценой и о жизни: «дешёвый ресторан», «дешёвая жизнь»
  'a-dorogoy': ['n-restoran', 'n-kafe', 'n-magazin', 'n-zhizn'],
  'a-deshevy': ['n-restoran', 'n-kafe', 'n-magazin', 'n-zhizn'],
  // скучный — произведения и занятия: «скучный фильм/урок/игра»
  'a-aburrido-rus': ['n-film', 'n-kniga', 'n-pesnya', 'n-video', 'n-historia', 'n-rabota', 'n-den', 'n-igra', 'n-leccion'],
  // полный/пустой — вместилища и помещения: «полный стакан/автобус»,
  // «пустая комната/дом»; не «полное молоко», «пустой телефон»
  'a-lleno-rus': ['n-stakan', 'n-chashka', 'n-butylka', 'n-kuvshin', 'n-plato', 'n-komnata', 'n-dom', 'n-avtobus', 'n-restoran', 'n-kafe', 'n-magazin', 'n-teatro', 'n-kino'],
  'a-vacio-rus': ['n-stakan', 'n-chashka', 'n-butylka', 'n-kuvshin', 'n-plato', 'n-komnata', 'n-dom', 'n-avtobus', 'n-restoran', 'n-kafe', 'n-magazin', 'n-teatro', 'n-kino'],
  // открытый/закрытый — двери, окна, книги, сумки и заведения
  'a-abierto-rus': ['n-dver', 'n-okno', 'n-kniga', 'n-sumka', 'n-magazin', 'n-restoran', 'n-kafe', 'n-kino', 'n-teatro', 'n-muzeo'],
  'a-cerrado-rus': ['n-dver', 'n-okno', 'n-kniga', 'n-sumka', 'n-magazin', 'n-restoran', 'n-kafe', 'n-kino', 'n-teatro', 'n-muzeo'],
  // опасный — улица/море/лестница и опасные звери: «опасный крокодил»
  'a-peligroso': ['n-ulitsa', 'n-lugar', 'n-mar', 'n-escalera', 'n-perro', 'n-serpiente', 'n-oso', 'n-muravey'],
  // удобный — мебель, обувь, машина и жильё: «удобный стул/диван/кровать»
  'a-comodo': ['n-stul', 'n-sofa', 'n-krovat', 'n-mashina', 'n-botinok', 'n-bota', 'n-dom', 'n-komnata'],
}

/** Запрещённые пары «прилагательное × существительное» — сильнее классов:
 *  цвета не описывают фильмы и фото («чёрный фильм», «красное фото» —
 *  по-испански только «película en blanco y negro», «foto en blanco y negro») */
export const ADJ_NOUN_DENY: Record<string, readonly string[]> = {
  // цвета не описывают фильм/фото («película en blanco y negro»)
  'a-blanco': ['n-film', 'n-foto'],
  'a-negro': ['n-film', 'n-foto'],
  'a-rojo': ['n-film', 'n-foto'],
  'a-verde': ['n-film', 'n-foto'],
  'a-azul': ['n-film', 'n-foto'],
  'a-amarillo': ['n-film', 'n-foto'],
  'a-gris': ['n-film', 'n-foto'],
  'a-marron': ['n-film', 'n-foto'],
  'a-rosa': ['n-film', 'n-foto'],
  'a-naranja': ['n-film', 'n-foto'],
  'a-morado': ['n-film', 'n-foto'],
  // размер не описывает вещество и длительность: «маленькая соль»,
  // «маленькая минута», «большой год» — не генерируем
  'a-pequeno': ['n-sol', 'n-myaso', 'n-minuta', 'n-chas', 'n-vremya', 'n-god', 'n-mesyats', 'n-nedelya', 'n-den', 'n-utro', 'n-vecher', 'n-noch'],
  'a-grande': ['n-minuta', 'n-chas', 'n-vremya', 'n-god', 'n-mesyats', 'n-nedelya', 'n-utro', 'n-vecher', 'n-noch'],
  // температура не про стекло: «горячее окно» — нет
  'a-caliente': ['n-okno'],
  'a-frio': ['n-okno'],
  // «удивлённый дом», «женатый стол» — нет
  'a-sorprendido': ['n-dom', 'n-shkola'],
  'a-enamorado': ['n-dom', 'n-shkola'],
  'a-casado': ['n-krovat', 'n-stol', 'n-sofa'],
  'a-soltero': ['n-krovat', 'n-stol', 'n-sofa'],
  // ==== Реальные прилагательные словаря ====
  // размер и новизна — не про длительности и погоду: «большой час»,
  // «новый дождь», «старая погода» — не генерируем
  'a-bolshoy': ['n-minuta', 'n-chas', 'n-vremya', 'n-nedelya', 'n-mesyats', 'n-god'],
  'a-malenkiy': ['n-minuta', 'n-chas', 'n-vremya', 'n-nedelya', 'n-mesyats', 'n-god'],
  // «новый день» — допустимо (cada día es nuevo), остальное время и погода — нет
  'a-novyy': ['n-minuta', 'n-chas', 'n-vremya', 'n-nedelya', 'n-mesyats', 'n-god', 'n-noch', 'n-vecher', 'n-utro', 'n-pogoda', 'n-zhar', 'n-dozhd', 'n-sneg', 'n-veter', 'n-solntse'],
  'a-staryy': ['n-minuta', 'n-chas', 'n-vremya', 'n-nedelya', 'n-mesyats', 'n-god', 'n-noch', 'n-vecher', 'n-utro', 'n-den', 'n-pogoda', 'n-zhar', 'n-dozhd', 'n-sneg', 'n-veter', 'n-solntse'],
  // красота — не про деньги: «красивые деньги» — нет
  'a-krasivyy': ['n-peso', 'n-rubli', 'n-dengi'],
  // цена — не про длительности: «дешёвый час» — нет
  'a-dorogoy': ['n-minuta', 'n-chas', 'n-vremya', 'n-nedelya', 'n-mesyats', 'n-god'],
  'a-deshevy': ['n-minuta', 'n-chas', 'n-vremya', 'n-nedelya', 'n-mesyats', 'n-god'],
  // вкус — не про соль: «вкусная соль» — нет (в исключениях запись
  // РАЗРЕШАЛА «вкусную соль» — перенесено в запрет)
  'a-vkusnyy': ['n-sol'],
  // крепкий/слабый — не про воду, молоко, газировку, коктейль и сок:
  // «крепкая вода» — нет (зеркало vamos)
  'a-silnyy': ['n-voda', 'n-moloko', 'n-gazirovka', 'n-kokteyl', 'n-jugo-rus'],
  'a-slabyy': ['n-voda', 'n-moloko', 'n-gazirovka', 'n-kokteyl', 'n-jugo-rus'],
  // длина — не про двери и окна: «короткая дверь», «длинное окно» — нет
  // (про них говорят «высокая»; аудит сочетаемости)
  'a-dlinnyy': ['n-dver', 'n-okno'],
  'a-korotkiy': ['n-dver', 'n-okno'],
}

/** Прилагательное семантически сочетается с существительным?
 *  Кеш пар: чистая функция по трём таблицам, но за один проход прироста
 *  вызывается сотни тысяч раз (кандидаты × узлы × ось adj), а уникальных
 *  пар всего O(|ADJ|×|NOUN|) — ключ Map дешевле цепочки проверок
 *  (зеркало vamos 4688112: adjSemCompatible + ADJ_SEM_CACHE) */
const ADJ_SEM_CACHE = new Map<string, boolean>()
export function adjSemCompatible(adj: Word, noun: Word): boolean {
  const key = `${adj.id}|${noun.id}`
  const hit = ADJ_SEM_CACHE.get(key)
  if (hit !== undefined) return hit
  const out = adjSemCompatibleCalc(adj, noun)
  if (ADJ_SEM_CACHE.size > 300_000) ADJ_SEM_CACHE.clear()
  ADJ_SEM_CACHE.set(key, out)
  return out
}

/** Чистое ядро совместимости — без кеша (белые списки) */
function adjSemCompatibleCalc(adj: Word, noun: Word): boolean {
  if (ADJ_NOUN_DENY[adj.id]?.includes(noun.id)) return false
  if (ADJ_NOUN_EXCEPTIONS[adj.id]?.includes(noun.id)) return true
  const allowed = ADJ_NOUN_CLASSES[adj.id]
  if (!allowed) return true // универсальное: хороший, большой, новый…
  if (allowed.length === 0) return false // только исключения
  return !!noun.nounClass && allowed.includes(noun.nounClass)
}

/** Прилагательное сочетается с лицом (местоимение-подлежащее):
 *  «Я — молодой» — да, «Я — дешёвый», «Молоко — трудное» — нет */
export function adjPersonCompatible(adj: Word): boolean {
  const allowed = ADJ_NOUN_CLASSES[adj.id]
  if (!allowed) return true
  return allowed.includes('person') || allowed.includes('family')
}

// ============================================================
// 2. Глагол × прямое дополнение
// ============================================================

/** Правило дополнения: классы + отдельные существительные-исключения */
export interface VerbObjRule {
  classes: readonly NounClass[]
  nouns: readonly string[]
  /** Точечный запрет внутри разрешённых классов:
   *  готовить (food) — но «готовить соль/мёд» нет */
  deny?: readonly string[]
}

/** «Иметь»: семья, имущество, время — но не еда («мало курицы»),
 *  не музыка/жизнь/слово («есть музыка») и не абстрактные дни */
export const TENER_NOUN_IDS: readonly string[] = [
  // семья и близкие (урок 3, 26)
  'n-semya', 'n-mama', 'n-papa', 'n-mat', 'n-otets', 'n-brat', 'n-sestra', 'n-syn', 'n-doch',
  'n-zhena', 'n-muzh', 'n-rebenok', 'n-drug', 'n-podruga',
  'n-abuelo', 'n-abuela', 'n-tio', 'n-tia', 'n-primo', 'n-sobrino', 'n-sobrina', 'n-nieto', 'n-nieta', 'n-pareja',
  // еда и напитки дома (урок 5, 22, 29, 46)
  'n-khleb', 'n-voda', 'n-kofe', 'n-chay', 'n-sakhar', 'n-sol', 'n-sup', 'n-myaso', 'n-ryba', 'n-syr',
  'n-yaytso', 'n-yabloko', 'n-frukt', 'n-ris', 'n-kuritsa', 'n-maslo', 'n-menu',
  'n-naranja', 'n-limon', 'n-fresa', 'n-papa-rus', 'n-cebolla', 'n-zanahoria', 'n-pastel', 'n-helado',
  'n-chocolate', 'n-jugo-rus', 'n-jamon', 'n-salchicha', 'n-desayuno', 'n-almuerzo', 'n-cena-rus',
  'n-ensalada', 'n-pimiento', 'n-galleta', 'n-maiz', 'n-frijol',
  // имущество и вещи (урок 13, 15, 16, 22, 30, 44, 49, 51)
  'n-dom', 'n-kniga', 'n-telefon', 'n-kompyuter', 'n-sumka', 'n-igra', 'n-zadanie', 'n-schet',
  'n-lekarstvo', 'n-nevera', 'n-plato', 'n-espejo', 'n-lampara', 'n-juguete', 'n-guitarra',
  'n-sofa', 'n-alfombra', 'n-estufa', 'n-escalera',
  'n-komnata', 'n-kuhnya', 'n-stol', 'n-stul', 'n-krovat', 'n-vannaya',
  'n-mashina', 'n-camara', 'n-radio', 'n-video', 'n-piano',
  // волна 4, продолжение: посуда (59) и фрукты (56) — домашний запас
  'n-kastryulya', 'n-skovoroda', 'n-durshlag', 'n-butylka', 'n-kuvshin', 'n-bokal', 'n-salfetka', 'n-stupka',
  'n-mango', 'n-ananas', 'n-papaya', 'n-avokado', 'n-mamey',
  'n-bota', 'n-guante', 'n-boton',
  // питомцы (урок 27, 47)
  'n-perro', 'n-gato', 'n-pajaro', 'n-caballo', 'n-oso', 'n-tortuga', 'n-conejo', 'n-planta',
  // время, деньги, работа, мысли (урок 10, 11, 13, 39, 45)
  'n-vremya', 'n-dengi', 'n-rabota', 'n-problema', 'n-pregunta', 'n-respuesta', 'n-idea', 'n-historia',
  'n-zadanie', 'n-moneda', 'n-tarjeta',
  'n-problema', 'n-pregunta', 'n-respuesta', 'n-idea', 'n-historia', 'n-palabra', 'n-nombre', 'n-cosa', 'n-lugar', 'n-parte', 'n-manera', 'n-razon', 'n-verdad',
  // поездки и школа (урок 20, 34, 39)
  'n-maleta', 'n-mapa', 'n-pasaporte', 'n-cuaderno', 'n-mochila', 'n-mensaje', 'n-televisor', 'n-bilet',
  // волна 5 (уроки 67–72, P4): русская еда, дом II, деньги и техника
  'n-borsch', 'n-blin', 'n-kasha', 'n-varenye', 'n-tvorog', 'n-smetana',
  'n-kefir', 'n-grechka', 'n-lapsha', 'n-pelmeni', 'n-ikra', 'n-sguschyonka',
  'n-zanaveska', 'n-podushka', 'n-odeyalo', 'n-shkaf', 'n-veshalka',
  'n-rozetka', 'n-zamok',
  'n-koshelek', 'n-chek', 'n-paket', 'n-adres',
  'n-zvonok', 'n-zaryadka', 'n-naushniki', 'n-ekran', 'n-klaviatura', 'n-mysh',
]

/** Существительные, естественно звучащие во мн.ч. с числом:
 *  «два брата», «три книги» — но не «три отца», «трое денег» */
export const TENER_PLURAL_IDS: readonly string[] = [
  // семья
  'n-brat', 'n-sestra', 'n-syn', 'n-doch', 'n-drug', 'n-podruga', 'n-rebenok',
  'n-primo', 'n-sobrino', 'n-sobrina', 'n-nieto', 'n-nieta',
  // питомцы
  'n-perro', 'n-gato', 'n-pajaro', 'n-caballo', 'n-oso', 'n-tortuga', 'n-conejo',
  // вещи и имущество
  'n-kniga', 'n-telefon', 'n-kompyuter', 'n-sumka', 'n-igra', 'n-zadanie',
  'n-plato', 'n-juguete', 'n-guitarra', 'n-cuaderno', 'n-mochila', 'n-mensaje',
  'n-mashina', 'n-camara', 'n-bota', 'n-guante', 'n-boton',
  'n-sofa', 'n-alfombra', 'n-estufa', 'n-escalera',
  'n-komnata', 'n-kuhnya', 'n-stol', 'n-stul', 'n-krovat', 'n-vannaya',
  'n-pastilla', 'n-receta', 'n-moneda', 'n-tarjeta',
  'n-yaytso', 'n-yabloko', 'n-limon', 'n-naranja',
  // волна 4, продолжение: посуда и фрукты — «две сковороды», «два манго»
  'n-kastryulya', 'n-skovoroda', 'n-butylka', 'n-kuvshin', 'n-bokal', 'n-mango', 'n-arbuz', 'n-avokado',
  // волна 5: блины, пельмени, наушники, наличные — естественны во мн.ч.
  'n-blin', 'n-pelmeni', 'n-naushniki', 'n-nalichnye',
]

/** Еда и напитки (для «дать/платить/делать» — ручные списки) */
const FOOD_DRINK: readonly string[] = [
  'n-khleb', 'n-voda', 'n-kofe', 'n-chay', 'n-sakhar', 'n-sol', 'n-sup', 'n-myaso', 'n-ryba', 'n-syr',
  'n-yaytso', 'n-yabloko', 'n-frukt', 'n-ris', 'n-kuritsa', 'n-maslo', 'n-menu',
  'n-naranja', 'n-limon', 'n-fresa', 'n-papa-rus', 'n-cebolla', 'n-zanahoria', 'n-pastel', 'n-helado',
  'n-chocolate', 'n-jugo-rus', 'n-jamon', 'n-salchicha', 'n-desayuno', 'n-almuerzo', 'n-cena-rus',
  'n-ensalada', 'n-pimiento', 'n-galleta', 'n-maiz', 'n-frijol',
  // волна 4, продолжение (46, 56–58): фрукты Кубы, viandas, морская еда, продукты
  'n-mango', 'n-ananas', 'n-papaya', 'n-guava', 'n-mamey', 'n-avokado', 'n-arbuz', 'n-vinograd',
  'n-chesnok', 'n-kapusta', 'n-ogurets', 'n-tykva', 'n-yuka', 'n-malanga', 'n-batat',
  'n-langust', 'n-krevetka', 'n-krab', 'n-osminog', 'n-kalmar', 'n-ulitka', 'n-tunets', 'n-sardina',
  'n-nut', 'n-chechevitsa', 'n-konfeta', 'n-myod', 'n-gazirovka', 'n-kokteyl',
]

/** Глаголы, чьи грубые objClasses порождают абсурд — с точным списком.
 *  Запись ЗАМЕНЯЕТ грубые objClasses (как в vamos). id — реальные слова
 *  davai: «читаю жизнь», «вожу книгу», «отвечаю маму» (нужен дательный) — не генерируем. */
export const VERB_OBJ_ALLOWED: Record<string, VerbObjRule> = {
  // ---------- волна B1 (уроки 85–120): точные списки новых глаголов ----------
  // сделать: задание/работа/фото — «сделал книгу/маму» нет
  'v-sdelat': { classes: [], nouns: ['n-zadanie', 'n-rabota', 'n-foto'] },
  // прочитать — как читать (книга/слово/история/меню)
  'v-prochitat': { classes: [], nouns: ['n-kniga', 'n-palabra', 'n-historia', 'n-menu', 'n-statya'] },
  // написать: письмо/сообщение/статью/слово — «написал маму» нет
  'v-napisat': { classes: [], nouns: ['n-pismo', 'n-mensaje', 'n-statya', 'n-palabra'] },
  // купить: еда/напитки + вещи и билет — «купил маму/время» нет
  'v-kupit': { classes: ['food', 'drink', 'thing'], deny: ['n-vremya', 'n-rabota', 'n-dom', 'n-kvartira'], nouns: ['n-bilet', 'n-podarok'] },
  // получить: зарплату/письмо/сообщение/подарок/ответ/визу —
  // «получил проблему» нет
  'v-poluchit': { classes: [], nouns: ['n-sueldo', 'n-pismo', 'n-mensaje', 'n-podarok', 'n-respuesta', 'n-viza'] },
  // подписать: договор/документ — «подписал маму» нет
  'v-podpisat': { classes: [], nouns: ['n-dogovor', 'n-dokument'] },
  // заполнить: анкету/документ
  'v-zapolnit': { classes: [], nouns: ['n-anketa', 'n-dokument'] },
  // решить: проблему/вопрос/задание
  'v-reshit': { classes: [], nouns: ['n-problema', 'n-pregunta', 'n-zadanie'] },
  // выполнить: задание/работу
  'v-vypolnit': { classes: [], nouns: ['n-zadanie', 'n-rabota'] },
  // объяснить: вопрос/задание/смысл — «объяснил слово» тоже
  'v-obyasnit': { classes: [], nouns: ['n-pregunta', 'n-zadanie', 'n-smyisl', 'n-palabra'] },
  // повторить: слово/вопрос/урок
  'v-povtorit': { classes: [], nouns: ['n-palabra', 'n-pregunta', 'n-leccion'] },
  // фотографировать: люди и живописные места — «фотографирую стол» нет
  'v-fotografirovat': { classes: [], nouns: ['n-semya', 'n-drug', 'n-podruga', 'n-rebenok', 'n-mar', 'n-gorod', 'n-park', 'n-plaza', 'n-bosque', 'n-perro', 'n-gato'] },
  // заправлять: только машину
  'v-zapravlyat': { classes: [], nouns: ['n-mashina'] },
  // позвать: близкие люди — «позвал врача» тоже можно
  'v-pozvat': { classes: [], nouns: ['n-drug', 'n-podruga', 'n-semya', 'n-brat', 'n-sestra', 'n-mama', 'n-papa'] },
  // объяснить/повторить — выше; «сделал» и др. B1-глаголы добавлены
  // перед основным списком (см. волну B1)

  // ---------- чтение/письмо/память/речь: «читаю жизнь», «верю историю» — нет ----------
  'v-chitat': { classes: [], nouns: ['n-kniga', 'n-palabra', 'n-historia', 'n-menu'] },
  'v-pisat': { classes: [], nouns: ['n-mensaje', 'n-kniga', 'n-historia', 'n-nombre', 'n-palabra'] },
  'v-znat': { classes: [], nouns: ['n-respuesta', 'n-historia', 'n-palabra', 'n-nombre', 'n-leccion'] },
  'v-govorit': { classes: [], nouns: ['n-verdad'] },
  'v-slushat': { classes: [], nouns: ['n-muzyka', 'n-pesnya', 'n-radio', 'n-historia'] },
  // смотреть: то, что смотрят — «смотрел спорт/стул» нет (аудит фраз)
  'v-smotret': { classes: [], nouns: ['n-futbol', 'n-video', 'n-televisor', 'n-film', 'n-partido', 'n-foto'] },
  // целовать/обнимать: семья, пара и близкие — «целую студентку/учителя» нет
  // (аудит фраз; зеркало vamos)
  'v-besar': { classes: [], nouns: ['n-mama', 'n-papa', 'n-brat', 'n-sestra', 'n-abuelo', 'n-abuela', 'n-syn', 'n-doch', 'n-muzh', 'n-zhena', 'n-drug', 'n-podruga'] },
  'v-abrazar': { classes: [], nouns: ['n-mama', 'n-papa', 'n-brat', 'n-sestra', 'n-abuelo', 'n-abuela', 'n-syn', 'n-doch', 'n-muzh', 'n-zhena', 'n-drug', 'n-podruga'] },

  // ---------- иметь/хотеть/искать/терять ----------
  'v-tener': { classes: [], nouns: TENER_NOUN_IDS },
  // ---- волна 5 (P4): точные списки для новых глаголов ----
  // брать: еда/напитки + сумки/билеты — «беру стол/маму» нет
  'v-brat': { classes: ['food', 'drink'], nouns: ['n-bilet', 'n-koshelek', 'n-sumka', 'n-maleta', 'n-paket'] },
  // носить: одежда — «ношу телефон» нет
  'v-nosit': { classes: [], nouns: ['n-futbolka', 'n-shtany', 'n-platye', 'n-kurtka', 'n-palto', 'n-shlyapa', 'n-falda', 'n-blusa', 'n-sueter', 'n-calcetines', 'n-pijama', 'n-lentes-rus', 'n-bufanda', 'n-bota', 'n-guante', 'n-odezhda', 'n-rubashka'] },
  // гладить: одежда и бельё — «глажу кошку/телефон» нет
  'v-gladit': { classes: [], nouns: ['n-futbolka', 'n-shtany', 'n-platye', 'n-kurtka', 'n-palto', 'n-rubashka', 'n-blusa', 'n-sueter', 'n-odeyalo', 'n-odezhda'] },
  // стирать: одежда и бельё
  'v-stirat': { classes: [], nouns: ['n-futbolka', 'n-shtany', 'n-platye', 'n-kurtka', 'n-rubashka', 'n-blusa', 'n-sueter', 'n-odeyalo', 'n-odezhda', 'n-calcetines'] },
  // вешать: одежда
  'v-veshat': { classes: [], nouns: ['n-futbolka', 'n-shtany', 'n-platye', 'n-kurtka', 'n-palto', 'n-rubashka', 'n-blusa', 'n-sueter', 'n-odezhda', 'n-toalla'] },
  // поливать: цветы и растения — «поливаю телефон» нет
  'v-polivat': { classes: [], nouns: ['n-flor', 'n-planta'] },
  // «хочу танец/сообщение/дверь/окно/стену» нет — deny внутри thing
  // (аудит фраз; зеркало vamos; дверь и окно не «хотят» — аудит сочетаемости)
  'v-khotet': { classes: ['thing', 'food', 'drink'], deny: ['n-baile', 'n-mensaje', 'n-dver', 'n-okno', 'n-pared'], nouns: ['n-vremya', 'n-dengi', 'n-rabota', 'n-mashina', 'n-camara', 'n-perro', 'n-gato', 'n-pajaro', 'n-caballo', 'n-tortuga', 'n-conejo', 'n-popugay', 'n-langust', 'n-krevetka'] },
  // любить: люди, животные, музыка и понятия («люблю маму/музыку/футбол»);
  // предметы и еду не «любят» (Amo una alfombra/Amo el pan — не говорят:
  // для них есть gustar и querer — аудит сочетаемости)
  'v-liubit': { classes: ['family', 'person', 'music', 'abstract', 'animal'], nouns: [] },
  'v-buscar': { classes: [], nouns: ['n-telefon', 'n-kompyuter', 'n-sumka', 'n-kniga', 'n-mashina', 'n-dengi', 'n-rabota', 'n-dom', 'n-perro', 'n-gato', 'n-mapa', 'n-maleta', 'n-pasaporte', 'n-bilet'] },
  // забывать: имя/историю/ключ/телефон — «забывал грипп», «забывал
  // половины» не говорят (аудит фраз; болезни и абстракции — не объект)
  // посещать: люди (классы) + места, которые посещают: музей, парк,
  // город, школа, церковь; «посещает кухню/зал» — нет (аудит сочетаемости)
  'v-visitar': { classes: ['person', 'family'], nouns: ['n-muzeo', 'n-park', 'n-gorod', 'n-shkola', 'n-iglesia'] },
  'v-olvidar': { classes: [], nouns: ['n-nombre', 'n-historia', 'n-telefon', 'n-kluch', 'n-palabra', 'n-pasaporte', 'n-sumka', 'n-mensaje', 'n-cita'] },
  // выигрывать: матч/футбол — «выигрывал наш спорт» нет (спорт не «выигрывают»)
  'v-vyigryvat': { classes: [], nouns: ['n-partido', 'n-futbol'] },
  'v-terjat': { classes: [], nouns: ['n-dengi', 'n-telefon', 'n-sumka', 'n-pasaporte', 'n-maleta', 'n-mapa', 'n-bilet', 'n-kluch'] },

  // ---------- давать/предлагать/приносить: «даю стол» — нет ----------
  'v-dar': { classes: [], nouns: [...FOOD_DRINK, 'n-kniga', 'n-dengi', 'n-telefon', 'n-kompyuter', 'n-sumka', 'n-lekarstvo', 'n-pastilla', 'n-bilet'] },
  'v-ofrecer': { classes: ['food', 'drink'], nouns: ['n-rabota', 'n-dengi', 'n-pomoshch'] },

  // ---------- покупать/платить/тратить/продавать/менять ----------
  'v-pokupat': { classes: ['thing', 'food', 'drink'], nouns: ['n-mashina', 'n-bilet'] },
  // давать: «даёт дверь/окно/стену» — нет (deny; аудит сочетаемости)
  'v-davat': { classes: ['thing', 'food', 'drink', 'money'], deny: ['n-dver', 'n-okno', 'n-pared'], nouns: [] },
  'v-vender-rus': { classes: ['food', 'drink'], nouns: ['n-mashina', 'n-kniga', 'n-telefon'] },
  'v-cambiar': { classes: ['money'], nouns: ['n-telefon'] },

  // ---------- пользоваться/носить/оставлять/убирать: «использую кровать» — нет ----------
  'v-lavar': { classes: [], nouns: ['n-plato', 'n-tenedor', 'n-cuchara', 'n-cuchillo', 'n-suelo', 'n-mashina', 'n-espejo'] },
  // полотенце не «моют» (стирают/вешают) — убрано (аудит сочетаемости)
  'v-cepillar-rus': { classes: [], nouns: ['n-bota', 'n-mashina', 'n-zub'] },
  // слышать: источники звука — «слышит шарф/книгу» нет (аудит сочетаемости)
  'v-slyshat': { classes: [], nouns: ['n-muzyka', 'n-piano', 'n-radio', 'n-pesnya', 'n-telefon'] },
  'v-ubirat': { classes: [], nouns: ['n-suelo', 'n-dom', 'n-sofa', 'n-alfombra', 'n-estufa'] },
  // готовить: продукты — «готовил соль/сахар/мёд/масло» нет (аудит фраз;
  // зеркало правила v-cocinar в vamos)
  'v-gotovit': { classes: ['food'], deny: ['n-sol', 'n-sakhar', 'n-myod', 'n-maslo'], nouns: [] },
  'v-primeryat': { classes: [], nouns: ['n-futbolka', 'n-shtany', 'n-platye', 'n-kurtka', 'n-palto', 'n-shlyapa', 'n-bota'] },
  'v-llevar': { classes: [], nouns: ['n-sumka', 'n-maleta', 'n-pasaporte', 'n-bilet', 'n-dengi', 'n-telefon', 'n-kluch', 'n-chasy'] },

  // ---------- начинать/заканчивать/учить/рисовать ----------
  // (v-olvidar задан выше, в аудите фраз — здесь дубль с classes:['abstract']
  //  перебивал аудированную версию: «забывал совесть» генерировалась)
  'v-ensenar-rus': { classes: [], nouns: ['n-student', 'n-studentka', 'n-rebenok', 'n-palabra', 'n-leccion', 'n-historia'] },
  'v-dibujar': { classes: ['animal'], nouns: ['n-dom', 'n-flor', 'n-arbol'] },

  // ---------- волна 4 (глаголы III, урок 48) ----------
  'v-manejar': { classes: [], nouns: ['n-mashina', 'n-avtobus', 'n-taxi', 'n-mototsikl', 'n-poezd'] },
  'v-odiar': { classes: ['food', 'drink'], nouns: ['n-rabota', 'n-telefon'] },
  'v-alquilar': { classes: [], nouns: ['n-dom', 'n-mashina', 'n-avtobus', 'n-velosiped'] },
  'v-responder': { classes: [], nouns: [] }, // «отвечаю маму» — нужен дательный; без дополнения
  // querer: + животные — «Хочу собаку»; «хочет дверь/окно/стену» — нет
  'v-querer': { classes: ['thing', 'food', 'drink'], deny: ['n-dver', 'n-okno', 'n-pared'], nouns: ['n-vremya', 'n-dengi', 'n-perro', 'n-gato', 'n-pajaro', 'n-caballo', 'n-oso', 'n-tortuga', 'n-conejo'] },

// ---------- давать/делать/платить/класть: «даю стол», «плачу деньги» — нет ----------
  'v-hacer': { classes: [], nouns: ['n-sup', 'n-desayuno', 'n-almuerzo', 'n-cena-rus', 'n-kofe', 'n-chay', 'n-zadanie', 'n-foto', 'n-ensalada'] },
  'v-poner': { classes: [], nouns: [...FOOD_DRINK, 'n-kniga', 'n-telefon', 'n-kluch', 'n-chasy'] },

  // ---------- пользоваться/носить/оставлять/открывать: «использую кровать» — нет ----------
  'v-usar': { classes: [], nouns: ['n-telefon', 'n-kompyuter', 'n-sumka', 'n-mashina', 'n-radio', 'n-camara', 'n-kniga', 'n-video'] },
  'v-dejar': { classes: [], nouns: ['n-kniga', 'n-sumka', 'n-telefon', 'n-dengi', 'n-mensaje', 'n-bilet', 'n-pasaporte', 'n-kluch'] },
  'v-abrir': { classes: [], nouns: ['n-dver', 'n-okno', 'n-kniga', 'n-sumka', 'n-mensaje'] },
  'v-cerrar': { classes: [], nouns: ['n-dver', 'n-okno', 'n-kniga', 'n-sumka', 'n-mensaje'] },

  // ---------- начинать/заканчивать/изучать/есть: «ем воду», «начинаю жизнь» — нет ----------
  'v-comer': { classes: ['food'], deny: ['n-sol'], nouns: [] }, // напитки — только пить; соль не «едят» (аудит сочетаемости)
  // есть: соль не «едят» (зеркало v-comer; аудит сочетаемости)
  'v-est': { classes: ['food'], deny: ['n-sol'], nouns: [] },
  'v-empezar': { classes: [], nouns: ['n-kniga', 'n-rabota', 'n-historia', 'n-leccion'] },
  'v-terminar': { classes: [], nouns: ['n-kniga', 'n-rabota', 'n-historia', 'n-leccion'] },
  'v-estudiar': { classes: ['language'], nouns: ['n-palabra', 'n-historia'] },
  'v-aprender': { classes: ['language'], nouns: ['n-palabra', 'n-historia'] },

  // ---------- приносить: ТОЛЬКО переносимое (зеркало vamos 835fa60) ----------
  // еда/напитки/лекарства/вещи/документы/деньги; «девочка приносит матч» —
  // не генерируем (жалоба пользователя). Официант приносит счёт/меню,
  // гость — подарок/еду
  'v-prinosit': {
    classes: ['food', 'drink'],
    nouns: [
      'n-khleb', 'n-frukt', 'n-yabloko', 'n-syr', 'n-myaso', 'n-ryba', 'n-ris',
      'n-jamon', 'n-chocolate', 'n-helado', 'n-pastel', 'n-ensalada', 'n-sup',
      'n-desayuno', 'n-almuerzo', 'n-fresa', 'n-naranja', 'n-limon', 'n-zanahoria',
      'n-papaya', 'n-mango', 'n-guava', 'n-mamey', 'n-ananas', 'n-arbuz', 'n-avokado',
      'n-batat', 'n-yuka', 'n-maiz', 'n-cebolla', 'n-chesnok', 'n-kapusta',
      'n-ogurets', 'n-pimiento',
      'n-voda', 'n-kofe', 'n-chay', 'n-moloko', 'n-gazirovka', 'n-kokteyl', 'n-butylka',
      'n-lekarstvo', 'n-pastilla',
      'n-kniga', 'n-cuaderno', 'n-pismo', 'n-ruchka', 'n-karandash', 'n-bumaga',
      'n-telefon', 'n-kompyuter', 'n-camara', 'n-foto', 'n-kluch', 'n-dengi',
      'n-tarjeta', 'n-pasaporte', 'n-maleta', 'n-sumka', 'n-mochila', 'n-podarok',
      'n-menu', 'n-schet', 'n-chashka', 'n-stakan', 'n-plato', 'n-tenedor',
      'n-cuchara', 'n-cuchillo', 'n-toalla', 'n-jabon', 'n-salfetka',
    ],
  },
}

/** Существительные, допустимые в роли дополнения глагола.
 *  БЕЗ кеша по массиву оси: движок davai вызывает предикат через
 *  nounFilter по одному слову (кеш по ссылке массива оси не попадает),
 *  а выборка пула кешируется на уровне движка (memo.rawNouns). */
export function verbObjAllowedNouns(verb: Word, nouns: Word[]): Word[] {
  const rule = VERB_OBJ_ALLOWED[verb.id]
  if (!rule) {
    const cls = verb.verb?.objClasses
    if (!cls || cls.length === 0) return []
    return nouns.filter((n) => cls.includes(n.nounClass as never))
  }
  return nouns.filter(
    (n) =>
      !rule.deny?.includes(n.id) &&
      (rule.classes.includes(n.nounClass as never) || rule.nouns.includes(n.id)),
  )
}

/** Глагол сочетается с существительным-дополнением?
 *  Кеш пар — предикат фильтра nounFilter горячих осей verbObj:
 *  за проход прироста тысячи повторов на ~320 уникальных пар
 *  (зеркало vamos 4688112) */
const VERB_OBJ_PAIR_CACHE = new Map<string, boolean>()
export function verbObjCompatible(verb: Word, noun: Word): boolean {
  const key = `${verb.id}|${noun.id}`
  const hit = VERB_OBJ_PAIR_CACHE.get(key)
  if (hit !== undefined) return hit
  const out = verbObjAllowedNouns(verb, [noun]).length > 0
  if (VERB_OBJ_PAIR_CACHE.size > 200_000) VERB_OBJ_PAIR_CACHE.clear()
  VERB_OBJ_PAIR_CACHE.set(key, out)
  return out
}

/**
 * Существительные, которые МОГУТ сравниваться по этому качеству —
 * оба члена сравнения (аудит фраз; зеркало vamos). Пул убирает
 * межкатегорный абсурд: «экзамен длиннее телевизора»,
 * «папайя новее капусты» не генерируются.
 */
const COMP_ADJ_NOUNS: Record<string, readonly string[]> = {
  // новый/старый: техника, транспорт, жильё, одежда — с «возрастом»;
  // еда/напитки — «свежее», не «новее»
  'a-novyy': [
    'n-telefon', 'n-kompyuter', 'n-televisor', 'n-mashina', 'n-mototsikl', 'n-velosiped', 'n-dom',
    'n-chasy', 'n-radio', 'n-camara', 'n-kniga', 'n-futbolka', 'n-platye', 'n-kurtka', 'n-palto',
  ],
  'a-staryy': [
    'n-telefon', 'n-kompyuter', 'n-televisor', 'n-mashina', 'n-mototsikl', 'n-velosiped', 'n-dom',
    'n-chasy', 'n-radio', 'n-camara', 'n-kniga', 'n-futbolka', 'n-platye', 'n-kurtka', 'n-palto',
  ],
  // длинный/короткий: фильмы, песни, игры, день и одежда по длине;
  // «экзамен длиннее телевизора», «вечеринка длиннее команды» — нет
  'a-dlinnyy': ['n-film', 'n-pesnya', 'n-igra', 'n-kniga', 'n-den', 'n-futbolka', 'n-shtany', 'n-platye', 'n-kurtka', 'n-palto'],
  'a-korotkiy': ['n-film', 'n-pesnya', 'n-igra', 'n-kniga', 'n-den', 'n-futbolka', 'n-shtany', 'n-platye', 'n-kurtka', 'n-palto'],
}

/** Прилагательное в сравнении сочетается с существительным? */
export function compNounOk(adj: Word, noun: Word): boolean {
  const pool = COMP_ADJ_NOUNS[adj.id]
  return pool ? pool.includes(noun.id) : true
}

// ============================================================
// 3. Наречие × отрицание
// ============================================================

/** Наречия, корректно звучащие после «no» («No siempre trabajo») */
export const PREVERB_NEG_OK: readonly string[] = ['adv-siempre']

/** Наречия с особым отрицанием «adv + no» («Ya no trabajo») */
export const NEG_BEFORE_ADVERB: readonly string[] = ['adv-ya', 'adv-todavia']

/** Русские формы для «adv + no»: ya → «уже не», todavía → «ещё не» */
export const NEG_BEFORE_ADVERB_RU: Record<string, string> = {
  'adv-ya': 'уже не',
  'adv-todavia': 'ещё не',
}
