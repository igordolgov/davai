// ============================================================
// shared/data/reference.ts — Guía: reglas y chuletas A1–A2 del ruso.
//
// Fuente única de la página «Guía» (/reference): cada tema es una
// tarjeta con resumen y bloques (texto, puntos, tabla, ejemplos).
// Los ejemplos son frases reales de las palabras del curso, con
// traducción al español. Datos puros (sin importaciones) — los
// leen la página y los tests.
// ============================================================

/** Ejemplo: frase rusa + español */
export interface RefExample {
  ru: string
  es: string
}

/** Bloque de un tema de la guía */
export type RefBlock =
  | { kind: 'text'; text: string }
  | { kind: 'points'; items: string[] }
  | { kind: 'table'; head: string[]; rows: string[][] }
  | { kind: 'examples'; items: RefExample[] }

/** Tema de la guía */
export interface RefTopic {
  id: string
  title: string
  titleRu: string
  /** Nivel del tema */
  level: 'a1' | 'a2'
  /** Lección relacionada (pista «repasar lección N») */
  lesson?: number
  /** Resumen de una línea para la tarjeta */
  summary: string
  blocks: RefBlock[]
}

// ============================================================
// NIVEL A1
// ============================================================

const refGenero: RefTopic = {
  id: 'ref-genero',
  title: 'Género y plural',
  titleRu: 'Род и множественное число',
  level: 'a1',
  lesson: 9,
  summary: 'masculino, femenino, neutro: se adivinan por la terminación; plural con -ы/-и',
  blocks: [
    {
      kind: 'table',
      head: ['Género', 'Terminación típica', 'Ejemplo', 'Traducción'],
      rows: [
        ['masculino', 'consonante / -й', 'стол, музей', 'la mesa, el museo'],
        ['femenino', '-а / -я', 'кни́га, семья́', 'el libro, la familia'],
        ['neutro', '-о / -е', 'окно́, мо́ре', 'la ventana, el mar'],
      ],
    },
    { kind: 'points', items: [
      'El género se ve en la terminación — pero hay excepciones que conviene memorizar con la palabra: па́па y де́душка terminan en -а y son masculinos (¡son personas!).',
      'Las palabras en -ь (signo blando) pueden ser de ambos géneros: сло́варь (m), дверь (f) — se aprenden con la palabra.',
      'Plural: -а → -ы (кни́га → кни́ги), -я → -и (море нет: мо́ре → моря́), consonante → -ы/-и (стол → столы́).',
      'Después de к, г, х, ж, ш, щ el plural es siempre -и (letra blanda): кни́га → кни́ги, но́ж → но́жи.',
      'En ruso «dinero» es plural: де́ньги — «деньги есть» = hay dinero.',
    ] },
    { kind: 'examples', items: [
      { ru: 'Дом большой', es: 'La casa es grande → Дом — masculino: большо́й' },
      { ru: 'Книги на столе', es: 'Los libros están en la mesa' },
    ] },
  ],
}

const refSinSer: RefTopic = {
  id: 'ref-sin-ser',
  title: 'Sin verbo «ser» en presente',
  titleRu: 'Без глагола «быть»',
  level: 'a1',
  lesson: 4,
  summary: '«Я студент» — sin «ser»: el presente de «ser» simplemente no se dice',
  blocks: [
    { kind: 'text', text: 'En ruso el presente del verbo «ser» (быть) se omite: Я студент — «Yo estudiante». La frase suena completa sin verbo.' },
    { kind: 'points', items: [
      'En pasado aparece: Я был студентом. En futuro: Я буду студентом.',
      'La negación en presente usa «нет»: Это не проблема — esto no es problema.',
      'Las preguntas también sin verbo: Он врач? — ¿Es médico?',
      'Pero el lugar sí lleva verbo: Я здесь — «yo aquí» (estar en el lugar se dice con estar)',
    ] },
    { kind: 'examples', items: [
      { ru: 'Я студент', es: 'Soy estudiante' },
      { ru: 'Она врач', es: 'Ella es médica' },
      { ru: 'Это не проблема', es: 'Esto no es un problema' },
    ] },
  ],
}

