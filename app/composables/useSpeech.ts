// ============================================================
// app/composables/useSpeech.ts — озвучка через Web Speech API.
//
// DAVAI озвучивает РУССКИЙ язык (изучаемый): предпочитаем ru-RU,
// затем другие ru-*. Если синтеза речи нет — кнопки не показываем.
//
// ВАЖНО: Chrome/Edge/Safari отдают список голосов асинхронно
// (после события voiceschanged). Если в момент клика список ещё
// пуст, движок озвучивает текст голосом ПО УМОЛЧАНИЮ. Поэтому:
//   1) голоса кешируются + подписка на voiceschanged + опросы;
//   2) speakRu дожидается загрузки списка (до ~2 c) перед выбором;
//   3) если русского голоса нет в системе вовсе — одноразовое
//      предупреждение на испанском (язык интерфейса).
// ============================================================

/** Доступен ли синтез речи в браузере */
export function speechAvailable(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

/** Глобальный тост (назначается в AppToasts) */
declare global {
  interface Window {
    __davaiToast?: (text: string, icon?: string) => void
  }
}

/** Языки в порядке предпочтения — русский первым */
const PREFERRED_LANGS = ['ru-ru', 'ru']

/**
 * Чистая функция выбора русского голоса (вынесена для тестов).
 * 1) точное совпадение с предпочтительными вариантами;
 * 2) любой голос, чей lang начинается с «ru»;
 * 3) null — русского голоса нет.
 */
export function pickRussianVoice(voices: Array<{ lang?: string }>): { lang?: string } | null {
  for (const lang of PREFERRED_LANGS) {
    const voice = voices.find((v) => v.lang?.toLowerCase().replace('_', '-').startsWith(lang))
    if (voice) return voice
  }
  return voices.find((v) => v.lang?.toLowerCase().startsWith('ru')) ?? null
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

/** Предупреждение об отсутствии русского голоса (интерфейс — испанский) */
const NO_VOICE_WARN =
  'No se encontró voz en ruso en el sistema — la pronunciación puede ser incorrecta. Instala una voz TTS en ruso (ru-RU).'

/** Предупреждение показываем один раз за сессию */
let warnedNoVoice = false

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

/** Озвучить текст на русском */
export async function speakRu(text: string): Promise<void> {
  if (!speechAvailable()) return
  try {
    bindVoiceEvents()
    // Прерываем предыдущую озвучку — кнопки часто нажимают подряд
    window.speechSynthesis.cancel()

    // Список голосов ещё не загружен — дожидаемся (до ~2 c),
    // иначе движок возьмёт системный голос по умолчанию
    if (!cachedVoices.length) {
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
    }

    const utter = new SpeechSynthesisUtterance(text)
    const voice = pickRussianVoice(cachedVoices) as SpeechSynthesisVoice | null
    if (voice) {
      utter.voice = voice
      utter.lang = voice.lang
    } else {
      // Голоса нет — языковая метка может помочь движку выбрать синтез,
      // а пользователю показываем причину неточного произношения
      utter.lang = 'ru-RU'
      if (!warnedNoVoice) {
        warnedNoVoice = true
        window.__davaiToast?.(NO_VOICE_WARN, 'volume-x')
      }
    }
    utter.rate = 0.9
    utter.pitch = 1
    window.speechSynthesis.speak(utter)
  } catch {
    // синтез может упасть в редких средах — молча игнорируем
  }
}
