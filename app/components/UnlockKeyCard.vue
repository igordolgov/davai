<script setup lang="ts">
// ============================================================
// UnlockKeyCard.vue — карточка-«ключ»: словам не хватает
// обязательных слов шаблонов; выучите набор — откроются фразы.
// Рядом с цифрой потенциальных фраз — живые примеры из открывающихся
// шаблонов: видно, ЧТО именно начнёт собираться. (Зеркало vamos.)
// ============================================================
import type { UnlockKey } from '#shared/stats'
import type { EnumeratedPhrase } from '#shared/phrases/engine'
import { useT } from '~/composables/useI18n'
import { phrasesWord } from '#shared/i18n/plural'

defineProps<{
  unlock: UnlockKey
  /** Живые примеры фраз, которые откроет ключ (0–3) */
  examples?: EnumeratedPhrase[]
}>()

const t = useT()

function fmt(n: number): string {
  return n.toLocaleString('es-ES')
}
</script>

<template lang="pug">
.card.bg-base-100.shadow-sm.border(class="hover:border-secondary transition-colors border-secondary/30")
  .card-body.p-3.gap-1
    .flex.flex-wrap.items-center.gap-1
      span.badge.badge-primary.badge-sm(v-for="w in unlock.words" :key="w.id")
        | {{ w.ruAccent || w.ru }} · {{ t('opps.lesson', { n: w.lesson }) }}
    p.text-sm(class="text-base-content/70")
      | {{ unlock.words.map((w) => w.es).join(', ') }}
    p.text-sm
      span.font-bold.text-success
        | +{{ fmt(unlock.potential) }} {{ t('opps.keysTemplates', { w: phrasesWord(unlock.potential), tpl: unlock.templates }) }}
    //- Живые примеры из открывающихся шаблонов
    template(v-if="examples && examples.length")
      p.text-xs.font-semibold(class="mt-1 text-base-content/60") {{ t('opps.examples') }}
      .text-xs(class="mt-0.5 space-y-0.5")
        div(v-for="ex in examples" :key="ex.key")
          span.font-semibold.text-primary {{ ex.ru }}
          span(class="text-base-content/50")  — {{ ex.es }}
</template>
