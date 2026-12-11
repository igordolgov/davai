// ============================================================
// test/unit/templates.spec.ts — качество русских фраз и их
// испанских переводов: согласования, падежи, артикли.
// ============================================================
import { describe, expect, it } from 'vitest'
import { allTemplates } from '../../shared/phrases/templates'
import { sampleFill, countTemplate, enumerateTemplate, walkFills } from '../../shared/phrases/engine'
import { adjSemCompatible, adjPersonCompatible, verbObjCompatible } from '../../shared/phrases/collocations'
import type { Template } from '../../shared/phrases/schema'
import type { Fill, PhraseKind } from '../../shared/phrases/schema'
import { ALL_WORDS, getWord } from '../../shared/data/words'
import type { Word } from '../../shared/types'

const T = (id: string): Template => {
  const t = allTemplates().find((x) => x.id === id)
  expect(t, 'шаблон ' + id).toBeTruthy()
  return t!
}

function fillOf(templateId: string, pairs: Record<string, string>): Fill {
  const fill: Fill = {}
  const t = T(templateId)
  for (const [role, id] of Object.entries(pairs)) {
    if (role.endsWith('Num')) fill[`${role.slice(0, -3)}#number`] = id as 'sg' | 'pl'
    else fill[role] = getWord(id)
  }
  // оси np: число по умолчанию sg + ссылка на юнит (для падежных функций)
  for (const u of t.units) {
    if (u.kind === 'np') {
      fill[`${u.role}#unit`] = u
      if (!fill[`${u.role}#number`]) fill[`${u.role}#number`] = 'sg'
      if (fill[`${u.role}#det`] === undefined) fill[`${u.role}#det`] = null
      if (fill[`${u.role}#adj`] === undefined) fill[`${u.role}#adj`] = null
    }
  }
  return fill
}

function ru(templateId: string, pairs: Record<string, string>, kind: PhraseKind = 'aff'): string {
  return T(templateId).render(fillOf(templateId, pairs), kind)
}
function es(templateId: string, pairs: Record<string, string>, kind: PhraseKind = 'aff'): string {
  return T(templateId).es(fillOf(templateId, pairs), kind)
}

const pron = (id: string) => {
  const w = getWord(id) as Word
  return w
}

describe('Шаблон «У меня есть/нет» (t-have-pos)', () => {
  it('aff: у меня есть + им.п.', () => {
    expect(ru('t-have-pos', { pron: 'p-ya', 'np#noun': 'n-brat' })).toBe('У меня есть брат')
  })

  it('neg: у меня нет + род.п.', () => {
    expect(ru('t-have-pos', { pron: 'p-ya', 'np#noun': 'n-brat' }, 'neg')).toBe('У меня нет брата')
    expect(ru('t-have-pos', { pron: 'p-ya', 'np#noun': 'n-vremya' }, 'neg')).toBe('У меня нет времени')
  })

  it('yesno: у тебя есть брат?', () => {
    expect(ru('t-have-pos', { pron: 'p-ty', 'np#noun': 'n-brat' }, 'yesno')).toBe('У тебя есть брат?')
  })

  it('исп.: счётные с un/una, неисчисляемые без артикля', () => {
    expect(es('t-have-pos', { pron: 'p-ya', 'np#noun': 'n-brat' })).toBe('Tengo un hermano')
    expect(es('t-have-pos', { pron: 'p-ya', 'np#noun': 'n-voda' })).toBe('Tengo agua')
    expect(es('t-have-pos', { pron: 'p-ya', 'np#noun': 'n-kniga' })).toBe('Tengo un libro')
    expect(es('t-have-pos', { pron: 'p-vy', 'np#noun': 'n-dengi' })).toBe('Tienen dinero')
  })

  it('исп. det при «agua»: nuestro/este agua (ж.р. с ударным начальным «a»)', () => {
    // «nuestra agua» не говорят: как «el agua», ед.ч. — мужская форма
    // детерминатива; мн.ч. возвращает женскую («nuestras aguas»)
    expect(es('t-have-pos', { pron: 'p-ya', 'np#noun': 'n-voda', 'np#det': 'det-nash' })).toBe('Tengo nuestro agua')
    expect(es('t-have-pos', { pron: 'p-ya', 'np#noun': 'n-voda', 'np#det': 'det-etot' })).toBe('Tengo este agua')
    expect(es('t-have-pos', { pron: 'p-ya', 'np#noun': 'n-voda', 'np#det': 'det-moy' })).toBe('Tengo mi agua')
    // прилагательное и мн.ч. остаются женскими
    expect(es('t-have-pos', { pron: 'p-ya', 'np#noun': 'n-voda', 'np#det': 'det-nash', 'npNum': 'pl' })).toBe('Tengo nuestras aguas')
  })

  it('исп. neg: un/una отпадает — «No tengo hermano» (как учит tip урока)', () => {
    // жалоба: «не всегда должен использоваться неопределённый артикль» —
    // в отрицании «No tengo una casa» звучит неестественно
    expect(es('t-have-pos', { pron: 'p-ya', 'np#noun': 'n-brat' }, 'neg')).toBe('No tengo hermano')
    expect(es('t-have-pos', { pron: 'p-ya', 'np#noun': 'n-dom' }, 'neg')).toBe('No tengo casa')
    expect(es('t-have-pos', { pron: 'p-ya', 'np#noun': 'n-kniga' }, 'neg')).toBe('No tengo libro')
    // неисчисляемые голые и в утверждении: «No tienen dinero»
    expect(es('t-have-pos', { pron: 'p-vy', 'np#noun': 'n-dengi' }, 'neg')).toBe('No tienen dinero')
  })
})

