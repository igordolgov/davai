// ============================================================
// app/composables/useSpeech.ts — озвучка через Web Speech API.
//
// DAVAI озвучивает РУССКИЙ язык (изучаемый): предпочитаем ru-RU,
// затем другие ru-*. Испанский нужен режиму «Escuchar al volante»
// (/listen): там русская фраза чередуется с испанским переводом.
// Если синтеза речи нет — кнопки не показываем.
//
// ВАЖНО: Chrome/Edge/Safari отдают список голосов асинхронно
// (после события voiceschanged). Если в момент клика список ещё
// пуст, движок озвучивает текст голосом ПО УМОЛЧАНИЮ. Поэтому:
//   1) голоса кешируются + подписка на voiceschanged + опросы;
//   2) speakRu/speakEs дожидается загрузки списка (до ~2 c) перед
//      выбором — кроме opts.immediate;
//   3) если нужного голоса нет в системе вовсе — одноразовое
//      предупреждение на испанском (язык интерфейса).
//
// СИНХРОНИЗАЦИЯ ФАЗ (зеркало vamos): speakRu/speakEs принимают
// opts.onEnd — колбэк срабатывает после onend/onerror (или через
// страховочный таймаут по длине текста, если браузер промолчал).
// Это позволяет плееру /listen играть «RU → пауза → ES → пауза →
// next» без setTimeout-магии вокруг речи. opts.immediate пропускает
// ожидание голосов: первая фраза в дороге должна звучать сразу.
// opts.rate — скорость речи (по умолчанию 0.9 — как раньше).
// ============================================================

