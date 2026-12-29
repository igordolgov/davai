<script setup lang="ts">
// ============================================================
// WordCard.vue — карточка слова DAVAI: русское слово (крупно),
// испанский глосс, грамматические данные, статус и озвучка
// (русский TTS). Пилюля статуса («aprendida»/«en progreso»/«nueva»)
// — крайний правый элемент строки; кнопка «Ya lo sabía» видна,
// пока слово НЕ выучено.
//
// Разделы Conjugación (у глаголов) и Formas (у прилагательных,
// определителей — мой/эта/моё, личных местоимений и числительных
// с родовыми формами — один/две) кликабельные: открывают модальное
// окно, где кроме самих форм — транскрипция с озвучкой каждой формы
// и НИЖЕ перевод на испанский (просьба пользователя). У существительных
// род — на испанском, в скобках, серым (какую форму прилагательного
// выбирать). У определителей в окне ещё и косвенные падежи.
// ============================================================
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import type { PartOfSpeech, Word } from '#shared/types'
import { RU_CASE_LABELS } from '#shared/types'
import { POS_LABELS } from '#shared/pos'
import { useT } from '~/composables/useI18n'
import { phrasesWord } from '#shared/i18n/plural'
import RuTranscription from './RuTranscription.vue'

const props = defineProps<{
  word: Word
  /** Статус: known / progress / new */
  status?: 'known' | 'progress' | 'new'
  /** Сколько фраз откроет это слово (проекция) */
  unlock?: number | null
  /** Слово уже помечено «Уже знал» — кнопка показывает состояние */
  starred?: boolean
}>()

const emit = defineEmits<{ 'toggle-star': [] }>()

const t = useT()
const posLabel = computed(() => POS_LABELS[props.word.pos])
const statusBadge = computed(() => {
  if (props.status === 'known') return 'badge-success'
  if (props.status === 'progress') return 'badge-warning'
  return 'badge-ghost'
})
const statusText = computed(() => {
  if (props.status === 'known') return t('words.known')
  if (props.status === 'progress') return t('words.inProgress')
  return t('words.new')
})

/** Часть речи в единственном числе — для мета-строки карточки (испанский) */
const POS_SINGULAR: Record<PartOfSpeech, string> = {
  pronoun: 'pronombre',
  possessive: 'posesivo',
  verb: 'verbo',
  noun: 'sustantivo',
  adjective: 'adjetivo',
  preposition: 'preposición',
  adverb: 'adverbio',
  question: 'pregunta',
  conjunction: 'conjunción',
  number: 'número',
  phrase: 'frase',
}
const posSingular = computed(() => POS_SINGULAR[props.word.pos])

/** Полная парадигма лица: я, ты, он/она, мы, вы, они */
const persons = ['я', 'ты', 'он/она', 'мы', 'вы', 'они'] as const

/** Испанские местоимения к лицам — латиноамериканская норма:
 *  «вы» → ustedes (форма как у ellos) */
const ES_PERSONS = ['yo', 'tú', 'él/ella', 'nosotros', 'ustedes', 'ellos'] as const

/** Спряжение глагола в настоящем времени — с ударением
 *  (formsAccent), без него — обычные формы; рядом перевод
 *  формы на испанский (esForms) для модального окна */
const conjugationRows = computed(() => {
  const v = props.word.verb
  if (!v) return []
  const keys = ['1s', '2s', '3s', '1p', '2p', '3p'] as const
  return persons.map((p, i) => ({
    person: p,
    esPerson: ES_PERSONS[i],
    form: v.formsAccent?.[keys[i]!] ?? v.forms[keys[i]!],
    es: v.esForms?.[keys[i]!] ?? null,
  }))
})

/** Формы прилагательного (им. падеж, с ударением) — ряды
 *  модального окна «Formas»: род подписью на испанском,
 *  русская форма, транскрипция с озвучкой и перевод формы */
const ADJ_GENDER_LABELS = [
  { key: 'm', label: 'masculino' },
  { key: 'f', label: 'femenino' },
  { key: 'n', label: 'neutro' },
  { key: 'pl', label: 'plural' },
] as const