describe('Шаблон «Я хочу» (t-want-np)', () => {
  it('спряжение по местоимению: хочу/хочешь/хотим', () => {
    expect(ru('t-want-np', { pron: 'p-ya', 'np#noun': 'n-kofe' })).toBe('Я хочу кофе')
    expect(ru('t-want-np', { pron: 'p-ty', 'np#noun': 'n-voda' })).toBe('Ты хочешь воду')
    expect(ru('t-want-np', { pron: 'p-my', 'np#noun': 'n-yabloko' })).toBe('Мы хотим яблоко')
  })

  it('вин.п. ж.р.: воду (не «вода»)', () => {
    expect(ru('t-want-np', { pron: 'p-ya', 'np#noun': 'n-voda' })).toContain('воду')
  })

  it('исп. bare: Quiero café / Quiero agua', () => {
    expect(es('t-want-np', { pron: 'p-ya', 'np#noun': 'n-kofe' })).toBe('Quiero café')
    expect(es('t-want-np', { pron: 'p-ya', 'np#noun': 'n-yabloko' })).toBe('Quiero manzana')
  })

  it('neg: Я не хочу кофе', () => {
    expect(ru('t-want-np', { pron: 'p-ya', 'np#noun': 'n-kofe' }, 'neg')).toBe('Я не хочу кофе')
    expect(es('t-want-np', { pron: 'p-ya', 'np#noun': 'n-kofe' }, 'neg')).toBe('No quiero café')
  })
})

describe('Шаблон «Я студент» (t-pron-prof) и «Она моя сестра» (t-pron-poss)', () => {
  it('без связки: Я студент / Она врач', () => {
    expect(ru('t-pron-prof', { pron: 'p-ya', 'np#noun': 'n-student' })).toBe('Я студент')
    expect(ru('t-pron-prof', { pron: 'p-ona', 'np#noun': 'n-vrach' })).toBe('Она врач')
  })

  it('род согласован: она студентка (не «студент»)', () => {
    expect(ru('t-pron-prof', { pron: 'p-ona', 'np#noun': 'n-studentka' })).toBe('Она студентка')
  })

  it('pl по местоимению: Мы русские', () => {
    expect(ru('t-pron-prof', { pron: 'p-my', 'np#noun': 'n-russkiy', npNum: 'pl' })).toBe('Мы русские')
  })

  it('poss: Он мой брат / Она моя сестра', () => {
    expect(ru('t-pron-poss', { pron: 'p-on', 'np#noun': 'n-brat', 'np#det': 'det-moy' })).toBe('Он мой брат')
    expect(ru('t-pron-poss', { pron: 'p-ona', 'np#noun': 'n-sestra', 'np#det': 'det-moy' })).toBe('Она моя сестра')
  })

  it('исп.: soy/es + bare (без артикля профессии)', () => {
    expect(es('t-pron-prof', { pron: 'p-ya', 'np#noun': 'n-student' })).toBe('Soy estudiante')
    expect(es('t-pron-prof', { pron: 'p-ona', 'np#noun': 'n-kubinka' })).toBe('Ella es cubana')
  })
})

describe('Шаблон «Мне нравится» (t-like-np)', () => {
  it('число: нравится/нравятся + им.п.', () => {
    expect(ru('t-like-np', { pron: 'p-ya', 'np#noun': 'n-muzyka', 'npNum': 'sg' })).toBe('Мне нравится музыка')
    expect(ru('t-like-np', { pron: 'p-ya', 'np#noun': 'n-muzyka', 'npNum': 'pl' })).toBe('Мне нравятся музыки')
  })

  it('исп.: Me gusta / Me gustan', () => {
    expect(es('t-like-np', { pron: 'p-ya', 'np#noun': 'n-muzyka', 'npNum': 'sg' })).toBe('Me gusta la música')
    expect(es('t-like-np', { pron: 'p-ya', 'np#noun': 'n-muzyka', 'npNum': 'pl' })).toBe('Me gustan las músicas')
  })
})

describe('Шаблон «Я читаю книгу» (t-verb-obj)', () => {
  it('спряжение + вин.п.', () => {
    expect(ru('t-verb-obj', { pron: 'p-ya', v: 'v-chitat', 'np#noun': 'n-kniga' })).toBe('Я читаю книгу')
    expect(ru('t-verb-obj', { pron: 'p-ona', v: 'v-est', 'np#noun': 'n-khleb' })).toBe('Она ест хлеб')
  })

  it('исп.: Leo un libro / como pollo', () => {
    expect(es('t-verb-obj', { pron: 'p-ya', v: 'v-chitat', 'np#noun': 'n-kniga' })).toBe('Leo un libro')
  })
})

