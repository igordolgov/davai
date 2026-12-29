// ============================================================
// test/unit/data.spec.ts — целостность словаря DAVAI:
// покрытие уроками, уникальность id, глоссы с артиклями,
// род, согласование данных глаголов и прилагательных.
// ============================================================
import { describe, expect, it } from 'vitest'
import { ALL_WORDS, WORD_COUNT, getWord, wordsByLesson, POS_LABELS } from '../../shared/data/words'
import { LESSON_WORDS } from '../../shared/data/curriculum'
import { LESSONS } from '../../shared/data/lessons'
import { allTemplates } from '../../shared/phrases/templates'
import { ruNounForm, ruAdjForm, ruVerbPast, stripAccent } from '../../shared/phrases/ru-morph'
import { tileKey } from '../../shared/phrases/tile-colors'
import type { RuCase } from '../../shared/types'

describe('Словарь DAVAI', () => {
  it('число слов соответствует ожиданию (1088: 939 + волна B2 121–160 — после дедупликации авария/среда/заканчивать/подписать)', () => {
    // Волна 8 (зеркало урока 75 vamos): пока/когда, в детстве/
    // теперь + приехать/прийти/выйти/вернуться. Волна 9: 4 глагола
    // чередований (предпочитать/ходить/обедать/беречь), 4
    // условных (помочь/отдохнуть/поехать/посмотреть), так/давай,
    // центр, на этой неделе/на днях
    expect(WORD_COUNT).toBe(1088)
    expect(ALL_WORDS.length).toBe(1088)
  })

  it('160 уроков в curriculum и lessons согласованы (A1 1–14 + A2 15–84 + B1 85–120 + B2 121–160)', () => {
    expect(LESSON_WORDS.length).toBe(160)
    expect(LESSONS.length).toBe(160)
    const nums = LESSONS.map((l) => l.number).sort((a, b) => a - b)
    expect(nums).toEqual(Array.from({ length: 160 }, (_, i) => i + 1))
  })

  it('все слова покрыты ровно одним уроком', () => {
    const ids = new Set<string>()
    for (const list of LESSON_WORDS) {
      for (const id of list) expect(ids.has(id), `дубль ${id}`).toBe(false), ids.add(id)
    }
    const all = new Set(ALL_WORDS.map((w) => w.id))
    expect(all).toEqual(ids)
  })

  it('id уникальны', () => {
    const ids = new Set(ALL_WORDS.map((w) => w.id))
    expect(ids.size).toBe(ALL_WORDS.length)
  })

  it('глоссы существительных начинаются с артикля (род виден), кроме неисчисляемых-воды', () => {
    for (const w of ALL_WORDS.filter((x) => x.pos === 'noun')) {
      const primary = w.es.split('/')[0].trim()
      // страны — имена собственные без артикля; internet — неисчисляемое
      const noArticle = w.id === 'n-voda' || w.id === 'n-internet' || w.lesson === 41
      expect(
        /^(el|la|los|las)\s/.test(primary) || noArticle,
        `${w.id}: «${w.es}» без артикля`,
      ).toBe(true)
    }
  })

  it('у существительных задан род и класс', () => {
    for (const w of ALL_WORDS.filter((x) => x.pos === 'noun')) {
      expect(['m', 'f', 'n'], w.id).toContain(w.gender)
      expect(w.nounClass, w.id).toBeTruthy()
    }
  })

  it('слова lessons указывают на корректный номер урока', () => {
    for (const w of ALL_WORDS) {
      expect(w.lesson, w.id).toBeGreaterThanOrEqual(1)
      expect(w.lesson, w.id).toBeLessThanOrEqual(160)
      expect(wordsByLesson(w.lesson).some((x) => x.id === w.id), w.id).toBe(true)
    }
  })

  it('POS_LABELS покрывают все части речи словаря (испанский)', () => {
    const posList = new Set(ALL_WORDS.map((w) => w.pos))
    for (const pos of posList) {
      expect(POS_LABELS[pos], pos).toBeTruthy()
      expect(POS_LABELS[pos].es).not.toContain('ru')
    }
  })

  it('formsAccent: у каждого глагола заданы формы с ударением, без меток они совпадают с forms', () => {
    const verbs = ALL_WORDS.filter((w) => w.verb)
    expect(verbs.length).toBeGreaterThan(0)
    for (const w of verbs) {
      const fa = w.verb!.formsAccent
      expect(fa, `${w.id}: нет formsAccent (ударения в Conjugación)`).toBeTruthy()
      for (const k of ['1s', '2s', '3s', '1p', '2p', '3p'] as const) {
        const bare = w.verb!.forms[k]!
        const accented = fa![k]!
        expect(tileKey(accented), `${w.id}/${k}: «${accented}» не соответствует «${bare}»`).toBe(tileKey(bare))
        // Метка ударения обязана быть (или это форма с «ё»/одним гласным)
        const vowels = [...bare].filter((c) => 'аеёиоуыэюя'.includes(c)).length
        if (vowels > 1 && !bare.includes('ё')) {
          expect(accented.includes('\u0301') || accented.includes('ё'), `${w.id}/${k}: «${accented}» без ударения`).toBe(true)
        }
      }
    }
  })

  it('esForms: у каждого глагола есть перевод форм на испанский (6 лиц, ustedes = ellos)', () => {
    const verbs = ALL_WORDS.filter((w) => w.verb)
    for (const w of verbs) {
      const ef = w.verb!.esForms
      expect(ef, `${w.id}: нет esForms (модальное окно Conjugación)`).toBeTruthy()
      for (const k of ['1s', '2s', '3s', '1p', '2p', '3p'] as const) {
        expect(ef![k], `${w.id}/${k}: пустая испанская форма`).toBeTruthy()
        expect(ef![k], `${w.id}/${k}: не должно быть ударений-меток в испанской форме`).not.toMatch('\u0301')
      }
      // Латиноамериканская норма: «вы» → ustedes, форма как у ellos
      expect(ef!['2p'], `${w.id}: ustedes ≠ ellos — норма es-419 нарушена`).toBe(ef!['3p'])
    }
  })
})

