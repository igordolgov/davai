// ============================================================
// shared/phrases/schema.ts — схема комбинаторных шаблонов фраз.
//
// Шаблон фразы — это упорядоченный список «юнитов» (осей выбора):
// свободная ось (местоимение, глагол), именная группа (np:
// существительное × число × определитель × прилагательное,
// с падежом для согласования), цепочка «глагол → предлог →
// существительное».
//
// Такая структура даёт:
// — точный комбинаторный подсчёт фраз (статистика «вы знаете N фраз»);
// — проекции «выучишь слово X → +Y фраз» (дельта-подсчёт);
// — детерминированное перечисление с пагинацией (страница «Фразы»);
// — случайные фразы для упражнений.
// ============================================================

import type { GramNumber, RuCase, Word } from '../types'

/** Вариант фразы: утверждение / отрицание / общий вопрос */
export type PhraseKind = 'aff' | 'neg' | 'yesno' | 'qw'

export const KIND_ORDER: PhraseKind[] = ['aff', 'neg', 'yesno']

// ============================================================
// ВРЕМЕНА НА ЛИНИИ ВРЕМЕНИ (зеркало vamos: TenseId/TENSE_ORDER;
// у каждого времени постоянный цвет, подсветка «где я во времени»).
// Русская шкала: видовые пары прош./буд. вокруг настоящего —
// НСВ «делал» → СВ «сделал» → «делаю» → СВ «сделаю» → НСВ
// «буду делать». Идентификаторы — роли на шкале; подписи точек
// (русские слова целевого языка) и переводы (es) — в TimeLine.vue
// и i18n.
// ============================================================
export type TenseId = 'past-imp' | 'past-perf' | 'present' | 'fut-perf' | 'fut-imp'

export const TENSE_ORDER: TenseId[] = ['past-imp', 'past-perf', 'present', 'fut-perf', 'fut-imp']

/** Названия вариантов (интерфейс — испанский) */
export const KIND_LABELS: Record<PhraseKind, { es: string }> = {
  aff: { es: 'afirmativas' },
  neg: { es: 'negativas' },
  yesno: { es: 'preguntas (sí/no)' },
  qw: { es: 'preguntas con palabra interrogativa' },
}

/** Заполнение шаблона: роль → слово. Для именных групп роли с суффиксами. */
export type Fill = Record<string, Word | null | GramNumber>

/** Набор определителей именной группы */
export type DetSet = 'poss' | 'dem' | 'poss-dem' | 'none'

/** Юнит выбора в шаблоне */
export type Unit =
  | {
      /** Свободная ось: одно слово из списка (список может зависеть от уже выбранных) */
      kind: 'free'
      role: string
      words: Word[] | ((chosen: Fill) => Word[])
    }
  | {
      /** Именная группа: сущ. × число × определитель × прилагательное,
       *  в русском падеже (функция падежа может зависеть от выбранных) */
      kind: 'np'
      role: string
      nouns: Word[]
      /** Какое число использовать (может зависеть от выбранного местоимения) */
      number: GramNumber | 'any' | ((chosen: Fill) => GramNumber | 'any')
      /** Определители: притяжательные / указательные / оба / без */
      dets: DetSet
      /** Согласованное прилагательное */
      withAdj: boolean
      /** Прилагательное обязательно («Дом большой» — без него фразы нет) */
      adjRequired?: boolean
      /** Русский падеж группы */
      case: RuCase | ((fill: Fill) => RuCase)
      /** Испанский перевод без артикля (Tengo agua, No tengo hermano) */
      esBare?: boolean
      /** Фильтр существительных (может зависеть от уже выбранных) */
      nounFilter?: (n: Word, chosen: Fill) => boolean
      /** Фильтр определителей (может зависеть от уже выбранных) */
      detFilter?: (d: Word, chosen: Fill) => boolean
      /** detFilter читает своё существительное оси (chosen[role#noun]):
       *  «эта мама» — родные без указательных (жалоба пользователя).
       *  Без флага определители считаются ОДИН РАЗ на узел (быстрый
       *  путь) — с флагом — ПО существительному */
      detFilterReadsNoun?: boolean
      /** Существительное не может совпадать с существительным оси
       *  notSameNounAs: «У меня есть брат, и у меня есть брат» — не генерируем */
      notSameNounAs?: string
    }

/** Комбинаторный шаблон фразы */
export interface Template {
  id: string
  /** Урок, с которого шаблон осмыслен (для сортировки в списке) */
  lesson: number
  /** Группа фраз (для фильтров в интерфейсе) */
  group: string
  /** Обязательные слова — без них шаблон не активен */
  requires: string[]
  /** Варианты: утверждение/отрицание/вопрос */
  variants: PhraseKind[]
  /** Юниты выбора в порядке перечисления */
  units: Unit[]
  /** Сборка русской фразы */
  render: (fill: Fill, kind: PhraseKind) => string
  /** Сборка испанского перевода */
  es: (fill: Fill, kind: PhraseKind) => string
  /** Дополнительные допустимые русские ответы (другой порядок слов):
   *  «Дайте, пожалуйста, X» = «Дайте X, пожалуйста» — принимаем оба */
  alt?: (fill: Fill, kind: PhraseKind) => string[]
  // ── Опциональные поля Конструктора (зеркало vamos 5fc6bd7/8ab8a51).
  // Пока данных нет — Конструктор работает на производных значениях
  // (templateTitleOf строит формулу по юнитам, замки и цели не
  // показываются) ──
  /** Грамотная формула конструкции для плитки («У меня есть + sustantivo»).
   *  Пусто — формула выводится по юнитам (templateTitleOf) */
  title?: string
  /** Явная трудность независимо от урока (урок ≠ трудность) */
  difficulty?: import('../data/lessons').LevelId
  /** Замок masteryGate: открывается после N верных сборок prevTemplateId */
  masteryGate?: { prevTemplateId: string; threshold: number }
  /** Коммуникативная цель «Собери сам по цели» */
  goal?: { ru: string; es: string }
}

/** Группы фраз (для фильтров интерфейса, испанский) */
export const PHRASE_GROUPS = [
  'saludos',
  'presentación',
  'tener',
  'querer y poder',
  'verbo + objeto',
  'verbo + lugar',
  'preguntas',
  'adjetivos',
  'números',
  'clima',
  'café y tienda',
  // A2
  'pasado',
  'precios',
  // A2 волна 2
  'reflexivos',
  'imperfecto',
  'futuro',
  // новые группы
  'imperativo',
  'pronombre objeto',
  // A2 волна 3 (расширение словаря)
  'страны',
  // волна 5 (P4)
  'frecuencia',
  'estaciones',
  'fiestas',
  // волна 7 (урок 78): два прошедших — фон + эпизод (зеркало урока 75 vamos)
  'dos pasados',
  // волна B1 (уроки 85–120): движение, виды, количество, творительный,
  // сложные фразы, косвенная речь, время
  'movimiento',
  'aspecto',
  'cantidad',
  'instrumental',
  'cláusulas',
  'habla indirecta',
  'tiempo',
] as const

export type PhraseGroup = (typeof PHRASE_GROUPS)[number]

/** Ключ фразы для отслеживания практики: templateId + индексы заполнения + вариант */
export function phraseKey(templateId: string, indexes: number[], kind: PhraseKind): string {
  return `${templateId}|${indexes.join('.')}|${kind}`
}
