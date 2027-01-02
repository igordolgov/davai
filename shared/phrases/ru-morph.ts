// ============================================================
// shared/phrases/ru-morph.ts — механическая русская морфология.
//
// Сердце DAVAI: склонение существительных (6 падежей × 2 числа),
// согласование прилагательных и определителей, прошедшее время
// глаголов, числительные с существительными.
// Правила регулярные для нашего словаря, исключения — в таблицах.
// ============================================================

import { RU_CASES } from '../types'
import type { AdjectiveForms, GramNumber, Gender, RuCase, Word } from '../types'

// ============================================================
// Существительные: исключения
// ============================================================

/** Нерегулярное мн.ч. им.п. (человек → люди, брат → братья) */
const PLURAL_EXCEPTIONS: Record<string, string> = {
  человек: 'люди',
  брат: 'братья',
  сестра: 'сёстры',
  сын: 'сыновья',
  друг: 'друзья',
  ребёнок: 'дети',
  день: 'дни',
  время: 'времена',
  год: 'года',
  деньги: 'деньги',
  часы: 'часы',
  кофе: 'кофе',
  песо: 'песо',
  меню: 'меню',
  кино: 'кино',
  яблоко: 'яблоки',
  место: 'места',
  море: 'моря',
  учитель: 'учителя',
  врач: 'врачи',
  город: 'города',
  телефон: 'телефоны',
  студент: 'студенты',
  лес: 'леса',
  // --- большой аудит форм мн.ч. по словарю (зеркало vamos bbfe0db —
  // русские формы — ЦЕЛЕВОЙ язык davai, ошибки видит пользователь):
  // ударные -а у м.р., беглые, субстантивированные, неисчислимые
  хлеб: 'хлеба',
  снег: 'снега',
  ветер: 'ветра',          // природное явление — «ветра» (метео. — «ветры»)
  фасоль: 'фасоль',        // неисчислимое по-русски («покупаю фасоль»)
  морковь: 'морковь',      // то же
  ванная: 'ванные',        // субстантивированное (baño): ванные, не «ваннаи»
  адрес: 'адреса',
  сосед: 'соседи',
  россиянин: 'россияне',
  дерево: 'деревья',       // не «дерева» (регулярка с.р. на -о)
  озеро: 'озёра',          // не «озера»
  медсестра: 'медсёстры',
  рот: 'рты',              // беглая «о» (не «роты» — жалоба «болят рты»)
  колено: 'колени',        // не «колена»
  // составные: «дни рождения», не «день рождении» (регулярное
  // правило срезало «я» всей строки — зеркало vamos, аудит форм;
  // сорвалось в tile-roles: плитка «рождении» без роли)
  'день рождения': 'дни рождения',
}

/** Нерегулярные формы род. мн.ч. */
const GEN_PLURAL_EXCEPTIONS: Record<string, string> = {
  человек: 'людей',
  брат: 'братьев',
  сестра: 'сестёр',
  сын: 'сыновей',
  дочь: 'дочерей',
  мать: 'матерей',
  друг: 'друзей',
  подруга: 'подруг',
  ребёнок: 'детей',
  женщина: 'женщин',
  мужчина: 'мужчин',
  день: 'дней',
  год: 'лет',
  месяц: 'месяцев',
  час: 'часов',
  минута: 'минут',
  неделя: 'недель',
  книга: 'книг',
  письмо: 'писем',
  песо: 'песо',
  меню: 'меню',
  кино: 'кино',
  деньги: 'денег',
  часы: 'часов',
  кофе: 'кофе',
  // ж.р. на «-ь»: род. мн. — «-ей», не форма род.ед. («соли» — было неверно)
  соль: 'солей',
  ночь: 'ночей',
  жизнь: 'жизней',
  вещь: 'вещей',
  боль: 'болей',
  мышь: 'мышей',
  морковь: 'морковей',
  запись: 'записей',
  площадь: 'площадей',
  любовь: 'любовей',
  помощь: 'помощей',
  церковь: 'церквей',
  яблоко: 'яблок',
  место: 'мест',
  море: 'морей',
  время: 'времён',
  работа: 'работ',
  вода: 'вод',
  песня: 'песен',
  // слова, где механика даёт неверную форму (аудит ударений и форм):
  дедушка: 'дедушек',
  бабушка: 'бабушек',
  дядя: 'дядей',
  свинья: 'свиней',
  змея: 'змей',
  шея: 'шей',
  семья: 'семей',
  внучка: 'внучек',
  лошадь: 'лошадей',
  дверь: 'дверей',
  сердце: 'сердец',
  полотенце: 'полотенец',
  дерево: 'деревьев',
  небо: 'небес',
  поле: 'полей',
  яйцо: 'яиц',
  озеро: 'озёр',
  кухня: 'кухонь',
  вечеринка: 'вечеринок',
  прогулка: 'прогулок',
  газировка: 'газировок',
  карточка: 'карточек',
  таблетка: 'таблеток',
  футболка: 'футболок',
  куртка: 'курток',
  перчатка: 'перчаток',
  сапог: 'сапог',
  картошка: 'картошек',
  сумка: 'сумок',
  чашка: 'чашек',
  // беглая гласная в род.мн. ж.р. на «-ка/-га/-ха» (аудит форм):
  вилка: 'вилок',
  тарелка: 'тарелок',
  ложка: 'ложек',
  кошка: 'кошек',
  утка: 'уток',
  юбка: 'юбок',
  блузка: 'блузок',
  студентка: 'студенток',
  кубинка: 'кубинок',
  медсестра: 'медсестёр',
  игрушка: 'игрушек',
  // согласный + беглая у м.р. и особые:
  ветер: 'ветров',
  чеснок: 'чесноков',
  // аудит форм (зеркало vamos bbfe0db):
  сосед: 'соседей',        // не «соседов» (мягкая основа)
  рот: 'ртов',             // беглая «о» (не «ротов»)
  колено: 'коленей',       // числительные и «нет»
  россиянин: 'россиян',    // как «господин → господ»
  'день рождения': 'дней рождения', // зеркало vamos
}