describe('Формы прилагательных: adjAccent / adjEs (модальное окно Formas)', () => {
  const adjectives = ALL_WORDS.filter((w) => w.pos === 'adjective')

  it('adjAccent: у каждого прилагательного формы с ударением, без меток совпадают с adj', () => {
    expect(adjectives.length).toBeGreaterThan(0)
    for (const w of adjectives) {
      const aa = w.adjAccent
      expect(aa, `${w.id}: нет adjAccent (ударения в Formas)`).toBeTruthy()
      for (const k of ['m', 'f', 'n', 'pl'] as const) {
        const bare = w.adj![k]!
        const accented = aa![k]!
        expect(stripAccent(accented), `${w.id}/${k}: «${accented}» не соответствует «${bare}»`).toBe(bare)
        // Метка ударения обязана быть (или форма на «ё»/с одним гласным)
        const vowels = [...bare].filter((c) => 'аеёиоуыэюя'.includes(c)).length
        if (vowels > 1 && !bare.includes('ё')) {
          expect(accented.includes('\u0301') || accented.includes('ё'), `${w.id}/${k}: «${accented}» без ударения`).toBe(true)
        }
      }
    }
  })

  it('ударение по образцам: -ой — на окончание во всех формах, -ый/-ий — на ту же гласную основы', () => {
    expect(getWord('a-bolshoy').adjAccent).toEqual({ m: 'большо́й', f: 'больша́я', n: 'большо́е', pl: 'больши́е' })
    expect(getWord('a-dorogoy').adjAccent!.pl).toBe('дороги́е')
    expect(getWord('a-plohoy').adjAccent!.f).toBe('плоха́я')
    expect(getWord('a-novyy').adjAccent).toEqual({ m: 'но́вый', f: 'но́вая', n: 'но́вое', pl: 'но́вые' })
    expect(getWord('a-khoroshiy').adjAccent!.pl).toBe('хоро́шие')
    expect(getWord('a-deshevy').adjAccent!.f).toBe('дешёвая')
  })

  it('adjEs: перевод форм на испанский (ср.р. = мужская, мн.ч. на -s)', () => {
    // Составной глосс («exacto / preciso») в таблице форм — ПЕРВЫМ
    // вариантом: « / » живёт в карточке слова, формы склоняет primary
    const primary = (s: string) => s.split('/')[0].trim()
    for (const w of adjectives) {
      const es = w.adjEs
      expect(es, `${w.id}: нет adjEs (модальное окно Formas)`).toBeTruthy()
      expect(es!.m, `${w.id}/m`).toBe(primary(w.es))
      expect(es!.f, `${w.id}/f`).toBe(primary(w.esF ?? w.es))
      expect(es!.n, `${w.id}/n`).toBe(primary(w.es))
      // Каждое испанское слово формы мн.ч. — на -s/-es (в т.ч. в скобках)
      const words = es!.pl.toLowerCase().match(/[a-záéíóúñü]+/g) ?? []
      expect(words.length > 0 && words.every((x) => x.endsWith('s')), `${w.id}: мн.ч. «${es!.pl}» не на -s/-es`).toBe(true)
      expect(es!.pl, `${w.id}: не должно быть ударений-меток в испанской форме`).not.toMatch('\u0301')
    }
    expect(getWord('a-krasivyy').adjEs).toEqual({ m: 'bonito', f: 'bonita', n: 'bonito', pl: 'bonitos' })
    expect(getWord('a-vkusnyy').adjEs!.pl).toBe('ricos (sabrosos)')
    expect(getWord('a-deshevy').adjEs!.f).toBe('barata')
    // составной глосс B2: формы по первому варианту, род жен. корректен
    expect(getWord('adj-tochnyy').adjEs).toEqual({ m: 'exacto', f: 'exacta', n: 'exacto', pl: 'exactos' })
  })
})