const refPadezhi: RefTopic = {
  id: 'ref-padezhi',
  title: 'Los casos: el mapa',
  titleRu: 'Падежи: карта',
  level: 'a1',
  lesson: 7,
  summary: 'cuatro casos de A1–A2 y para qué sirven: acusativo, genitivo, dativo, preposicional',
  blocks: [
    { kind: 'text', text: 'El ruso cambia la terminación del sustantivo según su papel. En A1–A2 se usan cuatro casos además del nominativo — y en la app aparecen justo en las frases que ya construyes.' },
    {
      kind: 'table',
      head: ['Caso', 'Pregunta', 'Uso principal', 'Ejemplo'],
      rows: [
        ['Nominativo', 'кто? что?', 'sujeto y diccionario', 'Дом большой'],
        ['Acusativo', 'кого? что?', 'objeto directo; dirección con в/на', 'Я чита́ю кни́гу'],
        ['Genitivo', 'кого? чего?', 'posesión, «нет», «много»', 'У меня́ нет воды́'],
        ['Dativo', 'кому?', 'destinatario; edad; «нужно»', 'Мне пять лет'],
        ['Preposicional', 'где?', 'lugar con в/на', 'Я в магази́не'],
      ],
    },
    { kind: 'points', items: [
      'La buena noticia: la app siempre marca el caso en la pista de la frase — no hay que adivinar.',
      'Empieza por reconocerlos en frases hechas (у меня́ есть…, мне нра́вится…), y las terminaciones se asientan solas con la práctica.',
    ] },
    { kind: 'examples', items: [
      { ru: 'Я иду в магазин', es: 'Voy a la tienda (acusativo de dirección)' },
      { ru: 'У меня нет воды', es: 'No tengo agua (genitivo)' },
    ] },
  ],
}

const refAcusativo: RefTopic = {
  id: 'ref-acusativo',
  title: 'Acusativo: objeto y dirección',
  titleRu: 'Винительный падеж',
  level: 'a1',
  lesson: 7,
  summary: '«читаю книгу», «иду в магазин»: la terminación del objeto directo y del destino',
  blocks: [
    {
      kind: 'table',
      head: ['Tipo', 'Masculino', 'Femenino', 'Ejemplo'],
      rows: [
        ['cosa (inanimado)', '= nominativo', '-а → -у, -я → -ю', 'чита́ю журна́л / кни́гу'],
        ['persona (animado)', '→ -а/-я', '= genitivo', 'Я зна́ю Ива́на'],
        ['dirección в/на', '= nominativo', '-а → -у', 'иду́ в магази́н / на рабо́ту'],
      ],
    },
    { kind: 'points', items: [
      'El neutro nunca cambia: чита́ю мо́ре… bueno, «читаю слово» — сло́во → сло́во.',
      'Los objetos-persona se vuelven como genitivo: ви́жу бра́та (no «брат»).',
      'Dirección = acusativo: в магази́н («a la tienda»), pero lugar = preposicional: в магази́не («en la tienda»). ¡La vocal final distingue destino y lugar!',
    ] },
    { kind: 'examples', items: [
      { ru: 'Я иду в магазин', es: 'Voy a la tienda' },
      { ru: 'Я читаю книгу', es: 'Leo un libro' },
      { ru: 'Я в магазине', es: 'Estoy en la tienda (preposicional)' },
    ] },
  ],
}

const refGenitivo: RefTopic = {
  id: 'ref-genitivo',
  title: 'Genitivo: «tengo» y «no hay»',
  titleRu: 'Родительный падеж',
  level: 'a1',
  lesson: 3,
  summary: 'у меня есть, нет + родительный, много + родительный: las tres puertas del genitivo',
  blocks: [
    { kind: 'text', text: 'El genitivo se dispara con tres construcciones muy frecuentes: la posesión «у + genitivo», la ausencia «нет + genitivo» y la cantidad «много/мало + genitivo».' },
    {
      kind: 'table',
      head: ['Construcción', 'Masculino/neutro', 'Femenino', 'Ejemplo'],
      rows: [
        ['у меня есть…', '→ -а/-я', '-а → -ы, -я → -и', 'У меня есть бра́т / сестра́ → сестры́'],
        ['нет…', '→ -а/-я', '-а → -ы', 'У меня нет воды́'],
        ['много / мало…', '→ -ов / -ей', '→ (нулевая)', 'много книг, много воды'],
      ],
    },
    { kind: 'points', items: [
      '«Tener» en ruso = «en mí hay»: У меня́ есть вре́мя — literalmente «en mí hay tiempo».',
      'Después de «нет» el objeto va en genitivo: У меня нет маши́ны — no tengo coche.',
      'Los contables después de много/нет van en genitivo plural: много яи́ц, нет я́блок.',
    ] },
    { kind: 'examples', items: [
      { ru: 'У меня есть брат', es: 'Tengo un hermano' },
      { ru: 'У меня нет кофе', es: 'No tengo café' },
      { ru: 'Много воды', es: 'Mucha agua' },
    ] },
  ],
}

