<script setup lang="ts">
// ============================================================
// WordCard.vue — карточка слова DAVAI: русское слово (крупно),
// испанский глосс, грамматические данные, статус и озвучка
// (русский TTS). Пилюля статуса («aprendida»/«en progreso»/«nueva»)
// — крайний правый элемент строки; кнопка «Ya lo sabía» видна,
// пока слово НЕ выучено.
//
// Разделы Conjugación (у глаголов) и Formas (у прилагательных)
// кликабельные: открывают модальное окно, где кроме самих форм —
// транскрипция с озвучкой каждой формы и НИЖЕ перевод на испанский
// (просьба пользователя). У существительных род — на испанском,
// в скобках, серым (какую форму прилагательного выбирать).
// ============================================================
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import type { PartOfSpeech, Word } from '#shared/types'
import { POS_LABELS } from '#shared/data/words'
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
  .card-body.p-3(class="gap-1.5")
    // Заголовок: русское слово (с ударением) и пилюли статуса.
    // Озвучки у слова нет — значок есть у транскрипции ниже (встроен
    // в RuTranscription: транскрипция и звучание всегда вместе)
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
          | {{ starred ? '✓' : '✨' }} {{ t('words.markKnown') }}
        span.badge.badge-sm.font-medium(:class="statusBadge") {{ statusText }}
    // Транскрипция произношения — сразу под словом (по левому краю)
    RuTranscription(:text="word.ruAccent || word.ru")

    // Испанский перевод (+ альтернативные, если есть)
    p.font-medium(class="text-base-content/85")
      | {{ word.es }}
      span(
        v-if="word.esAlt && word.esAlt.length"
        class="ml-1.5 font-normal text-[0.8125rem] text-base-content/45"
      )
        | = {{ word.esAlt.join(', ') }}

    // Примечание на испанском
    p(v-if="word.esHint" class="text-[0.8125rem] leading-snug text-base-content/55") {{ word.esHint }}

    // Часть речи + грамматика существительного: род РУССКОГО слова —
    // на испанском, в скобках, серым (по нему выбирается форма
    // прилагательного); рядом — мн.ч.
    p(class="text-[0.8125rem] text-base-content/60")
      | {{ posLabel.emoji }} {{ posSingular }}
      template(v-if="nounInfo")
        | &nbsp;({{ nounInfo.gender }})
        template(v-if="nounInfo.plural")
          | &nbsp;· plural: {{ nounInfo.plural }}

    // Прилагательное: формы (клик по разделу — модальное окно:
    // формы + транскрипция с озвучкой + перевод на испанский)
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

    // Глагол: спряжение (настоящее время, все лица). Клик по
    // разделу — модальное окно: формы + транскрипция с озвучкой
    // + перевод на испанский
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
        p(v-for="row in conjugationRows" :key="row.person" class="text-[0.8125rem]")
          span(class="text-base-content/45") {{ row.person }}
          span.font-medium.ml-1 {{ row.form }}

    // Проекция «выучишь — узнаешь»
    p(v-if="unlock && unlock > 0" class="mt-0.5 text-[0.8125rem] text-secondary")
      | ⚡ {{ t('words.youLearn', { n: unlock.toLocaleString('es-ES'), w: phrasesWord(unlock) }) }}

// Модальное окно Conjugación / Formas: существующая информация
// (все формы) + транскрипция с озвучкой каждой формы, ниже —
// перевод на испанский. На телефоне — снизу (удобно большим
// пальцем), на десктопе — по центру; фон блокируется от прокрутки
// modal-open — daisyUI 5 требует его для показа div-модалки;
// v-if монтирует окно только в открытом состоянии
.modal.modal-bottom.modal-open(v-if="open" class="sm:modal-middle" @click.self="closeSection")
  .modal-box(role="dialog" aria-modal="true" :aria-label="modalAria")
    .flex.items-start(class="gap-2")
      .min-w-0
        h3.font-bold.text-lg.leading-tight.text-primary(class="break-words")
          | {{ modalTitle }}: {{ word.ruAccent || word.ru }}
        // Транскрипция исходного слова с озвучкой
        RuTranscription(:text="word.ruAccent || word.ru")
        p(v-if="word.verb" class="mt-0.5 text-[0.8125rem] text-base-content/55")
          | {{ t('words.infinitive') }}: {{ word.verb.esInf || word.es }}
      button.btn.btn-sm.btn-circle.btn-ghost(
        class="ml-auto shrink-0"
        :aria-label="t('common.close')"
        @click="closeSection"
      ) ✕

    // Глагол: спряжение по лицам (перевод — с испанским местоимением)
    .grid(v-if="conjugationRows.length" class="gap-x-4 gap-y-1 mt-3 sm:grid-cols-2")
      div(v-for="row in conjugationRows" :key="row.person" class="border-b border-base-300/60 pb-1.5 last:border-b-0")
        .flex.flex-wrap.items-baseline(class="gap-x-2")
          span(class="shrink-0 text-[0.8125rem] text-base-content/45") {{ row.person }}
          span.font-medium(class="text-lg leading-snug text-primary") {{ row.form }}
          // Транскрипция формы с озвучкой (значок внутри RuTranscription)
          RuTranscription(:text="row.form")
        // Ниже — перевод формы на испанский
        p(v-if="row.es" class="text-[0.875rem] text-secondary") {{ row.esPerson }} {{ row.es }}

    // Прилагательное: формы по родам — род подписью на испанском,
    // ниже перевод формы (ср.р. в испанском нейтральной формы нет:
    // перевод как у мужской)
    .grid(v-if="adjRows.length" class="gap-x-4 gap-y-1 mt-3 sm:grid-cols-2")
      div(v-for="row in adjRows" :key="row.key" class="border-b border-base-300/60 pb-1.5 last:border-b-0")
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
