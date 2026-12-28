// ============================================================
// test/unit/a2.spec.ts — уровень A2 DAVAI: прошедшее время
// (indefinido в испанском переводе), сравнения, «болит/болят»,
// транспорт, большие числа, гейтинг уровня.
// ============================================================
import { describe, it, expect } from 'vitest'
import { esPastForm, esImpForm, esFutForm, esReflForm, esPersonOf, esCondForm, esPerfForm, esImpNegForm, PAST_MARKERS, PAST_BARE_VERBS, PAST_OBJ_VERBS, REFL_VERBS, BODY_PARTS, TRANSPORT_NOUNS } from '../../shared/phrases/templates'
import { countTemplate, walkFills, sampleFill } from '../../shared/phrases/engine'
import { ruVerbPast } from '../../shared/phrases/ru-morph'
import { getWord, ALL_WORDS } from '../../shared/data/words'
import { LESSON_WORDS } from '../../shared/data/curriculum'
import { lessonLevel, lessonsOfLevel, levelMaxLesson, A1_LAST_LESSON } from '../../shared/data/lessons'
import { progressByLessons, knownWordsCount, wordsCountOfLevel } from '../../shared/stats'
import { emptyProgress } from '../../shared/types'
import type { Fill, PhraseKind, Template } from '../../shared/phrases/schema'
import type { GramNumber, Word } from '../../shared/types'

const T = (id: string): Template => {
  const t = allTemplates().find((x) => x.id === id)
  expect(t, 'шаблон ' + id).toBeTruthy()
  return t!
}
import { allTemplates } from '../../shared/phrases/templates'

const w = (id: string): Word => getWord(id)

function npFill(fill: Fill, role: string, nounId: string, detId?: string, num: GramNumber = 'sg'): Fill {
  fill[`${role}#noun`] = w(nounId)
  fill[`${role}#det`] = detId ? w(detId) : null
  fill[`${role}#number`] = num
  fill[`${role}#adj`] = null
  fill[`${role}#unit`] = undefined
  return fill
}

const R = (t: Template, fill: Fill, kind: PhraseKind = 'aff') => ({
  ru: t.render(fill, kind),
  es: t.es(fill, kind),
})

describe('A2 DAVAI: испанское прошедшее (indefinido)', () => {
  it('регулярные: trabajé, compró, vivió', () => {
    expect(esPastForm('trabajar', '1s')).toBe('trabajé')
    expect(esPastForm('comprar', '3s')).toBe('compró')
    expect(esPastForm('vivir', '3s')).toBe('vivió')
    expect(esPastForm('vivir', '3p')).toBe('vivieron')
  })
  it('неправильные: fui/hizo/tuve/pude/quise', () => {
    expect(esPastForm('ir', '1s')).toBe('fui')
    expect(esPastForm('hacer', '3s')).toBe('hizo')
    expect(esPastForm('tener', '1s')).toBe('tuve')
    expect(esPastForm('poder', '1s')).toBe('pude')
    expect(esPastForm('querer', '1s')).toBe('quise')
  })
  it('орфографические и стем-изменения: jugué/leyó/oyó/traje', () => {
    expect(esPastForm('jugar', '1s')).toBe('jugué')
    expect(esPastForm('leer', '3s')).toBe('leyó')
    expect(esPastForm('oír', '3s')).toBe('oyó')
    expect(esPastForm('traer', '1s')).toBe('traje')
  })
  it('составной глосс «amar / querer» — по второму глаголу', () => {
    expect(esPastForm('amar / querer', '1s')).toBe('quise')
  })
})

describe('A2 DAVAI: t-past-bare («Вчера я работал»)', () => {
  const fill = (m: string, p: string, v: string): Fill => ({ m: w(m), pron: w(p), v: w(v) })
  it('aff: «Вчера я работал.» → «Trabajé ayer.»', () => {
    const r = R(T('t-past-bare'), fill('adv-vchera', 'p-ya', 'v-rabotat'))
    expect(r.ru).toBe('Вчера я работал')
    expect(r.es).toBe('Trabajé ayer')
  })
  it('ж.р.: «Вчера она работала.» → «Trabajó ayer.»', () => {
    const r = R(T('t-past-bare'), fill('adv-vchera', 'p-ona', 'v-rabotat'))
    expect(r.ru).toBe('Вчера она работала')
    expect(r.es).toBe('Trabajó ayer')
  })
  it('мн.ч.: «Вчера они работали.» → «Trabajaron ayer.»', () => {
    const r = R(T('t-past-bare'), fill('adv-vchera', 'p-oni', 'v-rabotat'))
    expect(r.ru).toBe('Вчера они работали')
    expect(r.es).toBe('Trabajaron ayer')
  })
  it('многословный маркер: «На прошлой неделе я отдыхал.» → «Descansé la semana pasada.»', () => {
    const r = R(T('t-past-bare'), fill('adv-na-proshloy-nedele', 'p-ya', 'v-otdykhat'))
    expect(r.ru).toBe('На прошлой неделе я отдыхал')
    expect(r.es).toBe('Descansé la semana pasada')
  })
  it('нег: «Вчера я не работал.» → «No trabajé ayer.»', () => {
    const r = R(T('t-past-bare'), fill('adv-vchera', 'p-ya', 'v-rabotat'), 'neg')
    expect(r.ru).toBe('Вчера я не работал')
    expect(r.es).toBe('No trabajé ayer')
  })
  it('yesno: «Вчера ты работал?» → «¿Trabajaste ayer?»', () => {
    const r = R(T('t-past-bare'), fill('adv-vchera', 'p-ty', 'v-rabotat'), 'yesno')
    expect(r.ru).toBe('Вчера ты работал?')
    expect(r.es).toBe('¿Trabajaste ayer?')
  })
  it('идти → шёл: «Вчера он шёл.» → «Fue ayer.»', () => {
    const r = R(T('t-past-bare'), fill('adv-vchera', 'p-on', 'v-idti'))
    expect(r.ru).toBe('Вчера он шёл')
    expect(r.es).toBe('Fue ayer')
  })
})

describe('A2 DAVAI: t-past-obj («Вчера я прочитал книгу»)', () => {
  it('aff: «Вчера я читал книгу.» → «Leí un libro ayer.»', () => {
    const fill = { m: w('adv-vchera'), pron: w('p-ya'), v: w('v-chitat') } as Fill
    npFill(fill, 'np', 'n-kniga')
    const r = R(T('t-past-obj'), fill)
    expect(r.ru).toBe('Вчера я читал книгу')
    expect(r.es).toBe('Leí un libro ayer')
  })
  it('ж.р. + neg: «Вчера она не читала книгу.» → «No leyó un libro ayer.»', () => {
    const fill = { m: w('adv-vchera'), pron: w('p-ona'), v: w('v-chitat') } as Fill
    npFill(fill, 'np', 'n-kniga')
    const r = R(T('t-past-obj'), fill, 'neg')
    expect(r.ru).toBe('Вчера она не читала книгу')
    expect(r.es).toBe('No leyó el libro ayer')  // в отрицании определённый артикль
  })
})

describe('A2 DAVAI: t-past-have («У меня была книга»)', () => {
  it('aff: «Вчера у меня была книга.» → «Ayer tuve un libro.»', () => {
    const fill = { m: w('adv-vchera'), pron: w('p-ya') } as Fill
    npFill(fill, 'np', 'n-kniga')
    const r = R(T('t-past-have'), fill)
    expect(r.ru).toBe('Вчера у меня была книга')
    expect(r.es).toBe('Ayer tuve un libro')
  })
  it('нег: «Вчера у меня не было времени.» → «Ayer no tuve tiempo.»', () => {
    const fill = { m: w('adv-vchera'), pron: w('p-ya') } as Fill
    npFill(fill, 'np', 'n-vremya')
    const r = R(T('t-past-have'), fill, 'neg')
    expect(r.ru).toBe('Вчера у меня не было времени')
    expect(r.es).toBe('Ayer no tuve tiempo')
  })
})