const refDativo: RefTopic = {
  id: 'ref-dativo',
  title: 'Dativo: «me gusta», edad, «necesito»',
  titleRu: 'Дательный падеж',
  level: 'a1',
  lesson: 6,
  summary: 'мне нравится, мне пять лет, мне нужно: la persona pasa a dativo',
  blocks: [
    {
      kind: 'table',
      head: ['Pronombre', 'Dativo', 'Ejemplo'],
      rows: [
        ['я', 'мне', 'Мне нра́вится ко́фе'],
        ['ты', 'тебе', 'Тебе нра́вится?'],
        ['он/она', 'ему́ / ей', 'Ей пять лет'],
        ['мы', 'нам', 'Нам ну́жно чита́ть'],
        ['Вы', 'Вам', 'Вам нра́вится ру́сский?'],
      ],
    },
    { kind: 'points', items: [
      'La edad va en dativo: Мне два́дцать лет — «a mí 20 años».',
      '«Мне нравится» = literalmente «a mí agrada»: lo que gusta va en nominativo y el verbo concuerda con ÉL (нра́вится/нра́вятся).',
      'Necesidad impersonal: Мне ну́жно рабо́тать — «a mí es necesario trabajar».',
      'El destinatario de dar/escribir también: Я даю́ ему́ кни́гу.',
    ] },
    { kind: 'examples', items: [
      { ru: 'Мне нравится музыка', es: 'Me gusta la música' },
      { ru: 'Мне нужно читать', es: 'Necesito leer' },
      { ru: 'Мне двадцать пять лет', es: 'Tengo 25 años' },
    ] },
  ],
}

const refPreposicion: RefTopic = {
  id: 'ref-preposicion',
  title: 'Preposicional: lugar con в/на',
  titleRu: 'Предложный падеж',
  level: 'a1',
  lesson: 7,
  summary: 'в магази́не, на рабо́те: donde estás — con -е final',
  blocks: [
    {
      kind: 'table',
      head: ['Preposición', 'Significado', 'Ejemplo'],
      rows: [
        ['в + prep.', 'en (dentro)', 'Я в магази́не'],
        ['на + prep.', 'en (superficie/evento)', 'Я на рабо́те'],
        ['о + prep.', 'sobre (tema)', 'Я ду́маю о тебе'],
      ],
    },
    { kind: 'points', items: [
      'Lugar = в/на + preposicional (-е): в шко́ле. Dirección = в/на + acusativo (-у): в шко́лу.',
      '«на» no siempre es «sobre»: на рабо́те (en el trabajo), на конце́рте (en el concierto) — se usa con eventos y espacios abiertos.',
      'Algunos sustantivos cambian la raíz en preposicional: в лесу́ (en el bosque, no «в лесе»), на столе́.',
    ] },
    { kind: 'examples', items: [
      { ru: 'Я в магазине', es: 'Estoy en la tienda' },
      { ru: 'Я работаю в школе', es: 'Trabajo en la escuela' },
    ] },
  ],
}

const refPresente: RefTopic = {
  id: 'ref-presente',
  title: 'Presente: dos conjugaciones',
  titleRu: 'Настоящее время',
  level: 'a1',
  lesson: 8,
  summary: '-ать/-ить y las 6 formas personales: рабо́таю, го́ворю — más los irregulares хочу/могу',
  blocks: [
    {
      kind: 'table',
      head: ['Лицо', 'I: рабо́тать', 'II: говори́ть'],
      rows: [
        ['я', 'рабо́таю', 'говорю́'],
        ['ты', 'рабо́таешь', 'го́воришь'],
        ['он/она', 'рабо́тает', 'го́ворит'],
        ['мы', 'рабо́таем', 'го́ворим'],
        ['вы', 'рабо́таете', 'го́ворите'],
        ['они', 'рабо́тают', 'го́ворят'],
      ],
    },
    { kind: 'points', items: [
      'El ruso tiene UN presente, y sirve para «trabajo», «estoy trabajando» y «voy a trabajar mañana por la tarde» — la diferencia la da el contexto.',
      'Los verbos terminados en -ать conjugan como I (рабо́таю), los de -ить como II (говорю́).',
      'Irregulares que ya conoces: хочу́, хо́чешь… (querer); могу́, мо́жешь… (poder); иду́, идёшь (ir a pie); е́ду, е́дешь (en vehículo).',
      '«вы» sirve tanto para un «usted» como para varios — un solo verbo para ambos: Вы рабо́таете?',
    ] },
    { kind: 'examples', items: [
      { ru: 'Я работаю', es: 'Trabajo' },
      { ru: 'Ты говоришь по-русски?', es: '¿Hablas ruso?' },
      { ru: 'Я хочу кофе', es: 'Quiero café' },
    ] },
  ],
}