// ============================================================
// Хелперы
// ============================================================

/** К, Г, Х, Ж, Ш, Щ, Ч — окончания «и» вместо «ы» в gen/pl ж.р. */
function isHushOrK(last: string): boolean {
  return 'кгхжшщч'.includes(last)
}

/** Ж, Ш, Ч, Щ — твор. м.р. на -ом (врачом, ключом) */
function isHush(last: string): boolean {
  return 'жшчщ'.includes(last)
}

/** Одушевлённое существительное? (по умолчанию — люди и животные) */
function isAnimate(word: Word): boolean {
  if (word.animate !== undefined) return word.animate
  return word.nounClass === 'person' || word.nounClass === 'family' || word.nounClass === 'animal'
}

/**
 * Беглая основа твёрдых м.р.: кубинец → кубинц, подарок → подарк.
 * (день/учитель обрабатываются как мягкая основа без беглых)
 * Особые случаи:
 * — «-ёнок» до «-ок» (ребёнок → ребёнк-, не «ребён»);
 * — «человек» без беглой (человека, человеком, не «челова»);
 * — «-ок» беглая только в многосложных (подарок → подарк), но не в
 *   односложных: сок → сока (о сохраняется);
 * — «палец» сохраняет «ь» во всех косвенных (пальца, пальцы).
 */
function flayStem(base: string): string {
  if (base === 'палец') return 'пальц'
  if (base === 'человек') return 'человек'
  if (base.endsWith('ец')) return base.slice(0, -2) + 'ц'
  // ребёнок → ребёнк- (беглая «о» перед «к», не весь суффикс)
  if (base.endsWith('ёнок')) return base.replace(/ёнок$/, 'ёнк')
  if (base.endsWith('ек') || base.endsWith('ок')) {
    const hasMoreThanOneVowel = [...base].filter((c) => 'аеёиоуыэюя'.includes(c)).length > 1
    if (hasMoreThanOneVowel) return base.slice(0, -2)
  }
  return base
}

// ============================================================
// Составные существительные словаря («испанский язык», «Новый
// год», «день рождения»): голова склоняется сама, определение
// согласуется как прилагательное (зеркало vamos: compoundParts/
// adjGenSg/compoundAcc). Без этого регулярные правила применялись
// ко ВСЕЙ строке: «день рождении», «русский языки», «Новый года»,
// «испанский языка» — русский здесь ЦЕЛЕВОЙ язык, ошибки видит
// пользователь (сорвалось в tile-roles: плитка без роли).
// «день рождения» — замороженная конструкция (род.п. «рождения»
// не склоняется): формы — в таблицах исключений ниже
// ============================================================

/** [определение, голова] по последнему пробелу */
function compoundParts(raw: string): [string, string] | null {
  const i = raw.lastIndexOf(' ')
  return i > 0 ? [raw.slice(0, i), raw.slice(i + 1)] : null
}

/** Определение — прилагательное? («испанский», «Новый») — в
 *  отличие от замороженного род.п. «рождения» в «день рождения» */
function isAdjModifier(mod: string): boolean {
  return /(ый|ий|ой|ая|яя|ое|ее)$/i.test(mod)
}

