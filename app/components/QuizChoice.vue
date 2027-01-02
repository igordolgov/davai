<script setup lang="ts">
// ============================================================
// QuizChoice.vue — упражнение «выбор из 4 вариантов»
// («Test de opciones»).
// Показывает вопрос (ES или RU текст). После ответа результат и
// «Дальше» появляются в заранее зарезервированной зоне постоянной
// высоты — карточка не меняет размер, кнопка не сдвигается.
//
// ПОСЛЕ ПРОВЕРКИ (выбора варианта) — всегда транскрипция русского
// слова со значком озвучки (встроена в RuTranscription): RU → ES —
// под русским вопросом; ES → RU — рядом с правильным русским
// ответом. До проверки транскрипции нет — она подсказка.
//
// ОРАНЖЕВЫЙ — НА НОВОМ (русском) СЛОВЕ, а не на испанском (запрос
// пользователя: «перепутаны слова, которые должны озвучиваться
// сначала; в vamos они оранжевые и имеют иконку динамика — в davai
// всё наоборот»). В vamos оранжевый заголовок с 🔊 — это вопрос
// на ЦЕЛЕВОМ языке (испанский — его ученик не знает, это новое
// слово). В davai цель — русский, поэтому оранжевый заголовок с
// 🔊 теперь у РУССКОГО вопроса (RU → ES), а знакомый испанский
// вопрос (ES → RU) — нейтрально-серый, как русский вопрос в
// vamos. Значок 🔊 рядом с оранжевым словом работает и ДО
// выбора: произношение перевод не подсказывает (то же слово
// звучит и автоозвучкой при появлении).
//
// ИСПАНСКАЯ ОЗВУЧКА УБРАНА: русский синтез речи коверкал
// испанский текст («русский диктор»), поэтому испанский вопрос
// не озвучивается вовсе (просьба пользователя).
// Правильный РУССКИЙ ответ (ES → RU) произносится сам
// (settings.choiceAutoVoice, по умолчанию ВКЛ; переключатель в меню
// практики) — как в «Construir frases». Русский вопрос (RU → ES)
// звучит и ДО выбора, и после — зеркало оранжевого испанского
// вопроса в vamos (запрос пользователя); аудио молчит (ответ — и
// есть вопрос).
// В строке «¡Correcto!» слова больше нет: русское слово с
// транскрипцией и озвучкой видно рядом с вопросом — дубль в
// фидбеке только путал (просьба пользователя).
// ============================================================
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useT } from '~/composables/useI18n'
import type { WordTip } from '#shared/data/word-tips'
import RuTranscription from './RuTranscription.vue'
import SpeakButton from './SpeakButton.vue'
import { useProgress } from '~/composables/useProgress'
import { speakRu } from '~/composables/useSpeech'

const props = defineProps<{
  questionEs?: string
  questionRu?: string
  options: string[]
  answerIndex: number
  /** Правильный испанский ответ без подсказок (RU → ES):
   *  для строки «Верный ответ:» после НЕверного ответа */
  answerEs?: string
  /** Правильный русский ответ без ударений (ES → RU): признак
   *  направления ES → RU — после проверки показываем русское слово
   *  с транскрипцией и озвучкой рядом с вопросом */
  answerRu?: string
  /** Объяснение ошибки: почему путают и как запомнить — при неверном ответе */
  tip?: WordTip
  /** Что означает каждый отвлекающий вариант: текст варианта → «это …» */
  optionNotes?: Record<string, string>
  /** Строгий режим (экзамен): без честной метки «знал/догадался» —
   *  измерение, а не учёба */
  strict?: boolean
}>()

const emit = defineEmits<{ answered: [correct: boolean]; next: []; guessed: [] }>()

const t = useT()
const selected = ref<number | null>(null)
const revealed = ref(false)

