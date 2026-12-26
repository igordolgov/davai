// ============================================================
// test/unit/conj.spec.ts — дрилл спряжений «Conjugaciones» (kind
// 'conj', зеркало vamos-конж, по мотивам Conjugato): оси и гейты
// курса davai, формы совпадают с фразовой морфологией (ruVerbPast —
// включая нерегулярные шёл/мог и возвратные), упражнение и его
// запись в статистику осей, целевая сессия ?pool=conj-weak.
// Показ — ВСЁ русское с ударением (запрос пользователя):
// варианты «выбрать», пояснение, прошедшее (правило слога
// инфинитива + исключения писала́/берегла́/могла́).
// ============================================================

import { describe, expect, it } from 'vitest'
import { emptyProgress, type Progress } from '../../shared/types'
import {
  CONJ_AXES,
  CONJ_PAST_PRONOUNS,
  CONJ_PRONOUNS,
  conjAxesFor,
  conjEsGloss,
  conjExercise,
  conjForm,
  conjFormAccent,
  conjCrossPerson,
  conjPastAccent,
  conjSpeechText,
  conjVerbSupports,
  conjVerbsForAxis,
} from '../../shared/conj'
import { makeExercise, recordAnswer, rebuildConjExercise, sessionLength, type Exercise } from '../../shared/practice'
import { conjAxisStats, weakConjAxes } from '../../shared/stats'
import { mergeProgress } from '../../app/composables/useProgress'
import { ALL_WORDS, getWord } from '../../shared/data/words'
import { LESSONS } from '../../shared/data/lessons'
import { ruVerbPast } from '../../shared/phrases/ru-morph'

const rand = () => 0.42 // детерминированный «жребий» для упражнений

/** Прогресс, где все слова до maxLesson «встречались» */
function touchedUpTo(maxLesson: number): Progress {
  const p = emptyProgress()
  for (const w of ALL_WORDS.filter((w) => w.lesson <= maxLesson)) {
    p.words[w.id] = { correct: 1, wrong: 0 }
  }
  return p
}

describe('оси и гейты дрилла', () => {
  it('каждая ось имеет гейт-урок, оси отсортированы по гейтам', () => {
    for (const a of CONJ_AXES) expect(a.gate).toBeGreaterThan(0)
    const gates = CONJ_AXES.map((a) => a.gate)
    expect([...gates].sort((x, y) => x - y)).toEqual(gates)
  })

  it('гейты — по курсу: presente 8, imperativo tú 14, pasado 15, imperativo usted 33', () => {
    expect(CONJ_AXES.map((a) => a.id)).toEqual(['present', 'impT', 'past', 'impVy'])
    expect(CONJ_AXES.map((a) => a.gate)).toEqual([8, 14, 15, 33])
  })

  it('A1 (уроки 1–14): presente и imperativo tú, pasado/usted ещё закрыты', () => {
    const axes = conjAxesFor(14).map((a) => a.id)
    expect(axes).toContain('present')
    expect(axes).toContain('impT')
    expect(axes).not.toContain('past')
    expect(axes).not.toContain('impVy')
  })

  it('весь курс: все четыре оси открыты', () => {
    const axes = conjAxesFor(LESSONS.length).map((a) => a.id)
    expect(axes).toEqual(['present', 'impT', 'past', 'impVy'])
  })
})

