<script setup lang="ts">
// ============================================================
// RuTranscription.vue — строка практической транскрипции русского
// слова/фразы в [квадратных скобках]: редукция безударных гласных
// (аканье/иканье), оглушение звонких, смягчение (подробности —
// shared/phrases/transcription.ts). Помогает ученику произносить
// русское слово правильно ещё до озвучки.
//
// Рядом с транскрипцией — ВСЕГДА значок озвучки (русский голос):
// транскрипция нужна вместе со звучанием — услышал, как звучит,
// и видишь, как это записано (просьба пользователя).
//
// Письмо транскрипции — настройка transcriptionScript прогресса:
//   'lat' (по умолчанию) — латиница «читается как пишется» с
//   острым ударением и апострофом мягкости (spas'íba, d'évushka) —
//   приоритет: читается без знания кириллицы, восприятие
//   испаноговорящего;
//   'cyr' — учебная кириллица, как в книгах РКИ ([спасʼи́ба]).
// Переключатель — в меню «Практика», рядом с «Palabras por pasos».
//
// Пустая/не-кириллическая строка → компонент не рисуется вовсе.
// ============================================================
import { computed } from 'vue'
import { transcribeRu, type TranscriptionScript } from '#shared/phrases/transcription'
import { useProgress } from '~/composables/useProgress'
import SpeakButton from './SpeakButton.vue'

const props = defineProps<{
  /** Русское слово или фраза (ударения приветствуются — метки ´) */
  text?: string | null
}>()

const { progress } = useProgress()

/** Письмо транскрипции: латиница — приоритет (пусто/не задано → 'lat') */
const script = computed<TranscriptionScript>(() => progress.value.settings.transcriptionScript ?? 'lat')

/** Готовая строка с скобками ('' — нечего показывать) */
const shown = computed(() => {
  if (!props.text) return ''
  const tr = transcribeRu(props.text, script.value)
  return tr ? `[${tr}]` : ''
})

/** Исходный русский текст — для встроенной озвучки ( SpeakButton
 *  требует непустую строку: рисуемся только при shown) */
const source = computed(() => props.text ?? '')
</script>

<template lang="pug">
//- Выравнивание наследуется от родителя: в упражнениях — по центру,
//- в карточках слов — слева. Шрифт крупнее обычной подписи:
//- транскрипция — главный ориентир произношения (просьба пользователя).
//- Значок озвучки — inline-flex внутри строки: остаётся на той же
//- строке, что и [транскрипция], и наследует её выравнивание
p.ru-transc(
  v-if="shown"
  class="text-base leading-snug text-base-content/55 select-none sm:text-lg"
)
  span.inline-flex.items-center.gap-1(class="align-middle")
    | {{ shown }}
    SpeakButton(:text="source")
</template>
