// ============================================================
// test/unit/prepositions.spec.ts — регрессия аудита предлогов
// (соответствие RU ↔ ES):
// — «в/на» для направления и локатива: «на парк», «в вокзал»,
//   «в улице», «в заправке», «в фирме», «в море» — нет;
// — идиоматические локативы «-у́»: на мосту́, в саду́, на углу́;
// — пустые места: «иду в место», «буду в стране» — нет;
// — «с + творительный» ↔ «con»: шаблон t-hablar-con;
// — морфология: человек/ребёнок/отец (беглая, отцОм).
// ============================================================
import { describe, expect, it } from 'vitest'
import { allTemplates } from '../../shared/phrases/templates'
import { countTemplate, enumerateTemplate } from '../../shared/phrases/engine'
import { getWord, ALL_WORDS } from '../../shared/data/words'
import { ruNounForm } from '../../shared/phrases/ru-morph'

const KNOWN = new Set(ALL_WORDS.map((w) => w.id))

/** Уникальные русские фразы шаблона (местоимения нормализованы в «Я») */
function allRu(templateId: string): string[] {
  const t = allTemplates().find((x) => x.id === templateId)
  if (!t) throw new Error(`нет шаблона ${templateId}`)
  const total = countTemplate(t, KNOWN)
  const seen = new Set<string>()
  for (const p of enumerateTemplate(t, KNOWN, 0, total).phrases) {
    seen.add(p.ru.replace(/^(Я|Ты|Он|Она|Мы|Вы|Они)\s*/, 'Я '))
  }
  return [...seen]
}

/** Пары RU ↔ ES шаблона */
function allPairs(templateId: string): { ru: string; es: string }[] {
  const t = allTemplates().find((x) => x.id === templateId)
  if (!t) throw new Error(`нет шаблона ${templateId}`)
  const total = countTemplate(t, KNOWN)
  return enumerateTemplate(t, KNOWN, 0, total).phrases.map((p) => ({ ru: p.ru, es: p.es }))
}

describe('Аудит предлогов: направление «иду …»', () => {
  const ru = allRu('t-go-to')

  it('идиоматическое «на»: на работу/вокзал/завод/почту/остров/море/фирму', () => {
    for (const s of ['Я иду на работу', 'Я иду на вокзал', 'Я иду на завод', 'Я иду на почту', 'Я иду на остров', 'Я еду на море', 'Я еду на фирму', 'Я иду на площадь', 'Я еду в горы']) {
      expect(ru).toContain(s)
    }
  })

  it('регулярное «в»: в парк (не «на парк»), в магазин, в школу', () => {
    expect(ru).toContain('Я иду в парк')
    for (const s of ru) {
      expect(/(?:иду|едешь|идёт|едем|едут) на (?:парк|магазин|школу|город)/.test(s), s).toBe(false)
    }
  })

  it('двойного предлога и пустых мест нет: «в вокзал», «в место», «в страну»', () => {
    for (const s of ru) {
      expect(/(?:иду|едешь|идёт|едем|едут) в (?:вокзал|завод|почту|мост|остров|заправку|фирму|море|реку|озеро|место|страну|гору)/.test(s), s).toBe(false)
    }
  })
})

describe('Аудит предлогов: локатив «живу/работаю/буду …»', () => {
  it('t-verb-place: «на улице», «на работе»; «в улице», «в работе» нет', () => {
    const ru = allRu('t-verb-place')
    expect(ru).toContain('Я живу на улице')
    expect(ru).toContain('Я живу дома')
    for (const s of ru) {
      expect(/(?:живу|работаю) в (?:улице|работе)/.test(s), s).toBe(false)
    }
  })

  it('t-fut-place: «на заправке», «на фирме», «в море» нет', () => {
    const ru = allRu('t-fut-place')
    for (const s of ru) {
      expect(/буду в (?:заправке|фирме|море|реке|озере|месте|стране|мосте|саде|лесе|угле)/.test(s), s).toBe(false)
      expect(/буду на (?:парке|магазин|школ)/.test(s), s).toBe(false)
    }
    expect(ru).toContain('Сегодня вечером я буду на заправке')
    expect(ru).toContain('Сегодня вечером я буду на фирме')
    expect(ru).toContain('Сегодня вечером я буду на море')
    expect(ru).toContain('Сегодня вечером я буду в комнате')
  })

  it('идиоматические локативы «-у́»: на мосту́, в саду́, на углу́, в лесу́, в гора́х', () => {
    const ru = allRu('t-fut-place')
    expect(ru).toContain('Сегодня вечером я буду на мосту́')
    expect(ru).toContain('Сегодня вечером я буду в саду́')
    expect(ru).toContain('Сегодня вечером я буду на углу́')
    expect(ru).toContain('Сегодня вечером я буду в лесу́')
    expect(ru).toContain('Сегодня вечером я буду в гора́х')
  })
})

describe('Аудит предлогов: «с + творительный» ↔ «con»', () => {
  it('t-hablar-con: «Я говорю с мамой» ↔ «Hablo con mamá»', () => {
    const pairs = allPairs('t-hablar-con')
    expect(pairs.some((p) => p.ru === 'Я говорю с мамой' && p.es === 'Hablo con mamá')).toBe(true)
    expect(pairs.some((p) => p.ru === 'Я говорю с твоей мамой' && p.es === 'Hablo con tu mamá')).toBe(true)
    expect(pairs.some((p) => p.ru === 'Я не говорю с папой' && p.es === 'No hablo con papá')).toBe(true)
  })

  it('без артикля при «обращении»: «Hablo con la mamá» нет', () => {
    for (const p of allPairs('t-hablar-con')) {
      expect(/con (?:la |el |los |las )/.test(p.es), p.es).toBe(false)
    }
  })
})

describe('Аудит предлогов: морфология форм для фраз', () => {
  it('беглая гласная: человека, ребёнка, подарка («челова/ребёна» нет)', () => {
    expect(ruNounForm(getWord('n-chelovek'), 'acc', 'sg')).toBe('человека')
    expect(ruNounForm(getWord('n-chelovek'), 'instr', 'sg')).toBe('человеком')
    expect(ruNounForm(getWord('n-rebenok'), 'acc', 'sg')).toBe('ребёнка')
    expect(ruNounForm(getWord('n-rebenok'), 'instr', 'sg')).toBe('ребёнком')
    expect(ruNounForm(getWord('n-podarok'), 'gen', 'sg')).toBe('подарка')
    expect(ruNounForm(getWord('n-botinok'), 'gen', 'sg')).toBe('ботинка')
  })

  it('«-ец» и «отец»: кубинцем, но отцОм (ударное окончание)', () => {
    expect(ruNounForm(getWord('n-kubinets'), 'instr', 'sg')).toBe('кубинцем')
    expect(ruNounForm(getWord('n-otets'), 'instr', 'sg')).toBe('отцом')
    expect(ruNounForm(getWord('n-otets'), 'acc', 'sg')).toBe('отца')
    expect(ruNounForm(getWord('n-mesyats'), 'instr', 'sg')).toBe('месяцем')
  })
})
