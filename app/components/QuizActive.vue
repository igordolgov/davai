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
// import { useKbReveal } from '~/composables/useKbReveal'
import { useLeadMemory } from '~/composables/useLeadMemory'
import { normalizeTyped } from '#shared/progress-core'
import { classifyTypedDiff, pickWrongLead, hintMask, type Scaffold } from '#shared/feedback'
import RuTranscription from './RuTranscription.vue'
import AppIcon from './AppIcon.vue'

const props = defineProps<{
  /** Испанский глосс («el libro») — вопрос */
  questionEs: string
  /** Каноничный ответ для ввода по-русски (нижний регистр) */
  typeAnswer: string
  /** Допустимые альтернативы написания (без «ё») */
  altTypeAnswers?: string[]
  /** Краткое пояснение (после ответа) */
  explanation?: string
  /** Лестница опор (ZPD, Волна 2): уровень подсказок перед ответом —
   *  по серии верных подряд в сессии (practice.vue → scaffoldLevel):
   *  full — обе ступени, light — только лёгкая, none — без кнопки */
  scaffold?: Scaffold
  /** Строгий режим (экзамен): обратная связь нейтральная — без
   *  вероятностных подводок и подсказок-«почти»: экзамен —
   *  измерение, а не учёба (общий баннер «pistas desactivadas») */
  strict?: boolean
}>()

const emit = defineEmits<{ answered: [correct: boolean]; next: []; guessed: [] }>()

const t = useT()
const fb = useLeadMemory()
const input = ref('')
const revealed = ref(false)
const field = ref<HTMLInputElement | null>(null)
/** Кнопка «Проверить/Дальше» — useKbReveal подводит её над клавиатуру */
// const btn = ref<HTMLButtonElement | null>(null)
// // Пока поле в фокусе, клавиатура сжимает визуальный вьюпорт: запас
// // прокрутки (--kb-inset) + scrollIntoView — кнопка не остаётся за
// // клавиатурой (запрос пользователя, resizes-visual не перестраивает
// // страницу)
// useKbReveal(btn, field)
/** Подводка к верному ответу при промахе (вероятностная обратная
 *  связь, shared/feedback.ts): направляющая «casi — revisa la
 *  terminación» / мягкая «aún no se fijó» / обычная метка */
const leadKey = ref('practice.answerWas')

// ============================================================
// ЛЕСТНИЦА ОПОР (ZPD, Волна 2, зеркало vamos): подсказка ПЕРЕД
// ответом — ступень 1 «N букв, на -X» (направляющая: длина и
// последняя буква, ответ не раскрывает), ступень 2 — маска «L ••••».
// Доступность ступеней — из практики (scaffold — по серии верных
// подряд; снятая опора возвращается после промаха). Строка живёт
// внутри зарезервированной зоны ввода — «Comprobar» не сдвигается
// ============================================================
const scaffoldLv = computed(() => props.scaffold ?? 'full')
const canHint = computed(() => scaffoldLv.value !== 'none')
const hintMax = computed(() => (scaffoldLv.value === 'full' ? 2 : 1))
const hintLevel = ref(0)
const hintText = computed(() => {
  if (hintLevel.value <= 0) return ''
  if (hintLevel.value === 1) {
    // Только буквы: у ответов-фраз («Oye, ¿qué pasa?») пунктуация
    // считалась буквами, и знак вопроса становился «последней
    // буквой» подсказки (жалоба) — «10 букв, на -a» вместо «13
    // букв, на -?»
    const a = props.typeAnswer.replace(/\P{L}/gu, '')
    return t('practice.hintLen', { n: a.length, ch: a.slice(-1) })
  }
  return hintMask(props.typeAnswer)
})
const hintMore = computed(() => hintLevel.value < hintMax.value)
function showHint() {
  if (hintLevel.value < hintMax.value) hintLevel.value++
}

// ============================================================
// SRL-мониторинг (Волна 3): честная метка после ВЕРНОГО ответа —
// «Знал» или «Догадался». «Догадался» emit('guessed') → практика
// добавит упражнение в очередь повторения сессии: верный ответ с
// низкой уверенностью — не закрепление. Ряд НИЖЕ кнопки — карточка
// дорастает вниз, «Siguiente» не сдвигается. В экзамене (strict) метки
// нет — измерение, а не учёба
// ============================================================
const tagged = ref(false)
function tag(knew: boolean) {
  tagged.value = true
  if (!knew) emit('guessed')
}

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
  // (shared/feedback.ts); в экзамене — нейтральная метка без подсказок
  if (!ok && !props.strict) {
    leadKey.value = pickWrongLead(
      classifyTypedDiff(input.value, [props.typeAnswer, ...(props.altTypeAnswers ?? [])]),
      Math.random,
      fb.recentLeads(),
    )
    fb.rememberLead(leadKey.value)
  }
  revealed.value = true
  emit('answered', ok)
}

