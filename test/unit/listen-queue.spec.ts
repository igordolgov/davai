// ============================================================
// test/unit/listen-queue.spec.ts — очередь «Escuchar al volante»
// (buildListenQueue; зеркало логики очереди vamos, инверсия языков:
// ru — изучаемая фраза и звучит первой, es — перевод):
// 1) только практикованные пары «шаблон × kind» (practiced > 0);
// 2) приоритет: due по SM-2 ×10 сильнее слабости;
// 3) слабость = 1 - correct/practiced — слабые фразы раньше;
// 4) интерливинг — не 2 подряд одного шаблона;
// 5) 👎-скрытые фразы пропускаются (ключ hiddenPhrases —
//    нормализованный РУССКИЙ текст, целевой язык davai);
// 6) max ограничивает длину очереди.
// ============================================================
import { describe, it, expect } from 'vitest'
import { emptyProgress, type Progress } from '../../shared/types'
import { ALL_WORDS } from '../../shared/data/words'
import { normalizePhraseKey } from '../../shared/progress-core'
import { phraseReviewInit } from '../../shared/phrases/review'
import { buildListenQueue } from '../../app/composables/useListen'

/** Все слова выучены (correct: 2 = порог KNOWN_THRESHOLD) —
 *  шаблоны собираются из любых осей, sampleFill не пустеет */
function fullProgress(): Progress {
  const p = emptyProgress()
  for (const w of ALL_WORDS) p.words[w.id] = { correct: 2, wrong: 0 }
  return p
}

describe('buildListenQueue: источник очереди', () => {
  it('у новичка пусто (нет практикованных фраз)', () => {
    expect(buildListenQueue(emptyProgress())).toEqual([])
  })

  it('берёт только практикованные пары: practiced 0 — мимо', () => {
    const p = fullProgress()
    p.phrases['t-pron-place|0|aff'] = { practiced: 0, correct: 0 }
    p.phrases['t-this-is|0|aff'] = { practiced: 4, correct: 1 }
    const q = buildListenQueue(p, 10, () => 0)
    expect(q).toHaveLength(1)
    expect(q[0]!.templateId).toBe('t-this-is')
    // Элемент целиком: ru — изучаемая (первая в плеере), es — перевод
    expect(q[0]!.ru.length).toBeGreaterThan(0)
    expect(q[0]!.es.length).toBeGreaterThan(0)
  })

  it('вариант пары проверяется по variants шаблона (чужой kind — мимо)', () => {
    const p = fullProgress()
    // t-pron-place знает только aff/yesno — neg не входит
    p.phrases['t-pron-place|0|neg'] = { practiced: 4, correct: 2 }
    expect(buildListenQueue(p, 10, () => 0)).toEqual([])
  })
})

describe('buildListenQueue: приоритеты', () => {
  it('без due порядок по слабости: слабая пара раньше сильной', () => {
    const p = fullProgress()
    p.phrases['t-pron-place|0|aff'] = { practiced: 5, correct: 5 } // слабость 0
    p.phrases['t-this-is|0|aff'] = { practiced: 5, correct: 0 }    // слабость 1
    const q = buildListenQueue(p, 10, () => 0)
    expect(q[0]!.templateId).toBe('t-this-is')
    expect(q[1]!.templateId).toBe('t-pron-place')
  })

  it('due по SM-2 поднимает пару наверх (×10 против слабости)', () => {
    const p = fullProgress()
    p.phrases['t-pron-place|0|aff'] = { practiced: 5, correct: 5 }
    p.phrases['t-this-is|0|aff'] = { practiced: 5, correct: 0 }
    const now = Date.now()
    // Срок наступил у сильной пары — она первая, несмотря на слабость
    p.phraseReviews = { 't-pron-place|0.0|aff': phraseReviewInit(now - 1) }
    const q = buildListenQueue(p, 10, () => 0)
    expect(q[0]!.templateId).toBe('t-pron-place')
    expect(q[1]!.templateId).toBe('t-this-is')
  })

  it('просроченная пара без практики в phrases — не источник (нужен practiced > 0)', () => {
    const p = fullProgress()
    p.phraseReviews = { 't-pron-place|0.0|aff': phraseReviewInit(Date.now() - 1) }
    expect(buildListenQueue(p, 10, () => 0)).toEqual([])
  })
})

describe('buildListenQueue: интерливинг и лимит', () => {
  it('две фразы подряд не из одного шаблона', () => {
    const p = fullProgress()
    // Четыре пары двух шаблонов (по вариантам): очередь чередует
    p.phrases['t-pron-place|0|aff'] = { practiced: 3, correct: 1 }
    p.phrases['t-pron-place|0|yesno'] = { practiced: 3, correct: 1 }
    p.phrases['t-this-is|0|aff'] = { practiced: 3, correct: 3 }
    p.phrases['t-this-is|0|neg'] = { practiced: 3, correct: 3 }
    const q = buildListenQueue(p, 10, () => 0)
    expect(q.length).toBeGreaterThan(2)
    for (let i = 1; i < q.length; i++) {
      expect(q[i]!.templateId).not.toBe(q[i - 1]!.templateId)
    }
  })

  it('max ограничивает длину очереди', () => {
    const p = fullProgress()
    p.phrases['t-pron-place|0|aff'] = { practiced: 3, correct: 1 }
    p.phrases['t-pron-place|0|yesno'] = { practiced: 3, correct: 1 }
    p.phrases['t-this-is|0|aff'] = { practiced: 3, correct: 3 }
    p.phrases['t-this-is|0|neg'] = { practiced: 3, correct: 3 }
    expect(buildListenQueue(p, 2, () => 0)).toHaveLength(2)
    expect(buildListenQueue(p, 25, () => 0).length).toBeLessThanOrEqual(25)
  })
})

describe('buildListenQueue: 👎-скрытые фразы', () => {
  it('скрытая фраза не попадает в очередь (ключ — нормализованный русский)', () => {
    const p = fullProgress()
    p.phrases['t-pron-place|0|aff'] = { practiced: 3, correct: 1 }
    p.phrases['t-this-is|0|aff'] = { practiced: 3, correct: 3 }
    const first = buildListenQueue(p, 10, () => 0)[0]!
    // Скрыли ту, что попала в очередь. rand = 0: все 6 попыток
    // пере-сэмплирования дают ту же заливку — пара выпадает целиком
    p.hiddenPhrases = { [normalizePhraseKey(first.ru)]: Date.now() }
    const q = buildListenQueue(p, 10, () => 0)
    expect(q.find((it) => it.ru === first.ru)).toBeUndefined()
    expect(q.length).toBeGreaterThan(0)
  })
})