function choose(index: number) {
  if (revealed.value) return
  selected.value = index
  revealed.value = true
  // Озвучка правильного ответа — авто-блок ниже (watch revealed).
  // Раньше автоматической озвучки здесь не было вовсе («звучала
  // плохо — особенно в аудио-упражнении»): запрос вернул её ПО
  // ПЕРЕКЛЮЧАТЕЛЮ, как в «Construir frases». RU → ES и аудио-упражнение
  // молчат сами — ruAnswer там пуст
  const correct = index === props.answerIndex
  emit('answered', correct)
}

const isCorrect = computed(() => selected.value === props.answerIndex)

/** Правильное РУССКОЕ слово для показа ПОСЛЕ проверки в ES → RU
 *  (сам вопрос — испанский): берём УДАРНУЮ форму из вариантов
 *  (options[answerIndex] — слово с ударением из словаря), answerRu —
 *  запасной вариант без ударений. RU → ES не нуждается (вопрос и так
 *  русский), аудио-упражнение тоже (вопрос — звук; слово с
 *  транскрипцией и озвучкой уже в карточке аудио) */
const ruAnswer = computed(() => {
  if (props.questionRu || !props.answerRu) return ''
  return props.options[props.answerIndex] ?? props.answerRu
})

// ============================================================
// АВТООЗВУЧКА ПРАВИЛЬНОГО ОТВЕТА (зеркало vamos choiceAutoVoice;
// запрос пользователя: «Добавь автоозвучку правильного ответа (по
// переключателю) в Тест-выбор как в Сборке фразы»): по умолчанию ВКЛ.
// Произносится ПРАВИЛЬНЫЙ РУССКИЙ ОТВЕТ (ruAnswer — ударная форма
// из вариантов, ES → RU) через короткую паузу: похвала успевает
// показаться; при НЕверном ответе тоже — «Верный ответ» слышен
// сразу, 🔊 нажимать не нужно. RU → ES: ruAnswer пуст — после
// выбора произносится сам вопрос (новое русское слово слышно и до,
// и после выбора — зеркало оранжевого испанского вопроса в vamos,
// запрос пользователя). ИСПАНСКИЙ ТЕКСТ НЕ ОЗВУЧИВАЕТСЯ вовсе
// (прежнее решение: русский синтез коверкал испанский) — испанские
// варианты и answerEs молчат. Аудио-упражнение молчит само
// (answerRu туда не передаётся). В экзамене (strict) не действует:
// экзамен измеряет, а не учит. Таймер гасится при перемонте
// упражнения (onBeforeUnmount) — с автопереходом голос не звучит
// ПОСЛЕ смены упражнения
// ============================================================
const { progress } = useProgress()
const choiceAutoVoice = computed(() => progress.value.settings.choiceAutoVoice !== false)

const AUTO_VOICE_DELAY_MS = 700
const QUESTION_VOICE_DELAY_MS = 500
let voiceTimer: ReturnType<typeof setTimeout> | null = null
let questionTimer: ReturnType<typeof setTimeout> | null = null

watch(revealed, (v) => {
  if (!v) return
  // Ответ пришёл раньше «до»-озвучки — гасим её: после ответа
  // звучит только «после»-озвучка (иначе одно слово два раза подряд)
  if (questionTimer) { clearTimeout(questionTimer); questionTimer = null }
  if (!choiceAutoVoice.value || props.strict) return
  const text = ruAnswer.value || props.questionRu
  if (!text) return
  if (voiceTimer) clearTimeout(voiceTimer)
  voiceTimer = setTimeout(() => {
    voiceTimer = null
    void speakRu(text)
  }, AUTO_VOICE_DELAY_MS)
})