describe('Шаблон движения и места', () => {
  it('иду в + вин.: В магазин / на работу', () => {
    expect(ru('t-go-to', { pron: 'p-ya', v: 'v-idti', 'np#noun': 'n-magazin' })).toBe('Я иду в магазин')
    expect(ru('t-go-to', { pron: 'p-ya', v: 'v-idti', 'np#noun': 'n-rabota' })).toBe('Я иду на работу')
  })

  it('исп.: al / a la (сокращение a+el)', () => {
    expect(es('t-go-to', { pron: 'p-ya', v: 'v-idti', 'np#noun': 'n-magazin' })).toBe('Voy a la tienda')
    expect(es('t-go-to', { pron: 'p-ya', v: 'v-idti', 'np#noun': 'n-park' })).toBe('Voy al parque')
  })

  it('живу в + предл.: В городе / в доме', () => {
    expect(ru('t-verb-place', { pron: 'p-ya', v: 'v-zhit', 'np#noun': 'n-gorod' })).toBe('Я живу в городе')
    expect(ru('t-verb-place', { pron: 'p-ya', v: 'v-rabotat', 'np#noun': 'n-shkola' })).toBe('Я работаю в школе')
  })

  it('исп.: Vivo en la ciudad / Trabajas en la escuela', () => {
    expect(es('t-verb-place', { pron: 'p-ya', v: 'v-zhit', 'np#noun': 'n-gorod' })).toBe('Vivo en la ciudad')
    expect(es('t-verb-place', { pron: 'p-ty', v: 'v-rabotat', 'np#noun': 'n-shkola' })).toBe('Trabajas en la escuela')
  })
})

describe('Шаблон «Дом большой» (t-np-adj)', () => {
  it('согласование прил. с сущ.: Дом большой / Школа новая', () => {
    expect(ru('t-np-adj', { 'np#noun': 'n-dom', adj: 'a-bolshoy' })).toBe('Дом большой')
    expect(ru('t-np-adj', { 'np#noun': 'n-shkola', adj: 'a-novyy' })).toBe('Школа новая')
    expect(ru('t-np-adj', { 'np#noun': 'n-dom', adj: 'a-bolshoy' }, 'neg')).toBe('Дом не большой')
  })

  it('исп.: артикль глосса определяет род прил.: La casa es grande', () => {
    expect(es('t-np-adj', { 'np#noun': 'n-dom', adj: 'a-bolshoy' })).toBe('La casa es grande')
    expect(es('t-np-adj', { 'np#noun': 'n-moloko', adj: 'a-vkusnyy' })).toBe('La leche es rica')
  })

  it('с det: Эта школа новая', () => {
    expect(ru('t-np-adj', { 'np#noun': 'n-shkola', 'np#det': 'det-etot', adj: 'a-novyy' })).toBe('Эта школа новая')
  })
})

describe('Шаблон «Я хороший» (t-pron-adj)', () => {
  it('согласование по местуимению: Я хороший / Она красивая', () => {
    expect(ru('t-pron-adj', { pron: 'p-ya', adj: 'a-khoroshiy' })).toBe('Я хороший')
    expect(ru('t-pron-adj', { pron: 'p-ona', adj: 'a-krasivyy' })).toBe('Она красивая')
  })

  it('исп.: Soy bueno / Ella es bonita', () => {
    expect(es('t-pron-adj', { pron: 'p-ya', adj: 'a-khoroshiy' })).toBe('Soy bueno')
    expect(es('t-pron-adj', { pron: 'p-ona', adj: 'a-krasivyy' })).toBe('Ella es bonita')
  })
})

describe('Шаблоны чисел и возраста', () => {
  it('мне пять лет / мне один год / мне два года', () => {
    expect(ru('t-age', { pron: 'p-ya', num: 'num-pyat' })).toBe('Мне пять лет')
    expect(ru('t-age', { pron: 'p-ya', num: 'num-odin' })).toBe('Мне один год')
    expect(ru('t-age', { pron: 'p-ya', num: 'num-dva' })).toBe('Мне два года')
    expect(es('t-age', { pron: 'p-ya', num: 'num-pyat' })).toBe('Tengo cinco años')
  })

  it('у меня два брата (род. ед.) / пять книг (род. мн.)', () => {
    expect(ru('t-num-have', { pron: 'p-ya', num: 'num-dva', 'np#noun': 'n-brat' })).toBe('У меня два брата')
    expect(ru('t-num-have', { pron: 'p-ya', num: 'num-pyat', 'np#noun': 'n-kniga' })).toBe('У меня пять книг')
    expect(ru('t-num-have', { pron: 'p-ya', num: 'num-odin', 'np#noun': 'n-kniga' })).toBe('У меня одна книга')
  })
})

