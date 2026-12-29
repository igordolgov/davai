<script setup lang="ts">
// ============================================================
// QuizConj.vue — «Conjugaciones»: угадай форму русского глагола
// (зеркало vamos-QuizConj, по мотивам Conjugato).
//
// Промпт: инфинитив с ударением (рабо́тать) + испанский глосс
// (trabajar) + местоимение-подлежащее с подсказкой («ты · tú»).
// Ось (Presente/Futuro · Pasado · Imperativo) подписана ЧИПОМ над
// упражнением, одна форма за раз, только встречавшийся глагол.
//
// Способ ответа — три режима (зеркало vamos, чипы над упражнением,
// хранится в settings.conjMode):
// — «Escribir» (type): набрать форму кириллицей;
// — «Decir» (say): произнести форму голосом (Web Speech API, ru-RU,
//   нечёткая сверка shared/speech.ts; шкала говорения общая с
//   «Di la frase»). Браузер без распознавания (Firefox) — запасной
//   путь «набрать кириллицей»;
// — «Elegir» (choice): 4 варианта — дистракторы ТОГО ЖЕ глагола
//   (другие лица той же оси и то же лицо других осей — узнаёшь
//   и лицо, и время; пояснение неверного варианта: «чита́йте —
//   es imperativo («вы»)»).
//
// Проверка ввода — двухступенчатая, в духе приложения («клавиатура
// без русской раскладки не превращается в ошибки»):
// — точное совпадение (регистр не важен) — верно;
// — совпадение после normalizeTyped (ё→е, ударения) — тоже верно:
//   ударение в русском форме-различителем времен не является
//   (в отличие от испанского hablo/habló), значит предупреждающей
//   пометки «проверь ударение» у дрилла нет.
//
// После ответа — каноничная форма с ударением (рабо́таю), транскрипция
// и озвучка (как в «Di la frase»): услышал, как звучит, и видишь,
// как это записано.
//
// Автоозвучка верного ответа (settings.conjAutoVoice, чип в сессии):
// при показе ответа форма произносится сама — не тянсь к значку
// озвучки у транскрипции (запрос пользователя).
// ============================================================
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useT } from '~/composables/useI18n'
// import { useKbReveal } from '~/composables/useKbReveal'
import { useLeadMemory } from '~/composables/useLeadMemory'
import { useProgress } from '~/composables/useProgress'
import { speakRu } from '~/composables/useSpeech'
import { useSpeechRecognition } from '~/composables/useSpeechRecognition'
import { normalizeTyped, randomPraise } from '#shared/progress-core'
import { classifyTypedDiff, pickWrongLead, hintSuffix, hintMask, type Scaffold } from '#shared/feedback'
import { spokenCompare, type SpokenCompareResult } from '#shared/speech'
import { stripAccent } from '#shared/phrases/ru-morph'
import { conjPronounOf, conjSpeechText } from '#shared/conj'
import { getRefTopic } from '#shared/data/reference'
import type { RefTopic } from '#shared/data/reference'
import type { ConjAxis, ConjPerson } from '#shared/practice'
import RuTranscription from './RuTranscription.vue'
import RefTopicBody from './RefTopicBody.vue'
import AppIcon from './AppIcon.vue'

const props = defineProps<{
  /** Инфинитив русский с ударением (рабо́тать) */
  questionRu: string
  /** Испанский глосс инфинитива (trabajar) */
  questionEs: string
  /** Ось (форма глагола: presente/pasado/imperativos) */
  conjAxis: ConjAxis
  /** Лицо/род (для императивных осей не приходит — форма одна) */
  conjPerson?: ConjPerson
  /** У совершенных видов «настоящее» — будущее (скажу/скажешь) */
  conjFuture?: boolean
  /** Способ ответа: набрать / сказать / выбрать (conjMode упражнения) */
  mode?: 'type' | 'say' | 'choice'
  /** Варианты для режима «выбрать» */
  options?: string[]
  /** Индекс верного варианта */
  answerIndex?: number
  /** Пояснения дистракторов: вариант → «es imperativo («вы»)» */
  optionNotes?: Record<string, string>
  /** Каноничная форма для ввода (нижний регистр, без ударений) */
  typeAnswer: string
  /** Каноничная форма как показывать (с ударением) */
  answerRu: string
  /** Испанский перевод формы с подлежащим: «tú trabajas» (императивы —
   *  «lee», pasado — без глосса) */
  explanation?: string
  /** Лестница опор (ZPD, Волна 2): уровень подсказок перед ответом —
   *  по серии верных подряд в сессии (practice.vue → scaffoldLevel):
   *  full — обе ступени, light — только лёгкая, none — без кнопки */
  scaffold?: Scaffold
}>()

