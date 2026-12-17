// Все прилагательные волны 5: у acc-аргумента (2-й арг) должна быть метка ударения или «ё»
import { ADJECTIVES3, SEASONS, APPEARANCE2, DETERMINERS_MORE } from '../shared/data/words/expansion3'
const check = (list: Array<{ ru: string; ruAccent?: string; id: string }>) => {
  for (const a of list) {
    const acc = a.ruAccent ?? a.ru
    const vowels = [...acc].filter((c) => 'аеёиоуыэюя'.includes(c)).length
    if (vowels > 1 && !acc.includes('ё') && !acc.includes('\u0301')) console.log('БЕЗ УДАРЕНИЯ:', a.id, acc)
  }
}
check(SEASONS as any); check(ADJECTIVES3 as any); check(APPEARANCE2 as any); check(DETERMINERS_MORE as any)
console.log('проверка прилагательных завершена')
