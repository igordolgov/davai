// ============================================================
// shared/data/words/pronouns.ts — местоимения и определители.
// Личные местоимения: полные косвенные формы (меня/мне/меня);
// «у меня есть» — hasForm. Определители (мой, этот) согласуются.
// ============================================================

import type { Word } from '../../types'
import { p, d, acc } from './helpers'

export const PRONOUNS: Word[] = [
  acc(p('p-ya', 'я', 'yo', 2, {
    person: '1s',
    impliedGender: 'm',
    gen: 'меня',
    dat: 'мне',
    esDat: 'me',
    acc: 'меня',
    hasForm: 'у меня',
    ruAccent: 'я',
  }), 'я'),
  acc(p('p-ty', 'ты', 'tú', 2, {
    person: '2s',
    impliedGender: 'm',
    gen: 'тебя',
    dat: 'тебе',
    esDat: 'te',
    acc: 'тебя',
    hasForm: 'у тебя',
    ruAccent: 'ты',
  }), 'ты'),
  acc(p('p-on', 'он', 'él', 2, {
    person: '3s',
    impliedGender: 'm',
    gen: 'него',
    dat: 'ему',
    esDat: 'le',
    acc: 'его',
    hasForm: 'у него',
    ruAccent: 'он',
  }), 'он'),
  acc(p('p-ona', 'она', 'ella', 2, {
    person: '3s',
    impliedGender: 'f',
    gen: 'неё',
    dat: 'ей',
    esDat: 'le',
    acc: 'её',
    hasForm: 'у неё',
    ruAccent: 'она́',
  }), 'она́'),
  acc(p('p-my', 'мы', 'nosotros', 2, {
    person: '1p',
    impliedGender: 'm',
    impliedNumber: 'pl',
    gen: 'нас',
    dat: 'нам',
    esDat: 'nos',
    acc: 'нас',
    hasForm: 'у нас',
    ruAccent: 'мы',
  }), 'мы'),
  acc(p('p-vy', 'вы', 'ustedes', 2, {
    person: '2p',
    impliedGender: 'm',
    impliedNumber: 'pl',
    gen: 'вас',
    dat: 'вам',
    esDat: 'le',
    acc: 'вас',
    hasForm: 'у вас',
    ruAccent: 'вы',
  }), 'вы'),
  acc(p('p-oni', 'они', 'ellos', 2, {
    person: '3p',
    impliedGender: 'm',
    impliedNumber: 'pl',
    gen: 'них',
    dat: 'им',
    esDat: 'les',
    acc: 'их',
    hasForm: 'у них',
    ruAccent: 'они́',
  }), 'они́'),

  // --- Урок 7: «с + творительный» у местоимений — ОДНО слово, как
  // испанское con + mí/ti (conmigo/contigo). Эвфония «со мной»
  // (с мной → со мной) уже в глоссе слова. Падежные поля (gen/dat/acc)
  // — формы исходного местоимения: со мной = форма «я» ---
  acc(p('p-somnoy', 'со мной', 'conmigo', 7, {
    person: '1s',
    gen: 'меня',
    dat: 'мне',
    acc: 'меня',
    ruAccent: 'со мно́й',
  }), 'со мно́й'),
  acc(p('p-stoboy', 'с тобой', 'contigo', 7, {
    person: '2s',
    gen: 'тебя',
    dat: 'тебе',
    acc: 'тебя',
    ruAccent: 'с тобо́й',
  }), 'с тобо́й'),
]