const refPreguntas: RefTopic = {
  id: 'ref-preguntas',
  title: 'Preguntas',
  titleRu: 'Вопросы',
  level: 'a1',
  lesson: 2,
  summary: 'кто, что, где, когда, как, сколько — el orden NO cambia: «Это что?» o «Что это?»',
  blocks: [
    {
      kind: 'table',
      head: ['Ruso', 'Español', 'Ejemplo'],
      rows: [
        ['кто?', '¿quién?', 'Кто э́то?'],
        ['что?', '¿qué?', 'Что э́то?'],
        ['где?', '¿dónde?', 'Где ты живёшь?'],
        ['когда?', '¿cuándo?', 'Когда́ ты прие́дешь?'],
        ['как?', '¿cómo?', 'Как дела́?'],
        ['ско́лько?', '¿cuánto?', 'Ско́лько сто́ит?'],
        ['почему?', '¿por qué?', 'Почему́ нет?'],
      ],
    },
    { kind: 'points', items: [
      'En ruso el orden de las palabras es libre: ¿Что э́то? y ¿Э́то что? — ambas correctas. En la app usamos la más frecuente.',
      'Pregunta sí/no: la misma frase con entonación — Ты рабо́таешь? (¿Trabajas?).',
      '«Как дела?» es la pregunta-saludo por defecto: la respuesta corta — Хорошо́, спаси́бо.',
    ] },
    { kind: 'examples', items: [
      { ru: 'Что это?', es: '¿Qué es esto?' },
      { ru: 'Где вода?', es: '¿Dónde está el agua?' },
    ] },
  ],
}

const refPosesivos: RefTopic = {
  id: 'ref-posesivos',
  title: 'Posesivos: mi/tu/su',
  titleRu: 'Мой, твой, наш',
  level: 'a1',
  lesson: 3,
  summary: 'мой/моя/моё/мои: el posesivo concuerda con la COSA, no con el dueño',
  blocks: [
    {
      kind: 'table',
      head: ['Ruso', 'masc.', 'fem.', 'neutro', 'plural'],
      rows: [
        ['mi', 'мой', 'моя́', 'моё', 'мои́'],
        ['tu', 'твой', 'твоя́', 'твоё', 'твои́'],
        ['su (de él/ella)', 'его́/её', 'его́/её', 'его́/её', 'его́/её'],
        ['nuestro', 'наш', 'на́ша', 'на́ше', 'на́ши'],
      ],
    },
    { kind: 'points', items: [
      'A diferencia del español, el posesivo concuerda con lo poseído: мо́й бра́т (hermano), моя́ сестра́ (hermana), моё окно́ (ventana), мои́ кни́ги (libros).',
      '«su» de él y de ella es igual: его́ (de él), её (de ella) — y no cambia nunca.',
      '«свой» existe para «el propio»: Он чита́ет свою́ кни́гу — lo usamos cuando el dueño es el sujeto.',
    ] },
    { kind: 'examples', items: [
      { ru: 'Моя сестра дома', es: 'Mi hermana está en casa' },
      { ru: 'Это мой брат', es: 'Este es mi hermano' },
    ] },
  ],
}

const refGustar: RefTopic = {
  id: 'ref-gustar',
  title: '«Me gusta» al revés',
  titleRu: 'Мне нравится',
  level: 'a1',
  lesson: 13,
  summary: 'мне нравится музыка: a quién + lo que gusta en nominativo + concuerda con ÉL',
  blocks: [
    {
      kind: 'table',
      head: ['Ruso', 'Español'],
      rows: [
        ['Мне нра́вится ко́фе', 'Me gusta el café (singular)'],
        ['Мне нра́вятся кни́ги', 'Me gustan los libros (plural)'],
        ['Мне о́чень нра́вится', 'Me gusta mucho'],
        ['Мне не нра́вится', 'No me gusta'],
      ],
    },
    { kind: 'points', items: [
      'Estructura: [a quién — dativo] + нра́вится/нра́вятся + [lo que gusta — nominativo].',
      'El verbo concuerda con la COSA que gusta, no con la persona: Мне нра́вятся я́блоки.',
      'Otras palabras con el mismo patrón: ну́жно (necesito), мо́жно (se puede), на́до (hace falta).',
    ] },
    { kind: 'examples', items: [
      { ru: 'Мне нравится музыка', es: 'Me gusta la música' },
      { ru: 'Мне нравятся эти книги', es: 'Me gustan estos libros' },
    ] },
  ],
}

