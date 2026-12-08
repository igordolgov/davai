// ============================================================
// test/unit/phrase-natural.spec.ts — регрессии аудита
// естественности фраз (фидбек «звучит неестественно»),
// зеркало spec'а phrase-natural в vamos.
//
// 1. ver в indefinido — vi/vio (не «vió/ví»), в imperfecto — veía
//    (не «vía» — это «дорога»).
// 2. Морепродукты класса food — одушевлённые: «моего краба»,
//    не «мой краб».
// 3. Коллокации: смотреть — то, что смотрят; целовать/обнимать —
//    семья и пара; учить — студенты/дети/слова; готовить — без
//    соли/сахара/мёда/масла.
// 4. Сравнения однородные (compNounOk): «экзамен длиннее
//    телевизора», «папайя новее капусты» — нет.
// 5. «вкусная соль» — нет (запись в исключениях РАЗРЕШАЛА её).
// 6. Лук/правда — без мн.ч. («мои луки», «говорит правды» — нет).
// 7. «нравится моя погода», «наша Америка» — нет.
// ============================================================

import { describe, expect, it } from 'vitest'
import { TEMPLATES } from '../../shared/phrases/templates'
import { ruNp, esPastForm, esImpForm } from '../../shared/phrases/templates'
import { enumerateTemplate, unitNumbers } from '../../shared/phrases/engine'
import { adjSemCompatible, compNounOk, verbObjCompatible } from '../../shared/phrases/collocations'
import { ALL_WORDS, getWord } from '../../shared/data/words'
import type { Fill } from '../../shared/types'

const w = (id: string) => getWord(id)
const ALL = new Set(ALL_WORDS.map((x) => x.id))

describe('аудит естественности: ver', () => {
  it('indefinido: vi/vio, не «ví/vió»', () => {
    expect(esPastForm('ver', '1s')).toBe('vi')
    expect(esPastForm('ver', '3s')).toBe('vio')
    expect(esPastForm('ver', '3p')).toBe('vieron')
  })

  it('imperfecto: veía, не «vía»', () => {
    expect(esImpForm('ver', '3s')).toBe('veía')
    expect(esImpForm('ver', '1p')).toBe('veíamos')
    expect(esImpForm('ver', '3p')).toBe('veían')
  })
})

describe('аудит естественности: одушевлённые', () => {
  it('морепродукты — «моего краба», не «мой краб»', () => {
    const fill: Fill = { 'np#noun': w('n-krab'), 'np#det': w('det-moy'), 'np#number': 'sg' }
    expect(ruNp(fill, 'np', 'acc')).toContain('моего краба')
    const fill2: Fill = { 'np#noun': w('n-osminog'), 'np#det': w('det-moy'), 'np#number': 'sg' }
    expect(ruNp(fill2, 'np', 'acc')).toContain('моего осьминога')
  })
})

describe('аудит естественности: коллокации', () => {
  it('смотреть — то, что смотрят', () => {
    expect(verbObjCompatible(w('v-smotret'), w('n-sport'))).toBe(false)
    expect(verbObjCompatible(w('v-smotret'), w('n-film'))).toBe(true)
    expect(verbObjCompatible(w('v-smotret'), w('n-televisor'))).toBe(true)
  })

  it('целовать/обнимать — семья, пара и близкие', () => {
    expect(verbObjCompatible(w('v-besar'), w('n-mama'))).toBe(true)
    expect(verbObjCompatible(w('v-besar'), w('n-uchitel'))).toBe(false)
    expect(verbObjCompatible(w('v-abrazar'), w('n-jefe'))).toBe(false)
    expect(verbObjCompatible(w('v-abrazar'), w('n-drug'))).toBe(true)
  })

  it('приносить — только переносимое: «девочка приносит матч» нет (жалоба пользователя)', () => {
    expect(verbObjCompatible(w('v-prinosit'), w('n-partido'))).toBe(false)
    expect(verbObjCompatible(w('v-prinosit'), w('n-futbol'))).toBe(false)
    expect(verbObjCompatible(w('v-prinosit'), w('n-dom'))).toBe(false)
    // еда, напитки, лекарства, вещи, деньги, счёт — да
    expect(verbObjCompatible(w('v-prinosit'), w('n-voda'))).toBe(true)
    expect(verbObjCompatible(w('v-prinosit'), w('n-khleb'))).toBe(true)
    expect(verbObjCompatible(w('v-prinosit'), w('n-lekarstvo'))).toBe(true)
    expect(verbObjCompatible(w('v-prinosit'), w('n-kniga'))).toBe(true)
    expect(verbObjCompatible(w('v-prinosit'), w('n-dengi'))).toBe(true)
    expect(verbObjCompatible(w('v-prinosit'), w('n-schet'))).toBe(true)
    expect(verbObjCompatible(w('v-prinosit'), w('n-podarok'))).toBe(true)
  })

  it('учить — студенты, дети и слова; готовить — без соли/сахара/мёда/масла', () => {
    expect(verbObjCompatible(w('v-ensenar-rus'), w('n-pareja'))).toBe(false)
    expect(verbObjCompatible(w('v-ensenar-rus'), w('n-muzh'))).toBe(false)
    expect(verbObjCompatible(w('v-ensenar-rus'), w('n-student'))).toBe(true)
    expect(verbObjCompatible(w('v-gotovit'), w('n-sol'))).toBe(false)
    expect(verbObjCompatible(w('v-gotovit'), w('n-sakhar'))).toBe(false)
    expect(verbObjCompatible(w('v-gotovit'), w('n-myod'))).toBe(false)
    expect(verbObjCompatible(w('v-gotovit'), w('n-maslo'))).toBe(false)
    expect(verbObjCompatible(w('v-gotovit'), w('n-ris'))).toBe(true)
  })
})

describe('аудит естественности: сравнения и прилагательные', () => {
  it('сравнения однородные (compNounOk)', () => {
    expect(compNounOk(w('a-novyy'), w('n-kuritsa'))).toBe(false)
    expect(compNounOk(w('a-novyy'), w('n-televisor'))).toBe(true)
    expect(compNounOk(w('a-dlinnyy'), w('n-examen'))).toBe(false)
    expect(compNounOk(w('a-dlinnyy'), w('n-film'))).toBe(true)
  })

  it('«вкусная соль» — нет', () => {
    expect(adjSemCompatible(w('a-vkusnyy'), w('n-sol'))).toBe(false)
    expect(adjSemCompatible(w('a-vkusnyy'), w('n-kuritsa'))).toBe(true)
  })
})

describe('аудит естественности: неисчисляемые и like', () => {
  it('лук/правда — без мн.ч.', () => {
    expect(unitNumbers(w('n-cebolla'), 'any')).toEqual(['sg'])
    expect(unitNumbers(w('n-verdad'), 'any')).toEqual(['sg'])
  })

  it('«нравится моя погода» / «наша Америка» — нет', () => {
    const t = TEMPLATES.find((x) => x.id === 't-like-np')!
    const seen: string[] = []
    enumerateTemplate(t, ALL, 0, 3000).phrases.forEach((p) => seen.push(`${p.es} || ${p.ru}`))
    const bad = seen.filter((p) => /моя погода|наша Америка|наша Россия|мои США|наша Испания/.test(p))
    expect(bad, `нарушения: ${bad.slice(0, 3).join(' | ')}`).toEqual([])
  })
})
