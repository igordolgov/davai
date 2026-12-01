// ============================================================
// test/unit/a2.spec.ts — уровень A2 DAVAI: прошедшее время
// (indefinido в испанском переводе), сравнения, «болит/болят»,
// транспорт, большие числа, гейтинг уровня.
// ============================================================
import { describe, it, expect } from 'vitest'
import { esPastForm, PAST_MARKERS, PAST_BARE_VERBS, PAST_OBJ_VERBS, BODY_PARTS, TRANSPORT_NOUNS } from '../../shared/phrases/templates'
import { countTemplate } from '../../shared/phrases/engine'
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
    expect(r.ru).toBe('Вчера я работал.')
    expect(r.es).toBe('Trabajé ayer.')
  })
  it('ж.р.: «Вчера она работала.» → «Trabajó ayer.»', () => {
    const r = R(T('t-past-bare'), fill('adv-vchera', 'p-ona', 'v-rabotat'))
    expect(r.ru).toBe('Вчера она работала.')
    expect(r.es).toBe('Trabajó ayer.')
  })
  it('мн.ч.: «Вчера они работали.» → «Trabajaron ayer.»', () => {
    const r = R(T('t-past-bare'), fill('adv-vchera', 'p-oni', 'v-rabotat'))
    expect(r.ru).toBe('Вчера они работали.')
    expect(r.es).toBe('Trabajaron ayer.')
  })
  it('многословный маркер: «На прошлой неделе я отдыхал.» → «Descansé la semana pasada.»', () => {
    const r = R(T('t-past-bare'), fill('adv-na-proshloy-nedele', 'p-ya', 'v-otdykhat'))
    expect(r.ru).toBe('На прошлой неделе я отдыхал.')
    expect(r.es).toBe('Descansé la semana pasada.')
  })
  it('нег: «Вчера я не работал.» → «No trabajé ayer.»', () => {
    const r = R(T('t-past-bare'), fill('adv-vchera', 'p-ya', 'v-rabotat'), 'neg')
    expect(r.ru).toBe('Вчера я не работал.')
    expect(r.es).toBe('No trabajé ayer.')
  })
  it('yesno: «Вчера ты работал?» → «¿Trabajaste ayer?»', () => {
    const r = R(T('t-past-bare'), fill('adv-vchera', 'p-ty', 'v-rabotat'), 'yesno')
    expect(r.ru).toBe('Вчера ты работал?')
    expect(r.es).toBe('¿Trabajaste ayer?')
  })
  it('идти → шёл: «Вчера он шёл.» → «Fue ayer.»', () => {
    const r = R(T('t-past-bare'), fill('adv-vchera', 'p-on', 'v-idti'))
    expect(r.ru).toBe('Вчера он шёл.')
    expect(r.es).toBe('Fue ayer.')
  })
})

describe('A2 DAVAI: t-past-obj («Вчера я прочитал книгу»)', () => {
  it('aff: «Вчера я читал книгу.» → «Leí un libro ayer.»', () => {
    const fill = { m: w('adv-vchera'), pron: w('p-ya'), v: w('v-chitat') } as Fill
    npFill(fill, 'np', 'n-kniga')
    const r = R(T('t-past-obj'), fill)
    expect(r.ru).toBe('Вчера я читал книгу.')
    expect(r.es).toBe('Leí un libro ayer.')
  })
  it('ж.р. + neg: «Вчера она не читала книгу.» → «No leyó un libro ayer.»', () => {
    const fill = { m: w('adv-vchera'), pron: w('p-ona'), v: w('v-chitat') } as Fill
    npFill(fill, 'np', 'n-kniga')
    const r = R(T('t-past-obj'), fill, 'neg')
    expect(r.ru).toBe('Вчера она не читала книгу.')
    expect(r.es).toBe('No leyó el libro ayer.')  // в отрицании определённый артикль
  })
})

describe('A2 DAVAI: t-past-have («У меня была книга»)', () => {
  it('aff: «Вчера у меня была книга.» → «Ayer tuve un libro.»', () => {
    const fill = { m: w('adv-vchera'), pron: w('p-ya') } as Fill
    npFill(fill, 'np', 'n-kniga')
    const r = R(T('t-past-have'), fill)
    expect(r.ru).toBe('Вчера у меня была книга.')
    expect(r.es).toBe('Ayer tuve un libro.')
  })
  it('нег: «Вчера у меня не было времени.» → «Ayer no tuve tiempo.»', () => {
    const fill = { m: w('adv-vchera'), pron: w('p-ya') } as Fill
    npFill(fill, 'np', 'n-vremya')
    const r = R(T('t-past-have'), fill, 'neg')
    expect(r.ru).toBe('Вчера у меня не было времени.')
    expect(r.es).toBe('Ayer no tuve tiempo.')
  })
})