/** Замороженная конструкция: голова «день» склоняется, «рождения»
 *  неизменно. Ед.ч.: «дня рождения», «дню рождения», «с днём
 *  рождения» (сам предлог — из шаблона) */
const PHRASE_SG_EXCEPTIONS: Record<string, Partial<Record<RuCase, string>>> = {
  'день рождения': {
    gen: 'дня рождения',
    dat: 'дню рождения',
    instr: 'днём рождения',
    prep: 'дне рождения',
  },
}

/** …и косвенные мн.ч.: «днями рождения», не «дни рождениями» */
const PHRASE_PL_EXCEPTIONS: Record<string, Partial<Record<RuCase, string>>> = {
  'день рождения': {
    dat: 'дням рождения',
    instr: 'днями рождения',
    prep: 'днях рождения',
  },
}

/** Словарные формы прилагательного из формы м.р. («испанский»):
 *  испанская/испанское/испанские — то же, что ruA() в helpers
 *  словаря, но локально (phrases-слой не импортирует data-слой) */
function adjFormsFromM(mForm: string): AdjectiveForms {
  const lower = mForm.toLowerCase()
  const stem = lower.slice(0, -2)
  const last = stem.slice(-1)
  const velar = 'кгх'.includes(last)
  const sib = 'жшчщ'.includes(last)
  const end = lower.slice(-2)
  if (end === 'ий') {
    return {
      m: lower,
      f: stem + (sib || velar ? 'ая' : 'яя'),
      n: stem + (velar ? 'ое' : 'ее'),
      pl: stem + 'ие',
    }
  }
  if (end === 'ой') {
    return { m: lower, f: stem + 'ая', n: stem + 'ое', pl: stem + (sib || velar ? 'ие' : 'ые') }
  }
  return { m: lower, f: stem + 'ая', n: stem + 'ое', pl: stem + 'ые' }
}

/** Согласованное определение составного слова («испанского» в
 *  «испанского языка»): падеж/род/число — от ГОЛОВЫ; заглавная
 *  сохраняется («Нового года») */
function compoundModForm(
  mod: string,
  cas: RuCase,
  head: Word,
  number: GramNumber,
  anim: boolean,
): string {
  const form = ruAdjForm(adjFormsFromM(mod), cas, head.gender ?? 'm', number, anim)
  return mod[0] !== mod.toLowerCase()[0] ? form[0]!.toUpperCase() + form.slice(1) : form
}

// ============================================================
// Склонение существительных
// ============================================================

/**
 * Форма существительного в падеже и числе.
 * gender берётся из word.gender; одушевлённость — из nounClass/animate.
 */
export function ruNounForm(word: Word, cas: RuCase, number: GramNumber): string {
  const isPl = number === 'pl' || !!word.pluralOnly
  return isPl ? plForm(word, cas) : sgForm(word, cas)
}