describe('A2 DAVAI: погода и вопросы о прошлом', () => {
  it('«Вчера шёл дождь.» → «Llovió ayer.»', () => {
    const r = R(T('t-past-weather'), { m: w('adv-vchera'), n: w('n-dozhd') } as Fill)
    expect(r.ru).toBe('Вчера шёл дождь')
    expect(r.es).toBe('Llovió ayer')
  })
  it('«Где ты был?» → «¿Dónde estuviste?»', () => {
    const r = R(T('t-qw-donde-past'), { pron: w('p-ty') } as Fill, 'qw')
    expect(r.ru).toBe('Где ты был?')
    expect(r.es).toBe('¿Dónde estuviste?')
  })
  it('«Где она была?» → «¿Dónde estuvo ella?»', () => {
    const r = R(T('t-qw-donde-past'), { pron: w('p-ona') } as Fill, 'qw')
    expect(r.ru).toBe('Где она была?')
    expect(r.es).toBe('¿Dónde estuvo ella?')
  })
  it('«Что ты делал?» → «¿Qué hiciste?»', () => {
    const r = R(T('t-qw-que-past'), { pron: w('p-ty') } as Fill, 'qw')
    expect(r.ru).toBe('Что ты делал?')
    expect(r.es).toBe('¿Qué hiciste?')
  })
})

describe('A2 DAVAI: сравнения (урок 18)', () => {
  it('«Кофе дороже воды.» → «El café es más caro que el agua.»', () => {
    const fill = {} as Fill
    npFill(fill, 'np1', 'n-kofe')
    fill['adj'] = w('a-dorogoy')
    npFill(fill, 'np2', 'n-voda')
    const r = R(T('t-compar-adj'), fill)
    expect(r.ru).toBe('Кофе дороже воды')
    expect(r.es).toBe('El café es más caro que el agua')
  })
  it('«Книга новее телефона.» → «El libro es más nuevo que el teléfono.»', () => {
    const fill = {} as Fill
    npFill(fill, 'np1', 'n-kniga')
    fill['adj'] = w('a-novyy')
    npFill(fill, 'np2', 'n-telefon')
    const r = R(T('t-compar-adj'), fill)
    expect(r.ru).toBe('Книга новее телефона')
    expect(r.es).toBe('El libro es más nuevo que el teléfono')
  })
  it('«Книга лучше телефона.» → «El libro es mejor que el teléfono.» (без «más»)', () => {
    const fill = {} as Fill
    npFill(fill, 'np1', 'n-kniga')
    fill['x'] = w('adv-luchshe')
    npFill(fill, 'np2', 'n-telefon')
    const r = R(T('t-compar-mejor'), fill)
    expect(r.ru).toBe('Книга лучше телефона')
    expect(r.es).toBe('El libro es mejor que el teléfono')
  })
  it('«хуже» → «peor»', () => {
    const fill = {} as Fill
    npFill(fill, 'np1', 'n-kniga')
    fill['x'] = w('adv-huzhe')
    npFill(fill, 'np2', 'n-telefon')
    expect(R(T('t-compar-mejor'), fill).es).toBe('El libro es peor que el teléfono')
  })
})

describe('A2 DAVAI: тело и здоровье (урок 19)', () => {
  it('«У меня болит голова.» → «Me duele la cabeza.»', () => {
    const fill = { pron: w('p-ya') } as Fill
    npFill(fill, 'np', 'n-golova')
    const r = R(T('t-duele'), fill)
    expect(r.ru).toBe('У меня болит голова')
    expect(r.es).toBe('Me duele la cabeza')
  })
  it('мн.ч.: «У меня болят глаза.» → «Me duelen los ojos.»', () => {
    const fill = { pron: w('p-ya') } as Fill
    npFill(fill, 'np', 'n-glaz', undefined, 'pl')
    const r = R(T('t-duele'), fill)
    expect(r.ru).toBe('У меня болят глаза')
    expect(r.es).toBe('Me duelen los ojos')
  })
  it('le: «У него болят зубы.» → «Le duelen los dientes.»', () => {
    const fill = { pron: w('p-on') } as Fill
    npFill(fill, 'np', 'n-zub', undefined, 'pl')
    const r = R(T('t-duele'), fill)
    expect(r.ru).toBe('У него болят зубы')
    expect(r.es).toBe('Le duelen los dientes')
  })
  it('нег: «У меня не болит голова.» → «No me duele la cabeza.»', () => {
    const fill = { pron: w('p-ya') } as Fill
    npFill(fill, 'np', 'n-golova')
    expect(R(T('t-duele'), fill, 'neg').es).toBe('No me duele la cabeza')
  })
})

describe('A2 DAVAI: транспорт (урок 20)', () => {
  it('«Я еду на автобусе.» → «Voy en guagua.»', () => {
    const fill = { pron: w('p-ya') } as Fill
    npFill(fill, 'np', 'n-avtobus')
    const r = R(T('t-transport'), fill)
    expect(r.ru).toBe('Я еду на автобусе')
    expect(r.es).toBe('Voy en guagua')
  })
  it('«Она едет на поезде.» → «Ella va en tren.»', () => {
    const fill = { pron: w('p-ona') } as Fill
    npFill(fill, 'np', 'n-poezd')
    const r = R(T('t-transport'), fill)
    expect(r.ru).toBe('Она едет на поезде')
    expect(r.es).toBe('Ella va en tren')
  })
  it('yesno: «Ты едешь на самолёте?» → «¿Vas en avión?»', () => {
    const fill = { pron: w('p-ty') } as Fill
    npFill(fill, 'np', 'n-samolet')
    const r = R(T('t-transport'), fill, 'yesno')
    expect(r.ru).toBe('Ты едешь на самолёте?')
    expect(r.es).toBe('¿Vas en avión?')
  })
})

describe('A2 DAVAI: большие числа и цены (урок 22)', () => {
  it('«Сколько стоил билет?» → «¿Cuánto costó el boleto?»', () => {
    const fill = {} as Fill
    npFill(fill, 'np', 'n-bilet')
    const r = R(T('t-qw-cost-past'), fill, 'qw')
    expect(r.ru).toBe('Сколько стоил билет?')
    expect(r.es).toBe('¿Cuánto costó el boleto?')
  })
  it('ж.р.: «Сколько стоила футболка?»', () => {
    const fill = {} as Fill
    npFill(fill, 'np', 'n-futbolka')
    expect(R(T('t-qw-cost-past'), fill, 'qw').ru).toBe('Сколько стоила футболка?')
  })
  it('«Билет стоил пятьсот песо.» → «El boleto costó quinientos pesos.»', () => {
    const fill = {} as Fill
    npFill(fill, 'np', 'n-bilet')
    fill['num'] = w('num-pyatsot')
    fill['money'] = w('n-peso')
    const r = R(T('t-cost-past-num'), fill)
    expect(r.ru).toBe('Билет стоил пятьсот песо')
    expect(r.es).toBe('El boleto costó quinientos pesos')
  })
  it('«Тысяча рублей» в цене', () => {
    const fill = {} as Fill
    npFill(fill, 'np', 'n-bilet')
    fill['num'] = w('num-tysyacha')
    fill['money'] = w('n-rubli')
    expect(R(T('t-cost-past-num'), fill).ru).toBe('Билет стоил тысяча рублей')
  })
})