describe('A2 DAVAI: погода и вопросы о прошлом', () => {
  it('«Вчера шёл дождь.» → «Llovió ayer.»', () => {
    const r = R(T('t-past-weather'), { m: w('adv-vchera'), n: w('n-dozhd') } as Fill)
    expect(r.ru).toBe('Вчера шёл дождь.')
    expect(r.es).toBe('Llovió ayer.')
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
    expect(r.ru).toBe('Кофе дороже воды.')
    expect(r.es).toBe('El café es más caro que el agua.')
  })
  it('«Книга новее телефона.» → «El libro es más nuevo que el teléfono.»', () => {
    const fill = {} as Fill
    npFill(fill, 'np1', 'n-kniga')
    fill['adj'] = w('a-novyy')
    npFill(fill, 'np2', 'n-telefon')
    const r = R(T('t-compar-adj'), fill)
    expect(r.ru).toBe('Книга новее телефона.')
    expect(r.es).toBe('El libro es más nuevo que el teléfono.')
  })
  it('«Книга лучше телефона.» → «El libro es mejor que el teléfono.» (без «más»)', () => {
    const fill = {} as Fill
    npFill(fill, 'np1', 'n-kniga')
    fill['x'] = w('adv-luchshe')
    npFill(fill, 'np2', 'n-telefon')
    const r = R(T('t-compar-mejor'), fill)
    expect(r.ru).toBe('Книга лучше телефона.')
    expect(r.es).toBe('El libro es mejor que el teléfono.')
  })
  it('«хуже» → «peor»', () => {
    const fill = {} as Fill
    npFill(fill, 'np1', 'n-kniga')
    fill['x'] = w('adv-huzhe')
    npFill(fill, 'np2', 'n-telefon')
    expect(R(T('t-compar-mejor'), fill).es).toBe('El libro es peor que el teléfono.')
  })
})

describe('A2 DAVAI: тело и здоровье (урок 19)', () => {
  it('«У меня болит голова.» → «Me duele la cabeza.»', () => {
    const fill = { pron: w('p-ya') } as Fill
    npFill(fill, 'np', 'n-golova')
    const r = R(T('t-duele'), fill)
    expect(r.ru).toBe('У меня болит голова.')
    expect(r.es).toBe('Me duele la cabeza.')
  })
  it('мн.ч.: «У меня болят глаза.» → «Me duelen los ojos.»', () => {
    const fill = { pron: w('p-ya') } as Fill
    npFill(fill, 'np', 'n-glaz', undefined, 'pl')
    const r = R(T('t-duele'), fill)
    expect(r.ru).toBe('У меня болят глаза.')
    expect(r.es).toBe('Me duelen los ojos.')
  })
  it('le: «У него болят зубы.» → «Le duelen los dientes.»', () => {
    const fill = { pron: w('p-on') } as Fill
    npFill(fill, 'np', 'n-zub', undefined, 'pl')
    const r = R(T('t-duele'), fill)
    expect(r.ru).toBe('У него болят зубы.')
    expect(r.es).toBe('Le duelen los dientes.')
  })
  it('нег: «У меня не болит голова.» → «No me duele la cabeza.»', () => {
    const fill = { pron: w('p-ya') } as Fill
    npFill(fill, 'np', 'n-golova')
    expect(R(T('t-duele'), fill, 'neg').es).toBe('No me duele la cabeza.')
  })
})

describe('A2 DAVAI: транспорт (урок 20)', () => {
  it('«Я еду на автобусе.» → «Voy en autobús.»', () => {
    const fill = { pron: w('p-ya') } as Fill
    npFill(fill, 'np', 'n-avtobus')
    const r = R(T('t-transport'), fill)
    expect(r.ru).toBe('Я еду на автобусе.')
    expect(r.es).toBe('Voy en autobús.')
  })
  it('«Она едет на поезде.» → «Ella va en tren.»', () => {
    const fill = { pron: w('p-ona') } as Fill
    npFill(fill, 'np', 'n-poezd')
    const r = R(T('t-transport'), fill)
    expect(r.ru).toBe('Она едет на поезде.')
    expect(r.es).toBe('Ella va en tren.')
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
    expect(r.ru).toBe('Билет стоил пятьсот песо.')
    expect(r.es).toBe('El boleto costó quinientos pesos.')
  })
  it('«Тысяча рублей» в цене', () => {
    const fill = {} as Fill
    npFill(fill, 'np', 'n-bilet')
    fill['num'] = w('num-tysyacha')
    fill['money'] = w('n-rubli')
    expect(R(T('t-cost-past-num'), fill).ru).toBe('Билет стоил тысяча рублей.')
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
  it('транспорт не попадает в «я хочу…» и «я читаю…»', () => {
    const want = T('t-want-np')
    const wantUnit = want.units[1] as { nouns: Word[] }
    expect(wantUnit.nouns.some((n) => n.id === 'n-avtobus')).toBe(false)
    const obj = T('t-verb-obj')
    const objUnit = obj.units[2] as { nouns: Word[] }
    expect(objUnit.nouns.some((n) => n.id === 'n-avtobus')).toBe(false)
  })
  it('пулы A2 заполнены', () => {
    expect(BODY_PARTS.length).toBe(9)
    expect(TRANSPORT_NOUNS.length).toBe(5)
    expect(PAST_MARKERS.length).toBe(5)
    expect(PAST_BARE_VERBS.length).toBe(16)
    expect(PAST_OBJ_VERBS.length).toBe(15)
  })
})

describe('A2 DAVAI: уровень и гейтинг', () => {
  it('уроки 1–14 — A1, 15–22 — A2', () => {
    expect(lessonLevel(1)).toBe('a1')
    expect(lessonLevel(14)).toBe('a1')
    expect(lessonLevel(15)).toBe('a2')
    expect(lessonLevel(22)).toBe('a2')
    expect(A1_LAST_LESSON).toBe(14)
    expect(lessonsOfLevel('a1').length).toBe(14)
    expect(lessonsOfLevel('a2').length).toBe(8)
    expect(levelMaxLesson('a1')).toBe(14)
    expect(levelMaxLesson('a2')).toBe(22)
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
    expect(progressByLessons(p, 'a2').length).toBe(8)
    void ALL_WORDS
  })
})
