// Guía y teoría de lecciones (davai): estructura y consistencia
import { describe, expect, it } from 'vitest'
import { REFERENCE_TOPICS, getRefTopic } from '../../shared/data/reference'
import { LESSON_THEORY } from '../../shared/data/lesson-theory'
import { LESSONS } from '../../shared/data/lessons'

describe('guía: estructura', () => {
  it('los temas son únicos y tienen todos los campos', () => {
    const ids = REFERENCE_TOPICS.map((t) => t.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const t of REFERENCE_TOPICS) {
      expect(t.title.length, t.id).toBeGreaterThan(2)
      expect(t.titleRu.length, t.id).toBeGreaterThan(2)
      expect(t.summary.length, t.id).toBeGreaterThan(10)
      expect(t.blocks.length, t.id).toBeGreaterThan(0)
    }
  })

  it('las tablas no tienen cabeceras ni celdas vacías', () => {
    for (const t of REFERENCE_TOPICS) {
      for (const b of t.blocks) {
        if (b.kind !== 'table') continue
        expect(b.head.every((h) => h.length > 0), `${t.id}: cabecera`).toBe(true)
        expect(b.head.length, `${t.id}: ancho`).toBeGreaterThanOrEqual(2)
        for (const row of b.rows) {
          expect(row.length, `${t.id}: ancho de fila`).toBe(b.head.length)
          expect(row.every((c) => c.length > 0), `${t.id}: celda vacía «${row.join('|')}»`).toBe(true)
        }
      }
    }
  })

  it('los ejemplos son bilingües y sin restos de borrador', () => {
    const bad = ['TODO', 'XXX', '【', '前置']
    for (const t of REFERENCE_TOPICS) {
      for (const b of t.blocks) {
        if (b.kind !== 'examples') continue
        expect(b.items.length, t.id).toBeGreaterThan(0)
        for (const ex of b.items) {
          expect(ex.ru.length, t.id).toBeGreaterThan(2)
          expect(ex.es.length, t.id).toBeGreaterThan(2)
          for (const marker of bad) {
            expect(ex.ru.includes(marker), `${t.id}: ${ex.ru}`).toBe(false)
            expect(ex.es.includes(marker), `${t.id}: ${ex.es}`).toBe(false)
          }
        }
      }
    }
  })

  it('hay temas clave de A1 y A2', () => {
    const ids = REFERENCE_TOPICS.map((t) => t.id)
    for (const must of ['ref-sin-ser', 'ref-genero', 'ref-genitivo', 'ref-dativo', 'ref-imperativo']) {
      expect(ids, must).toContain(must)
    }
    for (const must of ['ref-pasado', 'ref-aspecto', 'ref-movimiento']) {
      expect(ids, must).toContain(must)
    }
    expect(getRefTopic('ref-genero')?.level).toBe('a1')
    expect(getRefTopic('ref-pasado')?.level).toBe('a2')
  })

  it('tres pasados (marcador): тема урока 84 с теорией (зеркало хвоста 7d171d6)', () => {
    const topic = getRefTopic('ref-tres-pasados')
    expect(topic).toBeDefined()
    expect(topic!.level).toBe('a2')
    expect(topic!.lesson).toBe(84)
    // тема ссылается на урок с теорией (инвариант mirror vamos 768d6d3)
    expect(LESSON_THEORY[84]?.points.length).toBeGreaterThan(0)
    // в теме есть маркеры урока: «на этой неделе» (perfecto) и «вчера»
    const cells = topic!.blocks.flatMap((b) => (b.kind === 'table' ? b.rows.flat() : []))
    expect(cells.some((c) => c.includes('на этой неделе'))).toBe(true)
    expect(cells.some((c) => c.includes('Descansé'))).toBe(true)
    expect(cells.some((c) => c.includes('Todavía no'))).toBe(true)
  })

  it('la ola B1 trae exactamente 13 chuletas de movimiento/aspecto/casos', () => {
    const b1 = REFERENCE_TOPICS.filter((t) => t.level === 'b1')
    expect(b1.length).toBe(13)
    const ids = b1.map((t) => t.id)
    // движение (5), виды (4), падежи (4)
    for (const must of [
      'ref-mov-idti',
      'ref-mov-ehat',
      'ref-mov-u',
      'ref-mov-za',
      'ref-mov-kuda',
      'ref-vid-pary',
      'ref-vid-es',
      'ref-vid-futuro',
      'ref-vid-plan',
      'ref-rod-mnogo',
      'ref-dat-komu',
      'ref-tvor-kem',
      'ref-cherez',
    ]) {
      expect(ids, must).toContain(must)
    }
    // la pestaña B1 aparece sola: hay temas con level 'b1' y todos los
    // niveles del curso están representados en la guía
    const levels = new Set(REFERENCE_TOPICS.map((t) => t.level))
    expect(levels.has('a1')).toBe(true)
    expect(levels.has('a2')).toBe(true)
    expect(levels.has('b1')).toBe(true)
  })

  it('los temas B1 apuntan a lecciones B1 con teoría', () => {
    for (const t of REFERENCE_TOPICS.filter((x) => x.level === 'b1')) {
      expect(t.lesson, t.id).toBeDefined()
      expect(t.lesson!, t.id).toBeGreaterThanOrEqual(85)
      expect(t.lesson!, t.id).toBeLessThanOrEqual(120)
      const lesson = LESSONS.find((l) => l.number === t.lesson)
      expect(lesson, `${t.id}: lección ${t.lesson} existe`).toBeDefined()
      expect(LESSON_THEORY[t.lesson!], `${t.id}: teoría`).toBeDefined()
    }
  })

  it('bloques timeline (зеркало vamos): темы видов подсвечивают свою часть шкалы', () => {
    const TENSE_IDS = new Set(['past-imp', 'past-perf', 'present', 'fut-perf', 'fut-imp'])
    // у тем про вид есть блок timeline с корректной подсветкой
    const withTimeline = REFERENCE_TOPICS.filter((t) =>
      t.blocks.some((b) => b.kind === 'timeline'),
    )
    for (const must of ['ref-vid-pary', 'ref-vid-es', 'ref-vid-futuro']) {
      expect(withTimeline.map((t) => t.id), must).toContain(must)
    }
    for (const t of withTimeline) {
      for (const b of t.blocks) {
        if (b.kind !== 'timeline') continue
        if (b.highlight !== undefined) {
          expect(b.highlight.length, t.id).toBeGreaterThan(0)
          for (const id of b.highlight) expect(TENSE_IDS.has(id), `${t.id}: ${id}`).toBe(true)
        }
      }
    }
  })
})