describe('Морфология: склонение существительных', () => {
  const g = (id: string) => getWord(id)
  const f = (id: string, cas: RuCase, num: 'sg' | 'pl' = 'sg') => ruNounForm(g(id), cas, num)

  it('м.р. твёрдый: стол-подобное склонение (дом)', () => {
    expect(f('n-dom', 'nom')).toBe('дом')
    expect(f('n-dom', 'gen')).toBe('дома')
    expect(f('n-dom', 'dat')).toBe('дому')
    expect(f('n-dom', 'acc')).toBe('дом')
    expect(f('n-dom', 'instr')).toBe('домом')
    expect(f('n-dom', 'prep')).toBe('доме')
    expect(f('n-dom', 'gen', 'pl')).toBe('домов')
    expect(f('n-dom', 'dat', 'pl')).toBe('домам')
  })

  it('ж.р. -а: школа (после к/г/х в gen/pl — и)', () => {
    expect(f('n-shkola', 'gen')).toBe('школы')
    expect(f('n-shkola', 'acc')).toBe('школу')
    expect(f('n-shkola', 'instr')).toBe('школой')
    expect(f('n-shkola', 'nom', 'pl')).toBe('школы')
    expect(f('n-shkola', 'gen', 'pl')).toBe('школ')
  })

  it('м.р. на -ец: кубинец → кубинца/кубинцем/кубинцы (беглая)', () => {
    expect(f('n-kubinets', 'gen')).toBe('кубинца')
    expect(f('n-kubinets', 'dat')).toBe('кубинцу')
    expect(f('n-kubinets', 'acc')).toBe('кубинца')
    expect(f('n-kubinets', 'instr')).toBe('кубинцем')
    expect(f('n-kubinets', 'nom', 'pl')).toBe('кубинцы')
    expect(f('n-kubinets', 'gen', 'pl')).toBe('кубинцев')
  })

  it('м.р. на шипящую: врач → врача/врачом/врачи', () => {
    expect(f('n-vrach', 'gen')).toBe('врача')
    expect(f('n-vrach', 'instr')).toBe('врачом')
    expect(f('n-vrach', 'nom', 'pl')).toBe('врачи')
    expect(f('n-vrach', 'gen', 'pl')).toBe('врачей')
  })

  it('м.р. на -ь: учитель → учителя/учителей', () => {
    expect(f('n-uchitel', 'gen')).toBe('учителя')
    expect(f('n-uchitel', 'instr')).toBe('учителем')
    expect(f('n-uchitel', 'gen', 'pl')).toBe('учителей')
  })

  it('м.р. на -а: папа — склоняется по ж.р., одуш. вин. = -у', () => {
    expect(f('n-papa', 'gen')).toBe('папы')
    expect(f('n-papa', 'acc')).toBe('папу')
    expect(f('n-papa', 'instr')).toBe('папой')
  })

  it('ср.р.: молоко/яйцо/яблоко', () => {
    expect(f('n-moloko', 'gen')).toBe('молока')
    expect(f('n-yaytso', 'gen')).toBe('яйца')
    expect(f('n-yaytso', 'acc', 'pl')).toBe('яйца')
    expect(f('n-yaytso', 'gen', 'pl')).toBe('яиц')
    expect(f('n-yabloko', 'nom', 'pl')).toBe('яблоки')
    expect(f('n-yabloko', 'gen', 'pl')).toBe('яблок')
  })

  it('нерегулярные: отец→отца, друг→друзья, человек→люди, ребёнок→дети', () => {
    expect(f('n-otets', 'gen')).toBe('отца')
    expect(f('n-drug', 'nom', 'pl')).toBe('друзья')
    expect(f('n-drug', 'gen', 'pl')).toBe('друзей')
    expect(f('n-chelovek', 'nom', 'pl')).toBe('люди')
    expect(f('n-chelovek', 'gen', 'pl')).toBe('людей')
    expect(f('n-rebenok', 'nom', 'pl')).toBe('дети')
    expect(f('n-rebenok', 'gen', 'pl')).toBe('детей')
  })

  it('нерегулярные мать/дочь: матери/дочери', () => {
    expect(f('n-mat', 'gen')).toBe('матери')
    expect(f('n-mat', 'instr')).toBe('матерью')
    expect(f('n-doch', 'gen')).toBe('дочери')
    expect(f('n-doch', 'gen', 'pl')).toBe('дочерей')
  })

  it('м.р. на -а/-я муж. род: мужчина → мужчину (одуш.)', () => {
    expect(f('n-muzhchina', 'acc')).toBe('мужчину')
    expect(f('n-muzhchina', 'gen')).toBe('мужчины')
    expect(f('n-muzhchina', 'nom', 'pl')).toBe('мужчины')
    expect(f('n-muzhchina', 'gen', 'pl')).toBe('мужчин')
  })

  it('несклоняемые: кофе/меню/кино — во всех падежах одна форма', () => {
    for (const id of ['n-kofe', 'n-menu', 'n-kino']) {
      for (const cas of ['nom', 'gen', 'dat', 'acc', 'instr', 'prep'] as RuCase[]) {
        expect(f(id, cas), `${id}/${cas}`).toBe(g(id).ru)
      }
    }
  })

  it('pluralOnly (деньги) и singularOnly (вода) не выходят за свои числа', () => {
    expect(f('n-dengi', 'gen')).toBe('денег')
    expect(f('n-voda', 'gen')).toBe('воды')
  })

  it('жена/муж: нерегулярное мн.ч.', () => {
    expect(f('n-zhena', 'nom', 'pl')).toBe('жёны')
    expect(f('n-zhena', 'gen', 'pl')).toBe('жён')
    expect(f('n-muzh', 'nom', 'pl')).toBe('мужья')
    expect(f('n-muzh', 'gen', 'pl')).toBe('мужей')
  })

  it('национальности на -ий/-ая: русские/русских', () => {
    expect(f('n-russkiy', 'gen')).toBe('русского')
    expect(f('n-russkiy', 'acc')).toBe('русского')
    expect(f('n-russkiy', 'nom', 'pl')).toBe('русские')
    expect(f('n-russkiy', 'gen', 'pl')).toBe('русских')
    expect(f('n-russkaya', 'acc')).toBe('русскую')
  })
})

