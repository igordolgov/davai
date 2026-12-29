<script setup lang="ts">
// ============================================================
// pages/faq.vue — «Preguntas frecuentes» (ЧаВо).
//
// Запрос пользователя: «добавим... новые фичи из vamos в davai
// (чаво, педагогические приёмы...) — то, что максимально облегчит
// изучение испаноговорящим». Аккордеон вопрос–ответ + ссылка
// «попробовать прямо сейчас». Контент — shared/data/faq.ts.
// ============================================================
import { computed, ref } from 'vue'
import { useT } from '~/composables/useI18n'
import { FAQ_ITEMS } from '#shared/data/faq'
import type { FaqItem } from '#shared/data/faq'
import AppIcon from '~/components/AppIcon.vue'
import EmptyState from '~/components/EmptyState.vue'

const t = useT()

const query = ref('')

const items = computed<FaqItem[]>(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return FAQ_ITEMS
  return FAQ_ITEMS.filter((item) => `${item.q} ${item.a}`.toLowerCase().includes(q))
})
</script>

<template lang="pug">
h1.text-2xl.font-bold.text-primary {{ t('faq.title') }}
p(class="mb-3 text-base-content/60") {{ t('faq.subtitle') }}

//- Поиск по вопросам и ответам — как в Guía
label.input.input-sm.input-bordered.flex.items-center.gap-2.mb-3.max-w-md
  AppIcon(name="search" class="text-base-content/50")
  input(type="search" :placeholder="t('faq.search')" v-model="query" class="w-full")

//- Аккордеон вопрос–ответ
.collapse.collapse-arrow.border.border-base-300.rounded-xl.bg-base-100.mb-2(
  v-for="item in items"
  :key="item.id"
)
  input(type="checkbox" :aria-label="item.q")
  .collapse-title.text-sm.font-medium(class="py-3 min-h-0") {{ item.q }}
  .collapse-content.text-sm(class="px-4 py-2 text-base-content/80")
    span {{ item.a }}
    .mt-2(v-if="item.to")
      NuxtLink.btn.btn-ghost.btn-xs.text-primary(:to="item.to") {{ t('faq.try') }} →
      span.sr-only {{ item.to }}

EmptyState(v-if="items.length === 0" :text="t('faq.empty')" icon="search")
</template>