describe('формы совпадают с хелперами курса (ru-morph.ts)', () => {
  it('present: хранимые forms (работаю/живёшь), все шесть лиц', () => {
    const v = getWord('v-rabotat')
    expect(conjForm(v, 'present', '1s')).toBe('работаю')
    expect(conjForm(v, 'present', '2s')).toBe('работаешь')
    expect(conjForm(v, 'present', '2p')).toBe('работаете')
    expect(conjForm(getWord('v-zhit'), 'present', '2s')).toBe('живёшь')
  })

  it('у совершенных видов forms — будущее (скажу/скажешь)', () => {
    const v = getWord('v-skazat')
    expect(v.verb?.aspect).toBe('perf')
    expect(conjForm(v, 'present', '1s')).toBe('скажу')
    expect(conjForm(v, 'present', '2s')).toBe('скажешь')
  })

  it('past: морфология (работал/работала/работали) — тот же код, что во фразах', () => {
    const v = getWord('v-rabotat')
    for (const [p, g, n] of [['past-m', 'm', 'sg'], ['past-f', 'f', 'sg'], ['past-pl', 'm', 'pl']] as const) {
      expect(conjForm(v, 'past', p)).toBe(ruVerbPast(v, g, n))
    }
    expect(conjForm(v, 'past', 'past-m')).toBe('работал')
    expect(conjForm(v, 'past', 'past-f')).toBe('работала')
    expect(conjForm(v, 'past', 'past-pl')).toBe('работали')
  })

  it('past: нерегулярные — из данных (шёл/шла/шли, мог/могла, ел)', () => {
    const idti = getWord('v-idti')
    expect(conjForm(idti, 'past', 'past-m')).toBe('шёл')
    expect(conjForm(idti, 'past', 'past-f')).toBe('шла')
    expect(conjForm(idti, 'past', 'past-pl')).toBe('шли')
    expect(conjForm(getWord('v-moch'), 'past', 'past-f')).toBe('могла')
    expect(conjForm(getWord('v-est'), 'past', 'past-m')).toBe('ел')
  })

  it('past: возвратные на -ться — смеялся/смеялась/смеялись (без «смеятьсял»)', () => {
    const refl = ALL_WORDS.find((w) => w.pos === 'verb' && w.ru === 'улыбаться')
    expect(refl).toBeDefined()
    expect(conjForm(refl!, 'past', 'past-m')).toBe('улыбался')
    expect(conjForm(refl!, 'past', 'past-f')).toBe('улыбалась')
    expect(conjForm(refl!, 'past', 'past-pl')).toBe('улыбались')
  })

  it('императивные оси — только хранимые формы с ударением (чита́й/чита́йте)', () => {
    const v = getWord('v-chitat')
    expect(conjForm(v, 'impT')).toBe('чита́й')
    expect(conjForm(v, 'impVy')).toBe('чита́йте')
    expect(conjFormAccent(v, 'impT')).toBe('чита́й')
    // показ present — formsAccent с ударением
    expect(conjFormAccent(getWord('v-rabotat'), 'present', '1s')).toBe('рабо́таю')
    // у глагола без императива в данных ось не даётся
    const noImp = ALL_WORDS.find((w) => w.pos === 'verb' && w.verb && !w.verb.impT)
    expect(noImp).toBeDefined()
    expect(conjVerbSupports(noImp!, 'impT')).toBe(false)
    expect(conjVerbSupports(noImp!, 'present')).toBe(true)
    expect(conjVerbSupports(noImp!, 'past')).toBe(true)
  })
})

describe('пулы осей', () => {
  const source = ALL_WORDS.filter((w) => w.lesson <= LESSONS.length)

  it('только глаголы; presente/pasado — весь словарь, императивы — хранимые', () => {
    const present = conjVerbsForAxis(source, 'present')
    expect(present.length).toBeGreaterThan(0)
    for (const w of present) expect(w.pos).toBe('verb')
    const past = conjVerbsForAxis(source, 'past')
    // прошедшее строит морфология — пул тот же, что у presente
    expect(past.length).toBe(present.length)
    const impT = conjVerbsForAxis(source, 'impT')
    const impVy = conjVerbsForAxis(source, 'impVy')
    expect(impT.length).toBeGreaterThan(0)
    expect(impT.length).toBeLessThan(present.length)
    for (const w of impT) expect(w.verb?.impT).toBeTruthy()
    for (const w of impVy) expect(w.verb?.impVy).toBeTruthy()
  })
})

