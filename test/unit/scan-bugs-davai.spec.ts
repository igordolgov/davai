// Регрессия davai по классам жалоб vamos («так не говорят по-русски»):
// генератор davai устроен иначе (русский промпт ↔ испанский ответ),
// поэтому каждый класс проверен сканом allTemplates() и закрыт
// собственной семантикой:
// - «Вы + твой» нет: possDetOk (p-ya/p-ty) + p-vy с det-tvoy не сочетаются
// - «Минута — сильная» нет: оси ser+adj не используют время/крепость так
// - «Есть неделя» нет: экзистенциальной оси нет; «У меня есть неделя»
//   (t-have-pos) — владение длительностью, НЕ экзистенциальное «есть»,
//   остаётся намеренно
// - «Сестра — не женщина» нет: professionsFor/PROFESSION_PAIRS
// - «Я иду в врача» нет: GO_VERBS × PLACE_NOUNS (только места)
// - bare-перфект «не съели» нет: PAST_BARE_VERBS без v-est/v-pit в hedv?
//   — v-est/v-pit есть, но с маркерами длительности не генерируют
//   голый перфект: проверяем сканом
//
// Память: фраз проверяются ПОТОЧНО (колбэк walkFills), не кэшируются:
// полный словарь A1–A2 даёт ~5 млн фраз — кэш всех строк вылетал
// по памяти воркера (SIGABRT).
import { describe, it, expect } from 'vitest'
import { ALL_WORDS } from '../../shared/data/words'
import { allTemplates } from '../../shared/phrases/templates'
import { walkFills, walkFillsBounded } from '../../shared/phrases/engine'
import type { Word } from '../../shared/types'
import type { Fill, PhraseKind } from '../../shared/phrases/schema'

const ALL = new Set(ALL_WORDS.map((w) => w.id))

/** Классы проверок скана: regex → человеческое название */
const CHECKS: { name: string; ru?: RegExp; es?: RegExp }[] = [
  {
    name: 'Вы + твой/твоя',
    ru: /(?:[Вв]ы\s)(?:не\s)?[а-яё]+\s[^?.]*\bтво[йяёюи]\b/,
  },
  {
    name: 'Сестра — не женщина / Отец — мужчина',
    ru: /(?:сестра|брат|отец|мать|мама|папа|сын|дочь|семья)\s?(?:—|не)\s?(?:—\s?)?(?:мужчина|женщина|мальчик|девочка|ребёнок)/,
  },
  {
    name: 'иду в врача (движение — только к местам)',
    ru: /(?:иду|еду)\s+в\s+(?:врача|папу|маму|сестру|брата|студента|учителя|друга|доктора)/,
    es: /(?:Voy|Vas|Va|Vamos|Van) a (?:el|la) (?:padre|madre|médico|hermana|hermano|estudiante)/,
  },
  {
    name: 'голый перфект «не съели/выпили»',
    ru: /(?:не\s)?(?:съел|съела|съели|выпил|выпила|выпили)\s*[?.]*$/,
  },
  {
    name: '(Какая-то) сестра/отец — родня без неопределённости',
    ru: /\(как(?:ая|ой)-то\) (?:отец|мать|мама|папа|сестра|брат|семья|сын|дочь)/,
  },
  {
    name: 'Мы — длинные / Вы — вкусные (качества не про людей)',
    ru: /(?:^|[.!?]\s)(?:я|ты|он|она|мы|вы|они)\s+(?:не\s)?(?:длинн|коротк|вкусн|дорог|дешёв)/i,
  },
  {
    // «Eres tu hijo» / «Я мой сын» / «Ты твой сын» — возвратное
    // притяжательное при подлежащем-лице: бессмыслица. possDetOk
    // в t-pron-poss и t-want-np не даёт движку такие пары
    name: 'Я мой… / Ты твой… (возвратное притяжательное)',
    ru: /^(?:я\s+мо[йяёи]|ты\s+тво[йяёи])\b/i,
    es: /\beres\s+tu\b/i,
  },
  {
    // Точки в конце повествовательных фраз нет (зеркало vamos):
    // «Сегодня холодно», «Дайте, пожалуйста, рис»; вопросы «?» и «!» остаются
    name: 'точка в конце повествовательной фразы',
    ru: /\.$/,
    es: /\.$/,
  },
  {
    // «Мне нравится время», «нравится мой час», «нравятся его месяцы» —
    // время не «нравится» (жалоба пользователя, зеркало vamos):
    // t-like-np больше не берёт nounClass 'time'. Границы слов — lookahead,
    // \b в JS не работает с кириллицей («час» не должен ловить «часы»)
    name: 'время в «нравится» (t-like-np)',
    ru: /нрав[а-яё]*\s+(?:мой|моё|твой|твоё|его|её|наш|наше|ваш|ваше|их|какой-то|какая-то|какое-то)?\s?(?:часа?|момент[а-яё]*|месяц[а-яё]*|минут[а-яё]*|недел[а-яё]*|год[а-яё]*|день|дни|ночь|ночи|утро|вечер|время)(?=[\s.,!?]|$)/,
  },
  {
    // RU plural-only → ES sg (esInvariable): согласование по ИСПАНСКОЙ форме:
    // «Me gustan los dinero», «Me duelen los pelo», «Los dinero son…» — нет;
    // глосс уже во мн.ч. («los pantalones») не плюрализуется: «pantalonese» нет
    name: 'сломанный ES у plural-only глоссов',
    es: /pantalonese|mariscoses|los dinero|las dinero|los pelo|gustan (?:el|los) dinero|duelen (?:el|los) pelo|Estos son los dinero|Los dinero son/,
  },
  {
    // СЛИЯНИЕ ПРЕДЛОГА: a + el = al, de + el = del — «quiero a el amigo»
    // не говорят (жалоба пользователя). Lookbehind отсекает ложные
    // совпадения вида «piña el mes» (ñ/á не входят в \w в JS-regex)
    name: 'нет слияния a el / de el',
    es: /(?<![a-záéíóúñüA-ZÁÉÍÓÚÑÜ])(?:a|A) el\b|(?<![a-záéíóúñüA-ZÁÉÍÓÚÑÜ])(?:de|De) el\b/,
  },
  {
    // УТЕЧКА СОСТАВНОГО ГЛОССА: «X / Y» (и «(пояснение)») живёт в
    // карточке слова; текст фразы берёт первый/чистый вариант —
    // «un libro exacto», «Sé amar», «Meter la pata» (аудит фраз)
    name: 'составной глосс «X / Y» в тексте фразы',
    es: /\S+ \/ \S+/,
  },
]

