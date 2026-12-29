// ============================================================
// test/unit/thought-search.spec.ts — «Traductor de ideas» v2
// (зеркало vamos): нормализация испанского, детерминированная
// сборка индекса, поиск по токенам (точное слово и стем),
// НЕЧЁТКИЙ поиск (опечатки, Дамерау–Левенштейн), ЯДРО
// ВЫЖИВАНИЯ, дедупликация форм (семья) по полярности запроса.
// Индекс детерминирован (walkFillsBounded) — тесты стабильны.
// ============================================================
import { describe, it, expect } from 'vitest'
import {
  normEs,
  buildThoughtIndex,
  searchThought,
  getThoughtIndexAsync,
  thoughtIndexVersion,
  thoughtIndexSnapshot,
  thoughtIndexFromSnapshot,
} from '#shared/thought-search'

const index = buildThoughtIndex({ maxLeaves: 200, passes: 2 })

describe('traductor de ideas: нормализация', () => {
  it('нижний регистр, диакритика снимается, пунктуация в мусор', () => {
    expect(normEs('¿Cuánto cuesta?')).toBe('cuanto cuesta')
    expect(normEs('¡Mañana!')).toBe('manana')
  })

  it('подсказки-маркеры «(así no se dice)» срезаются', () => {
    expect(normEs('Mi país es verano (así no se dice)')).toBe('mi pais es verano')
  })
})

describe('traductor de ideas: индекс', () => {
  it('индекс собран и непустой, фразы полные', () => {
    expect(index.phrases.length).toBeGreaterThan(500)
    for (const p of index.phrases.slice(0, 200)) {
      expect(p.ru.trim()).toBeTruthy()
      expect(p.es.trim()).toBeTruthy()
      expect(p.tokens.size).toBeGreaterThan(0)
      expect(p.lesson).toBeGreaterThan(0)
      expect(p.family).toContain('|')
      expect(['aff', 'neg', 'yesno', 'qw']).toContain(p.kind)
    }
  })

  it('повторная сборка — тот же индекс (детерминизм walkFillsBounded)', () => {
    const again = buildThoughtIndex({ maxLeaves: 200, passes: 2 })
    expect(again.phrases.length).toBe(index.phrases.length)
    const q = searchThought(again, 'quiero café')
    expect(q.map((h) => h.ru).join('|'))
      .toBe(searchThought(index, 'quiero café').map((h) => h.ru).join('|'))
  })

  it('ядро выживания: «Quiero agua» в индексе гарантированно', () => {
    expect(index.phrases.some((p) => p.es === 'Quiero agua')).toBe(true)
  })

  it('ядро выживания: «Ella es mi mamá» в индексе гарантированно', () => {
    expect(index.phrases.some((p) => p.es === 'Ella es mi mamá')).toBe(true)
  })

  it('ядро выживания: «Necesito un médico / un taxi» (лица и транспорт)', () => {
    const medico = index.phrases.find((p) => /necesito un médico/i.test(p.es))
    expect(medico).toBeTruthy()
    expect(medico!.ru).toContain('нужен')
    expect(index.phrases.some((p) => /necesito un taxi/i.test(p.es))).toBe(true)
    // род: такси — «Мне нужно такси» (не «нужен»)
    const taxi = index.phrases.find((p) => /necesito un taxi/i.test(p.es))
    expect(taxi!.ru).toContain('нужно')
    // только неопределённый артикль — определённое лицо потребовало бы «a»
    expect(index.phrases.some((p) => /necesito (el|la) (médico|dentista)/i.test(p.es))).toBe(false)
  })

  it('у каждой фразы есть ключ конструкции: одна заливка — один ключ, разные глаголы — разные', () => {
    const quererAgua = index.phrases.filter((p) => /quiero agua/i.test(p.es))
    const beboAgua = index.phrases.filter((p) => p.es.startsWith('Bebo agua'))
    expect(quererAgua.length).toBeGreaterThan(0)
    expect(beboAgua.length).toBeGreaterThan(0)
    // все формы одной заливки (aff/neg/yesno) — одна конструкция
    expect(new Set(quererAgua.map((p) => p.constr)).size).toBe(1)
    // другой глагол — другая конструкция
    expect(quererAgua[0]!.constr).not.toBe(beboAgua[0]!.constr)
    // инфинитив в роли v — наполнитель: «Мне нужно работать/учиться» — одна конструкция
    const needInf = index.phrases.filter((p) => p.templateId === 't-need-inf')
    expect(needInf.length).toBeGreaterThan(1)
    expect(new Set(needInf.map((p) => p.constr)).size).toBe(1)
  })
})