describe('упражнение conjExercise', () => {
  it('type: промпт — инфинитив с ударением + глосс, ответ — форма', () => {
    const ex = conjExercise(getWord('v-rabotat'), 'present', rand, 'type', ['present'], [], '1s')
    expect(ex).not.toBeNull()
    expect(ex!.kind).toBe('conj')
    expect(ex!.questionRu).toBe('рабо́тать')
    expect(ex!.questionEs).toBe('trabajar')
    expect(ex!.conjAxis).toBe('present')
    expect(ex!.conjPerson).toBe('1s')
    expect(ex!.typeAnswer).toBe('работаю')
    expect(ex!.answerRu).toBe('рабо́таю')
    expect(ex!.wordIds).toEqual(['v-rabotat'])
    // пояснение: испанский перевод формы С ПОДЛЕЖАЩИМ из esForms
    // (зеркало vamos d927c68: внизу «usted gana — Вы выигрываете»;
    // полная русская фраза «ты работаешь» — жирная строка карточки)
    expect(ex!.explanation).toBe('yo trabajo')
    expect(ex!.conjFuture).toBeUndefined()
  })

  it('explanation — испанский перевод с подлежащим по лицу (зеркало vamos d927c68)', () => {
    const fixed = (p: string) =>
      conjExercise(getWord('v-rabotat'), 'present', rand, 'type', ['present'], [], p as never)
    // «вы» (2p) → ustedes + форма мн.ч. из esForms, «он/она» → él/ella
    expect(fixed('2s')!.explanation).toBe('tú trabajas')
    expect(fixed('3s')!.explanation).toBe('él/ella trabaja')
    expect(fixed('1p')!.explanation).toBe('nosotros trabajamos')
    expect(fixed('2p')!.explanation).toBe('ustedes trabajan')
    // императивы — глосс уже с лицом, подлежащего нет
    expect(conjExercise(getWord('v-chitat'), 'impT', rand, 'type')!.explanation).toBe('lee')
    expect(conjExercise(getWord('v-chitat'), 'impVy', rand, 'type')!.explanation).toBe('lea')
  })

  it('лицо выбирается ДО формы: фиксированное лицо даёт свою форму', () => {
    for (const p of ['1s', '2s', '3s', '1p', '2p', '3p'] as const) {
      const ex = conjExercise(getWord('v-rabotat'), 'present', rand, 'type', ['present'], [], p)
      expect(ex!.conjPerson).toBe(p)
      expect(ex!.typeAnswer).toBe(getWord('v-rabotat').verb!.forms[p])
    }
  })

  it('у совершенных видов упражнение помечено conjFuture', () => {
    const ex = conjExercise(getWord('v-skazat'), 'present', rand, 'type', ['present'], [], '1s')
    expect(ex!.conjFuture).toBe(true)
    expect(ex!.typeAnswer).toBe('скажу')
  })

  it('императивные оси — форма одна, лица нет', () => {
    const ex = conjExercise(getWord('v-chitat'), 'impT', rand, 'type')
    expect(ex!.conjPerson).toBeUndefined()
    expect(ex!.typeAnswer).toBe('чита́й')
    const vy = conjExercise(getWord('v-chitat'), 'impVy', rand, 'type')
    expect(vy!.conjPerson).toBeUndefined()
    expect(vy!.typeAnswer).toBe('чита́йте')
  })

  it('прошедшее: лицо — род (past-f → работала), глосс — indefinido с подлежащим', () => {
    const ex = conjExercise(getWord('v-rabotat'), 'past', rand, 'type', ['past'], [], 'past-f')
    expect(ex!.conjPerson).toBe('past-f')
    expect(ex!.typeAnswer).toBe('работала')
    // Глосс прошедшего — indefinido, как в шаблонах уроков 15–17
    // («Ayer trabajé»), с родовым подлежащим: «ella trabajó»
    // (зеркало.fix vamos 04cf72f: раньше объяснения не было вовсе)
    expect(ex!.explanation).toBe('ella trabajó')
    // мужской род: «él trabajó», мн.ч.: «ellos trabajaron»
    expect(conjExercise(getWord('v-rabotat'), 'past', rand, 'type', ['past'], [], 'past-m')!.explanation).toBe('él trabajó')
    expect(conjExercise(getWord('v-rabotat'), 'past', rand, 'type', ['past'], [], 'past-pl')!.explanation).toBe('ellos trabajaron')
    // неправильный indefinido глосса не противоречит фразам: leer
    expect(conjEsGloss(getWord('v-chitat'), 'past', 'past-m')).toBe('leyó')
    expect(conjEsGloss(getWord('v-chitat'), 'past', 'past-pl')).toBe('leyeron')
  })

  it('choice: 4 варианта из того же глагола, отметки объясняют промах', () => {
    const pool = conjVerbsForAxis(ALL_WORDS, 'present')
    const ex = conjExercise(
      getWord('v-rabotat'), 'present', rand, 'choice',
      ['present', 'past'], pool.filter((w) => w.id !== 'v-rabotat'), '2s',
    )
    expect(ex!.options.length).toBe(4)
    // ответ в вариантах — с ударением (показ дрилла весь меткованный)
    expect(ex!.options[ex!.answerIndex]).toBe('рабо́таешь')
    expect(ex!.explanation).toBe('tú trabajas')
    // дистракторы: другие лица present и прошедшее того же глагола
    for (const o of ex!.options) {
      expect(o).not.toBe('')
    }
    expect(Object.keys(ex!.optionNotes ?? {}).length).toBeGreaterThan(0)
    for (const note of Object.values(ex!.optionNotes ?? {})) {
      expect(note.startsWith('es la forma de «') || note.startsWith('es ')).toBe(true)
    }
  })

  it('choice у глагола без императива на императивной оси — откат на ввод', () => {
    const noImp = ALL_WORDS.find((w) => w.pos === 'verb' && w.verb && !w.verb.impT)!
    const ex = conjExercise(noImp, 'impT', rand, 'choice', ['present', 'impT'], [])
    // формы нет вовсе — упражнение не собирается
    expect(ex).toBeNull()
  })

  it('choice на императивной оси: добивка формами других глаголов той же оси', () => {
    const pool = conjVerbsForAxis(ALL_WORDS, 'impT')
    expect(pool.length).toBeGreaterThan(1)
    const ex = conjExercise(
      getWord('v-chitat'), 'impT', rand, 'choice',
      ['present', 'impT'], pool.filter((w) => w.id !== 'v-chitat'),
    )
    expect(ex!.options.length).toBe(4)
    expect(ex!.options[ex!.answerIndex]).toBe('чита́й')
  })

  it('мало дистракторов — честный откат на ввод: options пуст, conjMode понижается до type', () => {
    // один глагол, одна ось, никаких otherVerbs и доноров — собирать
    // не из чего; прежний код оставлял conjMode='choice' с пустыми
    // вариантами — заголовок обещал «Elige…» над полем ввода (баг
    // скриншота пользователя)
    const ex = conjExercise(getWord('v-chitat'), 'impT', rand, 'choice', ['impT'], [])
    expect(ex!.options.length).toBe(0)
    expect(ex!.conjMode).toBe('type')
    // императивы хранятся с ударением — typeAnswer их сохраняет (normalizeTyped
    // ввода их не различает), как у всех type-упражнений дрилла
    expect(ex!.typeAnswer).toBe('чита́й')
  })

  it('императивная ось без других глаголов: доноры-лица presente дают 3 дистрактора (регрессия скриншота: говори́ть · Imperativo tú)', () => {
    // реализм сессии: «мешок без возврата» исчерпал impT-глаголы
    // (otherVerbs пуст), из осей доступен только presente (урок 8 —
    // раньше императива 14) — прежде получался один дистрактор (форма
    // 2s) и «выбрать» срывалось на ввод с заголовком «Elige…»
    for (let i = 0; i < 20; i++) {
      const ex = conjExercise(getWord('v-govorit'), 'impT', Math.random, 'choice', ['present', 'impT'], [])
      expect(ex!.conjMode).toBe('choice')
      expect(ex!.options.length).toBe(4)
      expect(ex!.options[ex!.answerIndex]).toBe('говори́')
      expect(new Set(ex!.options.map((o) => o.toLowerCase())).size).toBe(4)
      // дистракторы — формы presente того же глагола (говорю́/говори́шь/
      // говоря́т…), у каждого — пояснение «что это на самом деле»
      for (const o of ex!.options) {
        if (o === 'говори́') continue
        expect(ex!.optionNotes?.[o]).toMatch(/^es /)
      }
    }
  })
})