const adjRows = computed(() => {
  const adj = props.word.adj
  if (!adj) return []
  const acc = props.word.adjAccent ?? adj
  const es = props.word.adjEs
  return ADJ_GENDER_LABELS.map(({ key, label }) => ({
    key,
    label,
    form: acc[key],
    es: es?.[key] ?? null,
  }))
})

/** Строка «Formas: …» в карточке — формы с ударением */
const adjFormsLine = computed(() => adjRows.value.map((r) => r.form).join(' · '))

// ============================================================
// Определители (мой, твой, наш, этот) — окно «Formas»: формы
// им.п. по родам (мой/моя́/моё/мои́) + косвенные падежи, каждая
// форма — с транскрипцией, озвучкой и переводом на испанский
// ============================================================

/** Ряды по родам/числу: перевод — испанский определитель (мн.ч.
 *  согласуется: mi → mis, este → estos) */
const detFormRows = computed(() => {
  const det = props.word.det
  if (!det) return []
  const acc = det.formsAccent ?? det.forms
  const es = props.word.es
  return ADJ_GENDER_LABELS.map(({ key, label }) => ({
    key,
    label,
    form: acc[key],
    es: key === 'pl' ? det.esPl?.m ?? es : es,
  }))
})

/** Строка «Formas: …» в карточке — формы с ударением */
const detFormsLine = computed(() => detFormRows.value.map((r) => r.form).join(' · '))

/** Косвенные падежи: одна строка на падеж — формы м.р. · ж.р. · мн.ч.
 *  (озвучка всех трёх подряд) и перевод с испанским предлогом:
 *  моего → de mi, моему → a mi, моим → con mi, моём → en mi */
const DET_CASE_ORDER = ['gen', 'dat', 'acc', 'instr', 'prep'] as const
type DetCaseKey = (typeof DET_CASE_ORDER)[number]

const detCaseRows = computed(() => {
  const det = props.word.det
  if (!det?.cases) return []
  const acc = det.casesAccent ?? det.cases
  const es = props.word.es
  const esWith: Record<DetCaseKey, string> = {
    gen: `de ${es}`,
    dat: `a ${es}`,
    acc: es,
    instr: `con ${es}`,
    prep: `en ${es}`,
  }
  return DET_CASE_ORDER
    .filter((c) => det.cases?.[c])
    .map((c) => ({
      cas: c,
      label: RU_CASE_LABELS[c],
      forms: [acc[c]!.m, acc[c]!.f, acc[c]!.pl].join(' · '),
      speak: [acc[c]!.m, acc[c]!.f, acc[c]!.pl].join(', '),
      es: esWith[c],
    }))
})

// ============================================================
// Личные местоимения (я, ты…) — окно «Formas»: косвенные формы
// (меня́/мне/меня́) и «у меня есть», перевод на испанский
// ============================================================

/** Косвенные формы с ударением + испанский перевод. Русские формы
 *  продублированы с метками ударения: в данных движка фраз они без
 *  меток (фразы рендерятся без ударений), а в окне показываем
 *  ударение явно (приложение показывает его во всех карточках) */
const PRONOUN_OBLIQUE: Record<string, {
  gen: string; dat: string; acc: string; has: string
  esGen: string; esDat: string; esAcc: string; esHas: string
}> = {
  'p-ya': { gen: 'меня́', dat: 'мне', acc: 'меня́', has: 'у меня́', esGen: 'de mí', esDat: 'me', esAcc: 'me', esHas: 'tengo' },
  'p-ty': { gen: 'тебя́', dat: 'тебе́', acc: 'тебя́', has: 'у тебя́', esGen: 'de ti', esDat: 'te', esAcc: 'te', esHas: 'tienes' },
  'p-on': { gen: 'него́', dat: 'ему́', acc: 'его́', has: 'у него́', esGen: 'de él', esDat: 'le', esAcc: 'lo', esHas: 'tiene' },
  'p-ona': { gen: 'неё', dat: 'ей', acc: 'её', has: 'у неё', esGen: 'de ella', esDat: 'le', esAcc: 'la', esHas: 'tiene' },
  'p-my': { gen: 'нас', dat: 'нам', acc: 'нас', has: 'у нас', esGen: 'de nosotros', esDat: 'nos', esAcc: 'nos', esHas: 'tenemos' },
  'p-vy': { gen: 'вас', dat: 'вам', acc: 'вас', has: 'у вас', esGen: 'de ustedes', esDat: 'les', esAcc: 'los', esHas: 'tienen' },
  'p-oni': { gen: 'них', dat: 'им', acc: 'их', has: 'у них', esGen: 'de ellos', esDat: 'les', esAcc: 'los', esHas: 'tienen' },
}

