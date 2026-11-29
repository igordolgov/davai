// ============================================================
// app/composables/useI18n.ts — интерфейс DAVAI на испанском.
//
// Единственная локаль 'es': приложение для испаноговорящих.
// API сохранён (useT/useDict/useLocale/setLocale) — компоненты
// не меняются при отказе от переключателя языков.
// ============================================================

import { ref } from 'vue'
import { DICTS, interpolate, type Dict, type Locale } from '#shared/i18n'

const fallbackLocale = ref<Locale>('es')

/** Локаль интерфейса (константа 'es' — API для совместимости) */
export function useLocale() {
  return fallbackLocale
}

/** Словарь интерфейса */
export function useDict(): Dict {
  return DICTS.es
}

/**
 * Перевод строки интерфейса с подстановкой параметров:
 * t('dash.stats.wordsTotal', { n: 182 })
 */
export function useT() {
  return (key: keyof Dict | string, params?: Record<string, string | number>): string => {
    const template = (DICTS.es as Record<string, string>)[key as string] ?? (key as string)
    return params ? interpolate(template, params) : template
  }
}

/** Сменить язык (осталось для совместимости; локаль одна) */
export function setLocale(_locale: Locale): void {
  // единственная локаль — операция пустая
}