describe('ударения в показе дрилла (запрос пользователя)', () => {
  const ACC = '\u0301'
  it('прошедшее по правилу транскрипции: тот же слог, что в инфинитиве', () => {
    const v = getWord('v-rabotat') // рабо́тать → рабо́тал/рабо́тала/рабо́тали
    expect(conjPastAccent(v, 'работал', 'past-m')).toBe('рабо' + ACC + 'тал')
    expect(conjPastAccent(v, 'работала', 'past-f')).toBe('рабо' + ACC + 'тала')
    expect(conjPastAccent(v, 'работали', 'past-pl')).toBe('рабо' + ACC + 'тали')
    // -ить с ударением на конце: говори́ть → говори́л/говори́ла
    const g = getWord('v-govorit')
    expect(conjPastAccent(g, 'говорил', 'past-m')).toBe('говори' + ACC + 'л')
    expect(conjPastAccent(g, 'говорила', 'past-f')).toBe('говори' + ACC + 'ла')
    // форма с «ё» и меткой — как есть (шёл, берёг)
    expect(conjPastAccent(getWord('v-idti'), 'шёл', 'past-m')).toBe('шёл')
  })

  it('исключения: подвижное женское (жила́, писала́, брала́), ё-глаголы (берегла́/берегли́)', () => {
    expect(conjPastAccent(getWord('v-zhit'), 'жила', 'past-f')).toBe('жила' + ACC)
    expect(conjPastAccent(getWord('v-zhit'), 'жили', 'past-pl')).toBe('жи' + ACC + 'ли')
    expect(conjPastAccent(getWord('v-pisat'), 'писала', 'past-f')).toBe('писала' + ACC)
    expect(conjPastAccent(getWord('v-brat'), 'брала', 'past-f')).toBe('брала' + ACC)
    expect(conjPastAccent(getWord('v-pet'), 'пела', 'past-f')).toBe('пела' + ACC)
    // мн.ч. у ё-глаголов — тоже на окончание
    expect(conjPastAccent(getWord('v-berech'), 'берегла', 'past-f')).toBe('берегла' + ACC)
    expect(conjPastAccent(getWord('v-berech'), 'берегли', 'past-pl')).toBe('берегли' + ACC)
    // вышла — на окончание, вы́шел/вы́шли — на приставку (правило)
    expect(conjPastAccent(getWord('v-vyiti'), 'вышла', 'past-f')).toBe('вышла' + ACC)
    expect(conjPastAccent(getWord('v-vyiti'), 'вышли', 'past-pl')).toBe('вы' + ACC + 'шли')
  })

  it('исключения у безметочных инфинитивов (могла́/могли́, е́ла/е́ли)', () => {
    // у мочь/есть метки в инфинитиве нет — правило не даёт слог,
    // таблица исключений меткует формы явно
    expect(conjPastAccent(getWord('v-moch'), 'могла', 'past-f')).toBe('могла' + ACC)
    expect(conjPastAccent(getWord('v-moch'), 'могли', 'past-pl')).toBe('могли' + ACC)
    expect(conjPastAccent(getWord('v-est'), 'ела', 'past-f')).toBe('е' + ACC + 'ла')
    expect(conjPastAccent(getWord('v-est'), 'ели', 'past-pl')).toBe('е' + ACC + 'ли')
  })

  it('односложные формы — гласная одна, ударение детерминировано (жил → жи́л, шла → шла́)', () => {
    expect(conjPastAccent(getWord('v-zhit'), 'жил', 'past-m')).toBe('жи' + ACC + 'л')
    expect(conjPastAccent(getWord('v-idti'), 'шла', 'past-f')).toBe('шла' + ACC)
    expect(conjPastAccent(getWord('v-idti'), 'шли', 'past-pl')).toBe('шли' + ACC)
    expect(conjPastAccent(getWord('v-moch'), 'мог', 'past-m')).toBe('мо' + ACC + 'г')
    expect(conjPastAccent(getWord('v-est'), 'ел', 'past-m')).toBe('е' + ACC + 'л')
    // многосложная без правила — не рискуем (в курсе таких нет:
    // все длинные формы дают таблица или правило инфинитива)
  })

  it('conjFormAccent прошедшего идёт через conjPastAccent', () => {
    expect(conjFormAccent(getWord('v-zhit'), 'past', 'past-f')).toBe('жила' + ACC)
    expect(conjFormAccent(getWord('v-rabotat'), 'past', 'past-m')).toBe('рабо' + ACC + 'тал')
  })

  it('местоимения — с ударением (она́/они́), односложные без меток', () => {
    expect(CONJ_PRONOUNS['3s'].ru).toBe('он/она' + ACC)
    expect(CONJ_PRONOUNS['3p'].ru).toBe('они' + ACC)
    expect(CONJ_PAST_PRONOUNS['past-f'].ru).toBe('она' + ACC)
    expect(CONJ_PAST_PRONOUNS['past-pl'].ru).toBe('они' + ACC)
    expect(CONJ_PRONOUNS['1s'].ru).toBe('я')
    expect(CONJ_PAST_PRONOUNS['past-m'].ru).toBe('он')
  })

  it('варианты «выбрать» — все меткованные (present + прошедшее того же глагола)', () => {
    const ex = conjExercise(
      getWord('v-zhit'), 'past', rand, 'choice',
      ['present', 'past'], conjVerbsForAxis(ALL_WORDS, 'past').filter((w) => w.id !== 'v-zhit'), 'past-f',
    )
    expect(ex!.options.length).toBe(4)
    // жила́ — верный ответ с меткой; дистракторы (живёт и др.) — тоже
    expect(ex!.options[ex!.answerIndex]).toBe('жила' + ACC)
    for (const o of ex!.options) {
      expect(o.includes(ACC) || o.includes('ё')).toBe(true)
    }
  })

  it('typeAnswer остаётся без меток — проверка ввода их не различает', () => {
    const ex = conjExercise(getWord('v-rabotat'), 'past', rand, 'choice', ['past'], [], 'past-f')
    expect(ex!.typeAnswer).toBe('работала')
    expect(ex!.answerRu).toBe('рабо' + ACC + 'тала')
  })
})