// ============================================================
// NIVEL A2
// ============================================================

const refPasado: RefTopic = {
  id: 'ref-pasado',
  title: 'Pasado: la forma más fácil',
  titleRu: 'Прошедшее время',
  level: 'a2',
  lesson: 15,
  summary: 'л / ла / ло / ли: el pasado ruso es una sola terminación para todos los verbos',
  blocks: [
    {
      kind: 'table',
      head: ['Форма', 'работать', 'irregular: идти → шёл'],
      rows: [
        ['masculino', 'рабо́тал', 'шёл'],
        ['femenino', 'рабо́тала', 'шла́'],
        ['neutro', 'рабо́тало', 'шло́'],
        ['plural', 'рабо́тали', 'шли́'],
      ],
    },
    { kind: 'points', items: [
      'El pasado ruso NO se conjuga por persona: solo por género (él trabajó y ella trabajó = рабо́тал / рабо́тала).',
      'La negación: Я не рабо́тал — «не» antes del verbo, el pasado no cambia.',
      'Irregulares típicos: идти → шёл (fui a pie), есть → ел (comí), мочь → смог (pude).',
    ] },
    { kind: 'examples', items: [
      { ru: 'Вчера я работал', es: 'Ayer trabajé' },
      { ru: 'Она читала книгу', es: 'Ella leyó un libro' },
    ] },
  ],
}

const refAspecto: RefTopic = {
  id: 'ref-aspecto',
  title: 'Aspecto: dos verbos por acción',
  titleRu: 'Вид глагола',
  level: 'a2',
  lesson: 16,
  summary: 'делать/сделать: imperfectivo = proceso, perfectivo = resultado terminado',
  blocks: [
    {
      kind: 'table',
      head: ['Форма', 'Imperfectivo (proceso)', 'Perfectivo (resultado)'],
      rows: [
        ['infinitivo', 'делать', 'сделать'],
        ['presente', 'Я делаю', '— (no existe)'],
        ['pasado', 'Я делал (estaba haciendo)', 'Я сделал (lo hice)'],
        ['futuro', 'Я буду делать', 'Я сделаю'],
      ],
    },
    { kind: 'points', items: [
      'El español dice «escribía» vs «escribí» — el ruso usa VERBOS DISTINTOS: писал vs написал.',
      'El imperfectivo: hábitos (Каждый день читаю), procesos en curso, sin resultado.',
      'El perfectivo: acciones terminadas y contadas (Я прочитал две книги), resultados.',
      'La mayoría forman pares por prefijo: делать → сделать, писать → написать, читать → прочитать.',
    ] },
    { kind: 'examples', items: [
      { ru: 'Я читал книгу вчера', es: 'Leía el libro ayer (proceso)' },
      { ru: 'Я прочитал книгу', es: 'Me leí el libro (terminado)' },
    ] },
  ],
}

const refMovimiento: RefTopic = {
  id: 'ref-movimiento',
  title: 'Verbos de movimiento: идти / ехать',
  titleRu: 'Глаголы движения',
  level: 'a2',
  lesson: 20,
  summary: 'a pie o en vehículo: dos verbos «ir» — el ruso pregunta SIEMPRE el medio',
  blocks: [
    {
      kind: 'table',
      head: ['Форма', 'a pie (идти)', 'en vehículo (ехать)'],
      rows: [
        ['presente 1s', 'иду', 'еду'],
        ['presente 2s', 'идёшь', 'едешь'],
        ['presente 3s', 'идёт', 'едет'],
        ['pasado', 'шёл / шла / шли', 'ехал / ехала / ехали'],
      ],
    },
    { kind: 'points', items: [
      'Куда ты идёшь? — ¿adónde vas (a pie)? Куда ты едешь? — en coche/bus/tren.',
      'Dirección = в/на + acusativo: иду в магазин, еду на работу.',
      'Medios de transporte: на автобусе, на поезде, на машине — «en» con на + preposicional.',
    ] },
    { kind: 'examples', items: [
      { ru: 'Я еду на автобусе', es: 'Voy en autobús' },
      { ru: 'Я иду в магазин', es: 'Voy (a pie) a la tienda' },
    ] },
  ],
}

