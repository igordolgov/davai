<script setup lang="ts">
// ============================================================
// TimeLine.vue — цветовая линия времени (зеркало vamos; запрос
// пользователя «зеркало оставшихся новинок vamos (TimeLine-цвета
// и др.)»): прошедшие, настоящее и будущее — ОДНА шкала, у каждого
// времени постоянный цвет. Русская шкала — видовые пары вокруг
// настоящего: НСВ «делал» → СВ «сделал» → «делаю» → СВ «сделаю» →
// НСВ «буду делать». Ориентир «где я во времени»: в темах Справочника
// про вид подсвечиваются нужные точки шкалы.
//
// Подписи точек — слова целевого языка (русские), над точками —
// перевод (es-419, i18n), маркер «ahora» — над настоящим.
//
// Мобильный: горизонтальный скролл (viewBox 500×140, min-width 500px
// — 1:1 с viewBox, текст рендерится без масштабирования и читается).
//
// Шаг точек: 100px. Первая точка x=55 → левый край подписи «делал» =
// 15px от края SVG. Последняя x=455, стрелка на 485, правый край 500
// → зазор 15px. Симметрично.
//
// Цвета (зеркало vamos aa9be3c): light — -600/-700 (WCAG 3:1 для
// заливки точек 1.4.11, 4.5:1 для текста AA); dark — -300/-400
// (контраст 7–13:1 на тёмном фоне). dark:-варианты работают через
// @custom-variant в main.css (привязка к data-theme="davai-dark",
// не к prefers-color-scheme ОС).
// ============================================================
import { computed } from 'vue'
import { useT } from '~/composables/useI18n'
import { TENSE_ORDER, type TenseId } from '#shared/phrases/schema'

const props = withDefaults(defineProps<{ highlight?: TenseId[] }>(), {})

const t = useT()

/** Позиции на шкале 500×140 — шаг 100px. Крайние точки 55 и 455. */
const POS: Record<TenseId, number> = {
  'past-imp': 55,
  'past-perf': 155,
  present: 255,
  'fut-perf': 355,
  'fut-imp': 455,
}

/** Слова целевого языка под точками (русские формы видовых пар) */
const RU_LABEL: Record<TenseId, string> = {
  'past-imp': 'делал',
  'past-perf': 'сделал',
  present: 'делаю',
  'fut-perf': 'сделаю',
  'fut-imp': 'буду делать',
}

/** Точки (заливка r=10). Light: 600–700 (WCAG 3:1 non-text — 1.4.11).
 *  Dark: 400 (контраст 7–9:1 на тёмном фоне). `dark:` срабатывает
 *  только при data-theme="davai-dark" — см. @custom-variant в main.css. */
const DOT_CLS: Record<TenseId, string> = {
  'past-imp': 'text-sky-600 dark:text-sky-400',
  'past-perf': 'text-violet-600 dark:text-violet-400',
  present: 'text-emerald-600 dark:text-emerald-400',
  'fut-perf': 'text-green-700 dark:text-green-400',
  'fut-imp': 'text-orange-600 dark:text-orange-400',
}

/** Текст (12–15px). Light: 700 (AA 4.5:1). Dark: 300 (контраст 13:1). */
const TEXT_CLS: Record<TenseId, string> = {
  'past-imp': 'text-sky-700 dark:text-sky-300',
  'past-perf': 'text-violet-700 dark:text-violet-300',
  present: 'text-emerald-700 dark:text-emerald-300',
  'fut-perf': 'text-green-700 dark:text-green-300',
  'fut-imp': 'text-orange-700 dark:text-orange-300',
}

const isLit = (id: TenseId) => !props.highlight?.length || props.highlight.includes(id)
const label = (id: TenseId) => t(`timeline.t.${id}`)

const lineCls = computed(() =>
  props.highlight?.length ? 'text-base-content/30' : 'text-base-content/40',
)
</script>

<template lang="pug">
.rounded-xl.text-left(class="bg-base-200/60 p-2 border border-primary/30")
  p.text-xs.font-semibold.text-primary.mb-1
    AppIcon(name="clock" class="mr-1.5 inline-block align-[-0.15em]")
    | {{ t('timeline.title') }}

  //- Горизонтальный скролл: SVG шире экрана (min-width 500px = 1:1
  //- с viewBox), нативный momentum-scroll; overscroll-x-contain — не
  //- «залипает» при прокрутке соседних секций.
  .overflow-x-auto(class="-mx-2 px-2")

    svg(
      viewBox="0 0 500 140"
      class="w-full block"
      style="min-width: 500px"
      fill="none"
      role="img"
      :aria-label="t('timeline.title')"
    )
      //- ── ось времени ──
      line(
        x1="45"
        y1="70"
        x2="485"
        y2="70"
        :class="lineCls"
        stroke="currentColor"
        stroke-width="2"
      )
      path(d="M485 70l-12-6v12Z" class="text-base-content/40" fill="currentColor")

      //- ── «ahora»: пунктир + подпись НАД ним ──
      //- Три уровня по вертикали: значение (y=20), «ahora» (y=34),
      //- пунктир (46→88), основная линия (70), название (105) — без наложений.
      line(
        x1="255"
        y1="46"
        x2="255"
        y2="88"
        class="text-base-content/40"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-dasharray="4 4"
      )
      text(
        x="255"
        y="34"
        text-anchor="middle"
        class="text-base-content/70"
        font-size="12"
        font-weight="600"
        fill="currentColor"
      ) {{ t('timeline.now') }}

      //- ── точки времён ──
      template(v-for="id in TENSE_ORDER" :key="id")
        circle(
          :cx="POS[id]"
          :cy="70"
          :r="isLit(id) ? 10 : 5"
          :class="isLit(id) ? DOT_CLS[id] : 'text-base-content/30'"
          fill="currentColor"
          :fill-opacity="isLit(id) ? 1 : 0.6"
        )
        //- Название времени под точкой (русское слово) — 15px bold
        text(
          :x="POS[id]"
          :y="105"
          text-anchor="middle"
          :class="isLit(id) ? TEXT_CLS[id] : 'text-base-content/50'"
          :font-size="isLit(id) ? 15 : 12"
          :font-weight="isLit(id) ? 700 : 500"
          fill="currentColor"
        ) {{ RU_LABEL[id] }}
        //- Значение (перевод es) над точкой — 12px.
        //- «буду делать» (правый край) → text-anchor="end", x=490,
        //- чтобы подпись не обрезалась правым краем SVG.
        text(
          v-if="isLit(id)"
          :x="id === 'fut-imp' ? 490 : POS[id]"
          y="20"
          :text-anchor="id === 'fut-imp' ? 'end' : 'middle'"
          :class="TEXT_CLS[id]"
          font-size="12"
          fill="currentColor"
          fill-opacity="0.9"
        ) {{ label(id) }}

  p.text-xs.mt-2(class="leading-snug text-base-content/70") {{ t('timeline.note') }}
</template>
