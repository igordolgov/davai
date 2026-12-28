// ============================================================
// shared/data/words/b1.ts — не-глагольная лексика волны B1
// (уроки 85–120): наречия количества, союзы сложных фраз,
// числа 11–19, тематические блоки (работа, квартира, деньги,
// услуги, путешествия, эмоции, отношения, документы, медиа,
// абстрактные понятия) и выпускные формулы.
// Ударения сверены по словарям (Зализняк, Грамота.ру).
// ============================================================

import type { Word } from '../../types'
import { n, a, adv, conj, prep, num, ph, acc } from './helpers'

export const B1_WORDS: Word[] = [
  // --- 85. Движение I: пешком (идти/ходить) ---
  acc(adv('adv-peshkom', 'пешком', 'a pie', 85, {
    esHint: 'Я иду пешком — Voy a pie; идти/ходить + пешком',
    ruAccent: 'пе́шком',
  }), 'пе́шком'),

  // --- 91. Количество: много/мало/несколько + родительный ---
  acc(adv('adv-mnogo', 'много', 'mucho / muchos', 91, {
    esHint: 'после «много» — родительный: много книг — muchos libros',
    ruAccent: 'мно́го',
  }), 'мно́го'),
  acc(adv('adv-malo', 'мало', 'poco', 91, {
    esHint: 'мало денег — poco dinero; у меня мало времени',
    ruAccent: 'ма́ло',
  }), 'ма́ло'),
  acc(adv('adv-neskolko', 'несколько', 'algunos / unos cuantos', 91, {
    esHint: 'несколько дней — unos días; после «несколько» — родительный',
    ruAccent: 'не́сколько',
  }), 'не́сколько'),

  // --- 94. Причина и следствие ---
  acc(conj('c-potomu-chto', 'потому что', 'porque', 94, {
    esHint: 'Я не работаю, потому что я болею — No trabajo porque estoy enfermo',
    ruAccent: 'потому́ что',
  }), 'потому́ что'),
  acc(adv('adv-poetomu', 'поэтому', 'por eso', 94, {
    esHint: 'Идёт дождь, поэтому я дома — Llueve, por eso estoy en casa',
    ruAccent: 'поэ́тому',
  }), 'поэ́тому'),

  // --- 95. Цели: чтобы + инфинитив ---
  acc(conj('c-chtoby', 'чтобы', 'para', 95, {
    esHint: 'Я учу русский, чтобы работать — Aprendo ruso para trabajar; одна и та же подлежащная сторона',
    ruAccent: 'что́бы',
  }), 'что́бы'),

  // --- 96. Условие: если + будущее; дома (наречие места) ---
  acc(conj('c-esli', 'если', 'si', 96, {
    esHint: 'Если пойдёт дождь, я останусь дома — Si llueve, me quedaré en casa; будущее после «если»',
    ruAccent: 'е́сли',
  }), 'е́сли'),
  acc(adv('adv-doma', 'дома', 'en casa', 96, {
    esHint: 'наречие места: Я дома — Estoy en casa; останусь дома',
    ruAccent: 'до́ма',
  }), 'до́ма'),

  // --- 97. Числа 11–19: после «много/сколько» + родительный ---
  acc(num('num-odinnadtsat', 'одиннадцать', 'once', 97, { numValue: 11, ruAccent: 'оди́ннадцать' }), 'оди́ннадцать'),
  acc(num('num-dvenadtsat', 'двенадцать', 'doce', 97, { numValue: 12, ruAccent: 'двена́дцать' }), 'двена́дцать'),
  acc(num('num-trinadtsat', 'тринадцать', 'trece', 97, { numValue: 13, ruAccent: 'трина́дцать' }), 'трина́дцать'),
  acc(num('num-chetyrnadtsat', 'четырнадцать', 'catorce', 97, { numValue: 14, ruAccent: 'четы́рнадцать' }), 'четы́рнадцать'),
  acc(num('num-pyatnadtsat', 'пятнадцать', 'quince', 97, { numValue: 15, ruAccent: 'пятна́дцать' }), 'пятна́дцать'),
  acc(num('num-shestnadtsat', 'шестнадцать', 'dieciséis', 97, { numValue: 16, ruAccent: 'шестна́дцать' }), 'шестна́дцать'),
  acc(num('num-semnadtsat', 'семнадцать', 'diecisiete', 97, { numValue: 17, ruAccent: 'семна́дцать' }), 'семна́дцать'),
  acc(num('num-vosemnadtsat', 'восемнадцать', 'dieciocho', 97, { numValue: 18, ruAccent: 'восемна́дцать' }), 'восемна́дцать'),
  acc(num('num-devyatnadtsat', 'девятнадцать', 'diecinueve', 97, { numValue: 19, ruAccent: 'девятна́дцать' }), 'девятна́дцать'),

  // --- 98. Работа и собеседование ---
  // резюме — несклоняемое: все косвенные = резюме (морфология
  // ru-morph распознаёт полную sgCases как indeclinable)
  acc(n('n-rezyume', 'резюме', 'el currículum (CV)', 'n', 98, 'abstract', {
    sgCases: { gen: 'резюме', dat: 'резюме', acc: 'резюме', instr: 'резюме', prep: 'резюме' },
    esHint: 'несклоняемое: отправить резюме — mandar el CV',
    ruAccent: 'резюме́',
  }), 'резюме́'),
  acc(n('n-vakansiya', 'вакансия', 'la vacante', 'f', 98, 'abstract', {
    ruAccent: 'вака́нсия',
  }), 'вака́нсия'),
  acc(n('n-sobesedovanie', 'собеседование', 'la entrevista (de trabajo)', 'n', 98, 'abstract', {
    ruAccent: 'собеседование',
  }), 'собеседование'),
  acc(n('n-opyt', 'опыт', 'la experiencia', 'm', 98, 'abstract', {
    esHint: 'у меня есть опыт — tengo experiencia',
    ruAccent: 'о́пыт',
  }), 'о́пыт'),
  acc(n('n-dolzhnost', 'должность', 'el puesto', 'f', 98, 'abstract', {
    ruAccent: 'до́лжность',
  }), 'до́лжность'),

  // --- 99. Профессии и документы работы ---
  acc(n('n-perevodchik', 'переводчик', 'el traductor', 'm', 99, 'person', {
    animate: true,
    ruAccent: 'перево́дчик',
  }), 'перево́дчик'),
  acc(n('n-dogovor', 'договор', 'el contrato', 'm', 99, 'abstract', {
    esHint: 'подписать договор — firmar el contrato',
    ruAccent: 'догово́р',
  }), 'догово́р'),
  acc(n('n-klient', 'клиент', 'el cliente', 'm', 99, 'person', {
    animate: true,
    ruAccent: 'клие́нт',
  }), 'клие́нт'),

  // --- 100. Квартира и соседи ---
  acc(n('n-kvartira', 'квартира', 'el apartamento', 'f', 100, 'place', {
    ruAccent: 'кварти́ра',
  }), 'кварти́ра'),
  acc(n('n-sosed', 'сосед', 'el vecino', 'm', 100, 'person', {
    animate: true,
    ruAccent: 'сосе́д',
  }), 'сосе́д'),
  acc(n('n-ehtazh', 'этаж', 'el piso (de un edificio)', 'm', 100, 'place', {
    esHint: 'на третьем этаже — en el tercer piso',
    ruAccent: 'эта́ж',
  }), 'эта́ж'),
  acc(n('n-lift', 'лифт', 'el ascensor', 'm', 100, 'thing', {
    ruAccent: 'лифт',
  }), 'лифт'),
  acc(n('n-arenda', 'аренда', 'el alquiler', 'f', 100, 'abstract', {
    esHint: 'снимать квартиру — alquilar un apartamento (глагол урока 48)',
    ruAccent: 'аре́нда',
  }), 'аре́нда'),

  // --- 101. Деньги и банк (копить — урок 69) ---
  acc(n('n-kredit', 'кредит', 'el crédito', 'm', 101, 'money', {
    ruAccent: 'креди́т',
  }), 'креди́т'),
  acc(n('n-dolg', 'долг', 'la deuda', 'm', 101, 'money', {
    ruAccent: 'долг',
  }), 'долг'),
  acc(n('n-protsent', 'процент', 'el porcentaje', 'm', 101, 'money', {
    ruAccent: 'проце́нт',
  }), 'проце́нт'),

  // --- 102. Услуги и очередь ---
  acc(n('n-ochered', 'очередь', 'la fila / la cola', 'f', 102, 'abstract', {
    esHint: 'большая очередь — una fila larga',
    ruAccent: 'о́чередь',
  }), 'о́чередь'),
  acc(adv('adv-besplatno', 'бесплатно', 'gratis', 102, {
    ruAccent: 'бе́сплатно',
  }), 'бе́сплатно'),
  acc(n('n-usluga', 'услуга', 'el servicio', 'f', 102, 'abstract', {
    ruAccent: 'услу́га',
  }), 'услу́га'),

  // --- 103. Путешествия II ---
  acc(n('n-poezdka', 'поездка', 'el viaje', 'f', 103, 'abstract', {
    ruAccent: 'пое́здка',
  }), 'пое́здка'),
  acc(n('n-ekskursiya', 'экскурсия', 'la excursión', 'f', 103, 'abstract', {
    ruAccent: 'э́кскурсия',
  }), 'э́кскурсия'),
  acc(n('n-putevoditel', 'путеводитель', 'la guía', 'm', 103, 'thing', {
    ruAccent: 'путеводи́тель',
  }), 'путеводи́тель'),

  // --- 104. Автомобиль и дорога ---
  acc(n('n-parkovka', 'парковка', 'el aparcamiento', 'f', 104, 'place', {
    ruAccent: 'парко́вка',
  }), 'парко́вка'),
  acc(n('n-zapravka', 'заправка', 'la gasolinera', 'f', 104, 'place', {
    ruAccent: 'запра́вка',
  }), 'запра́вка'),

  // --- 105. Эмоции II ---
  // рад — краткая форма (нет полной: «радый» не говорят); формы
  // вручную, ruA() по м.р. «рад» не работает
  {
    id: 'a-rad',
    pos: 'adjective',
    ru: 'рад',
    es: 'contento',
    esF: 'contenta',
    lesson: 105,
    adj: { m: 'рад', f: 'рада', n: 'радо', pl: 'рады' },
    adjAccent: { m: 'рад', f: 'ра́да', n: 'ра́до', pl: 'ра́ды' },
    adjEs: { m: 'contento', f: 'contenta', n: 'contento', pl: 'contentos' },
    esHint: 'краткая форма: Я рад помочь — Me alegro de ayudar',
    ruAccent: 'рад',
  },

  acc(a('a-grustnyy', 'грустный', 'triste', 105, undefined, {
    esHint: 'Мне грустно — Estoy triste (наречие-состояние)',
    ruAccent: 'гру́стный',
  }), 'гру́стный'),

  // --- 106. Отношения ---
  acc(n('n-otnosheniya', 'отношения', 'las relaciones', 'n', 106, 'abstract', {
    pluralOnly: true,
    esInvariable: false,
    ruAccent: 'отноше́ния',
  }), 'отноше́ния'),

  // --- 107. Характер II ---
  acc(a('a-chestnyy', 'честный', 'honesto', 107, 'honesta', {
    ruAccent: 'че́стный',
  }), 'че́стный'),
  acc(a('a-lenivyy', 'ленивый', 'perezoso', 107, 'perezosa', {
    ruAccent: 'ле́нивый',
  }), 'ле́нивый'),
  acc(a('a-nadezhnyy', 'надёжный', 'confiable', 107, 'confiable', {
    ruAccent: 'надёжный',
  }), 'надёжный'),
  acc(a('a-zhadnyy', 'жадный', 'avaricioso', 107, 'avariciosa', {
    ruAccent: 'жа́дный',
  }), 'жа́дный'),
  acc(a('a-spokoynyy', 'спокойный', 'tranquilo', 107, 'tranquila', {
    ruAccent: 'споко́йный',
  }), 'споко́йный'),

  // --- 108. Успех и риск ---
  acc(n('n-shans', 'шанс', 'la oportunidad', 'm', 108, 'abstract', {
    esHint: 'есть шанс — hay una oportunidad',
    ruAccent: 'шанс',
  }), 'шанс'),
  acc(n('n-risk', 'риск', 'el riesgo', 'm', 108, 'abstract', {
    ruAccent: 'риск',
  }), 'риск'),
  acc(n('n-udacha', 'удача', 'la suerte', 'f', 108, 'abstract', {
    ruAccent: 'уда́ча',
  }), 'уда́ча'),
  acc(n('n-uspeh', 'успех', 'el éxito', 'm', 108, 'abstract', {
    ruAccent: 'успе́х',
  }), 'успе́х'),

  // --- 109. Правила и документы ---
  acc(n('n-viza', 'виза', 'la visa', 'f', 109, 'abstract', {
    ruAccent: 'ви́за',
  }), 'ви́за'),
  acc(n('n-dokument', 'документ', 'el documento', 'm', 109, 'thing', {
    ruAccent: 'докуме́нт',
  }), 'докуме́нт'),
  acc(n('n-razreshenie', 'разрешение', 'el permiso', 'n', 109, 'abstract', {
    ruAccent: 'разреше́ние',
  }), 'разреше́ние'),
  acc(n('n-anketa', 'анкета', 'el formulario', 'f', 109, 'thing', {
    esHint: 'заполнить анкету — rellenar el formulario',
    ruAccent: 'анке́та',
  }), 'анке́та'),

  // --- 110. Медиа и новости ---
  acc(n('n-novost', 'новость', 'la noticia', 'f', 110, 'abstract', {
    ruAccent: 'но́вость',
  }), 'но́вость'),
  acc(n('n-statya', 'статья', 'el artículo', 'f', 110, 'thing', {
    ruAccent: 'статья́',
  }), 'статья́'),
  acc(n('n-zhurnal', 'журнал', 'la revista', 'm', 110, 'thing', {
    ruAccent: 'журна́л',
  }), 'журна́л'),
  acc(n('n-programma', 'программа', 'el programa', 'f', 110, 'thing', {
    ruAccent: 'програ́мма',
  }), 'програ́мма'),

  // --- 111. Абстрактные понятия B1 ---
  acc(n('n-myisl', 'мысль', 'el pensamiento', 'f', 111, 'abstract', {
    ruAccent: 'мы́сль',
  }), 'мы́сль'),
  acc(n('n-smyisl', 'смысл', 'el sentido / el significado', 'm', 111, 'abstract', {
    ruAccent: 'смысл',
  }), 'смысл'),
  acc(n('n-prichina', 'причина', 'la causa / la razón', 'f', 111, 'abstract', {
    ruAccent: 'причи́на',
  }), 'причи́на'),
  acc(n('n-vozmozhnost', 'возможность', 'la posibilidad', 'f', 111, 'abstract', {
    ruAccent: 'возмо́жность',
  }), 'возмо́жность'),
  acc(n('n-sluchay', 'случай', 'el caso', 'm', 111, 'abstract', {
    ruAccent: 'слу́чай',
  }), 'слу́чай'),
  acc(n('n-reshenie', 'решение', 'la solución / la decisión', 'n', 111, 'abstract', {
    esHint: 'принять решение — tomar una decisión; решить (урок 111)',
    ruAccent: 'реше́ние',
  }), 'реше́ние'),

  // --- 112. Встречи и договорённости ---
  acc(n('n-vstrecha', 'встреча', 'la reunión / el encuentro', 'f', 112, 'abstract', {
    ruAccent: 'встре́ча',
  }), 'встре́ча'),

  // --- 113. Здоровье III: у врача ---
  acc(n('n-zdorovye', 'здоровье', 'la salud', 'n', 113, 'abstract', {
    esHint: 'Здоровье важнее денег — La salud es más importante que el dinero',
    ruAccent: 'здоро́вье',
  }), 'здоро́вье'),
  acc(n('n-bolezn', 'болезнь', 'la enfermedad', 'f', 113, 'abstract', {
    ruAccent: 'боле́знь',
  }), 'боле́знь'),
  acc(n('n-priyom', 'приём', 'la consulta / la cita', 'm', 113, 'abstract', {
    esHint: 'записаться на приём — pedir una consulta',
    ruAccent: 'приём',
  }), 'приём'),

  // --- 114. Косвенная речь: союз «что» («Он сказал, что придёт») ---
  acc(conj('c-chto', 'что', 'que', 114, {
    esHint: 'союз «что» в косвенной речи; вопросительное «что» — урок 2',
    ruAccent: 'что',
  }), 'что'),

  // --- 116. Мнение и согласие ---
  acc(n('n-mnenie', 'мнение', 'la opinión', 'n', 116, 'abstract', {
    esHint: 'по моему мнению — en mi opinión',
    ruAccent: 'мне́ние',
  }), 'мне́ние'),
  acc(n('n-tsel', 'цель', 'la meta / el objetivo', 'f', 119, 'abstract', {
    ruAccent: 'цель',
  }), 'цель'),

  // --- 117. Время: через + винительный («через час») ---
  acc(prep('prep-cherez', 'через', 'dentro de / a través de', 117, ['time', 'place'], {
    esHint: 'через час — dentro de una hora; через город — a través de la ciudad',
    ruAccent: 'че́рез',
  }), 'че́рез'),

  // --- 120. Выпускной B1: формулы ---
  acc(ph('ph-pozdravlyayu', 'Поздравляю!', '¡Felicidades!', 120, {
    esHint: 'поздравляю с днём рождения — felicidades por tu cumpleaños',
    ruAccent: 'Поздравля́ю!',
  }), 'Поздравля́ю!'),
  acc(ph('ph-molodets', 'Молодец!', '¡Bien hecho!', 120, {
    esHint: 'похвала за результат: Молодец! Ты сдал экзамен!',
    ruAccent: 'Молоде́ц!',
  }), 'Молоде́ц!'),
  acc(ph('ph-udachi', 'Удачи!', '¡Suerte!', 120, {
    esHint: 'родительный пожелания: Удачи на экзамене!',
    ruAccent: 'У́дачи!',
  }), 'У́дачи!'),
]