describe('A2 DAVAI: изоляция классов body/transport', () => {
  it('тело не протекает в t-have-pos и t-like-np', () => {
    const have = T('t-have-pos')
    const haveUnit = have.units[1] as { nounFilter?: (n: Word) => boolean }
    expect(haveUnit.nounFilter!(w('n-golova'))).toBe(false)
    expect(haveUnit.nounFilter!(w('n-bol'))).toBe(false)
    expect(haveUnit.nounFilter!(w('n-kniga'))).toBe(true)
    const like = T('t-like-np')
    const likeUnit = like.units[1] as { nounFilter?: (n: Word) => boolean }
    expect(likeUnit.nounFilter!(w('n-golova'))).toBe(false)
    expect(likeUnit.nounFilter!(w('n-avtobus'))).toBe(true)
  })
  it('транспорт не попадает в «я хочу…», в «я читаю…» отсекается collocations', () => {
    const want = T('t-want-np')
    const wantUnit = want.units[1] as { nouns: Word[] }
    expect(wantUnit.nouns.some((n) => n.id === 'n-avtobus')).toBe(false)
    // пул дополнений включает транспорт (для «вожу машину»),
    // но семантику отсекает verbObjCompatible: «читаю автобус» — нет
    const obj = T('t-verb-obj')
    const objUnit = obj.units[2] as { nounFilter?: (n: Word, chosen: Fill) => boolean }
    const leer = getWord('v-chitat')
    expect(objUnit.nounFilter!(w('n-avtobus'), { v: leer })).toBe(false)
    expect(objUnit.nounFilter!(w('n-kniga'), { v: leer })).toBe(true)
  })
  it('пулы A2 заполнены', () => {
    // волна 3 (уроки 26–41): +10 частей тела, +3 транспорта;
    // волна 4 (42–51): +2 части тела (кожа, губа), +1 транспорт (машина);
    // волна 5 (61–75, P4): +7 частей тела (лоб, язык, кость…)
    expect(BODY_PARTS.length).toBe(28)
    expect(TRANSPORT_NOUNS.length).toBe(12)
    expect(PAST_MARKERS.length).toBe(5)
    expect(PAST_BARE_VERBS.length).toBe(19)
    expect(PAST_OBJ_VERBS.length).toBe(26)
  })
})

describe('A2 DAVAI: уровень и гейтинг', () => {
  it('уроки 1–14 — A1, 15–22 — A2', () => {
    expect(lessonLevel(1)).toBe('a1')
    expect(lessonLevel(14)).toBe('a1')
    expect(lessonLevel(15)).toBe('a2')
    expect(lessonLevel(22)).toBe('a2')
    expect(lessonLevel(23)).toBe('a2')
    expect(lessonLevel(25)).toBe('a2')
    expect(A1_LAST_LESSON).toBe(14)
    expect(lessonsOfLevel('a1').length).toBe(14)
    expect(lessonsOfLevel('a2').length).toBe(70)
    expect(lessonsOfLevel('b1').length).toBe(36)
    expect(levelMaxLesson('a1')).toBe(14)
    expect(levelMaxLesson('a2')).toBe(84)
  })
  it('шаблоны прошедшего не активны на словаре A1 (гейт маркера)', () => {
    const a1 = new Set(LESSON_WORDS.slice(0, 14).flat())
    expect(a1.has('adv-vchera')).toBe(true)
    expect(countTemplate(T('t-past-bare'), a1)).toBe(0)
    expect(countTemplate(T('t-past-have'), a1)).toBe(0)
    expect(countTemplate(T('t-compar-adj'), a1)).toBe(0)
    expect(countTemplate(T('t-qw-cost-past'), a1)).toBe(0)
    const a2 = new Set([...a1, 'adv-vchera-vecherom'])
    expect(countTemplate(T('t-past-bare'), a2)).toBeGreaterThan(0)
    expect(countTemplate(T('t-past-have'), a2)).toBeGreaterThan(0)
  })
  it('прогресс по уровням: слова A2 не считаются в A1', () => {
    const p = emptyProgress()
    p.words['n-golova'] = { correct: 5, wrong: 0 } // A2-слово
    p.words['n-khleb'] = { correct: 5, wrong: 0 }  // A1-слово
    expect(knownWordsCount(p, 'a1')).toBe(1)
    expect(knownWordsCount(p, 'a2')).toBe(2)
    expect(wordsCountOfLevel('a1')).toBeLessThan(wordsCountOfLevel('a2'))
    const lessons = progressByLessons(p, 'a1')
    expect(lessons.length).toBe(14)
    expect(lessons.find((l) => l.number === 15)).toBeUndefined()
    expect(progressByLessons(p, 'a2').length).toBe(70)
    expect(progressByLessons(p, 'b1').length).toBe(36)
    void ALL_WORDS
  })
})

// ============================================================
// ВОЛНА 2 (уроки 23–25): возвратные глаголы, imperfecto, futuro
// ============================================================

describe('A2 DAVAI волна 2: возвратные глаголы (урок 23)', () => {
  const ALL = new Set(ALL_WORDS.map((x) => x.id))

  it('esReflForm: me levanto, se acuesta, me despierto (e→ie), nos despertamos', () => {
    expect(esReflForm('levantarse', '1s')).toBe('me levanto')
    expect(esReflForm('acostarse', '3s')).toBe('se acuesta')
    expect(esReflForm('despertarse', '1s')).toBe('me despierto')
    expect(esReflForm('despertarse', '1p')).toBe('nos despertamos')
    expect(esReflForm('ducharse', '3p')).toBe('se duchan')
  })

  it('imperfecto/futuro возвратных — основа без -se: me levantaba, me levantaré', () => {
    expect(esImpForm('levantarse', '1s')).toBe('me levantaba')
    expect(esImpForm('acostarse', '3s')).toBe('se acostaba')
    expect(esFutForm('levantarse', '1s')).toBe('me levantaré')
    expect(esFutForm('despertarse', '1s')).toBe('me despertaré')
  })

  it('Я встаю в семь часов ↔ Me levanto a las siete', () => {
    const t = T('t-refl-hora')
    const f = { pron: w('p-ya'), num: w('num-sem'), v: w('v-vstavat') } as unknown as Fill
    const r = R(t, f)
    expect(r.ru).toBe('Я встаю в семь часов')
    expect(r.es).toBe('Me levanto a las siete')
  })

  it('в час ↔ a la una: Он ложится в час ↔ Se acuesta a la una', () => {
    const t = T('t-refl-hora')
    const f = { pron: w('p-on'), num: w('num-odin'), v: w('v-lozhitsya') } as unknown as Fill
    const r = R(t, f)
    expect(r.ru).toBe('Он ложится в час')
    expect(r.es).toBe('Se acuesta a la una')
  })

  it('отрицание: Я не встаю в восемь часов ↔ No me levanto a las ocho', () => {
    const t = T('t-refl-hora')
    const f = { pron: w('p-ya'), num: w('num-vosem'), v: w('v-vstavat') } as unknown as Fill
    const r = R(t, f, 'neg')
    expect(r.ru).toBe('Я не встаю в восемь часов')
    expect(r.es).toBe('No me levanto a las ocho')
  })

  it('части дня: Утром я моюсь ↔ Me ducho por la mañana', () => {
    const t = T('t-refl-daytime')
    const f = { m: w('adv-utrom'), pron: w('p-ya'), v: w('v-myt') } as unknown as Fill
    const r = R(t, f)
    expect(r.ru).toBe('Утром я моюсь')
    expect(r.es).toBe('Me ducho por la mañana')
  })

  it('семантика дня: «Утром ложусь», «Вечером встаю» не генерируются', () => {
    const t = T('t-refl-daytime')
    for (let i = 0; i < 400; i++) {
      const f = sampleFill(t, ALL)
      if (!f) continue
      const ru = t.render(f, 'aff')
      expect(ru, ru).not.toMatch(/(Утром|Днём).*лож/)
      expect(ru, ru).not.toMatch(/(Вечером|Днём).*(вста|просыпа)/)
    }
  })

  it('Во сколько ты встаёшь? ↔ ¿A qué hora te levantas?', () => {
    const t = T('t-qw-a-que-hora')
    const f = { pron: w('p-ty'), v: w('v-vstavat') } as unknown as Fill
    const r = R(t, f, 'qw')
    expect(r.ru).toBe('Во сколько ты встаёшь?')
    expect(r.es).toBe('¿A qué hora te levantas?')
  })

  it('возвратные только в своих шаблонах (урок 23 в curriculum, 6 глаголов)', () => {
    const lesson = LESSON_WORDS[22]!
    expect(REFL_VERBS.map((x) => x.id)).toEqual(
      lesson.filter((id) => id.startsWith('v-')),
    )
    // «Я хочу + инф» не содержит возвратных: частица должна согласоваться
    // («Quiero ducharme») — они исключены из INFINITIVE_VERBS
    const tInf = T('t-want-inf')
    for (let i = 0; i < 200; i++) {
      const f = sampleFill(tInf, ALL)
      if (!f) continue
      expect(tInf.es(f, 'aff'), tInf.es(f, 'aff')).not.toMatch(/\b(me|te|se|nos) \w+se\b/)
    }
  })
})