const emit = defineEmits<{ spoken: []; answered: [correct: boolean]; next: []; guessed: [] }>()

const t = useT()
const input = ref('')
const revealed = ref(false)
/** Итог попытки (say/choice): показывается после revealed */
const result = ref<'correct' | 'wrong'>('correct')
/** Подводка к верному ответу при промахе (вероятностная обратная
 *  связь, shared/feedback.ts): направляющая «casi — revisa la
 *  terminación» / мягкая «aún no se fijó» / обычная метка.
 *  В «Elegir» промах уже разобран pickedNote — метка остаётся */
const leadKey = ref('practice.answerWas')
const field = ref<HTMLInputElement | null>(null)
/** Кнопка «Проверить/Дальше» — useKbReveal подводил её над клавиатуру
 *  (режим «написать»: клавиатура при resizes-visual не перестраивает
 *  страницу, кнопка под полем остаётся за ней — запрос пользователя).
 *  Механизм отключён зеркалом vamos (итерации «клавиатура не уезжает»):
 *  подводка scrollIntoView мешала клавиатуре уезжать */
const btn = ref<HTMLButtonElement | null>(null)
// useKbReveal(btn, field)

/** Подлежащее промпта: «ты» + подсказка «tú» (императивы — фиксированные) */
const pron = computed(() =>
  conjPronounOf(props.conjAxis, props.conjPerson),
)

/** Жирная строка ответа внизу: С ПОДЛЕЖАЩИМ «ты работаешь», не голая
 *  форма (зеркало vamos d927c68 — запрос пользователя: внизу читается
 *  «usted gana — Вы выигрываете», испанский перевод — explanation).
 *  Императивы — форма одна («читай», «читайте»): подлежащее с
 *  императивом не ставят, как и в озвучке (conjSpeechText) */
const answerDisplay = computed(() => {
  if (props.conjAxis === 'impT' || props.conjAxis === 'impVy') return props.answerRu
  const p = pron.value.ru
  return p ? `${p} ${props.answerRu}` : props.answerRu
})

/** Заголовок задания зависит от способа ответа */
const effMode = computed(() => props.mode ?? 'type')
const taskText = computed(() =>
  effMode.value === 'say'
    ? t('conj.questionSay')
    : effMode.value === 'choice'
      ? t('conj.questionChoice')
      : t('conj.question'),
)

/** Подпись оси в бейдже: у совершенных видов настоящее — будущее */
const axisLabel = computed(() =>
  props.conjAxis === 'present'
    ? t(props.conjFuture ? 'conj.axis.presentPerf' : 'conj.axis.presentImp')
    : t('conj.axis.' + props.conjAxis),
)

// ============================================================
// РЕЖИМ «СКАЗАТЬ»: микрофон (Web Speech API) + запасной ввод.
// Шкала говорения — общая с «Di la frase» (spoken: +3 сам,
// +1 за эталоном; typed: +1 / штраф) — но полоса в этой компактной
// карточке не дублируется, исход только записывается.
// ============================================================
const { progress, applySpeechOutcome } = useProgress()

/** Как отвечаем: голосом (mic) или набрать (typed) */
const inputMode = ref<'mic' | 'typed'>('mic')

const {
  supported: speechSupported,
  listening: speechListening,
  interim: speechInterim,
  failed: speechFailed,
  start: speechStart,
  stop: speechStop,
} = useSpeechRecognition({
  lang: 'ru-RU',
  onFinal: (text) => acceptSpoken(text),
})

