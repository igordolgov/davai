<script setup lang="ts">
// ============================================================
// pages/listen.vue — «Escuchar al volante» (зеркало vamos «Слушать
// за рулём», инверсия языков): пассивное прослушивание выученных
// РУССКИХ фраз. Сигнал → русский → пауза на «подумай» → испанский
// перевод → пауза → следующая. Только Play/Pause и Prev/Next —
// минимум для вождения. Никаких настроек и списков на главном
// экране; текст фраз — по переключателю в окне плеера
// (listenShowText, зеркало правки vamos, по умолчанию виден; за
// рулём можно убрать — остаётся чистый звук).
//
// Страница влезает в ВИДИМЫЙ экран телефона (зеркало правки
// vamos): она живёт внутри layout (шапка + pb-24 под мобильную
// навигацию, на lg ещё футер), поэтому высота = dvh минус этот
// «хром». Раньше стоял min-h-dvh — страница была выше видимой
// области, и низ (Skip и текст фраз) оказывался за нижним краем
// экрана.
//
// Источник — buildListenQueue (useListen.ts): due-фразы SM-2 +
// слабые фразы, интерливинг по шаблону. Новичку — EmptyState с
// призывом потренироваться. Интерфейс — испанский (единственная
// локаль davai), надписи в i18n listen.*
// ============================================================
import { onMounted, onBeforeUnmount, ref, computed } from 'vue'
import { useProgress, setProgressSetting } from '~/composables/useProgress'
import { useT } from '~/composables/useI18n'
import { buildListenQueue, useListen } from '~/composables/useListen'

const t = useT()
const { progress, ensureLoaded } = useProgress()
const {
  queue, index, phase, playing, pattern,
  start, pause, resume, skip, stop,
} = useListen()

const loading = ref(true)
const empty = ref(false)

onMounted(async () => {
  await ensureLoaded()
  const items = buildListenQueue(progress.value)
  loading.value = false
  if (items.length === 0) { empty.value = true; return }
  start(items)
})
onBeforeUnmount(stop)

const currentItem = computed(() => queue.value[index.value] ?? null)
const progressPct = computed(() =>
  queue.value.length ? Math.round(((index.value + 1) / queue.value.length) * 100) : 0,
)
// Что сейчас звучит (RU или ES) — маленькая подпись над фразой.
// ru-only: испанской фазы нет — в паузах остаётся русский (перевод
// не звучит, значит и не должен всплывать на экране)
const sideLabel = computed(() => {
  if (pattern.value === 'ru-only') return 'RU'
  return phase.value === 'target' || phase.value === 'chime' ? 'RU' : 'ES'
})
const currentText = computed(() => {
  const it = currentItem.value
  if (!it) return ''
  return sideLabel.value === 'RU' ? it.ru : it.es
})

// Показ текста фраз — по переключателю в окне плеера (зеркало
// правки vamos). По умолчанию показывается. Настройка чисто
// экранная: очередь и фазы плеера от неё не зависят
const showText = computed(() => progress.value.settings.listenShowText ?? true)
function onShowText(e: Event): void {
  setProgressSetting('listenShowText', (e.target as HTMLInputElement).checked)
}
</script>

