// ============================================================
// shared/dialogues.ts — мини-диалоги (волна 3, зеркало vamos).
// СГЕНЕРИРОВАН из vamos/shared/dialogues скриптом
// scripts/mirror-dialogues.ts — правки контента вносятся в vamos
// и перегенерируются (зеркало не редактируется вручную).
//
// Короткие кураторские разговоры: партнёр говорит ПО-РУССКИ
// (реплика + испанский перевод), учащийся отвечает, выбирая
// русскую фразу из трёх вариантов. Задача каждого хода —
// испанское предложение («что нужно сказать»), верный вариант —
// его русское выражение, отвлекающие — правильный русский,
// но не в тему/не тот смысл (учат читать варианты вдумчиво).
//
// Плеер оформлен как переписка в WhatsApp: партнёр слева
// (белые пузыри), учащийся справа (зелёные пузыри с галочками),
// у каждой фразы кнопка озвучки.
//
// ПОРЯДОК МАССИВА = порядок в списке: сначала «выживание»
// (знакомство, еда, дорога, деньги, жильё, здоровье), потом
// социум (друзья, приглашения, small talk). Внутри блоков —
// по возрастанию сложности: level 1 — простые фразы A1,
// level 2 — стандартные ситуации (длиннее словарь), level 3 —
// сложнее (прошедшее время, длинные реплики партнёра).
//
// Словарь — из первых уроков курса (приветствия, кафе, дорога,
// покупки, погода). Контент — материал учащегося: интерфейс
// испанский, диалоги русскоязычные (как фразы курса).
//
// Разнообразие при повторах: у каждой реплики могут быть
// варианты-альтернативы (alt) — та же мысль другими словами.
// При каждом запуске/«Otra vez» плеер случайно берёт базовый
// или альтернативный вариант каждого хода — вопросы и ответы
// немного меняются. Варианты хода согласованы так, что любое
// сочетание остаётся связным разговором (имена, числа и места
// во всех вариантах хода совпадают).
// ============================================================

/** Вариант ответа: русская фраза + испанский перевод */
export interface DialogueOption {
  /** Фраза на языке обучения (русский) */
  text: string
  /** Перевод на язык учащегося (испанский) */
  gloss: string
}

/** Реплика партнёра: он говорит по-русски, перевод рядом */
export interface DialoguePartnerTurn {
  who: 'partner'
  text: string
  gloss: string
  /** Другие формулировки той же реплики — при повторном прохождении
   *  диалог звучит «немного другими словами» (выбор случаен) */
  alt?: DialogueOption[]
}

/** Ход учащегося: что сказать (по-испански) и варианты ответа */
export interface DialogueMeTurn {
  who: 'me'
  /** Задание: предложение, которое нужно выразить по-русски */
  task: string
  correct: DialogueOption
  /** Отвлекающие варианты — ровно два (итого 3 кнопки) */
  wrong: DialogueOption[]
  /** Другие формулировки того же хода: то же самое — другими словами
   *  (задание + верный ответ + отвлекающие, согласованный набор).
   *  Имена/числа/места во всех вариантах хода совпадают, чтобы
   *  соседние реплики не теряли связь при любом сочетании вариантов */
  alt?: Array<{ task: string; correct: DialogueOption; wrong: DialogueOption[] }>
}

export type DialogueTurn = DialoguePartnerTurn | DialogueMeTurn

export interface Dialogue {
  id: string
  title: string
  /** Сценка: где происходит разговор и с кем */
  scene: string
  /** Имя партнёра — заголовок чата (как контакт в WhatsApp) */
  partner: string
  /** Сложность: 1 — простые фразы, 2 — стандартные ситуации, 3 — сложнее */
  level: 1 | 2 | 3
  turns: DialogueTurn[]
}