describe('Морфология: прилагательные', () => {
  const big = getWord('a-bolshoy').adj!
  const good = getWord('a-khoroshiy').adj!
  const nov = getWord('a-novyy').adj!

  it('большой: большая/большое/большие (после шипящ. pl «и»)', () => {
    expect(big.f).toBe('большая')
    expect(big.n).toBe('большое')
    expect(big.pl).toBe('большие')
    expect(ruAdjForm(big, 'gen', 'm', 'sg', false)).toBe('большого')
    expect(ruAdjForm(big, 'acc', 'f', 'sg', false)).toBe('большую')
    expect(ruAdjForm(big, 'gen', 'm', 'pl', false)).toBe('больших')
    expect(ruAdjForm(big, 'instr', 'm', 'pl', false)).toBe('большими')
  })

  it('хороший: хорошая/хорошее/хорошие (без «яя»)', () => {
    expect(good.f).toBe('хорошая')
    expect(good.n).toBe('хорошее')
    expect(good.pl).toBe('хорошие')
    expect(ruAdjForm(good, 'gen', 'f', 'sg', false)).toBe('хорошей')
    expect(ruAdjForm(good, 'gen', 'm', 'sg', false)).toBe('хорошего')
    expect(ruAdjForm(good, 'dat', 'm', 'sg', false)).toBe('хорошему')
    expect(ruAdjForm(good, 'prep', 'm', 'sg', false)).toBe('хорошем')
  })

  it('новый: новая/новое/новые, одуш. вин. = род.', () => {
    expect(nov.f).toBe('новая')
    expect(nov.pl).toBe('новые')
    expect(ruAdjForm(nov, 'acc', 'm', 'sg', false)).toBe('новый')
    expect(ruAdjForm(nov, 'acc', 'm', 'sg', true)).toBe('нового')
    expect(ruAdjForm(nov, 'acc', 'm', 'pl', true)).toBe('новых')
  })
})