<template lang="pug">
//- Влезает в ВИДИМЫЙ экран (см. шапку файла): dvh минус шапка
//- (44px, sm+ 48-56px, xl 68px) и pb-24 под мобильную навигацию;
//- на lg+ ещё футер 25px и pb-3 (замерено в vamos: lg 93px, xl 105px —
//- шапка и футер зеркальны). env(safe-area-inset-top) — «чёлка»
//- iPhone: шапка добирает её через pt-safe, вычитаем вместе с ней.
//- Запас в пару px не страшен: flex-1 центр его гасит, фон страницы
//- и layout совпадают
.flex.flex-col(
  class="bg-base-200 min-h-[calc(100dvh-144px-env(safe-area-inset-top,0px))] lg:min-h-[calc(100dvh-96px)] xl:min-h-[calc(100dvh-108px)]"
)
  // ── Верх: счётчик и полоса прогресса ──
  .pt-6.px-4(v-if="!loading && !empty")
    .flex.justify-center.items-center.gap-2
      span.text-sm(class="text-base-content/60") {{ index + 1 }}
      span.text-sm(class="text-base-content/40") /
      span.text-sm(class="text-base-content/60") {{ queue.length }}
    .h-1.rounded-full.mt-3.mx-auto(class="bg-base-300 max-w-md overflow-hidden")
      .h-full.rounded-full.transition-all(
        class="bg-primary duration-500"
        :style="{ width: progressPct + '%' }"
      )

  // ── Загрузка ──
  .flex-1.flex.items-center.justify-center(v-if="loading")
    span.loading.loading-spinner.loading-lg

  // ── Пустое состояние ──
  .flex-1.flex.flex-col.items-center.justify-center.px-6(v-else-if="empty")
    p.text-center.mb-4.text-lg(class="text-base-content/70") {{ t('listen.empty') }}
    .flex.gap-2
      NuxtLink.btn.btn-primary(to="/practice") {{ t('listen.toPractice') }}
      NuxtLink.btn.btn-ghost(to="/phrases") {{ t('listen.toConstructor') }}

  // ── Плеер ──
  template(v-else)
    // Центр: большая кнопка Play/Pause (96×96)
    .flex-1.flex.items-center.justify-center
      button.btn.btn-circle.btn-primary(
        style="width: 96px; height: 96px"
        :aria-label="playing ? t('listen.pause') : t('listen.play')"
        @click="playing ? pause() : resume()"
      )
        AppIcon(:name="playing ? 'pause' : 'play'" class="w-12 h-12")

    // Низ: Prev/Skip + текущая фраза КРУПНО (text-xl, зеркало правки
    // vamos «можно сделать текст крупнее») + переключатель показа
    // текста. Всё влезает в видимый экран без прокрутки
    .pb-8.flex.flex-col.items-center.gap-4
      .flex.gap-8
        button.btn.btn-circle.btn-ghost(
          style="width: 60px; height: 60px"
          :disabled="index <= 0"
          :aria-label="t('listen.prev')"
          @click="skip(-1)"
        )
          AppIcon(name="skip-back" class="w-7 h-7")
        button.btn.btn-circle.btn-ghost(
          style="width: 60px; height: 60px"
          :disabled="index >= queue.length - 1"
          :aria-label="t('listen.next')"
          @click="skip(1)"
        )
          AppIcon(name="skip-forward" class="w-7 h-7")

      // Текущая фраза — для контроля (не для чтения на ходу).
      // Контейнер НЕ выгружается из DOM (v-if только по currentItem):
      // выключение текста — это класс invisible (visibility:hidden),
      // место резервируется — кнопки Skip и Play не уезжают при
      // переключении (запрос пользователя). min-h-20 — резерв двух
      // строк на случай длинных ES/RU фраз
      .text-center.px-6(
        v-if="currentItem"
        style="max-width: 500px"
        class="min-h-20"
        :class="{ invisible: !showText }"
      )
        p.text-xs.font-semibold.uppercase.tracking-wider(
          class="text-base-content/40"
        ) {{ sideLabel }}
        p.text-xl.font-semibold.leading-snug(class="mt-1 text-base-content/80") {{ currentText }}

      //- Переключатель показа текста — в окне плеера (не в Настройках:
      //- решение принимается на месте, в один тап). min-h-11 —
      //- тап-таргет под палец. По умолчанию включён (текст виден)
      label.flex.items-center.gap-2.cursor-pointer.select-none.min-h-11
        input.toggle.toggle-sm.toggle-primary(
          type="checkbox"
          :checked="showText"
          :aria-label="t('listen.showText')"
          @change="onShowText"
        )
        span.text-sm(class="text-base-content/60") {{ t('listen.showText') }}
</template>