// ============================================================
// АВТООЗВУЧКА ВОПРОСА ДО ВЫБОРА (запрос пользователя: «оранжевые
// слова со значком динамика (новые, сверху) не автоозвучиваются —
// они должны озвучиваться и до выбора и после»; зеркало vamos — там
// звучит испанский вопрос ES → RU, здесь русский вопрос RU → ES):
// новое русское слово произносится при появлении упражнения, ДО
// выбора испанского перевода — как в аудио-упражнении (фраза
// звучит сразу). Подсказкой не служит: произношение не выдаёт
// перевод. В ES → RU молчит: вопрос испанский, а правильный
// русский ответ озвучивать до выбора нельзя — он и есть ответ.
// Тот же переключатель choiceAutoVoice и тишина на экзамене
// (strict). Быстрый выбор до паузы гасит таймер (см. watch
// revealed). Упражнение перемонтируется с :key="seq" — onMounted
// срабатывает на каждом новом вопросе
// ============================================================
onMounted(() => {
  const text = props.questionRu
  if (!text || props.strict || !choiceAutoVoice.value) return
  questionTimer = setTimeout(() => {
    questionTimer = null
    void speakRu(text)
  }, QUESTION_VOICE_DELAY_MS)
})

onBeforeUnmount(() => {
  if (voiceTimer) clearTimeout(voiceTimer)
  if (questionTimer) clearTimeout(questionTimer)
})

/** Пояснение выбранного неверного варианта: «где» — это «dónde» */
const pickedNote = computed(() => {
  if (selected.value === null || selected.value === props.answerIndex) return null
  const opt = props.options[selected.value]
  const note = props.optionNotes?.[opt]
  return note ? `«${opt}» — ${note}` : null
})

/** Класс кнопки-варианта: обычный / верный / ошибочный.
 *  Обводка до ответа — полупрозрачный серый (.btn-soft-outline),
 *  как у плиток «Сборки фразы» (просьба пользователя: сплошная
 *  обводка btn-outline слишком яркая) */
function btnClass(index: number): string {
  if (!revealed.value) return 'btn-outline btn-soft-outline'
  if (index === props.answerIndex) return 'btn-success'
  if (index === selected.value) return 'btn-error'
  return 'btn-ghost'
}

/** Артикль-подсказка в скобках перед существительными («(la) mesa»)
 *  — серым, как подсказки-скобки в русских промптах */
function optionParts(option: string) {
  return [{ text: option, hint: false }]
}

// ============================================================
// SRL-мониторинг (Волна 3): честная метка после ВЕРНОГО ответа —
// «Знал» или «Догадался». «Догадался» emit('guessed') → практика
// добавит упражнение в очередь повторения сессии: верный ответ с
// низкой уверенностью — не закрепление, и повтор в конце честно
// об этом позаботится (метапознание с реальным следствием).
// Ряд стоит НИЖЕ кнопки «Дальше» — как tip-блок: карточка
// дорастает вниз, кнопка не сдвигается. В экзамене (strict) метки
// нет — экзамен измеряет, а не учит
// ============================================================
const tagged = ref(false)
function tag(knew: boolean) {
  tagged.value = true
  if (!knew) emit('guessed')
}

// ============================================================
// «Время вышло» (экзамен, зеркало vamos): вопрос раскрывается как
// НЕВЕРНЫЙ БЕЗ выбора — верный вариант подсвечивается зелёным, зона
// фидбека показывает верный ответ (pickedNote не показывается:
// выбранного варианта нет). Экзамен-страница после этого сама
// переходит к следующему вопросу (пауза EXAM_TIMEOUT_NEXT_MS)
// ============================================================
function revealTimeout() {
  if (revealed.value) return
  selected.value = null
  revealed.value = true
  emit('answered', false)
}

defineExpose({ revealTimeout })

/** Вопрос RU→ES тоже содержит служебные скобки: «вы (вежл.)»,
 *  «его (вин. п)» — скобочная часть серым, как в остальных местах */
const questionParts = computed(() => [{ text: props.questionRu ?? '', hint: false }])
</script>

