// ============================================================
// shared/dialogues.ts — мини-диалоги (волна 3, зеркало vamos).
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
}

/** Ход учащегося: что сказать (по-испански) и варианты ответа */
export interface DialogueMeTurn {
  who: 'me'
  /** Задание: предложение, которое нужно выразить по-русски */
  task: string
  correct: DialogueOption
  /** Отвлекающие варианты — ровно два (итого 3 кнопки) */
  wrong: DialogueOption[]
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
  // ---------- Supervivencia: conocerse y comunicarse ----------
  {
    id: 'd-hola',
    title: 'Conocerse',
    scene: 'Ha conocido a María en el parque',
    partner: 'María',
    level: 1,
    turns: [
      { who: 'partner', text: 'Привет! Как дела?', gloss: '¡Hola! ¿Qué tal?' },
      {
        who: 'me',
        task: 'Bien, gracias. ¿Y tú?',
        correct: { text: 'Хорошо, спасибо. А у тебя?', gloss: 'Bien, gracias. ¿Y tú?' },
        wrong: [
          { text: 'Я из Мексики', gloss: 'Soy de México' },
          { text: 'У меня два брата', gloss: 'Tengo dos hermanos' },
        ],
      },
      { who: 'partner', text: 'Отлично. Как тебя зовут?', gloss: 'Muy bien. ¿Cómo te llamas?' },
      {
        who: 'me',
        task: 'Me llamo Ana',
        correct: { text: 'Меня зовут Ана', gloss: 'Me llamo Ana' },
        wrong: [
          { text: 'Мне двадцать лет', gloss: 'Tengo veinte años' },
          { text: 'Её зовут Ана', gloss: 'Ella se llama Ana' },
        ],
      },
      { who: 'partner', text: 'Очень приятно, Ана. Я Мария.', gloss: 'Mucho gusto, Ana. Soy María.' },
      {
        who: 'me',
        task: 'Igualmente',
        correct: { text: 'Взаимно', gloss: 'Igualmente' },
        wrong: [
          { text: 'Не за что', gloss: 'De nada' },
          { text: 'Извините', gloss: 'Perdón' },
        ],
      },
      { who: 'partner', text: 'Откуда ты?', gloss: '¿De dónde eres?' },
      {
        who: 'me',
        task: 'Soy de Rusia',
        correct: { text: 'Я из России', gloss: 'Soy de Rusia' },
        wrong: [
          { text: 'Я еду в Россию', gloss: 'Voy a Rusia' },
          { text: 'Я говорю по-русски', gloss: 'Hablo ruso' },
        ],
      },
      { who: 'partner', text: 'Как здорово! До встречи, Ана!', gloss: '¡Qué bonito! ¡Hasta luego, Ana!' },
      {
        who: 'me',
        task: '¡Hasta luego!',
        correct: { text: 'До встречи!', gloss: '¡Hasta luego!' },
        wrong: [
          { text: 'Доброй ночи!', gloss: '¡Buenas noches!' },
          { text: 'Очень приятно!', gloss: '¡Mucho gusto!' },
        ],
      },
    ],
  },
  {
    id: 'd-despacio',
    title: 'Repita, por favor',
    scene: 'Luis habla demasiado rápido: usted pide que repita',
    partner: 'Luis',
    level: 2,
    turns: [
      {
        who: 'partner',
        text: 'Привет! Ты уже знаешь новый рынок? Он потрясающий, там продаётся всё и он рядом с площадью…',
        gloss: '¡Hola! ¿Ya conoces el mercado nuevo? Está increíble, vende de todo y está cerca de la plaza...',
      },
      {
        who: 'me',
        task: 'Perdón, no entiendo. Más despacio, por favor',
        correct: {
          text: 'Извините, я не понимаю. Медленнее, пожалуйста',
          gloss: 'Perdón, no entiendo. Más despacio, por favor',
        },
        wrong: [
          { text: 'Извините, у меня нет времени', gloss: 'Perdón, no tengo tiempo' },
          { text: 'Да, рынок потрясающий!', gloss: '¡Sí, el mercado es increíble!' },
        ],
      },
      {
        who: 'partner',
        text: 'Конечно! Спрашиваю: ты уже знаешь… новый… рынок?',
        gloss: '¡Claro! Pregunto: ¿ya conoces... el mercado... nuevo?',
      },
      {
        who: 'me',
        task: 'No, todavía no. ¿Está lejos?',
        correct: { text: 'Нет, ещё нет. Он далеко?', gloss: 'No, todavía no. ¿Está lejos?' },
        wrong: [
          { text: 'Да, я уже знаю рынок', gloss: 'Sí, ya conozco el mercado' },
          { text: 'Как добраться до рынка?', gloss: '¿Cómo llego al mercado?' },
        ],
      },
      {
        who: 'partner',
        text: 'Нет, он здесь, в двух кварталах. Пойдём вместе, если хочешь.',
        gloss: 'No, está aquí, a dos calles. Vamos juntos si quieres.',
      },
      {
        who: 'me',
        task: '¡Gracias! Vamos',
        correct: { text: 'Спасибо! Пойдём', gloss: '¡Gracias! Vamos' },
        wrong: [
          { text: 'Спасибо! До свидания!', gloss: '¡Gracias! ¡Adiós!' },
          { text: 'Спасибо за кофе!', gloss: '¡Gracias por el café!' },
        ],
      },
      {
        who: 'partner',
        text: 'Хорошо, пойдём! Мне тоже нужно купить фруктов.',
        gloss: '¡Vale, vamos! Yo también quiero comprar fruta.',
      },
      {
        who: 'me',
        task: '¡Perfecto! ¿Y después un café?',
        correct: { text: 'Отлично! А после — кофе?', gloss: '¡Perfecto! ¿Y después un café?' },
        wrong: [
          { text: 'Кофе холодный', gloss: 'El café está frío' },
          { text: 'Я не хочу фрукты', gloss: 'No quiero fruta' },
        ],
      },
    ],
  },
  {
    id: 'd-cafe',
    title: 'En el café',
    scene: 'Usted pide café al camarero',
    partner: 'Camarero',
    level: 1,
    turns: [
      { who: 'partner', text: 'Добрый день! Что желаете?', gloss: '¡Buenos días! ¿Qué desea?' },
      {
        who: 'me',
        task: 'Un café con leche, por favor',
        correct: { text: 'Кофе с молоком, пожалуйста', gloss: 'Un café con leche, por favor' },
        wrong: [
          { text: 'Кофе без молока', gloss: 'Un café sin leche' },
          { text: 'Я хочу съесть хлеб', gloss: 'Quiero comer un pan' },
        ],
      },
      { who: 'partner', text: 'Что-нибудь ещё?', gloss: '¿Algo más?' },
      {
        who: 'me',
        task: 'Una tostada. ¿Cuánto cuesta?',
        correct: { text: 'Тостада. Сколько это стоит?', gloss: 'Una tostada. ¿Cuánto cuesta?' },
        wrong: [
          { text: 'Столик у окна', gloss: 'Una mesa cerca de la ventana' },
          { text: 'Нет, спасибо', gloss: 'No, gracias' },
        ],
      },
      { who: 'partner', text: 'Тостада — пять песо.', gloss: 'La tostada son cinco pesos.' },
      {
        who: 'me',
        task: 'Vale. Y agua, por favor',
        correct: { text: 'Хорошо. И воду, пожалуйста', gloss: 'Vale. Y agua, por favor' },
        wrong: [
          { text: 'Хорошо. И вода холодная', gloss: 'Vale. Y agua está fría' },
          { text: 'Я не хочу воду', gloss: 'No quiero agua' },
        ],
      },
      { who: 'partner', text: 'Сейчас принесу. Приятного аппетита!', gloss: 'Ahora mismo. ¡Buen provecho!' },
      {
        who: 'me',
        task: '¡Gracias!',
        correct: { text: 'Спасибо!', gloss: '¡Gracias!' },
        wrong: [
          { text: 'Извините!', gloss: '¡Perdón!' },
          { text: 'Будь здоров!', gloss: '¡Salud!' },
        ],
      },
    ],
  },
  {
    id: 'd-calle',
    title: 'Cómo llegar',
    scene: 'Usted busca el mercado en una ciudad desconocida',
    partner: 'Peatón',
    level: 1,
    turns: [
      { who: 'partner', text: 'Здравствуйте! Вам нужна помощь?', gloss: '¡Buenas! ¿Necesita ayuda?' },
      {
        who: 'me',
        task: 'Sí. ¿Dónde está el mercado?',
        correct: { text: 'Да. Где рынок?', gloss: 'Sí. ¿Dónde está el mercado?' },
        wrong: [
          { text: 'Да. Где туалет?', gloss: 'Sí. ¿Dónde está el baño?' },
          { text: 'Нет, я турист', gloss: 'No, soy turista' },
        ],
      },
      {
        who: 'partner',
        text: 'Рынок близко. Всё прямо и потом направо.',
        gloss: 'El mercado está cerca. Todo recto y a la derecha.',
      },
      {
        who: 'me',
        task: '¿Y la farmacia, está lejos?',
        correct: { text: 'А аптека далеко?', gloss: '¿Y la farmacia, está lejos?' },
        wrong: [
          { text: 'Аптека большая?', gloss: '¿La farmacia es grande?' },
          { text: 'Аптека открыта?', gloss: '¿La farmacia está abierta?' },
        ],
      },
      { who: 'partner', text: 'Нет, пять минут пешком.', gloss: 'No, cinco minutos a pie.' },
      {
        who: 'me',
        task: 'Muchas gracias',
        correct: { text: 'Большое спасибо', gloss: 'Muchas gracias' },
        wrong: [
          { text: 'Не за что', gloss: 'De nada' },
          { text: 'Мне жаль', gloss: 'Lo siento' },
        ],
      },
      { who: 'partner', text: 'Не за что! Хорошего дня!', gloss: '¡De nada! ¡Buen día!' },
      {
        who: 'me',
        task: '¡Igualmente!',
        correct: { text: 'И вам того же!', gloss: '¡Igualmente!' },
        wrong: [
          { text: 'Приятного аппетита!', gloss: '¡Buen provecho!' },
          { text: 'Извините!', gloss: '¡Perdón!' },
        ],
      },
    ],
  },
  {
    id: 'd-taxi',
    title: 'En el taxi',
    scene: 'Usted toma un taxi al hotel',
    partner: 'Taxista',
    level: 1,
    turns: [
      { who: 'partner', text: 'Здравствуйте! Куда едем?', gloss: '¡Buenas! ¿A dónde vamos?' },
      {
        who: 'me',
        task: 'Al hotel Azteca, por favor',
        correct: { text: 'К отелю «Ацтека», пожалуйста', gloss: 'Al hotel Azteca, por favor' },
        wrong: [
          { text: 'Где отель «Ацтека»?', gloss: '¿Dónde está el hotel Azteca?' },
          { text: 'Я из отеля «Ацтека»', gloss: 'Vengo del hotel Azteca' },
        ],
      },
      {
        who: 'partner',
        text: 'Хорошо. Минут двадцать — улица забита.',
        gloss: 'Vale. Son unos veinte minutos, la calle está llena.',
      },
      {
        who: 'me',
        task: 'Vale. ¿Cuánto cuesta?',
        correct: { text: 'Хорошо. Сколько это стоит?', gloss: 'Vale. ¿Cuánto cuesta?' },
        wrong: [
          { text: 'Это двадцать песо', gloss: 'Son veinte pesos' },
          { text: 'Улица полная?', gloss: '¿La calle está llena?' },
        ],
      },
      { who: 'partner', text: 'Около двухсот песо.', gloss: 'Unos doscientos pesos.' },
      {
        who: 'me',
        task: 'Vale. Pare aquí, por favor',
        correct: { text: 'Хорошо. Остановитесь здесь, пожалуйста', gloss: 'Vale. Pare aquí, por favor' },
        wrong: [
          { text: 'Остановитесь в отеле, пожалуйста', gloss: 'Pare en el hotel, por favor' },
          { text: 'Отель дорогой?', gloss: '¿El hotel es caro?' },
        ],
      },
      { who: 'partner', text: 'Мы на месте. Двести песо, пожалуйста.', gloss: 'Aquí está. Doscientos pesos, por favor.' },
      {
        who: 'me',
        task: 'Tome. ¡Gracias!',
        correct: { text: 'Держите. Спасибо!', gloss: 'Tome. ¡Gracias!' },
        wrong: [
          { text: 'Сколько с меня?', gloss: '¿Cuánto es?' },
          { text: 'Не за что', gloss: 'De nada' },
        ],
      },
    ],
  },
  {
    id: 'd-tienda',
    title: 'En el mercado',
    scene: 'Usted compra frutas al vendedor',
    partner: 'Vendedor',
    level: 1,
    turns: [
      { who: 'partner', text: 'Здравствуйте! Что хотите?', gloss: '¡Hola! ¿Qué quiere?' },
      {
        who: 'me',
        task: 'Quiero mangos, por favor',
        correct: { text: 'Я хочу манго, пожалуйста', gloss: 'Quiero mangos, por favor' },
        wrong: [
          { text: 'Я хочу на рынок', gloss: 'Quiero ir al mercado' },
          { text: 'У меня есть манго', gloss: 'Tengo un mango' },
        ],
      },
      { who: 'partner', text: 'Сколько манго?', gloss: '¿Cuántos mangos?' },
      {
        who: 'me',
        task: 'Cuatro. ¿Cuánto cuestan?',
        correct: { text: 'Четыре. Сколько они стоят?', gloss: 'Cuatro. ¿Cuánto cuestan?' },
        wrong: [
          { text: 'Четыре. Сколько у вас их?', gloss: 'Cuatro. ¿Cuántos tiene?' },
          { text: 'Три. Как вы?', gloss: 'Tres. ¿Cómo está usted?' },
        ],
      },
      { who: 'partner', text: 'Десять песо.', gloss: 'Son diez pesos.' },
      {
        who: 'me',
        task: 'Vale. Y pan, por favor',
        correct: { text: 'Хорошо. И хлеб, пожалуйста', gloss: 'Vale. Y pan, por favor' },
        wrong: [
          { text: 'Хорошо. Хлеб здесь', gloss: 'Vale. El pan está aquí' },
          { text: 'Я не хочу хлеб', gloss: 'No quiero pan' },
        ],
      },
      { who: 'partner', text: 'Что-нибудь ещё?', gloss: '¿Algo más?' },
      {
        who: 'me',
        task: 'No, esto es todo. ¡Gracias!',
        correct: { text: 'Нет, это всё. Спасибо!', gloss: 'No, esto es todo. ¡Gracias!' },
        wrong: [
          { text: 'Да, я хочу ещё', gloss: 'Sí, quiero más' },
          { text: 'Где это?', gloss: '¿Dónde está?' },
        ],
      },
    ],
  },
  // ---------- Supervivencia: situaciones más largas ----------
  {
    id: 'd-restaurante',
    title: 'En el restaurante',
    scene: 'Usted cena en un restaurante: pedido y cuenta',
    partner: 'Camarero',
    level: 2,
    turns: [
      { who: 'partner', text: 'Добрый вечер! Столик на двоих?', gloss: '¡Buenas noches! ¿Una mesa para dos?' },
      {
        who: 'me',
        task: 'Sí, para dos, por favor',
        correct: { text: 'Да, на двоих, пожалуйста', gloss: 'Sí, para dos, por favor' },
        wrong: [
          { text: 'Нет, я один', gloss: 'No, soy solo uno' },
          { text: 'Да, на завтра', gloss: 'Sí, para mañana' },
        ],
      },
      {
        who: 'partner',
        text: 'Вот меню. Что будете брать?',
        gloss: 'Aquí tienen el menú. ¿Qué van a tomar?',
      },
      {
        who: 'me',
        task: 'Quiero pollo con arroz y una limonada',
        correct: { text: 'Я хочу курицу с рисом и лимонад', gloss: 'Quiero pollo con arroz y una limonada' },
        wrong: [
          { text: 'У вас есть курица с рисом?', gloss: '¿Tienen pollo con arroz?' },
          { text: 'Я хочу посмотреть меню', gloss: 'Quiero ver el menú' },
        ],
      },
      { who: 'partner', text: 'Отлично. Что-нибудь на десерт?', gloss: 'Muy bien. ¿Algo de postre?' },
      {
        who: 'me',
        task: 'Gracias, nada más. La cuenta, por favor',
        correct: { text: 'Спасибо, ничего больше. Счёт, пожалуйста', gloss: 'Gracias, nada más. La cuenta, por favor' },
        wrong: [
          { text: 'Да, я хочу десерт', gloss: 'Sí, quiero un postre' },
          { text: 'Сколько стоит десерт?', gloss: '¿Cuánto cuesta el postre?' },
        ],
      },
      { who: 'partner', text: 'Четыреста песо.', gloss: 'Son cuatrocientos pesos.' },
      {
        who: 'me',
        task: 'Aquí tiene. ¡Muy rico, gracias!',
        correct: { text: 'Вот. Очень вкусно, спасибо!', gloss: 'Aquí tiene. ¡Muy rico, gracias!' },
        wrong: [
          { text: 'Где еда?', gloss: '¿Dónde está la comida?' },
          { text: 'Счёт маленький', gloss: 'La cuenta es pequeña' },
        ],
      },
    ],
  },
  {
    id: 'd-hotel',
    title: 'En el hotel',
    scene: 'Registro en el hotel: habitación, llave, desayuno',
    partner: 'Recepcionista',
    level: 2,
    turns: [
      { who: 'partner', text: 'Добрый день! У вас есть бронь?', gloss: '¡Buenas tardes! ¿Tiene una reservación?' },
      {
        who: 'me',
        task: 'Sí, a nombre de Ivanov, dos noches',
        correct: { text: 'Да, на имя Иванов, на две ночи', gloss: 'Sí, a nombre de Ivanov, dos noches' },
        wrong: [
          { text: 'Да, у меня два чемодана', gloss: 'Sí, tengo dos maletas' },
          { text: 'Нет, я в отпуске', gloss: 'No, estoy de vacaciones' },
        ],
      },
      {
        who: 'partner',
        text: 'Отлично. Ваш номер — 210, вот ключ.',
        gloss: 'Perfecto. Su habitación es la 210, aquí tiene la llave.',
      },
      {
        who: 'me',
        task: 'Gracias. ¿El desayuno está incluido?',
        correct: { text: 'Спасибо. Завтрак включён?', gloss: 'Gracias. ¿El desayuno está incluido?' },
        wrong: [
          { text: 'Где завтрак?', gloss: '¿Dónde está el desayuno?' },
          { text: 'Мне нужны два ключа', gloss: 'Quiero dos llaves' },
        ],
      },
      {
        who: 'partner',
        text: 'Да, включён — с семи до десяти, в столовой.',
        gloss: 'Sí, está incluido, de siete a diez en el comedor.',
      },
      {
        who: 'me',
        task: 'Perfecto. ¿Y a qué hora es la salida?',
        correct: { text: 'Отлично. А во сколько выезд?', gloss: 'Perfecto. ¿Y a qué hora es la salida?' },
        wrong: [
          { text: 'Во сколько приходит автобус?', gloss: '¿A qué hora llega el autobús?' },
          { text: 'Выход далеко?', gloss: '¿La salida está lejos?' },
        ],
      },
      { who: 'partner', text: 'В одиннадцать. Хорошего отдыха!', gloss: 'A las once. ¡Que descansen!' },
      {
        who: 'me',
        task: 'Gracias, ¡buenas noches!',
        correct: { text: 'Спасибо, доброй ночи!', gloss: 'Gracias, ¡buenas noches!' },
        wrong: [
          { text: 'Приятного аппетита!', gloss: '¡Buen provecho!' },
          { text: 'До завтрака!', gloss: '¡Hasta el desayuno!' },
        ],
      },
    ],
  },
  {
    id: 'd-farmacia',
    title: 'En la farmacia',
    scene: 'Le duele la cabeza: pide algo en la farmacia',
    partner: 'Farmacéutico',
    level: 2,
    turns: [
      { who: 'partner', text: 'Здравствуйте! Чем могу помочь?', gloss: '¡Buenas! ¿En qué le puedo ayudar?' },
      {
        who: 'me',
        task: 'Me duele la cabeza. Algo para el dolor, por favor',
        correct: {
          text: 'У меня болит голова. Что-нибудь от боли, пожалуйста',
          gloss: 'Me duele la cabeza. Algo para el dolor, por favor',
        },
        wrong: [
          { text: 'У вас болит голова?', gloss: '¿Le duele la cabeza?' },
          { text: 'У меня болит ступня', gloss: 'Me duele el pie' },
        ],
      },
      { who: 'partner', text: 'Как давно болит?', gloss: '¿Desde cuándo le duele?' },
      {
        who: 'me',
        task: 'Desde ayer, en la noche',
        correct: { text: 'Со вчера, ночью', gloss: 'Desde ayer, en la noche' },
        wrong: [
          { text: 'С семи утра', gloss: 'Desde las siete de la mañana' },
          { text: 'Как давно вы принимаете лекарство?', gloss: '¿Desde cuándo toma medicina?' },
        ],
      },
      {
        who: 'partner',
        text: 'Есть такие таблетки. Принимайте по одной каждые восемь часов.',
        gloss: 'Tengo estas pastillas. Tome una cada ocho horas.',
      },
      {
        who: 'me',
        task: 'Vale. ¿Y hay algo para la tos?',
        correct: { text: 'Хорошо. А есть что-нибудь от кашля?', gloss: 'Vale. ¿Y hay algo para la tos?' },
        wrong: [
          { text: 'Мне нужны двадцать таблеток', gloss: 'Quiero veinte pastillas' },
          { text: 'Я не принимаю лекарства', gloss: 'No tomo medicina' },
        ],
      },
      {
        who: 'partner',
        text: 'Да, вот. Сироп от кашля — тридцать песо.',
        gloss: 'Sí, aquí tiene. Jarabe para la tos, treinta pesos.',
      },
      {
        who: 'me',
        task: 'Me llevo los dos. ¡Gracias!',
        correct: { text: 'Возьму оба. Спасибо!', gloss: 'Me llevo los dos. ¡Gracias!' },
        wrong: [
          { text: 'Только сироп, спасибо', gloss: 'Solo el jarabe, gracias' },
          { text: 'Сколько стоит всё вместе?', gloss: '¿Cuánto cuesta todo?' },
        ],
      },
    ],
  },
  {
    id: 'd-ropa',
    title: 'En la tienda de ropa',
    scene: 'Usted elige una camisa en la tienda',
    partner: 'Vendedora',
    level: 2,
    turns: [
      { who: 'partner', text: 'Заходите! Могу вам чем-то помочь?', gloss: '¡Pase! ¿Puedo ayudarle en algo?' },
      {
        who: 'me',
        task: 'Sí, busco una camisa. ¿Tiene talla M?',
        correct: { text: 'Да, я ищу рубашку. Есть размер М?', gloss: 'Sí, busco una camisa. ¿Tiene talla M?' },
        wrong: [
          { text: 'Я ищу магазин', gloss: 'Busco una tienda' },
          { text: 'Рубашка для меня?', gloss: '¿La camisa es para mí?' },
        ],
      },
      {
        who: 'partner',
        text: 'Да, здесь есть рубашки всех размеров. Какой цвет хотите?',
        gloss: 'Sí, aquí hay camisas de todas las tallas. ¿Qué color quiere?',
      },
      {
        who: 'me',
        task: 'Azul, por favor',
        correct: { text: 'Синюю, пожалуйста', gloss: 'Azul, por favor' },
        wrong: [
          { text: 'Нет, спасибо', gloss: 'No, gracias' },
          { text: 'Я хочу две рубашки', gloss: 'Quiero dos camisas' },
        ],
      },
      { who: 'partner', text: 'Вот. Хотите примерить?', gloss: 'Aquí tiene. ¿Quiere probársela?' },
      {
        who: 'me',
        task: 'Sí. ¿Dónde está el probador?',
        correct: { text: 'Да. Где примерочная?', gloss: 'Sí. ¿Dónde está el probador?' },
        wrong: [
          { text: 'Рубашка синяя?', gloss: '¿La camisa es azul?' },
          { text: 'Где рубашка?', gloss: '¿Dónde está la camisa?' },
        ],
      },
      {
        who: 'partner',
        text: 'Там, в углу… Как вам сидит?',
        gloss: 'Allí, en la esquina... ¿Cómo le queda?',
      },
      {
        who: 'me',
        task: '¡Muy bien! ¿Cuánto cuesta?',
        correct: { text: 'Очень хорошо! Сколько стоит?', gloss: '¡Muy bien! ¿Cuánto cuesta?' },
        wrong: [
          { text: 'Где примерочная?', gloss: '¿Dónde está el probador?' },
          { text: 'Рубашка синяя', gloss: 'La camisa es azul' },
        ],
      },
    ],
  },
  {
    id: 'd-bus',
    title: 'En la estación de autobuses',
    scene: 'Usted compra un boleto de autobús',
    partner: 'Taquillero',
    level: 2,
    turns: [
      { who: 'partner', text: 'Здравствуйте! Куда едете?', gloss: '¡Buenas! ¿A dónde viaja?' },
      {
        who: 'me',
        task: 'A Oaxaca, mañana por la mañana',
        correct: { text: 'В Оахаку, завтра утром', gloss: 'A Oaxaca, mañana por la mañana' },
        wrong: [
          { text: 'Я из Оахаки', gloss: 'Vengo de Oaxaca' },
          { text: 'Этот автобус идёт в Оахаку?', gloss: '¿Este autobús va a Oaxaca?' },
        ],
      },
      {
        who: 'partner',
        text: 'Есть рейс в семь и в десять. Какой хотите?',
        gloss: 'Hay uno a las siete y otro a las diez. ¿Cuál quiere?',
      },
      {
        who: 'me',
        task: 'El de las siete. ¿Cuánto cuesta el boleto?',
        correct: { text: 'В семь. Сколько стоит билет?', gloss: 'El de las siete. ¿Cuánto cuesta el boleto?' },
        wrong: [
          { text: 'Билет стоит двести песо', gloss: 'El boleto cuesta doscientos pesos' },
          { text: 'Автобус большой?', gloss: '¿El autobús es grande?' },
        ],
      },
      {
        who: 'partner',
        text: 'Двести песо. У окна или у прохода?',
        gloss: 'Doscientos pesos. ¿Ventanilla o pasillo?',
      },
      {
        who: 'me',
        task: 'Ventanilla, por favor',
        correct: { text: 'У окна, пожалуйста', gloss: 'Ventanilla, por favor' },
        wrong: [
          { text: 'Окно открыто', gloss: 'La ventana está abierta' },
          { text: 'Нет, на сиденье', gloss: 'No, en el asiento' },
        ],
      },
      {
        who: 'partner',
        text: 'Вот ваш билет. Отправление с платформы пять.',
        gloss: 'Aquí tiene su boleto. Sale del andén cinco.',
      },
      {
        who: 'me',
        task: 'Gracias. ¿El autobús llega a tiempo?',
        correct: { text: 'Спасибо! А автобус приходит вовремя?', gloss: 'Gracias. ¿El autobús llega a tiempo?' },
        wrong: [
          { text: 'Куда приходит автобус?', gloss: '¿Dónde llega el autobús?' },
          { text: 'Платформа далеко?', gloss: '¿El andén está lejos?' },
        ],
      },
    ],
  },
  {
    id: 'd-perdido',
    title: 'El teléfono perdido',
    scene: 'No encuentra su teléfono y pide ayuda en la recepción',
    partner: 'Recepcionista',
    level: 3,
    turns: [
      { who: 'partner', text: 'Добрый вечер! Чем могу вам помочь?', gloss: '¡Buenas noches! ¿En qué puedo ayudarle?' },
      {
        who: 'me',
        task: 'Disculpe, no encuentro mi teléfono',
        correct: { text: 'Извините, я не нахожу мой телефон', gloss: 'Disculpe, no encuentro mi teléfono' },
        wrong: [
          { text: 'Где мой ключ?', gloss: '¿Dónde está mi llave?' },
          { text: 'Мой телефон выключен', gloss: 'Mi teléfono está apagado' },
        ],
      },
      {
        who: 'partner',
        text: 'Думаете, вы оставили его здесь, в отеле?',
        gloss: '¿Cree que lo dejó aquí, en el hotel?',
      },
      {
        who: 'me',
        task: 'Creo que en el restaurante del hotel',
        correct: { text: 'Думаю, в ресторане отеля', gloss: 'Creo que en el restaurante del hotel' },
        wrong: [
          { text: 'Думаю, ресторан большой', gloss: 'Creo que el restaurante es grande' },
          { text: 'Нет, я здесь не живу', gloss: 'No, yo no vivo aquí' },
        ],
      },
      {
        who: 'partner',
        text: 'Одну минуту… Смотрите, вот он! На столе номер три.',
        gloss: 'Un momento... ¡Mire, aquí está! En la mesa tres.',
      },
      {
        who: 'me',
        task: '¡Qué alegría! ¡Muchas gracias!',
        correct: { text: 'Какое счастье! Спасибо большое!', gloss: '¡Qué alegría! ¡Muchas gracias!' },
        wrong: [
          { text: 'Как неловко!', gloss: '¡Qué pena!' },
          { text: 'Где стол номер три?', gloss: '¿Dónde está la mesa tres?' },
        ],
      },
      { who: 'partner', text: 'Не за что. Доброй ночи!', gloss: 'De nada. ¡Buenas noches!' },
      {
        who: 'me',
        task: '¡Buenas noches!',
        correct: { text: 'Доброй ночи!', gloss: '¡Buenas noches!' },
        wrong: [
          { text: 'Добрый день!', gloss: '¡Buenos días!' },
          { text: 'Приятного аппетита!', gloss: '¡Buen provecho!' },
        ],
      },
    ],
  },
  // ---------- Social: amigos y small talk ----------
  {
    id: 'd-quedar',
    title: 'Quedamos',
    scene: 'Usted acuerda un paseo con Pedro',
    partner: 'Pedro',
    level: 1,
    turns: [
      { who: 'partner', text: 'Привет, Ана! Чем займёмся сегодня?', gloss: '¡Hola, Ana! ¿Qué hacemos hoy?' },
      {
        who: 'me',
        task: '¿Vamos al parque?',
        correct: { text: 'Пойдём в парк?', gloss: '¿Vamos al parque?' },
        wrong: [
          { text: 'Парк далеко?', gloss: '¿Está lejos el parque?' },
          { text: 'Я иду в парк', gloss: 'Voy al parque' },
        ],
      },
      { who: 'partner', text: 'Хорошо. Во сколько?', gloss: 'Vale. ¿A qué hora?' },
      {
        who: 'me',
        task: 'A las cuatro',
        correct: { text: 'В четыре часа', gloss: 'A las cuatro' },
        wrong: [
          { text: 'Сейчас четыре часа', gloss: 'Son las cuatro' },
          { text: 'Мне четыре года', gloss: 'Tengo cuatro años' },
        ],
      },
      { who: 'partner', text: 'А где встретимся?', gloss: '¿Y dónde quedamos?' },
      {
        who: 'me',
        task: 'Aquí, en la entrada',
        correct: { text: 'Здесь, у входа', gloss: 'Aquí, en la entrada' },
        wrong: [
          { text: 'Не знаю, где это', gloss: 'No sé dónde está' },
          { text: 'Я дома', gloss: 'Estoy en casa' },
        ],
      },
      { who: 'partner', text: 'Отлично. До четырёх!', gloss: 'Perfecto. ¡Hasta las cuatro!' },
      {
        who: 'me',
        task: '¡Hasta luego!',
        correct: { text: 'До встречи!', gloss: '¡Hasta luego!' },
        wrong: [
          { text: 'Добрый день!', gloss: '¡Buenas tardes!' },
          { text: 'Не за что!', gloss: '¡De nada!' },
        ],
      },
    ],
  },
  {
    id: 'd-tiempo',
    title: 'El tiempo',
    scene: 'La vecina le pregunta por el tiempo',
    partner: 'Vecina',
    level: 1,
    turns: [
      { who: 'partner', text: 'Добрый день! Какая сегодня погода?', gloss: '¡Buenas tardes! ¿Qué tiempo hace hoy?' },
      {
        who: 'me',
        task: 'Hoy hace calor',
        correct: { text: 'Сегодня жарко', gloss: 'Hoy hace calor' },
        wrong: [
          { text: 'Сегодня идёт дождь', gloss: 'Hoy llueve' },
          { text: 'Холодно', gloss: 'Hace frío' },
        ],
      },
      { who: 'partner', text: 'Правда? А здесь часто дождь!', gloss: '¿Sí? ¡Aquí llueve mucho!' },
      {
        who: 'me',
        task: 'En mi país ahora es verano',
        correct: { text: 'В моей стране сейчас лето', gloss: 'En mi país ahora es verano' },
        wrong: [
          { text: 'Моя страна — лето', gloss: 'Mi país es verano (así no se dice)' },
          { text: 'У меня лето', gloss: 'Tengo verano (así no se dice)' },
        ],
      },
      { who: 'partner', text: 'Здорово! Вам нравится лето?', gloss: '¡Qué bien! ¿Le gusta el verano?' },
      {
        who: 'me',
        task: 'Sí, mucho. Pero no me gusta la lluvia',
        correct: { text: 'Да, очень. Но мне не нравится дождь', gloss: 'Sí, mucho. Pero no me gusta la lluvia' },
        wrong: [
          { text: 'Да, очень. Но дождя нет', gloss: 'Sí, mucho. Pero no llueve' },
          { text: 'Мне не нравится лето', gloss: 'No me gusta el verano' },
        ],
      },
      { who: 'partner', text: 'Ха-ха! До завтра!', gloss: '¡Jeje! ¡Hasta mañana!' },
      {
        who: 'me',
        task: '¡Hasta mañana!',
        correct: { text: 'До завтра!', gloss: '¡Hasta mañana!' },
        wrong: [
          { text: 'Добрый день!', gloss: '¡Buenas tardes!' },
          { text: 'Не за что!', gloss: '¡De nada!' },
        ],
      },
    ],
  },
  {
    id: 'd-invitacion',
    title: 'Una invitación',
    scene: 'La vecina Elena invita a tomar café en su casa',
    partner: 'Elena',
    level: 2,
    turns: [
      { who: 'partner', text: 'Привет! Вам нравится район?', gloss: '¡Hola! ¿Le gusta el barrio?' },
      {
        who: 'me',
        task: 'Sí, mucho. La gente aquí es muy amable',
        correct: { text: 'Да, очень. Люди здесь очень добрые.', gloss: 'Sí, mucho. La gente aquí es muy amable' },
        wrong: [
          { text: 'Да, район старый', gloss: 'Sí, el barrio es viejo' },
          { text: 'Нет, я не отсюда', gloss: 'No, no soy de aquí' },
        ],
      },
      {
        who: 'partner',
        text: 'Рада слышать. Слушайте, не хотите прийти ко мне на кофе в субботу?',
        gloss: 'Me alegra. Oye, ¿quiere venir a mi casa a tomar café el sábado?',
      },
      {
        who: 'me',
        task: '¡Con mucho gusto! ¿A qué hora?',
        correct: { text: 'С удовольствием! Во сколько?', gloss: '¡Con mucho gusto! ¿A qué hora?' },
        wrong: [
          { text: 'Да, я хочу кофе сейчас', gloss: 'Sí, quiero café ahora' },
          { text: 'В субботу мой день рождения', gloss: 'El sábado es mi cumpleaños' },
        ],
      },
      {
        who: 'partner',
        text: 'В пять вечера. Мой дом — зелёная дверь.',
        gloss: 'A las cinco de la tarde. Mi casa es la puerta verde.',
      },
      {
        who: 'me',
        task: 'Vale. ¿Traigo algo?',
        correct: { text: 'Хорошо. Мне что-нибудь принести?', gloss: 'Vale. ¿Traigo algo?' },
        wrong: [
          { text: 'Где кофе?', gloss: '¿Dónde está el café?' },
          { text: 'Я не могу ничего принести', gloss: 'No puedo traer nada' },
        ],
      },
      { who: 'partner', text: 'Только вас. До субботы!', gloss: 'Solo usted. ¡Hasta el sábado!' },
      {
        who: 'me',
        task: '¡Hasta el sábado! ¡Gracias!',
        correct: { text: 'До субботы! Спасибо!', gloss: '¡Hasta el sábado! ¡Gracias!' },
        wrong: [
          { text: 'До завтра!', gloss: '¡Hasta mañana!' },
          { text: 'Доброй ночи!', gloss: '¡Buenas noches!' },
        ],
      },
    ],
  },
]

/** Найти диалог по идентификатору (deep-link ?d=id) */
export function getDialogue(id: string): Dialogue | undefined {
  return DIALOGUES.find((d) => d.id === id)
}

/** Число реплик диалога (para la tarjeta en la lista) */
export function dialogueTurnCount(d: Dialogue): number {
  return d.turns.length
}