function onNext() {
  emit('next')
}

// ============================================================
// «Время вышло» (экзамен, зеркало vamos): ввод не проверялся —
// раскрываем ответ как неверный (набранное остаётся как есть:
// пусто или черновик). Подводка остаётся нейтральной
// «Respuesta correcta», как в strict. Экзамен-страница после
// этого сама переходит к следующему вопросу
// ============================================================
function revealTimeout() {
  if (revealed.value) return
  revealed.value = true
  emit('answered', false)
}

defineExpose({ revealTimeout })

onMounted(() => {
  // Автофокус: режим ввода — клавиатура нужна сразу
  void nextTick(() => field.value?.focus())
})
</script>

<template lang="pug">
.card.bg-base-100.shadow-lg.border.border-base-300.w-full
  .card-body(class="gap-2 sm:gap-3 p-3 sm:p-4")
    //- Задание: вспомни и введи слово
    .text-center
      p(class="text-sm text-base-content/60") {{ t('practice.questionRuEs') }}
      h2.text-xl.font-bold.text-base-content(class="sm:text-2xl")
        span(
          v-for="(p, i) in promptParts"
          :key="i"
          :class="p.hint ? 'font-normal text-base-content/50' : ''"
        ) {{ p.text }}

    //- Поле ввода: до проверки — ввод, после — результат. Обе ветки
    //- одной фиксированной высоты h-12, а полоса ответа зарезервирована
    //- (min-h-14, существует и пустой до проверки) — «Comprobar» стоит
    //- на одном месте и до, и после проверки (как «Проверить» на vamos)
    div
      template(v-if="!revealed")
        input.input.input-lg.w-full.text-center.text-xl(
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
        //- Лестница опор: кнопка/подсказка в зарезервированной строке —
        //- карточка не прыгает при показе ступеней. Пока подсказка не
        //- открыта, строку занимает ПЛАН (SRL, Волна 3): планирование
        //- перед ответом. План — не опора: ответ не раскрывает и живёт
        //- на всех уровнях лестницы; в экзамене строки нет
        .flex.items-center.justify-center.gap-2.min-h-7.mt-1(v-if="!strict")
          p.text-sm.font-medium(class="text-primary/80" v-if="hintText") {{ hintText }}
          p.text-xs(v-else class="text-base-content/40") {{ t('srl.planActive') }}
          button.btn.btn-ghost.btn-xs(v-if="canHint && hintMore" @click="showHint()")
            AppIcon(name="lightbulb" class="text-sm")
            | {{ hintLevel === 0 ? t('practice.hint') : t('practice.hintMore') }}
      .h-12.flex.items-center.justify-center(v-else)
        p.text-2xl.font-bold(class="animate-feedback" :class="isCorrect ? 'text-success' : 'text-error'")
          | {{ isCorrect ? '✓' : '✗' }} {{ input.trim() }}
      //- Полоса ответа: верный ответ + транскрипция со значком озвучки
      //- (при ошибке — ещё подпись «Верный ответ:»). До проверки держит
      //- пустое место той же высоты — без сдвига кнопки
      .min-h-14.flex.flex-col.items-center.justify-center(class="gap-0.5")
        p.text-sm(class="text-base-content/60" v-if="revealed && !isCorrect") {{ t(leadKey) }}
        .flex.items-center.justify-center.gap-2(v-if="revealed")
          span.text-xl.font-bold.text-primary {{ typeAnswer }}
          //- Транскрипция верного ответа со значком озвучки — как звучит
          RuTranscription(:text="typeAnswer")

    //- Кнопка: «Проверить» → «Дальше» на том же месте
    button.btn.text-lg(
      ref="btn"
      :class="revealed ? 'btn-primary' : 'bg-green-800 text-white'"
      :disabled="!revealed && !input.trim()"
      @click="revealed ? onNext() : check()"
    ) {{ revealed ? t('practice.next') : t('practice.check') }}

    //- SRL-мониторинг: честная метка после верного ответа — ниже
    //- кнопки («Дальше» не сдвигается), в экзамене нет
    .flex.items-center.justify-center.gap-2(v-if="revealed && isCorrect && !strict && !tagged")
      p.text-xs(class="text-base-content/50") {{ t('srl.tagTitle') }}
      button.btn.btn-ghost.btn-xs(@click="tag(true)") {{ t('srl.knew') }}
      button.btn.btn-ghost.btn-xs(@click="tag(false)") {{ t('srl.guessed') }}
</template>