describe('перенос лица между осями (reactive-чипы)', () => {
  it('ты → прошедшее — мужской род (ты читал), они → мн.ч.', () => {
    expect(conjCrossPerson('2s', 'past')).toBe('past-m')
    expect(conjCrossPerson('1s', 'past')).toBe('past-m')
    expect(conjCrossPerson('3p', 'past')).toBe('past-pl')
  })

  it('родовое прошедшее → настоящее — 3-е лицо (она читала → она читает)', () => {
    expect(conjCrossPerson('past-f', 'present')).toBe('3s')
    expect(conjCrossPerson('past-m', 'present')).toBe('3s')
    expect(conjCrossPerson('past-pl', 'present')).toBe('3p')
  })
  it('императивная ось лица не хранит: на неё — undefined, с неё — заново', () => {
    expect(conjCrossPerson('2s', 'impVy')).toBeUndefined()
    expect(conjCrossPerson('past-m', 'impT')).toBeUndefined()
    expect(conjCrossPerson(undefined, 'present')).toBeUndefined()
  })

  it('rebuildConjExercise: тот же глагол, та же ось — лицо сохранено, новая ось — перенос', () => {
    const p = touchedUpTo(20)
    const ex = conjExercise(getWord('v-rabotat'), 'present', rand, 'type', ['present', 'past'], [], '2s')!
    const same = rebuildConjExercise(ex, 'type', 'present', p, rand)
    expect(same!.wordIds).toEqual(['v-rabotat'])
    expect(same!.conjPerson).toBe('2s')
    const toPast = rebuildConjExercise(ex, 'type', 'past', p, rand)
    expect(toPast!.conjAxis).toBe('past')
    expect(toPast!.conjPerson).toBe('past-m')
    expect(toPast!.typeAnswer).toBe('работал')
  })

  it('rebuildConjExercise: глагол не живёт на новой императивной оси → null', () => {
    const p = touchedUpTo(20)
    const ex = conjExercise(getWord('v-rabotat'), 'present', rand, 'type')!
    // у работать императива в данных нет — ось impT не собирается
    if (!getWord('v-rabotat').verb?.impT) {
      expect(rebuildConjExercise(ex, 'type', 'impT', p, rand)).toBeNull()
    }
  })
})

