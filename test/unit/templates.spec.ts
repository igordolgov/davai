// ============================================================
// test/unit/templates.spec.ts — качество русских фраз и их
// испанских переводов: согласования, падежи, артикли.
// ============================================================
import { describe, expect, it } from 'vitest'
import { allTemplates } from '../../shared/phrases/templates'
import { sampleFill, countTemplate } from '../../shared/phrases/engine'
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
    expect(ru('t-have-pos', { pron: 'p-ya', 'np#noun': 'n-brat' })).toBe('У меня есть брат.')
  })

  it('neg: у меня нет + род.п.', () => {
    expect(ru('t-have-pos', { pron: 'p-ya', 'np#noun': 'n-brat' }, 'neg')).toBe('У меня нет брата.')
    expect(ru('t-have-pos', { pron: 'p-ya', 'np#noun': 'n-vremya' }, 'neg')).toBe('У меня нет времени.')
  })

  it('yesno: у тебя есть брат?', () => {
    expect(ru('t-have-pos', { pron: 'p-ty', 'np#noun': 'n-brat' }, 'yesno')).toBe('У тебя есть брат?')
  })

  it('исп.: счётные с un/una, неисчисляемые без артикля', () => {
    expect(es('t-have-pos', { pron: 'p-ya', 'np#noun': 'n-brat' })).toBe('Tengo un hermano.')
    expect(es('t-have-pos', { pron: 'p-ya', 'np#noun': 'n-voda' })).toBe('Tengo agua.')
    expect(es('t-have-pos', { pron: 'p-ya', 'np#noun': 'n-kniga' })).toBe('Tengo un libro.')
    expect(es('t-have-pos', { pron: 'p-vy', 'np#noun': 'n-dengi' })).toBe('Tienen dinero.')
  })

  it('исп. neg: un/una отпадает — «No tengo hermano» (как учит tip урока)', () => {
    // жалоба: «не всегда должен использоваться неопределённый артикль» —
    // в отрицании «No tengo una casa» звучит неестественно
    expect(es('t-have-pos', { pron: 'p-ya', 'np#noun': 'n-brat' }, 'neg')).toBe('No tengo hermano.')
    expect(es('t-have-pos', { pron: 'p-ya', 'np#noun': 'n-dom' }, 'neg')).toBe('No tengo casa.')
    expect(es('t-have-pos', { pron: 'p-ya', 'np#noun': 'n-kniga' }, 'neg')).toBe('No tengo libro.')
    // неисчисляемые голые и в утверждении: «No tienen dinero»
    expect(es('t-have-pos', { pron: 'p-vy', 'np#noun': 'n-dengi' }, 'neg')).toBe('No tienen dinero.')
  })
})

describe('Шаблон «Я хочу» (t-want-np)', () => {
  it('спряжение по местоимению: хочу/хочешь/хотим', () => {
    expect(ru('t-want-np', { pron: 'p-ya', 'np#noun': 'n-kofe' })).toBe('Я хочу кофе.')
    expect(ru('t-want-np', { pron: 'p-ty', 'np#noun': 'n-voda' })).toBe('Ты хочешь воду.')
    expect(ru('t-want-np', { pron: 'p-my', 'np#noun': 'n-yabloko' })).toBe('Мы хотим яблоко.')
  })

  it('вин.п. ж.р.: воду (не «вода»)', () => {
    expect(ru('t-want-np', { pron: 'p-ya', 'np#noun': 'n-voda' })).toContain('воду')
  })

  it('исп. bare: Quiero café / Quiero agua', () => {
    expect(es('t-want-np', { pron: 'p-ya', 'np#noun': 'n-kofe' })).toBe('Quiero café.')
    expect(es('t-want-np', { pron: 'p-ya', 'np#noun': 'n-yabloko' })).toBe('Quiero manzana.')
  })

  it('neg: Я не хочу кофе', () => {
    expect(ru('t-want-np', { pron: 'p-ya', 'np#noun': 'n-kofe' }, 'neg')).toBe('Я не хочу кофе.')
    expect(es('t-want-np', { pron: 'p-ya', 'np#noun': 'n-kofe' }, 'neg')).toBe('No quiero café.')
  })
})

