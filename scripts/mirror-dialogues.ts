// Генератор зеркала диалогов: vamos (ES-контент) → davai (RU-контент).
// Каждому ходу vamos соответствует ход davai с обменом text↔gloss:
// партнёр в davai говорит по-русски (text = es-реплика → русский),
// ход учащегося: задание по-испански (= испанский верный ответ vamos),
// варианты — русские фразы с испанским переводом. alt-варианты
// переносятся той же схемой. Заголовки/сценки — испанские из davai.
//
// Запуск из корня davai: bun scripts/mirror-dialogues.ts [путь-к-vamos]
// По умолчанию vamos ищется в ../../vamos (рабочая папка с обоими
// репозиториями). Контент диалогов редактируется ТОЛЬКО в vamos,
// davai/shared/dialogues.ts перегенерируется этим скриптом.
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const scriptDir = dirname(fileURLToPath(import.meta.url))
const vamosRoot = resolve(scriptDir, process.argv[2] ?? '../../vamos')

// --- загрузка диалогов vamos и davai (без TS-алиасов, чистый импорт) ---
async function loadDialogues(file: string) {
  const mod = await import(file)
  return mod.DIALOGUES as Array<{
    id: string
    title: string
    scene: string
    turns: Array<
      | { who: 'partner'; text: string; gloss: string; alt?: Opt[] }
      | {
          who: 'me'
          task: string
          correct: Opt
          wrong: Opt[]
          alt?: Array<{ task: string; correct: Opt; wrong: Opt[] }>
        }
    >
  }>
}
interface Opt { text: string; gloss: string }

const V = await loadDialogues(resolve(vamosRoot, 'shared/dialogues.ts'))
const D_OLD = await loadDialogues(resolve(scriptDir, '../shared/dialogues.ts'))

const meta = new Map(D_OLD.map((d) => [d.id, { title: d.title, scene: d.scene }]))

const vIds = V.map((d) => d.id).sort().join(',')
const dIds = D_OLD.map((d) => d.id).sort().join(',')
if (vIds !== dIds) throw new Error(`Рассинхрон id диалогов:\n vamos: ${vIds}\n davai: ${dIds}`)

