<script setup lang="ts">
// ============================================================
// BadgeCard.vue — карточка достижения.
// ============================================================
import { useT } from '~/composables/useI18n'
import type { Achievement } from '#shared/achievements'

const props = defineProps<{
  achievement: Achievement
  unlocked: boolean
  /** Компактный режим (дашборд): без описания */
  compact?: boolean
}>()

const t = useT()
</script>

<template lang="pug">
.card(:class="unlocked ? 'bg-base-100 shadow-sm border border-accent/40' : 'bg-base-200 opacity-60'")
  .card-body.gap-1.items-center.text-center(class="p-2.5")
    span.text-4xl(class="lg:text-3xl" :class="unlocked ? '' : 'grayscale'") {{ achievement.icon }}
    h3.font-semibold.text-sm(:class="unlocked ? 'text-primary' : 'text-base-content/50'")
      | {{ achievement.titleEs }}
    p.text-xs(v-if="!compact" class="text-base-content/60") {{ achievement.descEs }}
    span.badge.badge-sm(:class="unlocked ? 'badge-success' : 'badge-ghost'")
      | {{ unlocked ? t('ach.unlocked') : t('ach.locked') }}
</template>
