// Nueva gramática en el generador de frases (davai, espejo de vamos):
// imperativo ruso (frases de rescate) y complemento directo-pronombre
// (его/её/их → lo/la/los). Comprueba renders, traducción y enumeración
import { describe, expect, it } from 'vitest'
import { allTemplates } from '../../shared/phrases/templates'
import { walkFills, templateReady } from '../../shared/phrases/engine'
import { ALL_WORDS } from '../../shared/data/words/index'

const KNOWN = new Set(ALL_WORDS.map((w) => w.id))

function tpl(id: string) {
  const t = allTemplates().find((x) => x.id === id)
  expect(t, `plantilla ${id} no encontrada`).toBeDefined()
  return t!
}

/** Todas las parejas «ru ⇄ es» de la plantilla */
function pairs(id: string, maxLeaves = 50_000): Array<{ kind: string; ru: string; es: string }> {
  const t = tpl(id)
  const out: Array<{ kind: string; ru: string; es: string }> = []
  walkFills(t, KNOWN, (fill, kind) => {
    out.push({ kind, ru: t.render(fill, kind), es: t.es(fill, kind) })
  }, { maxLeaves })
  return out
}

describe('imperativo ruso', () => {
  it('t-imper-bare: «Смотри.» / «Mira.», «Читай.» / «Lee.»', () => {
    const ps = pairs('t-imper-bare')
    expect(ps.length).toBeGreaterThanOrEqual(4)
    const ru = new Set(ps.map((p) => p.ru))
    for (const must of ['Смотри́', 'Слу́шай', 'Чита́й', 'Говори́']) expect(ru, must).toContain(must)
    const es = new Set(ps.map((p) => p.es))
    for (const must of ['Mira', 'Escucha', 'Lee', 'Habla']) expect(es, must).toContain(must)
  })

  it('t-imper-place: «Смотри сюда.» / «Mira aquí.», запрет «Не ходи сюда.» / «No vengas aquí.»', () => {
    const ps = pairs('t-imper-place')
    const byRu = (s: string) => ps.find((p) => p.ru === s)
    const mira = byRu('Смотри́ сюда')
    expect(mira).toBeDefined()
    expect(mira!.es).toBe('Mira aquí')
    const ven = byRu('Иди́ сюда')
    expect(ven).toBeDefined()
    expect(ven!.es).toBe('Ven aquí')
    const noVen = byRu('Не ходи́ сюда')
    expect(noVen).toBeDefined()
    expect(noVen!.es).toBe('No vengas aquí')
    const noMira = byRu('Не смотри́ сюда')
    expect(noMira).toBeDefined()
    expect(noMira!.es).toBe('No mires aquí')
    // el imperativo no lleva punto final (зеркало vamos: повествовательные
    // фразы без точки, «!»/«?» не задеты)
    for (const p of ps) expect(p.ru.endsWith('.'), p.ru).toBe(false)
  })
})

describe('complemento directo: его/её/их', () => {
  it('t-pron-obj: «Я люблю его.» / «Lo quiero.» — y la negación «Я его не люблю.»', () => {
    const ps = pairs('t-pron-obj')
    expect(ps.length).toBeGreaterThan(20)
    const aff = ps.find((p) => p.ru === 'Я люблю его' && p.kind === 'aff')
    expect(aff).toBeDefined()
    expect(aff!.es).toBe('Lo quiero')
    const neg = ps.find((p) => p.ru === 'Я его не люблю' && p.kind === 'neg')
    expect(neg).toBeDefined()
    expect(neg!.es).toBe('No lo quiero')
    const ella = ps.find((p) => p.ru === 'Я слушаю её' && p.kind === 'aff')
    expect(ella).toBeDefined()
    expect(ella!.es).toBe('La escucho')
    const q = ps.find((p) => p.kind === 'yesno' && p.ru === 'Ты любишь его?')
    expect(q).toBeDefined()
    expect(q!.es).toBe('¿Lo quieres?')
    // el acusativo va tras el verbo en afirmación, antes de «не» en negación
    for (const p of ps.filter((x) => x.kind === 'neg')) {
      expect(p.ru).toMatch(/(его|её|их) не \S+$/)
    }
    for (const p of ps.filter((x) => x.kind === 'aff')) {
      expect(p.ru).toMatch(/ \S+ (его|её|их)$/)
    }
  })

  it('t-pron-nadie: «Я никого не знаю.» / «No conozco a nadie.»', () => {
    const ps = pairs('t-pron-nadie')
    const ya = ps.find((p) => p.ru === 'Я никого не знаю')
    expect(ya).toBeDefined()
    expect(ya!.es).toBe('No conozco a nadie')
    // solo negaciones
    for (const p of ps) {
      expect(p.ru).toContain('никого не ')
      expect(p.es.toLowerCase()).toContain('no ')
      expect(p.es).toContain(' a nadie')
    }
  })

  it('las plantillas nuevas están activas y entran en la enumeración', () => {
    for (const id of ['t-imper-bare', 't-imper-place', 't-pron-obj', 't-pron-nadie']) {
      const t = tpl(id)
      expect(templateReady(t, KNOWN), id).toBe(true)
    }
  })
})
