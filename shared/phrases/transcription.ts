// ============================================================
// shared/phrases/transcription.ts — практическая русская
// транскрипция («¡Davai!» показывает её в [квадратных скобках]
// рядом с русским словом/фразой). Два письма:
//   'cyr' — «школьный» стиль кириллицей, как в учебниках РКИ;
//   'lat' — латиница «читается как пишется» для испаноговорящих
//           (приоритет в приложении): знакомые сочетания и ОСТРОЕ
//           УДАРЕНИЕ на ударном слоге, как в испанском.
//
// Что учитывается (просьба пользователя):
// 1. Редукция безударных гласных:
//    - а/о без ударения → [а] («молоко́» → [малако́], «го́род» → [го́рат]);
//    - е/я без ударения → [и] («меня́» → [минʼа́]); после ж/ш/ц → [ы]
//      («жена́» → [жына́]); жи/ши/ци всегда [жы/шы/цы] («жир» → [жыр]);
//    - ё всегда ударное → [о] («лёгкий» → [лʼэ́хкʼий]).
// 2. Оглушение звонких согласных:
//    - на конце слова («дуб» → [дуп], «го́род» → [го́рат]);
//    - перед глухими внутри слова («сказка» → [скаска], «ло́жка» → [ло́шка],
//      «за́втра» → [за́фтра], «вчера́» → [фчера́]);
//    - обратное озвончение глухих перед звонкими («сде́лать» → [здʼэ́лать],
//      «футбол» → [фудбол], «о́тдых» → [о́дых]); «в» не озвончает
//      предыдущий согласный («свой» → [свой]).
// Дополнительно (стандарт учебников):
//    - мягкость согласных («нет» → [нʼэт]) и йотация («моё» → [майо́]);
//    - -тся/-ться → [ца] («учи́ться» → [учи́ца]);
//    - окончания -ого/-его → [ава/ева] («кра́сного» → [кра́снава],
//      «всего́» → [фсиво́]);
//    - гк → [хк] («лёгкий» → [лʼэ́хкʼий]);
//    - немые согласные: вств → ств («чувство»), лнц → нц («со́лнце»),
//      рдц → рц («се́рдце»);
//    - частные слова: что/чтобы → [што/штобы], конечно/скучно/точно →
//      …[шна], сегодня → [сиво́дня], ничего/чего/кого → [чиво/каво],
//      дождь → [до́штʼ], бог → [бох], здравствуйте → [здра́ствуйте].
//
// Ударение берётся из входа (метки U+0301 в строках с ударениями,
// «ё» = всегда ударное) либо из словаря (ruAccent + все формы слова);
// если ни там ни там нет — у односложных слов единственный гласный
// ударный, у служебных слов (к/с/в/не/и…) все гласные безударные,
// у прочих ударным считается последний слог (приближение).
// ============================================================

import { ALL_WORDS } from '../data/words'
import { ruAdjForm } from './ru-morph'
import { ruNumberForm } from './ru-morph'
import { ruNounForm } from './ru-morph'
import { ruVerbPast } from './ru-morph'
import { stripAccent } from './ru-morph'
import { tileKey } from './tile-colors'
import type { RuCase, Word } from '../types'
import { RU_CASES } from '../types'

/** Мягкость согласного в транскрипции — апостроф после буквы */
const SOFT_MARK = '\u02BC'

/** Знак ударения (комбинирующий), как в данных словаря */
const STRESS = '\u0301'

/** Метка смягчения в латинице — апостроф после согласного
 *  (n'e, d'évushka — просьба пользователя) */
const LAT_SOFT_MARK = "'"