// Без распознавания в браузере (Firefox) — сразу запасной путь
if (!speechSupported) inputMode.value = 'typed'

/** Эталон слушали перед речью — «повтор за диктором» (+1 вместо +3) */
const refListened = ref(false)
const heard = ref<string | null>(null)
const compare = ref<SpokenCompareResult | null>(null)
const spokenAttempts = ref(false)
let spokenWrong = 0

/** Каноничная форма без ударений — эталон для сверки речи и озвучки */
const canonicalPlain = computed(() => stripAccent(props.answerRu))

/** Кандидаты речи: форма и «местоимение + форма» («работаю», «я работаю»).
 *  Местоимение — без меток: сверка речи идёт по чистым словам
 *  (ударение в отображении не участвует) */
const sayCandidates = computed(() => {
  const list = [canonicalPlain.value]
  list.push(`${stripAccent(pron.value.ru)} ${canonicalPlain.value}`)
  return list
})

// ============================================================
// Автоозвучка верного ответа: при показе ответа форма произносится
// сама (тот же голос, что у значка озвучки транскрипции).
// Переключатель — чип в сессии «Conjugaciones» (practice.vue),
// настройка settings.conjAutoVoice синхронизируется; включена по
// умолчанию. Озвучка — ВМЕСТЕ с подлежащим: «ты работаешь», а не
// голая форма (зеркало vamos 542bf42 — запрос пользователя);
// императивы звучат без подлежащего (форма одна). Говорим БЕЗ меток
// ударения — синтез их не читает.
// ПОРЯДОК «ЗВУК — ПОТОМ ГОЛОС» (зеркало vamos — запрос пользователя):
// звук ответа играется мгновенно (practice.vue → playAnswer), озвучка
// — через короткую паузу: колокольчик успевает прозвучать. Таймер
// гасится при уходе с вопроса
// ============================================================
const autoVoice = computed(() => progress.value.settings.conjAutoVoice !== false)

const AUTO_VOICE_DELAY_MS = 700
let voiceTimer: ReturnType<typeof setTimeout> | null = null

watch(revealed, (v) => {
  if (!v || !autoVoice.value) return
  if (voiceTimer) clearTimeout(voiceTimer)
  voiceTimer = setTimeout(() => {
    voiceTimer = null
    void speakRu(conjSpeechText(pron.value.ru, props.conjAxis, canonicalPlain.value))
  }, AUTO_VOICE_DELAY_MS)
})

function toggleSpeech() {
  if (speechListening.value) {
    speechStop()
    return
  }
  heard.value = null
  compare.value = null
  speechStart()
}

function retrySpeech() {
  heard.value = null
  compare.value = null
  speechStart()
}

function acceptSpoken(text: string) {
  heard.value = text
  if (revealed.value) return
  compare.value = spokenCompare(text, sayCandidates.value, 'ru')
  if (!compare.value.matched) {
    // Промежуточная попытка: слова учтём, если пользователь сдастся;
    // шкалой промежуточные несовпадения не наказываем
    spokenAttempts.value = true
    spokenWrong = compare.value.words.filter((w) => !w.ok).length
    return
  }
  applySpeechOutcome({ kind: 'spoken', listened: refListened.value })
  emit('spoken')
  revealed.value = true
  result.value = 'correct'
  emit('answered', true)
}

/** «Засчитать верно»: произнёс, а движок ошибся (шум, акцент) */
function selfAccept() {
  if (revealed.value) return
  applySpeechOutcome({ kind: 'self' })
  emit('spoken')
  revealed.value = true
  result.value = 'correct'
  emit('answered', true)
}

/** «Показать ответ»: сдаться после неудачных попыток (штраф мягкий).
 *  Набранного текста нет — направляющей по разнице не вывести,
 *  подводка вероятностная: мягкая тональность вместо приговора */
function revealWrong() {
  if (revealed.value) return
  const fb = useLeadMemory()
  leadKey.value = pickWrongLead('far', Math.random, fb.recentLeads())
  fb.rememberLead(leadKey.value)
  applySpeechOutcome(
    spokenAttempts.value
      ? { kind: 'failed', wrongWords: spokenWrong }
      : { kind: 'failed-silent' },
  )
  revealed.value = true
  result.value = 'wrong'
  emit('answered', false)
}