describe('Морфология: глаголы и числительные', () => {
  it('прошедшее время: работал/работала/работали', () => {
    const v = getWord('v-rabotat')
    expect(ruVerbPast(v, 'm', 'sg')).toBe('работал')
    expect(ruVerbPast(v, 'f', 'sg')).toBe('работала')
    expect(ruVerbPast(v, 'm', 'pl')).toBe('работали')
  })

  it('исключения прошлого: шёл/шла, мог/могла', () => {
    expect(ruVerbPast(getWord('v-idti'), 'm', 'sg')).toBe('шёл')
    expect(ruVerbPast(getWord('v-idti'), 'f', 'sg')).toBe('шла')
    expect(ruVerbPast(getWord('v-moch'), 'm', 'sg')).toBe('мог')
    expect(ruVerbPast(getWord('v-moch'), 'f', 'sg')).toBe('могла')
  })

  it('числительное + существительное: 1 им., 2–4 род. ед., 5+ род. мн.', () => {
    const { ruNumberNoun } = ruMorph
    const num = getWord('num-dva')
    const bro = getWord('n-brat')
    expect(ruNumberNoun(num, bro, 2)).toBe('два брата')
    expect(ruNumberNoun(getWord('num-pyat'), bro, 5)).toBe('пять братьев')
    expect(ruNumberNoun(getWord('num-odin'), getWord('n-shkola'), 1)).toBe('одна школа')
  })
})

describe('Ударение', () => {
  it('ruAccent отличается от ru там, где задан, и совпадает без ударения', () => {
    for (const w of ALL_WORDS) {
      if (w.ruAccent) {
        expect(stripAccent(w.ruAccent), w.id).toBe(w.ru)
      }
    }
  })

  it('ключевые слова имеют ударение', () => {
    expect(getWord('n-kofe').ruAccent).toBe('ко́фе')
    expect(getWord('ph-spasibo').ruAccent).toBe('спаси́бо')
  })
})

// Импорт хелперов числительных
import * as ruMorph from '../../shared/phrases/ru-morph'
void allTemplates