const refImpersonal: RefTopic = {
  id: 'ref-impersonal',
  title: 'Sin sujeto: нужно, можно, нельзя',
  titleRu: 'Мне нужно, можно, нельзя',
  level: 'a1',
  lesson: 11,
  summary: '«a mí es necesario»: el ruso dice la necesidad sin persona-verbo',
  blocks: [
    {
      kind: 'table',
      head: ['Ruso', 'Español', 'Matiz'],
      rows: [
        ['Мне нужно читать', 'Necesito leer', 'necesidad'],
        ['Мне надо читать', 'Tengo que leer', 'más coloquial'],
        ['Можно?', '¿Se puede?', 'permiso'],
        ['Нельзя', 'No se puede / prohibido', 'prohibición'],
      ],
    },
    { kind: 'points', items: [
      'La persona va en dativo (мне, тебе, ему…), y el verbo en infinitivo — sin conjugación.',
      'Можно + infinitivo = permiso; нельзя + infinitivo = prohibición: Здесь можно курить?',
      'La negación de «tener» es «нет»: У меня нет времени.',
    ] },
    { kind: 'examples', items: [
      { ru: 'Мне нужно читать', es: 'Necesito leer' },
      { ru: 'Можно войти?', es: '¿Se puede entrar?' },
    ] },
  ],
}

const refImperativo: RefTopic = {
  id: 'ref-imperativo',
  title: 'Imperativo: pide y detén',
  titleRu: 'Императив',
  level: 'a2',
  lesson: 14,
  summary: 'говори / не говори: el imperativo ruso con -и y con -й',
  blocks: [
    {
      kind: 'table',
      head: ['Verbo', 'Tú', 'Formal (вы)', 'Español'],
      rows: [
        ['говорить', 'говори', 'говорите', 'habla / hable'],
        ['смотреть', 'смотри', 'смотрите', 'mira / mire'],
        ['слушать', 'слушай', 'слушайте', 'escucha / escuche'],
        ['читать', 'читай', 'читайте', 'lee / lea'],
        ['идти', 'иди', 'идите', 'ven / vengan'],
        ['дать', 'дай', 'дайте', 'da / den'],
      ],
    },
    { kind: 'points', items: [
      'La prohibición es simple: не + imperativo — Не говори (no hables), Не ходи (no vayas a pie).',
      'Cortesía: añade «пожалуйста» al final, o usa la forma «вы»: Говорите, пожалуйста, медленнее.',
      '«Дайте, пожалуйста» es la fórmula universal de pedido en tienda y café — la formal de «дай».',
      'Con идти la prohibición natural usa ходить: Не ходи туда — «no vayas allá» (así se dice de verdad).',
    ] },
    { kind: 'examples', items: [
      { ru: 'Говорите, пожалуйста, медленнее', es: 'Hable más despacio, por favor' },
      { ru: 'Смотри сюда', es: 'Mira aquí' },
      { ru: 'Дайте, пожалуйста, кофе', es: 'Deme café, por favor' },
    ] },
  ],
}

const refNumeros: RefTopic = {
  id: 'ref-numeros',
  title: 'Números, edad y precios',
  titleRu: 'Числа, возраст, цены',
  level: 'a1',
  lesson: 6,
  summary: 'один…десять, «мне N лет», «сколько стоит?»',
  blocks: [
    {
      kind: 'table',
      head: ['Números', 'Ruso'],
      rows: [
        ['1–4', 'один, два, три, четыре'],
        ['5–9', 'пять, шесть, семь, восемь, девять'],
        ['10 y 0', 'десять, ноль'],
        ['11–19 (A2)', 'одиннадцать, двенадцать, двадцать'],
        ['cientos (A2)', 'сто, двести, тысяча'],
      ],
    },
    { kind: 'points', items: [
      'La edad va en dativo + лет/года: Мне двадцать лет, ему три года.',
      'Después de «сколько/много» el sustantivo va en genitivo: много воды.',
      'Precios: Это стоит десять долларов — «стоить» es el verbo de los precios.',
    ] },
    { kind: 'examples', items: [
      { ru: 'Мне двадцать пять лет', es: 'Tengo 25 años' },
      { ru: 'Сколько это стоит?', es: '¿Cuánto cuesta esto?' },
    ] },
  ],
}

