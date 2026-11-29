<script setup lang="ts">
// ============================================================
// RuTranscription.vue — строка практической транскрипции русского
// слова/фразы в [квадратных скобках]: редукция безударных гласных
// (аканье/иканье), оглушение звонких, мягкость (подробности —
// shared/phrases/transcription.ts). Помогает кубинскому ученику
// произносить русское слово правильно ещё до озвучки.
//
// Пустая/не-кириллическая строка → компонент не рисуется вовсе.
// ============================================================
import { computed } from 'vue'
import { transcribeRu } from '#shared/phrases/transcription'

const props = defineProps<{
  /** Русское слово или фраза (ударения приветствуются — метки ´) */
  text?: string | null
}>()

/** Готовая строка с скобками ('' — нечего показывать) */
const shown = computed(() => {
  if (!props.text) return ''
  const tr = transcribeRu(props.text)
  return tr ? `[${tr}]` : ''
})
</script>

<template lang="pug">
// Выравнивание наследуется от родителя: в упражнениях — по центру,
// в карточках слов — слева
p.ru-transc(
  v-if="shown"
  class="text-[0.8125rem] leading-snug text-base-content/55 select-none"
) {{ shown }}
</template>