/** Форма ед.ч. */
function sgForm(word: Word, cas: RuCase): string {
  const base = word.ru
  const g = word.gender ?? 'm'
  const anim = isAnimate(word)

  // Нерегулярные формы — приоритет
  const manual = word.sgCases?.[cas]
  if (manual) return manual

  // Замороженная конструкция («дня рождения», «днём рождения»)
  const phrase = PHRASE_SG_EXCEPTIONS[base]?.[cas]
  if (phrase) return phrase

  // Составное с прилагательным: голова склоняется, определение
  // согласуется («испанского языка», «Нового года», «русскому языку»)
  const cpSg = compoundParts(base)
  if (cpSg && isAdjModifier(cpSg[0])) {
    const [mod, head] = cpSg
    const headWord: Word = { ...word, ru: head }
    return `${compoundModForm(mod, cas, headWord, 'sg', anim)} ${sgForm(headWord, cas)}`
  }

  if (g === 'n') {
    // средний род: -о/-е; несклоняемые (кофе, меню, кино) — через sgCases
    if (base.endsWith('о')) {
      const stem = base.slice(0, -1)
      switch (cas) {
        case 'nom': return base
        case 'gen': return stem + 'а'
        case 'dat': return stem + 'у'
        case 'acc': return base
        case 'instr': return stem + 'ом'
        case 'prep': return stem + 'е'
      }
    }
    if (base.endsWith('е')) {
      const stem = base.slice(0, -1)
      // после «ц» окончания твёрдые: сердце → сердца, сердцу
      const ts = stem.endsWith('ц')
      switch (cas) {
        case 'nom': return base
        case 'gen': return stem + (ts ? 'а' : 'я')
        case 'dat': return stem + 'у'
        case 'acc': return base
        case 'instr': return stem + 'ем'
        case 'prep': return stem + 'е'
      }
    }
    return base
  }
  if (g === 'f') {
    if (base.endsWith('а')) {
      const stem = base.slice(0, -1)
      switch (cas) {
        case 'nom': return base
        case 'gen': return stem + (isHushOrK(stem.slice(-1)) ? 'и' : 'ы')
        case 'dat': return stem + 'е'
        case 'acc': return stem + 'у'
        case 'instr': return stem + 'ой'
        case 'prep': return stem + 'е'
      }
    }
    if (base.endsWith('я')) {
      const stem = base.slice(0, -1)
      switch (cas) {
        case 'nom': return base
        case 'gen': return stem + 'и'
        case 'dat': return stem + 'е'
        case 'acc': return stem + 'ю'
        // основа на «ь» — тв. на «-ьёй» (семья → семьёй), иначе «-ей»
        // (шея → шеей, кастрюля → кастрюлей); ступня — особый случай
        case 'instr': return stem + (base === 'ступня' ? 'ёй' : stem.endsWith('ь') ? 'ёй' : 'ей')
        case 'prep': return stem + 'е'
      }
    }
    // ж.р. на -ь (соль, ночь, жизнь)
    const stem = base.slice(0, -1)
    switch (cas) {
      case 'nom': return base
      case 'gen': return stem + 'и'
      case 'dat': return stem + 'и'
      case 'acc': return base
      case 'instr': return stem + 'ью'
      case 'prep': return stem + 'и'
    }
  }
  // мужской род
  if (base.endsWith('а') || base.endsWith('я')) {
    // м.р. на -а/-я (папа, дядя): склоняется по ж.р.
    const stem = base.slice(0, -1)
    switch (cas) {
      case 'nom': return base
      case 'gen': return stem + (base.endsWith('я') || isHushOrK(stem.slice(-1)) ? 'и' : 'ы')
      case 'dat': return stem + 'е'
      case 'acc': return anim ? stem + (base.endsWith('я') ? 'ю' : 'у') : base
      case 'instr': return stem + (base.endsWith('я') ? 'ей' : 'ой')
      case 'prep': return stem + 'е'
    }
  }
  const last = base.slice(-1)
  if (base.endsWith('й')) {
    // музей: мягкая основа
    const stem = base.slice(0, -1)
    switch (cas) {
      case 'nom': return base
      case 'gen': return stem + 'я'
      case 'dat': return stem + 'ю'
      case 'acc': return anim ? stem + 'я' : base
      case 'instr': return stem + 'ем'
      case 'prep': return stem + 'е'
    }
  }
  if (base.endsWith('ь')) {
    // учитель, рубль: мягкая основа 2-го склонения
    const stem = base.slice(0, -1)
    switch (cas) {
      case 'nom': return base
      case 'gen': return stem + 'я'
      case 'dat': return stem + 'ю'
      case 'acc': return anim ? stem + 'я' : base
      case 'instr': return stem + 'ем'
      case 'prep': return stem + 'е'
    }
  }
  if (last === 'ц') {
    // кубинец, месяц: беглая «е», твёрдая основа
    const stem = flayStem(base)
    switch (cas) {
      case 'nom': return base
      case 'gen': return stem + 'а'
      case 'dat': return stem + 'у'
      case 'acc': return anim ? stem + 'а' : base
      // «отцом» — ударное окончание после «ц»; «кубинцем» — безударное «ем»
      case 'instr': return stem + (base === 'отец' ? 'ом' : 'ем')
      case 'prep': return stem + 'е'
    }
  }
  // твёрдая основа или шипящая (стол, врач, ключ)
  const stem = flayStem(base)
  switch (cas) {
    case 'nom': return base
    case 'gen': return stem + 'а'
    case 'dat': return stem + 'у'
    case 'acc': return anim ? stem + 'а' : base
    case 'instr': return stem + 'ом'
    case 'prep': return stem + 'е'
  }
}

/** Несклоняемое заимствование (кофе, метро, кино, такси, меню, песо):
 *  падежи ед.ч. заданы в sgCases и все совпадают с базой — во
 *  мн.ч. формы тоже не меняются («Твои метро здесь», не «метра» —
 *  регулярное окончание среднего рода давало «-а») */
function indeclinable(word: Word): boolean {
  const sc = word.sgCases
  return !!sc && RU_CASES.every((c) => !sc[c] || sc[c] === word.ru)
}