describe('guía: alfabeto y lectura', () => {
  const letters =
    getRefTopic('ref-alphabet')?.blocks.flatMap((b) => (b.kind === 'letters' ? b.items : [])) ?? []

  it('alfabeto ruso: 33 letras en orden canónico', () => {
    const expected = 'абвгдеёжзийклмнопрстуфхцчшщъыьэюя'.split('')
    expect(letters.map((l) => l.letter)).toEqual(expected)
    expect(letters.length).toBe(33)
  })

  it('cada letra tiene nombre, pista y ejemplo con audio', () => {
    for (const l of letters) {
      expect(l.name.length, l.letter).toBeGreaterThan(0)
      expect(l.hint.length, l.letter).toBeGreaterThan(0)
      expect(l.example.length, l.letter).toBeGreaterThan(1)
      // «нет = no», «юг = sur» — traducciones cortas válidas
      expect(l.exampleTr.length, l.letter).toBeGreaterThan(0)
    }
  })

  it('la «о» aislada se despliega como abreviatura «отец»: audio «О!» + ejemplo tónico', () => {
    const byLetter = new Map(letters.map((l) => [l.letter, l]))
    const o = byLetter.get('о')
    expect(o?.say).toBe('О!')
    // «окно» начиналось безударным «о» → «акно»: пример обязан начинаться [ó]
    expect(o?.example).toBe('остров')
    expect(o?.exampleTr).toBe('isla')
  })

  it('los temas de lectura van primero y en su nivel', () => {
    expect(REFERENCE_TOPICS[0].id).toBe('ref-alphabet')
    expect(getRefTopic('ref-letras')?.level).toBe('a1')
    expect(getRefTopic('ref-acentos')?.level).toBe('a1')
    expect(getRefTopic('ref-signos')?.level).toBe('a2')
  })
})

describe('guía: la ola B2 trae 10 chuletas (121–160)', () => {
  it('exactamente 10 temas de nivel b2, lessons 121–160 con teoría', () => {
    const b2 = REFERENCE_TOPICS.filter((t) => t.level === 'b2')
    expect(b2.length).toBe(10)
    const ids = b2.map((t) => t.id)
    for (const must of [
      'ref-esli-by', 'ref-naverno-uzhe', 'ref-konnektory', 'ref-verb-prep',
      'ref-nesmotrya', 'ref-k-srok', 'ref-deepr', 'ref-kosv-li',
      'ref-hot-by', 'ref-idiomy',
    ]) {
      expect(ids, must).toContain(must)
    }
    for (const t of b2) {
      expect(t.lesson, t.id).toBeGreaterThanOrEqual(121)
      expect(t.lesson, t.id).toBeLessThanOrEqual(160)
      const lesson = LESSONS.find((l) => l.number === t.lesson)
      expect(lesson, `${t.id}: lección ${t.lesson} existe`).toBeDefined()
      expect(LESSON_THEORY[t.lesson!], `${t.id}: teoría`).toBeDefined()
    }
  })

  it('contraste con el español: «если бы» no promete futuro (121 real, no plan)', () => {
    const topic = getRefTopic('ref-esli-by')
    expect(topic).toBeDefined()
    const text = JSON.stringify(topic!.blocks)
    expect(text).toContain('habría')
    // «если бы» — сослагательное, не реальное условие урока 96
    expect(text).toContain('Если бы я знал')
  })
})

describe('teoría de lecciones', () => {
  it('cubre todas las lecciones', () => {
    for (const l of LESSONS) {
      const th = LESSON_THEORY[l.number]
      expect(th, `lección ${l.number} sin teoría`).toBeDefined()
      expect(th!.points.length, `lección ${l.number}`).toBeGreaterThanOrEqual(2)
      for (const p of th!.points) {
        expect(p.length, `lección ${l.number}`).toBeGreaterThan(10)
        expect(p.includes('TODO')).toBe(false)
      }
    }
  })
})