const pronounRows = computed(() => {
  const ob = PRONOUN_OBLIQUE[props.word.id]
  if (!ob || !props.word.pronoun) return []
  return [
    { key: 'nom', label: RU_CASE_LABELS.nom, form: props.word.ruAccent ?? props.word.ru, es: props.word.es },
    { key: 'gen', label: RU_CASE_LABELS.gen, form: ob.gen, es: ob.esGen },
    { key: 'dat', label: RU_CASE_LABELS.dat, form: ob.dat, es: ob.esDat },
    { key: 'acc', label: RU_CASE_LABELS.acc, form: ob.acc, es: ob.esAcc },
    { key: 'has', label: 'tener', form: ob.has, es: ob.esHas },
  ]
})

/** Строка в карточке: уникальные формы по порядку («я · меня́ · мне · у меня́» —
 *  вин. совпадает с род.) */
const pronounFormsLine = computed(() => {
  const seen = new Set<string>()
  const out: string[] = []
  for (const r of pronounRows.value) {
    if (seen.has(r.form)) continue
    seen.add(r.form)
    out.push(r.form)
  }
  return out.join(' · ')
})

// ============================================================
// Числительные — окно «Formas»: родовые формы (оди́н → одна́/одно́,
// два → две). У остальных форм рода нет — раздел не показывается
// ============================================================

const numFormRows = computed(() => {
  const w = props.word
  if (w.numValue === undefined || !w.numForms) return []
  const rows: { key: string; label: string; form: string; es: string }[] = [
    { key: 'm', label: 'masculino', form: w.ruAccent ?? w.ru, es: w.es },
  ]
  if (w.numForms.f) rows.push({ key: 'f', label: 'femenino', form: w.numForms.f, es: w.esF ?? w.es })
  if (w.numForms.n) rows.push({ key: 'n', label: 'neutro', form: w.numForms.n, es: w.es })
  return rows
})

const numFormsLine = computed(() => numFormRows.value.map((r) => r.form).join(' · '))

/** Род и мн.ч. существительного. Род — РУССКОГО слова (им и
 *  согласуется прилагательное), подпись — на испанском,
 *  в скобках, серым (просьба пользователя) */
const nounInfo = computed(() => {
  if (props.word.pos !== 'noun') return null
  const gender = props.word.gender === 'f' ? 'femenino' : props.word.gender === 'n' ? 'neutro' : 'masculino'
  return {
    gender,
    plural: props.word.pluralOnly ? '—' : props.word.nounPlural ?? null,
  }
})

// --- Модальное окно «Conjugación» / «Formas» ---
// Открывается кликом/Enter по разделу (у глаголов — Conjugación,
// у прилагательных — Formas); закрывается ✕, кликом по
// фону или Escape. На телефоне — снизу (большой палец), на
// десктопе — по центру. Пока окно открыто — блокируем прокрутку
// фона (на телефоне фон уезжает — неудобно)
const open = ref(false)

function openSection(): void {
  open.value = true
}
function closeSection(): void {
  open.value = false
}

function onGlobalKey(e: KeyboardEvent): void {
  if (e.key === 'Escape') closeSection()
}

watch(open, (isOpen) => {
  if (typeof window === 'undefined') return
  if (isOpen) window.addEventListener('keydown', onGlobalKey)
  else window.removeEventListener('keydown', onGlobalKey)
  document.documentElement.style.overflow = isOpen ? 'hidden' : ''
})