// ============================================================
// Латинская запись (восприятие испаноговорящего):
//   х → j (jugar), ш → sh (show), ч → ch (chico), ж → zh,
//   щ → shch, ц → ts, й → y (yo), ы → i, э → e.
// Смягчение согласного перед е/и/ё/я/ю (и ь) — апостроф после
// согласного (n'e, d'évushka, s'íba — просьба пользователя);
// врождённо мягкие ч/щ не помечаются: сочетания ch/sh испаноговорящий
// и так читает мягко, апостроф только мешает читать. Ударный
// гласный — с острым ударением (á é í ó ú — precomposed,
// рендерится везде). Фонетические правила те же, что у
// кириллической записи: редукция безударных, оглушение/озвончение,
// йотация.
// ============================================================
const LAT_CONS: Record<string, string> = {
  б: 'b', в: 'v', г: 'g', д: 'd', ж: 'zh', з: 'z', й: 'y', к: 'k',
  л: 'l', м: 'm', н: 'n', п: 'p', р: 'r', с: 's', т: 't', ф: 'f',
  х: 'j', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'shch',
}
/** ы звучит близко к испанскому i — отображаем в i */
const LAT_VOWEL: Record<string, string> = {
  а: 'a', э: 'e', ы: 'i', и: 'i', о: 'o', у: 'u',
}
/** Ударный гласный — с острым ударением */
const LAT_STRESSED: Record<string, string> = { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú' }

/** Скрипт транскрипции: 'lat' — латиница (приоритет в приложении),
 *  'cyr' — учебная кириллица */
export type TranscriptionScript = 'lat' | 'cyr'

const VOWELS = new Set(['а', 'е', 'ё', 'и', 'о', 'у', 'ы', 'э', 'ю', 'я'])
/** Всегда твёрдые согласные (не смягчаются перед е/и/я/ё/ю/ь) */
const HARD = new Set(['ж', 'ш', 'ц'])
/** Всегда мягкие согласные (мягкость отмечается всегда) */
const SOFT_ALWAYS = new Set(['ч', 'щ'])
/** Звонкие шумные (оглушаются) */
const VOICED = new Set(['б', 'в', 'г', 'д', 'ж', 'з'])
/** Глухие шумные, которые сами озвончаются перед звонкими
 *  (х/ц/ч/щ не озвончаются никогда) */
const VOICELESS = new Set(['п', 'ф', 'к', 'т', 'ш', 'с'])
/** Все глухие шумные: предыдущий звонкий перед любым из них
 *  оглушается («вчера́» → [фчера́], «дождь» → [доштʼ]) */
const VOICELESS_EXT = new Set([...VOICELESS, 'х', 'ц', 'ч', 'щ'])
const DEVOICE: Record<string, string> = { б: 'п', в: 'ф', г: 'к', д: 'т', ж: 'ш', з: 'с' }
const VOICE: Record<string, string> = { п: 'б', ф: 'в', к: 'г', т: 'д', ш: 'ж', с: 'з' }

/** Односложные служебные слова — все гласные безударные (клитики) */
const CLITICS = new Set([
  'в', 'во', 'с', 'со', 'к', 'ко', 'о', 'об', 'от', 'из', 'без', 'под',
  'у', 'на', 'за', 'по', 'до', 'для',
  'не', 'ни', 'и', 'а', 'но', 'да', 'же', 'ли', 'бы', 'б', 'ж', 'ль',
])

/** Клитики на шумный согласный — фонетически сливаются со следующим
 *  словом (уподобление работает через пробел: «с бра́том» → [збра́там],
 *  «о́т дру́га» → [аддру́га]) */
const FUSION = new Set(['в', 'с', 'к', 'из', 'без', 'от', 'под', 'об'])

/** Частные случаи произношения (ключ — слово без ударений/ё,
 *  значение — готовая транскрипция с метками ударения) */
const EXCEPTIONS: Record<string, string> = {
  'что': 'што',
  'чтобы': 'штобы',
  'чтоб': 'штоп',
  'ничего': 'ничиво',
  'чего': 'чиво',
  'кого': 'каво',
  'конечно': `канэ${STRESS}шна`,
  'скучно': `ску${STRESS}шна`,
  'точно': `то${STRESS}шна`,
  'нарочно': `наро${STRESS}шна`,
  'яичница': `яи${STRESS}шница`,
  'сегодня': `сиво${STRESS}дня`,
  'дождь': `до${STRESS}шт${SOFT_MARK}`,
  'бог': 'бох',
  'здравствуйте': `здра${STRESS}ствуйте`,
  // «д» не произносится: холодно → [хо́лна]
  'холодно': `хо${STRESS}лна`,
  // «деньги» — норма произношения (орфоэпический словарь): е→о, г→к
  'деньги': `до${STRESS}н${SOFT_MARK}к${SOFT_MARK}и`,
  // род. п.: нет де́нег → [до́нʼк]
  'денег': `до${STRESS}н${SOFT_MARK}к`,
  // «дует» — ударение на «у» (эвристика ставит его на последний слог)
  'дует': `ду${STRESS}йт`,
}

// ============================================================
// Ударение в формах существительных. У русских существительных
// ударение ПОДВИЖНОЕ, эвристика «последний слог» для склоняемых
// форм ошибается («в магазине» → [магази́не], а не [магазэне́];
// «дети» → [де́ти]; «пять минут» → [мину́т]). Таблица задаёт
// ударную гласную каждой формы: число (1-based номер гласной от
// начала) или 'f' (последняя гласная); sg/pl — на все падежи либо
// карта по падежу ({ all, gen, dat… }); accSg — особое вин. ед.ч.
// (во́ду, се́мью); plGen — род. мн.ч. (и вин. мн.ч. одушевлённых —
// та же форма). Формы с «ё» не нуждаются в таблице (ё всегда
// ударная).
// ============================================================
type Stress = number | 'f'
type CaseStress = { all?: Stress } & Partial<Record<RuCase, Stress>>
type NounStressSpec = {
  sg?: Stress | CaseStress
  pl?: Stress | CaseStress
  accSg?: Stress
  plGen?: Stress
}

const NOUN_STRESS: Record<string, NounStressSpec> = {
  // --- семья (урок 3)
  'n-semya': { sg: 'f', accSg: 1, pl: 1 },            // семьи́/семье́; се́мью; се́мьи/се́мей/се́мьям
  'n-mama': { sg: 1, pl: 1 },                          // ма́мы/ма́ме/ма́му/ма́мой; ма́мы/ма́м
  'n-papa': { sg: 1, pl: 1 },                          // па́пы/па́пе
  'n-mat': { sg: 1, pl: 1, plGen: 3 },                 // ма́тери/ма́терью; матере́й
  'n-otets': { sg: 'f', pl: 'f' },                     // отца́/отцу́/отцо́м/отце́; отцы́/отцо́в
  'n-brat': { sg: 1, pl: 1 },                          // бра́та; бра́тья/бра́тьев/бра́тьям
  'n-sestra': { sg: 'f', pl: 1 },                      // сестры́/сестре́/сестру́; сёстры/сестёр
  'n-syn': { sg: 1, pl: 'f', plGen: 3 },               // сы́на; сыновья́; сынове́й
  'n-doch': { sg: 1, pl: 1, plGen: 3 },                // до́чери/до́черью; дочере́й
  'n-zhena': { sg: 'f', pl: 1 },                       // жены́/жене́/жену́; жёны/жён/жёнам
  'n-muzh': { sg: 1, pl: 'f', plGen: 2 },              // му́жа; мужья́; муже́й
  'n-rebenok': { sg: 1, pl: 1, plGen: 2 },             // ребёнка; де́ти/де́тям; дете́й
  'n-drug': { sg: 1, pl: 'f', plGen: 2 },              // дру́га; друзья́; друзе́й
  'n-podruga': { sg: 2, pl: 2 },                       // подру́ги/подру́ге/подру́гу; подру́г
  // --- люди и профессии (урок 4)
  'n-chelovek': { sg: 3, pl: { all: 1, gen: 2, instr: 'f' } }, // челове́ка; лю́ди/лю́дям; люде́й; людьми́
  'n-muzhchina': { sg: 2, pl: 2 },                     // мужчи́ны/мужчи́не/мужчи́ну
  'n-zhenshchina': { sg: 1, pl: 1 },                   // же́нщины/же́нщин
  'n-student': { sg: 2, pl: 2 },                       // студе́нта/студе́нты
  'n-studentka': { sg: 2, pl: 2 },
  'n-vrach': { sg: 'f', pl: 'f' },                     // врача́/врачу́/врачо́м; врачи́/врачо́в
  'n-uchitel': { sg: 1, pl: 'f', plGen: 4 },           // учи́теля; учителя́; учителе́й
  'n-uchitelnitsa': { sg: 2, pl: 2 },
  'n-kubinets': { sg: 2, pl: 2 },                      // куби́нца/куби́нцы/куби́нцев
  'n-kubinka': { sg: 2, pl: 2 },
  'n-russkiy': { sg: 1, pl: 1 },                       // ру́сского/ру́сским; ру́сские
  'n-russkaya': { sg: 1, pl: 1 },
  // --- еда и напитки (урок 5)
  'n-khleb': { sg: 1 },                                // хле́ба/хле́бу
  'n-voda': { sg: 'f', accSg: 1, pl: 1 },              // воды́/воде́/водо́й; во́ду; во́ды/во́дам
  'n-moloko': { sg: 'f' },                             // молока́/молоку́/молоко́м
  'n-kofe': { sg: 1, pl: 1 },                          // ко́фе (не склоняется)
  'n-chay': { sg: 1 },                                 // ча́я/ча́ю/ча́ем
  'n-sakhar': { sg: 1 },                               // са́хара/са́хару
  'n-sol': { sg: 1 },                                  // со́ли/со́лью
  'n-sup': { sg: 1 },                                  // су́па/су́пу
  'n-myaso': { sg: 1 },                                // мя́са/мя́су
  'n-ryba': { sg: 1, pl: 1 },                          // ры́бы/ры́бу; ры́бы/ры́бам
  'n-syr': { sg: 1 },                                  // сы́ра/сы́ру
  'n-yaytso': { sg: 'f', pl: 1 },                      // яйца́/яйцу́/яйцо́м; я́йца/я́иц/я́йцам
  'n-yabloko': { sg: 1, pl: 1 },                       // я́блока/я́блоки/я́блок
  'n-frukt': { sg: 1, pl: 1 },
  'n-ris': { sg: 1 },                                  // ри́са
  'n-kuritsa': { sg: 1, pl: 1 },
  'n-maslo': { sg: 1 },                                // ма́сла
  // --- город и места (урок 7)
  'n-dom': { sg: 1, pl: 'f' },                         // до́ма/до́му; дома́/домо́в/дома́м
  'n-rabota': { sg: 2 },                               // рабо́ты/рабо́те/рабо́ту
  'n-shkola': { sg: 1, pl: 1 },                        // шко́лы/шко́ле; шко́лы/шко́л/шко́лам
  'n-magazin': { sg: 3, pl: 3 },                       // магази́на/магази́не; магази́ны/магази́нов
  'n-restoran': { sg: 3, pl: 3 },
  'n-gorod': { sg: 1, pl: 'f' },                       // го́рода/го́роде; города́/городо́в
  'n-ulitsa': { sg: 1, pl: 1 },
  'n-park': { sg: 1, pl: 1, plGen: 'f' },              // па́рка/па́рки; парко́в
  'n-bolnitsa': { sg: 2, pl: 2 },
  'n-kafe': { sg: 'f', pl: 'f' },                      // кафе́ (не склоняется)
  // --- время (урок 10)
  'n-vremya': { sg: 1, pl: 'f' },                      // вре́мени; времена́/времена́м
  'n-den': { sg: 'f', pl: 'f' },                       // дня́/дню́/дне́; дни́/дней/дня́м
  'n-noch': { sg: 1 },                                 // но́чи/но́чью
  'n-utro': { sg: 1, pl: 1 },
  'n-vecher': { sg: 1, pl: 'f' },                      // ве́чера/ве́чером; вечера́/вечеро́в
  'n-nedelya': { sg: 2, pl: 2 },
  'n-mesyats': { sg: 1, pl: 1 },
  'n-chas': { sg: 1, pl: 'f' },                        // ча́са/ча́су; часы́/часо́в/часа́м
  'n-minuta': { sg: 2, pl: 2, plGen: 'f' },            // мину́ты; мину́т (счёт)
  'n-god': { sg: 1, pl: 'f' },                         // го́да; года́/года́м
  'n-zhizn': { sg: 1 },                                // жи́зни/жи́знью
  // --- вещи (урок 13)
  'n-kniga': { sg: 1, pl: 1 },
  'n-muzyka': { sg: 1 },
  'n-kino': { sg: 'f', pl: 'f' },                      // кино́ (не склоняется)
  'n-futbol': { sg: 2 },
  'n-sport': { sg: 1 },
  'n-pesnya': { sg: 1, pl: 1 },                        // пе́сни/пе́сню; пе́сни/пе́сен
  'n-telefon': { sg: 3, pl: 3 },
  'n-kompyuter': { sg: 2, pl: 2 },
  'n-dengi': { pl: 'f' },                              // де́ньги/дене́г — исключения; деньга́м/деньга́ми
  'n-peso': { sg: 1, pl: 1 },                          // пе́со (не склоняется)
  'n-rubli': { sg: 1, pl: 'f' },                       // ру́бля/ру́блю; рубли́/рубле́й
  // --- кафе и магазин (урок 14)
  'n-menu': { sg: 'f', pl: 'f' },                      // меню́ (не склоняется)
  'n-schet': { pl: 'f' },                              // счёта… (ё); счета́/счето́в
  'n-chashka': { sg: 1, pl: 1 },
  'n-stakan': { sg: 2, pl: 2 },
  'n-sumka': { sg: 1, pl: 1 },
  // --- погода (урок 12)
  'n-pogoda': { sg: 2 },
  'n-solntse': { sg: 1 },
  'n-dozhd': { sg: 'f' },                              // дожда́/дождю́/дожде́
  'n-sneg': { sg: 1 },
  'n-veter': { sg: 1 },                                // ве́тра/ве́тру/ве́тром
}

/** Ударение спеки для падежа: карта { all, gen, … } или одно значение */
function stressOf(specValue: Stress | CaseStress | undefined, cas: RuCase): Stress | undefined {
  if (specValue === undefined) return undefined
  if (typeof specValue === 'number' || specValue === 'f') return specValue
  return specValue[cas] ?? specValue.all
}

/** Поставить ударение в форме по спеке (1 — первая гласная, 'f' —
 *  последняя); формы с «ё»/метками пропускаются — ё всегда ударна.
 *  Возвращает null, если гласной с таким номером нет */
function accentByStress(form: string, stress: Stress): string | null {
  if (form.includes('ё') || form.includes(STRESS)) return null
  const chars = [...form]
  const vowelIdx: number[] = []
  for (let i = 0; i < chars.length; i++) if (VOWELS.has(chars[i]!)) vowelIdx.push(i)
  if (!vowelIdx.length) return null
  const target = stress === 'f' ? vowelIdx[vowelIdx.length - 1]! : vowelIdx[stress - 1]
  if (target === undefined) return null
  return chars.slice(0, target + 1).join('') + STRESS + chars.slice(target + 1).join('')
}

/** Слова без частных правил, но с известным ударением в словаре */
let ACCENT_INDEX: Map<string, string> | null = null

/** Номер ударного слога от начала слова (1-based) по метке U+0301
 *  или «ё»; меток нет → -1 («хоро́ший» → 2) */
function stressSyllableFromStart(accented: string): number {
  const chars = [...accented]
  let n = 0
  for (let i = 0; i < chars.length; i++) {
    if (VOWELS.has(chars[i]!)) {
      n++
      if (chars[i + 1] === STRESS || chars[i] === 'ё') return n
    }
  }
  return -1
}

/** Поставить ударение на s-й слог от начала («хорошая», 2 →
 *  «хороша́я»); слога с таким номером нет → null */
function stressAtSyllable(word: string, s: number): string | null {
  const chars = [...word]
  let n = 0
  for (let i = 0; i < chars.length; i++) {
    if (VOWELS.has(chars[i]!)) {
      n++
      if (n === s) {
        return chars.slice(0, i + 1).join('') + STRESS + chars.slice(i + 1).join('')
      }
    }
  }
  return null
}

/** Все формы слова В ОРИГИНАЛЬНОМ написании (с ударениями) —
 *  зеркало shared/practice.ts wordForms(), но без нормализации */
function accentForms(w: Word): string[] {
  const out = [w.ru]
  if (w.ruAccent) out.push(w.ruAccent)
  if (w.pos === 'noun') {
    for (const cas of RU_CASES) {
      if (!w.pluralOnly) out.push(ruNounForm(w, cas, 'sg'))
      if (!w.singularOnly) out.push(ruNounForm(w, cas, 'pl'))
    }
  }
  if (w.verb) {
    out.push(...Object.values(w.verb.forms))
    // Формы с ударением (Conjugación) — источник ударения для
    // транскрипции форм во фразах («Я плачу за кофе» → [пла́чу])
    if (w.verb.formsAccent) out.push(...Object.values(w.verb.formsAccent))
  }
  if (w.adj) out.push(w.adj.m, w.adj.f, w.adj.n, w.adj.pl)
  // Формы прилагательного с ударением (Formas) — точное ударение
  // каждой формы (больши́е), приоритетнее переноса слога
  if (w.adjAccent) out.push(...Object.values(w.adjAccent))
  if (w.numValue !== undefined) out.push(ruNumberForm(w, 'm'), ruNumberForm(w, 'f'), ruNumberForm(w, 'n'))
  // Родовые формы числительных с ударением (одна́/одно́): у «один»
  // ударение подвижное (оди́н → одна́) — перенос слога даёт неверное
  // «о́дна», явные формы приоритетнее
  if (w.numForms) {
    for (const f of [w.numForms.f, w.numForms.n]) if (f) out.push(f)
  }
  if (w.nounPlural) out.push(w.nounPlural)
  if (w.pronoun) {
    out.push(w.pronoun.gen, w.pronoun.dat, w.pronoun.acc)
    if (w.pronoun.hasForm) out.push(w.pronoun.hasForm)
    if (w.pronoun.ruAccent) out.push(w.pronoun.ruAccent)
  }
  if (w.det) {
    out.push(w.det.forms.m, w.det.forms.f, w.det.forms.n, w.det.forms.pl)
    for (const c of Object.values(w.det.cases ?? {})) out.push(c.m, c.f, c.pl)
    // Формы определителя с ударением (моя́/моего́/мои́х): у «мой»/«твой»
    // ударение подвижное — перенос слога с «мой» даёт неверное
    // «мо́я»/«мо́его», явные формы приоритетнее
    if (w.det.formsAccent) out.push(...Object.values(w.det.formsAccent))
    for (const c of Object.values(w.det.casesAccent ?? {})) out.push(c.m, c.f, c.pl)
  }
  if (w.pos === 'phrase') out.push(...w.ru.split(/[^\p{L}\p{M}-]+/u))
  return out
}

/** Индекс «форма → форма с ударением» (лениво, один раз) */
function accentIndex(): Map<string, string> {
  if (ACCENT_INDEX) return ACCENT_INDEX
  const idx = new Map<string, string>()
  const put = (form: string): void => {
    const key = tileKey(form)
    if (key && !idx.has(key)) idx.set(key, form.toLowerCase())
  }
  // Проход 1 — формы, у которых ударение есть в самих данных
  // («до́брое у́тро» целиком, «приве́т», «извини́те»). Плюс отдельные
  // СЛОВА внутри многословной формы: в упражнениях фразы рендерятся
  // без меток и транскрибируются по одному слову («Доброе утро» →
  // «до́брое»+«у́тро» — раньше «доброе» не находило ударение и
  // транскрипция ставила его на последний слог: «dabrayé»)
  for (const w of ALL_WORDS) {
    for (const form of accentForms(w)) {
      if (!form || !/\p{L}/u.test(form)) continue
      if (!form.includes(STRESS) && !form.includes('ё')) continue
      put(form)
      for (const part of form.split(/[^\p{L}\p{M}]+/u)) {
        if (part && (part.includes(STRESS) || part.includes('ё'))) put(part)
      }
    }
  }
  // Проход 2 — перенос ударного слога на БЕЗударные формы
  // прилагательных, определителей и числительных: у них ударение
  // закреплено за одним слогом ОТ НАЧАЛА во всех формах (хоро́ший →
  // хоро́шая/хоро́шее/хоро́шие, э́тот → э́та/э́того, оди́н → одна́/одно́).
  // У существительных и глаголов ударение подвижное (сло́во → слова́,
  // люби́ть → лю́бишь) — НЕ переносим. Реальные метки (проход 1)
  // всегда приоритетнее
  for (const w of ALL_WORDS) {
    if (w.pos !== 'adjective' && w.pos !== 'possessive' && w.pos !== 'number') continue
    const lemma = w.ruAccent
    if (!lemma) continue
    const s = stressSyllableFromStart(lemma)
    if (s < 0) continue
    const bareForms: string[] = []
    if (w.adj) bareForms.push(w.adj.f, w.adj.n, w.adj.pl)
    if (w.det) {
      bareForms.push(
        w.det.forms.f, w.det.forms.n, w.det.forms.pl,
        ...Object.values(w.det.cases ?? {}).flatMap((c) => [c.m, c.f, c.pl]),
      )
    }
    if (w.numValue !== undefined) bareForms.push(ruNumberForm(w, 'f'), ruNumberForm(w, 'n'))
    for (const f of bareForms) {
      if (!f || f.includes(STRESS) || f.includes('ё')) continue
      const accented = stressAtSyllable(f, s)
      if (accented) put(accented)
    }
  }
  // Проход 3 — формы существительных по таблице NOUN_STRESS
  for (const w of ALL_WORDS) {
    if (w.pos !== 'noun') continue
    const spec = NOUN_STRESS[w.id]
    if (!spec) continue
    for (const cas of RU_CASES) {
      if (!w.pluralOnly) {
        const f = ruNounForm(w, cas, 'sg')
        const st = cas === 'acc' && spec.accSg !== undefined ? spec.accSg : stressOf(spec.sg, cas)
        const accented = f ? accentByStress(f, st as Stress) : null
        if (accented) put(accented)
      }
      if (!w.singularOnly) {
        const f = ruNounForm(w, cas, 'pl')
        const st = cas === 'gen' && spec.plGen !== undefined ? spec.plGen : stressOf(spec.pl, cas)
        const accented = f ? accentByStress(f, st as Stress) : null
        if (accented) put(accented)
      }
    }
  }
  // Проход 4 — прошедшее время глаголов: ударение как в инфинитиве
  // («рабо́тал», не «работа́л»; «е́хал», не «еха́л»); у глаголов с
  // подвижным ударением (мог/могла́) меток в инфинитиве нет — их
  // формы «мог» односложны, «могла́/могли́» корректны по эвристике
  for (const w of ALL_WORDS) {
    if (w.pos !== 'verb' || !w.verb || !w.ruAccent) continue
    const s = stressSyllableFromStart(w.ruAccent)
    if (s < 0) continue
    for (const [gender, number] of [['m', 'sg'], ['f', 'sg'], ['m', 'pl']] as const) {
      const f = ruVerbPast(w, gender, number)
      if (!f || f.includes('ё') || f.includes(STRESS)) continue
      const accented = stressAtSyllable(f, s)
      if (accented) put(accented)
    }
  }
  // Проход 5 — косвенные формы прилагательных: у «-ой» ударение на
  // ПЕРВУЮ гласную окончания во всех формах (большо́го/большу́ю/
  // больши́м), у «-ый/-ий» — на ту же гласную основы (но́вого,
  // краси́вого, хоро́шего)
  for (const w of ALL_WORDS) {
    if (w.pos !== 'adjective' || !w.adj || !w.ruAccent) continue
    const stemLen = [...w.adj.m].length - 2 // окончание м.р. — две буквы
    const stressedEnding = w.adj.m.endsWith('ой')
    const mIdx = stressSyllableFromStart(w.ruAccent)
    for (const cas of RU_CASES) {
      for (const gender of ['m', 'f', 'n'] as const) {
        for (const number of ['sg', 'pl'] as const) {
          for (const animate of [true, false]) {
            const f = ruAdjForm(w.adj, cas, gender, number, animate)
            if (!f || f.includes('ё')) continue
            let accented: string | null = null
            if (stressedEnding) {
              // первая гласная окончания (после основы)
              const chars = [...f]
              for (let i = stemLen; i < chars.length; i++) {
                if (VOWELS.has(chars[i]!)) {
                  accented = chars.slice(0, i + 1).join('') + STRESS + chars.slice(i + 1).join('')
                  break
                }
              }
            } else if (mIdx > 0) {
              accented = stressAtSyllable(f, mIdx)
            }
            if (accented) put(accented)
          }
        }
      }
    }
  }
  ACCENT_INDEX = idx
  return idx
}

/** Нормализация слова: нижний регистр. «ё» оставляем как есть —
 *  она всегда ударна и смягчает предыдущий согласный ([мʼо́т]) */
function normalize(w: string): string {
  return w.toLowerCase()
}

/** Позиция гласного с ударением в нормализованном слове (-1 — нет).
 *  Служебные слова и прочие без меток: односложные не-клитики —
 *  ударный единственный гласный, клитики — без ударения вовсе,
 *  остальные — последний слог (приближение).
 *  source — слово ДО буквенных замен pretreat (ого→ава и т.п.):
 *  словарь хранит формы в оригинальном написании, поэтому поиск
 *  удара из словаря идёт по нему */
function stressVowelIndex(w: string, source?: string): number {
  const chars = [...w]
  for (let i = 0; i < chars.length; i++) {
    if (VOWELS.has(chars[i]!) && chars[i + 1] === STRESS) return i
  }
  const bare = stripAccent(w).replace(/ё/g, 'е')
  const vowelPos: number[] = []
  for (let i = 0; i < chars.length; i++) {
    if (VOWELS.has(chars[i]!)) vowelPos.push(i)
  }
  if (vowelPos.length === 0) return -1
  if (vowelPos.length === 1) return CLITICS.has(bare) ? -1 : vowelPos[0]!
  if (CLITICS.has(bare)) return -1
  // «ё» — всегда ударный слог («лёгкий» → [лʼо́хкʼий])
  const yodIdx = vowelPos.find((i) => chars[i] === 'ё')
  if (yodIdx !== undefined) return yodIdx
  // Словарь знает ударение большинства слов урока (искажённые
  // pretreat формы — «этава» — ищем по исходному «этого»)
  const dict = (source && accentIndex().get(tileKey(source))) || accentIndex().get(tileKey(w))
  if (dict) {
    const d = [...normalize(dict)]
    for (let i = 0; i < d.length; i++) {
      if (VOWELS.has(d[i]!) && d[i + 1] === STRESS) return i
    }
  }
  return vowelPos[vowelPos.length - 1]!
}

// ============================================================
// Графемы → фонемы: линейный проход по слову. Токен — согласный
// (буква + мягкость) или гласный (фоном + ударение).
// ============================================================
type Cons = { t: 'c'; c: string; soft: boolean }
type Vowel = { t: 'v'; v: string; stressed: boolean }
type Ph = Cons | Vowel

/** Ударные гласные — фонема почти совпадает с буквой (е→э, я→а, ё→о, ю→у) */
const STRESSED_VOWEL: Record<string, string> = {
  а: 'а', е: 'э', ё: 'о', и: 'и', о: 'о', у: 'у', ы: 'ы', э: 'э', ю: 'у', я: 'а',
}

/** Гласные с йотом в начале слова (и и после гласных) */
const YOD_START = new Set(['е', 'ё', 'ю', 'я'])

/** Гласные, смягчающие предыдущий согласный (а/о/у/ы/э не смягчают) */
const SOFTENING = new Set(['е', 'ё', 'и', 'ю', 'я'])

function graphemes(w: string, stressIdx: number): Ph[] {
  const chars = [...w]
  const out: Ph[] = []
  /** Индекс последнего согласного в out — для смягчения перед е/и/…/ь */
  let lastCons = -1
  /** После ъ следующая гласная с йотом («объе́кт» → [абйэ́кт]) */
  let hardSep = false
  /** После ь следующая гласная тоже с йотом: ь — разделитель, а не
   *  только мягкость («пью» → [пʼйу], «семья́» → [сʼимʼйа́],
   *  «братья» → [бра́тʼйа]); перед согласным ь даёт лишь мягкость
   *  («письмо́» → [пʼисʼмо́]) */
  let softSep = false
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i]!
    if (ch === STRESS) continue // ударение уже учтено через stressIdx
    if (ch === 'ь') {
      if (lastCons >= 0) {
        const c = out[lastCons] as Cons
        if (!HARD.has(c.c)) c.soft = true
      }
      softSep = true
      continue
    }
    if (ch === 'ъ') {
      hardSep = true
      continue
    }
    if (VOWELS.has(ch)) {
      const prev = out.length ? out[out.length - 1]! : null
      const prevIsYod = !!prev && prev.t === 'c' && (prev as Cons).c === 'й'
      // Нет согласного перед гласной: начало слова, другая гласная,
      // й, ъ или ь — решаем, звучит ли йот
      const noCons = lastCons < 0 || hardSep || softSep || !prev || prev.t === 'v' || prevIsYod
      const wordStart = out.length === 0 && !hardSep && !softSep
      // В начале слова йот звучит только перед е/ё/ю/я («игра́» →
      // [игра́], но «юг» → [йук]); после гласной/ъ/й — всегда
      // (моё → [майо́], объе́кт → [абйэ́кт], мо́и → [майи́])
      const needsYod = wordStart ? YOD_START.has(ch) : true
      if (noCons && needsYod && !prevIsYod) {
        out.push({ t: 'c', c: 'й', soft: false })
        lastCons = out.length - 1
      } else if (!noCons && SOFTENING.has(ch) && !HARD.has((prev as Cons).c)) {
        // Гласная е/ё/и/ю/я смягчает предыдущий согласный
        // (а/о/у/ы/э — НЕ смягчают: «дуб» → [дуп], «ска́зка» → [ска́ска])
        ;(prev as Cons).soft = true
      }
      hardSep = false
      softSep = false
      const afterHard = lastCons >= 0 && out[lastCons]!.t === 'c'
        ? HARD.has((out[lastCons] as Cons).c) && !(out[lastCons] as Cons).soft
        : false
      // «жи/ши» читаются [жы/шы] и под ударением (школьная норма);
      // «ё» всегда ударная и всегда даёт [о]
      const stressed = i === stressIdx || ch === 'ё'
      let v: string
      if (ch === 'и' && afterHard) {
        v = 'ы' // жи/ши/ци — всегда [жы/шы/цы]
      } else if (stressed) {
        v = STRESSED_VOWEL[ch]!
      } else if (ch === 'о' || ch === 'а') {
        v = 'а' // аканье
      } else if (ch === 'е' || ch === 'я' || ch === 'э') {
        v = afterHard ? 'ы' : 'и' // иканье; после ж/ш/ц — ыканье
      } else {
        v = ch === 'ю' ? 'у' : ch // у/ы не редуцируются; ю → у
      }
      out.push({ t: 'v', v, stressed })
      continue
    }
    if (/\p{Script=Cyrillic}/u.test(ch)) {
      out.push({ t: 'c', c: ch, soft: SOFT_ALWAYS.has(ch) })
      lastCons = out.length - 1
      softSep = false // ь перед согласным — только мягкость («письмо́»)
    }
    // прочие символы (латиница, цифры) пропускаем
  }
  return out
}

