// ============================================================
// test/unit/morphology.spec.ts — морфология фраз: падежи, род,
// число, спряжение, согласование числительных и артикли перевода.
// ============================================================

import { describe, expect, it } from 'vitest'
import { ALL_WORDS, getWord } from '../../shared/data/words'
import { countTemplate, gainsTemplate, sampleFill, templateReady, allTemplates } from '../../shared/phrases/engine'
import type { Fill, PhraseKind } from '../../shared/phrases/schema'

function fillOf(pairs: Record<string, string>): Fill {
  const fill: Fill = {}
  for (const [role, id] of Object.entries(pairs)) {
    // «objNum: 'pl'» — число именной оси (fill.objNumber)
    if (role.endsWith('Num')) fill[`${role.slice(0, -3)}Number`] = id as 'sg' | 'pl'
    else fill[role] = getWord(id)
  }
  return fill
}

function render(templateId: string, pairs: Record<string, string>, kind: PhraseKind = 'aff'): string {
  const t = allTemplates().find((x) => x.id === templateId)
  if (!t) throw new Error(`нет шаблона ${templateId}`)
  return t.render(fillOf(pairs), kind)
}

function es(templateId: string, pairs: Record<string, string>, kind: PhraseKind = 'aff'): string {
  const t = allTemplates().find((x) => x.id === templateId)
  if (!t) throw new Error(`нет шаблона ${templateId}`)
  return t.es(fillOf(pairs), kind)
}

const knownAll = new Set(ALL_WORDS.map((w) => w.id))

describe('Морфология: глагол + подлежащее', () => {
  it('«Я хочу́ ко́фе.» — лицо по местоимению, вин. = им. (неодуш.)', () => {
    expect(render('t-xochu', { subj: 'p-ya', verb: 'v-xotet', obj: 'n-kofe' })).toBe('Я хочу́ ко́фе.')
  })
  it('«Вы хоти́те во́ду?» — вежливое вы + вин. ж.р.', () => {
    expect(render('t-xochu', { subj: 'p-vy', verb: 'v-xotet', obj: 'n-voda' }, 'yesno')).toBe('Вы хоти́те во́ду?')
  })
  it('«Ты не хо́чешь сыр.» — не перед глаголом', () => {
    expect(render('t-xochu', { subj: 'p-ty', verb: 'v-xotet', obj: 'n-syr' }, 'neg')).toBe('Ты не хо́чешь сыр.')
  })
  it('«Он рабо́тает.» — 3-е лицо', () => {
    expect(render('t-ya-verb', { subj: 'p-on', verb: 'v-rabotat' })).toBe('Он рабо́тает.')
  })
  it('«Они́ живу́т.» — спряжение жить', () => {
    expect(render('t-ya-verb', { subj: 'p-oni', verb: 'v-zhit' })).toBe('Они́ живу́т.')
  })
  it('перевод: quiero/tienes — испанское спряжение по лицу', () => {
    expect(es('t-xochu', { subj: 'p-ya', verb: 'v-xotet', obj: 'n-kofe' })).toBe('Yo quiero un café.')
    expect(es('t-ya-verb', { subj: 'p-vy', verb: 'v-ponimat' }, 'yesno')).toBe('¿Usted entiende?')
    expect(es('t-ya-verb', { subj: 'p-oni', verb: 'v-zhit' })).toBe('Ellos viven.')
  })
})

describe('Морфология: У кого есть', () => {
  it('«У меня́ есть брат.» — родительный местоимения', () => {
    expect(render('t-u-menya-est', { poss: 'p-ya', obj: 'n-brat' })).toBe('У меня́ есть брат.')
  })
  it('«У меня́ нет воды́.» — род. падеж при отрицании', () => {
    expect(render('t-u-menya-est', { poss: 'p-ya', obj: 'n-voda' }, 'neg')).toBe('У меня́ нет воды́.')
  })
  it('«У вас есть меню́?» — несклоняемое ср.р.', () => {
    expect(render('t-u-menya-est', { poss: 'p-vy', obj: 'n-menyu' }, 'yesno')).toBe('У вас есть меню́?')
  })
  it('«У неё есть сестра́.»', () => {
    expect(render('t-u-menya-est', { poss: 'p-ona', obj: 'n-sestra' })).toBe('У неё есть сестра́.')
  })
  it('перевод: tengo/tiene + un hermano (счётное) / agua (неисчисл.)', () => {
    expect(es('t-u-menya-est', { poss: 'p-ya', obj: 'n-brat' })).toBe('Tengo un hermano.')
    expect(es('t-u-menya-est', { poss: 'p-ya', obj: 'n-voda' }, 'neg')).toBe('No tengo agua.')
    expect(es('t-u-menya-est', { poss: 'p-vy', obj: 'n-menyu' }, 'yesno')).toBe('¿Usted tiene menú?')
  })
})