describe('генератор makeExercise — ветка conj', () => {
  it('возвращает дрилл по встречавшимся глаголам', () => {
    const p = touchedUpTo(20)
    const ex = makeExercise('conj', p, rand)
    expect(ex).not.toBeNull()
    expect(ex!.kind).toBe('conj')
    const verb = getWord(ex!.wordIds[0]!)
    expect(verb.pos).toBe('verb')
  })

  it('уровень A1 не видит закрытых осей (impVy — урок 33)', () => {
    const p = touchedUpTo(14)
    for (let i = 0; i < 20; i++) {
      const ex = makeExercise('conj', p, rand)
      expect(ex).not.toBeNull()
      expect(ex!.conjAxis).not.toBe('impVy')
    }
  })

  it('явно выбранная ось важнее: чип impVy — только impVy', () => {
    const p = touchedUpTo(LESSONS.length)
    const ex = makeExercise('conj', p, rand, { conjAxis: 'impVy' })
    expect(ex!.conjAxis).toBe('impVy')
    expect(getWord(ex!.wordIds[0]!).verb?.impVy).toBeTruthy()
  })

  it('conj-weak: жребий оси — из мешка слабых (вес — неразобранные ошибки)', () => {
    const p = touchedUpTo(LESSONS.length)
    p.conjAxes = {
      past: { correct: 0, wrong: 9, unresolved: 9 },
      present: { correct: 5, wrong: 0, unresolved: 0 },
      impT: { correct: 0, wrong: 0, unresolved: 0 },
      impVy: { correct: 0, wrong: 0, unresolved: 0 },
    }
    let pastCount = 0
    for (let i = 0; i < 30; i++) {
      const ex = makeExercise('conj', p, rand, { conjWeak: true })
      expect(ex!.conjAxis).toBe('past') // единственная слабая ось — только она в мешке
      pastCount++
    }
    expect(pastCount).toBe(30)
  })

  it('conj-weak: явная ось чипом перебивает взвешивание', () => {
    const p = touchedUpTo(LESSONS.length)
    p.conjAxes = { past: { correct: 0, wrong: 5, unresolved: 5 } }
    const ex = makeExercise('conj', p, rand, { conjWeak: true, conjAxis: 'present' })
    expect(ex!.conjAxis).toBe('present')
  })

  it('регрессия сессии (скриншот пользователя): «мешок без возврата» исчерпал impT-глаголы — «выбрать» не срывается на ввод', () => {
    // 463 XP: встречались только три impT-глагола; сессия съедает их
    // по одному (usedWordIds) — прежде на середине сессии появлялось
    // «Elige la forma del verbo» над полем ввода «en ruso…»
    const p = emptyProgress()
    for (const id of ['v-govorit', 'v-chitat', 'v-slushat']) {
      p.words[id] = { correct: 1, wrong: 0 }
    }
    const usedWordIds = new Set<string>()
    let answered = 0
    for (let q = 0; q < 10; q++) {
      const ex = makeExercise('conj', p, Math.random, {
        maxLesson: 14,
        conjAxis: 'impT',
        conjMode: 'choice',
        usedWordIds,
      })
      if (!ex) break
      answered++
      for (const id of ex.wordIds) usedWordIds.add(id)
      expect(ex.kind).toBe('conj')
      // инвариант: choice ⇒ варианты собраны; без вариантов ⇒ честный type
      if (ex.conjMode === 'choice') {
        expect(ex.options.length).toBeGreaterThanOrEqual(3)
        expect(ex.options).toContain(ex.answerRu)
        expect(ex.answerIndex).toBe(ex.options.indexOf(ex.answerRu!))
      } else {
        expect(ex.conjMode).toBe('type')
        expect(ex.options.length).toBe(0)
      }
    }
    expect(answered).toBeGreaterThanOrEqual(3)
  })
})