function plForm(word: Word, cas: RuCase): string {
  // Нерегулярные формы мн.ч. — приоритет
  const manual = word.plCases?.[cas]
  if (manual) return manual
  // Косвенные замороженной конструкции («днями рождения»)
  const phrasePl = PHRASE_PL_EXCEPTIONS[word.ru]?.[cas]
  if (phrasePl) return phrasePl
  // Несклоняемое: во всех падежах база
  if (indeclinable(word)) return word.ru
  const anim = isAnimate(word)
  // Составное с прилагательным: голова склоняется во мн.ч.,
  // определение согласуется («испанские языки», «испанских языков»,
  // «Новых годов»); род.п. — через plGen с ПОЛНЫМ словом, чтобы
  // исключения полной базы («дней рождения») имели приоритет
  const cpPl = compoundParts(word.ru)
  if (cpPl && isAdjModifier(cpPl[0])) {
    const [mod, head] = cpPl
    const headWord: Word = { ...word, ru: head }
    const headPlNom = plNomForm(headWord)
    switch (cas) {
      case 'nom': return `${compoundModForm(mod, 'nom', headWord, 'pl', anim)} ${headPlNom}`
      case 'gen': return `${compoundModForm(mod, 'gen', headWord, 'pl', anim)} ${plGen(headPlNom, word)}`
      case 'dat': return `${compoundModForm(mod, 'dat', headWord, 'pl', anim)} ${plCase(headPlNom, 'ам', 'ям', headWord)}`
      case 'acc': return anim
        ? `${compoundModForm(mod, 'gen', headWord, 'pl', anim)} ${plGen(headPlNom, word)}`
        : `${compoundModForm(mod, 'nom', headWord, 'pl', anim)} ${headPlNom}`
      case 'instr': return `${compoundModForm(mod, 'instr', headWord, 'pl', anim)} ${plCase(headPlNom, 'ами', 'ями', headWord)}`
      case 'prep': return `${compoundModForm(mod, 'prep', headWord, 'pl', anim)} ${plCase(headPlNom, 'ах', 'ях', headWord)}`
    }
  }
  const plNom = plNomForm(word)
  switch (cas) {
    case 'nom': return plNom
    case 'gen': return plGen(plNom, word)
    case 'dat': return plCase(plNom, 'ам', 'ям', word)
    case 'acc': return anim ? plGen(plNom, word) : plNom
    case 'instr': return plCase(plNom, 'ами', 'ями', word)
    case 'prep': return plCase(plNom, 'ах', 'ях', word)
  }
}

/** Именительный падеж мн.ч. */
export function plNomForm(word: Word): string {
  if (word.plCases?.nom) return word.plCases.nom
  if (word.nounPlural) return word.nounPlural
  if (indeclinable(word)) return word.ru
  // pluralOnly (деньги, выборы): база УЖЕ мн.ч. — косвенные строим
  // из неё, им./вин. — сама база («выборыы» не бывает)
  if (word.pluralOnly) return word.ru
  const base = word.ru
  if (PLURAL_EXCEPTIONS[base]) return PLURAL_EXCEPTIONS[base]
  // Составное с прилагательным: «испанские языки», «Новые года» —
  // не «испанский языки» (регулярка всей строки)
  const cpNom = compoundParts(base)
  if (cpNom && isAdjModifier(cpNom[0])) {
    const [mod, head] = cpNom
    const headWord: Word = { ...word, ru: head }
    return `${compoundModForm(mod, 'nom', headWord, 'pl', false)} ${plNomForm(headWord)}`
  }
  return regularPluralNom(base, word.gender ?? 'm')
}

/** Косвенные формы мн.ч. из им.п. мн.ч. (школам, друзьям, музеям):
 *  стем и окончание зависят от исходного слова:
 *  — plNom на «-я» (друзья, моря) → стем без «я» + «-ям»;
 *  — plNom на «-и» от слов на «-ь/-й/-я» (водители, музеи, шеи) →
 *    стем из исходного слова + «-ям»;
 *  — остальные (школы, глаза, деньги) → стем без финальной гласной + «-ам». */
function plCase(plNom: string, endingHard: string, endingSoft: string, word: Word): string {
  const base = word.ru
  if (plNom.endsWith('я')) return plNom.slice(0, -1) + endingSoft
  if (plNom.endsWith('и') && base !== plNom
    && (base.endsWith('ь') || base.endsWith('й') || base.endsWith('я'))) {
    return base.slice(0, -1) + endingSoft
  }
  return plNom.slice(0, -1) + endingHard
}