// ============================================================
// РЕЖИМ «ВЫБРАТЬ»: 4 варианта, пояснение неверного
// ============================================================
const selected = ref<number | null>(null)
const praise = ref('')

const isChoice = computed(
  () => effMode.value === 'choice' && (props.options?.length ?? 0) >= 3 && (props.answerIndex ?? -1) >= 0,
)

/** Похвала без повтора подряд (память сессии, useLeadMemory) */
function nextPraise(): string {
  const fb = useLeadMemory()
  const p = randomPraise(Math.random, fb.lastPraise())
  fb.rememberPraise(p)
  return p
}

function choose(index: number) {
  if (revealed.value || !isChoice.value) return
  selected.value = index
  revealed.value = true
  const correct = index === props.answerIndex
  praise.value = correct ? nextPraise() : ''
  result.value = correct ? 'correct' : 'wrong'
  emit('answered', correct)
}

/** Пояснение выбранного неверного варианта: «чита́йте — es imperativo («вы»)» */
const pickedNote = computed(() => {
  if (selected.value === null || selected.value === props.answerIndex) return null
  const opt = props.options?.[selected.value]
  const note = opt ? props.optionNotes?.[opt] : undefined
  return note ?? null
})

const isChoiceCorrect = computed(() => selected.value === props.answerIndex)

function choiceBtnClass(index: number): string {
  if (!revealed.value) return 'btn-outline btn-soft-outline'
  if (index === props.answerIndex) return 'btn-success'
  if (index === selected.value) return 'btn-error'
  return 'btn-ghost'
}

// ============================================================
// ВВОД (type и запасной путь say): двухступенчатая проверка
// ============================================================
/** Точное совпадение: регистр не важен */
const isExact = computed(() => {
  const typed = input.value.trim().toLowerCase()
  return !!typed && typed === props.typeAnswer.toLowerCase()
})

/** Совпадение после нормализации приложения (ё→е, ударения) */
const isLoose = computed(() => {
  const typed = normalizeTyped(input.value)
  return !!typed && normalizeTyped(props.typeAnswer) === typed
})

const isCorrect = computed(() => isExact.value || isLoose.value)

// ============================================================
// ЛЕСТНИЦА ОПОР (ZPD, Волна 2, зеркало vamos): подсказка ПЕРЕД
// ответом — ступень 1 «конец формы» (направляющая: окончание несёт
// лицо/род/число, ответ не раскрывает), ступень 2 — маска «Р ••••».
// Доступность ступеней приходит из практики (scaffold — по серии
// верных подряд; снятая опора возвращается после промаха). Ряд
// живёт внутри зарезервированной зоны ввода — кнопка не сдвигается
// ============================================================
const scaffoldLv = computed(() => props.scaffold ?? 'full')
const canHint = computed(() => scaffoldLv.value !== 'none' && !isChoice.value)
const hintMax = computed(() => (scaffoldLv.value === 'full' ? 2 : 1))
const hintLevel = ref(0)
const hintText = computed(() => {
  if (hintLevel.value <= 0) return ''
  if (hintLevel.value === 1) return t('conj.hintEnding', { end: hintSuffix(props.typeAnswer) })
  return hintMask(props.typeAnswer)
})
const hintMore = computed(() => hintLevel.value < hintMax.value)
function showHint() {
  if (hintLevel.value < hintMax.value) hintLevel.value++
}

// ============================================================
// SRL-мониторинг (Волна 3): честная метка после ВЕРНОГО ответа —
// «Знал» или «Догадался» (и на вводе, и в «выбрать», и в голосе:
// догадка возможна в любом способе ответа). «Догадался»
// emit('guessed') → практика добавит упражнение в очередь
// повторения сессии: верный ответ с низкой уверенностью — не
// закрепление. Ряд НИЖЕ кнопки — карточка дорастает вниз,
// «Дальше» не сдвигается
// ============================================================
const tagged = ref(false)
function tag(knew: boolean) {
  tagged.value = true
  if (!knew) emit('guessed')
}

