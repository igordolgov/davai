// ============================================================
// shared/i18n/index.ts — словарь интерфейса DAVAI.
// Приложение для испаноговорящих: единственная локаль — 'es'.
// Канонический источник ключей — es.ts.
// ============================================================

import { ES } from './es'

export type Locale = 'es'
export type Dict = Record<keyof typeof ES, string>

/** Все словари интерфейса (историческая структура — один словарь) */
export const DICTS: Record<Locale, Dict> = { es: ES }

/** Поддерживаемые языки интерфейса */
export const LOCALES: Locale[] = ['es']

/** Подстановка {n} и других параметров в строку */
export function interpolate(template: string, params: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key) => String(params[key] ?? ''))
}