describe('Шаблон «Я студент» (t-pron-prof) и «Она моя сестра» (t-pron-poss)', () => {
  it('без связки: Я студент / Она врач', () => {
    expect(ru('t-pron-prof', { pron: 'p-ya', 'np#noun': 'n-student' })).toBe('Я студент.')
    expect(ru('t-pron-prof', { pron: 'p-ona', 'np#noun': 'n-vrach' })).toBe('Она врач.')
  })

  it('род согласован: она студентка (не «студент»)', () => {
    expect(ru('t-pron-prof', { pron: 'p-ona', 'np#noun': 'n-studentka' })).toBe('Она студентка.')
  })

  it('pl по местоимению: Мы русские', () => {
    expect(ru('t-pron-prof', { pron: 'p-my', 'np#noun': 'n-russkiy', npNum: 'pl' })).toBe('Мы русские.')
  })

  it('poss: Он мой брат / Она моя сестра', () => {
    expect(ru('t-pron-poss', { pron: 'p-on', 'np#noun': 'n-brat', 'np#det': 'det-moy' })).toBe('Он мой брат.')
    expect(ru('t-pron-poss', { pron: 'p-ona', 'np#noun': 'n-sestra', 'np#det': 'det-moy' })).toBe('Она моя сестра.')
  })

  it('исп.: soy/es + bare (без артикля профессии)', () => {
    expect(es('t-pron-prof', { pron: 'p-ya', 'np#noun': 'n-student' })).toBe('Soy estudiante.')
    expect(es('t-pron-prof', { pron: 'p-ona', 'np#noun': 'n-kubinka' })).toBe('Ella es cubana.')
  })
})

describe('Шаблон «Мне нравится» (t-like-np)', () => {
  it('число: нравится/нравятся + им.п.', () => {
    expect(ru('t-like-np', { pron: 'p-ya', 'np#noun': 'n-muzyka', 'npNum': 'sg' })).toBe('Мне нравится музыка.')
    expect(ru('t-like-np', { pron: 'p-ya', 'np#noun': 'n-muzyka', 'npNum': 'pl' })).toBe('Мне нравятся музыки.')
  })

  it('исп.: Me gusta / Me gustan', () => {
    expect(es('t-like-np', { pron: 'p-ya', 'np#noun': 'n-muzyka', 'npNum': 'sg' })).toBe('Me gusta la música.')
    expect(es('t-like-np', { pron: 'p-ya', 'np#noun': 'n-muzyka', 'npNum': 'pl' })).toBe('Me gustan las músicas.')
  })
})

describe('Шаблон «Я читаю книгу» (t-verb-obj)', () => {
  it('спряжение + вин.п.', () => {
    expect(ru('t-verb-obj', { pron: 'p-ya', v: 'v-chitat', 'np#noun': 'n-kniga' })).toBe('Я читаю книгу.')
    expect(ru('t-verb-obj', { pron: 'p-ona', v: 'v-est', 'np#noun': 'n-khleb' })).toBe('Она ест хлеб.')
  })

  it('исп.: Leo un libro / como pollo', () => {
    expect(es('t-verb-obj', { pron: 'p-ya', v: 'v-chitat', 'np#noun': 'n-kniga' })).toBe('Leo un libro.')
  })
})

describe('Шаблон движения и места', () => {
  it('иду в + вин.: В магазин / на работу', () => {
    expect(ru('t-go-to', { pron: 'p-ya', v: 'v-idti', 'np#noun': 'n-magazin' })).toBe('Я иду в магазин.')
    expect(ru('t-go-to', { pron: 'p-ya', v: 'v-idti', 'np#noun': 'n-rabota' })).toBe('Я иду на работу.')
  })

  it('исп.: al / a la (сокращение a+el)', () => {
    expect(es('t-go-to', { pron: 'p-ya', v: 'v-idti', 'np#noun': 'n-magazin' })).toBe('Voy a la tienda.')
    expect(es('t-go-to', { pron: 'p-ya', v: 'v-idti', 'np#noun': 'n-park' })).toBe('Voy al parque.')
  })

  it('живу в + предл.: В городе / в доме', () => {
    expect(ru('t-verb-place', { pron: 'p-ya', v: 'v-zhit', 'np#noun': 'n-gorod' })).toBe('Я живу в городе.')
    expect(ru('t-verb-place', { pron: 'p-ya', v: 'v-rabotat', 'np#noun': 'n-shkola' })).toBe('Я работаю в школе.')
  })

  it('исп.: Vivo en la ciudad / Trabajas en la escuela', () => {
    expect(es('t-verb-place', { pron: 'p-ya', v: 'v-zhit', 'np#noun': 'n-gorod' })).toBe('Vivo en la ciudad.')
    expect(es('t-verb-place', { pron: 'p-ty', v: 'v-rabotat', 'np#noun': 'n-shkola' })).toBe('Trabajas en la escuela.')
  })
})