/** Доступен ли синтез речи в браузере */
export function speechAvailable(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

/** Опции озвучки (зеркало vamos SpeakOptions) */
export interface SpeakOptions {
  /** Колбэк срабатывает, когда речь закончилась (onend/onerror/fallback) */
  onEnd?: () => void
  /** Не ждать загрузки голосов (0-100 мс вместо до 2000 мс).
   *  Для /listen: первая фраза должна звучать сразу */
  immediate?: boolean
  /** Скорость речи (по умолчанию 0.9 — как во всём приложении) */
  rate?: number
}

/** Глобальный тост (назначается в AppToasts) */
declare global {
  interface Window {
    __davaiToast?: (text: string, icon?: string) => void
  }
}

/** Языки в порядке предпочтения — русский первым */
const PREFERRED_LANGS_RU = ['ru-ru', 'ru']
/** Испанский голос — для перевода в /listen: ЛА предпочтительнее */
const PREFERRED_LANGS_ES = ['es-mx', 'es-419', 'es-us', 'es-co', 'es-ar', 'es-cl', 'es-pe', 'es-es']

/**
 * Чистая функция выбора русского голоса (вынесена для тестов).
 * 1) точное совпадение с предпочтительными вариантами;
 * 2) любой голос, чей lang начинается с «ru»;
 * 3) null — русского голоса нет.
 */
export function pickRussianVoice(voices: Array<{ lang?: string }>): { lang?: string } | null {
  for (const lang of PREFERRED_LANGS_RU) {
    const voice = voices.find((v) => v.lang?.toLowerCase().replace('_', '-').startsWith(lang))
    if (voice) return voice
  }
  return voices.find((v) => v.lang?.toLowerCase().startsWith('ru')) ?? null
}

/** Испанский голос для /listen (перевод) — то же правило выбора */
export function pickSpanishVoice(voices: Array<{ lang?: string }>): { lang?: string } | null {
  for (const lang of PREFERRED_LANGS_ES) {
    const voice = voices.find((v) => v.lang?.toLowerCase().replace('_', '-').startsWith(lang))
    if (voice) return voice
  }
  return voices.find((v) => v.lang?.toLowerCase().startsWith('es')) ?? null
}

// Кеш голосов: список грузится асинхронно, слушаем voiceschanged
let cachedVoices: SpeechSynthesisVoice[] = []
let listenerBound = false

function refreshVoices(): void {
  if (!speechAvailable()) return
  const list = window.speechSynthesis.getVoices()
  if (list.length) cachedVoices = list
}

function bindVoiceEvents(): void {
  if (!speechAvailable() || listenerBound) return
  listenerBound = true
  refreshVoices()
  window.speechSynthesis.addEventListener('voiceschanged', refreshVoices)
  // Страховка для движков, которые событие voiceschanged не шлют
  setTimeout(refreshVoices, 300)
  setTimeout(refreshVoices, 1500)
}

/** Предзагрузка списка голосов (вызывается из layout при старте) */
export function warmUpVoices(): void {
  bindVoiceEvents()
}

/** Есть ли в системе русский голос (после загрузки списка) */
export function hasRussianVoice(): boolean {
  if (!speechAvailable()) return false
  if (!cachedVoices.length) refreshVoices()
  return pickRussianVoice(cachedVoices) !== null
}

/** Предупреждение о голосе, которого нет в системе (интерфейс — испанский) */
const NO_VOICE_WARN_RU =
  'No se encontró voz en ruso en el sistema — la pronunciación puede ser incorrecta. Instala una voz TTS en ruso (ru-RU).'
const NO_VOICE_WARN_ES =
  'No se encontró voz en español en el sistema — la traducción del modo «Escuchar al volante» puede sonar mal. Instala una voz TTS en español (es-MX / es-419).'

/** Предупреждения показываем по одному разу за сессию (отдельные флаги:
 *  нет обоих голосов — пользователь увидит оба предупреждения) */
let warnedNoRuVoice = false
let warnedNoEsVoice = false

/**
 * «Разблокировка» синтеза речи внутри пользовательского жеста.
 * iOS/Safari: первый speak() обязан случиться в обработчике клика —
 * иначе движок молча игнорирует все последующие вызовы. Проговариваем
 * беззвучный пробел: движок инициализируется, дальше можно говорить
 * из любого кода.
 */
export function unlockSpeech(): void {
  if (!speechAvailable()) return
  try {
    const u = new SpeechSynthesisUtterance(' ')
    u.volume = 0
    u.lang = 'ru-RU'
    window.speechSynthesis.speak(u)
  } catch {
    // синтеза нет — кнопка 🔊 просто останется как fallback
  }
}

/** Убрать из текста пояснения в скобках — они для UI, не для уха
 *  (зеркало vamos): «сказать (вежл.)» → «сказать», «(la) mesa» → «mesa».
 *  Круглые, квадратные и полноширинные скобки */
function stripParentheses(text: string): string {
  return text
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(/（[^）]*）/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

// ============================================================
// Общий внутренний «speak с языком и опциями» (зеркало vamos)
// ============================================================

async function speakWithLang(text: string, lang: 'ru' | 'es', opts: SpeakOptions = {}): Promise<void> {
  const fire = (() => {
    let fired = false
    return () => { if (!fired) { fired = true; opts.onEnd?.() } }
  })()
  if (!speechAvailable()) { fire(); return }
  try {
    bindVoiceEvents()
    // Прерываем предыдущую озвучку — кнопки часто нажимают подряд
    window.speechSynthesis.cancel()

    // Список голосов ещё не загружен — дожидаемся (до ~2 c),
    // иначе движок возьмёт системный голос по умолчанию.
    // immediate пропускает ожидание: режиму «за рулём» пауза недопустима
    if (!cachedVoices.length && !opts.immediate) {
      const started = Date.now()
      await new Promise<void>((resolve) => {
        const timer = setInterval(() => {
          refreshVoices()
          if (cachedVoices.length || Date.now() - started > 2000) {
            clearInterval(timer)
            resolve()
          }
        }, 100)
      })
    } else if (!cachedVoices.length) {
      refreshVoices()
    }

    // Скобочные пояснения — для глаз, не для уха
    const clean = stripParentheses(text)
    if (!clean) { fire(); return }          // нечего произносить — тихо

    const utter = new SpeechSynthesisUtterance(clean)
    const voice = lang === 'es'
      ? pickSpanishVoice(cachedVoices) as SpeechSynthesisVoice | null
      : pickRussianVoice(cachedVoices) as SpeechSynthesisVoice | null

    if (voice) {
      utter.voice = voice
      utter.lang = voice.lang
    } else {
      // Голоса нет — языковая метка может помочь движку выбрать синтез,
      // а пользователю показываем причину неточного произношения
      utter.lang = lang === 'es' ? 'es-MX' : 'ru-RU'
      const noWarn = lang === 'es'
        ? () => {
            if (!warnedNoEsVoice) {
              warnedNoEsVoice = true
              window.__davaiToast?.(NO_VOICE_WARN_ES, 'volume-x')
            }
          }
        : () => {
            if (!warnedNoRuVoice) {
              warnedNoRuVoice = true
              window.__davaiToast?.(NO_VOICE_WARN_RU, 'volume-x')
            }
          }
      noWarn()
    }
    utter.rate = opts.rate ?? 0.9
    utter.pitch = 1

    if (opts.onEnd) {
      utter.onend = fire
      utter.onerror = fire
      const maxMs = Math.max(3000, clean.length * 200)   // длина уже без скобок
      setTimeout(fire, maxMs)
    }

    window.speechSynthesis.speak(utter)
  } catch {
    fire()
  }
}

/** Озвучить текст на русском — язык изучения */
export async function speakRu(text: string, opts?: SpeakOptions): Promise<void> {
  return speakWithLang(text, 'ru', opts)
}

/** Озвучить текст на испанском — перевод в режиме «Escuchar al volante» */
export async function speakEs(text: string, opts?: SpeakOptions): Promise<void> {
  return speakWithLang(text, 'es', opts)
}