const refClima: RefTopic = {
  id: 'ref-clima',
  title: 'El clima sin sujeto',
  titleRu: 'Погода',
  level: 'a1',
  lesson: 12,
  summary: 'сегодня холодно: el ruso no dice «hace» — solo «(está) frío»',
  blocks: [
    {
      kind: 'table',
      head: ['Ruso', 'Español'],
      rows: [
        ['Сегодня холодно', 'Hoy hace frío'],
        ['Сегодня жарко', 'Hoy hace calor'],
        ['Идет дождь', 'Está lloviendo'],
        ['Идет снег', 'Está nevando'],
      ],
    },
    { kind: 'points', items: [
      'El clima en ruso no lleva sujeto ni «hace»: Холодно — literal «(está) frío».',
      'La lluvia y la nieve «caminan»: идет дождь — «la lluvia va».',
      'Temperatura: Двадцать градусов тепла — «20 grados de calor».',
    ] },
    { kind: 'examples', items: [
      { ru: 'Сегодня холодно', es: 'Hoy hace frío' },
      { ru: 'Идет дождь', es: 'Está lloviendo' },
    ] },
  ],
}

const refRescate: RefTopic = {
  id: 'ref-rescate',
  title: 'Chuleta: frases de rescate',
  titleRu: 'Шпаргалка: спасательные фразы',
  level: 'a1',
  lesson: 1,
  summary: 'frases que mantienen la conversación mientras el vocabulario crece',
  blocks: [
    { kind: 'text', text: 'Estas frases hay que pronunciarlas de memoria la primera semana: sostienen cualquier conversación mientras el vocabulario es pequeño.' },
    { kind: 'examples', items: [
      { ru: 'Как сказать «…» по-русски?', es: '¿Cómo se dice «…» en ruso?' },
      { ru: 'Медленнее, пожалуйста', es: 'Más despacio, por favor' },
      { ru: 'Повторите, пожалуйста', es: 'Repita, por favor' },
      { ru: 'Я не понимаю', es: 'No entiendo' },
      { ru: 'Вы говорите по-испански?', es: '¿Habla español?' },
      { ru: 'Дайте, пожалуйста, воду', es: 'Deme agua, por favor' },
      { ru: 'Скажите, где магазин?', es: 'Dígame, ¿dónde está la tienda?' },
      { ru: 'Мне нравится русский язык', es: 'Me gusta el ruso' },
      { ru: 'Сколько это стоит?', es: '¿Cuánto cuesta esto?' },
      { ru: 'Спасибо, всё хорошо', es: 'Gracias, todo bien' },
    ] },
  ],
}

const refFuturo: RefTopic = {
  id: 'ref-futuro',
  title: 'Futuro: буду + infinitivo',
  titleRu: 'Будущее время',
  level: 'a2',
  lesson: 25,
  summary: 'я буду работать: una sola palabra «буду» + infinitivo — y el futuro perfectivo con prefijo',
  blocks: [
    {
      kind: 'table',
      head: ['Лицо', 'буду', 'Пример'],
      rows: [
        ['я', 'буду', 'Я бу́ду рабо́тать'],
        ['ты', 'бу́дешь', 'Ты бу́дешь до́ма?'],
        ['он/она', 'бу́дет', 'Он бу́дет в магази́не'],
        ['мы', 'бу́дем', 'Мы бу́дем чита́ть'],
        ['вы', 'бу́дете', 'Вы бу́дете до́ма?'],
        ['они', 'бу́дут', 'Они́ бу́дут в шко́ле'],
      ],
    },
    { kind: 'points', items: [
      'Два futuro: imperfectivo = бу́ду + infinitivo (Я бу́ду чита́ть — «voy a leer»), perfectivo = UNA palabra con prefijo (Я прочита́ю — «leeré»).',
      '«бу́ду» sin infinitivo = «estaré»: За́втра я бу́ду до́ма — Mañana estaré en casa.',
      'В la app: «За́втра я бу́ду рабо́тать», «У меня́ бу́дет вре́мя» — и вопрос: Что ты бу́дешь де́лать?',
      'El presente ruso también sirve para futuro cercano con «за́втра»: За́втра я иду́ в шко́лу suena natural.',
    ] },
    { kind: 'examples', items: [
      { ru: 'Завтра я буду работать', es: 'Mañana trabajaré' },
      { ru: 'У меня будет время', es: 'Tendré tiempo' },
      { ru: 'Завтра я буду дома', es: 'Mañana estaré en casa' },
    ] },
  ],
}

