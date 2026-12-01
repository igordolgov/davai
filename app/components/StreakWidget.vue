<script setup lang="ts">
// ============================================================
// StreakWidget.vue — виджет серии дней занятий (испанский):
// «1 día seguido» / «3 días seguidos». Бейдж появляется СО ВТОРОГО
// дня подряд (streak >= 2): на первый день серия ещё не началась.
// ============================================================
import { computed } from 'vue'

const props = defineProps<{ streak: number }>()

/** Серия началась: показываем со второго дня подряд */
const visible = computed(() => props.streak >= 2)

const label = computed(() => {
  const n = props.streak
  return n === 1 ? '1 día seguido' : `${n} días seguidos`
})
</script>

<template lang="pug">
// Серия дней не началась (первый день) — бейдж не показывается
.flex.items-center.gap-2.rounded-xl.px-3.py-2.border(
  v-if="visible"
  class="bg-accent/15 border-accent/40"
)
  AppIcon(name="flame" class="text-2xl text-accent")
  p.font-bold.text-lg.leading-none {{ label }}
</template>
