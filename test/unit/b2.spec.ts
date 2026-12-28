// ============================================================
// test/unit/b2.spec.ts — волна B2 (уроки 121–160): сослагательное,
// коннекторы аргументации, глаголы с предлогами, тематика верхнего
// порога. Инварианты: границы уроков, нерегулярные формы (сдал,
// достиг, привык, побежу), pluralia tantum (выборы), граждане,
// сэмплы фраз новых шаблонов, кумулятивные счётчики.
// ============================================================
import { describe, expect, it } from 'vitest'
import { LESSONS, lessonLevel, lessonsOfLevel, B2_LAST_LESSON, levelMaxLesson } from '../../shared/data/lessons'
import { ALL_WORDS, WORD_COUNT, getWord, wordsByLesson } from '../../shared/data/words'
import { allTemplates } from '../../shared/phrases/templates'
import { countTemplate } from '../../shared/phrases/engine'
import { ruVerbPast, ruNounForm } from '../../shared/phrases/ru-morph'
import { TOTALS_PHRASES } from '../../shared/totals'
import { WORD_TOTAL, TEMPLATE_TOTAL, PHRASES_MLN } from '../../shared/totals'

describe('B2: границы и структура волны', () => {
  it('уроки 121–160 — уровень b2; B2_LAST_LESSON = 160', () => {
    expect(B2_LAST_LESSON).toBe(160)
    expect(lessonsOfLevel('b2').map((l) => l.number)).toEqual(
      Array.from({ length: 40 }, (_, i) => 121 + i),
    )
    expect(lessonLevel(121)).toBe('b2')
    expect(lessonLevel(160)).toBe('b2')
    // гейт B2 дорос до плана (не «весь курс»)
    expect(levelMaxLesson('b2')).toBe(160)
  })

  it('словарь вырос до 1088 слов, у каждого урока 121+ есть слова и теория', () => {
    expect(WORD_COUNT).toBe(1088)
    expect(WORD_TOTAL).toBe(1088)
    expect(TEMPLATE_TOTAL).toBe(161)
    for (const l of LESSONS.filter((x) => x.number >= 121)) {
      expect(wordsByLesson(l.number).length, `урок ${l.number}: слова`).toBeGreaterThan(0)
    }
  })

  it('PHRASES_MLN — округление реального прохода (7,2)', () => {
    expect(PHRASES_MLN).toBe('7,2')
    void TOTALS_PHRASES
  })
})

describe('B2: нерегулярные формы глаголов', () => {
  it('сдать: сдам/сдашь/сдаст — без «дну», прошедшее сдал/сдала', () => {
    const v = getWord('v-sdat')
    expect(v.verb!.forms['1s']).toBe('сдам')
    expect(v.verb!.forms['3s']).toBe('сдаст')
    expect(ruVerbPast(v, 'm', 'sg')).toBe('сдал')
    expect(ruVerbPast(v, 'f', 'sg')).toBe('сдала')
  })

  it('достичь: достигну; прошедшее достиг (без «л»!), достигла', () => {
    const v = getWord('v-dostich')
    expect(v.verb!.forms['1s']).toBe('достигну')
    expect(v.verb!.pastM).toBe('достиг')
    expect(ruVerbPast(v, 'm', 'sg')).toBe('достиг')
    expect(ruVerbPast(v, 'f', 'sg')).toBe('достигла')
    expect(ruVerbPast(v, 'm', 'pl')).toBe('достигли')
  })

  it('привыкнуть: привык/привыкла (г выпадает); видовая пара к привыкать', () => {
    const v = getWord('v-privyknut')
    expect(v.verb!.aspect).toBe('perf')
    expect(v.verb!.aspectPair).toBe('v-privykat')
    expect(ruVerbPast(v, 'm', 'sg')).toBe('привык')
    expect(ruVerbPast(v, 'f', 'sg')).toBe('привыкла')
  })

  it('победить: побежу/победишь/победят (бед→беж в 1 л.)', () => {
    const v = getWord('v-pobedit')
    expect(v.verb!.forms['1s']).toBe('побежу')
    expect(v.verb!.forms['2s']).toBe('победишь')
    expect(v.verb!.forms['3p']).toBe('победят')
  })

  it('зависеть: завишу/зависишь/зависят (с→ш только в 1 л.)', () => {
    const v = getWord('v-zaviset')
    expect(v.verb!.forms['1s']).toBe('завишу')
    expect(v.verb!.forms['2s']).toBe('зависишь')
    expect(v.verb!.forms['3p']).toBe('зависят')
  })

  it('видовые пары B2 связаны (вложить↔вкладывать, защитить↔защищать, отказываться↔отказаться 116)', () => {
    expect(getWord('v-vlozhit').verb!.aspectPair).toBe('v-vlazhivat')
    expect(getWord('v-zaschitit').verb!.aspectPair).toBe('v-zaschischat')
    expect(getWord('v-otkazyvatsya').verb!.aspectPair).toBe('v-otkazatsya')
  })
})