describe('traductor de ideas: поиск', () => {
  it('«quiero café» находит «Я хочу кофе»', () => {
    const hits = searchThought(index, 'quiero café')
    expect(hits.length).toBeGreaterThan(0)
    // лучший результат содержит значимое слово запроса
    expect(hits[0]!.es.toLowerCase()).toContain('quiero')
    expect(hits.some((h) => h.ru.includes('хочу'))).toBe(true)
  })

  it('разнообразие: в выдаче нет двух форм одного выражения (семья уникальна)', () => {
    const hits = searchThought(index, 'quiero agua')
    const families = hits.map((h) => h.family)
    expect(new Set(families).size).toBe(families.length)
    const aff = hits.some((h) => /quiero agua/i.test(h.es) && !/^no /i.test(h.es))
    const neg = hits.some((h) => /^no quiero agua/i.test(h.es))
    expect(aff && neg).toBe(false)
  })

  it('лимит по умолчанию 24 (после дедупликации — 24 разных выражения)', () => {
    const hits = searchThought(index, 'quiero')
    expect(hits.length).toBe(24)
    expect(new Set(hits.map((h) => h.family)).size).toBe(24)
  })

  it('полярность: «no quiero agua» → отрицательная форма', () => {
    const hits = searchThought(index, 'no quiero agua')
    expect(hits.length).toBeGreaterThan(0)
    expect(hits[0]!.kind).toBe('neg')
    expect(hits[0]!.ru.toLowerCase()).toContain('не')
    expect(/no quiero agua/i.test(hits[0]!.es)).toBe(true)
  })

  it('полярность: «donde esta el abogado» → вопросительная форма (точный qw-ответ топ-1)', () => {
    // «¿Dónde está el abogado?» гарантированно в малом тест-индексе
    // (seed t-where-q); в проде то же верно и для «donde esta el bano»
    const hits = searchThought(index, 'donde esta el abogado')
    expect(hits.length).toBeGreaterThan(0)
    expect(hits[0]!.kind).toBe('qw')
    expect(hits[0]!.es.toLowerCase()).toContain('abogado')
    expect(hits.some((h) => h.ru.includes('Где'))).toBe(true)
  })

  it('AND (v4): «donde esta el abogado» — только фразы, где все слова вместе', () => {
    const hits = searchThought(index, 'donde esta el abogado')
    expect(hits.length).toBeGreaterThan(0)
    expect(hits[0]!.es.toLowerCase()).toContain('abogado')
    // каждая фраза выдачи содержит все значимые слова (donde + esta + abogado)
    const byText = new Map(index.phrases.map((p) => [p.es + '|' + p.ru, p]))
    for (const h of hits) {
      const p = byText.get(h.es + '|' + h.ru)!
      expect(p).toBeTruthy()
      expect(p.tokens.has('donde')).toBe(true)
      expect(p.tokens.has('este')).toBe(true) // esta → este (канон формы)
      expect([...p.tokens].some((t) => t.startsWith('abogad'))).toBe(true)
    }
  })

  it('AND: «quiero agua» — только фразы с querer-стемом и agua; чип-исключение «quiero» расширяет', () => {
    const hits = searchThought(index, 'quiero agua')
    expect(hits.length).toBeGreaterThan(0)
    // каждая фраза — с querer (quiero/quiere/quieran…) и agua
    const byText = new Map(index.phrases.map((p) => [p.es + '|' + p.ru, p]))
    for (const h of hits) {
      const p = byText.get(h.es + '|' + h.ru)!
      expect(p).toBeTruthy()
      expect([...p.tokens].some((t) => t.startsWith('quier'))).toBe(true)
      expect([...p.tokens].some((t) => t.startsWith('agua'))).toBe(true)
    }
    // чипы-исключения: убрали «quiero» — остались ВСЕ фразы о воде,
    // разных конструкций (Bebo agua, ¿Hay agua?…)
    const wide = searchThought(index, 'quiero agua', 24, new Set(['quiero']))
    expect(wide.length).toBeGreaterThan(0)
    expect(new Set(wide.map((h) => h.constr)).size).toBeGreaterThanOrEqual(5)
    for (const h of wide) {
      const p = byText.get(h.es + '|' + h.ru)!
      expect([...p.tokens].some((t) => t.startsWith('agua'))).toBe(true)
    }
  })

  it('выживание: «necesito un médico» → «Мне нужен врач» в топе', () => {
    const hits = searchThought(index, 'necesito un médico')
    expect(hits.length).toBeGreaterThan(0)
    expect(hits[0]!.ru).toContain('нужен')
    expect(/necesito un médico/i.test(hits[0]!.es)).toBe(true)
  })

  it('выживание: «necesito un taxi» → «Мне нужно такси» в топе', () => {
    const hits = searchThought(index, 'necesito un taxi')
    expect(hits.length).toBeGreaterThan(0)
    expect(hits.slice(0, 3).some((h) => /necesito un taxi/i.test(h.es) && h.ru.includes('нужно'))).toBe(true)
  })

  it('вопрос цены без диакритики: «cuanto cuesta» → «Сколько стоит»', () => {
    const hits = searchThought(index, 'cuanto cuesta el pan')
    expect(hits.some((h) => h.ru.includes('Сколько стоит'))).toBe(true)
  })

  it('нечёткий поиск: «qiero cafe» находит «Я хочу кофе»', () => {
    const hits = searchThought(index, 'qiero cafe')
    expect(hits.length).toBeGreaterThan(0)
    expect(hits.some((h) => h.ru.includes('хочу') && /quiero caf/i.test(h.es))).toBe(true)
  })

  it('стем-префикс: «escribimos» ↔ «escribí/escribe»', () => {
    const hits = searchThought(index, 'escribimos')
    expect(hits.length).toBeGreaterThan(0)
    expect(hits.some((h) => h.es.toLowerCase().includes('escrib'))).toBe(true)
  })

  it('формы артиклей: «mis amigos» и «mi amigos» ищут одинаково', () => {
    const a = searchThought(index, 'mi perro es grande', 8).map((h) => h.es)
    const b = searchThought(index, 'mis perro es grande', 8).map((h) => h.es)
    expect(b).toEqual(a)
  })

  it('мусорный запрос — пусто; пустой запрос — пусто; лимит уважается', () => {
    expect(searchThought(index, 'zzz qqq xyzzy')).toEqual([])
    expect(searchThought(index, '')).toEqual([])
    const hits = searchThought(index, 'quiero', 5)
    expect(hits.length).toBeLessThanOrEqual(5)
  })
})