describe('Шаблон «Дом большой» (t-np-adj)', () => {
  it('согласование прил. с сущ.: Дом большой / Школа новая', () => {
    expect(ru('t-np-adj', { 'np#noun': 'n-dom', adj: 'a-bolshoy' })).toBe('Дом большой.')
    expect(ru('t-np-adj', { 'np#noun': 'n-shkola', adj: 'a-novyy' })).toBe('Школа новая.')
    expect(ru('t-np-adj', { 'np#noun': 'n-dom', adj: 'a-bolshoy' }, 'neg')).toBe('Дом не большой.')
  })

  it('исп.: артикль глосса определяет род прил.: La casa es grande', () => {
    expect(es('t-np-adj', { 'np#noun': 'n-dom', adj: 'a-bolshoy' })).toBe('La casa es grande.')
    expect(es('t-np-adj', { 'np#noun': 'n-moloko', adj: 'a-vkusnyy' })).toBe('La leche es rica.')
  })

  it('с det: Эта школа новая', () => {
    expect(ru('t-np-adj', { 'np#noun': 'n-shkola', 'np#det': 'det-etot', adj: 'a-novyy' })).toBe('Эта школа новая.')
  })
})

describe('Шаблон «Я хороший» (t-pron-adj)', () => {
  it('согласование по местуимению: Я хороший / Она красивая', () => {
    expect(ru('t-pron-adj', { pron: 'p-ya', adj: 'a-khoroshiy' })).toBe('Я хороший.')
    expect(ru('t-pron-adj', { pron: 'p-ona', adj: 'a-krasivyy' })).toBe('Она красивая.')
  })

  it('исп.: Soy bueno / Ella es bonita', () => {
    expect(es('t-pron-adj', { pron: 'p-ya', adj: 'a-khoroshiy' })).toBe('Soy bueno.')
    expect(es('t-pron-adj', { pron: 'p-ona', adj: 'a-krasivyy' })).toBe('Ella es bonita.')
  })
})

describe('Шаблоны чисел и возраста', () => {
  it('мне пять лет / мне один год / мне два года', () => {
    expect(ru('t-age', { pron: 'p-ya', num: 'num-pyat' })).toBe('Мне пять лет.')
    expect(ru('t-age', { pron: 'p-ya', num: 'num-odin' })).toBe('Мне один год.')
    expect(ru('t-age', { pron: 'p-ya', num: 'num-dva' })).toBe('Мне два года.')
    expect(es('t-age', { pron: 'p-ya', num: 'num-pyat' })).toBe('Tengo cinco años.')
  })

  it('у меня два брата (род. ед.) / пять книг (род. мн.)', () => {
    expect(ru('t-num-have', { pron: 'p-ya', num: 'num-dva', 'np#noun': 'n-brat' })).toBe('У меня два брата.')
    expect(ru('t-num-have', { pron: 'p-ya', num: 'num-pyat', 'np#noun': 'n-kniga' })).toBe('У меня пять книг.')
    expect(ru('t-num-have', { pron: 'p-ya', num: 'num-odin', 'np#noun': 'n-kniga' })).toBe('У меня одна книга.')
  })
})

describe('Шаблон кафе (t-polite-cafe) и стоимости', () => {
  it('Дайте, пожалуйста, кофе/воду', () => {
    expect(ru('t-polite-cafe', { 'np#noun': 'n-kofe' })).toBe('Дайте, пожалуйста, кофе.')
    expect(ru('t-polite-cafe', { 'np#noun': 'n-voda' })).toBe('Дайте, пожалуйста, воду.')
    expect(es('t-polite-cafe', { 'np#noun': 'n-kofe' })).toBe('Deme un café, por favor.')
    expect(es('t-polite-cafe', { 'np#noun': 'n-voda' })).toBe('Deme agua, por favor.')
  })

  it('Сколько стоит + исп. ¿Cuánto cuesta?', () => {
    expect(ru('t-cost-q', { 'np#noun': 'n-kniga' }, 'qw')).toBe('Сколько стоит книга?')
    expect(es('t-cost-q', { 'np#noun': 'n-kniga' }, 'qw')).toBe('¿Cuánto cuesta el libro?')
  })
})

describe('Погода', () => {
  it('Сегодня холодно → Hoy hace frío', () => {
    expect(ru('t-weather-temp', { adv: 'adv-segodnya', x: 'adv-kholodno' })).toBe('Сегодня холодно.')
    expect(es('t-weather-temp', { adv: 'adv-segodnya', x: 'adv-kholodno' })).toBe('Hoy hace frío.')
  })

  it('Сегодня идёт дождь / дует ветер', () => {
    expect(ru('t-weather-precip', { adv: 'adv-segodnya', n: 'n-dozhd' })).toBe('Сегодня идёт дождь.')
    expect(ru('t-weather-precip', { adv: 'adv-segodnya', n: 'n-veter' })).toBe('Сегодня дует ветер.')
    expect(es('t-weather-precip', { adv: 'adv-segodnya', n: 'n-dozhd' })).toBe('Hoy está lloviendo.')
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