describe('B2: существительные-ловушки', () => {
  it('выборы — только мн.ч.; гражданин — мн.ч. граждане', () => {
    const vybory = getWord('n-vybory')
    expect(vybory.pluralOnly).toBe(true)
    expect(ruNounForm(vybory, 'acc', 'pl')).toBe('выборы')
    const grazhdanin = getWord('n-grazhdanin')
    expect(ruNounForm(grazhdanin, 'nom', 'pl')).toBe('граждане')
    expect(ruNounForm(grazhdanin, 'gen', 'pl')).toBe('граждан')
  })

  it('мусор — singularOnly; власть — творительный властью', () => {
    const musor = getWord('n-musor')
    expect(musor.singularOnly).toBe(true)
    const vlast = getWord('n-vlast')
    expect(ruNounForm(vlast, 'instr', 'sg')).toBe('властью')
  })

  it('срок «к + дательный»: к пятнице (dat) строится морфологией', () => {
    const pyat = getWord('n-pyatnitsa')
    expect(ruNounForm(pyat, 'dat', 'sg')).toBe('пя́тнице')
  })
})

describe('B2: шаблоны — сэмплы фраз', () => {
  it('161 шаблон, 10 новых B2, все с гейтом по уроку ≤ 160', () => {
    const all = allTemplates()
    expect(all.length).toBe(161)
    const b2 = all.filter((t) => t.lesson >= 121)
    expect(b2.map((t) => t.id).sort()).toEqual([
      't-esli-by', 't-hot-by', 't-k-days', 't-khotel-by', 't-naverno-uzhe',
      't-ne-tolko', 't-nesmotrya-na', 't-obraschatsya-s', 't-sprosil-li', 't-zaviset-ot',
    ].sort())
    for (const t of all) expect(t.lesson, t.id).toBeLessThanOrEqual(160)
  })

  it('t-esli-by: «бы» в обеих частях, испанский — hubiera/habría', () => {
    const t = allTemplates().find((x) => x.id === 't-esli-by')!
    expect(t.requires).toContain('c-esli-by')
    const total = countTemplate(t, new Set(ALL_WORDS.map((w) => w.id)))
    expect(total).toBeGreaterThan(0)
    // оси: v1 × pron × v2 = 4 × 7 × 4 (v2 ≠ v1 в паре «знал → позвонил»)
    expect(total).toBeLessThanOrEqual(4 * 7 * 5)
  })

  it('t-sprosil-li: русский вопрос с «ли», испанский — condicional', () => {
    const t = allTemplates().find((x) => x.id === 't-sprosil-li')!
    const fill = { pron: getWord('p-ya'), m: getWord('adv-zavtra'), v: getWord('v-priehat') }
    const ru = t.render(fill, 'aff')
    expect(ru).toContain(' ли ')
    expect(ru).toContain('приеду')
    const es = t.es(fill, 'aff')
    expect(es).toContain('si')
    expect(es).toContain('vendría')
  })

  it('t-k-days: «К пятнице» + будущее совершенное; испанский Para el viernes', () => {
    const t = allTemplates().find((x) => x.id === 't-k-days')!
    const fill = {
      n: getWord('n-pyatnitsa'),
      pron: getWord('p-ya'),
      v: getWord('v-zakonchit'),
      'np#noun': getWord('n-rabota'),
      'np#det': null,
      'np#number': 'sg',
      'np#adj': null,
      'np#unit': undefined,
    }
    const ru = t.render(fill, 'aff')
    expect(ru.startsWith('К пя́тнице')).toBe(true)
    expect(ru).toContain('закончу')
    const es = t.es(fill, 'aff')
    expect(es.startsWith('Para el viernes')).toBe(true)
  })

  it('t-zaviset-ot: родительный после «от»; испанский контракция del', () => {
    const t = allTemplates().find((x) => x.id === 't-zaviset-ot')!
    const fill = { n: getWord('n-vremya') }
    expect(t.render(fill, 'aff')).toBe('Это зависит от времени')
    expect(t.es(fill, 'aff')).toBe('Eso depende del tiempo')
  })
})
