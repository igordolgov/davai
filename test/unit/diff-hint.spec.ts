// ============================================================
// test/unit/diff-hint.spec.ts — ситуационные подсказки сборки
// (зеркало vamos 91484a4, адаптация davai).
//
// Суть приёма: когда ошибка — форма ТОГО ЖЕ глагола, подсказка
// объясняет суть ошибки (время / лицо / вежливость «ты»/«вы»), а не
// просто «лишнее слово». В едином targetedHint два индекса: полный
// (Reading — лицо/время/род/вид/падеж по контексту) приоритетен,
// компактный индекс осей дрилла — гейт пары «лишнее + пропущенное»
// и fallback вежливости императивов. Сообщения времени/лица пинит
// полный индекс — их ожидания в diff-hint-situational.spec.ts.
// ============================================================
import { describe, expect, it } from 'vitest'
import { targetedHint } from '../../shared/phrases/diff-hint'

describe('diff-hint: базовые ветки без перемен', () => {
  it('правильная сборка (в т.ч. допустимый вариант) — подсказки нет', () => {
    expect(targetedHint(['я', 'работаю'], ['я', 'работаю'])).toBeNull()
    // вариант без местоимения приходит вызывающим через altAnswers
    expect(targetedHint(['работаю'], ['я', 'работаю'], ['работаю'])).toBeNull()
    expect(targetedHint(['я', 'работаю'], ['работаю'], ['я работаю'])).toBeNull()
  })

  it('порядок: то же множество слов — общая подсказка порядка', () => {
    const hint = targetedHint(['работаю', 'я'], ['я', 'работаю'])
    expect(hint).toContain('el orden no')
  })

  it('лишнее не-глагольное слово — «Palabra de más»', () => {
    const hint = targetedHint(['я', 'работаю', 'стол'], ['я', 'работаю'])
    expect(hint).toContain('Palabra de más')
    expect(hint).toContain('стол')
  })

  it('не хватает не-глагольного слова — «Falta una palabra»', () => {
    const hint = targetedHint(['я'], ['я', 'работаю'])
    expect(hint).toContain('Falta una palabra')
  })

  it('ошибка формы существительного — падежная подсказка по ситуации', () => {
    // «стола» — форма того же существительного: полный индекс объясняет
    // падеж (вин. = им. для неодушевлённых, «вижу стол»)
    const hint = targetedHint(['вижу', 'стола'], ['вижу', 'стол'])
    expect(hint).toContain('El caso no coincide')
    expect(hint).toContain('стол')
  })
})

describe('diff-hint: ситуационные подсказки форм глагола (91484a4)', () => {
  it('время: «работаю» против «работал» — тот же глагол, другая ось', () => {
    const hint = targetedHint(['вчера', 'я', 'работаю'], ['вчера', 'я', 'работал'])
    // полный индекс называет обе оси: pasado против presente
    expect(hint).toContain('El tiempo no coincide')
    expect(hint).toContain('pasado')
    expect(hint).toContain('работаю')
    expect(hint).toContain('работал')
    // суть подсказки — время, а не «лишнее слово»
    expect(hint).not.toContain('Palabra de más')
  })

  it('вежливость: «говори» против «говорите» — не время, а «ustedes»', () => {
    const hint = targetedHint(['говори'], ['говорите'])
    expect(hint).toContain('ustedes')
    expect(hint).not.toContain('otro tiempo')
  })

  it('лицо: «работаешь» против «работаю» — та же ось, другая persona', () => {
    const hint = targetedHint(['я', 'работаешь'], ['я', 'работаю'])
    // согласование по подлежащему: «я» требует форму 1-го лица
    expect(hint).toContain('Concordancia')
    expect(hint).toContain('persona')
    expect(hint).toContain('работаю')
  })

  it('ударения в формах не мешают: «говори́» распознаётся как «говори»', () => {
    const hint = targetedHint(['говори́'], ['говорите'])
    expect(hint).toContain('ustedes')
  })

  it('формы разных слов — ситуационной подсказки нет («Forma incorrecta»)', () => {
    // «стол» и «вчера» — не формы одного слова: одиночная замена без
    // классификации получает общий ответ про форму
    expect(targetedHint(['стол', 'работал'], ['вчера', 'работал'])).toContain('Forma incorrecta')
  })
})