describe('дрилл урока без глаголов (зеркало vamos 0c7ceea)', () => {
  // Урок 62 «Las estaciones»: 4 существительных + 4 прилагательных —
  // ни одного глагола. Раньше «Conjugaciones» по такому уроку молча
  // откатывались на тест-выбор (пул без глаголов → null), а сессия
  // сжималась до числа слов урока
  const VERBLESS = 62

  it('условие бага: в уроке 62 нет ни одного глагола (инвариант данных)', () => {
    const lessonWords = ALL_WORDS.filter((w) => w.lesson === VERBLESS)
    expect(lessonWords.length).toBeGreaterThan(0)
    expect(lessonWords.some((w) => w.pos === 'verb' && w.verb)).toBe(false)
  })

  it('«Conjugaciones» в уроке 62 работают: встречавшиеся глаголы до урока', () => {
    const p = touchedUpTo(VERBLESS - 1)
    const ex = makeExercise('conj', p, rand, { lesson: VERBLESS, maxLesson: LESSONS.length })
    expect(ex).not.toBeNull()
    expect(ex!.kind).toBe('conj')
    const verb = getWord(ex!.wordIds[0]!)
    expect(verb.pos).toBe('verb')
    expect(verb.lesson ?? 0).toBeLessThanOrEqual(VERBLESS)
  })

  it('граница «не вперёд»: встречались только до урока 10 — глаголы 11–62 не возьмутся', () => {
    const p = touchedUpTo(10)
    for (let i = 0; i < 12; i++) {
      const ex = makeExercise('conj', p, rand, { lesson: VERBLESS, maxLesson: LESSONS.length })
      expect(ex).not.toBeNull()
      const verb = getWord(ex!.wordIds[0]!)
      expect(verb.lesson ?? 0).toBeLessThanOrEqual(10)
    }
  })

  it('sessionLength: без conj-флага — по пулу урока (8), с conj — по встречавшимся глаголам (10)', () => {
    const p = touchedUpTo(VERBLESS - 1)
    const opts = { lesson: VERBLESS, maxLesson: LESSONS.length }
    expect(sessionLength(p, opts)).toBe(8)
    expect(sessionLength(p, { ...opts, conj: true })).toBe(10)
  })

  it('rebuild чипа оси в уроке без глаголов: дистракторы не шире подменного пула', () => {
    const p = touchedUpTo(VERBLESS - 1)
    const opts = { lesson: VERBLESS, maxLesson: LESSONS.length }
    const ex = makeExercise('conj', p, rand, { ...opts, conjAxis: 'present' })
    expect(ex).not.toBeNull()
    const rebuilt = rebuildConjExercise(ex!, 'type', 'past', p, rand, opts)
    expect(rebuilt).not.toBeNull()
    expect(rebuilt!.kind).toBe('conj')
    expect(rebuilt!.conjAxis).toBe('past')
    const verb = getWord(rebuilt!.wordIds[0]!)
    expect(verb.lesson ?? 0).toBeLessThanOrEqual(VERBLESS)
  })

  it('урок с глаголами (14) не тронут: пул урока как раньше', () => {
    const p = touchedUpTo(14)
    const ex = makeExercise('conj', p, rand, { lesson: 14, maxLesson: LESSONS.length, conjAxis: 'present' })
    expect(ex).not.toBeNull()
    expect(ex!.conjAxis).toBe('present')
    // Глагол — из урока 14 (платить/покупать/заказывать), не из всей истории
    expect(getWord(ex!.wordIds[0]!).lesson).toBe(14)
  })

  it('урок 14 открывает impT, но его глаголы форм не хранят — дрилл оси берёт встречавшихся до урока', () => {
    // Специфика данных davai (vamos обходился подменой только в уроках
    // вовсе без глаголов): гейт impT — урок 14, а формы императива
    // лежат на глаголах урока 8 (читай, говори…). Прежде чип impT в
    // уроке 14 давал null → молчаливый откат на тест-выбор
    const p = touchedUpTo(14)
    expect(getWord('v-platit').verb?.impT).toBeFalsy()
    const ex = makeExercise('conj', p, rand, { lesson: 14, maxLesson: LESSONS.length, conjAxis: 'impT' })
    expect(ex).not.toBeNull()
    expect(ex!.conjAxis).toBe('impT')
    const verb = getWord(ex!.wordIds[0]!)
    expect(verb.verb?.impT).toBeTruthy()
    expect(verb.lesson ?? 0).toBeLessThanOrEqual(14)
  })

  it('rebuild оси impT в уроке 14: дистракторы из подменного пула, не пустые', () => {
    const p = touchedUpTo(14)
    const opts = { lesson: 14, maxLesson: LESSONS.length }
    const ex = makeExercise('conj', p, rand, { ...opts, conjAxis: 'impT' })
    expect(ex).not.toBeNull()
    const rebuilt = rebuildConjExercise(ex!, 'choice', 'impT', p, rand, opts)
    expect(rebuilt).not.toBeNull()
    expect(rebuilt!.conjAxis).toBe('impT')
    // «Выбрать» с дистракторами — либо честный ввод: пустых вариантов нет
    if (rebuilt!.conjMode === 'choice') {
      expect(rebuilt!.options.length).toBeGreaterThanOrEqual(3)
    } else {
      expect(rebuilt!.conjMode).toBe('type')
    }
  })
})