// ============================================================
// Согласные: уподобление по глухости/звонкости + оглушение на конце.
// Проходит по ОДНОЙ фонетической единице (слово или клитика+слово).
// «в» не озвончает предыдущий согласный («свой» → [свой]),
// но сама оглушается/озвончается («за́втра» → [за́фтра]).
// ============================================================
function assimilate(ph: Ph[]): void {
  // Пар соседних согласных — справа налево (цепочки типа «подготовка»)
  for (let k = ph.length - 2; k >= 0; k--) {
    const a = ph[k]!
    const b = ph[k + 1]!
    if (a.t !== 'c' || b.t !== 'c') continue
    const ac = (a as Cons).c
    const bc = (b as Cons).c
    if (VOICED.has(ac) && VOICELESS_EXT.has(bc)) {
      ;(a as Cons).c = DEVOICE[ac]!
    } else if (VOICELESS.has(ac) && VOICED.has(bc) && bc !== 'в' && VOICE[ac]) {
      ;(a as Cons).c = VOICE[ac]!
    }
  }
  // Последний согласный единицы — оглушение (конец слова)
  for (let k = ph.length - 1; k >= 0; k--) {
    const p = ph[k]!
    if (p.t === 'c') {
      const c = (p as Cons).c
      if (VOICED.has(c)) (p as Cons).c = DEVOICE[c]!
      break
    }
    if (p.t === 'v') break // слово оканчивается гласным — оглушения нет
  }
}

