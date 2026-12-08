<script setup lang="ts">
// ============================================================
// AppToasts.vue — всплывающие уведомления:
//   1) достижения — забираются из useProgress.consumeToasts();
//   2) системные — через window.__davaiToast(text, icon)
//      (например, предупреждение об отсутствии испанского голоса).
// ============================================================
import { ref, onMounted, onUnmounted } from 'vue'
import { consumeToasts } from '~/composables/useProgress'
import { isAppIcon } from '~/utils/appIcons'

export interface Toast {
  id: number
  text: string
  icon?: string
  at: number
}

const toasts = ref<Toast[]>([])
let nextId = 1
let timer: ReturnType<typeof setInterval> | null = null

/** Добавить уведомление (глобально: window.__davaiToast).
 *  icon — имя SVG-иконки из appIcons (или пусто — без иконки) */
function pushToast(text: string, icon = 'medal'): void {
  toasts.value = [...toasts.value, { id: nextId++, text, icon, at: Date.now() }]
}

/** Глобальный доступ: window.__davaiToast */
function hookWindow(): void {
  ;(window as unknown as { __davaiToast?: typeof pushToast }).__davaiToast = pushToast
}

const clearIntervalFn = () => {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
}

onMounted(() => {
  // Регистрируем глобальный тостер (раньше был вызов без скобок —
  // window.__davaiToast не назначался и тосты не показывались)
  hookWindow()
  // Раз в секунду: чистим просроченные (живут 4 с) и забираем
  // уведомления о новых достижениях
  timer = setInterval(() => {
    const now = Date.now()
    toasts.value = toasts.value.filter((t) => now - t.at < 4000)
    for (const a of consumeToasts()) {
      pushToast(a.titleEs, a.icon)
    }
  }, 1000)
})

onUnmounted(clearIntervalFn)
</script>

<template lang="pug">
.toast.toast-top.toast-center.z-50(class="[&>div]:mb-1")
  .alert.bg-primary.text-primary-content.shadow-lg.toast-life(
    v-for="toast in toasts"
    :key="toast.id"
  )
    AppIcon(v-if="toast.icon && isAppIcon(toast.icon)" :name="toast.icon" class="text-lg mr-1")
    span.text-lg.mr-1(v-else-if="toast.icon") {{ toast.icon }}
    span {{ toast.text }}
</template>
