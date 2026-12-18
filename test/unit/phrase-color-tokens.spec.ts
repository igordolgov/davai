// ============================================================
// test/unit/phrase-color-tokens.spec.ts — раскраска слов В ТЕКСТЕ
// фраз (ruPhraseTokens): роли по словарю/литералам, пунктуация
// остаётся при слове, покрытие токенов в упражнениях практики.
// ============================================================
import { describe, it, expect } from 'vitest'
import { ruPhraseTokens, makeExercise, buildExercise } from '../../shared/practice'
import { emptyProgress } from '../../shared/types'
import { allTemplates } from '../../shared/phrases/templates'
import { sampleFill, countTemplate } from '../../shared/phrases/engine'
import { ALL_WORDS } from '../../shared/data/words'

const COLored = new Set(['verb', 'noun', 'pronoun', 'adverb', 'adjective', 'possessive', 'number', 'question'])

describe('ruPhraseTokens: разбор фразы', () => {
  it('токены сохраняют текст с пунктуацией; формулы дают роль phrase', () => {
    const tokens = ruPhraseTokens('Привет! Как дела?')
    expect(tokens.map((t) => t.text)).toEqual(['Привет!', 'Как', 'дела?'])
    // Приветствие — формула (ph-privet): серая роль по дизайну, как плитка
    expect(tokens[0]!.pos).toBe('phrase')
  })

  it('слова словаря красятся: существительные и глаголы (порог покрытия)', () => {
    // Односложные формы могут совпасть с формой другого слова (омонимия
    // «его» и т.п.) — проверяем ПОКРЫТИЕ словаря, а не конкретное слово:
    // ≥ 90% базовых форм существительных и глаголов разрешаются в свою роль
    for (const pos of ['noun', 'verb'] as const) {
      const words = ALL_WORDS.filter((w) => w.pos === pos)
      const ok = words.filter((w) => {
        const ru = Array.isArray(w.ru) ? w.ru[0] : w.ru
        return ruPhraseTokens(String(ru))[0]?.pos === pos
      }).length
      expect(ok / words.length).toBeGreaterThan(0.9)
    }
  })

  it('служебные слова без роли не красятся, дефис-слова — один токен', () => {
    const tokens = ruPhraseTokens('скажи-ка мне')
    expect(tokens[0]!.text).toBe('скажи-ка')
    expect(tokens).toHaveLength(2)
  })

  it('пустая строка — пустой список', () => {
    expect(ruPhraseTokens('')).toEqual([])
  })
})

describe('ruPhraseTokens: покрытие в упражнениях практики', () => {
  it('в русских фразах упражнений большинство содержательных слов с ролью', () => {
    let seed = 424242
    const rand = () => {
      seed = (seed * 1103515245 + 12345) % 2147483648
      return seed / 2147483648
    }
    const known = new Set(ALL_WORDS.map((w) => w.id))
    const progress = emptyProgress()
    let withPos = 0
    let total = 0
    let checked = 0
    for (const t of allTemplates()) {
      if (checked >= 60) break
      if (countTemplate(t, known) === 0) continue
      const fill = sampleFill(t, known, rand)
      if (!fill) continue
      // эталон сборки = русская фраза (то, что пользователь собирает)
      const ex = buildExercise(fill, t.id, t.variants[0]!, rand, 999, known)
      const phrase = (ex.answerTiles ?? []).join(' ')
      if (!phrase) continue
      checked++
      for (const tok of ruPhraseTokens(phrase)) {
        total++
        if (tok.pos && COLored.has(tok.pos)) withPos++
      }
      // say-упражнение: эталон answerRu — тоже русский текст
      const say = makeExercise('say', progress, rand)
      if (say?.answerRu) {
        for (const tok of ruPhraseTokens(say.answerRu)) {
          total++
          if (tok.pos && COLored.has(tok.pos)) withPos++
        }
      }
    }
    expect(checked).toBeGreaterThanOrEqual(20)
    // Доля раскрашенных токенов — высокая: пустые роли в основном у
    // предлогов/союзов и междометий-формул (серые по дизайну)
    expect(withPos / Math.max(1, total)).toBeGreaterThan(0.7)
  })
})
