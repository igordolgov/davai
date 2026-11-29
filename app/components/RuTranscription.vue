<script setup lang="ts">
// ============================================================
// RuTranscription.vue — строка практической транскрипции русского
// слова/фразы в [квадратных скобках]: редукция безударных гласных
// (аканье/иканье), оглушение звонких (подробности —
// shared/phrases/transcription.ts). Помогает кубинскому ученику
// произносить русское слово правильно ещё до озвучки.
//
// Письмо транскрипции — настройка transcriptionScript прогресса:
//   'lat' (по умолчанию) — латиница «читается как пишется» с
//   острым ударением (spasíba, górat) — приоритет: читается без
//   знания кириллицы, восприятие испаноговорящего;
//   'cyr' — учебная кириллица, как в книгах РКИ ([спасʼи́ба]).
// Переключатель — в меню «Практика», рядом с «Palabras por pasos».
//
// Пустая/не-кириллическая строка → компонент не рисуется вовсе.
// ============================================================
import { computed } from 'vue'
import { transcribeRu, type TranscriptionScript } from '#shared/phrases/transcription'
import { useProgress } from '~/composables/useProgress'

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
</script>

<template lang="pug">
// Выравнивание наследуется от родителя: в упражнениях — по центру,
// в карточках слов — слева. Шрифт крупнее обычной подписи:
// транскрипция — главный ориентир произношения (просьба пользователя)
p.ru-transc(
  v-if="shown"
  class="text-base leading-snug text-base-content/55 select-none sm:text-lg"
) {{ shown }}
</template>
