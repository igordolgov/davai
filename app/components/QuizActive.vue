<script setup lang="ts">
// ============================================================
// QuizActive.vue — «Traducción activa» (ES → RU): вспомнить
// русское слово по испанскому глоссу и ВВЕСТИ его кириллицей.
// Не выбор из вариантов — активное воспроизведение: именно оно
// переводит слово в активный словарь.
//
// Проверка — без придирок: регистр и «ё» не важны («ел» = «ёл»).
// Правильный ответ показывается в фидбеке с транскрипцией и
// значком озвучки (встроен в RuTranscription).
// ============================================================
import { computed, nextTick, onMounted, ref } from 'vue'
import { useT } from '~/composables/useI18n'
import { normalizeTyped } from '#shared/progress-core'
import { classifyTypedDiff, pickWrongLead } from '#shared/feedback'
import RuTranscription from './RuTranscription.vue'

const props = defineProps<{
  /** Испанский глосс («el libro») — вопрос */
  questionEs: string
  /** Каноничный ответ для ввода по-русски (нижний регистр) */
  typeAnswer: string
  /** Допустимые альтернативы написания (без «ё») */
  altTypeAnswers?: string[]
  /** Краткое пояснение (после ответа) */
  explanation?: string
}>()

const emit = defineEmits<{ answered: [correct: boolean]; next: [] }>()

const t = useT()
const input = ref('')
const revealed = ref(false)
const field = ref<HTMLInputElement | null>(null)
/** Подводка к верному ответу при промахе (вероятностная обратная
 *  связь, shared/feedback.ts): направляющая «casi — revisa la
 *  terminación» / мягкая «aún no se fijó» / обычная метка */
const leadKey = ref('practice.answerWas')

/** Русский вопрос — показываем как есть */
const promptParts = computed(() => [{ text: props.questionEs ?? '', hint: false }])

/** Верным считается совпадение с каноничным ответом или esAlt
 *  после нормализации (регистр/ударения/пунктуация не важны) */
const isCorrect = computed(() => {
  const typed = normalizeTyped(input.value)
  if (!typed) return false
  const variants = [props.typeAnswer, ...(props.altTypeAnswers ?? [])]
  return variants.some((v) => normalizeTyped(v) === typed)
})

function check() {
  if (revealed.value || !input.value.trim()) return
  const ok = isCorrect.value
  // Вероятностная подводка: чем набранное отличается от эталона
  // (shared/feedback.ts)
  if (!ok) {
    leadKey.value = pickWrongLead(
      classifyTypedDiff(input.value, [props.typeAnswer, ...(props.altTypeAnswers ?? [])]),
    )
  }
  revealed.value = true
  emit('answered', ok)
}

function onNext() {
  emit('next')
}

onMounted(() => {
  // Автофокус: режим ввода — клавиатура нужна сразу
  void nextTick(() => field.value?.focus())
})
</script>

<template lang="pug">
.card.bg-base-100.shadow-lg.border.border-base-300.w-full
  .card-body(class="gap-2 sm:gap-3 p-3 sm:p-4")
    // Задание: вспомни и введи слово
    .text-center
      p(class="text-sm text-base-content/60") {{ t('practice.questionRuEs') }}
      h2.text-xl.font-bold.text-base-content(class="sm:text-2xl")
        span(
          v-for="(p, i) in promptParts"
          :key="i"
          :class="p.hint ? 'font-normal text-base-content/50' : ''"
        ) {{ p.text }}

    // Поле ввода: до проверки — ввод, после — результат. Обе ветки
    // одной фиксированной высоты h-12, а полоса ответа зарезервирована
    // (min-h-14, существует и пустой до проверки) — «Comprobar» стоит
    // на одном месте и до, и после проверки (как «Проверить» на vamos)
    div
      input.input.input-lg.w-full.text-center.text-xl(
        v-if="!revealed"
        ref="field"
        v-model="input"
        type="text"
        class="h-12"
        :placeholder="t('practice.typeHere')"
        autocomplete="off"
        autocapitalize="none"
        spellcheck="false"
        @keyup.enter="check()"
      )
      .h-12.flex.items-center.justify-center(v-else)
        p.text-2xl.font-bold(class="animate-feedback" :class="isCorrect ? 'text-success' : 'text-error'")
          | {{ isCorrect ? '✓' : '✗' }} {{ input.trim() }}
      // Полоса ответа: верный ответ + транскрипция со значком озвучки
      // (при ошибке — ещё подпись «Верный ответ:»). До проверки держит
      // пустое место той же высоты — без сдвига кнопки
      .min-h-14.flex.flex-col.items-center.justify-center(class="gap-0.5")
        p.text-sm(class="text-base-content/60" v-if="revealed && !isCorrect") {{ t(leadKey) }}
        .flex.items-center.justify-center.gap-2(v-if="revealed")
          span.text-xl.font-bold.text-primary {{ typeAnswer }}
          // Транскрипция верного ответа со значком озвучки — как звучит
          RuTranscription(:text="typeAnswer")

    // Кнопка: «Проверить» → «Дальше» на том же месте
    button.btn.text-lg(
      :class="revealed ? 'btn-primary' : 'bg-green-800 text-white'"
      :disabled="!revealed && !input.trim()"
      @click="revealed ? onNext() : check()"
    ) {{ revealed ? t('practice.next') : t('practice.check') }}
</template>
