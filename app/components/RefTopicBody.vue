<script setup lang="ts">
// ============================================================
// RefTopicBody.vue — bloques de un tema de la Guía: texto,
// puntos, tablas, ejemplos con audio. Compartido entre el
// despliegue en línea (móvil) y la ventana modal (escritorio).
// lang — qué idioma es el principal en los ejemplos: 'ru'
// (davai) o 'es' (vamos); es el que se envía al audio.
// ============================================================
import type { RefBlock } from '#shared/data/reference'
import SpeakButton from './SpeakButton.vue'

withDefaults(defineProps<{ blocks: RefBlock[]; lang?: 'es' | 'ru' }>(), { lang: 'ru' })
</script>

<template lang="pug">
template(v-for="(b, i) in blocks" :key="i")
  p.text-sm(v-if="b.kind === 'text'") {{ b.text }}
  ul.list-disc.list-inside.text-sm.flex.flex-col.gap-1(v-else-if="b.kind === 'points'")
    li(v-for="(item, j) in b.items" :key="j") {{ item }}
  .overflow-x-auto(v-else-if="b.kind === 'table'")
    table.table.table-sm.table-zebra
      thead
        tr
          th(v-for="h in b.head" :key="h") {{ h }}
      tbody
        tr(v-for="(row, j) in b.rows" :key="j")
          td(v-for="(cell, k) in row" :key="k") {{ cell }}
  .flex.flex-col(class="gap-1.5" v-else-if="b.kind === 'examples'")
    .flex.items-center.justify-between(
      class="gap-2 bg-base-200 px-2 py-1 rounded-lg"
      v-for="(ex, j) in b.items"
      :key="j"
    )
      .flex.flex-col.min-w-0
        span.text-sm.font-medium {{ lang === 'ru' ? ex.ru : ex.es }}
        span.text-xs(class="text-base-content/60") {{ lang === 'ru' ? ex.es : ex.ru }}
      SpeakButton(:text="lang === 'ru' ? ex.ru : ex.es")
</template>
