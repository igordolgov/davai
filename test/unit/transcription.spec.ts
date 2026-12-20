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
    expect(transcribeWord('мно́го')).toBe('мно́га') // ударное о — г сохраняется (корневое, не окончание)
    // «никого́»: г → в даже под ударением, ударное «о» остаётся «о»
    // (жалоба на транскрипцию «никого» в сборке фразы)
    expect(transcribeWord('никого')).toBe('нʼикаво́')
    expect(transcribeWord('никого́')).toBe('нʼикаво́')
    expect(transcribeWord('большо́го')).toBe('балʼшо́ва')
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
    expect(transcribeWord('счёт')).toBe('щʼот') // сч → [щ]
    expect(transcribeWord('холодно')).toBe('хо́лна') // «д» не произносится
  })
})

describe('ударение форм глагола (formsAccent → Conjugación и фразы)', () => {
  it('платить: плачу́, пла́тишь, пла́тит — по словарю Зализняка', () => {
    expect(transcribeWord('плачу', 'lat')).toBe('plachú')
    expect(transcribeWord('платишь', 'lat')).toBe("plát'ish")
    expect(transcribeWord('платит', 'lat')).toBe("plát'it")
    expect(transcribeWord('платим', 'lat')).toBe("plát'im")
    expect(transcribeWord('платите', 'lat')).toBe("plát'it'i") // финальное е без ударения — иканье
    // платя́т — ударение на окончание (по Зализняку): [платʼа́т]
    expect(transcribeWord('платят', 'lat')).toBe("plat'át")
    expect(transcribeWord('платишь')).toBe('пла́тʼиш')
    expect(transcribeWord('плачу')).toBe('плачʼу́')
  })

  it('подвижное ударение: лю́бишь, хо́чешь, мо́жет, смо́тришь, пи́шешь, е́ду', () => {
    expect(transcribeWord('любишь', 'lat')).toBe("l'úb'ish")
    expect(transcribeWord('любят', 'lat')).toBe("l'úb'it") // лю́бят — заударное -ят редуцируется (иканье)
    expect(transcribeWord('хочешь', 'lat')).toBe('jóchish') // хо́чешь — финальное е редуцируется (иканье)
    expect(transcribeWord('хотят', 'lat')).toBe("jat'át") // хотя́т — ударение на окончание
    expect(transcribeWord('хотим', 'lat')).toBe("jót'im")
    expect(transcribeWord('можешь', 'lat')).toBe('mózhish') // после ж — ыканье: [мóжыш], ы в латинице — i
    expect(transcribeWord('могут', 'lat')).toBe('mógut')
    expect(transcribeWord('смотришь', 'lat')).toBe("smótr'ish")
    expect(transcribeWord('смотрю', 'lat')).toBe("smatr'ú")
    expect(transcribeWord('пишешь', 'lat')).toBe("p'íshish") // пи́шешь — ударное и; финальное е после ш — ыканье
    expect(transcribeWord('еду', 'lat')).toBe('yédu') // е́ду — не «еду́»
    expect(transcribeWord('работаю', 'lat')).toBe('rabótayu')
    expect(transcribeWord('читаю', 'lat')).toBe('chitáyu')
    expect(transcribeWord('знаю', 'lat')).toBe('znáyu')
    expect(transcribeWord('делаю', 'lat')).toBe("d'élayu")
    expect(transcribeWord('нравится', 'lat')).toBe("nráv'itsa")
    expect(transcribeWord('нравлюсь', 'lat')).toBe("nrávl'us'")
  })

  it('ь перед гласной — разделительный: звучит йот', () => {
    // «пью» → [пʼйу], «семья́» → [сʼимʼйа́]: ь — разделитель, а не
    // только мягкость; иначе «семья» читается как «сими» (simia!)
    expect(transcribeWord('пью', 'lat')).toBe("p'yu")
    expect(transcribeWord('пьёшь', 'lat')).toBe("p'yosh")
    expect(transcribeWord('пьют', 'lat')).toBe("p'yut")
    expect(transcribeWord('семья', 'lat')).toBe("s'im'yá") // семья́ → [симья] (запрос пользователя); ударение на я́
    expect(transcribeWord('семья')).toBe('сʼимʼйа́')
    // ь перед согласным — только мягкость, йота нет
    expect(transcribeWord('письмо́', 'lat')).toBe("p'is'mó")
  })

  it('формы глагола в целой фразе берут ударение из словаря', () => {
    // «во́ду» — ударение на «о» (NOUN_STRESS); раньше эвристика
    // ставила его на последний слог: «vadú» — ошибка
    expect(transcribeRu('Мы платим за воду.', 'lat')).toBe("mi plát'im za vódu")
    // «телеви́зор» — словарное ударение (урок 39); безударная финальная «о»
    // редуцируется (аканье) → izár, ударная «и» остаётся í; безударные е —
    // иканье → i («t'il'iv'ízar» — как в кириллице)
    expect(transcribeRu('Он смотрит телевизор.', 'lat')).toBe("on smótr'it t'il'iv'ízar")
    expect(transcribeRu('Я плачу за кофе.', 'lat')).toBe('ya plachú za kóf\'i') // финальное е без ударения — иканье [ко́ф’ь]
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

// ============================================================
// Ударение в формах существительных (NOUN_STRESS): у русских
// существительных ударение подвижное, эвристика «последний слог»
// ошибалась («в городе» → [вгарадэ́] вместо [вго́радэ])
// ============================================================
describe('ударение форм существительных (NOUN_STRESS)', () => {
  it('косвенные падежи с ударением на основе', () => {
    expect(transcribeRu('в магазине')).toBe('вмагазʼи́нʼи')
    expect(transcribeRu('в городе')).toBe('вго́радʼи')
    expect(transcribeRu('на работе')).toBe('на рабо́тʼи')
    expect(transcribeRu('в ресторане')).toBe('врʼистара́нʼи')
    expect(transcribeRu('в школе')).toBe('фшко́лʼи')
  })

  it('формы мн.ч. с ударением на основе', () => {
    expect(transcribeWord('дети')).toBe('дʼэ́тʼи')
    expect(transcribeWord('яблоки')).toBe('йа́блакʼи')
    expect(transcribeWord('школы')).toBe('шко́лы')
    expect(transcribeWord('книги')).toBe('кнʼи́гʼи')
    expect(transcribeWord('песни')).toBe('пʼэ́снʼи')
    expect(transcribeWord('женщины')).toBe('жэ́нщʼины')
  })

  it('род. мн.ч. (счёт «пять …»)', () => {
    expect(transcribeRu('пять магазинов')).toBe("пʼатʼ магазʼи́наф")
    expect(transcribeRu('пять минут')).toBe("пʼатʼ мʼину́т")
    expect(transcribeRu('нет телефонов')).toBe("нʼэт тʼилʼифо́наф")
  })

  it('особое ударение вин. ед.ч. и орфоэпические исключения', () => {
    expect(transcribeWord('воду')).toBe('во́ду') // Я пью воду
    expect(transcribeWord('семью')).toBe('сʼэ́мʼйу')
    expect(transcribeWord('деньги')).toBe('до́нʼкʼи') // орфоэпическая норма: е→о, г→к
    expect(transcribeWord('денег')).toBe('до́нʼк')
    expect(transcribeWord('дует')).toBe('ду́йт')
  })

  it('прошедшее время — ударение как в инфинитиве', () => {
    expect(transcribeWord('работал')).toBe('рабо́тал')
    expect(transcribeWord('читала')).toBe('чʼита́ла')
    expect(transcribeWord('ехал')).toBe('йэ́хал')
    expect(transcribeWord('хотел')).toBe('хатʼэ́л')
  })

  it('косвенные формы прилагательных', () => {
    expect(transcribeWord('нового')).toBe('но́вава')
    expect(transcribeWord('красивого')).toBe('красʼи́вава')
    expect(transcribeWord('большого')).toBe('балʼшо́ва') // ого→ово: ударное о остаётся «о»
    expect(transcribeWord('вкусного')).toBe('фку́снава')
  })

  it('особые формы «дождь»', () => {
    expect(transcribeWord('дожда')).toBe('дажда́')
    expect(transcribeWord('дождём')).toBe('даждʼо́м')
  })
})

// ============================================================
// Латиница (произносительная, приоритет в приложении):
// испаноговорящий читает её без знания кириллицы — сочетания
// sh/ch/ts/j/y знакомы, ударный слог — острое ударение (á é í ó ú),
// смягчение перед е/и/ё/я/ю/ь — апостроф (n'e, d'évushka).
// Редукция ТА ЖЕ, что в кириллице: безударные е/я → i (иканье),
// после ж/ш/ц → i из «ы» (ыканье), слово-финальное я → a
// (запрос пользователя: «щека» → [sh'iká], «семья» → [s'im'yá]).
// ============================================================
describe('латинская транскрипция', () => {
  it('базовые соответствия: оглушение, редукция, ударение акцентом', () => {
    expect(transcribeWord('брат', 'lat')).toBe('brat') // односложное — без акцента
    expect(transcribeWord('го́род', 'lat')).toBe('górat')
    expect(transcribeWord('молоко́', 'lat')).toBe('malakó')
    expect(transcribeWord('спаси́бо', 'lat')).toBe("spas'íba") // с мягкое перед и
    expect(transcribeWord('футбол', 'lat')).toBe('fudból')
  })

  it('испанские сочетания: х→j, ш→sh, ч→ch, ц→ts, й→y', () => {
    expect(transcribeWord('де́вушка', 'lat')).toBe("d'évushka") // д мягкое перед е
    expect(transcribeWord('учи́ться', 'lat')).toBe('uchítsa')
    expect(transcribeWord('лёгкий', 'lat')).toBe("l'ójk'iy") // гк → хк → jk; л/к мягкие
    expect(transcribeWord('юг', 'lat')).toBe('yuk') // йот в начале слова
    expect(transcribeWord('моё', 'lat')).toBe('mayó') // йот после гласной
  })

  it('смягчение перед е/и/ё/я/ю — апостроф; врождённо мягкие ч/щ — без метки', () => {
    expect(transcribeWord('нет', 'lat')).toBe("n'et")
    expect(transcribeWord('ночь', 'lat')).toBe('noch')
    expect(transcribeWord('жена́', 'lat')).toBe('zhiná') // ж твёрдый — ыканье: [жына́]; ы в латинице — i
    expect(transcribeWord('Извините', 'lat')).toBe("izv'in'ít'i")
  })

  it('иканье в латинице: безударные е/я → i, ударное е остаётся e (запрос пользователя)', () => {
    // «щека», «семья» должны читаться [щика]/[sh'iká], [симья]/[s'im'yá]
    // — «как пишется» ([sh'eká], [s'em'yá]) вводило в заблуждение о
    // произношении. При этом ударное е свою букву хранит («шея» →
    // shéya — прежняя жалоба о [shiyá] была именно о НЕверном
    // ударении), а слово-финальное я звучит кратким [а] («песня» →
    // p'ésn'a, не «песни»)
    expect(transcribeWord('щека', 'lat')).toBe("sh'iká") // [щика]
    expect(transcribeWord('семья', 'lat')).toBe("s'im'yá") // [симья]
    expect(transcribeWord('шея', 'lat')).toBe('shéya') // ше́я — ударное е остаётся e (NOUN_STRESS sg 1)
    expect(transcribeWord('время', 'lat')).toBe("vr'ém'a") // финальное я → а, не [vr'ém'i]
    expect(transcribeWord('песня', 'lat')).toBe("p'ésn'a") // не «p'ésn'i» («песни»)
    expect(transcribeWord('зеркало', 'lat')).toBe("z'irkála") // иканье
    expect(transcribeWord('морковь', 'lat')).toBe("markóf'") // словарное морко́вь (было мо́рковь → mórkaf')
    expect(transcribeWord('язык', 'lat')).toBe('yizík') // [йизы́к]
    expect(transcribeWord('неделя', 'lat')).toBe("n'id'él'a") // первая е без ударения — иканье
    expect(transcribeWord('тётя', 'lat')).toBe("t'ót'a")
    expect(transcribeWord('месяц', 'lat')).toBe("m'és'its") // заударное -яц — иканье
    // аканье сохраняется: молоко́ → malakó
    expect(transcribeWord('молоко́', 'lat')).toBe('malakó')
  })

  it('ударение лемм, у которых ruAccent отсутствовал (аудит словаря)', () => {
    expect(transcribeWord('любовь', 'lat')).toBe("l'ubóf'")
    expect(transcribeWord('потолок', 'lat')).toBe('patalók')
    expect(transcribeWord('пешеход', 'lat')).toBe("p'ishijót") // безударное е → иканье, е после ш — ыканье
    expect(transcribeWord('звонок', 'lat')).toBe('zvanók')
    expect(transcribeWord('ремень', 'lat')).toBe("r'im'én'") // первая е без ударения — иканье
    // формы по NOUN_STRESS
    expect(transcribeWord('потолки')).toBe('паталкʼи́') // потолки́
    expect(transcribeWord('ремня')).toBe('рʼимнʼа́') // ремня́
    expect(transcribeWord('шеи')).toBe('шэ́йи') // ше́и
  })

  it('ударение из словаря: слова фраз-формул («Доброе» → до́брое)', () => {
    // Фразы в упражнениях рендерятся БЕЗ меток ударения, а «до́брое
    // у́тро» хранится в словаре одной строкой — её части обязаны
    // находить ударение по отдельности (раньше «Доброе» → «dabrayé»:
    // редукция «до» + ложное ударение на последний слог)
    expect(transcribeWord('Доброе', 'lat')).toBe('dóbraya') // финальное е после гласной → [ийа]
    expect(transcribeRu('Доброе утро', 'lat')).toBe('dóbraya útra')
    expect(transcribeWord('добрый', 'lat')).toBe('dóbriy')
  })

  it('перенос ударного слога на формы прилагательных/определителей', () => {
    // У прилагательных ударение закреплено за слогом от начала:
    // хоро́ший → хоро́шее/хоро́шая; э́тот → э́того/э́той; на́ш → на́ша/на́шего
    expect(transcribeWord('хорошее', 'lat')).toBe('jaróshiya') // е после ж — ыканье → i, финальное е → [ийа]
    // Безударное «я» после гласной — [айа]: «хорошая» → [joróshaya]
    // (раньше было [ийи] — жалоба «sv'idán'iyi» на «до свидания»)
    expect(transcribeWord('хорошая', 'lat')).toBe('jaróshaya')
    expect(transcribeWord('свидания', 'lat')).toBe("sv'idán'iya")
    expect(transcribeWord('этого', 'lat')).toBe('étava')
    expect(transcribeWord('этой', 'lat')).toBe('étay')
    expect(transcribeWord('наша', 'lat')).toBe('násha')
    expect(transcribeWord('наши', 'lat')).toBe('náshi')
    expect(transcribeWord('нашего', 'lat')).toBe('náshiva') // ого→ава, е после ж — ыканье → i
  })

  it('частные слова — тоже латиницей', () => {
    expect(transcribeWord('что', 'lat')).toBe('shto')
    expect(transcribeWord('конечно', 'lat')).toBe('kanéshna')
    // мягкое т в «-те» — апостроф ([здра́ствуйтʼе] — орфоэпический словарь)
    expect(transcribeWord('здра́вствуйте', 'lat')).toBe("zdrástvuyt'e")
    expect(transcribeWord('дождь', 'lat')).toBe("dósht'") // мягкость ь — апостроф
    expect(transcribeWord('счёт', 'lat')).toBe("sh'ot") // сч → [щ]; щ — sh' ([sh'iká] — щека́)
    expect(transcribeWord('холодно', 'lat')).toBe('jólna') // «д» не произносится
  })

  it('фразы: клитики и пунктуация — как в кириллице', () => {
    expect(transcribeRu('с бра́том', 'lat')).toBe('zbrátam')
    expect(transcribeRu('у меня́', 'lat')).toBe("u m'in'á") // безударное е — иканье
    expect(transcribeRu('Нет, не хочу́.', 'lat')).toBe("n'et n'i jachú") // безударное «не» — иканье, как в кириллице
    expect(transcribeRu('hola', 'lat')).toBe('')
  })

  it('кириллица по умолчанию не изменилась', () => {
    expect(transcribeRu('спаси́бо')).toBe('спасʼи́ба')
    expect(transcribeWord('го́род')).toBe('го́рат')
  })

  it('инвариант: шаблоны транскрибируются латиницей (только латиница + акценты)', () => {
    const known = new Set(ALL_WORDS.map((w) => w.id))
    const templates = allTemplates().filter((t) => countTemplate(t, known) > 0)
    let checked = 0
    for (const t of templates) {
      let fills = 0
      for (let attempt = 0; attempt < 10 && fills < 2; attempt++) {
        const fill = sampleFill(t, known, Math.random)
        if (!fill) continue
        fills++
        for (const variant of t.variants) {
          const ru = t.render(fill, variant)
          const tr = transcribeRu(ru, 'lat')
          expect(tr.length, `«${ru}» (${t.id}/${variant}) → пустая латиница`).toBeGreaterThan(0)
          expect(
            /^[a-záéíóú' ,!?-]*$/u.test(tr),
            `«${ru}» → «${tr}»: посторонние символы в латинице`,
          ).toBe(true)
          checked++
        }
      }
    }
    expect(checked).toBeGreaterThan(20)
  })
})
