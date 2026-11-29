// ============================================================
// test/unit/transcription.spec.ts — практическая русская
// транскрипция для «¡Davai!» (редукция безударных гласных,
// оглушение/озвончение согласных, мягкость, йотация).
// Транскрипция показывается в приложении в [квадратных скобках].
// ============================================================

import { describe, expect, it } from 'vitest'
import { transcribeRu, transcribeWord } from '../../shared/phrases/transcription'
import { allTemplates } from '../../shared/phrases/templates'
import { sampleFill, countTemplate } from '../../shared/phrases/engine'
import { ALL_WORDS } from '../../shared/data/words'

describe('оглушение звонких согласных', () => {
  it('на конце слова', () => {
    expect(transcribeWord('дуб')).toBe('дуп')
    expect(transcribeWord('го́род')).toBe('го́рат')
    expect(transcribeWord('но́ж')).toBe('нош') // односложное — без метки ударения
    expect(transcribeWord('abc123')).toBe('') // не-кириллица не транскрибируется
  })

  it('перед глухими внутри слова', () => {
    expect(transcribeWord('ска́зка')).toBe('ска́ска')
    expect(transcribeWord('ло́жка')).toBe('ло́шка')
    expect(transcribeWord('за́втра')).toBe('за́фтра')
    expect(transcribeWord('вчера́')).toBe('фчʼира́') // в → ф, ч всегда мягкий, е без ударения → и
  })

  it('озвончение глухих перед звонкими («в» не озвончает)', () => {
    expect(transcribeWord('сде́лать')).toBe('здʼэ́латʼ') // ть на конце мягкое, л перед а твёрдое
    expect(transcribeWord('футбол')).toBe('фудбо́л') // ударение по последнему слогу
    expect(transcribeWord('о́тдых')).toBe('о́ддых') // тд → дд
    expect(transcribeWord('свой')).toBe('свой')
  })
})

describe('редукция безударных гласных', () => {
  it('аканье: о/а без ударения → [а]', () => {
    expect(transcribeWord('молоко́')).toBe('малако́')
    expect(transcribeWord('до́ма')).toBe('до́ма')
    expect(transcribeWord('спаси́бо')).toBe('спасʼи́ба') // с мягкое перед и
  })

  it('иканье: е/я без ударения → [и], после ж/ш/ц → [ы]', () => {
    expect(transcribeRu('у меня́')).toBe('у мʼинʼа́') // м мягкое перед е
    expect(transcribeWord('жена́')).toBe('жына́')
    expect(transcribeWord('жи́рный')).toBe('жы́рный')
  })

  it('нет ударения во вводе — берём из словаря/эвристики', () => {
    // «привет» — фраза-формула с ruAccent в словаре: ударение на е
    expect(transcribeWord('привет')).toContain('э')
  })
})

describe('мягкость и йотация', () => {
  it('мягкие согласные помечены ʼ', () => {
    expect(transcribeWord('нет')).toBe('нʼэт')
    expect(transcribeWord('ночь')).toBe('ночʼ')
    expect(transcribeWord('де́вушка')).toBe('дʼэ́вушка')
  })

  it('йотация: е/ё/ю/я в начале слова и после гласных', () => {
    expect(transcribeWord('юг')).toBe('йук')
    expect(transcribeWord('моё')).toBe('майо́')
    expect(transcribeWord('игра́')).toBe('игра́') // а в начале без йота
    expect(transcribeWord('э́та')).toBe('э́та')   // э в начале без йота
  })
})

describe('частные правила', () => {
  it('-тся/-ться → [ца]', () => {
    expect(transcribeWord('учи́ться')).toBe('учʼи́ца')
    expect(transcribeWord('учи́тся')).toBe('учʼи́ца')
  })

  it('окончания -ого/-его', () => {
    expect(transcribeWord('кра́сного')).toBe('кра́снава')
    expect(transcribeWord('всего́')).toBe('фсʼиво́') // с мягкое перед и
    expect(transcribeWord('моего́')).toBe('майиво́')
    expect(transcribeWord('мно́го')).toBe('мно́га') // ударное о — г сохраняется
  })

  it('гк → [хк], немые сочетания', () => {
    expect(transcribeWord('лёгкий')).toBe('лʼо́хкʼий') // ё = ударное [о]
    expect(transcribeWord('со́лнце')).toBe('со́нцы')
    expect(transcribeWord('чувство')).toContain('ств') // ударение словарём не задано — не проверяем
  })

  it('частные слова', () => {
    expect(transcribeWord('что')).toBe('што')
    expect(transcribeWord('конечно')).toBe('канэ́шна')
    expect(transcribeRu('Что э́то?')).toBe('што э́та')
  })
})

describe('фразы', () => {
  it('клитики сливаются со следующим словом', () => {
    expect(transcribeRu('с бра́том')).toBe('збра́там')
    expect(transcribeRu('от дру́га')).toBe('аддру́га')
    expect(transcribeRu('к де́вушке')).toBe('гдʼэ́вушкʼи') // финальное е без ударения → и
  })

  it('фраза целиком: пунктуация отбрасывается', () => {
    expect(transcribeRu('Нет, не хочу́.')).toBe('нʼэт нʼи хачʼу́')
  })

  it('не-кириллица не транскрибируется', () => {
    expect(transcribeRu('hola')).toBe('')
    expect(transcribeWord('hello')).toBe('')
    expect(transcribeRu('мérida 123')).toBe('м') // остаются только кириллические буквы
  })
})

describe('инвариант: любая фраза шаблона транскрибируется', () => {
  it('все ответы шаблонов дают непустую транскрипцию из кириллицы', () => {
    const known = new Set(ALL_WORDS.map((w) => w.id))
    const templates = allTemplates().filter((t) => countTemplate(t, known) > 0)
    expect(templates.length).toBeGreaterThan(0)
    let checked = 0
    for (const t of templates) {
      let fills = 0
      for (let attempt = 0; attempt < 10 && fills < 2; attempt++) {
        const fill = sampleFill(t, known, Math.random)
        if (!fill) continue
        fills++
        for (const variant of t.variants) {
          const ru = t.render(fill, variant)
          const tr = transcribeRu(ru)
          expect(tr.length, `«${ru}» (${t.id}/${variant}) → пустая транскрипция`).toBeGreaterThan(0)
          expect(
            /^[\u0301а-яʼ ,!?-]*$/u.test(tr),
            `«${ru}» → «${tr}»: посторонние символы`,
          ).toBe(true)
          checked++
        }
      }
    }
    expect(checked).toBeGreaterThan(20)
  })
})