/** Один проход по всем фразам: собирает нарушения всех классов */
function scanViolations(): { check: string; template: string; text: string }[] {
  const out: { check: string; template: string; text: string }[] = []
  for (const t of allTemplates()) {
    walkFills(t, ALL, (fill: Fill, kind: PhraseKind) => {
      let ru = ''
      let es = ''
      try {
        ru = t.render(fill, kind)
        es = (t as unknown as { es?: (f: Fill, k: PhraseKind) => string }).es?.(fill, kind) ?? ''
      } catch {
        return // шаблон с недостроенной заливкой не даёт фразы
      }
      for (const c of CHECKS) {
        if (c.ru && c.ru.test(ru)) out.push({ check: c.name, template: t.id, text: ru })
        if (c.es && c.es.test(es)) out.push({ check: `${c.name} (es)`, template: t.id, text: es })
      }
    })
  }
  return out
}

describe('жалобы «так не говорят» — зеркальные классы в davai', () => {
  it('скан всех фраз — ни один класс не нарушен', () => {
    const bad = scanViolations()
    for (const v of bad) expect(`${v.check} [${v.template}]: ${v.text}`).toBe('')
    expect(bad.length).toBe(0)
  }, 300_000)

  it('«убирать» — только помещения: «убрал книгу/телефон» не генерируем', () => {
    for (const t of allTemplates()) {
      walkFills(t, ALL, (fill: Fill, kind: PhraseKind) => {
        let ru = ''
        try {
          ru = t.render(fill, kind)
        } catch {
          return
        }
        if (!/убр[а-яё]/.test(ru)) return
        expect(`${t.id}: ${ru}`, ru).toMatch(/дом|полу|ковр|диван|плит/)
      }, { maxLeaves: 60_000 })
    }
  }, 300_000)

  // ЛИЧНОЕ «a» + СЕМАНТИКА querer/знать (жалоба пользователя:
  // «quiero al — это любить, а не знать»):
  // - «любить» о лице/питомце → querer с личным «a» («Quiere al gato»);
  //   «учить» о лице → enseñar с «a» («Enseña al niño»); «посещать»
  //   о лице → visitar с «a» — свойство глагола (verbWithPersonalA)
  // - «знать» о лице → conocer («Conoce a la mamá»), о факте → saber;
  //   querer-формы при русском «зна…»-глаголе не генерируются
  //   (легальная пара «хочу знать» → «Quiero saber» исключена)
  it('personal-a: одушевлённое дополнение всегда с «a …/al …»', () => {
    const walk = (t: ReturnType<typeof allTemplates>[number], cb: (fill: Fill, kind: PhraseKind) => void) =>
      walkFillsBounded(t, ALL, cb, { maxLeaves: 150_000 })
    for (const t of allTemplates()) {
      walk(t, (fill, kind) => {
        let ru = ''
        let es = ''
        try {
          ru = t.render(fill, kind)
          es = t.es(fill, kind)
        } catch {
          return
        }
        const v = fill['v'] as Word | undefined
        const o = (fill['o#noun'] ?? fill['np#noun']) as Word | undefined
        if (!v?.verb || !o) return
        const cls = v.verb.objClasses ?? []
        if (!cls.includes('person') && !cls.includes('family')) return
        if (o.nounClass !== 'person' && o.nounClass !== 'family' && o.nounClass !== 'animal') return
        // голое мн.ч. без артикля («Quiero amigos») — «a» не нужна
        const prim = o.es.split('/')[0].trim()
        const bare = prim.replace(/^(el|la|los|las)\s+/, '')
        const stem = (bare.length >= 5 ? bare : bare.replace(/[ao]$/, (c) => (c === 'a' ? 'as' : 'os'))).slice(0, 5)
        const hasDet = new RegExp(`\\b(?:el|la|los|las|mi|mis|tu|tus|su|sus|un|una|este|esta|estos|estas)\\s*${stem}`, 'i').test(es)
        if (!hasDet) return
        expect(
          `${t.id}: ${ru} → ${es}`,
          'одушевлённое дополнение без личного «a»',
        ).toMatch(/\b(?:al|a\s+(?:el|la|los|las|mi|mis|tu|tus|su|sus|un|una|este|esta|estos|estas))\b/i)
      })
    }
  }, 300_000)

  it('семантика: querer не отвечает за «знать», saber/conocer — за «любить»', () => {
    const quererRe = /\b(?:quiero|quieres|quiere|queremos|quieren|querr)/i
    const saberRe = /\b(?:sé|sabes|sabe|sabemos|saben|conozco|conoces|conoce|conocemos|conocen)\b/i
    const znaRu = /(?:^|[^а-яёА-ЯЁ])зна(?:ю|ешь|ет|ем|ете|ют|ть)\b/
    const lubRu = /(?:^|[^а-яёА-ЯЁ])люб(?:лю|ишь|ит|им|ите|ят|ить|овь)\b/
    const khotetRu = /(?:^|[^а-яёА-ЯЁ])хо(?:чу|чешь|чет|тим|тите|тят|ть)\b/
    const umetRu = /(?:^|[^а-яёА-ЯЁ])ум(?:ею|еешь|еет|еем|еете|еют|еть)\b/
    for (const t of allTemplates()) {
      walkFillsBounded(t, ALL, (fill: Fill, kind: PhraseKind) => {
        let ru = ''
        let es = ''
        try {
          ru = t.render(fill, kind)
          es = t.es(fill, kind)
        } catch {
          return
        }
        // «хочу знать» → «Quiero saber» — модальный querer легален
        if (quererRe.test(es) && znaRu.test(ru) && !khotetRu.test(ru)) {
          expect(`${t.id}: ${ru} → ${es}`, 'querer при русском «зна…»').toBe('')
        }
        // «умеешь любить» → «Sabes amar» — saber при «уметь» легален
        if (saberRe.test(es) && lubRu.test(ru) && !umetRu.test(ru)) {
          expect(`${t.id}: ${ru} → ${es}`, 'saber/conocer при русском «люби…»').toBe('')
        }
      })
    }
  }, 300_000)
})