describe('Шаблон кафе (t-polite-cafe) и стоимости', () => {
  it('Дайте, пожалуйста, кофе/воду', () => {
    expect(ru('t-polite-cafe', { 'np#noun': 'n-kofe' })).toBe('Дайте, пожалуйста, кофе')
    expect(ru('t-polite-cafe', { 'np#noun': 'n-voda' })).toBe('Дайте, пожалуйста, воду')
    expect(es('t-polite-cafe', { 'np#noun': 'n-kofe' })).toBe('Deme un café, por favor')
    expect(es('t-polite-cafe', { 'np#noun': 'n-voda' })).toBe('Deme agua, por favor')
  })

  it('alt: «Дайте рис, пожалуйста» — второй допустимый порядок слов', () => {
    // «Дайте, пожалуйста, рис» = «Дайте рис, пожалуйста» — принимаем оба
    const t = T('t-polite-cafe')
    expect(t.alt).toBeTruthy()
    expect(t.alt!(fillOf('t-polite-cafe', { 'np#noun': 'n-ris' }), 'aff')).toEqual([
      'Дайте рис, пожалуйста',
    ])
  })

  it('Сколько стоит + исп. ¿Cuánto cuesta?', () => {
    expect(ru('t-cost-q', { 'np#noun': 'n-kniga' }, 'qw')).toBe('Сколько стоит книга?')
    expect(es('t-cost-q', { 'np#noun': 'n-kniga' }, 'qw')).toBe('¿Cuánto cuesta el libro?')
  })

  it('число: cuesta/cuestan + стоит/стоят («мои фрукты»)', () => {
    expect(ru('t-cost-q', { 'np#noun': 'n-kniga', 'np#det': 'det-moy' }, 'qw')).toBe('Сколько стоит моя книга?')
    expect(es('t-cost-q', { 'np#noun': 'n-kniga', 'np#det': 'det-moy' }, 'qw')).toBe('¿Cuánto cuesta mi libro?')
    expect(ru('t-cost-q', { 'np#noun': 'n-frukt', 'np#det': 'det-moy', npNum: 'pl' }, 'qw')).toBe('Сколько стоят мои фрукты?')
    expect(es('t-cost-q', { 'np#noun': 'n-frukt', 'np#det': 'det-moy', npNum: 'pl' }, 'qw')).toBe('¿Cuánto cuestan mis frutas?')
  })
})

describe('Погода', () => {
  it('Сегодня холодно → Hoy hace frío', () => {
    expect(ru('t-weather-temp', { adv: 'adv-segodnya', x: 'adv-kholodno' })).toBe('Сегодня холодно')
    expect(es('t-weather-temp', { adv: 'adv-segodnya', x: 'adv-kholodno' })).toBe('Hoy hace frío')
  })

  it('Сегодня идёт дождь / дует ветер', () => {
    expect(ru('t-weather-precip', { adv: 'adv-segodnya', n: 'n-dozhd' })).toBe('Сегодня идёт дождь')
    expect(ru('t-weather-precip', { adv: 'adv-segodnya', n: 'n-veter' })).toBe('Сегодня дует ветер')
    expect(es('t-weather-precip', { adv: 'adv-segodnya', n: 'n-dozhd' })).toBe('Hoy está lloviendo')
  })
})

describe('Приветствия и вопросы', () => {
  it('формулы: Привет! → Hola', () => {
    expect(ru('t-greet', { x: 'ph-privet' })).toBe('приве́т')
    expect(es('t-greet', { x: 'ph-privet' })).toBe('Hola')
  })

  it('Кто это? → ¿Quién es?', () => {
    expect(ru('t-who-q', { x: 'qw-kto' }, 'qw')).toBe('Кто это?')
    expect(es('t-who-q', { x: 'qw-kto' }, 'qw')).toBe('¿Quién es?')
  })

  it('Где магазин? → ¿Dónde está la tienda?', () => {
    expect(ru('t-where-q', { 'np#noun': 'n-magazin' }, 'qw')).toBe('Где магазин?')
    expect(es('t-where-q', { 'np#noun': 'n-magazin' }, 'qw')).toBe('¿Dónde está la tienda?')
    expect(es('t-where-q', { 'np#noun': 'n-gorod', 'npNum': 'pl' }, 'qw')).toBe('¿Dónde están las ciudades?')
  })
})

describe('Все шаблоны: рендер не содержит мусора на случайных заполнениях', () => {
  it('sampleFill → render/es без undefined на полном словаре (200 сэмплов на шаблон)', () => {
    const known = new Set(ALL_WORDS.map((w) => w.id))
    for (const t of allTemplates()) {
      // каждый шаблон собирает хотя бы одну фразу на полном словаре
      expect(countTemplate(t, known), t.id).toBeGreaterThan(0)
      for (let i = 0; i < 200; i++) {
        const f = sampleFill(t, known)
        if (!f) continue // ось может быть пустой для отдельных глаголов (говорить: нет «языков» в MVP)
        const ru = t.render(f!, 'aff')
        const es = t.es(f!, 'aff')
        expect(ru, t.id).not.toMatch(/undefined|null/)
        expect(es, t.id).not.toMatch(/undefined|null/)
        expect(ru.length, t.id).toBeGreaterThan(0)
        expect(es.length, t.id).toBeGreaterThan(0)
      }
    }
  })
})