export const DETERMINERS: Word[] = [
  acc(d('det-moy', 'мой', 'mi', 3, { esPl: { m: 'mis', f: 'mis' },
    kind: 'possessive',
    forms: { m: 'мой', f: 'моя', n: 'моё', pl: 'мои' },
    // Ударение подвижное: м.р. — на основе, в ж.р./косвенных — на
    // окончание (моя́, моего́, мои́х) — окно «Formas» и индекс транскрипции
    formsAccent: { m: 'мой', f: 'моя́', n: 'моё', pl: 'мои́' },
    cases: {
      acc: { m: 'моего', f: 'мою', pl: 'моих' },
      gen: { m: 'моего', f: 'моей', pl: 'моих' },
      dat: { m: 'моему', f: 'моей', pl: 'моим' },
      instr: { m: 'моим', f: 'моей', pl: 'моими' },
      prep: { m: 'моём', f: 'моей', pl: 'моих' },
    },
    casesAccent: {
      acc: { m: 'моего́', f: 'мою́', pl: 'мои́х' },
      gen: { m: 'моего́', f: 'моей́', pl: 'мои́х' },
      dat: { m: 'моему́', f: 'моей́', pl: 'мои́м' },
      instr: { m: 'мои́м', f: 'моей́', pl: 'мои́ми' },
      prep: { m: 'моём', f: 'моей́', pl: 'мои́х' },
    },
    ruAccent: 'мой',
  }), 'мой'),
  acc(d('det-tvoy', 'твой', 'tu', 3, { esPl: { m: 'tus', f: 'tus' },
    kind: 'possessive',
    forms: { m: 'твой', f: 'твоя', n: 'твоё', pl: 'твои' },
    // Подвижное ударение, как у «мой»: твой → твоя́/твоего́/твои́х
    formsAccent: { m: 'твой', f: 'твоя́', n: 'твоё', pl: 'твои́' },
    cases: {
      acc: { m: 'твоего', f: 'твою', pl: 'твоих' },
      gen: { m: 'твоего', f: 'твоей', pl: 'твоих' },
      dat: { m: 'твоему', f: 'твоей', pl: 'твоим' },
      instr: { m: 'твоим', f: 'твоей', pl: 'твоими' },
      prep: { m: 'твоём', f: 'твоей', pl: 'твоих' },
    },
    casesAccent: {
      acc: { m: 'твоего́', f: 'твою́', pl: 'твои́х' },
      gen: { m: 'твоего́', f: 'твоей́', pl: 'твои́х' },
      dat: { m: 'твоему́', f: 'твоей́', pl: 'твои́м' },
      instr: { m: 'твои́м', f: 'твоей́', pl: 'твои́ми' },
      prep: { m: 'твоём', f: 'твоей́', pl: 'твои́х' },
    },
    ruAccent: 'твой',
  }), 'твой'),
  acc(d('det-nash', 'наш', 'nuestro', 3, { esPl: { m: 'nuestros', f: 'nuestras' },
    kind: 'possessive',
    forms: { m: 'наш', f: 'наша', n: 'наше', pl: 'наши' },
    // Ударение НЕПОДВИЖНОЕ — на основе во всех формах (на́ша, на́шего)
    formsAccent: { m: 'наш', f: 'на́ша', n: 'на́ше', pl: 'на́ши' },
    cases: {
      acc: { m: 'нашего', f: 'нашу', pl: 'наших' },
      gen: { m: 'нашего', f: 'нашей', pl: 'наших' },
      dat: { m: 'нашему', f: 'нашей', pl: 'нашим' },
      instr: { m: 'нашим', f: 'нашей', pl: 'нашими' },
      prep: { m: 'нашем', f: 'нашей', pl: 'наших' },
    },
    casesAccent: {
      acc: { m: 'на́шего', f: 'на́шу', pl: 'на́ших' },
      gen: { m: 'на́шего', f: 'на́шей', pl: 'на́ших' },
      dat: { m: 'на́шему', f: 'на́шей', pl: 'на́шим' },
      instr: { m: 'на́шим', f: 'на́шей', pl: 'на́шими' },
      prep: { m: 'на́шем', f: 'на́шей', pl: 'на́ших' },
    },
    ruAccent: 'на́ш',
  }), 'на́ш'),
  acc(d('det-etot', 'этот', 'este', 3, { esPl: { m: 'estos', f: 'estas' },
    kind: 'demonstrative',
    forms: { m: 'этот', f: 'эта', n: 'это', pl: 'эти' },
    // Ударение НЕПОДВИЖНОЕ — на основе во всех формах (э́та, э́того)
    formsAccent: { m: 'э́тот', f: 'э́та', n: 'э́то', pl: 'э́ти' },
    cases: {
      acc: { m: 'этого', f: 'эту', pl: 'этих' },
      gen: { m: 'этого', f: 'этой', pl: 'этих' },
      dat: { m: 'этому', f: 'этой', pl: 'этим' },
      instr: { m: 'этим', f: 'этой', pl: 'этими' },
      prep: { m: 'этом', f: 'этой', pl: 'этих' },
    },
    casesAccent: {
      acc: { m: 'э́того', f: 'э́ту', pl: 'э́тих' },
      gen: { m: 'э́того', f: 'э́той', pl: 'э́тих' },
      dat: { m: 'э́тому', f: 'э́той', pl: 'э́тим' },
      instr: { m: 'э́тим', f: 'э́той', pl: 'э́тими' },
      prep: { m: 'э́том', f: 'э́той', pl: 'э́тих' },
    },
    ruAccent: 'э́тот',
  }), 'э́тот'),
]