describe('traductor de ideas: кэш индекса (зеркало vamos)', () => {
  const small = { maxLeaves: 24, passes: 2, seedMaxLeaves: 300, seedPasses: 1 }

  it('getThoughtIndexAsync мемоизирует промис: повторный вызов с другими опциями — тот же индекс', async () => {
    const a = await getThoughtIndexAsync(small)
    const b = await getThoughtIndexAsync({ maxLeaves: 999, passes: 20, seedMaxLeaves: 9999 })
    expect(b).toBe(a)
    expect(a.phrases.length).toBeGreaterThan(0)
    // поля фразы полные — восстановление из снимка строит то же самое
    const p = a.phrases[0]!
    expect(p.templateId).toBeTruthy()
    expect(p.lesson).toBeGreaterThan(0)
    expect(p.family).toBeTruthy()
    expect(p.constr).toBeTruthy()
    expect(p.tokens.size).toBeGreaterThan(0)
  })

  it('снимок: восстановленный индекс ищет так же, как собранный (токены выведены заново)', () => {
    const src = buildThoughtIndex(small)
    const snap = thoughtIndexSnapshot(src, thoughtIndexVersion())
    const restored = thoughtIndexFromSnapshot(snap)
    expect(restored).not.toBeNull()
    expect(restored!.phrases.length).toBe(src.phrases.length)
    // токены, семья и конструкция восстановлены: поиск и дедупликация работают
    // (запрос — содержательный токен первой фразы: у микро-индекса маленький
    // бюджет, «quiero agua» может не попасть в выборку — важна ПАРИТЕТНОСТЬ)
    const q = [...src.phrases[0]!.tokens].find((tk) => tk.length >= 4) ?? 'agua'
    const a = searchThought(restored!, q)
    const b = searchThought(src, q)
    expect(a.map((h) => h.es)).toEqual(b.map((h) => h.es))
    expect(a.length).toBeGreaterThan(0)
    const famA = new Set(a.map((h) => h.family))
    expect(famA.size).toBe(a.length)
  })

  it('битый снимок (длины колонок не сходятся) и чужой (шаблон из другой версии) — null', () => {
    const src = buildThoughtIndex(small)
    const snap = thoughtIndexSnapshot(src, 'v')
    expect(thoughtIndexFromSnapshot({ ...snap, n: 5 })).toBeNull()
    expect(thoughtIndexFromSnapshot({ ...snap, tid: snap.tid.map(() => 't-nope') })).toBeNull()
    expect(thoughtIndexFromSnapshot(null as never)).toBeNull()
  })

  it('версия индекса стабильна и меняется при смене формата', () => {
    expect(thoughtIndexVersion()).toBe(thoughtIndexVersion())
    expect(thoughtIndexVersion()).toMatch(/^ti-/)
  })
})