export const DIALOGUES: Dialogue[] = [
  // ---------- Выживание: знакомство и коммуникация ----------
  {
    id: 'd-hola',
    title: 'Conocerse',
    scene: 'Ha conocido a María en el parque',
    partner: 'Мария',
    level: 1,
    turns: [
      { who: 'partner', text: 'Привет! Как дела?', gloss: '¡Hola! ¿Qué tal?',
      alt: [
        { text: 'Привет! Как ты?', gloss: '¡Buenas! ¿Cómo estás?' },
      ] },
      {
        who: 'me',
        task: 'Bien, gracias. ¿Y tú?',
        correct: { text: 'Хорошо, спасибо. А у тебя?', gloss: 'Bien, gracias. ¿Y tú?' },
        wrong: [
          { text: 'Я из Мексики', gloss: 'Soy de México' },
          { text: 'У меня два брата', gloss: 'Tengo dos hermanos' },
        ],
        alt: [
          {
            task: 'Muy bien, gracias. ¿Y tú?',
            correct: { text: 'Всё отлично, спасибо. А у тебя?', gloss: 'Muy bien, gracias. ¿Y tú?' },
            wrong: [
              { text: 'Я из Мексики', gloss: 'Soy de México' },
              { text: 'У меня два брата', gloss: 'Tengo dos hermanos' },
            ],
          },
        ],
      },
      { who: 'partner', text: 'Отлично. Как тебя зовут?', gloss: 'Muy bien. ¿Cómo te llamas?',
      alt: [
        { text: 'Здорово! Как тебя зовут?', gloss: '¡Qué bien! ¿Cómo te llamas?' },
      ] },
      {
        who: 'me',
        task: 'Me llamo Ana',
        correct: { text: 'Меня зовут Ана', gloss: 'Me llamo Ana' },
        wrong: [
          { text: 'Мне двадцать лет', gloss: 'Tengo veinte años' },
          { text: 'Её зовут Ана', gloss: 'Ella se llama Ana' },
        ],
        alt: [
          {
            task: 'Mi nombre es Ana',
            correct: { text: 'Моё имя — Ана', gloss: 'Mi nombre es Ana' },
            wrong: [
              { text: 'Её зовут Ана', gloss: 'Ella se llama Ana' },
              { text: 'Мне двадцать лет', gloss: 'Tengo veinte años' },
            ],
          },
        ],
      },
      { who: 'partner', text: 'Очень приятно, Ана. Я Мария.', gloss: 'Mucho gusto, Ana. Soy María.',
      alt: [
        { text: 'Приятно познакомиться, Ана. Я Мария.', gloss: 'Encantada, Ana. Yo soy María.' },
      ] },
      {
        who: 'me',
        task: 'Igualmente',
        correct: { text: 'Взаимно', gloss: 'Igualmente' },
        wrong: [
          { text: 'Не за что', gloss: 'De nada' },
          { text: 'Извините', gloss: 'Perdón' },
        ],
        alt: [
          {
            task: 'Mucho gusto',
            correct: { text: 'Приятно познакомиться', gloss: 'Mucho gusto' },
            wrong: [
              { text: 'Не за что', gloss: 'De nada' },
              { text: 'Извините', gloss: 'Perdón' },
            ],
          },
        ],
      },
      { who: 'partner', text: 'Откуда ты?', gloss: '¿De dónde eres?',
      alt: [
        { text: 'А откуда ты?', gloss: '¿Y de dónde eres?' },
      ] },
      {
        who: 'me',
        task: 'Soy de Rusia',
        correct: { text: 'Я из России', gloss: 'Soy de Rusia' },
        wrong: [
          { text: 'Я еду в Россию', gloss: 'Voy a Rusia' },
          { text: 'Я говорю по-русски', gloss: 'Hablo ruso' },
        ],
        alt: [
          {
            task: 'Vengo de Rusia',
            correct: { text: 'Я приехала из России', gloss: 'Vengo de Rusia' },
            wrong: [
              { text: 'Я еду в Россию', gloss: 'Voy a Rusia' },
              { text: 'Я говорю по-русски', gloss: 'Hablo ruso' },
            ],
          },
        ],
      },
      { who: 'partner', text: 'Как здорово! До встречи, Ана!', gloss: '¡Qué bonito! ¡Hasta luego, Ana!',
      alt: [
        { text: 'Здорово! До встречи, Ана!', gloss: '¡Qué bien! ¡Nos vemos, Ana!' },
      ] },
      {
        who: 'me',
        task: '¡Hasta luego!',
        correct: { text: 'До встречи!', gloss: '¡Hasta luego!' },
        wrong: [
          { text: 'Доброй ночи!', gloss: '¡Buenas noches!' },
          { text: 'Очень приятно!', gloss: '¡Mucho gusto!' },
        ],
        alt: [
          {
            task: '¡Nos vemos!',
            correct: { text: 'Увидимся!', gloss: '¡Nos vemos!' },
            wrong: [
              { text: 'Доброй ночи!', gloss: '¡Buenas noches!' },
              { text: 'Очень приятно!', gloss: '¡Mucho gusto!' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'd-despacio',
    title: 'Repita, por favor',
    scene: 'Luis habla demasiado rápido: usted pide que repita',
    partner: 'Луис',
    level: 2,
    turns: [
      { who: 'partner', text: 'Привет! Ты уже знаешь новый рынок? Он потрясающий, там продаётся всё и он рядом с площадью…', gloss: '¡Hola! ¿Ya conoces el mercado nuevo? Está increíble, vende de todo y está cerca de la plaza...',
      alt: [
        { text: 'Привет! Ты уже был на новом рынке? Он потрясающий, там продаётся всё, он рядом с площадью…', gloss: '¡Hola! ¿Ya fuiste al mercado nuevo? Es increíble, venden de todo, está cerca de la plaza...' },
      ] },
      {
        who: 'me',
        task: 'Perdón, no entiendo. Más despacio, por favor',
        correct: { text: 'Извините, я не понимаю. Медленнее, пожалуйста', gloss: 'Perdón, no entiendo. Más despacio, por favor' },
        wrong: [
          { text: 'Извините, у меня нет времени', gloss: 'Perdón, no tengo tiempo' },
          { text: 'Да, рынок потрясающий!', gloss: '¡Sí, el mercado es increíble!' },
        ],
        alt: [
          {
            task: 'Perdón, no entendí. ¿Puede repetir, por favor?',
            correct: { text: 'Простите, я не понял. Повторите, пожалуйста', gloss: 'Perdón, no entendí. ¿Puede repetir, por favor?' },
            wrong: [
              { text: 'Извините, у меня нет времени', gloss: 'Perdón, no tengo tiempo' },
              { text: 'Да, рынок потрясающий!', gloss: '¡Sí, el mercado es increíble!' },
            ],
          },
        ],
      },
      { who: 'partner', text: 'Конечно! Спрашиваю: ты уже знаешь… новый… рынок?', gloss: '¡Claro! Pregunto: ¿ya conoces... el mercado... nuevo?',
      alt: [
        { text: 'Конечно! Повторяю: ты уже знаешь… новый… рынок?', gloss: '¡Claro! Repito: ¿ya conoces... el mercado... nuevo?' },
      ] },
      {
        who: 'me',
        task: 'No, todavía no. ¿Está lejos?',
        correct: { text: 'Нет, ещё нет. Он далеко?', gloss: 'No, todavía no. ¿Está lejos?' },
        wrong: [
          { text: 'Да, я уже знаю рынок', gloss: 'Sí, ya conozco el mercado' },
          { text: 'Как добраться до рынка?', gloss: '¿Cómo llego al mercado?' },
        ],
        alt: [
          {
            task: 'No, aún no. ¿Está cerca?',
            correct: { text: 'Нет, пока нет. Он близко?', gloss: 'No, aún no. ¿Está cerca?' },
            wrong: [
              { text: 'Да, я уже знаю рынок', gloss: 'Sí, ya conozco el mercado' },
              { text: 'Как добраться до рынка?', gloss: '¿Cómo llego al mercado?' },
            ],
          },
        ],
      },
      { who: 'partner', text: 'Нет, он здесь, в двух кварталах. Пойдём вместе, если хочешь.', gloss: 'No, está aquí, a dos calles. Vamos juntos si quieres.',
      alt: [
        { text: 'Он здесь, в двух кварталах. Пойдём вместе, если хочешь.', gloss: 'Está aquí, a dos calles. Vamos juntos si quieres.' },
      ] },
      {
        who: 'me',
        task: '¡Gracias! Vamos',
        correct: { text: 'Спасибо! Пойдём', gloss: '¡Gracias! Vamos' },
        wrong: [
          { text: 'Спасибо! До свидания!', gloss: '¡Gracias! ¡Adiós!' },
          { text: 'Спасибо за кофе!', gloss: '¡Gracias por el café!' },
        ],
        alt: [
          {
            task: 'Gracias, con mucho gusto',
            correct: { text: 'Спасибо, с удовольствием', gloss: 'Gracias, con mucho gusto' },
            wrong: [
              { text: 'Спасибо! До свидания!', gloss: '¡Gracias! ¡Adiós!' },
              { text: 'Спасибо за кофе!', gloss: '¡Gracias por el café!' },
            ],
          },
        ],
      },
      { who: 'partner', text: 'Хорошо, пойдём! Мне тоже нужно купить фруктов.', gloss: '¡Vale, vamos! Yo también quiero comprar fruta.',
      alt: [
        { text: 'Хорошо, пойдём! Мне тоже нужны фрукты.', gloss: '¡Vale, vamos! Yo también necesito fruta.' },
      ] },
      {
        who: 'me',
        task: '¡Perfecto! ¿Y después un café?',
        correct: { text: 'Отлично! А после — кофе?', gloss: '¡Perfecto! ¿Y después un café?' },
        wrong: [
          { text: 'Кофе холодный', gloss: 'El café está frío' },
          { text: 'Я не хочу фрукты', gloss: 'No quiero fruta' },
        ],
        alt: [
          {
            task: '¡Genial! ¿Y luego tomamos un café?',
            correct: { text: 'Здорово! А потом выпьем кофе?', gloss: '¡Genial! ¿Y luego tomamos un café?' },
            wrong: [
              { text: 'Кофе холодный', gloss: 'El café está frío' },
              { text: 'Я не хочу фрукты', gloss: 'No quiero fruta' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'd-cafe',
    title: 'En el café',
    scene: 'Usted pide café al camarero',
    partner: 'Официант',
    level: 1,
    turns: [
      { who: 'partner', text: 'Добрый день! Что желаете?', gloss: '¡Buenos días! ¿Qué desea?',
      alt: [
        { text: 'Здравствуйте! Что вам заказать?', gloss: '¡Buenas! ¿Qué le pongo?' },
      ] },
      {
        who: 'me',
        task: 'Un café con leche, por favor',
        correct: { text: 'Кофе с молоком, пожалуйста', gloss: 'Un café con leche, por favor' },
        wrong: [
          { text: 'Кофе без молока', gloss: 'Un café sin leche' },
          { text: 'Я хочу съесть хлеб', gloss: 'Quiero comer un pan' },
        ],
        alt: [
          {
            task: 'Para mí, un café con leche, por favor',
            correct: { text: 'Для меня — кофе с молоком, пожалуйста', gloss: 'Para mí, un café con leche, por favor' },
            wrong: [
              { text: 'Кофе без молока', gloss: 'Un café sin leche' },
              { text: 'Я хочу съесть хлеб', gloss: 'Quiero comer un pan' },
            ],
          },
        ],
      },
      { who: 'partner', text: 'Что-нибудь ещё?', gloss: '¿Algo más?',
      alt: [
        { text: 'Хотите что-нибудь ещё?', gloss: '¿Quiere algo más?' },
      ] },
      {
        who: 'me',
        task: 'Una tostada. ¿Cuánto cuesta?',
        correct: { text: 'Тостада. Сколько это стоит?', gloss: 'Una tostada. ¿Cuánto cuesta?' },
        wrong: [
          { text: 'Столик у окна', gloss: 'Una mesa cerca de la ventana' },
          { text: 'Нет, спасибо', gloss: 'No, gracias' },
        ],
        alt: [
          {
            task: 'Una tostada. ¿Cuánto es?',
            correct: { text: 'Тостада. Сколько с меня (всего)?', gloss: 'Una tostada. ¿Cuánto es?' },
            wrong: [
              { text: 'Столик у окна', gloss: 'Una mesa cerca de la ventana' },
              { text: 'Нет, спасибо', gloss: 'No, gracias' },
            ],
          },
        ],
      },
      { who: 'partner', text: 'Тостада — пять песо.', gloss: 'La tostada son cinco pesos.',
      alt: [
        { text: 'Пять песо за тостаду.', gloss: 'Son cinco pesos por la tostada.' },
      ] },
      {
        who: 'me',
        task: 'Vale. Y agua, por favor',
        correct: { text: 'Хорошо. И воду, пожалуйста', gloss: 'Vale. Y agua, por favor' },
        wrong: [
          { text: 'Хорошо. И вода холодная', gloss: 'Vale. Y agua está fría' },
          { text: 'Я не хочу воду', gloss: 'No quiero agua' },
        ],
        alt: [
          {
            task: 'Vale. Y también agua, por favor',
            correct: { text: 'Хорошо. И тоже воду, пожалуйста', gloss: 'Vale. Y también agua, por favor' },
            wrong: [
              { text: 'Хорошо. И вода холодная', gloss: 'Vale. Y agua está fría' },
              { text: 'Я не хочу воду', gloss: 'No quiero agua' },
            ],
          },
        ],
      },
      { who: 'partner', text: 'Сейчас принесу. Приятного аппетита!', gloss: 'Ahora mismo. ¡Buen provecho!',
      alt: [
        { text: 'Мгновенно. Приятного аппетита!', gloss: 'Enseguida. ¡Que aproveche!' },
      ] },
      {
        who: 'me',
        task: '¡Gracias!',
        correct: { text: 'Спасибо!', gloss: '¡Gracias!' },
        wrong: [
          { text: 'Извините!', gloss: '¡Perdón!' },
          { text: 'Будь здоров! (за чихание или тост)', gloss: '¡Salud!' },
        ],
        alt: [
          {
            task: '¡Muchas gracias!',
            correct: { text: 'Большое спасибо!', gloss: '¡Muchas gracias!' },
            wrong: [
              { text: 'Извините!', gloss: '¡Perdón!' },
              { text: 'Будь здоров! (за чихание или тост)', gloss: '¡Salud!' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'd-calle',
    title: 'Cómo llegar',
    scene: 'Usted busca el mercado en una ciudad desconocida',
    partner: 'Прохожий',
    level: 1,
    turns: [
      { who: 'partner', text: 'Здравствуйте! Вам нужна помощь?', gloss: '¡Buenas! ¿Necesita ayuda?',
      alt: [
        { text: 'Добрый день! Вам помочь?', gloss: '¡Buenas tardes! ¿Le ayudo?' },
      ] },
      {
        who: 'me',
        task: 'Sí. ¿Dónde está el mercado?',
        correct: { text: 'Да. Где рынок?', gloss: 'Sí. ¿Dónde está el mercado?' },
        wrong: [
          { text: 'Да. Где туалет?', gloss: 'Sí. ¿Dónde está el baño?' },
          { text: 'Нет, я турист', gloss: 'No, soy turista' },
        ],
        alt: [
          {
            task: 'Sí, gracias. ¿Dónde está el mercado?',
            correct: { text: 'Да, спасибо. Где рынок?', gloss: 'Sí, gracias. ¿Dónde está el mercado?' },
            wrong: [
              { text: 'Да. Где туалет?', gloss: 'Sí. ¿Dónde está el baño?' },
              { text: 'Нет, я турист', gloss: 'No, soy turista' },
            ],
          },
        ],
      },
      { who: 'partner', text: 'Рынок близко. Всё прямо и потом направо.', gloss: 'El mercado está cerca. Todo recto y a la derecha.',
      alt: [
        { text: 'Это совсем близко. Идите прямо и потом направо.', gloss: 'Está muy cerca. Siga recto y luego a la derecha.' },
      ] },
      {
        who: 'me',
        task: '¿Y la farmacia, está lejos?',
        correct: { text: 'А аптека далеко?', gloss: '¿Y la farmacia, está lejos?' },
        wrong: [
          { text: 'Аптека большая?', gloss: '¿La farmacia es grande?' },
          { text: 'Аптека открыта?', gloss: '¿La farmacia está abierta?' },
        ],
        alt: [
          {
            task: '¿Está lejos la farmacia?',
            correct: { text: 'Аптека далеко?', gloss: '¿Está lejos la farmacia?' },
            wrong: [
              { text: 'Аптека большая?', gloss: '¿La farmacia es grande?' },
              { text: 'Аптека открыта?', gloss: '¿La farmacia está abierta?' },
            ],
          },
        ],
      },
      { who: 'partner', text: 'Нет, пять минут пешком.', gloss: 'No, cinco minutos a pie.',
      alt: [
        { text: 'Нет, пять минут ходьбы.', gloss: 'No, cinco minutos caminando.' },
      ] },
      {
        who: 'me',
        task: 'Muchas gracias',
        correct: { text: 'Большое спасибо', gloss: 'Muchas gracias' },
        wrong: [
          { text: 'Не за что', gloss: 'De nada' },
          { text: 'Мне жаль', gloss: 'Lo siento' },
        ],
        alt: [
          {
            task: 'Gracias, muy amable',
            correct: { text: 'Спасибо, очень любезно', gloss: 'Gracias, muy amable' },
            wrong: [
              { text: 'Не за что', gloss: 'De nada' },
              { text: 'Мне жаль', gloss: 'Lo siento' },
            ],
          },
        ],
      },
      { who: 'partner', text: 'Не за что! Хорошего дня!', gloss: '¡De nada! ¡Buen día!',
      alt: [
        { text: 'Не стоит благодарности! Хорошего дня!', gloss: '¡No hay de qué! ¡Que tenga buen día!' },
      ] },
      {
        who: 'me',
        task: '¡Igualmente!',
        correct: { text: 'И вам того же!', gloss: '¡Igualmente!' },
        wrong: [
          { text: 'Приятного аппетита!', gloss: '¡Buen provecho!' },
          { text: 'Извините!', gloss: '¡Perdón!' },
        ],
        alt: [
          {
            task: '¡Usted también! ¡Buen día!',
            correct: { text: 'И вы тоже! Хорошего дня!', gloss: '¡Usted también! ¡Buen día!' },
            wrong: [
              { text: 'Приятного аппетита!', gloss: '¡Buen provecho!' },
              { text: 'Извините!', gloss: '¡Perdón!' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'd-taxi',
    title: 'En el taxi',
    scene: 'Usted toma un taxi al hotel',
    partner: 'Водитель',
    level: 1,
    turns: [
      { who: 'partner', text: 'Здравствуйте! Куда едем?', gloss: '¡Buenas! ¿A dónde vamos?',
      alt: [
        { text: 'Здравствуйте! Куда вас отвезти?', gloss: '¡Buenas! ¿A dónde le llevo?' },
      ] },
      {
        who: 'me',
        task: 'Al hotel Azteca, por favor',
        correct: { text: 'К отелю «Ацтека», пожалуйста', gloss: 'Al hotel Azteca, por favor' },
        wrong: [
          { text: 'Где отель «Ацтека»?', gloss: '¿Dónde está el hotel Azteca?' },
          { text: 'Я из отеля «Ацтека»', gloss: 'Vengo del hotel Azteca' },
        ],
        alt: [
          {
            task: 'Voy al hotel Azteca, por favor',
            correct: { text: 'В отель «Ацтека», пожалуйста', gloss: 'Voy al hotel Azteca, por favor' },
            wrong: [
              { text: 'Где отель «Ацтека»?', gloss: '¿Dónde está el hotel Azteca?' },
              { text: 'Я из отеля «Ацтека»', gloss: 'Vengo del hotel Azteca' },
            ],
          },
        ],
      },
      { who: 'partner', text: 'Хорошо. Минут двадцать — улица забита.', gloss: 'Vale. Son unos veinte minutos, la calle está llena.',
      alt: [
        { text: 'Хорошо. Минут двадцать — большие пробки.', gloss: 'Vale. Son como veinte minutos, hay mucho tráfico.' },
      ] },
      {
        who: 'me',
        task: 'Vale. ¿Cuánto cuesta?',
        correct: { text: 'Хорошо. Сколько это стоит?', gloss: 'Vale. ¿Cuánto cuesta?' },
        wrong: [
          { text: 'Это двадцать песо', gloss: 'Son veinte pesos' },
          { text: 'Улица полная?', gloss: '¿La calle está llena?' },
        ],
        alt: [
          {
            task: 'Vale. ¿Cuánto es?',
            correct: { text: 'Хорошо. Сколько с меня?', gloss: 'Vale. ¿Cuánto es?' },
            wrong: [
              { text: 'Это двадцать песо', gloss: 'Son veinte pesos' },
              { text: 'Улица полная?', gloss: '¿La calle está llena?' },
            ],
          },
        ],
      },
      { who: 'partner', text: 'Около двухсот песо.', gloss: 'Unos doscientos pesos.',
      alt: [
        { text: 'Приблизительно двести песо.', gloss: 'Como doscientos pesos.' },
      ] },
      {
        who: 'me',
        task: 'Vale. Pare aquí, por favor',
        correct: { text: 'Хорошо. Остановитесь здесь, пожалуйста', gloss: 'Vale. Pare aquí, por favor' },
        wrong: [
          { text: 'Остановитесь в отеле, пожалуйста', gloss: 'Pare en el hotel, por favor' },
          { text: 'Отель дорогой?', gloss: '¿El hotel es caro?' },
        ],
        alt: [
          {
            task: 'Vale. ¿Puede parar aquí?',
            correct: { text: 'Хорошо. Можете остановиться здесь?', gloss: 'Vale. ¿Puede parar aquí?' },
            wrong: [
              { text: 'Остановитесь в отеле, пожалуйста', gloss: 'Pare en el hotel, por favor' },
              { text: 'Отель дорогой?', gloss: '¿El hotel es caro?' },
            ],
          },
        ],
      },
      { who: 'partner', text: 'Мы на месте. Двести песо, пожалуйста.', gloss: 'Aquí está. Doscientos pesos, por favor.',
      alt: [
        { text: 'Мы приехали. Двести песо, пожалуйста.', gloss: 'Ya llegamos. Son doscientos pesos, por favor.' },
      ] },
      {
        who: 'me',
        task: 'Tome. ¡Gracias!',
        correct: { text: 'Держите. Спасибо!', gloss: 'Tome. ¡Gracias!' },
        wrong: [
          { text: 'Сколько с меня?', gloss: '¿Cuánto es?' },
          { text: 'Не за что', gloss: 'De nada' },
        ],
        alt: [
          {
            task: 'Aquí tiene. ¡Muchas gracias!',
            correct: { text: 'Вот, пожалуйста. Спасибо большое!', gloss: 'Aquí tiene. ¡Muchas gracias!' },
            wrong: [
              { text: 'Сколько с меня?', gloss: '¿Cuánto es?' },
              { text: 'Не за что', gloss: 'De nada' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'd-tienda',
    title: 'En el mercado',
    scene: 'Usted compra frutas al vendedor',
    partner: 'Продавец',
    level: 1,
    turns: [
      { who: 'partner', text: 'Здравствуйте! Что хотите?', gloss: '¡Hola! ¿Qué quiere?',
      alt: [
        { text: 'Здравствуйте! Что вам дать (что взять)?', gloss: '¡Buenas! ¿Qué le doy?' },
      ] },
      {
        who: 'me',
        task: 'Quiero mangos, por favor',
        correct: { text: 'Я хочу манго, пожалуйста', gloss: 'Quiero mangos, por favor' },
        wrong: [
          { text: 'Я хочу на рынок', gloss: 'Quiero ir al mercado' },
          { text: 'У меня есть манго', gloss: 'Tengo un mango' },
        ],
        alt: [
          {
            task: 'Me da mangos, por favor',
            correct: { text: 'Дайте мне манго, пожалуйста', gloss: 'Me da mangos, por favor' },
            wrong: [
              { text: 'Я хочу на рынок', gloss: 'Quiero ir al mercado' },
              { text: 'У меня есть манго', gloss: 'Tengo un mango' },
            ],
          },
        ],
      },
      { who: 'partner', text: 'Сколько манго?', gloss: '¿Cuántos mangos?',
      alt: [
        { text: 'Сколько манго хотите?', gloss: '¿Cuántos mangos quiere?' },
      ] },
      {
        who: 'me',
        task: 'Cuatro. ¿Cuánto cuestan?',
        correct: { text: 'Четыре. Сколько они стоят?', gloss: 'Cuatro. ¿Cuánto cuestan?' },
        wrong: [
          { text: 'Четыре. Сколько у вас их?', gloss: 'Cuatro. ¿Cuántos tiene?' },
          { text: 'Три. Как вы себя чувствуете?', gloss: 'Tres. ¿Cómo está usted?' },
        ],
        alt: [
          {
            task: 'Cuatro. ¿Cuánto es?',
            correct: { text: 'Четыре. Сколько всего (с меня)?', gloss: 'Cuatro. ¿Cuánto es?' },
            wrong: [
              { text: 'Четыре. Сколько у вас их?', gloss: 'Cuatro. ¿Cuántos tiene?' },
              { text: 'Три. Как вы себя чувствуете?', gloss: 'Tres. ¿Cómo está usted?' },
            ],
          },
        ],
      },
      { who: 'partner', text: 'Десять песо.', gloss: 'Son diez pesos.',
      alt: [
        { text: 'Десять песо за четыре.', gloss: 'Diez pesos por los cuatro.' },
      ] },
      {
        who: 'me',
        task: 'Vale. Y pan, por favor',
        correct: { text: 'Хорошо. И хлеб, пожалуйста', gloss: 'Vale. Y pan, por favor' },
        wrong: [
          { text: 'Хорошо. Хлеб здесь', gloss: 'Vale. El pan está aquí' },
          { text: 'Я не хочу хлеб', gloss: 'No quiero pan' },
        ],
        alt: [
          {
            task: 'Vale. Y también pan, por favor',
            correct: { text: 'Хорошо. И тоже хлеб, пожалуйста', gloss: 'Vale. Y también pan, por favor' },
            wrong: [
              { text: 'Хорошо. Хлеб здесь', gloss: 'Vale. El pan está aquí' },
              { text: 'Я не хочу хлеб', gloss: 'No quiero pan' },
            ],
          },
        ],
      },
      { who: 'partner', text: 'Что-нибудь ещё?', gloss: '¿Algo más?',
      alt: [
        { text: 'Хотите что-нибудь ещё?', gloss: '¿Quiere algo más?' },
      ] },
      {
        who: 'me',
        task: 'No, esto es todo. ¡Gracias!',
        correct: { text: 'Нет, это всё. Спасибо!', gloss: 'No, esto es todo. ¡Gracias!' },
        wrong: [
          { text: 'Да, я хочу ещё', gloss: 'Sí, quiero más' },
          { text: 'Где это?', gloss: '¿Dónde está?' },
        ],
        alt: [
          {
            task: 'No, ya está. ¡Gracias!',
            correct: { text: 'Нет, уже всё (достаточно). Спасибо!', gloss: 'No, ya está. ¡Gracias!' },
            wrong: [
              { text: 'Да, я хочу ещё', gloss: 'Sí, quiero más' },
              { text: 'Где это?', gloss: '¿Dónde está?' },
            ],
          },
        ],
      },
    ],
  },
  // ---------- Выживание: более длинные ситуации ----------
  {
    id: 'd-restaurante',
    title: 'En el restaurante',
    scene: 'Usted cena en un restaurante: pedido y cuenta',
    partner: 'Официант',
    level: 2,
    turns: [
      { who: 'partner', text: 'Добрый вечер! Столик на двоих?', gloss: '¡Buenas noches! ¿Una mesa para dos?',
      alt: [
        { text: 'Добрый вечер! Столик на две персоны?', gloss: '¡Buenas noches! ¿Mesa para dos personas?' },
      ] },
      {
        who: 'me',
        task: 'Sí, para dos, por favor',
        correct: { text: 'Да, на двоих, пожалуйста', gloss: 'Sí, para dos, por favor' },
        wrong: [
          { text: 'Нет, я один', gloss: 'No, soy solo uno' },
          { text: 'Да, на завтра', gloss: 'Sí, para mañana' },
        ],
        alt: [
          {
            task: 'Sí, una mesa para dos, por favor',
            correct: { text: 'Да, столик на двоих, пожалуйста', gloss: 'Sí, una mesa para dos, por favor' },
            wrong: [
              { text: 'Нет, я один', gloss: 'No, soy solo uno' },
              { text: 'Да, на завтра', gloss: 'Sí, para mañana' },
            ],
          },
        ],
      },
      { who: 'partner', text: 'Вот меню. Что будете брать?', gloss: 'Aquí tienen el menú. ¿Qué van a tomar?',
      alt: [
        { text: 'Вот меню. Что будете есть?', gloss: 'Aquí tienen el menú. ¿Qué van a comer?' },
      ] },
      {
        who: 'me',
        task: 'Quiero pollo con arroz y una limonada',
        correct: { text: 'Я хочу курицу с рисом и лимонад', gloss: 'Quiero pollo con arroz y una limonada' },
        wrong: [
          { text: 'У вас есть курица с рисом?', gloss: '¿Tienen pollo con arroz?' },
          { text: 'Я хочу посмотреть меню', gloss: 'Quiero ver el menú' },
        ],
        alt: [
          {
            task: 'Para mí, pollo con arroz y una limonada',
            correct: { text: 'Для меня — курица с рисом и лимонад', gloss: 'Para mí, pollo con arroz y una limonada' },
            wrong: [
              { text: 'У вас есть курица с рисом?', gloss: '¿Tienen pollo con arroz?' },
              { text: 'Я хочу посмотреть меню', gloss: 'Quiero ver el menú' },
            ],
          },
        ],
      },
      { who: 'partner', text: 'Отлично. Что-нибудь на десерт?', gloss: 'Muy bien. ¿Algo de postre?',
      alt: [
        { text: 'Отлично. Хотите десерт?', gloss: 'Muy bien. ¿Quieren postre?' },
      ] },
      {
        who: 'me',
        task: 'Gracias, nada más. La cuenta, por favor',
        correct: { text: 'Спасибо, ничего больше. Счёт, пожалуйста', gloss: 'Gracias, nada más. La cuenta, por favor' },
        wrong: [
          { text: 'Да, я хочу десерт', gloss: 'Sí, quiero un postre' },
          { text: 'Сколько стоит десерт?', gloss: '¿Cuánto cuesta el postre?' },
        ],
        alt: [
          {
            task: 'Gracias, eso es todo. La cuenta, por favor',
            correct: { text: 'Спасибо, это всё. Счёт, пожалуйста', gloss: 'Gracias, eso es todo. La cuenta, por favor' },
            wrong: [
              { text: 'Да, я хочу десерт', gloss: 'Sí, quiero un postre' },
              { text: 'Сколько стоит десерт?', gloss: '¿Cuánto cuesta el postre?' },
            ],
          },
        ],
      },
      { who: 'partner', text: 'Четыреста песо.', gloss: 'Son cuatrocientos pesos.',
      alt: [
        { text: 'Счёт — четыреста песо.', gloss: 'La cuenta son cuatrocientos pesos.' },
      ] },
      {
        who: 'me',
        task: 'Aquí tiene. ¡Muy rico, gracias!',
        correct: { text: 'Вот. Очень вкусно, спасибо!', gloss: 'Aquí tiene. ¡Muy rico, gracias!' },
        wrong: [
          { text: 'Где еда?', gloss: '¿Dónde está la comida?' },
          { text: 'Счёт маленький', gloss: 'La cuenta es pequeña' },
        ],
        alt: [
          {
            task: 'Tome. Estaba muy rico, ¡gracias!',
            correct: { text: 'Держите. Было очень вкусно, спасибо!', gloss: 'Tome. Estaba muy rico, ¡gracias!' },
            wrong: [
              { text: 'Где еда?', gloss: '¿Dónde está la comida?' },
              { text: 'Счёт маленький', gloss: 'La cuenta es pequeña' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'd-hotel',
    title: 'En el hotel',
    scene: 'Registro en el hotel: habitación, llave, desayuno',
    partner: 'Администратор',
    level: 2,
    turns: [
      { who: 'partner', text: 'Добрый день! У вас есть бронь?', gloss: '¡Buenas tardes! ¿Tiene una reservación?',
      alt: [
        { text: 'Вы бронировали номер?', gloss: '¿Reservó usted una habitación?' },
      ] },
      {
        who: 'me',
        task: 'Sí, a nombre de Ivanov, dos noches',
        correct: { text: 'Да, на имя Иванов, на две ночи', gloss: 'Sí, a nombre de Ivanov, dos noches' },
        wrong: [
          { text: 'Да, у меня два чемодана', gloss: 'Sí, tengo dos maletas' },
          { text: 'Нет, я в отпуске', gloss: 'No, estoy de vacaciones' },
        ],
        alt: [
          {
            task: 'Sí, tengo reserva a nombre de Ivanov, dos noches',
            correct: { text: 'Да, у меня бронь на имя Иванов, две ночи', gloss: 'Sí, tengo reserva a nombre de Ivanov, dos noches' },
            wrong: [
              { text: 'Да, у меня два чемодана', gloss: 'Sí, tengo dos maletas' },
              { text: 'Нет, я в отпуске', gloss: 'No, estoy de vacaciones' },
            ],
          },
        ],
      },
      { who: 'partner', text: 'Отлично. Ваш номер — 210, вот ключ.', gloss: 'Perfecto. Su habitación es la 210, aquí tiene la llave.',
      alt: [
        { text: 'Отлично. Номер 210 — ваш. Вот ключ.', gloss: 'Perfecto. La habitación 210 es suya. Aquí tiene la llave.' },
      ] },
      {
        who: 'me',
        task: 'Gracias. ¿El desayuno está incluido?',
        correct: { text: 'Спасибо. Завтрак включён?', gloss: 'Gracias. ¿El desayuno está incluido?' },
        wrong: [
          { text: 'Где завтрак?', gloss: '¿Dónde está el desayuno?' },
          { text: 'Мне нужны два ключа', gloss: 'Quiero dos llaves' },
        ],
        alt: [
          {
            task: 'Gracias. ¿Está incluido el desayuno?',
            correct: { text: 'Спасибо. А завтрак входит?', gloss: 'Gracias. ¿Está incluido el desayuno?' },
            wrong: [
              { text: 'Где завтрак?', gloss: '¿Dónde está el desayuno?' },
              { text: 'Мне нужны два ключа', gloss: 'Quiero dos llaves' },
            ],
          },
        ],
      },
      { who: 'partner', text: 'Да, включён — с семи до десяти, в столовой.', gloss: 'Sí, está incluido, de siete a diez en el comedor.',
      alt: [
        { text: 'Да, включён. С семи до десяти, в столовой.', gloss: 'Sí, está incluido. Es de siete a diez, en el comedor.' },
      ] },
      {
        who: 'me',
        task: 'Perfecto. ¿Y a qué hora es la salida?',
        correct: { text: 'Отлично. А во сколько выезд?', gloss: 'Perfecto. ¿Y a qué hora es la salida?' },
        wrong: [
          { text: 'Во сколько приходит автобус?', gloss: '¿A qué hora llega el autobús?' },
          { text: 'Выход далеко?', gloss: '¿La salida está lejos?' },
        ],
        alt: [
          {
            task: 'Perfecto. ¿Y cuándo es la salida?',
            correct: { text: 'Отлично. Когда выезд?', gloss: 'Perfecto. ¿Y cuándo es la salida?' },
            wrong: [
              { text: 'Во сколько приходит автобус?', gloss: '¿A qué hora llega el autobús?' },
              { text: 'Выход далеко?', gloss: '¿La salida está lejos?' },
            ],
          },
        ],
      },
      { who: 'partner', text: 'В одиннадцать. Хорошего отдыха!', gloss: 'A las once. ¡Que descansen!',
      alt: [
        { text: 'В одиннадцать утра. Хорошего отдыха!', gloss: 'A las once de la mañana. ¡Que descansen!' },
      ] },
      {
        who: 'me',
        task: 'Gracias, ¡buenas noches!',
        correct: { text: 'Спасибо, доброй ночи!', gloss: 'Gracias, ¡buenas noches!' },
        wrong: [
          { text: 'Приятного аппетита!', gloss: '¡Buen provecho!' },
          { text: 'До завтрака!', gloss: '¡Hasta el desayuno!' },
        ],
        alt: [
          {
            task: 'Muchas gracias, ¡buenas noches!',
            correct: { text: 'Большое спасибо, доброй ночи!', gloss: 'Muchas gracias, ¡buenas noches!' },
            wrong: [
              { text: 'Приятного аппетита!', gloss: '¡Buen provecho!' },
              { text: 'До завтрака!', gloss: '¡Hasta el desayuno!' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'd-farmacia',
    title: 'En la farmacia',
    scene: 'Le duele la cabeza: pide algo en la farmacia',
    partner: 'Фармацевт',
    level: 2,
    turns: [
      { who: 'partner', text: 'Здравствуйте! Чем могу помочь?', gloss: '¡Buenas! ¿En qué le puedo ayudar?',
      alt: [
        { text: 'Здравствуйте! Что вам нужно?', gloss: '¡Buenas! ¿Qué necesita?' },
      ] },
      {
        who: 'me',
        task: 'Me duele la cabeza. Algo para el dolor, por favor',
        correct: { text: 'У меня болит голова. Что-нибудь от боли, пожалуйста', gloss: 'Me duele la cabeza. Algo para el dolor, por favor' },
        wrong: [
          { text: 'У вас болит голова?', gloss: '¿Le duele la cabeza?' },
          { text: 'У меня болит ступня', gloss: 'Me duele el pie' },
        ],
        alt: [
          {
            task: 'Tengo dolor de cabeza. Algo para el dolor, por favor',
            correct: { text: 'У меня головная боль. Что-нибудь от боли, пожалуйста', gloss: 'Tengo dolor de cabeza. Algo para el dolor, por favor' },
            wrong: [
              { text: 'У вас болит голова?', gloss: '¿Le duele la cabeza?' },
              { text: 'У меня болит ступня', gloss: 'Me duele el pie' },
            ],
          },
        ],
      },
      { who: 'partner', text: 'Как давно болит?', gloss: '¿Desde cuándo le duele?',
      alt: [
        { text: 'Как давно у вас боль?', gloss: '¿Desde cuándo tiene el dolor?' },
      ] },
      {
        who: 'me',
        task: 'Desde ayer, en la noche',
        correct: { text: 'Со вчера, ночью', gloss: 'Desde ayer, en la noche' },
        wrong: [
          { text: 'С семи утра', gloss: 'Desde las siete de la mañana' },
          { text: 'Как давно вы принимаете лекарство?', gloss: '¿Desde cuándo toma medicina?' },
        ],
        alt: [
          {
            task: 'Desde ayer por la noche',
            correct: { text: 'Со вчера вечером', gloss: 'Desde ayer por la noche' },
            wrong: [
              { text: 'С семи утра', gloss: 'Desde las siete de la mañana' },
              { text: 'Как давно вы принимаете лекарство?', gloss: '¿Desde cuándo toma medicina?' },
            ],
          },
        ],
      },
      { who: 'partner', text: 'Есть такие таблетки. Принимайте по одной каждые восемь часов.', gloss: 'Tengo estas pastillas. Tome una cada ocho horas.',
      alt: [
        { text: 'Могу дать вам эти таблетки. Принимайте по одной каждые восемь часов.', gloss: 'Le puedo dar estas pastillas. Tome una cada ocho horas.' },
      ] },
      {
        who: 'me',
        task: 'Vale. ¿Y hay algo para la tos?',
        correct: { text: 'Хорошо. А есть что-нибудь от кашля?', gloss: 'Vale. ¿Y hay algo para la tos?' },
        wrong: [
          { text: 'Мне нужны двадцать таблеток', gloss: 'Quiero veinte pastillas' },
          { text: 'Я не принимаю лекарства', gloss: 'No tomo medicina' },
        ],
        alt: [
          {
            task: 'Vale. ¿Tiene algo para la tos?',
            correct: { text: 'Хорошо. У вас есть что-нибудь от кашля?', gloss: 'Vale. ¿Tiene algo para la tos?' },
            wrong: [
              { text: 'Мне нужны двадцать таблеток', gloss: 'Quiero veinte pastillas' },
              { text: 'Я не принимаю лекарства', gloss: 'No tomo medicina' },
            ],
          },
        ],
      },
      { who: 'partner', text: 'Да, вот. Сироп от кашля — тридцать песо.', gloss: 'Sí, aquí tiene. Jarabe para la tos, treinta pesos.',
      alt: [
        { text: 'Да, есть сироп от кашля. Тридцать песо.', gloss: 'Sí, tengo jarabe para la tos. Son treinta pesos.' },
      ] },
      {
        who: 'me',
        task: 'Me llevo los dos. ¡Gracias!',
        correct: { text: 'Возьму оба. Спасибо!', gloss: 'Me llevo los dos. ¡Gracias!' },
        wrong: [
          { text: 'Только сироп, спасибо', gloss: 'Solo el jarabe, gracias' },
          { text: 'Сколько стоит всё вместе?', gloss: '¿Cuánto cuesta todo?' },
        ],
        alt: [
          {
            task: 'Me llevo ambos. ¡Gracias!',
            correct: { text: 'Беру оба. Спасибо!', gloss: 'Me llevo ambos. ¡Gracias!' },
            wrong: [
              { text: 'Только сироп, спасибо', gloss: 'Solo el jarabe, gracias' },
              { text: 'Сколько стоит всё вместе?', gloss: '¿Cuánto cuesta todo?' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'd-ropa',
    title: 'En la tienda de ropa',
    scene: 'Usted elige una camisa en la tienda',
    partner: 'Продавщица',
    level: 2,
    turns: [
      { who: 'partner', text: 'Заходите! Могу вам чем-то помочь?', gloss: '¡Pase! ¿Puedo ayudarle en algo?',
      alt: [
        { text: 'Заходите! Ищете что-то особенное?', gloss: '¡Pase! ¿Busca algo en especial?' },
      ] },
      {
        who: 'me',
        task: 'Sí, busco una camisa. ¿Tiene talla M?',
        correct: { text: 'Да, я ищу рубашку. Есть размер М?', gloss: 'Sí, busco una camisa. ¿Tiene talla M?' },
        wrong: [
          { text: 'Я ищу магазин', gloss: 'Busco una tienda' },
          { text: 'Рубашка для меня?', gloss: '¿La camisa es para mí?' },
        ],
        alt: [
          {
            task: 'Sí, necesito una camisa de talla M',
            correct: { text: 'Да, нужна рубашка размера М', gloss: 'Sí, necesito una camisa de talla M' },
            wrong: [
              { text: 'Я ищу магазин', gloss: 'Busco una tienda' },
              { text: 'Рубашка для меня?', gloss: '¿La camisa es para mí?' },
            ],
          },
        ],
      },
      { who: 'partner', text: 'Да, здесь есть рубашки всех размеров. Какой цвет хотите?', gloss: 'Sí, aquí hay camisas de todas las tallas. ¿Qué color quiere?',
      alt: [
        { text: 'Да, у нас есть рубашки всех размеров. Какой цвет предпочитаете?', gloss: 'Sí, tenemos camisas de todas las tallas. ¿Qué color prefiere?' },
      ] },
      {
        who: 'me',
        task: 'Azul, por favor',
        correct: { text: 'Синюю, пожалуйста', gloss: 'Azul, por favor' },
        wrong: [
          { text: 'Нет, спасибо', gloss: 'No, gracias' },
          { text: 'Я хочу две рубашки', gloss: 'Quiero dos camisas' },
        ],
        alt: [
          {
            task: 'Azul, si tienen',
            correct: { text: 'Синюю, если есть', gloss: 'Azul, si tienen' },
            wrong: [
              { text: 'Нет, спасибо', gloss: 'No, gracias' },
              { text: 'Я хочу две рубашки', gloss: 'Quiero dos camisas' },
            ],
          },
        ],
      },
      { who: 'partner', text: 'Вот. Хотите примерить?', gloss: 'Aquí tiene. ¿Quiere probársela?',
      alt: [
        { text: 'Вот. Хотите её примерить?', gloss: 'Aquí tiene. ¿La quiere probar?' },
      ] },
      {
        who: 'me',
        task: 'Sí. ¿Dónde está el probador?',
        correct: { text: 'Да. Где примерочная?', gloss: 'Sí. ¿Dónde está el probador?' },
        wrong: [
          { text: 'Рубашка синяя?', gloss: '¿La camisa es azul?' },
          { text: 'Где рубашка?', gloss: '¿Dónde está la camisa?' },
        ],
        alt: [
          {
            task: 'Sí. ¿Y dónde está el probador?',
            correct: { text: 'Да. А где примерочная?', gloss: 'Sí. ¿Y dónde está el probador?' },
            wrong: [
              { text: 'Рубашка синяя?', gloss: '¿La camisa es azul?' },
              { text: 'Где рубашка?', gloss: '¿Dónde está la camisa?' },
            ],
          },
        ],
      },
      { who: 'partner', text: 'Там, в углу… Как вам сидит?', gloss: 'Allí, en la esquina... ¿Cómo le queda?',
      alt: [
        { text: 'Там, в углу… Вам хорошо сидит?', gloss: 'Allí, en la esquina... ¿Le queda bien?' },
      ] },
      {
        who: 'me',
        task: '¡Muy bien! ¿Cuánto cuesta?',
        correct: { text: 'Очень хорошо! Сколько стоит?', gloss: '¡Muy bien! ¿Cuánto cuesta?' },
        wrong: [
          { text: 'Где примерочная?', gloss: '¿Dónde está el probador?' },
          { text: 'Рубашка синяя', gloss: 'La camisa es azul' },
        ],
        alt: [
          {
            task: '¡Me queda muy bien! ¿Cuánto es?',
            correct: { text: 'Сидит очень хорошо! Сколько с меня?', gloss: '¡Me queda muy bien! ¿Cuánto es?' },
            wrong: [
              { text: 'Где примерочная?', gloss: '¿Dónde está el probador?' },
              { text: 'Рубашка синяя', gloss: 'La camisa es azul' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'd-bus',
    title: 'En la estación de autobuses',
    scene: 'Usted compra un boleto de autobús',
    partner: 'Кассир',
    level: 2,
    turns: [
      { who: 'partner', text: 'Здравствуйте! Куда едете?', gloss: '¡Buenas! ¿A dónde viaja?',
      alt: [
        { text: 'Здравствуйте! Куда направляетесь?', gloss: '¡Buenas! ¿A dónde va?' },
      ] },
      {
        who: 'me',
        task: 'A Oaxaca, mañana por la mañana',
        correct: { text: 'В Оахаку, завтра утром', gloss: 'A Oaxaca, mañana por la mañana' },
        wrong: [
          { text: 'Я из Оахаки', gloss: 'Vengo de Oaxaca' },
          { text: 'Этот автобус идёт в Оахаку?', gloss: '¿Este autobús va a Oaxaca?' },
        ],
        alt: [
          {
            task: 'Un boleto a Oaxaca para mañana por la mañana',
            correct: { text: 'Один билет в Оахаку на завтра, утро', gloss: 'Un boleto a Oaxaca para mañana por la mañana' },
            wrong: [
              { text: 'Я из Оахаки', gloss: 'Vengo de Oaxaca' },
              { text: 'Этот автобус идёт в Оахаку?', gloss: '¿Este autobús va a Oaxaca?' },
            ],
          },
        ],
      },
      { who: 'partner', text: 'Есть рейс в семь и в десять. Какой хотите?', gloss: 'Hay uno a las siete y otro a las diez. ¿Cuál quiere?',
      alt: [
        { text: 'Есть рейс в семь и в десять. Какой предпочитаете?', gloss: 'Tengo uno a las siete y otro a las diez. ¿Cuál prefiere?' },
      ] },
      {
        who: 'me',
        task: 'El de las siete. ¿Cuánto cuesta el boleto?',
        correct: { text: 'В семь. Сколько стоит билет?', gloss: 'El de las siete. ¿Cuánto cuesta el boleto?' },
        wrong: [
          { text: 'Билет стоит двести песо', gloss: 'El boleto cuesta doscientos pesos' },
          { text: 'Автобус большой?', gloss: '¿El autobús es grande?' },
        ],
        alt: [
          {
            task: 'El de las siete. ¿A cuánto el boleto?',
            correct: { text: 'В семь. По чём билет?', gloss: 'El de las siete. ¿A cuánto el boleto?' },
            wrong: [
              { text: 'Билет стоит двести песо', gloss: 'El boleto cuesta doscientos pesos' },
              { text: 'Автобус большой?', gloss: '¿El autobús es grande?' },
            ],
          },
        ],
      },
      { who: 'partner', text: 'Двести песо. У окна или у прохода?', gloss: 'Doscientos pesos. ¿Ventanilla o pasillo?',
      alt: [
        { text: 'Двести песо. Предпочитаете у окна или у прохода?', gloss: 'Doscientos pesos. ¿Prefiere ventanilla o pasillo?' },
      ] },
      {
        who: 'me',
        task: 'Ventanilla, por favor',
        correct: { text: 'У окна, пожалуйста', gloss: 'Ventanilla, por favor' },
        wrong: [
          { text: 'Окно открыто', gloss: 'La ventana está abierta' },
          { text: 'Нет, на сиденье', gloss: 'No, en el asiento' },
        ],
        alt: [
          {
            task: 'En ventanilla, si es posible',
            correct: { text: 'У окна, если можно', gloss: 'En ventanilla, si es posible' },
            wrong: [
              { text: 'Окно открыто', gloss: 'La ventana está abierta' },
              { text: 'Нет, на сиденье', gloss: 'No, en el asiento' },
            ],
          },
        ],
      },
      { who: 'partner', text: 'Вот ваш билет. Отправление с платформы пять.', gloss: 'Aquí tiene su boleto. Sale del andén cinco.',
      alt: [
        { text: 'Ваш билет. Автобус отправляется с платформы пять.', gloss: 'Su boleto. El autobús sale del andén cinco.' },
      ] },
      {
        who: 'me',
        task: 'Gracias. ¿El autobús llega a tiempo?',
        correct: { text: 'Спасибо! А автобус приходит вовремя?', gloss: 'Gracias. ¿El autobús llega a tiempo?' },
        wrong: [
          { text: 'Куда приходит автобус?', gloss: '¿Dónde llega el autobús?' },
          { text: 'Платформа далеко?', gloss: '¿El andén está lejos?' },
        ],
        alt: [
          {
            task: 'Gracias. ¿Sale a tiempo?',
            correct: { text: 'Спасибо! Отправляется вовремя?', gloss: 'Gracias. ¿Sale a tiempo?' },
            wrong: [
              { text: 'Куда приходит автобус?', gloss: '¿Dónde llega el autobús?' },
              { text: 'Платформа далеко?', gloss: '¿El andén está lejos?' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'd-perdido',
    title: 'El teléfono perdido',
    scene: 'No encuentra su teléfono y pide ayuda en la recepción',
    partner: 'Администратор',
    level: 3,
    turns: [
      { who: 'partner', text: 'Добрый вечер! Чем могу вам помочь?', gloss: '¡Buenas noches! ¿En qué puedo ayudarle?',
      alt: [
        { text: 'Добрый вечер! Могу вам чем-то помочь?', gloss: '¡Buenas noches! ¿Puedo ayudarle en algo?' },
      ] },
      {
        who: 'me',
        task: 'Disculpe, no encuentro mi teléfono',
        correct: { text: 'Извините, я не нахожу мой телефон', gloss: 'Disculpe, no encuentro mi teléfono' },
        wrong: [
          { text: 'Где мой ключ?', gloss: '¿Dónde está mi llave?' },
          { text: 'Мой телефон выключен', gloss: 'Mi teléfono está apagado' },
        ],
        alt: [
          {
            task: 'Perdón, perdí mi teléfono',
            correct: { text: 'Простите, я потерял телефон', gloss: 'Perdón, perdí mi teléfono' },
            wrong: [
              { text: 'Где мой ключ?', gloss: '¿Dónde está mi llave?' },
              { text: 'Мой телефон выключен', gloss: 'Mi teléfono está apagado' },
            ],
          },
        ],
      },
      { who: 'partner', text: 'Думаете, вы оставили его здесь, в отеле?', gloss: '¿Cree que lo dejó aquí, en el hotel?',
      alt: [
        { text: 'Может, он остался у вас здесь, в отеле?', gloss: '¿Se le quedó aquí, en el hotel?' },
      ] },
      {
        who: 'me',
        task: 'Creo que en el restaurante del hotel',
        correct: { text: 'Думаю, в ресторане отеля', gloss: 'Creo que en el restaurante del hotel' },
        wrong: [
          { text: 'Думаю, ресторан большой', gloss: 'Creo que el restaurante es grande' },
          { text: 'Нет, я здесь не живу', gloss: 'No, yo no vivo aquí' },
        ],
        alt: [
          {
            task: 'Tal vez en el restaurante del hotel',
            correct: { text: 'Может быть, в ресторане отеля', gloss: 'Tal vez en el restaurante del hotel' },
            wrong: [
              { text: 'Думаю, ресторан большой', gloss: 'Creo que el restaurante es grande' },
              { text: 'Нет, я здесь не живу', gloss: 'No, yo no vivo aquí' },
            ],
          },
        ],
      },
      { who: 'partner', text: 'Одну минуту… Смотрите, вот он! На столе номер три.', gloss: 'Un momento... ¡Mire, aquí está! En la mesa tres.',
      alt: [
        { text: 'Одну минуту… Вот он! На столе номер три.', gloss: 'Un momento... ¡Aquí está! Sobre la mesa tres.' },
      ] },
      {
        who: 'me',
        task: '¡Qué alegría! ¡Muchas gracias!',
        correct: { text: 'Какое счастье! Спасибо большое!', gloss: '¡Qué alegría! ¡Muchas gracias!' },
        wrong: [
          { text: 'Как неловко!', gloss: '¡Qué pena!' },
          { text: 'Где стол номер три?', gloss: '¿Dónde está la mesa tres?' },
        ],
        alt: [
          {
            task: '¡Genial! ¡Muchísimas gracias!',
            correct: { text: 'Здорово! Огромное спасибо!', gloss: '¡Genial! ¡Muchísimas gracias!' },
            wrong: [
              { text: 'Как неловко!', gloss: '¡Qué pena!' },
              { text: 'Где стол номер три?', gloss: '¿Dónde está la mesa tres?' },
            ],
          },
        ],
      },
      { who: 'partner', text: 'Не за что. Доброй ночи!', gloss: 'De nada. ¡Buenas noches!',
      alt: [
        { text: 'Не за что. Хорошей ночи!', gloss: 'De nada. ¡Que tenga buenas noches!' },
      ] },
      {
        who: 'me',
        task: '¡Buenas noches!',
        correct: { text: 'Доброй ночи!', gloss: '¡Buenas noches!' },
        wrong: [
          { text: 'Добрый день!', gloss: '¡Buenos días!' },
          { text: 'Приятного аппетита!', gloss: '¡Buen provecho!' },
        ],
        alt: [
          {
            task: '¡Gracias de nuevo! ¡Buenas noches!',
            correct: { text: 'Спасибо ещё раз! Доброй ночи!', gloss: '¡Gracias de nuevo! ¡Buenas noches!' },
            wrong: [
              { text: 'Добрый день!', gloss: '¡Buenos días!' },
              { text: 'Приятного аппетита!', gloss: '¡Buen provecho!' },
            ],
          },
        ],
      },
    ],
  },
  // ---------- Выживание: телефон, такси, аптека, рынок, дорога, отель
  // (P4, зеркало vamos: +12 сцен; учащийся отвечает по-русски) ----------
  {
    id: 'd-taxi-telefono',
    title: "Такси по телефону",
    scene: "Вы заказываете такси по телефону",
    partner: "Диспетчер",
    level: 2,
    turns: [
      { who: 'partner', text: "Алло, слушаю?", gloss: "¿Dígame?",
      alt: [
        { text: "Да, слушаю?", gloss: "¿Sí, buenas?" },
      ] },
      {
        who: 'me',
        task: "Buenas tardes. Necesito un taxi",
        correct: { text: "Добрый день. Мне нужно такси", gloss: "Buenas tardes. Necesito un taxi" },
        wrong: [
          { text: "Я хочу комплексный обед", gloss: "Quiero un menú" },
          { text: "Где такси?", gloss: "¿Dónde está el taxi?" },
        ],
        alt: [{
          task: "Buenas tardes. ¿Me pide un taxi?",
          correct: { text: "Добрый день. Вызовите мне такси?", gloss: "Buenas tardes. ¿Me pide un taxi?" },
          wrong: [
            { text: "Я хочу есть", gloss: "Quiero comer" },
            { text: "Здесь есть такси?", gloss: "¿Hay un taxi aquí?" },
          ],
        }],
      },
      { who: 'partner', text: "Да, куда вам?", gloss: "Sí, ¿para dónde?",
      alt: [
        { text: "А в какую сторону?", gloss: "¿Y hacia dónde?" },
      ] },
      {
        who: 'me',
        task: "Al aeropuerto, por favor",
        correct: { text: "В аэропорт, пожалуйста", gloss: "Al aeropuerto, por favor" },
        wrong: [
          { text: "Из аэропорта, пожалуйста", gloss: "Del aeropuerto, por favor" },
          { text: "В аэропорту, пожалуйста", gloss: "En el aeropuerto, por favor" },
        ],
        alt: [{
          task: "Quiero ir al aeropuerto, por favor",
          correct: { text: "Я хочу в аэропорт, пожалуйста", gloss: "Quiero ir al aeropuerto, por favor" },
          wrong: [
            { text: "От аэропорта", gloss: "Desde el aeropuerto" },
            { text: "Про аэропорт", gloss: "Sobre el aeropuerto" },
          ],
        }],
      },
      { who: 'partner', text: "На который час?", gloss: "¿A qué hora?",
      alt: [
        { text: "А время?", gloss: "¿Y la hora?" },
      ] },
      {
        who: 'me',
        task: "A las siete de la mañana",
        correct: { text: "В семь утра", gloss: "A las siete de la mañana" },
        wrong: [
          { text: "Сейчас семь утра", gloss: "Son las siete de la mañana" },
          { text: "Утро семи часов", gloss: "La mañana de las siete" },
        ],
        alt: [{
          task: "Para las siete de la mañana",
          correct: { text: "К семи утра", gloss: "Para las siete de la mañana" },
          wrong: [
            { text: "Семь утра сейчас", gloss: "Las siete en la mañana ahora" },
            { text: "Семь утр", gloss: "Siete mañanas" },
          ],
        }],
      },
      { who: 'partner', text: "Отлично. Ваше имя и адрес?", gloss: "Perfecto. ¿Su nombre y dirección?",
      alt: [
        { text: "Хорошо. Ваше имя и где вы живёте?", gloss: "De acuerdo. ¿Su nombre y dónde vive?" },
      ] },
      {
        who: 'me',
        task: "Me llamo Ana y esta es mi dirección",
        correct: { text: "Меня зовут Ана, и вот мой адрес", gloss: "Me llamo Ana y esta es mi dirección" },
        wrong: [
          { text: "Её зовут Ана", gloss: "Ella se llama Ana" },
          { text: "У меня новый адрес", gloss: "Tengo una dirección nueva" },
        ],
        alt: [{
          task: "Soy Ana y mi dirección es esta",
          correct: { text: "Я Ана, и мой адрес такой", gloss: "Soy Ana y mi dirección es esta" },
          wrong: [
            { text: "Ана — её зовут", gloss: "Ana se llama ella" },
            { text: "Мой дом новый", gloss: "Mi casa está nueva" },
          ],
        }],
      },
      { who: 'partner', text: "Такси будет через десять минут", gloss: "El taxi llega en diez minutos",
      alt: [
        { text: "Машина едет через десять минут", gloss: "El carro viene en diez minutos" },
      ] },
      {
        who: 'me',
        task: "Muchas gracias",
        correct: { text: "Большое спасибо", gloss: "Muchas gracias" },
        wrong: [
          { text: "Пожалуйста", gloss: "Por favor" },
          { text: "Приятного аппетита", gloss: "Buen provecho" },
        ],
        alt: [{
          task: "Muchísimas gracias",
          correct: { text: "Огромное спасибо", gloss: "Muchísimas gracias" },
          wrong: [
            { text: "Извините", gloss: "Perdón" },
            { text: "Не за что", gloss: "De nada" },
          ],
        }],
      },
    ],
  },
  {
    id: 'd-hotel-telefono',
    title: "Номер по телефону",
    scene: "Вы бронируете комнату в отеле по телефону",
    partner: "Hotel Vista Mar",
    level: 2,
    turns: [
      { who: 'partner', text: "Отель «Виста Мар», добрый день", gloss: "Hotel Vista Mar, buenas tardes",
      alt: [
        { text: "Добрый день, отель «Виста Мар»", gloss: "Buenas tardes, hotel Vista Mar" },
      ] },
      {
        who: 'me',
        task: "Buenas tardes. ¿Tienen habitaciones libres?",
        correct: { text: "Добрый день. У вас есть свободные номера?", gloss: "Buenas tardes. ¿Tienen habitaciones libres?" },
        wrong: [
          { text: "Номер свободный?", gloss: "¿La habitación es libre?" },
          { text: "В отеле много людей?", gloss: "¿Hay mucha gente en el hotel?" },
        ],
        alt: [{
          task: "Buenas tardes. ¿Tienen cuartos para hoy?",
          correct: { text: "Добрый день. У вас есть комнаты на сегодня?", gloss: "Buenas tardes. ¿Tienen cuartos para hoy?" },
          wrong: [
            { text: "Комната — ваша?", gloss: "¿El cuarto es de ustedes?" },
            { text: "Сколько людей в комнате?", gloss: "¿Cuánta gente tiene el cuarto?" },
          ],
        }],
      },
      { who: 'partner', text: "Да, у нас есть номера на двоих", gloss: "Sí, tenemos habitaciones para dos personas",
      alt: [
        { text: "Да, есть комнаты на двоих", gloss: "Sí, hay cuartos para dos personas" },
      ] },
      {
        who: 'me',
        task: "¿Cuánto cuesta una noche?",
        correct: { text: "Сколько стоит одна ночь?", gloss: "¿Cuánto cuesta una noche?" },
        wrong: [
          { text: "Сколько ночей стоит?", gloss: "¿Cuántas noches cuesta?" },
          { text: "Сколько времени — одна ночь?", gloss: "¿Cuánto tiempo es una noche?" },
        ],
        alt: [{
          task: "¿Y el precio por noche?",
          correct: { text: "А цена за ночь?", gloss: "¿Y el precio por noche?" },
          wrong: [
            { text: "Сколько это ночей?", gloss: "¿Cuántas noches son?" },
            { text: "Ночь длинная?", gloss: "¿La noche es larga?" },
          ],
        }],
      },
      { who: 'partner', text: "Тридцать пять долларов за ночь, с завтраком", gloss: "Treinta y cinco dólares la noche, con desayuno",
      alt: [
        { text: "Тридцать пять с завтраком", gloss: "Son treinta y cinco con desayuno" },
      ] },
      {
        who: 'me',
        task: "Bien. Quiero una habitación para dos días",
        correct: { text: "Хорошо. Я хочу номер на два дня", gloss: "Bien. Quiero una habitación para dos días" },
        wrong: [
          { text: "Хорошо. Я хочу два номера на один день", gloss: "Bien. Quiero dos habitaciones por un día" },
          { text: "Хорошо. Я хочу два комплексных обеда", gloss: "Bien. Quiero un menú para dos" },
        ],
        alt: [{
          task: "Perfecto. Tomo la habitación por dos días",
          correct: { text: "Отлично. Беру номер на два дня", gloss: "Perfecto. Tomo la habitación por dos días" },
          wrong: [
            { text: "Отлично, двое берут номер", gloss: "Perfecto, dos toman la habitación" },
            { text: "Отлично, хочу два обеда за день", gloss: "Perfecto, quiero dos menús por día" },
          ],
        }],
      },
      { who: 'partner', text: "Ваше имя, пожалуйста?", gloss: "¿Su nombre, por favor?",
      alt: [
        { text: "А ваше имя?", gloss: "¿Y su nombre?" },
      ] },
      {
        who: 'me',
        task: "Me llamo Igor, desde hoy",
        correct: { text: "Меня зовут Игорь, с сегодняшнего дня", gloss: "Me llamo Igor, desde hoy" },
        wrong: [
          { text: "Его зовут Игорь с сегодняшнего дня", gloss: "Se llama Igor desde hoy" },
          { text: "Игорь здесь до сегодняшнего дня", gloss: "Igor está hasta hoy" },
        ],
        alt: [{
          task: "Mi nombre es Igor, desde hoy",
          correct: { text: "Моё имя — Игорь, с сегодняшнего дня", gloss: "Mi nombre es Igor, desde hoy" },
          wrong: [
            { text: "Игорь — зовут его друга", gloss: "Igor se llama su amigo" },
            { text: "Сегодня Игорь новый", gloss: "Hoy está Igor nuevo" },
          ],
        }],
      },
      { who: 'partner', text: "Отлично, сеньор. Ждём вас", gloss: "Perfecto, señor. Le esperamos",
      alt: [
        { text: "Хорошо, сеньор. Будем вас ждать", gloss: "De acuerdo, señor. Lo esperamos" },
      ] },
      {
        who: 'me',
        task: "¡Hasta la tarde!",
        correct: { text: "До вечера!", gloss: "¡Hasta la tarde!" },
        wrong: [
          { text: "Доброй ночи!", gloss: "¡Buenas noches!" },
          { text: "Не за что", gloss: "¡De nada!" },
        ],
        alt: [{
          task: "¡Nos vemos en la tarde!",
          correct: { text: "Увидимся вечером!", gloss: "¡Nos vemos en la tarde!" },
          wrong: [
            { text: "Доброй ночи сейчас!", gloss: "¡Buenas noches ahora!" },
            { text: "Никакого вечера!", gloss: "¡Nada de tarde!" },
          ],
        }],
      },
    ],
  },
  {
    id: 'd-taxi-precio',
    title: "Сколько до центра?",
    scene: "Вы садитесь в такси и спрашиваете цену",
    partner: "Хосе",
    level: 2,
    turns: [
      { who: 'partner', text: "Такси? Садитесь, сеньор", gloss: "¿Taxi? Suba, señor",
      alt: [
        { text: "Куда едете? Садитесь", gloss: "¿A dónde va? Suba" },
      ] },
      {
        who: 'me',
        task: "Buenas. Al centro, por favor",
        correct: { text: "Добрый день. До центра, пожалуйста", gloss: "Buenas. Al centro, por favor" },
        wrong: [
          { text: "Добрый день. Из центра, пожалуйста", gloss: "Buenas. Del centro, por favor" },
          { text: "Добрый день. В центре, пожалуйста", gloss: "Buenas. En el centro, por favor" },
        ],
        alt: [{
          task: "Buenas. Al centro de la ciudad, por favor",
          correct: { text: "Добрый день. В центр города, пожалуйста", gloss: "Buenas. Al centro de la ciudad, por favor" },
          wrong: [
            { text: "Добрый день, из центра", gloss: "Buenas, desde el centro" },
            { text: "Добрый день, город в центре", gloss: "Buenas, la ciudad en el centro" },
          ],
        }],
      },
      { who: 'partner', text: "Куда точно?", gloss: "¿A dónde exactamente?",
      alt: [
        { text: "А точно куда?", gloss: "¿Y exactamente?" },
      ] },
      {
        who: 'me',
        task: "A la plaza principal",
        correct: { text: "К главной площади", gloss: "A la plaza principal" },
        wrong: [
          { text: "На главной площади", gloss: "En la plaza principal" },
          { text: "От главной площади", gloss: "De la plaza principal" },
        ],
        alt: [{
          task: "A la plaza principal de la ciudad",
          correct: { text: "На главную площадь города", gloss: "A la plaza principal de la ciudad" },
          wrong: [
            { text: "Площадь главная", gloss: "La plaza está principal" },
            { text: "От города к площади", gloss: "De la ciudad a la plaza" },
          ],
        }],
      },
      { who: 'partner', text: "Десять песо", gloss: "Son diez pesos",
      alt: [
        { text: "Десять песо, сеньор", gloss: "Diez pesos, señor" },
      ] },
      {
        who: 'me',
        task: "¿Y cuánto es en dólares?",
        correct: { text: "А сколько это в долларах?", gloss: "¿Y cuánto es en dólares?" },
        wrong: [
          { text: "У меня есть десять долларов", gloss: "Tengo diez dólares" },
          { text: "Где он меняет деньги?", gloss: "¿Dónde cambia dinero?" },
        ],
        alt: [{
          task: "¿Y cuánto sería en dólares?",
          correct: { text: "А в долларах сколько было бы?", gloss: "¿Y cuánto sería en dólares?" },
          wrong: [
            { text: "У меня только доллары", gloss: "Tengo dólares solos" },
            { text: "Где обмен?", gloss: "¿Dónde está el cambio?" },
          ],
        }],
      },
      { who: 'partner', text: "Восемь долларов, примерно", gloss: "Ocho dólares, más o menos",
      alt: [
        { text: "Около восьми долларов", gloss: "Como ocho dólares" },
      ] },
      {
        who: 'me',
        task: "Bien, vamos",
        correct: { text: "Хорошо, поехали", gloss: "Bien, vamos" },
        wrong: [
          { text: "Ладно, не поедем", gloss: "Bueno, no vamos" },
          { text: "Мы уже здесь", gloss: "Ya estamos aquí" },
        ],
        alt: [{
          task: "Vale, vamos",
          correct: { text: "Ладно, едем", gloss: "Vale, vamos" },
          wrong: [
            { text: "Ладно, не едем вместе", gloss: "Vale, no vamos juntos" },
            { text: "Мы все уже приехали", gloss: "Ya llegamos todos" },
          ],
        }],
      },
      { who: 'partner', text: "Хорошо. Пристегнитесь", gloss: "Vale. Póngase el cinturón",
      alt: [
        { text: "Хорошо. Ремень, пожалуйста", gloss: "Bien. El cinturón, por favor" },
      ] },
      {
        who: 'me',
        task: "Sí, claro",
        correct: { text: "Да, конечно", gloss: "Sí, claro" },
        wrong: [
          { text: "Нет, спасибо", gloss: "No, gracias" },
          { text: "Может быть, завтра", gloss: "Tal vez mañana" },
        ],
        alt: [{
          task: "Claro, ahora mismo",
          correct: { text: "Конечно, сейчас же", gloss: "Claro, ahora mismo" },
          wrong: [
            { text: "Спасибо за ничего", gloss: "Gracias por nada" },
            { text: "Завтра может быть да", gloss: "Mañana tal vez sí" },
          ],
        }],
      },
    ],
  },
  {
    id: 'd-taxi-dir',
    title: "Не по адресу",
    scene: "Вы объясняете таксистке дорогу",
    partner: "Марта",
    level: 2,
    turns: [
      { who: 'partner', text: "Добрый день. Ваш адрес?", gloss: "Buenas tardes. ¿Su dirección?",
      alt: [
        { text: "Добрый день. Куда вас везти?", gloss: "Buenas tardes. ¿A dónde le llevo?" },
      ] },
      {
        who: 'me',
        task: "Calle Martí, número veinte",
        correct: { text: "Улица Марти, номер двадцать", gloss: "Calle Martí, número veinte" },
        wrong: [
          { text: "Улица двадцать, номер Марти", gloss: "Calle veinte, número Martí" },
          { text: "Двадцать улиц от Марти", gloss: "Veinte calles de Martí" },
        ],
        alt: [{
          task: "Necesito la casa veinte de la calle Martí",
          correct: { text: "Мне нужен дом двадцать по улице Марти", gloss: "Necesito la casa veinte de la calle Martí" },
          wrong: [
            { text: "Мне нужны двадцать дома Марти", gloss: "Necesito veinte casas de Martí" },
            { text: "Марти нужен мой дом двадцать", gloss: "Martí necesita mi casa veinte" },
          ],
        }],
      },
      { who: 'partner', text: "Мм, я не знаю такую улицу. Это рядом с парком?", gloss: "Mmm, no conozco esa calle. ¿Está cerca del parque?",
      alt: [
        { text: "Не знаю, где это. Рядом с парком?", gloss: "No sé dónde está. ¿Cerca del parque?" },
      ] },
      {
        who: 'me',
        task: "Sí, cerca del mercado",
        correct: { text: "Да, рядом с рынком", gloss: "Sí, cerca del mercado" },
        wrong: [
          { text: "Нет, далеко от рынка", gloss: "No, lejos del mercado" },
          { text: "Да, внутри рынка", gloss: "Sí, dentro del mercado" },
        ],
        alt: [{
          task: "Sí, muy cerca del mercado",
          correct: { text: "Да, очень рядом с рынком", gloss: "Sí, muy cerca del mercado" },
          wrong: [
            { text: "Нет, рынок далеко", gloss: "No, el mercado está lejos" },
            { text: "Да, рынок внутри", gloss: "Sí, el mercado está dentro" },
          ],
        }],
      },
      { who: 'partner', text: "А, понял. Поедем по этой улице", gloss: "Ah, ya sé. Vamos por esta calle",
      alt: [
        { text: "А, ясно. Поедем по этой улице", gloss: "Ah, claro. Tomamos esta calle" },
      ] },
      {
        who: 'me',
        task: "Siga recto y gire a la derecha",
        correct: { text: "Идите прямо и поверните направо", gloss: "Siga recto y gire a la derecha" },
        wrong: [
          { text: "Идите прямо и поверните налево", gloss: "Siga recto y gire a la izquierda" },
          { text: "Идите направо и следуйте прямому", gloss: "Venga derecha y siga el recto" },
        ],
        alt: [{
          task: "Recto y después a la derecha",
          correct: { text: "Прямо и потом направо", gloss: "Recto y después a la derecha" },
          wrong: [
            { text: "Потом прямо и налево", gloss: "Después recto y la izquierda" },
            { text: "Правая следует прямому", gloss: "La derecha sigue el recto" },
          ],
        }],
      },
      { who: 'partner', text: "Здесь?", gloss: "¿Aquí?",
      alt: [
        { text: "Здесь поворот?", gloss: "¿Es por aquí?" },
      ] },
      {
        who: 'me',
        task: "No, aquí no. Un poco más",
        correct: { text: "Нет, не здесь. Ещё немного", gloss: "No, aquí no. Un poco más" },
        wrong: [
          { text: "Да, здесь", gloss: "Sí, aquí es" },
          { text: "Больше нигде", gloss: "No más aquí" },
        ],
        alt: [{
          task: "Todavía no. Un poquito más",
          correct: { text: "Ещё нет. Ещё чуть-чуть", gloss: "Todavía no. Un poquito más" },
          wrong: [
            { text: "Да, он уже здесь", gloss: "Sí, ya está aquí" },
            { text: "Только это", gloss: "Nada más de esto" },
          ],
        }],
      },
      { who: 'partner', text: "Этот дом, да?", gloss: "Esta casa, ¿verdad?",
      alt: [
        { text: "Это тот дом?", gloss: "¿Es esta la casa?" },
      ] },
      {
        who: 'me',
        task: "Sí, esta es mi casa. ¡Gracias!",
        correct: { text: "Да, это мой дом. Спасибо!", gloss: "Sí, esta es mi casa. ¡Gracias!" },
        wrong: [
          { text: "Нет, это мой дом", gloss: "No, es mi casa" },
          { text: "Да, это ваш дом", gloss: "Sí, es su casa" },
        ],
        alt: [{
          task: "Sí, es esa. ¡Muchas gracias!",
          correct: { text: "Да, именно она. Большое спасибо!", gloss: "Sí, es esa. ¡Muchas gracias!" },
          wrong: [
            { text: "Нет, та — ваша", gloss: "No, esa es suya" },
            { text: "Да, спасибо за ничего", gloss: "Sí, gracias por nada" },
          ],
        }],
      },
    ],
  },
  {
    id: 'd-farmacia-cabeza',
    title: "Что-то от головы",
    scene: "Вы в аптеке: болит голова",
    partner: "Аптека «Сентраль»",
    level: 2,
    turns: [
      { who: 'partner', text: "Добрый день, чем могу помочь?", gloss: "Buenas tardes, ¿en qué le puedo ayudar?",
      alt: [
        { text: "Добрый день. Что вам нужно?", gloss: "Buenas tardes. ¿Qué necesita?" },
      ] },
      {
        who: 'me',
        task: "Me duele la cabeza",
        correct: { text: "У меня болит голова", gloss: "Me duele la cabeza" },
        wrong: [
          { text: "Болит мой голова", gloss: "Duele mi cabeza" },
          { text: "У меня болит живот", gloss: "Me duele el estómago" },
        ],
        alt: [{
          task: "La cabeza me duele desde la mañana",
          correct: { text: "Голова у меня болит с утра", gloss: "La cabeza me duele desde la mañana" },
          wrong: [
            { text: "Живот у меня болит сегодня", gloss: "El estómago me duele hoy" },
            { text: "Болит голова у него", gloss: "Duele la cabeza a él" },
          ],
        }],
      },
      { who: 'partner', text: "Как давно?", gloss: "¿Desde cuándo?",
      alt: [
        { text: "А с каких пор болит?", gloss: "¿Y desde cuándo le duele?" },
      ] },
      {
        who: 'me',
        task: "Desde esta mañana",
        correct: { text: "С сегодняшнего утра", gloss: "Desde esta mañana" },
        wrong: [
          { text: "Утром (вообще)", gloss: "Por la mañana" },
          { text: "Каждое утро", gloss: "Cada mañana" },
        ],
        alt: [{
          task: "Ya desde esta mañana",
          correct: { text: "Уже с этого самого утра", gloss: "Ya desde esta mañana" },
          wrong: [
            { text: "Все утра сейчас", gloss: "Todas las mañanas ahora" },
            { text: "Утро с сегодня", gloss: "La mañana desde hoy" },
          ],
        }],
      },
      { who: 'partner', text: "У вас есть температура?", gloss: "¿Tiene fiebre?",
      alt: [
        { text: "А температура?", gloss: "¿Y fiebre?" },
      ] },
      {
        who: 'me',
        task: "No, solo la cabeza",
        correct: { text: "Нет, только голова", gloss: "No, solo la cabeza" },
        wrong: [
          { text: "Да, у меня много", gloss: "Sí, tengo mucho" },
          { text: "У меня нет ничего высокой температуры", gloss: "No tengo nada de fiebre alta" },
        ],
        alt: [{
          task: "No, no tengo fiebre",
          correct: { text: "Нет, у меня нет температуры", gloss: "No, no tengo fiebre" },
          wrong: [
            { text: "Да, много жары сейчас", gloss: "Sí, mucho calor ahora" },
            { text: "Голова нормальная", gloss: "La cabeza está normal" },
          ],
        }],
      },
      { who: 'partner', text: "Я даю вам эти таблетки. По одной каждые восемь часов", gloss: "Le doy estas pastillas. Una cada ocho horas",
      alt: [
        { text: "Принимайте эти таблетки: по одной каждые восемь часов", gloss: "Tome estas pastillas: una cada ocho horas" },
      ] },
      {
        who: 'me',
        task: "Entiendo. ¿Con comida o sin comida?",
        correct: { text: "Понял. С едой или без еды?", gloss: "Entiendo. ¿Con comida o sin comida?" },
        wrong: [
          { text: "У вас есть еда?", gloss: "¿Tiene comida?" },
          { text: "В аптеке есть еда?", gloss: "¿Hay comida en la farmacia?" },
        ],
        alt: [{
          task: "Claro. ¿Antes o después de comer?",
          correct: { text: "Ясно. До или после еды?", gloss: "Claro. ¿Antes o después de comer?" },
          wrong: [
            { text: "У вас есть еда?", gloss: "¿Usted tiene la comida?" },
            { text: "Еда — из аптеки?", gloss: "¿La comida es de farmacia?" },
          ],
        }],
      },
      { who: 'partner', text: "После еды", gloss: "Después de comer",
      alt: [
        { text: "После еды (обеда)", gloss: "Después de la comida" },
      ] },
      {
        who: 'me',
        task: "Gracias, doctor",
        correct: { text: "Спасибо, доктор", gloss: "Gracias, doctor" },
        wrong: [
          { text: "Пожалуйста, доктор", gloss: "Por favor, doctor" },
          { text: "Не за что, доктор", gloss: "De nada, doctor" },
        ],
        alt: [{
          task: "Muchas gracias por la ayuda",
          correct: { text: "Большое спасибо за помощь", gloss: "Muchas gracias por la ayuda" },
          wrong: [
            { text: "Пожалуйста с помощью", gloss: "Por favor con ayuda" },
            { text: "Помощь — из ничего", gloss: "La ayuda es de nada" },
          ],
        }],
      },
    ],
  },
  {
    id: 'd-farmacia-receta',
    title: "По рецепту",
    scene: "Вы покупаете лекарство по рецепту врача",
    partner: "Аптекарь",
    level: 3,
    turns: [
      { who: 'partner', text: "Добрый день, что вам нужно?", gloss: "Buenas, ¿qué necesita?",
      alt: [
        { text: "Добрый день. Помочь вам?", gloss: "Buenas tardes. ¿Le ayudo?" },
      ] },
      {
        who: 'me',
        task: "Tengo una receta del médico",
        correct: { text: "У меня есть рецепт от врача", gloss: "Tengo una receta del médico" },
        wrong: [
          { text: "У меня есть врач из рецепта", gloss: "Tengo un médico de receta" },
          { text: "У врача есть мой новый рецепт", gloss: "El médico tiene mi receta nueva" },
        ],
        alt: [{
          task: "Aquí tengo la receta del doctor",
          correct: { text: "Вот у меня рецепт от доктора", gloss: "Aquí tengo la receta del doctor" },
          wrong: [
            { text: "У доктора здесь его рецепт", gloss: "El doctor tiene aquí su receta" },
            { text: "У меня есть доктор без рецепта", gloss: "Tengo un doctor sin receta" },
          ],
        }],
      },
      { who: 'partner', text: "Смотрим… Это антибиотик. У вас есть аллергия на что-нибудь?", gloss: "Vamos a ver… Es antibiótico. ¿Es alérgico a algo?",
      alt: [
        { text: "Так… антибиотик. У вас есть аллергия?", gloss: "A ver… antibiótico. ¿Tiene alguna alergia?" },
      ] },
      {
        who: 'me',
        task: "No creo. No recuerdo",
        correct: { text: "Не думаю. Я не помню", gloss: "No creo. No recuerdo" },
        wrong: [
          { text: "Да, я хорошо помню", gloss: "Sí, recuerdo bien" },
          { text: "Я не знаю ничего об аллергии", gloss: "No sé nada de alergia" },
        ],
        alt: [{
          task: "Creo que no, pero no estoy seguro",
          correct: { text: "Кажется нет, но я не уверен", gloss: "Creo que no, pero no estoy seguro" },
          wrong: [
            { text: "Кажется да, я уверен", gloss: "Creo que sí, estoy seguro" },
            { text: "Про аллергию не знаю ничего", gloss: "La alergia no sé nada" },
          ],
        }],
      },
      { who: 'partner', text: "Если у вас аллергия, нельзя его принимать", gloss: "Si es alérgico, no lo puede tomar",
      alt: [
        { text: "С аллергией нельзя принимать", gloss: "Con alergia no se puede tomar" },
      ] },
      {
        who: 'me',
        task: "Entonces llamo al médico",
        correct: { text: "Тогда я позвоню врачу", gloss: "Entonces llamo al médico" },
        wrong: [
          { text: "Тогда врач звонит мне", gloss: "Entonces el médico llama a mí" },
          { text: "Я звоню потому что врач", gloss: "Llamo porque el médico" },
        ],
        alt: [{
          task: "En ese caso llamo al doctor",
          correct: { text: "В таком случае я позвоню доктору", gloss: "En ese caso llamo al doctor" },
          wrong: [
            { text: "Доктор звонит в этом случае", gloss: "El doctor llama en ese caso" },
            { text: "Звоню в случай врача", gloss: "Llamo al caso del médico" },
          ],
        }],
      },
      { who: 'partner', text: "Хорошо. Принимайте таблетку три раза в день", gloss: "Bien. Tome una pastilla tres veces al día",
      alt: [
        { text: "Ок. Одна таблетка три раза в день", gloss: "OK. Una pastilla, tres veces al día" },
      ] },
      {
        who: 'me',
        task: "¿Y después de comer?",
        correct: { text: "А после еды?", gloss: "¿Y después de comer?" },
        wrong: [
          { text: "Три таблетки в день", gloss: "Tres pastillas al día" },
          { text: "Есть таблетки три раза", gloss: "Comer tres veces pastillas" },
        ],
        alt: [{
          task: "¿Y se toma después de comer?",
          correct: { text: "А принимается после еды?", gloss: "¿Y se toma después de comer?" },
          wrong: [
            { text: "Ест три таблетки после", gloss: "Come tres pastillas después" },
            { text: "Еда принимает три раза", gloss: "La comida toma tres veces" },
          ],
        }],
      },
      { who: 'partner', text: "Да, с большим количеством воды", gloss: "Sí, con mucha agua",
      alt: [
        { text: "С достаточным количеством воды", gloss: "Con bastante agua" },
      ] },
      {
        who: 'me',
        task: "¿Cuánto cuesta?",
        correct: { text: "Сколько это стоит?", gloss: "¿Cuánto cuesta?" },
        wrong: [
          { text: "Сколько у вас их?", gloss: "¿Cuántos tiene?" },
          { text: "Сколько времени принимает?", gloss: "¿Cuánto tiempo toma?" },
        ],
        alt: [{
          task: "¿Y cuál es el precio?",
          correct: { text: "А какая цена?", gloss: "¿Y cuál es el precio?" },
          wrong: [
            { text: "Сколько у него цен?", gloss: "¿Cuántos precios tiene?" },
            { text: "Время — это цена", gloss: "El tiempo es el precio" },
          ],
        }],
      },
    ],
  },
  {
    id: 'd-mercado-mango',
    title: "Полкило манго",
    scene: "Вы покупаете фрукты на агрорынке",
    partner: "Роза",
    level: 2,
    turns: [
      { who: 'partner', text: "Что вам дать, сеньора?", gloss: "¿Qué le doy, señora?",
      alt: [
        { text: "Ищете что-нибудь, сеньора?", gloss: "¿Busca algo, señora?" },
      ] },
      {
        who: 'me',
        task: "Medio kilo de mango, por favor",
        correct: { text: "Полкило манго, пожалуйста", gloss: "Medio kilo de mango, por favor" },
        wrong: [
          { text: "Килограмм половины, пожалуйста", gloss: "Un kilo de media, por favor" },
          { text: "Половина из килограмма манго, пожалуйста", gloss: "Media de kilo mango, por favor" },
        ],
        alt: [{
          task: "Deme medio kilo de mango, por favor",
          correct: { text: "Дайте полкило манго, пожалуйста", gloss: "Deme medio kilo de mango, por favor" },
          wrong: [
            { text: "Дайте килограмм половины", gloss: "Deme un kilo de media" },
            { text: "Манго-половина, пожалуйста", gloss: "El mango demedia por favor" },
          ],
        }],
      },
      { who: 'partner', text: "Только манго?", gloss: "¿Solo mango?",
      alt: [
        { text: "Больше ничего?", gloss: "¿Nada más?" },
      ] },
      {
        who: 'me',
        task: "Y cinco naranjas también",
        correct: { text: "И ещё пять апельсинов", gloss: "Y cinco naranjas también" },
        wrong: [
          { text: "Пять апельсинов нет", gloss: "Cinco naranjas no" },
          { text: "Тоже пять яблок сейчас", gloss: "También cinco manzanas ahora" },
        ],
        alt: [{
          task: "Y también cinco naranjas, por favor",
          correct: { text: "И тоже пять апельсинов, пожалуйста", gloss: "Y también cinco naranjas, por favor" },
          wrong: [
            { text: "Апельсины пять лишних", gloss: "Naranjas cinco de más" },
            { text: "Тоже яблоки сейчас", gloss: "También manzanas de ahora" },
          ],
        }],
      },
      { who: 'partner', text: "Манго сегодня сладкое. Хотите попробовать?", gloss: "El mango está dulce hoy. ¿Quiere probar?",
      alt: [
        { text: "Сегодня манго очень сладкое. Попробуете?", gloss: "Hoy el mango está muy dulce. ¿Prueba?" },
      ] },
      {
        who: 'me',
        task: "Sí, claro",
        correct: { text: "Да, конечно", gloss: "Sí, claro" },
        wrong: [
          { text: "Нет, оно сладкое", gloss: "No, es dulce" },
          { text: "Может быть, завтра", gloss: "Tal vez mañana" },
        ],
        alt: [{
          task: "Claro, pruebo uno",
          correct: { text: "Конечно, попробую один", gloss: "Claro, pruebo uno" },
          wrong: [
            { text: "Нет, конечно сладкое", gloss: "No, claro que dulce" },
            { text: "Завтра попробую может быть", gloss: "Mañana pruebo tal vez" },
          ],
        }],
      },
      { who: 'partner', text: "Видите? Двенадцать песо за всё", gloss: "¿Ve? Doce pesos todo",
      alt: [
        { text: "Двенадцать песо всего", gloss: "Son doce pesos en total" },
      ] },
      {
        who: 'me',
        task: "Bien, aquí tiene el dinero",
        correct: { text: "Хорошо, вот деньги", gloss: "Bien, aquí tiene el dinero" },
        wrong: [
          { text: "Вот сдача", gloss: "Aquí está el cambio" },
          { text: "Деньги мои, не ваши", gloss: "El dinero es mío, no suyo" },
        ],
        alt: [{
          task: "Bien. Tome, el dinero",
          correct: { text: "Хорошо. Возьмите, деньги", gloss: "Bien. Tome, el dinero" },
          wrong: [
            { text: "Сдачу здесь имеет", gloss: "El cambio aquí tiene" },
            { text: "Ваши деньги — мои сегодня", gloss: "Su dinero es mío hoy" },
          ],
        }],
      },
      { who: 'partner', text: "Спасибо, приходите ещё", gloss: "Gracias, vuelva pronto",
      alt: [
        { text: "Спасибо за покупку", gloss: "Gracias por su compra" },
      ] },
      {
        who: 'me',
        task: "¡Hasta mañana!",
        correct: { text: "До завтра!", gloss: "¡Hasta mañana!" },
        wrong: [
          { text: "Утром!", gloss: "¡Por la mañana!" },
          { text: "Не за что", gloss: "¡De nada!" },
        ],
        alt: [{
          task: "¡Nos vemos mañana!",
          correct: { text: "Увидимся завтра!", gloss: "¡Nos vemos mañana!" },
          wrong: [
            { text: "Завтра вечером!", gloss: "¡Mañana por la tarde!" },
            { text: "Не увидимся!", gloss: "¡No nos vemos!" },
          ],
        }],
      },
    ],
  },
  {
    id: 'd-mercado-regateo',
    title: "Дорого!",
    scene: "Вы торгуетесь на рынке",
    partner: "Пепе",
    level: 2,
    turns: [
      { who: 'partner', text: "Ищете что-нибудь, молодой человек?", gloss: "¿Busca algo, joven?",
      alt: [
        { text: "Что ищете, молодой человек?", gloss: "¿Qué busca, joven?" },
      ] },
      {
        who: 'me',
        task: "¿Cuánto cuestan estas piñas?",
        correct: { text: "Сколько стоят эти ананасы?", gloss: "¿Cuánto cuestan estas piñas?" },
        wrong: [
          { text: "Сколько ананасов стоят?", gloss: "¿Cuántas piñas cuestan?" },
          { text: "Где ананасы?", gloss: "¿Dónde están las piñas?" },
        ],
        alt: [{
          task: "¿A cómo están estas piñas?",
          correct: { text: "Почём эти ананасы?", gloss: "¿A cómo están estas piñas?" },
          wrong: [
            { text: "Сколько ананасов почём?", gloss: "¿Cuántas piñas a cómo?" },
            { text: "Где стоят ананасы?", gloss: "¿Dónde cuestan las piñas?" },
          ],
        }],
      },
      { who: 'partner', text: "Сорок песо за ананас", gloss: "Cuarenta pesos la piña",
      alt: [
        { text: "Ананас по сорок", gloss: "La piña a cuarenta" },
      ] },
      {
        who: 'me',
        task: "¡Es caro! Deme dos por sesenta",
        correct: { text: "Дорого! Дайте две за шестьдесят", gloss: "¡Es caro! Deme dos por sesenta" },
        wrong: [
          { text: "Дайте шестьдесят за две", gloss: "Deme sesenta por dos" },
          { text: "Дёшево, дайте только одну", gloss: "Es barato, deme una sola" },
        ],
        alt: [{
          task: "¡Muy caro! Dos por sesenta",
          correct: { text: "Очень дорого! Две за шестьдесят", gloss: "¡Muy caro! Dos por sesenta" },
          wrong: [
            { text: "Шестьдесят за две очень дорого", gloss: "Sesenta por dos muy caro" },
            { text: "Одна — дешёвая", gloss: "Una sola es barata" },
          ],
        }],
      },
      { who: 'partner', text: "Не могу, сеньор. Две за семьдесят пять", gloss: "No puedo, señor. Setenta y cinco las dos",
      alt: [
        { text: "Семьдесят пять за две", gloss: "Setenta y cinco por las dos" },
      ] },
      {
        who: 'me',
        task: "Está bien. Trato hecho",
        correct: { text: "Хорошо, договорились", gloss: "Está bien. Trato hecho" },
        wrong: [
          { text: "Не хорошо, нет спасибо", gloss: "No está bien, no gracias" },
          { text: "Без сделки, до свидания", gloss: "Sin trato, hasta luego" },
        ],
        alt: [{
          task: "Vale, trato hecho",
          correct: { text: "Ладно, по рукам", gloss: "Vale, trato hecho" },
          wrong: [
            { text: "Не годится без сделки", gloss: "No vale sin trato" },
            { text: "До свидания со сделкой", gloss: "Hasta luego con trato" },
          ],
        }],
      },
      { who: 'partner', text: "Договорились. Что-нибудь ещё?", gloss: "Hecho. ¿Algo más?",
      alt: [
        { text: "По рукам. Ещё что-нибудь?", gloss: "Trato hecho. ¿Otra cosa?" },
      ] },
      {
        who: 'me',
        task: "No, gracias. Es usted muy amable",
        correct: { text: "Нет, спасибо. Вы очень добры", gloss: "No, gracias. Es usted muy amable" },
        wrong: [
          { text: "Да, спасибо за ничего", gloss: "Sí, gracias por nada" },
          { text: "Вы не добрый сегодня", gloss: "No es usted amable hoy" },
        ],
        alt: [{
          task: "Gracias, con esto basta. Es muy amable",
          correct: { text: "Спасибо, этого достаточно. Вы очень любезны", gloss: "Gracias, con esto basta. Es muy amable" },
          wrong: [
            { text: "Спасибо за достаточно ничего", gloss: "Gracias por nada basta" },
            { text: "Сегодня слишком любезен", gloss: "Hoy es amable de más" },
          ],
        }],
      },
    ],
  },
  {
    id: 'd-calle-playa',
    title: "Как пройти к пляжу?",
    scene: "Вы спрашиваете дорогу к пляжу",
    partner: "Антонио",
    level: 2,
    turns: [
      { who: 'partner', text: "Добрый день. Ищете что-нибудь?", gloss: "Buenas tardes. ¿Busca algo?",
      alt: [
        { text: "Добрый день. Нужна помощь?", gloss: "Buenas. ¿Necesita ayuda?" },
      ] },
      {
        who: 'me',
        task: "Sí, ¿cómo voy a la playa?",
        correct: { text: "Да, как мне пройти к пляжу?", gloss: "Sí, ¿cómo voy a la playa?" },
        wrong: [
          { text: "Как идёт пляж?", gloss: "¿Cómo va la playa?" },
          { text: "Почему я иду к пляжу?", gloss: "¿Por qué voy a la playa?" },
        ],
        alt: [{
          task: "Sí. ¿Dónde está la playa?",
          correct: { text: "Да. Где пляж?", gloss: "Sí. ¿Dónde está la playa?" },
          wrong: [
            { text: "Пляж идёт ко мне", gloss: "La playa va a mí" },
            { text: "Что я иду к пляжу", gloss: "Qué voy a la playa" },
          ],
        }],
      },
      { who: 'partner', text: "Недалеко. Идите прямо до светофора", gloss: "Está cerca. Siga recto hasta el semáforo",
      alt: [
        { text: "Рядом. Прямо до светофора", gloss: "Cerca. Todo recto hasta el semáforo" },
      ] },
      {
        who: 'me',
        task: "¿Y después?",
        correct: { text: "А потом?", gloss: "¿Y después?" },
        wrong: [
          { text: "А теперь?", gloss: "¿Y ahora?" },
          { text: "Почему потом?", gloss: "¿Por qué después?" },
        ],
        alt: [{
          task: "¿Y luego?",
          correct: { text: "А затем?", gloss: "¿Y luego?" },
          wrong: [
            { text: "Теперь что ещё", gloss: "Ahora qué más" },
            { text: "Потом почему", gloss: "Después por qué" },
          ],
        }],
      },
      { who: 'partner', text: "Поверните налево и пройдите два квартала", gloss: "Gire a la izquierda y camine dos cuadras",
      alt: [
        { text: "Налево и два квартала пешком", gloss: "A la izquierda y dos cuadras a pie" },
      ] },
      {
        who: 'me',
        task: "¿A la derecha o a la izquierda?",
        correct: { text: "Направо или налево?", gloss: "¿A la derecha o a la izquierda?" },
        wrong: [
          { text: "Где находится левая?", gloss: "¿Dónde está la izquierda?" },
          { text: "Правая — это улица?", gloss: "¿La derecha es la calle?" },
        ],
        alt: [{
          task: "¿Hacia qué lado, a la derecha?",
          correct: { text: "В какую сторону, направо?", gloss: "¿Hacia qué lado, a la derecha?" },
          wrong: [
            { text: "Левая на улице", gloss: "La izquierda está en la calle" },
            { text: "Улица правая или что", gloss: "La calle es derecha o qué" },
          ],
        }],
      },
      { who: 'partner', text: "Налево, у самого моря", gloss: "A la izquierda, junto al mar",
      alt: [
        { text: "Налево, близко к морю", gloss: "Izquierda, cerca del mar" },
      ] },
      {
        who: 'me',
        task: "¿Está lejos?",
        correct: { text: "Это далеко?", gloss: "¿Está lejos?" },
        wrong: [
          { text: "Море длинное?", gloss: "¿Es largo el mar?" },
          { text: "Сколько это минут?", gloss: "¿Cuántos minutos son?" },
        ],
        alt: [{
          task: "¿Es mucho a pie?",
          correct: { text: "Много пешком?", gloss: "¿Es mucho a pie?" },
          wrong: [
            { text: "Море длинное далёкое", gloss: "El mar es largo lejos" },
            { text: "Минуты — какие, мало?", gloss: "Los minutos son pocos qué" },
          ],
        }],
      },
      { who: 'partner', text: "Нет, десять минут пешком", gloss: "No, diez minutos a pie",
      alt: [
        { text: "Десять минут ходьбы, не больше", gloss: "Diez minutos caminando, no más" },
      ] },
      {
        who: 'me',
        task: "¡Muchas gracias!",
        correct: { text: "Большое спасибо!", gloss: "¡Muchas gracias!" },
        wrong: [
          { text: "Многие спасибо!", gloss: "¡Muchos gracias!" },
          { text: "Приятно познакомиться!", gloss: "¡Mucho gusto!" },
        ],
        alt: [{
          task: "¡Gracias por la ayuda!",
          correct: { text: "Спасибо за помощь!", gloss: "¡Gracias por la ayuda!" },
          wrong: [
            { text: "Спасибо многим удовольствиям!", gloss: "¡Gracias muchos gustos!" },
            { text: "Помощь — удовольствие!", gloss: "¡La ayuda es gusto!" },
          ],
        }],
      },
    ],
  },
  {
    id: 'd-calle-bus',
    title: "Автобус до центра",
    scene: "Вы на остановке спрашиваете про автобус",
    partner: "Луиса",
    level: 2,
    turns: [
      { who: 'partner', text: "Тоже ждёте автобус?", gloss: "¿Espera el autobús también?",
      alt: [
        { text: "Автобус ждёте?", gloss: "¿También espera el bus?" },
      ] },
      {
        who: 'me',
        task: "Sí, al centro. ¿Qué autobús tomo?",
        correct: { text: "Да, до центра. Каким автобусом мне ехать?", gloss: "Sí, al centro. ¿Qué autobús tomo?" },
        wrong: [
          { text: "Как я беру автобус?", gloss: "¿Cómo tomo el autobús?" },
          { text: "Какой автобус здесь?", gloss: "¿Qué autobús está aquí?" },
        ],
        alt: [{
          task: "Sí, voy al centro. ¿Cuál número?",
          correct: { text: "Да, я в центр. Какой номер?", gloss: "Sí, voy al centro. ¿Cuál número?" },
          wrong: [
            { text: "Беру центр в автобусе", gloss: "Tomo el centro en autobús" },
            { text: "Автобус в центре", gloss: "El autobús está al centro" },
          ],
        }],
      },
      { who: 'partner', text: "Номер три проходит здесь", gloss: "El número tres pasa por aquí",
      alt: [
        { text: "Третий проходит по этой улице", gloss: "El tres pasa por esta calle" },
      ] },
      {
        who: 'me',
        task: "¿Dónde está la parada?",
        correct: { text: "Где остановка?", gloss: "¿Dónde está la parada?" },
        wrong: [
          { text: "Когда остановка?", gloss: "¿Cuándo es la parada?" },
          { text: "Кто на остановке?", gloss: "¿Quién está en la parada?" },
        ],
        alt: [{
          task: "¿Y dónde queda la parada?",
          correct: { text: "А где находится остановка?", gloss: "¿Y dónde queda la parada?" },
          wrong: [
            { text: "Остановка — когда", gloss: "La parada es cuándo" },
            { text: "На остановке люди", gloss: "La parada tiene gente" },
          ],
        }],
      },
      { who: 'partner', text: "Здесь же, на углу", gloss: "Aquí mismo, en la esquina",
      alt: [
        { text: "Прямо здесь, на углу", gloss: "Justo aquí, en la esquina" },
      ] },
      {
        who: 'me',
        task: "¿Cuánto cuesta el boleto?",
        correct: { text: "Сколько стоит билет?", gloss: "¿Cuánto cuesta el boleto?" },
        wrong: [
          { text: "Сколько у вас билетов?", gloss: "¿Cuántos boletos tiene?" },
          { text: "Билет очень дорогой", gloss: "El boleto es muy caro" },
        ],
        alt: [{
          task: "¿Y cuánto cuesta el pasaje?",
          correct: { text: "А сколько стоит проезд?", gloss: "¿Y cuánto cuesta el pasaje?" },
          wrong: [
            { text: "Проезд имеет билеты", gloss: "El pasaje tiene boletos" },
            { text: "Дорого стоит билет сегодня", gloss: "Muy caro cuesta el boleto hoy" },
          ],
        }],
      },
      { who: 'partner', text: "Пять песо. Платите водителю", gloss: "Cinco pesos. El pago es al chofer",
      alt: [
        { text: "Пять песо, платится водителю", gloss: "Cinco pesos, se paga al chofer" },
      ] },
      {
        who: 'me',
        task: "Entiendo. ¿Y cada cuánto pasa?",
        correct: { text: "Понял. А как часто он ходит?", gloss: "Entiendo. ¿Y cada cuánto pasa?" },
        wrong: [
          { text: "Сколько лет он ходит?", gloss: "¿Cuántos años pasa?" },
          { text: "Как он проходит каждый день?", gloss: "¿Cómo pasa cada día?" },
        ],
        alt: [{
          task: "Claro. ¿Con qué frecuencia pasa?",
          correct: { text: "Ясно. С какой частотой ходит?", gloss: "Claro. ¿Con qué frecuencia pasa?" },
          wrong: [
            { text: "Проходит каждый сколько лет", gloss: "Pasa cada años cuántos" },
            { text: "Каждый день как проходит это", gloss: "Cada día cómo pasa esto" },
          ],
        }],
      },
      { who: 'partner', text: "Каждые десять минут, долго не ждите", gloss: "Cada diez minutos, no espere mucho",
      alt: [
        { text: "Каждые десять минут, вот-вот будет", gloss: "Cada diez minutos, casi ya viene" },
      ] },
      {
        who: 'me',
        task: "Perfecto, gracias por la ayuda",
        correct: { text: "Отлично, спасибо за помощь", gloss: "Perfecto, gracias por la ayuda" },
        wrong: [
          { text: "Спасибо за весь автобус", gloss: "Gracias por todo el autobús" },
          { text: "Без помощи, спасибо", gloss: "Sin ayuda, gracias" },
        ],
        alt: [{
          task: "Genial, muchas gracias",
          correct: { text: "Супер, большое спасибо", gloss: "Genial, muchas gracias" },
          wrong: [
            { text: "Автобус помогает отлично", gloss: "El autobús ayuda perfecto" },
            { text: "Без спасибо и без помощи", gloss: "Sin gracias y sin ayuda" },
          ],
        }],
      },
    ],
  },
  {
    id: 'd-hotel-llegada',
    title: "Заселение",
    scene: "Вы приходите в отель вечером",
    partner: "Карлос",
    level: 2,
    turns: [
      { who: 'partner', text: "Добрый вечер. У вас есть бронь?", gloss: "Buenas noches. ¿Tiene reserva?",
      alt: [
        { text: "Добрый вечер. Вы бронировали номер?", gloss: "Buenas noches. ¿Reservó habitación?" },
      ] },
      {
        who: 'me',
        task: "No, busco una habitación por una noche",
        correct: { text: "Нет, я ищу комнату на одну ночь", gloss: "No, busco una habitación por una noche" },
        wrong: [
          { text: "Да, я ищу ночь на комнату", gloss: "Sí, busco una noche por habitación" },
          { text: "У меня нет ночи сегодня", gloss: "No tengo noche hoy" },
        ],
        alt: [{
          task: "No reservé. Necesito un cuarto por la noche",
          correct: { text: "Не бронировал. Мне нужна комната на ночь", gloss: "No reservé. Necesito un cuarto por la noche" },
          wrong: [
            { text: "Бронировал ночь без комнаты", gloss: "Reservé una noche sin cuarto" },
            { text: "У ночи нет комнаты", gloss: "La noche no tiene cuarto" },
          ],
        }],
      },
      { who: 'partner', text: "У нас есть номер с кондиционером", gloss: "Tenemos una habitación con aire acondicionado",
      alt: [
        { text: "Есть комната с кондиционером", gloss: "Hay un cuarto con aire acondicionado" },
      ] },
      {
        who: 'me',
        task: "Perfecto. ¿Cuánto cuesta?",
        correct: { text: "Отлично. Сколько стоит?", gloss: "Perfecto. ¿Cuánto cuesta?" },
        wrong: [
          { text: "Сколько у него кондиционеров?", gloss: "¿Cuántos aires tiene?" },
          { text: "У меня деньги здесь", gloss: "Tengo el dinero aquí" },
        ],
        alt: [{
          task: "Bien. ¿Y el precio?",
          correct: { text: "Хорошо. А цена?", gloss: "Bien. ¿Y el precio?" },
          wrong: [
            { text: "Кондиционер имеет сколько", gloss: "El aire tiene cuántos" },
            { text: "Вот моя цена", gloss: "Aquí está mi precio" },
          ],
        }],
      },
      { who: 'partner', text: "Двадцать долларов, с завтраком включительно", gloss: "Veinte dólares, con desayuno incluido",
      alt: [
        { text: "Двадцать долларов, и завтрак включён", gloss: "Veinte dólares y el desayuno va incluido" },
      ] },
      {
        who: 'me',
        task: "Bien. La tomo por dos días",
        correct: { text: "Хорошо. Беру её на два дня", gloss: "Bien. La tomo por dos días" },
        wrong: [
          { text: "Хорошо. Два дня берут её", gloss: "Bien. Dos días toman la" },
          { text: "Беру два доллара за день", gloss: "Tomo dos dólares por día" },
        ],
        alt: [{
          task: "Trato hecho, por dos días",
          correct: { text: "Договорились, на два дня", gloss: "Trato hecho, por dos días" },
          wrong: [
            { text: "Два дня делают договоры", gloss: "Dos días hacen tratos" },
            { text: "Деньг берёт два доллара", gloss: "El día toma dos dólares" },
          ],
        }],
      },
      { who: 'partner', text: "Ваш паспорт, пожалуйста", gloss: "Su pasaporte, por favor",
      alt: [
        { text: "Паспорт, пожалуйста", gloss: "El pasaporte, por favor" },
      ] },
      {
        who: 'me',
        task: "Aquí tiene",
        correct: { text: "Вот, пожалуйста", gloss: "Aquí tiene" },
        wrong: [
          { text: "Вот я здесь", gloss: "Aquí estoy" },
          { text: "Он у меня дома", gloss: "Lo tengo en la casa" },
        ],
        alt: [{
          task: "Aquí lo tiene",
          correct: { text: "Вот он", gloss: "Aquí lo tiene" },
          wrong: [
            { text: "Я с моим домом", gloss: "Estoy con mi casa" },
            { text: "Дом имеет его", gloss: "La casa lo tiene a él" },
          ],
        }],
      },
      { who: 'partner', text: "Номер двенадцать, второй этаж. Вот ключ", gloss: "Habitación doce, segundo piso. Aquí está la llave",
      alt: [
        { text: "Двенадцатый, второй этаж. Ваш ключ", gloss: "La doce, segundo piso. Su llave" },
      ] },
      {
        who: 'me',
        task: "Gracias. ¿A qué hora es el desayuno?",
        correct: { text: "Спасибо. А в какое время завтрак?", gloss: "Gracias. ¿A qué hora es el desayuno?" },
        wrong: [
          { text: "Сколько времени у завтрака?", gloss: "¿Qué hora tiene el desayuno?" },
          { text: "Где завтракает время?", gloss: "¿Dónde desayuna la hora?" },
        ],
        alt: [{
          task: "Gracias. ¿Cuándo es el desayuno?",
          correct: { text: "Спасибо. Когда завтрак?", gloss: "Gracias. ¿Cuándo es el desayuno?" },
          wrong: [
            { text: "Завтрак имеет какие часы", gloss: "El desayuno tiene qué horas" },
            { text: "Время завтракает здесь", gloss: "La hora desayuna aquí" },
          ],
        }],
      },
      { who: 'partner', text: "С восьми до десяти на террасе", gloss: "De ocho a diez en la terraza",
      alt: [
        { text: "На террасе, с восьми до десяти", gloss: "En la terraza, de ocho a diez" },
      ] },
      {
        who: 'me',
        task: "Perfecto, buenas noches",
        correct: { text: "Отлично, доброй ночи", gloss: "Perfecto, buenas noches" },
        wrong: [
          { text: "Отлично, добрый день", gloss: "Perfecto, buenos días" },
          { text: "Отлично, добрый вечер", gloss: "Perfecto, buenas tardes" },
        ],
        alt: [{
          task: "Entendido, que descanses",
          correct: { text: "Понял, отдыхайте", gloss: "Entendido, que descanses" },
          wrong: [
            { text: "Добрые дни понятые", gloss: "Buenos días entendidos" },
            { text: "Ночь — идеальный вечер", gloss: "La noche es perfecta tarde" },
          ],
        }],
      },
    ],
  },
  {
    id: 'd-hotel-agua',
    title: "Нет горячей воды",
    scene: "Вы звоните на ресепшен из номера",
    partner: "Рауль",
    level: 3,
    turns: [
      { who: 'partner', text: "Ресепшен, добрый вечер. Всё хорошо?", gloss: "Recepción, buenas noches. ¿Todo bien?",
      alt: [
        { text: "Ресепшен. Что-то нужно?", gloss: "Recepción. ¿Necesita algo?" },
      ] },
      {
        who: 'me',
        task: "No. En mi habitación no hay agua caliente",
        correct: { text: "Нет. В моей комнате нет горячей воды", gloss: "No. En mi habitación no hay agua caliente" },
        wrong: [
          { text: "Моя комната — не горячая вода", gloss: "Mi habitación no es agua caliente" },
          { text: "В комнате нет моей воды", gloss: "No hay mi agua en la habitación" },
        ],
        alt: [{
          task: "Un problema: no hay agua caliente en el cuarto",
          correct: { text: "Проблема: в комнате нет горячей воды", gloss: "Un problema: no hay agua caliente en el cuarto" },
          wrong: [
            { text: "Комната — вода без проблемы", gloss: "El cuarto es agua sin problema" },
            { text: "Моя горячая вода не есть комната", gloss: "Mi agua caliente no hay cuarto" },
          ],
        }],
      },
      { who: 'partner', text: "В каком вы номере?", gloss: "¿En cuál habitación está usted?",
      alt: [
        { text: "А ваш номер комнаты?", gloss: "¿Y su número de cuarto?" },
      ] },
      {
        who: 'me',
        task: "En la doce, en el segundo piso",
        correct: { text: "В двенадцатом, на втором этаже", gloss: "En la doce, en el segundo piso" },
        wrong: [
          { text: "В двенадцатом, во второй этаж", gloss: "En el doce, en la segunda piso" },
          { text: "В два, на двенадцатом этаже", gloss: "En dos, en el piso doce" },
        ],
        alt: [{
          task: "La habitación doce, segundo piso",
          correct: { text: "Номер двенадцать, второй этаж", gloss: "La habitación doce, segundo piso" },
          wrong: [
            { text: "Этаж двенадцать, номер второй", gloss: "El piso doce, número segundo" },
            { text: "Два этажа в двенадцатом", gloss: "Dos pisos en la doce" },
          ],
        }],
      },
      { who: 'partner', text: "Сейчас же отправлю техника", gloss: "Ahora mismo mando al técnico",
      alt: [
        { text: "Вот прямо сейчас отправлю техника", gloss: "Ya mismo voy a mandar al técnico" },
      ] },
      {
        who: 'me',
        task: "Gracias. Y el aire acondicionado no funciona",
        correct: { text: "Спасибо. И ещё: кондиционер не работает", gloss: "Gracias. Y el aire acondicionado no funciona" },
        wrong: [
          { text: "Кондиционер работает не кондиционированный", gloss: "El aire funciona no acondicionado" },
          { text: "Новый техник не работает", gloss: "No funciona el técnico nuevo" },
        ],
        alt: [{
          task: "Gracias. Y el aire también está roto",
          correct: { text: "Спасибо. И кондиционер тоже сломан", gloss: "Gracias. Y el aire también está roto" },
          wrong: [
            { text: "Техник ломает кондиционер", gloss: "El técnico rompe el aire" },
            { text: "Тоже работает сломанный кондиционер", gloss: "También funciona el aire roto" },
          ],
        }],
      },
      { who: 'partner', text: "Сегодня это проблема, извините. Хотите другой номер?", gloss: "Es un problema hoy, lo siento. ¿Quiere otra habitación?",
      alt: [
        { text: "Извините. Переселить вас в другую комнату?", gloss: "Lo siento. ¿Le cambio de cuarto?" },
      ] },
      {
        who: 'me',
        task: "Si es posible, sí",
        correct: { text: "Если возможно, да", gloss: "Si es posible, sí" },
        wrong: [
          { text: "Возможно, что нет", gloss: "Es posible que no" },
          { text: "Да, это невозможно", gloss: "Sí es imposible" },
        ],
        alt: [{
          task: "Sí, si hay posibilidad",
          correct: { text: "Да, если есть возможность", gloss: "Sí, si hay posibilidad" },
          wrong: [
            { text: "Возможность — что нет", gloss: "La posibilidad es que no" },
            { text: "Невозможно, что да", gloss: "Es imposible que sí" },
          ],
        }],
      },
      { who: 'partner', text: "Даю вам четырнадцатый, побольше", gloss: "Le doy la catorce, más grande",
      alt: [
        { text: "Четырнадцатый свободен, он больше", gloss: "La catorce está libre, es más grande" },
      ] },
      {
        who: 'me',
        task: "Trato hecho. Muchas gracias",
        correct: { text: "Договорились. Большое спасибо", gloss: "Trato hecho. Muchas gracias" },
        wrong: [
          { text: "Договор плохо, спасибо", gloss: "Trato mal, gracias" },
          { text: "Спасибо за ничего сегодня", gloss: "Gracias por nada hoy" },
        ],
        alt: [{
          task: "De acuerdo. ¡Gracias!",
          correct: { text: "Согласен. Спасибо!", gloss: "De acuerdo. ¡Gracias!" },
          wrong: [
            { text: "Руки делают плохие договоры", gloss: "Las manos hacen tratos malos" },
            { text: "Сегодня никакого спасибо", gloss: "Hoy nada de gracias" },
          ],
        }],
      },
    ],
  },

  // ---------- Социум: друзья и small talk ----------
  {
    id: 'd-quedar',
    title: 'Quedamos',
    scene: 'Usted acuerda un paseo con Pedro',
    partner: 'Педро',
    level: 1,
    turns: [
      { who: 'partner', text: 'Привет, Ана! Чем займёмся сегодня?', gloss: '¡Hola, Ana! ¿Qué hacemos hoy?',
      alt: [
        { text: 'Привет, Ана! Сделаем что-нибудь сегодня?', gloss: '¡Hola, Ana! ¿Hacemos algo hoy?' },
      ] },
      {
        who: 'me',
        task: '¿Vamos al parque?',
        correct: { text: 'Пойдём в парк?', gloss: '¿Vamos al parque?' },
        wrong: [
          { text: 'Парк далеко?', gloss: '¿Está lejos el parque?' },
          { text: 'Я иду в парк', gloss: 'Voy al parque' },
        ],
        alt: [
          {
            task: '¿Y si vamos al parque?',
            correct: { text: 'А если пойдём в парк?', gloss: '¿Y si vamos al parque?' },
            wrong: [
              { text: 'Парк далеко?', gloss: '¿Está lejos el parque?' },
              { text: 'Я иду в парк', gloss: 'Voy al parque' },
            ],
          },
        ],
      },
      { who: 'partner', text: 'Хорошо. Во сколько?', gloss: 'Vale. ¿A qué hora?',
      alt: [
        { text: 'Да, хорошо. Когда?', gloss: 'Sí, vale. ¿Cuándo?' },
      ] },
      {
        who: 'me',
        task: 'A las cuatro',
        correct: { text: 'В четыре часа', gloss: 'A las cuatro' },
        wrong: [
          { text: 'Сейчас четыре часа', gloss: 'Son las cuatro' },
          { text: 'Мне четыре года', gloss: 'Tengo cuatro años' },
        ],
        alt: [
          {
            task: 'A las cuatro de la tarde',
            correct: { text: 'В четыре часа дня', gloss: 'A las cuatro de la tarde' },
            wrong: [
              { text: 'Сейчас четыре часа', gloss: 'Son las cuatro' },
              { text: 'Мне четыре года', gloss: 'Tengo cuatro años' },
            ],
          },
        ],
      },
      { who: 'partner', text: 'А где встретимся?', gloss: '¿Y dónde quedamos?',
      alt: [
        { text: 'А где увидимся?', gloss: '¿Y dónde nos vemos?' },
      ] },
      {
        who: 'me',
        task: 'Aquí, en la entrada',
        correct: { text: 'Здесь, у входа', gloss: 'Aquí, en la entrada' },
        wrong: [
          { text: 'Не знаю, где это', gloss: 'No sé dónde está' },
          { text: 'Я дома', gloss: 'Estoy en casa' },
        ],
        alt: [
          {
            task: 'Aquí, a la entrada del parque',
            correct: { text: 'Здесь, у входа в парк', gloss: 'Aquí, a la entrada del parque' },
            wrong: [
              { text: 'Не знаю, где это', gloss: 'No sé dónde está' },
              { text: 'Я дома', gloss: 'Estoy en casa' },
            ],
          },
        ],
      },
      { who: 'partner', text: 'Отлично. До четырёх!', gloss: 'Perfecto. ¡Hasta las cuatro!',
      alt: [
        { text: 'Отлично! До четырёх!', gloss: '¡Genial! ¡Hasta las cuatro!' },
      ] },
      {
        who: 'me',
        task: '¡Hasta luego!',
        correct: { text: 'До встречи!', gloss: '¡Hasta luego!' },
        wrong: [
          { text: 'Добрый день!', gloss: '¡Buenas tardes!' },
          { text: 'Не за что!', gloss: '¡De nada!' },
        ],
        alt: [
          {
            task: '¡Nos vemos!',
            correct: { text: 'Увидимся!', gloss: '¡Nos vemos!' },
            wrong: [
              { text: 'Добрый день!', gloss: '¡Buenas tardes!' },
              { text: 'Не за что!', gloss: '¡De nada!' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'd-tiempo',
    title: 'El tiempo',
    scene: 'La vecina le pregunta por el tiempo',
    partner: 'Соседка',
    level: 1,
    turns: [
      { who: 'partner', text: 'Добрый день! Какая сегодня погода?', gloss: '¡Buenas tardes! ¿Qué tiempo hace hoy?',
      alt: [
        { text: 'Здравствуйте! Как сегодня погода?', gloss: '¡Buenas! ¿Cómo está el tiempo hoy?' },
      ] },
      {
        who: 'me',
        task: 'Hoy hace calor',
        correct: { text: 'Сегодня жарко', gloss: 'Hoy hace calor' },
        wrong: [
          { text: 'Сегодня идёт дождь', gloss: 'Hoy llueve' },
          { text: 'Холодно', gloss: 'Hace frío' },
        ],
        alt: [
          {
            task: 'Hoy hace mucho calor',
            correct: { text: 'Сегодня очень жарко', gloss: 'Hoy hace mucho calor' },
            wrong: [
              { text: 'Сегодня идёт дождь', gloss: 'Hoy llueve' },
              { text: 'Холодно', gloss: 'Hace frío' },
            ],
          },
        ],
      },
      { who: 'partner', text: 'Правда? А здесь часто дождь!', gloss: '¿Sí? ¡Aquí llueve mucho!',
      alt: [
        { text: 'Правда? А здесь дождь идёт очень часто!', gloss: '¿De verdad? ¡Aquí llueve muchísimo!' },
      ] },
      {
        who: 'me',
        task: 'En mi país ahora es verano',
        correct: { text: 'В моей стране сейчас лето', gloss: 'En mi país ahora es verano' },
        wrong: [
          { text: 'Моя страна — лето (так не говорят)', gloss: 'Mi país es verano' },
          { text: 'У меня лето (так не говорят)', gloss: 'Tengo verano' },
        ],
        alt: [
          {
            task: 'En Rusia ahora es verano',
            correct: { text: 'В России сейчас лето', gloss: 'En Rusia ahora es verano' },
            wrong: [
              { text: 'Моя страна — лето (так не говорят)', gloss: 'Mi país es verano' },
              { text: 'У меня лето (так не говорят)', gloss: 'Tengo verano' },
            ],
          },
        ],
      },
      { who: 'partner', text: 'Здорово! Вам нравится лето?', gloss: '¡Qué bien! ¿Le gusta el verano?',
      alt: [
        { text: 'Здорово! А тебе нравится лето?', gloss: '¡Qué bien! ¿Y te gusta el verano?' },
      ] },
      {
        who: 'me',
        task: 'Sí, mucho. Pero no me gusta la lluvia',
        correct: { text: 'Да, очень. Но мне не нравится дождь', gloss: 'Sí, mucho. Pero no me gusta la lluvia' },
        wrong: [
          { text: 'Да, очень. Но дождя нет', gloss: 'Sí, mucho. Pero no llueve' },
          { text: 'Мне не нравится лето', gloss: 'No me gusta el verano' },
        ],
        alt: [
          {
            task: 'Sí, me gusta mucho. Pero la lluvia no',
            correct: { text: 'Да, нравится очень. А дождь — нет', gloss: 'Sí, me gusta mucho. Pero la lluvia no' },
            wrong: [
              { text: 'Да, очень. Но дождя нет', gloss: 'Sí, mucho. Pero no llueve' },
              { text: 'Мне не нравится лето', gloss: 'No me gusta el verano' },
            ],
          },
        ],
      },
      { who: 'partner', text: 'Ха-ха! До завтра!', gloss: '¡Jeje! ¡Hasta mañana!',
      alt: [
        { text: 'Ха-ха! Увидимся завтра!', gloss: '¡Jeje! ¡Nos vemos mañana!' },
      ] },
      {
        who: 'me',
        task: '¡Hasta mañana!',
        correct: { text: 'До завтра!', gloss: '¡Hasta mañana!' },
        wrong: [
          { text: 'Добрый день!', gloss: '¡Buenas tardes!' },
          { text: 'Не за что!', gloss: '¡De nada!' },
        ],
        alt: [
          {
            task: '¡Nos vemos mañana!',
            correct: { text: 'Увидимся завтра!', gloss: '¡Nos vemos mañana!' },
            wrong: [
              { text: 'Добрый день!', gloss: '¡Buenas tardes!' },
              { text: 'Не за что!', gloss: '¡De nada!' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'd-invitacion',
    title: 'Una invitación',
    scene: 'La vecina Elena invita a tomar café en su casa',
    partner: 'Элена',
    level: 2,
    turns: [
      { who: 'partner', text: 'Привет! Вам нравится район?', gloss: '¡Hola! ¿Le gusta el barrio?',
      alt: [
        { text: 'Привет! Как вам район?', gloss: '¡Hola! ¿Cómo le parece el barrio?' },
      ] },
      {
        who: 'me',
        task: 'Sí, mucho. La gente aquí es muy amable',
        correct: { text: 'Да, очень. Люди здесь очень добрые.', gloss: 'Sí, mucho. La gente aquí es muy amable' },
        wrong: [
          { text: 'Да, район старый', gloss: 'Sí, el barrio es viejo' },
          { text: 'Нет, я не отсюда', gloss: 'No, no soy de aquí' },
        ],
        alt: [
          {
            task: 'Sí, me gusta mucho. La gente aquí es muy amable',
            correct: { text: 'Да, нравится очень. Люди здесь очень добрые.', gloss: 'Sí, me gusta mucho. La gente aquí es muy amable' },
            wrong: [
              { text: 'Да, район старый', gloss: 'Sí, el barrio es viejo' },
              { text: 'Нет, я не отсюда', gloss: 'No, no soy de aquí' },
            ],
          },
        ],
      },
      { who: 'partner', text: 'Рада слышать. Слушайте, не хотите прийти ко мне на кофе в субботу?', gloss: 'Me alegra. Oye, ¿quiere venir a mi casa a tomar café el sábado?',
      alt: [
        { text: 'Рада слышать. Слушайте, у вас есть планы на субботу? Хотите кофе у меня дома?', gloss: 'Me alegra. Oye, ¿tiene planes el sábado? ¿Quiere tomar café en mi casa?' },
      ] },
      {
        who: 'me',
        task: '¡Con mucho gusto! ¿A qué hora?',
        correct: { text: 'С удовольствием! Во сколько?', gloss: '¡Con mucho gusto! ¿A qué hora?' },
        wrong: [
          { text: 'Да, я хочу кофе сейчас', gloss: 'Sí, quiero café ahora' },
          { text: 'В субботу мой день рождения', gloss: 'El sábado es mi cumpleaños' },
        ],
        alt: [
          {
            task: '¡Gracias, con gusto! ¿Cuándo?',
            correct: { text: 'Спасибо, с радостью! Когда?', gloss: '¡Gracias, con gusto! ¿Cuándo?' },
            wrong: [
              { text: 'Да, я хочу кофе сейчас', gloss: 'Sí, quiero café ahora' },
              { text: 'В субботу мой день рождения', gloss: 'El sábado es mi cumpleaños' },
            ],
          },
        ],
      },
      { who: 'partner', text: 'В пять вечера. Мой дом — зелёная дверь.', gloss: 'A las cinco de la tarde. Mi casa es la puerta verde.',
      alt: [
        { text: 'В пять вечера. Дом с зелёной дверью.', gloss: 'A las cinco de la tarde. Es la casa de la puerta verde.' },
      ] },
      {
        who: 'me',
        task: 'Vale. ¿Traigo algo?',
        correct: { text: 'Хорошо. Мне что-нибудь принести?', gloss: 'Vale. ¿Traigo algo?' },
        wrong: [
          { text: 'Где кофе?', gloss: '¿Dónde está el café?' },
          { text: 'Я не могу ничего принести', gloss: 'No puedo traer nada' },
        ],
        alt: [
          {
            task: 'Vale. ¿Llevo algo?',
            correct: { text: 'Хорошо. Мне взять что-нибудь (с собой)?', gloss: 'Vale. ¿Llevo algo?' },
            wrong: [
              { text: 'Где кофе?', gloss: '¿Dónde está el café?' },
              { text: 'Я не могу ничего принести', gloss: 'No puedo traer nada' },
            ],
          },
        ],
      },
      { who: 'partner', text: 'Только вас. До субботы!', gloss: 'Solo usted. ¡Hasta el sábado!',
      alt: [
        { text: 'Только вас, ничего больше. Увидимся в субботу!', gloss: 'Solo usted, nada más. ¡Nos vemos el sábado!' },
      ] },
      {
        who: 'me',
        task: '¡Hasta el sábado! ¡Gracias!',
        correct: { text: 'До субботы! Спасибо!', gloss: '¡Hasta el sábado! ¡Gracias!' },
        wrong: [
          { text: 'До завтра!', gloss: '¡Hasta mañana!' },
          { text: 'Доброй ночи!', gloss: '¡Buenas noches!' },
        ],
        alt: [
          {
            task: '¡Nos vemos el sábado! ¡Muchas gracias!',
            correct: { text: 'Увидимся в субботу! Спасибо большое!', gloss: '¡Nos vemos el sábado! ¡Muchas gracias!' },
            wrong: [
              { text: 'До завтра!', gloss: '¡Hasta mañana!' },
              { text: 'Доброй ночи!', gloss: '¡Buenas noches!' },
            ],
          },
        ],
      },
    ],
  },
]

/** Найти диалог по идентификатору (deep-link ?d=id) */
export function getDialogue(id: string): Dialogue | undefined {
  return DIALOGUES.find((d) => d.id === id)
}

/** Число реплик диалога (для карточки в списке) */
export function dialogueTurnCount(d: Dialogue): number {
  return d.turns.length
}
