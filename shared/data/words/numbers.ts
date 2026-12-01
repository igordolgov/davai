// ============================================================
// shared/data/words/numbers.ts — числительные 1–10 + возраст.
// Согласование: один/одна/одно, два/две (ruNumberForm);
// с существительным: 1 → им.ед., 2–4 → род.ед., 5+ → род.мн.
// ============================================================

import type { Word } from '../../types'
import { num, acc } from './helpers'

export const NUMBERS: Word[] = [
  acc(num('num-odin', 'один', 'uno', 6, { numValue: 1,
    esHint: 'согласуется: один стол, одна школа, одно море',
    ruAccent: 'оди́н',
    // Родовые формы для окна «Formas»: ударение подвижное
    // (оди́н → одна́/одно́) — с м.р. автоматом не переносится
    numForms: { f: 'одна́', n: 'одно́' },
    esF: 'una',
  }), 'оди́н'),
  acc(num('num-dva', 'два', 'dos', 6, { numValue: 2,
    esHint: 'два стола (m), две школы (f)',
    ruAccent: 'два',
    // ж.р. — особая форма «две» (м/ср — «два»)
    numForms: { f: 'две' },
  }), 'два'),
  acc(num('num-tri', 'три', 'tres', 6, { numValue: 3, ruAccent: 'три' }), 'три'),
  acc(num('num-chetyre', 'четыре', 'cuatro', 6, { numValue: 4, ruAccent: 'четы́ре' }), 'четы́ре'),
  acc(num('num-pyat', 'пять', 'cinco', 6, { numValue: 5,
    esHint: 'после 5 — родительный мн.ч.: пять столов',
    ruAccent: 'пять',
  }), 'пять'),
  acc(num('num-shest', 'шесть', 'seis', 6, { numValue: 6, ruAccent: 'шесть' }), 'шесть'),
  acc(num('num-sem', 'семь', 'siete', 6, { numValue: 7, ruAccent: 'семь' }), 'семь'),
  acc(num('num-vosem', 'восемь', 'ocho', 6, { numValue: 8, ruAccent: 'во́семь' }), 'во́семь'),
  acc(num('num-devyat', 'девять', 'nueve', 6, { numValue: 9, ruAccent: 'де́вять' }), 'де́вять'),
  acc(num('num-desyat', 'десять', 'diez', 6, { numValue: 10, ruAccent: 'де́сять' }), 'де́сять'),
  // --- A2, урок 22: сотни и тысяча. Сущ. после сотен — род. мн.ч.:
  // «двести песо», «тысяча рублей»
  acc(num('num-dvesti', 'двести', 'doscientos', 22, { numValue: 200, ruAccent: 'две́сти' }), 'две́сти'),
  acc(num('num-trista', 'триста', 'trescientos', 22, { numValue: 300, ruAccent: 'три́ста' }), 'три́ста'),
  acc(num('num-chetyresta', 'четыреста', 'cuatrocientos', 22, { numValue: 400, ruAccent: 'четы́реста' }), 'четы́реста'),
  acc(num('num-pyatsot', 'пятьсот', 'quinientos', 22, { numValue: 500, ruAccent: 'пятьсо́т' }), 'пятьсо́т'),
  acc(num('num-shestsot', 'шестьсот', 'seiscientos', 22, { numValue: 600, ruAccent: 'шестьсо́т' }), 'шестьсо́т'),
  acc(num('num-semsot', 'семьсот', 'setecientos', 22, { numValue: 700, ruAccent: 'семьсо́т' }), 'семьсо́т'),
  acc(num('num-vosemsot', 'восемьсот', 'ochocientos', 22, { numValue: 800, ruAccent: 'восемьсо́т' }), 'восемьсо́т'),
  acc(num('num-devyatsot', 'девятьсот', 'novecientos', 22, { numValue: 900, ruAccent: 'девятьсо́т' }), 'девятьсо́т'),
  acc(num('num-tysyacha', 'тысяча', 'mil', 22, { numValue: 1000, ruAccent: 'ты́сяча', esHint: '«тысяча песо» — mil pesos (без «un»)' }), 'ты́сяча'),
]