describe('A2 DAVAI волна 2: imperfecto (урок 24)', () => {
  it('esImpForm: правильные -aba/-ía и неправильные era/iba', () => {
    expect(esImpForm('trabajar', '1s')).toBe('trabajaba')
    expect(esImpForm('comer', '3s')).toBe('comía')
    expect(esImpForm('vivir', '1p')).toBe('vivíamos')
    expect(esImpForm('ser', '1s')).toBe('era')
    expect(esImpForm('ir', '3s')).toBe('iba')
  })

  it('Раньше я работал ↔ Trabajaba antes', () => {
    const t = T('t-imp-bare')
    const f = { m: w('adv-ranshe'), pron: w('p-ya'), v: w('v-rabotat') } as unknown as Fill
    const r = R(t, f)
    expect(r.ru).toBe('Раньше я работал')
    expect(r.es).toBe('Trabajaba antes')
  })

  it('Обычно я читал книгу ↔ Leía un libro normalmente', () => {
    const t = T('t-imp-obj')
    const f = { m: w('adv-obychno'), pron: w('p-ya'), v: w('v-chitat') } as unknown as Fill
    npFill(f, 'np', 'n-kniga', 'det-moy')
    const r = R(t, f)
    expect(r.ru).toBe('Обычно я читал мою книгу')
    expect(r.es).toBe('Leía mi libro normalmente')
  })

  it('женский род: Раньше она жила ↔ Vivía antes', () => {
    const t = T('t-imp-bare')
    const f = { m: w('adv-ranshe'), pron: w('p-ona'), v: w('v-zhit') } as unknown as Fill
    const r = R(t, f)
    expect(r.ru).toBe('Раньше она жила')
    expect(r.es).toBe('Vivía antes')
  })
})

describe('A2 DAVAI волна 2: futuro simple (урок 25)', () => {
  it('esFutForm: правильные и неправильные tendré/haré/saldré/diré', () => {
    expect(esFutForm('comer', '1s')).toBe('comeré')
    expect(esFutForm('trabajar', '3s')).toBe('trabajará')
    expect(esFutForm('tener', '1s')).toBe('tendré')
    expect(esFutForm('hacer', '1s')).toBe('haré')
    expect(esFutForm('salir', '1p')).toBe('saldremos')
    expect(esFutForm('decir', '3p')).toBe('dirán')
  })

  it('Завтра я буду работать ↔ Trabajaré mañana', () => {
    const t = T('t-fut-bare')
    const f = { m: w('adv-zavtra'), pron: w('p-ya'), v: w('v-rabotat') } as unknown as Fill
    const r = R(t, f)
    expect(r.ru).toBe('Завтра я буду работать')
    expect(r.es).toBe('Trabajaré mañana')
  })

  it('Сегодня вечером я куплю хлеб ↔ Compraré pan esta noche (сов. вид)', () => {
    const t = T('t-fut-obj')
    const f = { m: w('adv-segodnya-vecherom'), pron: w('p-ya'), v: w('v-pokupat') } as unknown as Fill
    npFill(f, 'np', 'n-khleb')
    const r = R(t, f)
    expect(r.ru).toBe('Сегодня вечером я куплю хлеб')
    expect(r.es).toBe('Compraré pan esta noche')
  })

  it('без пары вида — буду + инф: Завтра я буду гулять ↔ Pasearé mañana', () => {
    const t = T('t-fut-bare')
    const f = { m: w('adv-zavtra'), pron: w('p-ya'), v: w('v-gulyat') } as unknown as Fill
    const r = R(t, f)
    expect(r.ru).toBe('Завтра я буду гулять')
    expect(r.es).toBe('Pasearé mañana')
  })

  it('У меня будет время ↔ Mañana tendré tiempo; не будет ↔ no tendré', () => {
    const t = T('t-fut-have')
    const f = { m: w('adv-zavtra'), pron: w('p-ya') } as unknown as Fill
    npFill(f, 'np', 'n-vremya')
    expect(R(t, f).ru).toBe('Завтра у меня будет время')
    const neg = R(t, f, 'neg')
    expect(neg.ru).toBe('Завтра у меня не будет времени')
    expect(neg.es).toBe('Mañana no tendré tiempo')
  })

  it('Завтра я буду дома ↔ Mañana estaré en casa (en casa без артикля)', () => {
    const t = T('t-fut-place')
    const f = { m: w('adv-zavtra'), pron: w('p-ya') } as unknown as Fill
    npFill(f, 'np', 'n-dom')
    expect(R(t, f).ru).toBe('Завтра я буду дома')
    expect(R(t, f).es).toBe('Mañana estaré en casa')
  })

  it('Завтра я буду в школе ↔ Mañana estaré en la escuela; не буду ↔ no estaré', () => {
    const t = T('t-fut-place')
    const f = { m: w('adv-zavtra'), pron: w('p-ya') } as unknown as Fill
    npFill(f, 'np', 'n-shkola')
    expect(R(t, f).ru).toBe('Завтра я буду в школе')
    expect(R(t, f).es).toBe('Mañana estaré en la escuela')
    const neg = R(t, f, 'neg')
    expect(neg.ru).toBe('Завтра я не буду в школе')
    expect(neg.es).toBe('Mañana no estaré en la escuela')
  })

  it('идиомы места: на работе / на улице (не «в работе»)', () => {
    const t = T('t-fut-place')
    const f = { m: w('adv-zavtra'), pron: w('p-on') } as unknown as Fill
    npFill(f, 'np', 'n-rabota')
    expect(R(t, f).ru).toBe('Завтра он будет на работе')
    npFill(f, 'np', 'n-ulitsa')
    expect(R(t, f).ru).toBe('Завтра он будет на улице')
  })

  it('Завтра я смогу работать ↔ Podré trabajar mañana (будущее «мочь»)', () => {
    const t = T('t-fut-poder')
    const f = { m: w('adv-zavtra'), pron: w('p-ya'), v: w('v-rabotat') } as unknown as Fill
    expect(R(t, f).ru).toBe('Завтра я смогу работать')
    expect(R(t, f).es).toBe('Podré trabajar mañana')
    const neg = R(t, f, 'neg')
    expect(neg.ru).toBe('Завтра я не смогу работать')
    expect(neg.es).toBe('No podré trabajar mañana')
  })

  it('лица «смогу»: сможешь/сможет/смогут ↔ podrás/podrá/podrán', () => {
    const t = T('t-fut-poder')
    const f = { m: w('adv-skoro'), pron: w('p-oni'), v: w('v-otdykhat') } as unknown as Fill
    expect(R(t, f).ru).toBe('Скоро они смогут отдыхать')
    expect(R(t, f).es).toBe('Podrán descansar pronto')
    const ty = R(t, { m: w('adv-zavtra'), pron: w('p-ty'), v: w('v-gulyat') } as unknown as Fill, 'yesno')
    expect(ty.ru).toBe('Завтра ты сможешь гулять?')
    expect(ty.es).toBe('¿Podrás pasear mañana?')
  })

  it('Что ты будешь делать завтра? ↔ ¿Qué harás mañana?', () => {
    const t = T('t-qw-que-fut')
    const f = { m: w('adv-zavtra'), pron: w('p-ty') } as unknown as Fill
    const r = R(t, f, 'qw')
    expect(r.ru).toBe('Что ты будешь делать завтра?')
    expect(r.es).toBe('¿Qué harás mañana?')
  })

  it('гейты: без маркеров уроков 23–25 шаблоны заперты на словаре A1', () => {
    const a1 = new Set(LESSON_WORDS.slice(0, 14).flat())
    expect(countTemplate(T('t-refl-hora'), a1)).toBe(0)
    expect(countTemplate(T('t-refl-daytime'), a1)).toBe(0)
    expect(countTemplate(T('t-imp-bare'), a1)).toBe(0)
    expect(countTemplate(T('t-imp-obj'), a1)).toBe(0)
    expect(countTemplate(T('t-fut-bare'), a1)).toBe(0)
    expect(countTemplate(T('t-fut-obj'), a1)).toBe(0)
    expect(countTemplate(T('t-fut-have'), a1)).toBe(0)
    expect(countTemplate(T('t-fut-place'), a1)).toBe(0)
    expect(countTemplate(T('t-fut-poder'), a1)).toBe(0)
    // с маркером урока 24 открывается imperfecto
    const a2 = new Set([...a1, 'adv-ranshe'])
    expect(countTemplate(T('t-imp-bare'), a2)).toBeGreaterThan(0)
    // с маркером урока 25 открывается futuro (включая новые place/poder)
    const a2f = new Set([...a1, 'adv-segodnya-vecherom'])
    expect(countTemplate(T('t-fut-place'), a2f)).toBeGreaterThan(0)
    expect(countTemplate(T('t-fut-poder'), a2f)).toBeGreaterThan(0)
  })
})