describe('статистика осей и работа над ошибками', () => {
  it('recordAnswer: wrong копит unresolved, верный ответ снимает разом', () => {
    const p = emptyProgress()
    const ex = conjExercise(getWord('v-rabotat'), 'present', rand, 'type')!
    recordAnswer(p, ex, false)
    expect(p.conjAxes?.present).toEqual({ correct: 0, wrong: 1, unresolved: 1 })
    recordAnswer(p, ex, false)
    expect(p.conjAxes?.present).toEqual({ correct: 0, wrong: 2, unresolved: 2 })
    // слово тоже получило промах — глагол попадает в «Palabras débiles»
    expect(p.words['v-rabotat']?.wrong).toBe(2)
    recordAnswer(p, ex, true)
    expect(p.conjAxes?.present).toEqual({ correct: 1, wrong: 2, unresolved: 0 })
    expect(weakConjAxes(p)).toEqual([])
    // история ошибок осталась — рейтинг «какие формы чаще ошибаются»
    expect(conjAxisStats(p)).toEqual([{ axis: 'present', correct: 1, wrong: 2, unresolved: 0 }])
  })

  it('conjAxisStats: больше ошибок выше, при равных — выше доля, при равных — ранний гейт', () => {
    const p = emptyProgress()
    p.conjAxes = {
      past: { correct: 3, wrong: 2, unresolved: 0 },
      present: { correct: 0, wrong: 5, unresolved: 5 },
      impVy: { correct: 0, wrong: 2, unresolved: 2 },
      impT: { correct: 4, wrong: 0, unresolved: 0 },
    }
    const stats = conjAxisStats(p)
    // present: больше всего ошибок; при равных (2) — выше доля ошибок
    // (impVy 2/2 = 100% выше past 2/5 = 40%); impT — только верные
    expect(stats.map((s) => s.axis)).toEqual(['present', 'impVy', 'past', 'impT'])
    expect(weakConjAxes(p).map((s) => s.axis)).toEqual(['present', 'impVy'])
  })

  it('оси без попыток не показываются', () => {
    const p = emptyProgress()
    expect(conjAxisStats(p)).toEqual([])
    expect(weakConjAxes(p)).toEqual([])
  })

  it('mergeProgress: статистика осей — максимум по всем трём счётчикам', () => {
    const local = emptyProgress()
    local.conjAxes = { present: { correct: 5, wrong: 2, unresolved: 0 } }
    const remote = emptyProgress()
    remote.conjAxes = { present: { correct: 2, wrong: 4, unresolved: 3 }, past: { correct: 0, wrong: 1, unresolved: 1 } }
    const m = mergeProgress(local, remote)
    expect(m.conjAxes?.present).toEqual({ correct: 5, wrong: 4, unresolved: 3 })
    expect(m.conjAxes?.past).toEqual({ correct: 0, wrong: 1, unresolved: 1 })
  })
})

describe('сигнатура упражнения (защита от повторов)', () => {
  it('разные оси одного глагола — разные сигнатуры, тот же вопрос при смене способа — та же', () => {
    const p = touchedUpTo(20)
    const ex = conjExercise(getWord('v-rabotat'), 'present', rand, 'type', ['present', 'past'], [], '2s')!
    const same = rebuildConjExercise(ex, 'choice', 'present', p, rand)!
    expect(same.conjMode).toBe('choice')
    expect(same.conjPerson).toBe('2s')
    expect(same.typeAnswer).toBe(ex.typeAnswer)
    const past = rebuildConjExercise(ex, 'type', 'past', p, rand)!
    expect(past.typeAnswer).not.toBe(ex.typeAnswer)
  })
})

describe('озвучка ответа с подлежащим (зеркало vamos 542bf42 — запрос пользователя)', () => {
  it('настоящее/прошедшее — «местоимение + форма» без меток ударения', () => {
    // «ты работаешь», «я читаю» — как в кандидатах речи (sayCandidates)
    expect(conjSpeechText('ты', 'present', 'работаешь')).toBe('ты работаешь')
    expect(conjSpeechText('я', 'present', 'читаю')).toBe('я читаю')
    expect(conjSpeechText('он', 'past', 'читал')).toBe('он читал')
  })

  it('составное местоимение «он/она́» — для озвучки только «он» (форма работает с любым родом)', () => {
    expect(conjSpeechText(CONJ_PRONOUNS['3s']!.ru, 'present', 'работает')).toBe('он работает')
    // метки ударения и составные чистятся: «они́» → «они»
    expect(conjSpeechText(CONJ_PRONOUNS['3p']!.ru, 'present', 'работают')).toBe('они работают')
    expect(conjSpeechText(CONJ_PAST_PRONOUNS['past-f']!.ru, 'past', 'читала')).toBe('она читала')
  })

  it('императивы — форма одна и звучит одна, без подлежащего («ты читай» — не звучит)', () => {
    expect(conjSpeechText('ты', 'impT', 'читай')).toBe('читай')
    expect(conjSpeechText('вы', 'impVy', 'читайте')).toBe('читайте')
  })
})