/** Предварительные замены букв внутри слова (немые сочетания,
 *  тся/ться, гк, -ого/-его) */
function pretreat(w: string): string {
  let s = w
  if (/тся$/.test(s)) s = s.replace(/тся$/, 'ца')
  if (/ться$/.test(s)) s = s.replace(/ться$/, 'ца')
  s = s.replace(/вств/g, 'ств') // чувство → [чу́ство]
  s = s.replace(/лнц/g, 'нц')   // со́лнце → [со́нце]
  s = s.replace(/рдц/g, 'рц')   // се́рдце → [се́рце]
  s = s.replace(/гк/g, 'хк')    // лёгкий → [лёхкий]
  s = s.replace(/сч/g, 'щ')     // счёт → [щот], считать → [щитать]
  // Окончание -его: г → в всегда («всего́» → [фсиво́], «моего́» →
  // [майиво́]); метка ударения на финальном «о» сохраняется
  s = s.replace(new RegExp(`его(${STRESS})?$`), 'ево$1')
  // Окончание -ого: г → в только при безударном финальном «о»
  // («кра́сного» → [кра́снава], но «мно́го» → [мно́га]). Финал
  // заменяем на «-ово», а не «-ава»: если ударение потом найдётся
  // в словаре на этом «о» («большо́го»), качество гласной останется
  // правильным — [бал'шо́ва], а не [бал'ша́ва]
  const ogo = s.match(new RegExp(`ого(${STRESS})?$`))
  if (ogo && !ogo[1]) {
    const chars = [...s]
    const finalO = chars.length - 1 - (chars[chars.length - 1] === STRESS ? 1 : 0)
    const hasMark = chars.some((c, i) => VOWELS.has(c) && chars[i + 1] === STRESS)
    const bareLen = chars.filter((c) => VOWELS.has(c)).length
    const unstressedFinal = (hasMark && finalO !== stressVowelIndex(s)) || (!hasMark && bareLen >= 3)
    if (unstressedFinal) s = s.slice(0, -3 - (chars[chars.length - 1] === STRESS ? 1 : 0)) + 'ова'
  }
  return s
}