const refReflexivos: RefTopic = {
  id: 'ref-reflexivos',
  title: 'Verbos en -ся',
  titleRu: 'Возвратные глаголы',
  level: 'a2',
  lesson: 23,
  summary: 'моюсь, ложишься: el verbo mira al propio sujeto — -ся/-сь al final de todas las formas',
  blocks: [
    {
      kind: 'table',
      head: ['Лицо', 'мыться', 'ложиться', 'просыпаться'],
      rows: [
        ['я', 'мо́юсь', 'ложу́сь', 'просыпа́юсь'],
        ['ты', 'мо́ешься', 'ло́жишься', 'просыпа́ешься'],
        ['он/она', 'мо́ется', 'ло́жится', 'просыпа́ется'],
        ['они', 'мо́ются', 'ло́жатся', 'просыпа́ются'],
      ],
    },
    { kind: 'points', items: [
      '-ся = la acción vuelve al sujeto: мы́ться (lavarse), ложи́ться (acostarse), просыпа́ться (despertarse).',
      'Después de vocal la partícula es -сь: я мо́юсь, я ложу́сь — pero он мо́ется, он ло́жится.',
      'El verbo se conjuga como siempre + -ся: igual que рабо́таю → рабо́таешь, просыпа́юсь → просыпа́ешься.',
      '«нра́виться» también es -ся: Мне нра́вится ко́фе — por eso el verbo concuerda con el café (nominativo).',
    ] },
    { kind: 'examples', items: [
      { ru: 'Утром я просыпаюсь в семь', es: 'De mañana me despierto a las siete' },
      { ru: 'Я ложусь в одиннадцать', es: 'Me acuesto a las once' },
      { ru: 'Я моюсь утром', es: 'Me ducho por la mañana' },
    ] },
  ],
}

const refInstrumental: RefTopic = {
  id: 'ref-instrumental',
  title: 'Instrumental: con quién y con qué',
  titleRu: 'Творительный падеж',
  level: 'a2',
  lesson: 3,
  summary: 'с бра́том, с сестро́й: el caso de «con» — y de la profesión en «рабо́тает врачо́м»',
  blocks: [
    {
      kind: 'table',
      head: ['Género', 'Terminación', 'Ejemplo', 'Traducción'],
      rows: [
        ['masculino', '-ом / -ем', 'с бра́том, с отцо́м', 'con mi hermano, con el padre'],
        ['femenino -а', '-ой', 'с сестро́й', 'con mi hermana'],
        ['femenino -я', '-ей', 'с семьёй', 'con la familia'],
        ['plural', '-ами / -ями', 'с сёстрами, с роди́телями', 'con las hermanas, con los padres'],
      ],
    },
    { kind: 'points', items: [
      '«con» en ruso = с + instrumental: Я иду́ с бра́том — Voy con mi hermano.',
      'La profesión después de «рабо́тать» va en instrumental: Он рабо́тает врачо́м — Trabaja de médico.',
      'Las palabras de familia ya están en la app (урок 3): с ма́мой, с па́пой, с бра́том, с сестро́й — úsalas en frases reales.',
      'En los masculinos el acento suele moverse al final: оте́ц → с отцо́м, брат → с бра́том.',
    ] },
    { kind: 'examples', items: [
      { ru: 'Я иду с братом', es: 'Voy con mi hermano' },
      { ru: 'Он говорит с отцом', es: 'Habla con su padre' },
      { ru: 'Он работает врачом', es: 'Trabaja de médico' },
    ] },
  ],
}

/** Todos los temas (orden = niveles y lecciones) */
export const REFERENCE_TOPICS: RefTopic[] = [
  refSinSer,
  refPreguntas,
  refPosesivos,
  refGenero,
  refPadezhi,
  refPresente,
  refGenitivo,
  refDativo,
  refAcusativo,
  refPreposicion,
  refGustar,
  // A2
  refPasado,
  refAspecto,
  refFuturo,
  refMovimiento,
  refReflexivos,
  refInstrumental,
  refImpersonal,
  refImperativo,
  refNumeros,
  refClima,
  refRescate,
]

/** Tema por identificador */
export function getRefTopic(id: string): RefTopic | undefined {
  return REFERENCE_TOPICS.find((t) => t.id === id)
}