<template lang="pug">
.card.bg-base-100.shadow-lg.border.border-base-300.w-full
  .card-body(class="gap-2 sm:gap-4 p-3 sm:p-4")
    //- Вопрос (на мобильном чуть меньше — карточка должна уместиться
    //- на экране вместе с вариантами и фидбеком). ЗЕРКАЛО vamos:
    //- оранжевый заголовок с 🔊 — вопрос на ЦЕЛЕВОМ языке, здесь
    //- РУССКИЙ (RU → ES) — новое слово, звучит до и после выбора;
    //- знакомый испанский вопрос (ES → RU) — нейтрально-серый, как
    //- русский вопрос в vamos. Служебные скобки («вы (вежл.)»,
    //- «его (вин. п)») — серым внутри заголовка. Транскрипция —
    //- ТОЛЬКО ПОСЛЕ проверки: до проверки она выдавала бы
    //- произношение как подсказка (значок 🔊 не подсказка:
    //- произношение не выдаёт перевод). Испанского значка озвучки
    //- нет: русский синтез коверкал испанские слова (просьба
    //- пользователя). Слоты результата (транскрипция RU→ES,
    //- русское слово ES→RU) существуют СРАЗУ, до ответа — пустые,
    //- но той же высоты: после выбора варианта варианты-кнопки
    //- НЕ сдвигаются вниз
    .text-center
      //- RU → ES — новое (русское) слово: оранжевый + 🔊, как
      //- оранжевый испанский вопрос в vamos; нажать можно и ДО
      //- выбора — услышать слово ещё раз
      .flex.items-center.justify-center.gap-2(v-if="questionRu")
        h2.text-2xl.font-bold.text-primary(class="sm:text-3xl")
          span(
            v-for="(p, i) in questionParts"
            :key="i"
            :class="p.hint ? 'font-normal text-base-content/50' : ''"
          ) {{ p.text }}
        SpeakButton(:text="questionRu")
      //- min-h-9 = 36px: реальная высота транскрипции (текст-base + кнопка
      //- озвучки). Резерв в 32px (min-h-8) был на 4px меньше содержимого —
      //- при проверке слот дорастал и вся карточка прыгала вниз
      .min-h-9.flex.items-center.justify-center(v-if="questionRu")
        RuTranscription(v-if="revealed" :text="questionRu")
      //- ES → RU — знакомый испанский вопрос: серый, как русский
      //- вопрос в vamos (оранжевый там — тоже только на цели)
      p.text-2xl.font-bold.mb-1(class="sm:mb-2 text-base-content/60 sm:text-3xl" v-if="questionEs") {{ questionEs }}
      //- ES → RU: правильное русское слово + транскрипция со значком
      //- озвучки — сразу ПОСЛЕ проверки, при верном и неверном ответе.
      //- Слот держится и до проверки (invisible): место известно заранее
      .min-h-10.flex.items-center.justify-center.gap-2(
        v-if="ruAnswer"
        :class="revealed ? '' : 'invisible'"
      )
        span.text-2xl.font-bold.text-primary {{ ruAnswer }}
        RuTranscription(:text="ruAnswer")

    //- Варианты — 2 колонки (и на мобильных, и на десктопе);
    //- на телефоне высота кнопки ~44px (минимальный тап-таргет),
    //- на sm+ — крупнее и просторнее
    .grid.grid-cols-2(class="gap-1.5 sm:gap-2")
      //- Появление вариантов мгновенное: каскад anim-pop при каждом
      //- новом упражнении выглядел как мелькание (запрос пользователя)
      button.btn.justify-start.text-left.normal-case(
        class="py-2.5 px-2 sm:p-3 h-auto"
        v-for="(option, i) in options"
        :key="i"
        :class="btnClass(i)"
        :disabled="revealed && i !== answerIndex && i !== selected"
        @click="choose(i)"
      )
        span.text-base(class="sm:text-lg")
          span(
            v-for="(p, j) in optionParts(option)"
            :key="j"
            :class="p.hint ? 'font-normal text-base-content/50' : ''"
          ) {{ p.text }}
        //- Значок всегда в DOM (невидимым плейсхолдером): ширина правой
        //- части кнопки постоянна → перенос строк не меняется при ответе
        span.ml-auto(v-if="revealed && i === answerIndex") ✓
        span.ml-auto(v-else-if="revealed && i === selected") ✗
        span.ml-auto.invisible(v-else) ✓

    //- Результат и «Дальше» — зарезервированная зона постоянной высоты:
    //- существует до ответа (пустая), поэтому карточка не растёт и кнопка
    //- не сдвигается при появлении результата. Подпись «Верный ответ:»
    //- и сам ответ — на отдельных строках; min-h-16 держит подпись
    //- «…означает…» (строка) + «Верный ответ:» и ответ (до 2 строк)
    .min-h-16.flex.items-center.justify-center
      div.text-center.animate-feedback(v-if="revealed")
        template(v-if="isCorrect")
          //- Только «¡Correcto!»: русское слово с транскрипцией и
          //- озвучкой уже видно рядом с вопросом — дубль в этой строке
          //- (и его озвучка) только путали (просьба пользователя)
          p.text-2xl.font-bold.text-success ✓ {{ t('practice.correct') }}
        template(v-else)
          //- Почему выбранный вариант неверен: что он на самом деле означает
          p.text-lg.font-semibold(class="mt-0.5 text-error" v-if="pickedNote") {{ pickedNote }}
          //- RU → ES: правильное слово — показать (без озвучки:
          //- испанский текст в русском синтезе звучит неправильно;
          //- верный вариант подсвечен зелёным и так)
          .flex.items-center.justify-center.gap-2(v-if="answerEs")
            p.text-base.font-semibold(class="text-base-content/60") {{ t('practice.answerWas') }}
            span.text-2xl.font-bold.text-primary {{ answerEs }}

    button.btn.btn-primary.text-lg(
      :class="revealed ? 'visible' : 'invisible'"
      :tabindex="revealed ? 0 : -1"
      @click="emit('next')"
    ) {{ t('practice.next') }}

    //- SRL-мониторинг: честная метка после верного ответа — ниже
    //- кнопки («Дальше» не сдвигается), в экзамене нет
    .flex.items-center.justify-center.gap-2(v-if="revealed && isCorrect && !strict && !tagged")
      p.text-xs(class="text-base-content/50") {{ t('srl.tagTitle') }}
      button.btn.btn-ghost.btn-xs(@click="tag(true)") {{ t('srl.knew') }}
      button.btn.btn-ghost.btn-xs(@click="tag(false)") {{ t('srl.guessed') }}

    //- Объяснение ошибки: почему легко путать и лайфхак запоминания,
    //- пример употребления. Блок — ПОД кнопкой: появление объяснения
    //- не сдвигает «Дальше» (карточка растёт вниз, в свободное место),
    //- объяснение читается до нажатия кнопки
    .w-full(v-if="revealed && !isCorrect && tip")
      .rounded-xl.text-left(class="bg-warning/10 p-2 border border-warning/30")
        p.text-sm(class="leading-snug")
          AppIcon(name="lightbulb" class="mr-1.5 inline-block align-[-0.15em]")
          | {{ tip.why }}
        p.text-sm(class="mt-0.5 leading-snug")
          AppIcon(name="lightbulb" class="mr-1.5 inline-block align-[-0.15em]")
          | <b>{{ t('practice.tipHack') }}:</b> {{ tip.hack }}
        p.text-sm(class="mt-0.5 leading-snug" v-if="tip.ex")
          AppIcon(name="message-circle" class="mr-1.5 inline-block align-[-0.15em]")
          | <b>{{ t('practice.tipEx') }}:</b> «{{ tip.ex.es }}» — {{ tip.ex.ru }}
</template>
