<script setup lang="ts">
// ============================================================
// lessons.vue — список уроков с прогрессом.
// ============================================================
import { computed, onMounted } from 'vue'
import { useT } from '~/composables/useI18n'
import { useProgress } from '~/composables/useProgress'
import { progressByLessons } from '#shared/stats'
import LessonCard from '~/components/LessonCard.vue'

const t = useT()
const {progress, ensureLoaded} = useProgress()
onMounted(() => {
  void ensureLoaded()
})

const lessons = computed(() => progressByLessons(progress.value))
const totalKnown = computed(() => lessons.value.reduce((acc, l) => acc + l.known, 0))
</script>

<template lang="pug">
h1.text-2xl.font-bold.text-primary {{ t('lessons.title') }}
p(class="text-base-content/60 mb-2") {{ t('lessons.subtitle') }}

// Колонки: телефон 2, планшет 3, десктоп 4–5 — на 1280px пять колонок
// дают 8 рядов вместо 13, и вся сетка из 39 уроков влезает в один экран
.grid.grid-cols-2(class="md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2 lg:gap-3")
  LessonCard(
    v-for="lesson in lessons"
    :key="lesson.number"
    :number="lesson.number"      :title="lesson.titleEs"      :hint="lesson.hintEs"
    :known="lesson.known"
    :total="lesson.total"
  )

p(class="text-sm text-base-content/50 mt-3") {{ t('dash.stats.words', { n: totalKnown }) }}
</template>
