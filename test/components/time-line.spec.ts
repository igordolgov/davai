// ============================================================
// test/components/time-line.spec.ts — зеркальный компонент цветовой
// линии времени (зеркало vamos aa9be3c): пять точек всегда,
// подсветка (highlight) выделяет нужные времена, без подсветки —
// вся шкала цветная. Русская шкала: точки — слова целевого языка
// (делал/сделал/делаю/сделаю/буду делать), значения над точками —
// перевод (es-419).
// ============================================================
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import TimeLine from '../../app/components/TimeLine.vue'
import { TENSE_ORDER } from '../../shared/phrases/schema'
import { DICTS } from '../../shared/i18n'

const ES = DICTS.es

describe('TimeLine: цветовая линия времени (русская шкала видов)', () => {
  it('без подсветки: все пять точек крупные, подписаны словами целевого языка', () => {
    const w = mount(TimeLine)
    // круги основной шкалы (AppIcon-clock тоже рисует circle — ищем в svg[role=img])
    const svg = w.find('svg[role="img"]')
    const circles = svg.findAll('circle')
    expect(circles.length).toBe(TENSE_ORDER.length)
    // крупные точки (r=10) — все подсвечены
    expect(circles.filter((c) => c.attributes('r') === '10').length).toBe(5)
    // точки подписаны русскими словами целевого языка
    for (const ru of ['делал', 'сделал', 'делаю', 'сделаю', 'буду делать']) {
      expect(w.text()).toContain(ru)
    }
    expect(w.text()).toContain(ES['timeline.title'])
    expect(w.text()).toContain(ES['timeline.note'])
    expect(w.text()).toContain(ES['timeline.now'])
    w.unmount()
  })

  it('подсветка: точки вне highlight уменьшены, метки значений — только у подсвеченных', () => {
    const w = mount(TimeLine, { props: { highlight: ['past-perf'] } })
    const big = w.find('svg[role="img"]').findAll('circle').filter((c) => c.attributes('r') === '10')
    expect(big.length).toBe(1)
    expect(w.text()).toContain(ES['timeline.t.past-perf'])
    // метки неподсвеченных значений не показываются
    expect(w.text()).not.toContain(ES['timeline.t.fut-imp'])
    w.unmount()
  })

  it('контрастная пара: подсвечены оба вида будущего (fut-perf + fut-imp)', () => {
    const w = mount(TimeLine, { props: { highlight: ['fut-perf', 'fut-imp'] } })
    const big = w.find('svg[role="img"]').findAll('circle').filter((c) => c.attributes('r') === '10')
    expect(big.length).toBe(2)
    expect(w.text()).toContain(ES['timeline.t.fut-perf'])
    expect(w.text()).toContain(ES['timeline.t.fut-imp'])
    w.unmount()
  })
})