onBeforeUnmount(() => {
  if (typeof window === 'undefined') return
  window.removeEventListener('keydown', onGlobalKey)
  document.documentElement.style.overflow = ''
})

/** Заголовок модального окна по части речи */
const modalTitle = computed(() => (props.word.verb ? t('words.conjugation') : t('words.forms')))
/** aria-заголовок окна (оно же — подпись раздела) */
const modalAria = computed(() => (props.word.verb ? t('words.conjugationOpen') : t('words.formsOpen')))
</script>

<template lang="pug">
.card.bg-base-100.border.border-base-300.shadow-sm(
  class="hover:shadow-md hover:border-primary/40 transition-all duration-200"
)
  .card-body.p-3(class="gap-1.5 lg:gap-1 lg:p-2.5")
    //- Заголовок: русское слово (с ударением) и пилюли статуса.
    //- Озвучки у слова нет — значок есть у транскрипции ниже (встроен
    //- в RuTranscription: транскрипция и звучание всегда вместе)
    .flex.flex-wrap.items-center(class="gap-x-2 gap-y-1")
      h3.font-bold.text-xl.leading-tight.text-primary(class="break-words") {{ word.ruAccent || word.ru }}
      .flex.items-center.gap-1(class="ml-auto shrink-0")
        button.btn.btn-xs.px-2(
          v-if="status !== 'known'"
          :class="starred ? 'btn-success btn-outline font-medium' : 'btn-ghost text-base-content/45'"
          :aria-pressed="!!starred"
          :aria-label="t('words.markKnown') + ': ' + (word.ruAccent || word.ru)"
          @click.stop="emit('toggle-star')"
        )
          AppIcon(:name="starred ? 'check' : 'sparkle'" class="mr-1 inline-block align-[-0.15em]")
          | {{ t('words.markKnown') }}
        span.badge.badge-sm.font-medium(:class="statusBadge") {{ statusText }}
    //- Транскрипция произношения — сразу под словом (по левому краю)
    RuTranscription(:text="word.ruAccent || word.ru")

    //- Испанский перевод (+ альтернативные, если есть)
    p.font-medium(class="text-base-content/85")
      | {{ word.es }}
      span(
        v-if="word.esAlt && word.esAlt.length"
        class="ml-1.5 font-normal text-[0.8125rem] text-base-content/45"
      )
        | = {{ word.esAlt.join(', ') }}

    //- Примечание на испанском
    p(v-if="word.esHint" class="text-[0.8125rem] leading-snug text-base-content/55") {{ word.esHint }}

    //- Часть речи + грамматика существительного: род РУССКОГО слова —
    //- на испанском, в скобках, серым (по нему выбирается форма
    //- прилагательного); рядом — мн.ч.
    p(class="text-[0.8125rem] text-base-content/60")
      AppIcon(:name="posLabel.icon" class="mr-1 inline-block align-[-0.15em] opacity-80")
      | {{ posSingular }}
      template(v-if="nounInfo")
        | &nbsp;({{ nounInfo.gender }})
        template(v-if="nounInfo.plural")
          | &nbsp;· plural: {{ nounInfo.plural }}

    //- Прилагательное: формы (клик по разделу — модальное окно:
    //- формы + транскрипция с озвучкой + перевод на испанский)
    div(
      v-if="adjRows.length"
      role="button"
      tabindex="0"
      class="mt-0.5 -mx-1.5 rounded-lg p-1.5 cursor-pointer hover:bg-base-200 transition-colors focus-visible:outline-2 focus-visible:outline-primary"
      :aria-label="t('words.formsOpen')"
      :aria-expanded="open"
      @click="openSection"
      @keydown.enter.prevent="openSection"
      @keydown.space.prevent="openSection"
    )
      p(class="text-[0.8125rem] text-base-content/60")
        | {{ t('words.forms') }}:
        span(class="ml-1.5 text-[0.75rem] font-medium text-secondary/75") › {{ t('words.formsMore') }}
      p(class="text-[0.8125rem] font-medium") {{ adjFormsLine }}

    //- Определитель (мой, этот, наш): формы по родам — клик открывает
    //- окно «Formas» с падежами, транскрипцией и переводом
    div(
      v-if="detFormRows.length"
      role="button"
      tabindex="0"
      class="mt-0.5 -mx-1.5 rounded-lg p-1.5 cursor-pointer hover:bg-base-200 transition-colors focus-visible:outline-2 focus-visible:outline-primary"
      :aria-label="t('words.formsOpen')"
      :aria-expanded="open"
      @click="openSection"
      @keydown.enter.prevent="openSection"
      @keydown.space.prevent="openSection"
    )
      p(class="text-[0.8125rem] text-base-content/60")
        | {{ t('words.forms') }}:
        span(class="ml-1.5 text-[0.75rem] font-medium text-secondary/75") › {{ t('words.formsMore') }}
      p(class="text-[0.8125rem] font-medium") {{ detFormsLine }}

    //- Личное местоимение: косвенные формы — клик открывает окно
    //- «Formas» (меня́/мне/у меня́) с транскрипцией и переводом
    div(
      v-if="pronounRows.length"
      role="button"
      tabindex="0"
      class="mt-0.5 -mx-1.5 rounded-lg p-1.5 cursor-pointer hover:bg-base-200 transition-colors focus-visible:outline-2 focus-visible:outline-primary"
      :aria-label="t('words.formsOpen')"
      :aria-expanded="open"
      @click="openSection"
      @keydown.enter.prevent="openSection"
      @keydown.space.prevent="openSection"
    )
      p(class="text-[0.8125rem] text-base-content/60")
        | {{ t('words.forms') }}:
        span(class="ml-1.5 text-[0.75rem] font-medium text-secondary/75") › {{ t('words.formsMore') }}
      p(class="text-[0.8125rem] font-medium") {{ pronounFormsLine }}

    //- Числительное с родовыми формами (один/два): клик открывает
    //- окно «Formas» (оди́н · одна́ · одно́) с транскрипцией и переводом
    div(
      v-if="numFormRows.length"
      role="button"
      tabindex="0"
      class="mt-0.5 -mx-1.5 rounded-lg p-1.5 cursor-pointer hover:bg-base-200 transition-colors focus-visible:outline-2 focus-visible:outline-primary"
      :aria-label="t('words.formsOpen')"
      :aria-expanded="open"
      @click="openSection"
      @keydown.enter.prevent="openSection"
      @keydown.space.prevent="openSection"
    )
      p(class="text-[0.8125rem] text-base-content/60")
        | {{ t('words.forms') }}:
        span(class="ml-1.5 text-[0.75rem] font-medium text-secondary/75") › {{ t('words.formsMore') }}
      p(class="text-[0.8125rem] font-medium") {{ numFormsLine }}

    //- Глагол: спряжение (настоящее время, все лица). Клик по
    //- разделу — модальное окно: формы + транскрипция с озвучкой
    //- + перевод на испанский
    div(
      v-if="conjugationRows.length"
      role="button"
      tabindex="0"
      class="mt-0.5 -mx-1.5 rounded-lg p-1.5 cursor-pointer hover:bg-base-200 transition-colors focus-visible:outline-2 focus-visible:outline-primary"
      :aria-label="t('words.conjugationOpen')"
      :aria-expanded="open"
      @click="openSection"
      @keydown.enter.prevent="openSection"
      @keydown.space.prevent="openSection"
    )
      p(class="mb-1 text-[0.8125rem] text-base-content/60")
        | {{ t('words.conjugation') }}
        span(class="ml-1.5 text-[0.75rem] font-medium text-secondary/75") › {{ t('words.conjugationMore') }}
      .grid.grid-cols-2(class="gap-x-3 gap-y-0.5 sm:grid-cols-3")
        //- min-w-0 + break-words: длинная форма не должна расширять ячейку
        //- и выталкивать грид за край узкой карточки (4–5 колонок на десктопе)
        p(v-for="row in conjugationRows" :key="row.person" class="min-w-0 text-[0.8125rem]")
          span(class="text-base-content/45") {{ row.person }}
          span.font-medium.ml-1(class="break-words") {{ row.form }}

    //- Проекция «выучишь — узнаешь»
    p(v-if="unlock && unlock > 0" class="mt-0.5 text-[0.8125rem] text-secondary")
      AppIcon(name="zap" class="mr-1.5 inline-block align-[-0.15em]")
      | {{ t('words.youLearn', { n: unlock.toLocaleString('es-ES'), w: phrasesWord(unlock) }) }}