/** Запись фонем в строку: согласный + мягкость (кириллица),
 *  гласный + ударение. showStress=false — метки ударения не
 *  выводятся (односложные слова). Латиница: смягчение перед
 *  е/и/ё/я/ю/ь — апостроф (врождённо мягкие ч/щ — без метки),
 *  ударение — острый акцент на гласной букве */
function serialize(ph: Ph[], showStress = true, script: TranscriptionScript = 'cyr'): string {
  let out = ''
  for (const p of ph) {
    if (p.t === 'c') {
      if (script === 'lat') {
        out += LAT_CONS[(p as Cons).c] ?? (p as Cons).c
        // Смягчение перед е/и/ё/я/ю/ь — апостроф (n'e, d'évushka);
        // ч/щ мягкие всегда — сочетания ch/sh и так читаются мягко
        if ((p as Cons).soft && !SOFT_ALWAYS.has((p as Cons).c)) out += LAT_SOFT_MARK
        continue
      }
      out += (p as Cons).c + ((p as Cons).soft ? SOFT_MARK : '')
    } else {
      const mark = (p as Vowel).stressed && showStress
      if (script === 'lat') {
        const lat = LAT_VOWEL[(p as Vowel).v] ?? (p as Vowel).v
        out += mark ? LAT_STRESSED[lat] ?? lat : lat
      } else {
        out += (p as Vowel).v + (mark ? STRESS : '')
      }
    }
  }
  return out
}