// ============================================================
// A2 DAVAI волна 8 (урок 79): два прошедших — фон (несовершенный
// вид, imperfecto в глоссе) + эпизод (совершенный, indefinido).
// Зеркало урока 75 vamos (t-contr-imp-past / t-contr-antes-ahora):
// контраст несут русские виды глаголов и испанские формы глосса
// ============================================================
describe('A2 DAVAI волна 8: два прошедших (урок 79)', () => {
  it('curriculum 79: союзы фона, маркеры и 4 совершенных глагола-эпизода', () => {
    const ids = LESSON_WORDS[78]!
    expect(ids).toContain('c-poka')
    expect(ids).toContain('c-kogda')
    expect(ids).toContain('adv-v-detstve')
    expect(ids).toContain('adv-teper')
    for (const v of ['v-priehat', 'v-pridti', 'v-vyiti', 'v-vernutsya']) expect(ids).toContain(v)
    expect(ids.length).toBe(8)
  })

  it('совершенное прошедшее: приехал/приехала, пришёл/пришла/пришли, вышел/вышла, вернулся', () => {
    expect(ruVerbPast(w('v-priehat'), 'm', 'sg')).toBe('приехал')
    expect(ruVerbPast(w('v-priehat'), 'f', 'sg')).toBe('приехала')
    expect(ruVerbPast(w('v-pridti'), 'm', 'sg')).toBe('пришёл')
    expect(ruVerbPast(w('v-pridti'), 'f', 'sg')).toBe('пришла')
    expect(ruVerbPast(w('v-pridti'), 'm', 'pl')).toBe('пришли')
    expect(ruVerbPast(w('v-vyiti'), 'm', 'sg')).toBe('вышел')
    expect(ruVerbPast(w('v-vyiti'), 'f', 'sg')).toBe('вышла')
    expect(ruVerbPast(w('v-vyiti'), 'm', 'pl')).toBe('вышли')
    expect(ruVerbPast(w('v-vernutsya'), 'm', 'sg')).toBe('вернулся')
    expect(ruVerbPast(w('v-vernutsya'), 'f', 'sg')).toBe('вернулась')
    expect(ruVerbPast(w('v-vernutsya'), 'm', 'pl')).toBe('вернулись')
  })

  it('глосс эпизода — indefinido: llegó/vino/salió/volvió; фон — imperfecto: trabajaba/comía', () => {
    expect(esPastForm('llegar', '3s')).toBe('llegó')
    expect(esPastForm('venir', '3s')).toBe('vino')
    expect(esPastForm('salir', '3s')).toBe('salió')
    expect(esPastForm('volver', '3s')).toBe('volvió')
    expect(esImpForm('trabajar', '1s')).toBe('trabajaba')
    expect(esImpForm('comer', '1s')).toBe('comía')
  })

  it('гейты: без слов урока 79 контраст заперт, с ними — открыт', () => {
    const before = new Set(LESSON_WORDS.slice(0, 78).flat())
    expect(countTemplate(T('t-fondo-epizod'), before)).toBe(0)
    expect(countTemplate(T('t-antes-ahora'), before)).toBe(0)
    const full = new Set(ALL_WORDS.map((x) => x.id))
    expect(countTemplate(T('t-fondo-epizod'), full)).toBeGreaterThan(0)
    expect(countTemplate(T('t-antes-ahora'), full)).toBeGreaterThan(0)
  })

  it('t-fondo-epizod: «Пока я работал, она приехала.» ↔ «Mientras yo trabajaba, ella llegó»', () => {
    const t = T('t-fondo-epizod')
    const f = { m: w('c-poka'), pron: w('p-ya'), v: w('v-rabotat'), pron2: w('p-ona'), v2: w('v-priehat') } as unknown as Fill
    const r = R(t, f, 'aff')
    expect(r.ru).toBe('Пока я работал, она приехала')
    expect(r.es).toBe('Mientras yo trabajaba, ella llegó')
  })

  it('t-fondo-epizod: когда + отрицание эпизода: «...она не приехала.» ↔ «...ella no llegó»', () => {
    const t = T('t-fondo-epizod')
    const f = { m: w('c-kogda'), pron: w('p-ya'), v: w('v-rabotat'), pron2: w('p-ona'), v2: w('v-priehat') } as unknown as Fill
    const r = R(t, f, 'neg')
    expect(r.ru).toBe('Когда я работал, она не приехала')
    expect(r.es).toBe('Cuando yo trabajaba, ella no llegó')
  })

  it('t-fondo-epizod: пришёл/вышел/вернулся с глоссами vino/salió/volvió; вы — мн.ч.', () => {
    const t = T('t-fondo-epizod')
    const f1 = { m: w('c-poka'), pron: w('p-ya'), v: w('v-est'), pron2: w('p-on'), v2: w('v-pridti') } as unknown as Fill
    const r1 = R(t, f1, 'aff')
    expect(r1.ru).toBe('Пока я ел, он пришёл')
    expect(r1.es).toBe('Mientras yo comía, él vino')
    const f2 = { m: w('c-kogda'), pron: w('p-ona'), v: w('v-zhit'), pron2: w('p-ya'), v2: w('v-vyiti') } as unknown as Fill
    const r2 = R(t, f2, 'aff')
    expect(r2.ru).toBe('Когда она жила, я вышел')
    expect(r2.es).toBe('Cuando ella vivía, yo salí')
    const f3 = { m: w('c-poka'), pron: w('p-ya'), v: w('v-rabotat'), pron2: w('p-vy'), v2: w('v-vernutsya') } as unknown as Fill
    const r3 = R(t, f3, 'aff')
    expect(r3.ru).toBe('Пока я работал, вы вернулись')
    expect(r3.es).toBe('Mientras yo trabajaba, ustedes volvieron')
  })

  it('t-fondo-epizod: субъекты и глаголы не совпадают; глосс — имперфекто фона + индефинидо эпизода (walkFills)', () => {
    const known = new Set(ALL_WORDS.map((x) => x.id))
    const t = T('t-fondo-epizod')
    walkFills(t, known, (fill) => {
      const pron = fill['pron'] as Word
      const pron2 = fill['pron2'] as Word
      const v = fill['v'] as Word
      const v2 = fill['v2'] as Word
      expect(pron.id, 'pron ≠ pron2').not.toBe(pron2.id)
      expect(v.id, 'v ≠ v2').not.toBe(v2.id)
      const es = t.es(fill, 'aff')
      expect(es, es).toContain(esImpForm(v.verb?.esInf ?? '', esPersonOf(pron)))
      expect(es, es).toContain(esPastForm(v2.verb?.esInf ?? '', esPersonOf(pron2)))
    }, { maxLeaves: 30000 })
  })

  it('t-antes-ahora: «Раньше я работал, теперь я работаю.» ↔ «Antes yo trabajaba, ahora yo trabajo»', () => {
    const t = T('t-antes-ahora')
    const f = { m: w('adv-ranshe'), pron: w('p-ya'), v: w('v-rabotat') } as unknown as Fill
    const r = R(t, f, 'aff')
    expect(r.ru).toBe('Раньше я работал, теперь я работаю')
    expect(r.es).toBe('Antes yo trabajaba, ahora yo trabajo')
  })

  it('t-antes-ahora: в детстве и отрицание: «В детстве я играл, теперь я не играю.»', () => {
    const t = T('t-antes-ahora')
    const f = { m: w('adv-v-detstve'), pron: w('p-ya'), v: w('v-igrat') } as unknown as Fill
    const r = R(t, f, 'aff')
    expect(r.ru).toBe('В детстве я играл, теперь я играю')
    expect(r.es).toBe('De niño yo jugaba, ahora yo juego')
    const fn = { m: w('adv-ranshe'), pron: w('p-ya'), v: w('v-rabotat') } as unknown as Fill
    const rn = R(t, fn, 'neg')
    expect(rn.ru).toBe('Раньше я работал, теперь я не работаю')
    expect(rn.es).toBe('Antes yo trabajaba, ahora yo no trabajo')
  })

  it('скан walkFills: обе оси не слипаются и не выводят undefined (никаких «прийл/выйшеи»)', () => {
    const known = new Set(ALL_WORDS.map((x) => x.id))
    for (const id of ['t-fondo-epizod', 't-antes-ahora']) {
      const t = T(id)
      walkFills(t, known, (fill, kind) => {
        const ru = t.render(fill, kind)
        const es = t.es(fill, kind)
        expect(ru, ru).not.toMatch(/undefined|NaN|\s{2,}|прийл|выйш/)
        expect(es, es).not.toMatch(/undefined|NaN|\s{2,}/)
      }, { maxLeaves: 30000 })
    }
  })
})