describe('Семантика сочетаемости (жалобы «так не говорят»)', () => {
  const w = (id: string): Word => getWord(id)
  const ALL = new Set(ALL_WORDS.map((x) => x.id))

  it('длинный/короткий — предметы и места, не люди и не напитки', () => {
    expect(adjSemCompatible(w('a-dlinnyy'), w('n-ulitsa'))).toBe(true)
    expect(adjSemCompatible(w('a-dlinnyy'), w('n-kniga'))).toBe(true)
    expect(adjSemCompatible(w('a-korotkiy'), w('n-den'))).toBe(true)
    expect(adjSemCompatible(w('a-dlinnyy'), w('n-kofe'))).toBe(false)
    expect(adjSemCompatible(w('a-dlinnyy'), w('n-drug'))).toBe(false)
    expect(adjPersonCompatible(w('a-dlinnyy'))).toBe(false)
    expect(adjPersonCompatible(w('a-korotkiy'))).toBe(false)
    expect(adjPersonCompatible(w('a-vkusnyy'))).toBe(false)
    expect(adjPersonCompatible(w('a-deshevy'))).toBe(false)
    expect(adjPersonCompatible(w('a-silnyy'))).toBe(true)
  })

  it('размер/новизна — не про длительности и погоду («большой час», «новый дождь» нет)', () => {
    expect(adjSemCompatible(w('a-bolshoy'), w('n-chas'))).toBe(false)
    expect(adjSemCompatible(w('a-malenkiy'), w('n-minuta'))).toBe(false)
    expect(adjSemCompatible(w('a-novyy'), w('n-dozhd'))).toBe(false)
    expect(adjSemCompatible(w('a-staryy'), w('n-den'))).toBe(false)
    expect(adjSemCompatible(w('a-novyy'), w('n-den'))).toBe(true)
    expect(adjSemCompatible(w('a-bolshoy'), w('n-dom'))).toBe(true)
  })

  it('сила — люди, напитки, дождь/ветер/боль/лекарство; «сильный суп» нет', () => {
    expect(adjSemCompatible(w('a-silnyy'), w('n-kofe'))).toBe(true)
    expect(adjSemCompatible(w('a-silnyy'), w('n-chay'))).toBe(true)
    expect(adjSemCompatible(w('a-silnyy'), w('n-dozhd'))).toBe(true)
    expect(adjSemCompatible(w('a-silnyy'), w('n-bol'))).toBe(true)
    expect(adjSemCompatible(w('a-silnyy'), w('n-myaso'))).toBe(false)
    expect(adjSemCompatible(w('a-slabyy'), w('n-khleb'))).toBe(false)
  })

  it('убирать — только помещения: карандаш/книгу не «убирают» (здесь их нет — дом в своём шаблоне)', () => {
    expect(verbObjCompatible(w('v-ubirat'), w('n-kniga'))).toBe(false)
    expect(verbObjCompatible(w('v-ubirat'), w('n-telefon'))).toBe(false)
    expect(verbObjCompatible(w('v-ubirat'), w('n-dom'))).toBe(true)
  })

  it('t-ubirat: «Я убираю дом.» ⇄ «Limpio la casa.»', () => {
    expect(ru('t-ubirat', { pron: 'p-ya', 'np#noun': 'n-dom' })).toBe('Я убираю дом')
    expect(es('t-ubirat', { pron: 'p-ya', 'np#noun': 'n-dom' })).toBe('Limpio la casa')
    expect(ru('t-ubirat', { pron: 'p-ya', 'np#noun': 'n-dom' }, 'neg')).toBe('Я не убираю дом')
    expect(es('t-ubirat', { pron: 'p-vy', 'np#noun': 'n-dom' }, 'yesno')).toBe('¿Limpian la casa?')
  })

  it('t-pron-adj: только качества про людей («Мы — длинные» не собирается)', () => {
    const t = T('t-pron-adj')
    walkFills(t, ALL, (fill, kind) => {
      const ruPhrase = t.render(fill, kind)
      expect(ruPhrase, ruPhrase).not.toMatch(/(?:длинн|коротк|вкусн|дорог|дешёв)/i)
    }, { maxLeaves: 50_000 })
  })

  it('t-np-adj: прилагательное совместимо с существительным («вкусная машина», «голова дешёвая» нет)', () => {
    const t = T('t-np-adj')
    walkFills(t, ALL, (fill) => {
      const adj = fill['adj'] as Word
      const noun = fill['np#noun'] as Word
      expect(noun.nounClass, `body в общей оси: ${noun.id}`).not.toBe('body')
      expect(adjSemCompatible(adj, noun), `${adj.id} × ${noun.id}`).toBe(true)
    }, { maxLeaves: 200_000 })
  })

  it('t-compar-adj: оба члена сравнения совместимы с прилагательным («кофе короче чая» нет)', () => {
    const t = T('t-compar-adj')
    walkFills(t, ALL, (fill) => {
      const adj = fill['adj'] as Word
      const n1 = fill['np1#noun'] as Word
      const n2 = fill['np2#noun'] as Word
      expect(adjSemCompatible(adj, n1), `${adj.id} × ${n1.id}`).toBe(true)
      expect(adjSemCompatible(adj, n2), `${adj.id} × ${n2.id}`).toBe(true)
    }, { maxLeaves: 200_000 })
    // подсчёт совпадает с перечислением: на полном словаре пространство
    // ~2 млн фраз — перечисляем целиком малый словарь
    const small = new Set([
      'adv-luchshe',
      'a-dlinnyy', 'a-korotkiy', 'a-silnyy', 'a-slabyy', 'a-dorogoy', 'a-deshevy', 'a-novyy', 'a-bolshoy',
      'n-kniga', 'n-pesnya', 'n-igra', 'n-den', 'n-kofe', 'n-chay', 'n-dom', 'n-ulitsa', 'n-kuritsa', 'n-sol',
      'det-moy', 'det-tvoy', 'det-ego', 'det-eyo', 'det-nash', 'det-vash',
    ])
    const ready = new Set([...small].filter((id) => {
      try { getWord(id); return true } catch { return false }
    }))
    const { phrases, total } = enumerateTemplate(t, ready, 0, 200_000)
    expect(phrases.length).toBe(total)
    expect(total).toBe(countTemplate(t, ready))
  }, 180_000)
})