/** Латиница из ГОТОВОЙ фонетической записи кириллицей (частные
 *  слова — «што», «канэ́шна»…): буква за буквой, метка ударения
 *  переносится на предыдущую латинскую гласную, метка мягкости —
 *  в апостроф (до́штʼ → dósh't). В частных записях встречаются и
 *  «буквенные» гласные (здра́вствуйте, яи́шница) — их тоже
 *  отображаем: е→e, ю→yu, я→ya, ё→yo */
const LAT_VOWEL_EXTRA: Record<string, string> = { е: 'e', ё: 'yo', ю: 'yu', я: 'ya' }

function latFromPhonetic(s: string): string {
  let out = ''
  for (const ch of s) {
    if (ch === STRESS) {
      out = out.replace(/[aeiou]$/u, (m) => LAT_STRESSED[m] ?? m)
      continue
    }
    if (ch === SOFT_MARK) {
      out += LAT_SOFT_MARK
      continue
    }
    out += LAT_CONS[ch] ?? LAT_VOWEL[ch] ?? LAT_VOWEL_EXTRA[ch] ?? ch
  }
  return out
}

/** Транскрипция одного слова (возвращает '' для не-кириллицы).
 *  Ударение считается по УЖЕ обработанной строке (буквенные замены
 *  вств/лнц/гк/тся могут сдвинуть позиции). У односложных слов
 *  метка ударения не выводится (ударение очевидно), но на выбор
 *  гласной фонемы оно влияет: «нет» → [нʼэт] / [net], не [нʼит] */
