// ============================================================
// test/unit/template-lessons.spec.ts — урок шаблона = урок, где
// преподаётся его конструкция. Зеркало vamos: в davai два шаблона
// указывали не тот урок («Кто это?» — урок 4 при qw-словах урока 2;
// «Мне нужен врач» — урок 12 при «нужно» урока 11).
// ============================================================
import { describe, it, expect } from 'vitest'
import { TEMPLATES } from '../../shared/phrases/templates'
import { LESSON_WORDS } from '../../shared/data/curriculum'

/** Номер урока по id слова: строка curriculum, содержащая id */
function lessonOf(id: string): number {
  const i = LESSON_WORDS.findIndex((ids) => ids.includes(id))
  expect(i, `слово ${id} отсутствует в curriculum`).toBeGreaterThanOrEqual(0)
  return i + 1
}

const PINS: Array<[string, number, string]> = [
  // «Кто это? / Что это?» — qw-kto/qw-chto в уроке 2 «Yo y tú: pronombres y preguntas»
  ['t-who-q', 2, 'qw-kto'],
  // «Мне нужен врач» — «нужно» (adv-nuzhno) в уроке 11 «Querer y poder»
  ['t-need-np', 11, 'adv-nuzhno'],
  // Урок 79 «Dos pasados: fondo y episodio» (зеркало урока 75 vamos) —
  // якоря: гейт-слова урока, оба в оси своего шаблона
  ['t-fondo-epizod', 79, 'c-poka'],
  ['t-antes-ahora', 79, 'adv-v-detstve'],
  // Волна 9 (уроки 80–84, зеркала уроков 76–80 vamos) — якоря:
  // гейт-слово урока в оси своего шаблона
  ['t-predpochitayu-np', 80, 'v-predpochitat'],
  ['t-ne-nahozhu-np', 80, 'v-hodit'],
  ['t-obedat-hora', 80, 'v-obedat'],
  ['t-mne-hotelos-by', 81, 'v-pomoch'],
  ['t-ne-mog-by', 81, 'v-pomoch'],
  ['t-sledovalo-by', 81, 'v-otdochnut'],
  ['t-ne-imp-manner', 82, 'adv-tak'],
  ['t-davai-inf', 82, 'ph-davai'],
  ['t-davai-place', 83, 'n-centr'],
  ['t-impU-ne-manner', 83, 'n-centr'],
  ['t-marker-past-pair', 84, 'adv-na-dnyah'],
  ['t-eshche-ne', 84, 'adv-na-etoy-nedele'],
]

describe('уроки шаблонов соответствуют учебному плану', () => {
  it('каждый пин указывает урок конструкции', () => {
    for (const [id, lesson] of PINS) {
      const t = TEMPLATES.find((x) => x.id === id)
      expect(t, `шаблон ${id} не найден`).toBeDefined()
      expect(t!.lesson, `шаблон ${id}`).toBe(lesson)
    }
  })

  it('якорные слова конструкций лежат в тех же уроках curriculum', () => {
    for (const [, lesson, anchor] of PINS) {
      expect(lessonOf(anchor), `якорь ${anchor}`).toBe(lesson)
    }
  })

  it('у всех шаблонов урок в диапазоне curriculum', () => {
    for (const t of TEMPLATES) {
      expect(t.lesson, `шаблон ${t.id}`).toBeGreaterThanOrEqual(1)
      expect(t.lesson, `шаблон ${t.id}`).toBeLessThanOrEqual(LESSON_WORDS.length)
    }
  })
})