function check() {
  if (revealed.value || !input.value.trim()) return
  const ok = isCorrect.value
  // Вероятностная подводка: чем набранное отличается от эталона
  // (shared/feedback.ts) — «casi — revisa la terminación» и т.п.;
  // недавние формулировки не повторяются (память сессии)
  if (!ok) {
    const fb = useLeadMemory()
    leadKey.value = pickWrongLead(classifyTypedDiff(input.value, [props.typeAnswer]), Math.random, fb.recentLeads())
    fb.rememberLead(leadKey.value)
  }
  revealed.value = true
  result.value = ok ? 'correct' : 'wrong'
  emit('answered', ok)
}

/** Ввод в режиме «Decir» без микрофона — исход тоже идёт в шкалу */
function checkSayTyped() {
  if (revealed.value || !input.value.trim()) return
  const ok = isCorrect.value
  if (!ok) {
    const fb = useLeadMemory()
    leadKey.value = pickWrongLead(classifyTypedDiff(input.value, [props.typeAnswer]), Math.random, fb.recentLeads())
    fb.rememberLead(leadKey.value)
  }
  applySpeechOutcome(
    ok
      ? { kind: 'typed', correct: true, wrongWords: 0 }
      : { kind: 'typed', correct: false, wrongWords: spokenCompare(input.value, sayCandidates.value, 'ru').words.filter((w) => !w.ok).length },
  )
  revealed.value = true
  result.value = ok ? 'correct' : 'wrong'
  emit('answered', ok)
}

function onNext() {
  emit('next')
}

// ============================================================
// СПРАВКА О ФОРМЕ (зеркало vamos — запрос пользователя): чип оси под
// заданием кликабелен — открывает модалку с темой Гида (справочника)
// про эту форму: когда употребляется, как строится. Данные — общая
// Guía (shared/data/reference.ts), рендер RefTopicBody — как на
// странице «Guía»
// ============================================================
const AXIS_REF: Record<ConjAxis, string> = {
  present: 'ref-presente',
  past: 'ref-pasado',
  impT: 'ref-imperativo',
  impVy: 'ref-imperativo',
}

const refTopic = ref<RefTopic | null>(null)
const refModalEl = ref<HTMLDialogElement | null>(null)

function openFormRef() {
  refTopic.value = getRefTopic(AXIS_REF[props.conjAxis]) ?? null
  if (!refTopic.value) return
  // Блокируем скролл фона, пока модалка открыта (как в Guía);
  // showModal — нативный dialog (Esc и бекдроп закрывают сами)
  document.documentElement.style.overflow = 'hidden'
  const el = refModalEl.value
  if (el && !el.open && typeof el.showModal === 'function') el.showModal()
}

/** Идемпотентно: @close срабатывает и от Esc/бекдропа нативного dialog */
function onRefClose() {
  refTopic.value = null
  document.documentElement.style.overflow = ''
}

function closeRefModal() {
  refModalEl.value?.close()
  onRefClose()
}

onUnmounted(() => {
  // Страховки при уходе с вопроса/сессии: не оставить
  // заблокированный скролл и висящий таймер озвучки
  if (refModalEl.value?.open) refModalEl.value.close()
  document.documentElement.style.overflow = ''
  if (voiceTimer) clearTimeout(voiceTimer)
})

/** Нижняя кнопка: в «Decir» голосом до ответа её нет (микрофон рулит) */
const showBottomBtn = computed(() => {
  if (effMode.value === 'say' && inputMode.value === 'mic') return revealed.value
  return true
})

/** Что показывать в теле карточки: ввод / микрофон / варианты (взаимоисключающе) */
const showInput = computed(
  () => !isChoice.value && (effMode.value !== 'say' || inputMode.value === 'typed'),
)
const showMic = computed(() => !isChoice.value && effMode.value === 'say' && inputMode.value === 'mic')

/** Большая кнопка: Siguiente / Comprobar / (в вариантах до ответа — но-оп) */
function onMainButton() {
  if (revealed.value) {
    onNext()
    return
  }
  if (isChoice.value) return
  if (effMode.value === 'say') checkSayTyped()
  else check()
}