function q(s: string): string {
  if (/['"\n]/.test(s)) throw new Error(`Небезопасная строка для одинарных кавычек: ${s}`)
  return `'${s}'`
}

const opt = (o: Opt) => `{ text: ${q(o.text)}, gloss: ${q(o.gloss)} }`
const wrongArr = (ws: Opt[], ind: string) =>
  `[\n${ws.map((w) => `${ind}  ${opt(w)},`).join('\n')}\n${ind}]`

function partnerAlt(alt: Opt[] | undefined, ind: string): string {
  if (!alt?.length) return ''
  const items = alt.map((a) => `${ind}  { text: ${q(a.gloss)}, gloss: ${q(a.text)} },`).join('\n')
  return `,\n${ind}alt: [\n${items}\n${ind}]`
}

function meAlt(alt: Array<{ task: string; correct: Opt; wrong: Opt[] }> | undefined, ind: string): string {
  if (!alt?.length) return ''
  const body = alt.map((a) => [
    `${ind}  {`,
    `${ind}    task: ${q(a.correct.text)},`,
    `${ind}    correct: { text: ${q(a.correct.gloss)}, gloss: ${q(a.correct.text)} },`,
    `${ind}    wrong: ${wrongArr(a.wrong.map((w) => ({ text: w.gloss, gloss: w.text })), ind + '    ')},`,
    `${ind}  },`,
  ].join('\n')).join('\n')
  return `${ind}alt: [\n${body}\n${ind}]`
}

function turn(t: (typeof V)[number]['turns'][number]): string {
  if (t.who === 'partner') {
    // davai: партнёр по-русски → text = русский (gloss vamos), перевод = испанский (text vamos)
    return `      { who: 'partner', text: ${q(t.gloss)}, gloss: ${q(t.text)}${partnerAlt(t.alt, '      ')} },`
  }
  const lines = [
    `      {`,
    `        who: 'me',`,
    `        task: ${q(t.correct.text)},`,
    `        correct: { text: ${q(t.correct.gloss)}, gloss: ${q(t.correct.text)} },`,
    `        wrong: ${wrongArr(t.wrong.map((w) => ({ text: w.gloss, gloss: w.text })), '        ')},`,
  ]
  const alt = meAlt(t.alt, '        ')
  if (alt) lines.push(`${alt},`)
  lines.push(`      },`)
  return lines.join('\n')
}

function dialogue(d: (typeof V)[number]): string {
  const m = meta.get(d.id)!
  return [
    `  {`,
    `    id: ${q(d.id)},`,
    `    title: ${q(m.title)},`,
    `    scene: ${q(m.scene)},`,
    `    turns: [`,
    ...d.turns.map(turn),
    `    ],`,
    `  },`,
  ].join('\n')
}

const header = `// ============================================================
// shared/dialogues.ts — мини-диалоги (волна 3, зеркало vamos).
// СГЕНЕРИРОВАН из vamos/shared/dialogues скриптом
// scripts/mirror-dialogues.ts — правки контента вносятся в vamos
// и перегенерируются (зеркало не редактируется вручную).
//
// Короткие кураторские разговоры: партнёр говорит ПО-РУССКИ
// (реплика + испанский перевод), учащийся отвечает, выбирая
// русскую фразу из трёх вариантов. Задача каждого хода —
// испанское предложение («что нужно сказать»), верный вариант —
// его русское выражение, отвлекающие — правильный русский,
// но не в тему/не тот смысл (учат читать варианты вдумчиво).
//
// Словарь — из первых уроков курса (приветствия, кафе, дорога,
// покупки, погода). Контент — материал учащегося: интерфейс
// испанский, диалоги русскоязычные (как фразы курса).
//
// Разнообразие при повторах: у каждой реплики могут быть
// варианты-альтернативы (alt) — та же мысль другими словами.
// При каждом запуске/«Otra vez» плеер случайно берёт базовый
// или альтернативный вариант каждого хода — вопросы и ответы
// немного меняются. Варианты хода согласованы так, что любое
// сочетание остаётся связным разговором (имена, числа и места
// во всех вариантах хода совпадают).
// ============================================================

/** Вариант ответа: русская фраза + испанский перевод */
export interface DialogueOption {
  /** Фраза на языке обучения (русский) */
  text: string
  /** Перевод на язык учащегося (испанский) */
  gloss: string
}

/** Реплика партнёра: он говорит по-русски, перевод рядом */
export interface DialoguePartnerTurn {
  who: 'partner'
  text: string
  gloss: string
  /** Другие формулировки той же реплики — при повторном прохождении
   *  диалог звучит «немного другими словами» (выбор случаен) */
  alt?: DialogueOption[]
}

/** Ход учащегося: что сказать (по-испански) и варианты ответа */
export interface DialogueMeTurn {
  who: 'me'
  /** Задание: предложение, которое нужно выразить по-русски */
  task: string
  correct: DialogueOption
  /** Отвлекающие варианты — ровно два (итого 3 кнопки) */
  wrong: DialogueOption[]
  /** Другие формулировки того же хода: то же самое — другими словами
   *  (задание + верный ответ + отвлекающие, согласованный набор).
   *  Имена/числа/места во всех вариантах хода совпадают, чтобы
   *  соседние реплики не теряли связь при любом сочетании вариантов */
  alt?: Array<{ task: string; correct: DialogueOption; wrong: DialogueOption[] }>
}

export type DialogueTurn = DialoguePartnerTurn | DialogueMeTurn

export interface Dialogue {
  id: string
  title: string
  /** Сценка: где происходит разговор и с кем */
  scene: string
  turns: DialogueTurn[]
}

export const DIALOGUES: Dialogue[] = [
`

const footer = `]

/** Найти диалог по идентификатору (deep-link ?d=id) */
export function getDialogue(id: string): Dialogue | undefined {
  return DIALOGUES.find((d) => d.id === id)
}

/** Число реплик диалога (для карточки в списке) */
export function dialogueTurnCount(d: Dialogue): number {
  return d.turns.length
}
`

const out = header + V.map(dialogue).join('\n') + '\n' + footer
const path = resolve(scriptDir, '../shared/dialogues.ts')
writeFileSync(path, out)
console.log(`Записано ${path}: диалогов ${V.length}, строк ${out.split('\n').length}`)