// ============================================================
// Волна 4 тем (зеркало vamos e06a8de): «со мной/с тобой»,
// «Я чищу зубы», «такой же …, как», «уже + время»
// ============================================================
describe('волна 4 тем (зеркало vamos e06a8de)', () => {
  const ALL = new Set(ALL_WORDS.map((x) => x.id))

  // --- conmigo/contigo: слитые формы «с + местоимение» ---
  it('t-via-con-pron: «Я иду с тобой» ⇄ «Voy contigo», «Ты идёшь со мной» ⇄ «Vas conmigo»', () => {
    expect(ru('t-via-con-pron', { pron: 'p-ya', v: 'v-idti', o: 'p-stoboy' })).toBe('Я иду с тобой')
    expect(es('t-via-con-pron', { pron: 'p-ya', v: 'v-idti', o: 'p-stoboy' })).toBe('Voy contigo')
    expect(ru('t-via-con-pron', { pron: 'p-ty', v: 'v-idti', o: 'p-somnoy' })).toBe('Ты идёшь со мной')
    expect(es('t-via-con-pron', { pron: 'p-ty', v: 'v-idti', o: 'p-somnoy' })).toBe('Vas conmigo')
    // «вы» — ustedes, форма как у ellos; подлежащее не опускаем
    expect(ru('t-via-con-pron', { pron: 'p-vy', v: 'v-ekhat', o: 'p-somnoy' })).toBe('Вы едете со мной')
    expect(es('t-via-con-pron', { pron: 'p-vy', v: 'v-ekhat', o: 'p-somnoy' })).toBe('Ustedes van conmigo')
    // вопрос: «¿Regresas conmigo?» — естественный испанский без tú
    expect(ru('t-via-con-pron', { pron: 'p-ty', v: 'v-regresar', o: 'p-somnoy' }, 'yesno')).toBe('Ты возвращаешься со мной?')
    expect(es('t-via-con-pron', { pron: 'p-ty', v: 'v-regresar', o: 'p-somnoy' }, 'yesno')).toBe('¿Regresas conmigo?')
  })

  it('t-via-con-pron: комбинации только естественные («мы идём со мной» нет)', () => {
    const t = T('t-via-con-pron')
    const oAxis = t.units.find((u) => u.role === 'o')
    expect(oAxis?.kind).toBe('free')
    const wordsOf = (pronId: string): string[] => {
      const fn = (oAxis as Extract<typeof oAxis, { kind: 'free'; words: (c: Fill) => Word[] }>).words as (c: Fill) => Word[]
      return fn({ pron: getWord(pronId) }).map((x) => x.id)
    }
    // «я/мы … с тобой»; остальные — «со мной»
    expect(wordsOf('p-ya')).toEqual(['p-stoboy'])
    expect(wordsOf('p-my')).toEqual(['p-stoboy'])
    expect(wordsOf('p-ty')).toEqual(['p-somnoy'])
    expect(wordsOf('p-on')).toEqual(['p-somnoy'])
    expect(wordsOf('p-ona')).toEqual(['p-somnoy'])
    expect(wordsOf('p-vy')).toEqual(['p-somnoy'])
    expect(wordsOf('p-oni')).toEqual(['p-somnoy'])
    // без отрицания: «Я не иду с тобой» — русское отрицание движения требует вида
    expect(t.variants).not.toContain('neg')
  })

  // --- Часть тела у «мыть/чистить» — без притяжательного ---
  it('t-refl-body: «Я чищу зубы» ⇄ «Me cepillo los dientes» — артикль вместо «мои»', () => {
    expect(ru('t-refl-body', { pron: 'p-ya', v: 'v-cepillar-rus', o: 'n-zub' })).toBe('Я чищу зубы')
    expect(es('t-refl-body', { pron: 'p-ya', v: 'v-cepillar-rus', o: 'n-zub' })).toBe('Me cepillo los dientes')
    expect(ru('t-refl-body', { pron: 'p-ona', v: 'v-lavar', o: 'n-ruka' })).toBe('Она моет руки')
    // подлежащее у возвратных не дублируется: «Se lava», не «Ella se lava»
    expect(es('t-refl-body', { pron: 'p-ona', v: 'v-lavar', o: 'n-ruka' })).toBe('Se lava las manos')
    // «лицо» — ед.ч. в обоих языках: la cara
    expect(ru('t-refl-body', { pron: 'p-ya', v: 'v-lavar', o: 'n-cara-rus' })).toBe('Я мою лицо')
    expect(es('t-refl-body', { pron: 'p-ya', v: 'v-lavar', o: 'n-cara-rus' })).toBe('Me lavo la cara')
    expect(ru('t-refl-body', { pron: 'p-ya', v: 'v-cepillar-rus', o: 'n-zub' }, 'neg')).toBe('Я не чищу зубы')
    expect(es('t-refl-body', { pron: 'p-ya', v: 'v-cepillar-rus', o: 'n-zub' }, 'neg')).toBe('No me cepillo los dientes')
    expect(ru('t-refl-body', { pron: 'p-ty', v: 'v-cepillar-rus', o: 'n-zub' }, 'yesno')).toBe('Ты чистишь зубы?')
    expect(es('t-refl-body', { pron: 'p-ty', v: 'v-cepillar-rus', o: 'n-zub' }, 'yesno')).toBe('¿Te cepillas los dientes?')
  })

  it('t-refl-body: часть тела своя у каждого глагола («мою зубы» нет)', () => {
    const t = T('t-refl-body')
    const oAxis = t.units.find((u) => u.role === 'o')
    const wordsOf = (vId: string): string[] => {
      const fn = (oAxis as Extract<typeof oAxis, { kind: 'free'; words: (c: Fill) => Word[] }>).words as (c: Fill) => Word[]
      return fn({ v: getWord(vId) }).map((x) => x.id)
    }
    expect(wordsOf('v-cepillar-rus')).toEqual(['n-zub'])
    expect(wordsOf('v-lavar')).toEqual(['n-ruka', 'n-cara-rus'])
  })

  // --- Равенство: tan…como ---
  it('t-compar-tan-como: «Мой кофе такой же дорогой, как чай» ⇄ «Mi café es tan caro como el té»', () => {
    const fill = { adj: 'a-dorogoy', 'np1#noun': 'n-kofe', 'np1#det': 'det-moy', 'np2#noun': 'n-chay' }
    expect(ru('t-compar-tan-como', fill)).toBe('Мой кофе такой же дорогой, как чай')
    expect(es('t-compar-tan-como', fill)).toBe('Mi café es tan caro como el té')
    // отрицание — «не такой» БЕЗ «же»
    expect(ru('t-compar-tan-como', fill, 'neg')).toBe('Мой кофе не такой дорогой, как чай')
    expect(es('t-compar-tan-como', fill, 'neg')).toBe('Mi café no es tan caro como el té')
    expect(ru('t-compar-tan-como', fill, 'yesno')).toBe('Мой кофе такой же дорогой, как чай?')
    expect(es('t-compar-tan-como', fill, 'yesno')).toBe('¿Mi café es tan caro como el té?')
  })

  it('t-compar-tan-como: «такой/такая/такое же» согласуется с подлежащим', () => {
    // ж.р. подлежащее: «такая же» + «cara»
    const fFill = { adj: 'a-dorogoy', 'np1#noun': 'n-sumka', 'np1#det': 'det-moy', 'np2#noun': 'n-telefon' }
    expect(ru('t-compar-tan-como', fFill)).toBe('Моя сумка такая же дорогая, как телефон')
    expect(es('t-compar-tan-como', fFill)).toBe('Mi bolsa es tan cara como el teléfono')
    // ср.р.: «такое же» (молоко — drink из пула товаров)
    const nFill = { adj: 'a-deshevy', 'np1#noun': 'n-moloko', 'np1#det': 'det-moy', 'np2#noun': 'n-chay' }
    expect(ru('t-compar-tan-como', nFill)).toBe('Моё молоко такое же дешёвое, как чай')
    expect(es('t-compar-tan-como', nFill)).toBe('Mi leche es tan barata como el té')
  })

  // --- Продолжительность: «уже + время» ---
  it('t-desde-hace: «Я живу здесь уже два года» ⇄ «Vivo aquí desde hace dos años»', () => {
    const fill = { pron: 'p-ya', v: 'v-zhit', num: 'num-dva', o: 'n-god' }
    expect(ru('t-desde-hace', fill)).toBe('Я живу здесь уже два года')
    expect(es('t-desde-hace', fill)).toBe('Vivo aquí desde hace dos años')
    expect(ru('t-desde-hace', { pron: 'p-ty', v: 'v-rabotat', num: 'num-tri', o: 'n-mesyats' }, 'yesno')).toBe('Ты работаешь здесь уже три месяца?')
    expect(es('t-desde-hace', { pron: 'p-ty', v: 'v-rabotat', num: 'num-tri', o: 'n-mesyats' }, 'yesno')).toBe('¿Trabajas aquí desde hace tres meses?')
    expect(ru('t-desde-hace', { pron: 'p-vy', v: 'v-zhit', num: 'num-dva', o: 'n-god' })).toBe('Вы живёте здесь уже два года')
    expect(es('t-desde-hace', { pron: 'p-vy', v: 'v-zhit', num: 'num-dva', o: 'n-god' })).toBe('Ustedes viven aquí desde hace dos años')
    // без отрицания: «не живу здесь уже два года» — путаный смысл
    expect(T('t-desde-hace').variants).toEqual(['aff', 'yesno'])
  })

  it('t-desde-hace: «уже год/неделю» (вин. ед.ч., без «один»), «уже две недели»', () => {
    expect(ru('t-desde-hace', { pron: 'p-ya', v: 'v-zhit', num: 'num-odin', o: 'n-god' })).toBe('Я живу здесь уже год')
    expect(es('t-desde-hace', { pron: 'p-ya', v: 'v-zhit', num: 'num-odin', o: 'n-god' })).toBe('Vivo aquí desde hace un año')
    expect(ru('t-desde-hace', { pron: 'p-on', v: 'v-gulyat', num: 'num-odin', o: 'n-nedelya' })).toBe('Он гуляет здесь уже неделю')
    expect(es('t-desde-hace', { pron: 'p-on', v: 'v-gulyat', num: 'num-odin', o: 'n-nedelya' })).toBe('Él pasea aquí desde hace una semana')
    // «час» — глосс «la hora»: una hora (род числа согласован)
    expect(ru('t-desde-hace', { pron: 'p-ona', v: 'v-otdykhat', num: 'num-odin', o: 'n-chas' })).toBe('Она отдыхает здесь уже час')
    expect(es('t-desde-hace', { pron: 'p-ona', v: 'v-otdykhat', num: 'num-odin', o: 'n-chas' })).toBe('Ella descansa aquí desde hace una hora')
    // «две недели» — ж.р. числительного
    expect(ru('t-desde-hace', { pron: 'p-my', v: 'v-zhit', num: 'num-dva', o: 'n-nedelya' })).toBe('Мы живём здесь уже две недели')
    expect(es('t-desde-hace', { pron: 'p-my', v: 'v-zhit', num: 'num-dva', o: 'n-nedelya' })).toBe('Nosotros vivimos aquí desde hace dos semanas')
    // 5+ — род. мн.ч.: «пять лет» (год → лет)
    expect(ru('t-desde-hace', { pron: 'p-oni', v: 'v-rabotat', num: 'num-pyat', o: 'n-god' })).toBe('Они работают здесь уже пять лет')
    expect(es('t-desde-hace', { pron: 'p-oni', v: 'v-rabotat', num: 'num-pyat', o: 'n-god' })).toBe('Ellos trabajan aquí desde hace cinco años')
    // «уже миллион лет» — с millón испанский требует «de»
    expect(ru('t-desde-hace', { pron: 'p-ya', v: 'v-zhit', num: 'num-millon', o: 'n-god' })).toBe('Я живу здесь уже миллион лет')
    expect(es('t-desde-hace', { pron: 'p-ya', v: 'v-zhit', num: 'num-millon', o: 'n-god' })).toBe('Vivo aquí desde hace un millón de años')
    // сотни согласуются по роду: doscientas semanas
    expect(es('t-desde-hace', { pron: 'p-ya', v: 'v-zhit', num: 'num-dvesti', o: 'n-nedelya' })).toBe('Vivo aquí desde hace doscientas semanas')
  })

  it('t-desde-hace: «тысяча» исключена («уже тысячу лет» — нужен вин. падеж)', () => {
    const t = T('t-desde-hace')
    const numAxis = t.units.find((u) => u.role === 'num')
    const fn = (numAxis as Extract<typeof numAxis, { kind: 'free'; words: Word[] }>).words as Word[]
    expect(fn.some((x) => x.id === 'num-tysyacha')).toBe(false)
    expect(fn.some((x) => x.id === 'num-odin')).toBe(true)
    expect(fn.some((x) => x.id === 'num-millon')).toBe(true)
  })

  it('волна 4 тем: скан согласованного испанского у сотен в «уже/У меня» (doscienientas нет)', () => {
    for (const id of ['t-num-have', 't-desde-hace']) {
      const t = T(id)
      walkFills(t, ALL, (fill, kind) => {
        const esPhrase = t.es(fill, kind)
        expect(esPhrase, `${id}: ${esPhrase}`).not.toMatch(/ienientas/)
      }, { maxLeaves: 120_000 })
    }
  }, 120_000)
})
