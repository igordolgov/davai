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
  turns: DialogueTurn[]
}

export const DIALOGUES: Dialogue[] = [
  {
    id: 'd-hola',
    title: 'Conocerse',
    scene: 'Ha conocido a María en el parque',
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
    id: 'd-cafe',
    title: 'En el café',
    scene: 'Usted pide café al camarero',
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
      { who: 'partner', text: 'Рынок близко. Всё прямо и потом направо.', gloss: 'El mercado está cerca. Todo recto y a la derecha.' },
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
    id: 'd-tienda',
    title: 'En el mercado',
    scene: 'Usted compra frutas al vendedor',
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
  {
    id: 'd-quedar',
    title: 'Quedamos',
    scene: 'Usted acuerda un paseo con Pedro',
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
]

/** Найти диалог по идентификатору (deep-link ?d=id) */
export function getDialogue(id: string): Dialogue | undefined {
  return DIALOGUES.find((d) => d.id === id)
}

/** Число реплик диалога (для карточки в списке) */
export function dialogueTurnCount(d: Dialogue): number {
  return d.turns.length
}