/** Регулярное им.п. мн.ч. (стол → столы, учитель → учителя) */
function regularPluralNom(base: string, g: Gender): string {
  if (g === 'n') {
    if (base.endsWith('о')) return base.slice(0, -1) + 'а'
    if (base.endsWith('е')) {
      // после «ц» окончания твёрдые: сердце → сердца (не «сердця»)
      const stem = base.slice(0, -1)
      return stem + (stem.endsWith('ц') ? 'а' : 'я')
    }
    return base
  }
  if (g === 'f') {
    if (base.endsWith('а')) {
      const stem = base.slice(0, -1)
      return stem + (isHushOrK(stem.slice(-1)) ? 'и' : 'ы')
    }
    if (base.endsWith('я')) return base.slice(0, -1) + 'и'
    if (base.endsWith('ь')) return base.slice(0, -1) + 'и'
    return base
  }
  // мужской род
  if (base.endsWith('а')) {
    const stem = base.slice(0, -1)
    return stem + (isHushOrK(stem.slice(-1)) ? 'и' : 'ы')
  }
  if (base.endsWith('я')) return base.slice(0, -1) + 'и'
  if (base.endsWith('й')) return base.slice(0, -1) + 'и'
  if (base.endsWith('ь')) return base.slice(0, -1) + 'и'
  if (base.endsWith('ц')) return flayStem(base) + 'ы' // кубинец → кубинцы
  const stem = flayStem(base)
  // по последней согласной БЕГУЛОЙ основы: врач → врачи (ч → и),
  // но цветок → цветы (стем «цвет» на «т» → ы), подарок → подарки (к → и)
  return stem + (isHushOrK(stem.slice(-1)) ? 'и' : 'ы')
}

/** Род.п. мн.ч. из им.п. мн.ч.: школы → школ, врачи → врачей */
function plGen(plNom: string, word: Word): string {
  const base = word.ru
  if (GEN_PLURAL_EXCEPTIONS[base]) return GEN_PLURAL_EXCEPTIONS[base]
  const g = word.gender ?? 'm'
  if (g === 'f') {
    // школы → школ, песни → песен (беглая — через исключения)
    return plNom.slice(0, -1)
  }
  if (g === 'n') {
    // -ие/-ье: «решений/загрязнений/платьев» (срез им. мн.ч. давал
    // «решени» — зеркало vamos: стем на «и» → «-ий», «-ье» → «-ьев/-ий»)
    if (base.endsWith('ие')) return base.slice(0, -1) + 'й'
    if (base.endsWith('ье')) {
      const stem = base.slice(0, -2)
      // после т/д/з/с — «-ьев» (платье → платьев), иначе «ь»→«и» + «й»
      // (печенье → печений, здоровье → здоровий)
      return /[тдзс]$/.test(stem) ? base.slice(0, -1) + 'в' : stem + 'ий'
    }
    // субстантивированные прилагательные: мороженое → мороженых
    if (base.endsWith('ое') || base.endsWith('ее')) {
      const stem = base.slice(0, -2)
      return stem + ('жшчщ'.includes(stem.slice(-1)) ? 'их' : 'ых')
    }
    // слова → слов, окна → окон (нулевое окончание — срез им. мн.ч.);
    // -е на «-ей» и беглые — через исключения (море → морей, озеро → озёр)
    return plNom.slice(0, -1)
  }
  // мужской род на -а/-я (папа, дядя): Р. мн. — нулевое окончание,
  // как у ж.р. (папы → пап); «дядя → дядей» — через исключения
  if (base.endsWith('а') || base.endsWith('я')) return plNom.slice(0, -1)
  if (base.endsWith('ь')) return base.slice(0, -1) + 'ей' // учитель → учителей
  if (base.endsWith('й')) return base.slice(0, -1) + 'ев' // музей → музеев
  if (base.endsWith('ец')) return flayStem(base) + 'ев' // кубинец → кубинцев
  if (base.endsWith('ц')) return base + 'ев' // месяц → месяцев
  const stem = plNom.slice(0, -1)
  return stem + (isHush(base.slice(-1)) ? 'ей' : 'ов') // врачи → врачей, столы → столов
}

// ============================================================
// Прилагательные: согласование
// ============================================================

/** Тип окончания прилагательного по мужской форме */
function adjType(adj: AdjectiveForms): 'hard' | 'soft' | 'stressed' {
  const m = adj.m
  if (m.endsWith('ой')) return 'stressed'
  if (m.endsWith('ий')) return 'soft'
  return 'hard' // -ый
}

/** Мягкая основа на «-ь» у порядкового «третий» (третьего/третьим):
 *  срез «-ий» теряет «ь» — «третего» не говорят */
const ADJ_STEM_EXCEPTIONS: Record<string, string> = {
  'третий': 'треть',
}