// ============================================================
// A2 DAVAI волна 9 (уроки 80–84): зеркала уроков 76–80 vamos —
// чередование согласных («правило сапога» в глоссе), условное
// «бы» (condicional), запреты и «давай», направление (al cine),
// три прошедших по маркеру (perfecto vs indefinido) + «ещё не»
// ============================================================
describe('A2 DAVAI волна 9: зеркала 76–80 (уроки 80–84)', () => {
  it('curriculum 80–84: чередования, условные, так/давай, центр, маркеры', () => {
    const ids80 = LESSON_WORDS[79]!
    expect(ids80).toEqual(['v-predpochitat', 'v-hodit', 'v-obedat', 'v-berech'])
    const ids81 = LESSON_WORDS[80]!
    expect(ids81).toEqual(['v-pomoch', 'v-otdochnut', 'v-poehat', 'v-posmotret'])
    const ids82 = LESSON_WORDS[81]!
    expect(ids82).toEqual(['adv-tak', 'ph-davai'])
    expect(LESSON_WORDS[82]!).toEqual(['n-centr'])
    const ids84 = LESSON_WORDS[83]!
    expect(ids84).toEqual(['adv-na-etoy-nedele', 'adv-na-dnyah'])
  })

  it('чередования согласных: пишу/хожу/берегу; глоссы — стем-изменения prefiero/almuerzo', () => {
    expect(w('v-hodit').verb?.forms['1s']).toBe('хожу')
    expect(w('v-hodit').verb?.forms['3p']).toBe('ходят')
    expect(w('v-berech').verb?.forms['1s']).toBe('берегу')
    expect(w('v-berech').verb?.forms['2s']).toBe('бережёшь')
    expect(w('v-predpochitat').verb?.forms['1s']).toBe('предпочитаю')
    // глоссы: испанский «сапог» хранится в esForms
    expect(w('v-predpochitat').verb?.esForms?.['1s']).toBe('prefiero')
    expect(w('v-predpochitat').verb?.esForms?.['1p']).toBe('preferimos')
    expect(w('v-obedat').verb?.esForms?.['1s']).toBe('almuerzo')
    expect(w('v-obedat').verb?.esForms?.['1p']).toBe('almorzamos')
    // прошедшее: предпочитал — по общему правилу «-ать → -ал»
    // (явный «предпочтал» был опечаткой — такой формы нет), берёг —
    // ё-форма из данных
    expect(ruVerbPast(w('v-predpochitat'), 'm', 'sg')).toBe('предпочитал')
    expect(ruVerbPast(w('v-predpochitat'), 'f', 'sg')).toBe('предпочитала')
    expect(ruVerbPast(w('v-berech'), 'm', 'sg')).toBe('берёг')
    expect(ruVerbPast(w('v-berech'), 'f', 'sg')).toBe('берегла')
  })

  it('perf-глаголы урока 81: помог/помогла, поехали; esForms = futuro (нет настоящего)', () => {
    expect(ruVerbPast(w('v-pomoch'), 'm', 'sg')).toBe('помог')
    expect(ruVerbPast(w('v-pomoch'), 'f', 'sg')).toBe('помогла')
    expect(ruVerbPast(w('v-poehat'), 'm', 'sg')).toBe('поехал')
    expect(ruVerbPast(w('v-poehat'), 'm', 'pl')).toBe('поехали')
    expect(ruVerbPast(w('v-otdochnut'), 'f', 'sg')).toBe('отдохнула')
    // esForms совершенных — futuro: «помогу» = ayudaré
    expect(w('v-pomoch').verb?.esForms?.['1s']).toBe('ayudaré')
    expect(w('v-poehat').verb?.esForms?.['1s']).toBe('iré')
    expect(w('v-posmotret').verb?.esForms?.['3s']).toBe('verá')
  })

  it('глоссы condicional: podría/gustaría/debería; perfecto: he descansado/he leído/he escrito', () => {
    expect(esCondForm('poder', '2s')).toBe('podrías')
    expect(esCondForm('poder', '2p')).toBe('podrían')
    expect(esCondForm('deber', '2s')).toBe('deberías')
    expect(esCondForm('descansar', '1s')).toBe('descansaría')
    expect(esPerfForm('descansar', '1s')).toBe('he descansado')
    expect(esPerfForm('comer', '1s')).toBe('he comido')
    expect(esPerfForm('leer', '1s')).toBe('he leído')
    expect(esPerfForm('escribir', '1s')).toBe('he escrito')
    expect(esPerfForm('trabajar', '2p')).toBe('han trabajado')
    expect(esImpNegForm('hablar')).toBe('hables')
    expect(esImpNegForm('comer')).toBe('comas')
    expect(esImpNegForm('gritar')).toBe('grites')
  })

  it('гейты волны 9: без слов уроков 80–84 шаблоны заперты, с ними — открыты', () => {
    const before = new Set(LESSON_WORDS.slice(0, 79).flat())
    for (const id of ['t-predpochitayu-np', 't-ne-nahozhu-np', 't-obedat-hora', 't-mne-hotelos-by', 't-ne-mog-by', 't-sledovalo-by', 't-ne-imp-manner', 't-davai-inf', 't-davai-place', 't-impU-ne-manner', 't-marker-past-pair', 't-eshche-ne']) {
      expect(countTemplate(T(id), before), id).toBe(0)
    }
    const full = new Set(ALL_WORDS.map((x) => x.id))
    for (const id of ['t-predpochitayu-np', 't-ne-nahozhu-np', 't-obedat-hora', 't-mne-hotelos-by', 't-ne-mog-by', 't-sledovalo-by', 't-ne-imp-manner', 't-davai-inf', 't-davai-place', 't-impU-ne-manner', 't-marker-past-pair', 't-eshche-ne']) {
      expect(countTemplate(T(id), full), id).toBeGreaterThan(0)
    }
  })

  it('t-predpochitayu-np: «Я предпочитаю кофе.» ↔ «Prefiero el café»; мы — preferimos', () => {
    const t = T('t-predpochitayu-np')
    const f = { pron: w('p-ya') } as unknown as Fill
    Object.assign(f, npFill({}, 'o', 'n-kofe'))
    const r = R(t, f, 'aff')
    expect(r.ru).toBe('Я предпочитаю кофе')
    expect(r.es).toBe('Yo prefiero el café')
    const fm = { pron: w('p-my') } as unknown as Fill
    Object.assign(fm, npFill({}, 'o', 'n-chay'))
    expect(R(t, fm, 'aff').es).toBe('Nosotros preferimos el té')
    // зеркало vamos 510253d: согласование по лицам и винительный объекта
    // (в vamos шаблон-родоначальник давал «Мы предпочитаю вода»)
    expect(R(t, fm, 'aff').ru).toBe('Мы предпочитаем чай')
    const fo = { pron: w('p-oni') } as unknown as Fill
    Object.assign(fo, npFill({}, 'o', 'n-chay'))
    expect(R(t, fo, 'aff').ru).toBe('Они предпочитают чай')
    // одушевлённое ж.р. — винительный «креветку», не именительный
    const fk = Object.assign({ pron: w('p-ya') } as unknown as Fill, npFill({}, 'o', 'n-krevetka'))
    expect(R(t, fk, 'aff').ru).toBe('Я предпочитаю креветку')
  })

  it('t-ne-nahozhu-np: «Я не нахожу ключ.» ↔ «No encuentro la llave»', () => {
    const t = T('t-ne-nahozhu-np')
    const f = Object.assign({ pron: w('p-ya') } as unknown as Fill, npFill({}, 'o', 'n-kluch'))
    const r = R(t, f, 'neg')
    expect(r.ru).toBe('Я не нахожу ключ')
    expect(r.es).toBe('Yo no encuentro la llave')
    // зеркало vamos 510253d: «Мы находим», не «Мы нахожу»
    const fm = Object.assign({ pron: w('p-my') } as unknown as Fill, npFill({}, 'o', 'n-kluch'))
    expect(R(t, fm, 'aff').ru).toBe('Мы находим ключ')
    expect(R(t, fm, 'neg').ru).toBe('Мы не находим ключ')
    expect(R(t, fm, 'neg').es).toBe('Nosotros no encontramos la llave')
  })

  it('t-obedat-hora: «Я обедаю в два часа.» ↔ «Almuerzo a las dos»', () => {
    const t = T('t-obedat-hora')
    const f = { pron: w('p-ya'), num: w('num-dva') } as unknown as Fill
    const r = R(t, f, 'aff')
    expect(r.ru).toBe('Я обедаю в два часа')
    expect(r.es).toBe('Yo almuerzo a las dos')
    const f1 = { pron: w('p-on'), num: w('num-odin') } as unknown as Fill
    expect(R(t, f1, 'aff').ru).toBe('Он обедает в час')
    expect(R(t, f1, 'aff').es).toBe('Él almuerza a la una')
    // зеркало vamos 510253d: «Мы обедаем», не «Мы обедаю» (скриншот пользователя)
    const fm = { pron: w('p-my'), num: w('num-odin') } as unknown as Fill
    expect(R(t, fm, 'neg').ru).toBe('Мы не обедаем в час')
    expect(R(t, fm, 'neg').es).toBe('Nosotros no almorzamos a la una')
    const fo = { pron: w('p-oni'), num: w('num-dva') } as unknown as Fill
    expect(R(t, fo, 'aff').ru).toBe('Они обедают в два часа')
  })

  it('t-mne-hotelos-by: «Мне хотелось бы отдохнуть.» ↔ «Me gustaría descansar»; отрицание и вопрос', () => {
    const t = T('t-mne-hotelos-by')
    const f = { v2: w('v-otdochnut') } as unknown as Fill
    const r = R(t, f, 'aff')
    expect(r.ru).toBe('Мне хотелось бы отдохнуть')
    expect(r.es).toBe('Me gustaría descansar')
    expect(R(t, f, 'neg').ru).toBe('Мне не хотелось бы отдохнуть')
    expect(R(t, f, 'neg').es).toBe('No me gustaría descansar')
    expect(R(t, f, 'yesno').ru).toBe('Тебе хотелось бы отдохнуть?')
    expect(R(t, f, 'yesno').es).toBe('¿Te gustaría descansar?')
  })

  it('t-ne-mog-by: «Не мог бы ты мне помочь?» ↔ «¿Podrías ayudarme?»; вы — могли бы/podrían', () => {
    const t = T('t-ne-mog-by')
    const f1 = { pron: w('p-ty') } as unknown as Fill
    const r1 = R(t, f1, 'yesno')
    expect(r1.ru).toBe('Не мог бы ты мне помочь?')
    expect(r1.es).toBe('¿Podrías ayudarme?')
    const f2 = { pron: w('p-vy') } as unknown as Fill
    const r2 = R(t, f2, 'yesno')
    expect(r2.ru).toBe('Не могли бы вы мне помочь?')
    expect(r2.es).toBe('¿Podrían ayudarme?')
  })

  it('t-sledovalo-by: «Тебе следовало бы отдохнуть.» ↔ «Tú deberías descansar»', () => {
    const t = T('t-sledovalo-by')
    const f = { pron: w('p-ty'), v2: w('v-otdochnut') } as unknown as Fill
    const r = R(t, f, 'aff')
    expect(r.ru).toBe('Тебе следовало бы отдохнуть')
    expect(r.es).toBe('Tú deberías descansar')
    const fn = { pron: w('p-on'), v2: w('v-puthestvovat') } as unknown as Fill
    expect(R(t, fn, 'neg').ru).toBe('Ему не следовало бы путешествовать')
    expect(R(t, fn, 'neg').es).toBe('Él no debería viajar')
  })

  it('t-ne-imp-manner: «Не говори́ так быстро» ↔ «No hables tan rápido»; кричать — только с «так»', () => {
    const t = T('t-ne-imp-manner')
    const f = { v: w('v-govorit'), a: w('adv-bystro') } as unknown as Fill
    const r = R(t, f, 'neg')
    expect(r.ru).toBe('Не говори́ так быстро')
    expect(r.es).toBe('No hables tan rápido')
    const f2 = { v: w('v-gritar'), a: w('adv-tak') } as unknown as Fill
    const r2 = R(t, f2, 'neg')
    expect(r2.ru).toBe('Не кричи́ так')
    expect(r2.es).toBe('No grites así')
    const f3 = { v: w('v-est'), a: w('adv-bystro') } as unknown as Fill
    expect(R(t, f3, 'neg').ru).toBe('Не е́шь так быстро')
    expect(R(t, f3, 'neg').es).toBe('No comas tan rápido')
  })

  it('t-davai-inf: «Давай петь.» ↔ «Vamos a cantar»; вопрос «Давай гулять?»', () => {
    const t = T('t-davai-inf')
    const f = { v2: w('v-pet') } as unknown as Fill
    const r = R(t, f, 'aff')
    expect(r.ru).toBe('Давай петь')
    expect(r.es).toBe('Vamos a cantar')
    const f2 = { v2: w('v-gulyat') } as unknown as Fill
    expect(R(t, f2, 'yesno').ru).toBe('Давай гулять?')
    expect(R(t, f2, 'yesno').es).toBe('¿Vamos a pasear?')
  })

  it('t-davai-place: «Давай в кино.» ↔ «Vamos al cine»; a la plaza; домой ↔ a casa', () => {
    const t = T('t-davai-place')
    const f1 = Object.assign({} as Fill, npFill({}, 'pl', 'n-kino'))
    const r1 = R(t, f1, 'aff')
    expect(r1.ru).toBe('Давай в кино')
    expect(r1.es).toBe('Vamos al cine')
    const f2 = Object.assign({} as Fill, npFill({}, 'pl', 'n-plaza'))
    const r2 = R(t, f2, 'aff')
    expect(r2.ru).toBe('Давай на площадь')
    expect(r2.es).toBe('Vamos a la plaza')
    const f3 = Object.assign({} as Fill, npFill({}, 'pl', 'n-dom'))
    const r3 = R(t, f3, 'aff')
    expect(r3.ru).toBe('Давай домой')
    expect(r3.es).toBe('Vamos a casa')
    const f4 = Object.assign({} as Fill, npFill({}, 'pl', 'n-centr'))
    const r4 = R(t, f4, 'yesno')
    expect(r4.ru).toBe('Давай в центр?')
    expect(r4.es).toBe('¿Vamos al centro?')
  })

  it('t-impU-ne-manner: «Не говори́те так быстро, пожалуйста.» ↔ «No hable tan rápido, por favor»', () => {
    const t = T('t-impU-ne-manner')
    const f = { v: w('v-govorit'), a: w('adv-bystro') } as unknown as Fill
    const r = R(t, f, 'neg')
    expect(r.ru).toBe('Не говори́те так быстро, пожалуйста')
    expect(r.es).toBe('No hable tan rápido, por favor')
    const f2 = { v: w('v-est'), a: w('adv-tak') } as unknown as Fill
    expect(R(t, f2, 'neg').ru).toBe('Не е́шьте так, пожалуйста')
    expect(R(t, f2, 'neg').es).toBe('No coma así, por favor')
  })

  it('t-marker-past-pair: «На этой неделе я отдыхал, вчера я работал.» ↔ perfecto + indefinido', () => {
    const t = T('t-marker-past-pair')
    const f = { m: w('adv-na-etoy-nedele'), s: w('p-ya'), v1: w('v-otdykhat'), m2: w('adv-vchera'), v2: w('v-rabotat') } as unknown as Fill
    const r = R(t, f, 'aff')
    expect(r.ru).toBe('На этой неделе я отдыхал, вчера я работал')
    expect(r.es).toBe('Esta semana yo he descansado, ayer yo trabajé')
    const fn = { m: w('adv-segodnya'), s: w('p-ona'), v1: w('v-chitat'), m2: w('adv-na-dnyah'), v2: w('v-tancevat') } as unknown as Fill
    const rn = R(t, fn, 'neg')
    expect(rn.ru).toBe('Сегодня она читала, на днях она не танцевала')
    expect(rn.es).toBe('Hoy ella ha leído, el otro día ella no bailó')
  })

  it('t-eshche-ne: «Сегодня я ещё не ел.» ↔ «Hoy todavía no he comido»; ещё не написал — he escrito', () => {
    const t = T('t-eshche-ne')
    const f = { m: w('adv-segodnya'), v: w('v-est') } as unknown as Fill
    const r = R(t, f, 'neg')
    expect(r.ru).toBe('Сегодня я ещё не ел')
    expect(r.es).toBe('Hoy todavía no he comido')
    const f2 = { m: w('adv-na-etoy-nedele'), v: w('v-pisat') } as unknown as Fill
    expect(R(t, f2, 'neg').ru).toBe('На этой неделе я ещё не писал')
    expect(R(t, f2, 'neg').es).toBe('Esta semana todavía no he escrito')
  })

  it('скан walkFills волны 9: оси не слипаются, глоссы содержат формы урока vamos', () => {
    const known = new Set(ALL_WORDS.map((x) => x.id))
    for (const id of ['t-predpochitayu-np', 't-ne-nahozhu-np', 't-obedat-hora', 't-mne-hotelos-by', 't-ne-mog-by', 't-sledovalo-by', 't-ne-imp-manner', 't-davai-inf', 't-davai-place', 't-impU-ne-manner', 't-marker-past-pair', 't-eshche-ne']) {
      const t = T(id)
      walkFills(t, known, (fill, kind) => {
        const ru = t.render(fill, kind)
        const es = t.es(fill, kind)
        expect(ru, ru).not.toMatch(/undefined|NaN|\s{2,}/)
        expect(es, es).not.toMatch(/undefined|NaN|\s{2,}/)
      }, { maxLeaves: 30000 })
    }
    // глоссы несут испанскую форму урока: prefiero/encuentro/almuerzo/
    // podría/gustaría/debería/hables/vamos/he — walkFills выше проверяет
    // отсутствие undefined, здесь — точные формы в осевых фразах
    const t80 = T('t-predpochitayu-np')
    const f80 = Object.assign({ pron: w('p-ya') } as Fill, npFill({}, 'o', 'n-kofe'))
    expect(t80.es(f80, 'aff')).toContain('prefiero')
    const t84 = T('t-marker-past-pair')
    const f84 = { m: w('adv-segodnya'), s: w('p-ya'), v1: w('v-otdykhat'), m2: w('adv-vchera'), v2: w('v-rabotat') } as unknown as Fill
    const es84 = t84.es(f84, 'aff')
    expect(es84).toContain('he descansado')
    expect(es84).toContain('trabajé')
  })
})
