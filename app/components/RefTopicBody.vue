<script setup lang="ts">
// ============================================================
// RefTopicBody.vue — bloques de un tema de la Guía: texto,
// puntos, tablas, ejemplos con audio y cuadrícula del alfabeto
// (tocar una letra suena su nombre y la palabra de ejemplo).
// Compartido entre el despliegue en línea (móvil) y la modal
// (escritorio). lang — qué idioma es el principal en los
// ejemplos: 'ru' (davai) o 'es' (vamos). speak — función de
// audio desde useSpeech (speakRu / speakEs); tapHint — la
// pista traducida «toca una letra»; ambos los pasa la página.
// ============================================================
import { onMounted, ref } from 'vue'
import type { RefBlock, RefLetter } from '#shared/data/reference'
import { speechAvailable } from '~/composables/useSpeech'
import SpeakButton from './SpeakButton.vue'
import TimeLine from './TimeLine.vue'

const props = withDefaults(
  defineProps<{
    blocks: RefBlock[]
    lang?: 'es' | 'ru'
    speak?: (text: string) => void
    tapHint?: string
  }>(),
  { lang: 'ru' },
)

// Web Speech solo existe en el navegador — se comprueba al montar
const canSpeak = ref(false)
onMounted(() => {
  canSpeak.value = speechAvailable()
})

/** Tocar una letra: nombre de la letra + palabra de ejemplo en una frase.
 *  say — ortografía fiable para el TTS, si existe (ver RefLetter.say) */
function playLetter(l: RefLetter): void {
  props.speak?.(`${l.say ?? l.name}. ${l.example}`)
}
</script>

<template lang="pug">
template(v-for="(b, i) in blocks" :key="i")
  p.text-sm(v-if="b.kind === 'text'") {{ b.text }}
  ul.list-disc.list-inside.text-sm.flex.flex-col.gap-1(v-else-if="b.kind === 'points'")
    li(v-for="(item, j) in b.items" :key="j") {{ item }}
  //- Таблица: w-full — заполняет контейнер целиком; text-xs + узкие
  //- поля ячеек — на мобильном таблица умещается по ширине без
  //- горизонтальной прокрутки (жалоба: «некоторые таблицы имеют
  //- горизонтальную прокрутку — неудобно анализировать»).
  //- Перенос — «как в типографике»: обычные слова уходят на новую
  //- строку ЦЕЛИКОМ (wrap-break-word; прежний wrap-anywhere рвал
  //- слова посреди строки без дефиса — жалоба пользователя), а слово
  //- длиннее колонки переносится по слогам с дефисом: hyphens:auto +
  //- явный lang на thead/tbody (шапка — язык интерфейса, содержимое —
  //- целевой; словарь переносов выбирается по языку). Словарные
  //- переносы заодно учитываются в min-content — колонки не
  //- разъезжаются. whitespace-normal на th (DaisyUI держит nowrap) не
  //- даёт шапке «Masculino/neutro» мешать сжатию; обёртка
  //- overflow-x-auto остаётся страховкой для крайних случаев.
  //- sm+ — обычный размер шрифта, поля DaisyUI и nowrap-шапка как раньше
  .overflow-x-auto(v-else-if="b.kind === 'table'")
    table.table.table-sm.table-zebra(
      class="w-full text-xs sm:text-sm wrap-break-word [hyphens:auto] [-webkit-hyphens:auto]"
    )
      thead(:lang="lang === 'ru' ? 'es' : 'ru'")
        tr
          th(v-for="h in b.head" :key="h" class="px-1.5 py-1 align-top whitespace-normal sm:whitespace-nowrap sm:px-3 sm:py-1.5") {{ h }}
      tbody(:lang="lang")
        tr(v-for="(row, j) in b.rows" :key="j")
          td(v-for="(cell, k) in row" :key="k" class="px-1.5 py-1 align-top sm:px-3 sm:py-1.5") {{ cell }}
  //- Alfabeto: cuadrícula de letras tocables
  div(v-else-if="b.kind === 'letters'")
    .flex.items-center.gap-1(
      class="mb-1.5 text-xs text-base-content/50"
      v-if="canSpeak"
    )
      AppIcon(name="volume-2" class="text-sm")
      span {{ tapHint }}
    .grid(class="grid-cols-4 gap-1.5 sm:grid-cols-6 md:grid-cols-8")
      button.flex.flex-col.items-center.justify-center(
        class="gap-0.5 rounded-xl bg-base-200 border border-base-300 px-1 py-2 transition hover:bg-base-300 active:scale-90"
        v-for="(l, j) in b.items"
        :key="j"
        :title="l.name"
        :aria-label="l.name"
        @click="playLetter(l)"
      )
        span(class="text-2xl font-bold leading-none") {{ l.letter }}
        span(class="text-[10px] leading-tight text-base-content/60 text-center") {{ l.hint }}
        span(class="text-xs font-medium mt-0.5") {{ l.example }}
        span(class="text-[10px] leading-tight text-base-content/50") {{ l.exampleTr }}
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
  //- Линия времени (зеркало vamos): шкала видов с подсветкой темы
  TimeLine(v-else-if="b.kind === 'timeline'" :highlight="b.highlight")
</template>