/** Основа прилагательного (без окончания м.р.) */
function adjStem(adj: AdjectiveForms): string {
  const m = adj.m
  if (ADJ_STEM_EXCEPTIONS[m]) return ADJ_STEM_EXCEPTIONS[m]!
  if (m.endsWith('ый') || m.endsWith('ой') || m.endsWith('ий')) return m.slice(0, -2)
  return m
}

/**
 * Форма прилагательного в падеже, роде и числе.
 * animate определяет вин. м.р. и мн.ч. (вижу больших / большие дома).
 */
export function ruAdjForm(
  adj: AdjectiveForms,
  cas: RuCase,
  gender: Gender,
  number: GramNumber,
  animate: boolean,
): string {
  const type = adjType(adj)
  const stem = adjStem(adj)
  // Заднеязычная основа (-кий/-гий/-хий): косвенные ед.ч. ТВЁРДЫЕ,
  // как у -ый («маленького/маленькому/маленьком», «русского»), но
  // мн.ч. и твор. — «ие/им/ими» (маленькие, маленьким, маленькими).
  // Раньше любой -ий вёлся как мягкий: «маленькего», «лёгкего»,
  // «высокего», «маленькей» — так не говорят (аудит форм)
  const lastStem = stem.slice(-1)
  const velar = 'кгх'.includes(lastStem)
  const soft = type === 'soft' && !velar // -ий: свежий — косвенные -его/-им/-ем
  // шипящие ведут себя как мягкие в косвенных:
  // хороший → хороших/хорошим
  const softish = soft || velar || 'жшчщ'.includes(lastStem)

  if (number === 'pl') {
    switch (cas) {
      case 'nom': return adj.pl
      case 'gen': return stem + (softish ? 'их' : 'ых')
      case 'dat': return stem + (softish ? 'им' : 'ым')
      case 'acc': return animate ? stem + (softish ? 'их' : 'ых') : adj.pl
      case 'instr': return stem + (softish ? 'ими' : 'ыми')
      case 'prep': return stem + (softish ? 'их' : 'ых')
    }
  }
  if (gender === 'f') {
    switch (cas) {
      case 'nom': return adj.f
      case 'gen': return stem + (soft ? 'ей' : 'ой')
      case 'dat': return stem + (soft ? 'ей' : 'ой')
      case 'acc': return stem + 'ую'
      case 'instr': return stem + (soft ? 'ей' : 'ой')
      case 'prep': return stem + (soft ? 'ей' : 'ой')
    }
  }
  if (gender === 'n') {
    switch (cas) {
      case 'nom': return adj.n
      case 'gen': return stem + (soft ? 'его' : 'ого')
      case 'dat': return stem + (soft ? 'ему' : 'ому')
      case 'acc': return adj.n
      // у заднеязычных твор. на «-им» (маленьким), не «-ым»
      case 'instr': return stem + (soft || velar ? 'им' : 'ым')
      case 'prep': return stem + (soft ? 'ем' : 'ом')
    }
  }
  // мужской род
  switch (cas) {
    case 'nom': return adj.m
    case 'gen': return stem + (soft ? 'его' : 'ого')
    case 'dat': return stem + (soft ? 'ему' : 'ому')
    case 'acc': return animate ? stem + (soft ? 'его' : 'ого') : adj.m
    // у заднеязычных твор. на «-им» (русским), не «-ым»
    case 'instr': return stem + (soft || velar ? 'им' : 'ым')
    case 'prep': return stem + (soft ? 'ем' : 'ом')
  }
}

// ============================================================
// Определители (мой, этот)
// ============================================================

/**
 * Форма определителя в падеже, роде и числе.
 * Косвенные — из det.cases (явные формы: мой → моего/моей/моих...).
 * Нет cases — форма им.п. (инвариант).
 */
export function ruDetForm(
  det: Word,
  cas: RuCase,
  gender: Gender,
  number: GramNumber,
  animate: boolean,
): string {
  const d = det.det
  if (!d) return det.ru
  if (number === 'pl') {
    const pl = d.forms.pl
    if (cas === 'nom') return pl
    const c = d.cases?.[cas]
    return animate ? c?.pl ?? pl : c?.pl ? (cas === 'acc' ? pl : c.pl) : pl
  }
  const nom = gender === 'm' ? d.forms.m : gender === 'f' ? d.forms.f : d.forms.n
  if (cas === 'nom') return nom
  const c = d.cases?.[cas]
  if (!c) return nom
  const gen = gender === 'm' ? c.m : gender === 'f' ? c.f : c.m
  if (cas === 'acc') {
    if (gender === 'f') return d.cases?.acc?.f ?? nom // ж.р. вин. — особая форма (мою)
    return animate ? gen : nom
  }
  return gen
}