export function transcribeWord(raw: string, script: TranscriptionScript = 'cyr'): string {
  const bare = stripAccent(raw.toLowerCase().replace(/ё/g, 'е'))
  if (!/\p{Script=Cyrillic}/u.test(bare)) return ''
  const exc = EXCEPTIONS[tileKey(raw)]
  if (exc) return script === 'lat' ? latFromPhonetic(exc) : exc
  const normalized = pretreat(normalize(raw))
  const stressIdx = stressVowelIndex(normalized, normalize(raw))
  const ph = graphemes(normalized, stressIdx)
  assimilate(ph)
  return serialize(ph, stressIdx >= 0 && stressVowelCount(normalized) > 1, script)
}

/** Число гласных в слове (для решения о метке ударения) */
function stressVowelCount(w: string): number {
  let n = 0
  for (const c of w) if (VOWELS.has(c)) n++
  return n
}

/** Транскрипция слова/фразы целиком (без квадратных скобок).
 *  script='lat' — латиница для испаноговорящих (приоритет в
 *  приложении), 'cyr' — учебная кириллица.
 *  Разделители — любые не-буквы; клитики на согласный сливаются со
 *  следующим словом: уподобление работает через пробел
 *  («с бра́том» → [збра́там] / [zbrátam], «о́т дру́га» → [аддру́га]) */