//- Модальное окно Conjugación / Formas: существующая информация
//- (все формы) + транскрипция с озвучкой каждой формы, ниже —
//- перевод на испанский. На телефоне — снизу (удобно большим
//- пальцем), на десктопе — по центру; фон блокируется от прокрутки
//- modal-open — daisyUI 5 требует его для показа div-модалки;
//- v-if монтирует окно только в открытом состоянии
.modal.modal-bottom.modal-open(v-if="open" class="sm:modal-middle" @click.self="closeSection")
  .modal-box(role="dialog" aria-modal="true" :aria-label="modalAria")
    .flex.items-start(class="gap-2")
      .min-w-0
        h3.font-bold.text-lg.leading-tight.text-primary(class="break-words")
          | {{ modalTitle }}: {{ word.ruAccent || word.ru }}
        //- Транскрипция исходного слова с озвучкой
        RuTranscription(:text="word.ruAccent || word.ru")
        p(v-if="word.verb" class="mt-0.5 text-[0.8125rem] text-base-content/55")
          | {{ t('words.infinitive') }}: {{ word.verb.esInf || word.es }}
      button.btn.btn-sm.btn-circle.btn-ghost(
        class="ml-auto shrink-0"
        :aria-label="t('common.close')"
        @click="closeSection"
      ) ✕

    //- Глагол: спряжение по лицам (перевод — с испанским местоимением)
    .grid(v-if="conjugationRows.length" class="gap-x-4 gap-y-1 mt-3 sm:grid-cols-2")
      div(v-for="row in conjugationRows" :key="row.person" class="border-b border-base-300/60 pb-1.5 last:border-b-0")
        .flex.flex-wrap.items-baseline(class="gap-x-2")
          span(class="shrink-0 text-[0.8125rem] text-base-content/45") {{ row.person }}
          span.font-medium(class="text-lg leading-snug text-primary") {{ row.form }}
          //- Транскрипция формы с озвучкой (значок внутри RuTranscription)
          RuTranscription(:text="row.form")
        //- Ниже — перевод формы на испанский
        p(v-if="row.es" class="text-[0.875rem] text-secondary") {{ row.esPerson }} {{ row.es }}

    //- Прилагательное: формы по родам — род подписью на испанском,
    //- ниже перевод формы (ср.р. в испанском нейтральной формы нет:
    //- перевод как у мужской)
    .grid(v-if="adjRows.length" class="gap-x-4 gap-y-1 mt-3 sm:grid-cols-2")
      div(v-for="row in adjRows" :key="row.key" class="border-b border-base-300/60 pb-1.5 last:border-b-0")
        .flex.flex-wrap.items-baseline(class="gap-x-2")
          span(class="shrink-0 text-[0.8125rem] text-base-content/45") {{ row.label }}
          span.font-medium(class="text-lg leading-snug text-primary") {{ row.form }}
          RuTranscription(:text="row.form")
        p(v-if="row.es" class="text-[0.875rem] text-secondary") {{ row.es }}

    //- Определитель: формы по родам — перевод (мн.ч. согласуется:
    //- mi → mis, este → estos)
    .grid(v-if="detFormRows.length" class="gap-x-4 gap-y-1 mt-3 sm:grid-cols-2")
      div(v-for="row in detFormRows" :key="row.key" class="border-b border-base-300/60 pb-1.5 last:border-b-0")
        .flex.flex-wrap.items-baseline(class="gap-x-2")
          span(class="shrink-0 text-[0.8125rem] text-base-content/45") {{ row.label }}
          span.font-medium(class="text-lg leading-snug text-primary") {{ row.form }}
          RuTranscription(:text="row.form")
        p(v-if="row.es" class="text-[0.875rem] text-secondary") {{ row.es }}

    //- Определитель: косвенные падежи — строка на падеж: формы
    //- м.р. · ж.р. · мн.ч. (озвучка всех трёх), ниже перевод
    //- с испанским предлогом (de mi, a mi, con mi, en mi)
    div(v-if="detCaseRows.length" class="mt-4")
      p(class="mb-1 text-[0.8125rem] font-semibold text-base-content/60") {{ t('words.cases') }}
      .grid(class="gap-x-4 gap-y-1 sm:grid-cols-2")
        div(v-for="row in detCaseRows" :key="row.cas" class="border-b border-base-300/60 pb-1.5 last:border-b-0")
          .flex.flex-wrap.items-baseline(class="gap-x-2")
            span(class="shrink-0 text-[0.8125rem] text-base-content/45") {{ row.label }}
            span.font-medium(class="leading-snug text-primary") {{ row.forms }}
            RuTranscription(:text="row.speak")
          p(v-if="row.es" class="text-[0.875rem] text-secondary") {{ row.es }}

    //- Личное местоимение: косвенные формы по падежам и «у меня есть» —
    //- ниже перевод на испанский
    .grid(v-if="pronounRows.length" class="gap-x-4 gap-y-1 mt-3 sm:grid-cols-2")
      div(v-for="row in pronounRows" :key="row.key" class="border-b border-base-300/60 pb-1.5 last:border-b-0")
        .flex.flex-wrap.items-baseline(class="gap-x-2")
          span(class="shrink-0 text-[0.8125rem] text-base-content/45") {{ row.label }}
          span.font-medium(class="text-lg leading-snug text-primary") {{ row.form }}
          RuTranscription(:text="row.form")
        p(v-if="row.es" class="text-[0.875rem] text-secondary") {{ row.es }}

    //- Числительное: родовые формы (оди́н → одна́/одно́, два → две)
    .grid(v-if="numFormRows.length" class="gap-x-4 gap-y-1 mt-3 sm:grid-cols-2")
      div(v-for="row in numFormRows" :key="row.key" class="border-b border-base-300/60 pb-1.5 last:border-b-0")
        .flex.flex-wrap.items-baseline(class="gap-x-2")
          span(class="shrink-0 text-[0.8125rem] text-base-content/45") {{ row.label }}
          span.font-medium(class="text-lg leading-snug text-primary") {{ row.form }}
          RuTranscription(:text="row.form")
        p(v-if="row.es" class="text-[0.875rem] text-secondary") {{ row.es }}

    p(
      v-if="word.esHint"
      class="mt-3 border-t border-base-300/60 pt-2 text-[0.8125rem] leading-snug text-base-content/55"
    ) {{ word.esHint }}
</template>

<style scoped>
/* Сворачиваемая грамматика: системный маркер <summary> спрятан,
   вместо него — CSS-каретка (повёрнутый квадрат с правой/нижней
   границей), вращающаяся при открытии. 180ms на easing анимаций
   приложения; prefers-reduced-motion — мгновенно */
.grammar-sum {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  cursor: pointer;
  font-size: 0.8125rem;
  font-weight: 500;
  color: var(--color-base-content);
  opacity: 0.55;
  list-style: none;
}

.grammar-sum::-webkit-details-marker {
  display: none;
}

.grammar-sum::after {
  content: '';
  width: 0.4rem;
  height: 0.4rem;
  margin-top: -0.15rem;
  border-right: 1.5px solid currentColor;
  border-bottom: 1.5px solid currentColor;
  transform: rotate(45deg);
  transition: transform 0.18s cubic-bezier(0.22, 1, 0.36, 1);
}

.grammar[open] .grammar-sum {
  opacity: 0.7;
}

.grammar[open] .grammar-sum::after {
  transform: rotate(225deg);
}

@media (prefers-reduced-motion: reduce) {
  .grammar-sum::after {
    transition: none;
  }
}
</style>