describe('Морфология: числительные и падежи', () => {
  it('«Два ко́фе.» — род. ед.ч. несклоняемого', () => {
    expect(render('t-num', { num: 'num-dva', obj: 'n-kofe' })).toBe('Два ко́фе.')
  })
  it('«Одна́ вода́.» / «Одно́ молоко́» — род числительного', () => {
    expect(render('t-num', { num: 'num-odin', obj: 'n-voda' })).toBe('Одна́ вода́.')
    expect(render('t-num', { num: 'num-odin', obj: 'n-moloko' })).toBe('Одно́ молоко́.')
  })
  it('«Две сестры́.» — две для ж.р.', () => {
    expect(render('t-num', { num: 'num-dva', obj: 'n-sestra' })).toBe('Две сестры́.')
  })
  it('«Пять сыро́в.» — род. мн.ч. после 5', () => {
    expect(render('t-num', { num: 'num-pyat', obj: 'n-syr' })).toBe('Пять сыро́в.')
  })
  it('«Три яблока» — нет, «Три яйца́» — род. ед.ч. 2–4', () => {
    expect(render('t-num', { num: 'num-tri', obj: 'n-yaytso' })).toBe('Три яйца́.')
  })
  it('перевод: Dos cafés / Una agua / Cinco quesos', () => {
    expect(es('t-num', { num: 'num-dva', obj: 'n-kofe' })).toBe('Dos cafés.')
    expect(es('t-num', { num: 'num-odin', obj: 'n-voda' })).toBe('Una agua.')
    expect(es('t-num', { num: 'num-pyat', obj: 'n-syr' })).toBe('Cinco quesos.')
  })
})

describe('Морфология: вопросы', () => {
  it('«Ско́лько стои́т суп?» — ед.ч.', () => {
    expect(render('t-skolko-stoit', { obj: 'n-sup', objNum: 'sg' })).toBe('Ско́лько стои́т суп?')
  })
  it('«Ско́лько стоя́т магази́ны?» — мн.ч. + стоя́т', () => {
    expect(render('t-skolko-stoit', { obj: 'n-magazin', objNum: 'pl' })).toBe('Ско́лько стоя́т магази́ны?')
  })
  it('«Где метро́?» — несклоняемое, есть и в ед.ч.', () => {
    expect(render('t-gde', { obj: 'n-metro', objNum: 'sg' })).toBe('Где метро́?')
  })
  it('перевод: cuesta/cuestan + el/la/los/las по роду перевода', () => {
    expect(es('t-skolko-stoit', { obj: 'n-sup', objNum: 'sg' })).toBe('¿Cuánto cuesta la sopa?')
    expect(es('t-skolko-stoit', { obj: 'n-magazin', objNum: 'pl' })).toBe('¿Cuánto cuestan las tiendas?')
    expect(es('t-gde', { obj: 'n-metro', objNum: 'sg' })).toBe('¿Dónde está el metro?')
  })
  it('«Кто это?» / «Что это?»', () => {
    expect(render('t-kto-eto', { qw: 'q-kto' })).toBe('Кто это?')
    expect(render('t-kto-eto', { qw: 'q-chto' })).toBe('Что это?')
  })
})

describe('Морфология: люблю и кафе', () => {
  it('«Я люблю́ ко́фе.» + Me gusta el café', () => {
    expect(render('t-lyublyu', { subj: 'p-ya', verb: 'v-lyubit', obj: 'n-kofe' })).toBe('Я люблю́ ко́фе.')
    expect(es('t-lyublyu', { subj: 'p-ya', verb: 'v-lyubit', obj: 'n-kofe' })).toBe('Me gusta el café.')
  })
  it('«Дайте, пожа́луйста, во́ду.» + Déme agua, por favor.', () => {
    expect(render('t-davajte', { obj: 'n-voda' })).toBe('Дайте, пожа́луйста, во́ду.')
    expect(es('t-davajte', { obj: 'n-voda' })).toBe('Déme agua, por favor.')
  })
  it('«Мо́жно счёт?» + ¿Me da la cuenta?', () => {
    expect(render('t-davajte', { obj: 'n-schet' }, 'yesno')).toBe('Мо́жно счёт?')
    expect(es('t-davajte', { obj: 'n-schet' }, 'yesno')).toBe('¿Me da la cuenta?')
  })
})

describe('Движок: подсчёт и проекции', () => {
  it('все шаблоны готовы при полном словаре и дают фразы', () => {
    for (const t of allTemplates()) {
      expect(templateReady(t, knownAll), t.id).toBe(true)
      expect(countTemplate(t, knownAll), t.id).toBeGreaterThan(0)
    }
  })
  it('t-num: 10 чисел × счётные существительные × 1 вариант', () => {
    const t = allTemplates().find((x) => x.id === 't-num')
    expect(t).toBeTruthy()
    const count = countTemplate(t as never, knownAll)
    const poolSize = ALL_WORDS.filter((w) => w.pos === 'noun' && w.ruGen && w.ruGenPl && w.nounPlural && w.esPlural).length
    expect(count).toBe(10 * poolSize)
  })
  it('gainsTemplate: выучить num-desyat → +N фраз = размер пула существительных', () => {
    const t = allTemplates().find((x) => x.id === 't-num')
    const known = new Set([...knownAll].filter((id) => id !== 'num-desyat'))
    const gains = gainsTemplate(t as never, known)
    const poolSize = ALL_WORDS.filter((w) => w.pos === 'noun' && w.ruGen && w.ruGenPl && w.nounPlural && w.esPlural).length
    expect(gains.get('num-desyat')).toBe(poolSize)
  })
  it('sampleFill: заполнение только известными словами', () => {
    const t = allTemplates().find((x) => x.id === 't-xochu')
    const known = new Set(['v-xotet', 'p-ya', 'n-kofe', 'n-voda'])
    for (let i = 0; i < 30; i++) {
      const s = sampleFill(t as never, known)
      expect(s).toBeTruthy()
      const ids = Object.values(s?.fill ?? {})
        .filter((v): v is NonNullable<typeof v> => !!v && typeof v === 'object')
        .map((w) => w.id)
      for (const id of ids) expect(known.has(id), id).toBe(true)
    }
  })
})
