<script setup lang="ts">
// ============================================================
// lessons.vue — список уроков с прогрессом.
//
// УРОВНИ: цикл по LEVELS (A1/A2/B1/B2 — зеркало каркаса уровней
// vamos ab8196d). A1 (уроки 1–14) доступен всегда; A2 (15–84) —
// по переключателю; B1/B2 — границы под волны контента, уровень
// без уроков неактивен (disabled). Выбор хранится в прогрессе
// (settings.level): пока уровень не включён, его уроки и слова
// не показываются и не попадают в практику.
// ============================================================
import { computed, onMounted, ref, watch } from 'vue'
import { useT } from '~/composables/useI18n'
import { useProgress } from '~/composables/useProgress'
import { progressByLessons } from '#shared/stats'
import { lessonsOfLevel, LEVELS, hasLessons, type LevelId } from '#shared/data/lessons'
import LessonCard from '~/components/LessonCard.vue'

const t = useT()
const {progress, progressReady, ensureLoaded, setProgressSetting} = useProgress()
onMounted(() => {
  void ensureLoaded()
})

// Текущий уровень: из настроек (a1 по умолчанию). ref-зеркало для
// переключателя — рендер не ждёт записи в прогресс. Прогресс читается
// асинхронно (ensureLoaded в onMounted): до загрузки зеркало держит
// дефолт; когда данные пришли и пользователь ещё не трогал
// переключатель — зеркало следует за настройками (иначе пользователь
// a2 после перезагрузки видит нажатой A1)
const shownLevel = ref<LevelId>(progress.value.settings.level ?? 'a1')
let levelTouched = false
watch(() => progress.value.settings.level, (lvl) => {
  if (!levelTouched && progressReady.value && lvl) shownLevel.value = lvl
})

function onLevel(e: Event) {
  const value = (e.target as HTMLInputElement).value as LevelId
  levelTouched = true
  shownLevel.value = value
  setProgressSetting('level', value)
}

function hasLessonsOf(lvl: LevelId): boolean {
  return hasLessons(lvl)
}

// Подзаголовок уровня: ключи i18n lessons.subtitle (a1) / subtitleA2 /
// subtitleB1 / subtitleB2
const subtitleKey = computed(() => {
  if (shownLevel.value === 'a1') return 'lessons.subtitle'
  if (shownLevel.value === 'a2') return 'lessons.subtitleA2'
  return `lessons.subtitle${shownLevel.value.toUpperCase()}`
})

const lessons = computed(() => progressByLessons(progress.value, shownLevel.value))
const lessonsMeta = computed(() => lessonsOfLevel(shownLevel.value))
const totalKnown = computed(() => lessons.value.reduce((acc, l) => acc + l.known, 0))
</script>

<template lang="pug">
.flex.items-center.justify-between.gap-2.flex-wrap
  h1.text-2xl.font-bold.text-primary {{ t('lessons.title') }}
  //- Переключатель уровня: цикл по LEVELS (A1…B2); уровни без уроков
  //- неактивны — волна контента ещё не добавлена (скелетон —
  //- до загрузки прогресса выбранный уровень неизвестен)
  .join.join-sm.border.border-base-300.rounded-lg.overflow-hidden(role="group" :aria-label="t('lessons.level')" v-if="progressReady")
    button.join-item.btn.btn-sm(
      v-for="lvl in LEVELS" :key="lvl"
      :class="shownLevel === lvl ? 'btn-primary' : 'btn-ghost'"
      :disabled="!hasLessonsOf(lvl)"
      :value="lvl"
      @click="onLevel"
    ) {{ lvl.toUpperCase() }}
  .skeleton.h-9.w-24.rounded-lg(v-else='')

p(class="text-base-content/60 mb-2") {{ t(subtitleKey) }}

//- Колонки: телефон 2, планшет 3, десктоп 5–6 — на 1024px пять
//- колонок дают 3 ряда вместо 4, и вся сетка уроков A1 влезает
//- в один экран; на широких мониторах (1440) — шесть
//- Сетка уроков: карточки с прогрессом — только после чтения прогресса,
//- иначе SSR рисует нулевые проценты, а после загрузки они «прыгают»
.grid.grid-cols-2(v-if="progressReady" class="md:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-2 lg:gap-3")
  LessonCard.anim-rise(
    v-for="(lesson, i) in lessonsMeta"
    :key="lesson.number"
    :style="{ '--anim-i': Math.min(i, 8) }"
    :number="lesson.number"      :title="lesson.titleEs"      :hint="lesson.hintEs"
    :known="lessons.find((l) => l.number === lesson.number)?.known ?? 0"
    :total="lessons.find((l) => l.number === lesson.number)?.total ?? 0"
  )

//- Скелетон сетки уроков — той же раскладки
.grid.grid-cols-2(v-else='' aria-busy="true" class="md:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-2 lg:gap-3")
  .card.bg-base-100.shadow-sm.border.border-base-300.h-full(v-for="i in 15" :key="i")
    .card-body.p-3(class="gap-1.5")
      .flex.items-center.justify-between
        .skeleton.h-6.w-14
        .skeleton.rounded-full.size-10
      .skeleton.h-5(class="w-3/4")
      .skeleton.h-3.w-full
      .skeleton.h-1.w-full
      .skeleton.h-3(class="w-1/2")

p(class="text-sm text-base-content/50 mt-3" v-if="progressReady") {{ t('dash.stats.words', { n: totalKnown }) }}
.skeleton.h-4.w-44.mt-3(v-else='')
</template>