export function transcribeRu(text: string, script: TranscriptionScript = 'cyr'): string {
  const words = text.split(/[^\p{L}\p{M}]+/u).filter((w) => /\p{Script=Cyrillic}/u.test(w))
  const parts: string[] = []
  let pendingFusion: Ph[] | null = null
  for (const w of words) {
    const bare = stripAccent(w.toLowerCase().replace(/ё/g, 'е'))
    const exc = EXCEPTIONS[tileKey(w)]
    if (exc) {
      // Частный случай: транскрипция уже готова (ударение внутри
      // значения). Слияние с клитикой для них не рассчитано —
      // клитику сбрасываем отдельной частью
      if (pendingFusion) {
        assimilate(pendingFusion)
        parts.push(serialize(pendingFusion, true, script))
        pendingFusion = null
      }
      parts.push(script === 'lat' ? latFromPhonetic(exc) : exc)
      continue
    }
    const normalized = pretreat(normalize(w))
    const stressIdx = stressVowelIndex(normalized, normalize(w))
    let ph = graphemes(normalized, stressIdx)
    if (pendingFusion) {
      // Клитика на согласный + слово: одна фонетическая единица.
      // Метка ударения выводится, если в единице ≥2 гласных
      // (клитики «с/к/от» безударны, ударный гласный — у слова)
      ph = [...pendingFusion, ...ph]
      pendingFusion = null
      assimilate(ph)
      const out = serialize(ph, stressVowelCount(normalized) > 1, script)
      if (out) parts.push(out)
      continue
    } else if (FUSION.has(bare)) {
      pendingFusion = ph
      continue
    }
    assimilate(ph)
    const out = serialize(ph, stressVowelCount(normalized) > 1, script)
    if (out) parts.push(out)
  }
  // Клитика в конце текста без последующего слова
  if (pendingFusion) {
    assimilate(pendingFusion)
    parts.push(serialize(pendingFusion, true, script))
  }
  return parts.join(' ')
}