// ============================================================
// Числительные
// ============================================================

/** Число в виде слова (для «мне пять лет») */
export function ruNumberWord(n: number): string {
  const words: Record<number, string> = {
    0: 'ноль', 1: 'один', 2: 'два', 3: 'три', 4: 'четыре', 5: 'пять',
    6: 'шесть', 7: 'семь', 8: 'восемь', 9: 'девять', 10: 'десять',
  }
  return words[n] ?? String(n)
}

/** Форма числительного 1/2 по роду (один/одна/одно, два/две) */
export function ruNumberForm(word: Word, gender: Gender): string {
  if (word.id === 'num-odin') return gender === 'f' ? 'одна' : gender === 'n' ? 'одно' : 'один'
  if (word.id === 'num-dva') return gender === 'f' ? 'две' : 'два'
  return word.ru
}

/**
 * Числительное + существительное:
 * 1 → им. ед. («один стол»), 2–4 → род. ед. («два стола»),
 * 5+ → род. мн. («пять столов»).
 */
export function ruNumberNoun(word: Word, noun: Word, count: number): string {
  const g = noun.gender ?? 'm'
  if (count === 1) return `${ruNumberForm(word, g)} ${ruNounForm(noun, 'nom', 'sg')}`
  if (count >= 2 && count <= 4) return `${ruNumberForm(word, g)} ${ruNounForm(noun, 'gen', 'sg')}`
  return `${word.ru} ${ruNounForm(noun, 'gen', 'pl')}`
}

// ============================================================
// Глаголы
// ============================================================

/** Прошедшее время глагола: работал/работала/работали.
 *  Возвратные на -ться: смеяться → смеялся/смеялась/смеялись —
 *  раньше «-ться» не узнавалось как «-ть» и форма бралась как есть
 *  («вы смеятьсяи», t-past-bare) */
export function ruVerbPast(word: Word, gender: Gender, number: GramNumber): string {
  const v = word.verb
  if (!v) return word.ru
  const refl = word.ru.endsWith('ться')
  const pastM = v.pastM ?? (refl
    ? word.ru.slice(0, -4) + 'лся'
    : word.ru.endsWith('ть') ? word.ru.slice(0, -2) + 'л' : word.ru)
  // Нерегулярные формы ж.р./мн.ч. (шёл → шла/шли) — в данных
  if (number === 'pl') {
    if (v.pastPl) return v.pastPl
    if (refl) return pastM.replace(/лся$/, '') + 'лись'
    return pastM.replace(/ё/g, 'е') + 'и'
  }
  if (gender === 'f') {
    if (v.pastF) return v.pastF
    if (refl) return pastM.replace(/лся$/, '') + 'лась'
    return pastM.replace(/ё/g, 'е') + 'а'
  }
  return pastM
}

// ============================================================
// Хелперы совместимости
// ============================================================

/** Именительный падеж (базовая форма) */
export function ruNominative(noun: Word): string {
  return noun.ru
}

/** Родительный падеж ед.ч. («У меня нет…», «без…») */
export function ruGenitive(noun: Word): string {
  return ruNounForm(noun, 'gen', 'sg')
}

/** Винительный падеж (вижу/хочу) */
export function ruAccusative(noun: Word): string {
  return ruNounForm(noun, 'acc', 'sg')
}

/** Дательный падеж (нравится кому) */
export function ruDative(noun: Word): string {
  return ruNounForm(noun, 'dat', 'sg')
}

/** Творительный падеж (с кем/чем) */
export function ruInstrumental(noun: Word): string {
  return ruNounForm(noun, 'instr', 'sg')
}

/** Предложный падеж (в/на/о чём) */
export function ruPrepositional(noun: Word): string {
  return ruNounForm(noun, 'prep', 'sg')
}

/** Именительный падеж мн.ч. */
export function ruPlural(noun: Word): string {
  return ruNounForm(noun, 'nom', 'pl')
}

/** Родительный падеж мн.ч. («пять столов») */
export function ruGenitivePlural(noun: Word): string {
  return ruNounForm(noun, 'gen', 'pl')
}

/**
 * Существительное при числительном N:
 * 1 → им. ед., 2–4 → род. ед., 5+ → род. мн.
 */
export function ruCountPhrase(noun: Word, count: number): string {
  if (count === 1) return ruNounForm(noun, 'nom', 'sg')
  if (count <= 4) return ruNounForm(noun, 'gen', 'sg')
  return ruNounForm(noun, 'gen', 'pl')
}

/** Убрать ударение (ко́фе → кофе) */
export function stripAccent(s: string): string {
  return s.replace(/\u0301/g, '')
}

export type { GramNumber }