/** На вводе «Comprobar» активна только с непустым ответом */
const needInput = computed(
  () => (effMode.value === 'type' || (effMode.value === 'say' && inputMode.value === 'typed')) && !revealed.value,
)

onMounted(() => {
  // Автофокус: ввод формы — клавиатура нужна сразу (в «Decir»
  // голосом поля нет — фокус не нужен)
  void nextTick(() => {
    if (inputMode.value === 'typed') field.value?.focus()
  })
})
</script>

<template lang="pug">
.card.bg-base-100.shadow-lg.border.border-base-300.w-full
  .card-body(class="gap-2 sm:gap-3 p-3 sm:p-4")
    //- Задание: ось чипом (клик — справка о форме) + инфинитив с ударением + местоимение
    .text-center
      p(class="text-sm text-base-content/60") {{ taskText }}
      button.badge.badge-sm.badge-primary.badge-outline.mb-1.cursor-pointer.inline-flex.items-center(
        class="gap-1 transition-colors hover:bg-primary/10 focus-visible:bg-primary/10"
        :title="t('conj.formRef')"
        :aria-label="t('conj.formRef')"
        @click="openFormRef()"
      )
        AppIcon(name="book-open" class="text-xs")
        span {{ axisLabel }}
      h2.text-xl.font-bold.text-base-content(class="sm:text-2xl")
        | {{ questionRu }}
      p(class="text-sm text-base-content/60") {{ questionEs }}
      p.font-semibold.text-primary
        | {{ pron.ru }}
        span(class="ml-1.5 text-sm font-normal text-base-content/45") · {{ pron.es }}

    //- ВВОД: режим «Escribir» и запасной путь «Decir». Зона
    //- зарезервирована (min-h), карточка не прыгает при проверке
    div(v-if="showInput" class="min-h-[104px] flex flex-col justify-center")
      template(v-if="!revealed")
        input.input.input-lg.w-full.text-center.text-xl(
          ref="field"
          v-model="input"
          type="text"
          :placeholder="t('practice.typeHere')"
          autocomplete="off"
          autocapitalize="none"
          spellcheck="false"
          @keyup.enter="effMode === 'say' ? checkSayTyped() : check()"
        )
        //- Лестница опор: кнопка/подсказка в зарезервированной строке
        //- (min-h-7) — карточка не прыгает при показе ступеней. Пока
        //- подсказка не открыта, строку занимает ПЛАН (SRL, Волна 3):
        //- «кто делает? → время → окончание». План — не опора: ответ
        //- не раскрывает и живёт на всех уровнях лестницы
        .flex.items-center.justify-center.gap-2.min-h-7.mt-1
          p.text-sm.font-medium(class="text-primary/80" v-if="hintText") {{ hintText }}
          p.text-xs(v-else class="text-base-content/40") {{ t('srl.planConj') }}
          button.btn.btn-ghost.btn-xs(v-if="canHint && hintMore" @click="showHint()")
            AppIcon(name="lightbulb" class="text-sm")
            | {{ hintLevel === 0 ? t('practice.hint') : t('practice.hintMore') }}
      .text-center(v-else)
        p.text-2xl.font-bold(class="animate-feedback" :class="result === 'correct' ? 'text-success' : 'text-error'")
          | {{ result === 'correct' ? '✓' : '✗' }} {{ input.trim() }}
        p(class="text-sm text-base-content/60 mt-1" v-if="result === 'wrong'") {{ t(leadKey) }}
        .flex.items-center.justify-center.gap-2.mt-1
          span.text-2xl.font-bold.text-primary {{ answerDisplay }}
          //- Транскрипция верного ответа со значком озвучки — как звучит
          RuTranscription(:text="answerRu")
        p(class="text-sm mt-1" v-if="explanation" :class="result === 'correct' ? 'text-base-content/60' : 'text-base-content/70'") {{ explanation }}

    //- СКАЗАТЬ: микрофон → слушаю → распознано
    .flex.flex-col.items-center.gap-2(v-else-if="showMic")
      template(v-if="!revealed")
        button.btn.btn-lg(
          :class="speechListening ? 'btn-error text-white' : 'bg-green-800 text-white'"
          @click="toggleSpeech()"
        )
          AppIcon(:name="speechListening ? 'square' : 'mic'" class="mr-1")
          | {{ speechListening ? t('practice.micStop') : t('conj.micSay') }}
        p.text-xs(v-if="speechListening" class="text-base-content/50")
          | {{ t('practice.micListening') }} {{ speechInterim }}
        p.text-xs(v-else-if="!heard" class="text-base-content/40")
          | {{ t('conj.sayHint') }}
        //- Ошибки движка — объясняющие строки
        .rounded-xl.text-center(v-if="speechFailed === 'denied'" class="bg-warning/10 p-2 border border-warning/30 w-full")
          p.text-sm {{ t('practice.micUnavailable') }}
        .rounded-xl.text-center(v-else-if="speechFailed === 'nospeech'" class="bg-warning/10 p-2 border border-warning/30 w-full")
          p.text-sm {{ t('practice.micNoSpeech') }}
        .rounded-xl.text-center(v-else-if="speechFailed === 'network'" class="bg-warning/10 p-2 border border-warning/30 w-full")
          p.text-sm {{ t('practice.micNetwork') }}
        //- Распознано, но не совпало: подсветка слов, БЕЗ штрафа —
        //- повторить / засчитать верно / показать ответ
        .rounded-xl.w-full(v-else-if="heard && compare" class="bg-info/10 p-2 border border-info/30")
          p.text-sm.text-center
            | {{ t('practice.micHeard') }} «{{ heard }}» — {{ t('practice.micNotAnswer') }}
          .flex.flex-wrap.justify-center.gap-x-1.mt-1
            span.text-sm.font-bold(
              v-for="(w, i) in compare.words"
              :key="i"
              :class="w.ok ? 'text-success' : 'text-error line-through'"
            ) {{ w.word }}
            span(
              class="text-sm font-medium text-base-content/50"
              v-for="(x, i) in compare.extra"
              :key="'x' + i"
            ) +{{ x }}
          .flex.flex-wrap.justify-center.gap-1.mt-1
            button.btn.btn-xs.btn-outline(@click="retrySpeech()") {{ t('practice.micRetry') }}
            button.btn.btn-xs.btn-success(@click="selfAccept()") {{ t('practice.sayAccept') }}
            button.btn.btn-xs.btn-ghost(@click="revealWrong()") {{ t('practice.sayShow') }}
        //- Эталон послушать (пока не говорим). Клик = «повтор за
        //- диктором» → награда +1 вместо +3 (capture — раньше кнопки)
        .flex.items-center.justify-center.gap-2(v-if="!speechListening && !heard")
          span.text-xs(class="text-base-content/40") {{ t('practice.micPlayRef') }}
          div(@click.capture="refListened = true")
            RuTranscription(:text="answerRu")
      //- Итог попытки — как во вводе
      .text-center.w-full(v-else class="min-h-[104px] flex flex-col justify-center")
        p.text-2xl.font-bold(class="animate-feedback" :class="result === 'correct' ? 'text-success' : 'text-error'")
          | {{ result === 'correct' ? '✓' : '✗' }} {{ heard ?? input.trim() }}
        p(class="text-sm text-base-content/60 mt-1" v-if="result === 'wrong'") {{ t(leadKey) }}
        .flex.items-center.justify-center.gap-2.mt-1
          span.text-2xl.font-bold.text-primary {{ answerDisplay }}
          RuTranscription(:text="answerRu")
        p(class="text-sm mt-1" v-if="explanation" :class="result === 'correct' ? 'text-base-content/60' : 'text-base-content/70'") {{ explanation }}

    //- Переключатель пути: голос ⇄ клавиатура (только когда микрофон
    //- вообще есть — без Web Speech API переключаться не во что).
    //- Вне веток ввода: доступен и в голосе, и в запасном наборе
    button.btn.btn-xs.btn-ghost(
      v-if="!revealed && effMode === 'say' && !isChoice && speechSupported"
      @click="inputMode = inputMode === 'mic' ? 'typed' : 'mic'"
    ) {{ inputMode === 'mic' ? t('conj.sayTypedHint') : t('practice.saySwitchMic') }}

    //- ВЫБРАТЬ: 4 варианта — формы того же глагола (лицо и время).
    //- Независимый v-if: showInput / showMic / isChoice взаимоисключающи
    template(v-if="isChoice")
      .grid.grid-cols-2(class="gap-1.5 sm:gap-2")
        button.btn.justify-start.text-left.normal-case(
          class="py-2.5 px-2 sm:p-3 h-auto"
          v-for="(option, i) in options"
          :key="i"
          :class="choiceBtnClass(i)"
          :disabled="revealed && i !== answerIndex && i !== selected"
          @click="choose(i)"
        )
          span.text-base(class="sm:text-lg") {{ option }}
          span.ml-auto(v-if="revealed && i === answerIndex") ✓
          span.ml-auto(v-else-if="revealed && i === selected") ✗
          span.ml-auto.invisible(v-else) ✓

      //- Результат — зарезервированная зона постоянной высоты
      .min-h-14.flex.items-center.justify-center
        div.text-center.animate-feedback(v-if="revealed")
          template(v-if="isChoiceCorrect")
            p.text-lg.font-bold.text-success ✓ {{ praise }}
          template(v-else)
            p.text-sm.font-semibold(class="text-error" v-if="pickedNote") {{ pickedNote }}
            p.text-sm.font-semibold(class="text-base-content/60") {{ t('practice.answerWas') }}
          .flex.items-center.justify-center.gap-2.mt-1
            span.text-2xl.font-bold.text-primary {{ answerDisplay }}
            RuTranscription(:text="answerRu")
          p(class="text-sm mt-1" v-if="explanation" :class="isChoiceCorrect ? 'text-base-content/60' : 'text-base-content/70'") {{ explanation }}

    //- Кнопка: «Comprobar» → «Siguiente» на том же месте (в «выбрать» до
    //- ответа невидима — зона кнопки резервируется, раскладка не скачет)
    button.btn.text-lg(
      ref="btn"
      v-if="showBottomBtn"
      :class="isChoice ? (revealed ? 'btn-primary' : 'btn-primary invisible') : revealed ? 'btn-primary' : 'bg-green-800 text-white'"
      :disabled="needInput && !input.trim()"
      :tabindex="isChoice && !revealed ? -1 : 0"
      @click="onMainButton()"
    ) {{ revealed ? t('practice.next') : t('practice.check') }}

    //- SRL-мониторинг: честная метка после верного ответа — ниже
    //- кнопки («Дальше» не сдвигается), во всех способах ответа
    .flex.items-center.justify-center.gap-2(v-if="revealed && result === 'correct' && !tagged")
      p.text-xs(class="text-base-content/50") {{ t('srl.tagTitle') }}
      button.btn.btn-ghost.btn-xs(@click="tag(true)") {{ t('srl.knew') }}
      button.btn.btn-ghost.btn-xs(@click="tag(false)") {{ t('srl.guessed') }}

    //- Справка о форме (клик по чипу оси, зеркало vamos): модалка с темой
    //- Гида — когда употребляется форма, как строится. Sticky-шапка —
    //- заголовок и крест видны при скролле
    dialog.modal(ref="refModalEl" @close="onRefClose")
      .modal-box(class="max-w-3xl overflow-y-auto")
        .sticky.top-0.z-10.flex.items-start.justify-between.gap-3(
          class="bg-base-100 pb-2 mb-2 border-b border-base-300"
        )
          h2.card-title.text-lg.truncate {{ refTopic?.title }}
          button.btn.btn-ghost.btn-sm.btn-circle(
            :aria-label="t('common.close')"
            :title="t('common.close')"
            @click="closeRefModal"
          )
            AppIcon(name="x" class="text-base")
        .flex.flex-col.gap-3(v-if="refTopic")
          RefTopicBody(:blocks="refTopic.blocks" lang="ru" :speak="speakRu" :tap-hint="t('reference.tapToHear')")
      form(method="dialog").modal-backdrop
        button(:aria-label="t('common.close')")
</template>
