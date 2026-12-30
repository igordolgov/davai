<script setup lang="ts">
// ============================================================
// GeneratedPhraseView.vue — экран 3 конструктора: готовая фраза.
// Слот-подписи сверху (мелко, серым), фраза крупно с ролевой
// раскраской (SlotHighlighter), перевод и озвучка целевой
// (русской) фразы, кнопки «Armar al azar» (та же конструкция,
// новая лексика) и «Mezcla de plantillas» (случайный доступный
// шаблон — интерливинг конструкций).
// Зеркало vamos; отличие davai: крупно — русская фраза (целевой
// язык), перевод — испанский серым, озвучка — русская.
// ============================================================
import { useT } from '~/composables/useI18n'
import type { GeneratedPhrase } from '#shared/phrases/constructor'
import SlotHighlighter from './SlotHighlighter.vue'
import SpeakButton from './SpeakButton.vue'

defineProps<{
  phrase: GeneratedPhrase
}>()
const emit = defineEmits<{
  (e: 'random'): void
  (e: 'mix'): void
  (e: 'other'): void
  (e: 'back'): void
}>()

const t = useT()
</script>

<template lang="pug">
div
  .flex.flex-wrap.items-center.gap-1.mb-2
    button.btn.btn-ghost.btn-sm.btn-circle(aria-label="←" @click="emit('back')") ←
    button.btn.btn-ghost.btn-sm(@click="emit('other')") {{ t('cons.otherTemplate') }}

  .card.bg-base-100.shadow-sm.border.border-base-300(class="p-4 sm:p-6")
    //- Слот-подписи: [Quién] → [Acción] → [Qué]
    .flex.flex-wrap.items-center.gap-x-1.gap-y-1(class="text-xs text-base-content/50")
      template(v-for="(slot, k) in phrase.slots" :key="k")
        span {{ slot }}
        span(v-if="k < phrase.slots.length - 1" class="text-base-content/30") →

    //- Фраза крупно, слова в правильном порядке, цвет по слотам;
    //- :key перемонтирует блок — анимация появления при каждой сборке
    div(:key="phrase.id" class="mt-2 anim-rise" style="--anim-i: 0")
      SlotHighlighter(:tokens="phrase.tokens")

    //- Перевод (серым)
    p(class="mt-3 text-base-content/60") {{ phrase.es }}

    //- Озвучка русской фразы (целевой язык)
    .mt-2
      SpeakButton(:text="phrase.ru" :label="t('phrases.listen')")

    //- Основные кнопки: случайная сборка того же шаблона + микс шаблонов
    //- (случайный доступный шаблон — интерливинг конструкций)
    button.btn.btn-primary.w-full(class="mt-4" @click="emit('random')")
      AppIcon(name="dices" class="mr-2")
      | {{ t('cons.random') }}
    button.btn.btn-ghost.w-full(class="mt-2" @click="emit('mix')")
      AppIcon(name="puzzle" class="mr-2")
      | {{ t('cons.mix') }}
</template>
