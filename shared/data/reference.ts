// ============================================================
// shared/data/reference.ts — Guía: reglas y chuletas A1–B1 del ruso.
//
// Fuente única de la página «Guía» (/reference): cada tema es una
// tarjeta con resumen y bloques (texto, puntos, tabla, ejemplos).
// Los ejemplos son frases reales de las palabras del curso, con
// traducción al español. Datos puros (sin importaciones) — los
// leen la página y los tests.
// ============================================================

import type { LevelId } from './lessons'
import type { TenseId } from '../phrases/schema'

/** Ejemplo: frase rusa + español */
export interface RefExample {
  ru: string
  es: string
}

/** Letra del alfabeto: tarjeta tocable con audio */
export interface RefLetter {
  /** Símbolo de la letra («х», «ь») */
  letter: string
  /** Nombre de la letra («бэ», «твёрдый знак») — en title/aria de la tarjeta */
  name: string
  /** Audio del nombre en vez de name: tras «О» el motor de TTS despliega
   *  el punto como abreviatura «о.» = «отец» (diccionario de abreviaturas)
   *  — «say» evita el punto: la interjección «О!» siempre suena tónica [о] */
  say?: string
  /** Pista corta sobre el sonido («como j española») */
  hint: string
  /** Palabra de ejemplo — se pronuncia */
  example: string
  /** Traducción de la palabra de ejemplo */
  exampleTr: string
}

/** Bloque de un tema de la guía */
export type RefBlock =
  | { kind: 'text'; text: string }
  | { kind: 'points'; items: string[] }
  | { kind: 'table'; head: string[]; rows: string[][] }
  | { kind: 'examples'; items: RefExample[] }
  | { kind: 'letters'; items: RefLetter[] }
  | { kind: 'timeline'; highlight?: TenseId[] }

/** Tema de la guía */
export interface RefTopic {
  id: string
  title: string
  titleRu: string
  /** Nivel del tema (LevelId — b1/b2 появятся с волнами контента) */
  level: LevelId
  /** Lección relacionada (pista «repasar lección N») */
  lesson?: number
  /** Resumen de una línea para la tarjeta */
  summary: string
  blocks: RefBlock[]
}

// ============================================================
// ALFABETO Y LECTURA
// ============================================================

/** Alfabeto ruso: 33 letras en orden canónico */
const ALPHABET_RU: RefLetter[] = [
  { letter: 'а', name: 'а', hint: 'a como «casa»', example: 'арбуз', exampleTr: 'sandía' },
  { letter: 'б', name: 'бэ', hint: 'b', example: 'банан', exampleTr: 'plátano' },
  { letter: 'в', name: 'вэ', hint: 'v', example: 'вода', exampleTr: 'agua' },
  { letter: 'г', name: 'гэ', hint: 'g como «gato»', example: 'город', exampleTr: 'ciudad' },
  { letter: 'д', name: 'дэ', hint: 'd', example: 'день', exampleTr: 'día' },
  { letter: 'е', name: 'е', hint: 'ye como «yes»', example: 'нет', exampleTr: 'no' },
  { letter: 'ё', name: 'ё', hint: 'yo, siempre acentuada', example: 'ёлка', exampleTr: 'árbol de Navidad' },
  { letter: 'ж', name: 'жэ', hint: 'como j francesa', example: 'журнал', exampleTr: 'revista' },
  { letter: 'з', name: 'зэ', hint: 'z sonora', example: 'зима', exampleTr: 'invierno' },
  { letter: 'и', name: 'и', hint: 'i', example: 'мир', exampleTr: 'paz, mundo' },
  { letter: 'й', name: 'и краткое', hint: 'y breve como «rey»', example: 'йога', exampleTr: 'yoga' },
  { letter: 'к', name: 'ка', hint: 'k', example: 'кот', exampleTr: 'gato' },
  { letter: 'л', name: 'эль', hint: 'l', example: 'ложка', exampleTr: 'cuchara' },
  { letter: 'м', name: 'эм', hint: 'm', example: 'мама', exampleTr: 'mamá' },
  { letter: 'н', name: 'эн', hint: 'n', example: 'нос', exampleTr: 'nariz' },
  { letter: 'о', name: 'о', say: 'О!', hint: 'o; sin acento suena «a»', example: 'остров', exampleTr: 'isla' },
  { letter: 'п', name: 'пэ', hint: 'p', example: 'папа', exampleTr: 'papá' },
  { letter: 'р', name: 'эр', hint: 'r vibrante', example: 'рука', exampleTr: 'mano' },
  { letter: 'с', name: 'эс', hint: 's', example: 'спасибо', exampleTr: 'gracias' },
  { letter: 'т', name: 'тэ', hint: 't', example: 'такси', exampleTr: 'taxi' },
  { letter: 'у', name: 'у', hint: 'u', example: 'утро', exampleTr: 'mañana' },
  { letter: 'ф', name: 'эф', hint: 'f', example: 'фото', exampleTr: 'foto' },
  { letter: 'х', name: 'ха', hint: '¡la jota española!', example: 'хорошо', exampleTr: 'bien' },
  { letter: 'ц', name: 'цэ', hint: 'ts', example: 'цветок', exampleTr: 'flor' },
  { letter: 'ч', name: 'че', hint: 'ch como «chico»', example: 'чай', exampleTr: 'té' },
  { letter: 'ш', name: 'ша', hint: 'sh como «show»', example: 'школа', exampleTr: 'escuela' },
  { letter: 'щ', name: 'ща', hint: 'sh más larga', example: 'борщ', exampleTr: 'sopa rusa' },
  { letter: 'ъ', name: 'твёрдый знак', hint: 'no suena, separa', example: 'подъезд', exampleTr: 'entrada' },
  { letter: 'ы', name: 'ы', hint: '«i» dura: sonríe', example: 'сыр', exampleTr: 'queso' },
  { letter: 'ь', name: 'мягкий знак', hint: 'no suena, suaviza', example: 'соль', exampleTr: 'sal' },
  { letter: 'э', name: 'э', hint: 'e como «mesa»', example: 'это', exampleTr: 'esto' },
  { letter: 'ю', name: 'ю', hint: 'yu', example: 'юг', exampleTr: 'sur' },
  { letter: 'я', name: 'я', hint: 'ya', example: 'яблоко', exampleTr: 'manzana' },
]

const refAlphabet: RefTopic = {
  id: 'ref-alphabet',
  title: 'El alfabeto ruso',
  titleRu: 'Русский алфавит',
  level: 'a1',
  summary: '33 letras con audio: toca una letra y oirás su nombre y una palabra de ejemplo',
  blocks: [
    { kind: 'text', text: 'El ruso se lee casi como se escribe: aprende 33 letras y unos pocos trucos y podrás leer cualquier palabra en voz alta. Toca cada letra: oirás su nombre y una palabra de ejemplo. Y una buena noticia para ti: х suena exactamente como tu jota.' },
    { kind: 'letters', items: ALPHABET_RU },
    { kind: 'points', items: [
      'Truco «jota gratis»: х = la j española: хорошо suena «jarashó», хор = «jor». Ya tienes un sonido ruso resuelto.',
      'Truco «sonidos tuyos»: ч = ch (como «chico»), ш = sh (como «show»). Con х, ч y ш ya lees una tercera parte del ruso.',
      'Truco «latinos disfrazados»: las letras que copian el alfabeto latino mienten: Р = r, Н = n, В = v, С = s, У = u.',
      'ь y ъ no suenan: ь hace blanda la consonante anterior (соль), ъ separa (подъезд).',
      'Si ves ё, ahí está el acento: ё siempre es tónica: ёлка = «YÓLka».',
    ] },
  ],
}

const refLetras: RefTopic = {
  id: 'ref-letras',
  title: 'Letras que parecen latinas',
  titleRu: 'Буквы-двойники',
  level: 'a1',
  summary: 'P suena r, H suena n, B suena v, C suena s: los falsos amigos del alfabeto',
  blocks: [
    { kind: 'text', text: 'Ocho letras rusas copian la forma de letras latinas pero suenan distinto. Es el mayor susto de los principiantes — y se resuelve en dos minutos con esta tabla.' },
    {
      kind: 'table',
      head: ['Se parece a…', '¡Pero suena…!', 'Ejemplos'],
      rows: [
        ['P (р)', 'r', 'рука «ruká» — mano'],
        ['H (н)', 'n', 'нос «nos» — nariz'],
        ['B (в)', 'v', 'вода «vadá» — agua'],
        ['C (с)', 's', 'спасибо «spasíba» — gracias'],
        ['У (у)', 'u', 'утро «útra» — mañana'],
        ['X (х)', 'j española', 'хорошо «jarashó» — bien'],
        ['E (е)', 'ye', 'нет «ñet» — no'],
        ['Ё (ё)', 'yo acentuada', 'ёлка «yólka» — árbol de Navidad'],
      ],
    },
    { kind: 'points', items: [
      'Truco de lectura relámpago: sustituye mentalmente Р→r, Н→n, В→v, С→s, У→u y ya lees el 80% de las palabras rusas.',
      'Е al inicio o tras vocal = «ye»: еда = «yedá». Tras consonante suaviza: нет = «ñet» con ñ suave.',
      'Truco para ы: sonríe como si dijeras «i» y estira los labios hacia los lados: сыр «syr» — queso.',
    ] },
    { kind: 'examples', items: [
      { ru: 'Спасибо', es: 'Gracias — «spasíba»' },
      { ru: 'Хорошо', es: 'Bien — «jarashó»' },
      { ru: 'Привет', es: 'Hola — «priviét»' },
    ] },
  ],
}

const refAcentos: RefTopic = {
  id: 'ref-acentos',
  title: 'El acento que lo cambia todo',
  titleRu: 'Ударение в русском',
  level: 'a1',
  summary: 'el acento es libre y cambia el sentido: за́мок = castillo, замо́к = cerradura',
  blocks: [
    { kind: 'text', text: 'En ruso el acento es libre: puede caer en cualquier sílaba y se aprende con cada palabra (en la app siempre lo marcamos con tilde). Tres patrones te cubren el 90% de los casos.' },
    {
      kind: 'table',
      head: ['Patrón', 'Regla', 'Ejemplos'],
      rows: [
        ['ё', 'siempre acentuada', 'ёлка «YÓLka», ещё «yeshchó»'],
        ['o sin acento', 'suena «a»', 'хорошо «jarashó», молоко «malakó»'],
        ['sonora al final', 'se ensordece', 'дуб «dup», город «górat»'],
      ],
    },
    { kind: 'points', items: [
      'El truco más famoso: la o sin acento se convierte en a: молоко suena «malakó», хорошо suena «jarashó».',
      'El acento cambia el sentido: за́мок = castillo, замо́к = cerradura; му́ка = tormento, мука́ = harina.',
      'Al final de la palabra la consonante sonora se ensordece: д suena t (дуб = «dup»), б = p, з = s, г = k (город = «górat»).',
      'La app siempre marca el acento en las palabras: fíate de la tilde y repite en voz alta.',
    ] },
    { kind: 'examples', items: [
      { ru: 'Как тебя зовут?', es: '¿Cómo te llamas?' },
      { ru: 'Молоко и хлеб, пожалуйста', es: 'Leche y pan, por favor' },
      { ru: 'Хорошо, спасибо', es: 'Bien, gracias' },
    ] },
  ],
}

// Произношение: мягкие согласные и «ы» — тексты пользователя
// (методика для кубанских говорящих на испанском)
const refSuaves: RefTopic = {
  id: 'ref-suaves',
  title: 'Consonantes suaves: sonrisa + joroba',
  titleRu: 'Мягкие согласные',
  level: 'a1',
  summary: '«Sonrisa + lengua en joroba»: лук → люк sin añadir una «y» — la fórmula de ть, дь, нь, ль',
  blocks: [
    { kind: 'text', text: 'En español no existen las consonantes suaves como en ruso. Pero la regla es fácil. La fórmula mágica: «Sonrisa + lengua en joroba». Una consonante suave (мягкий согласный) se pronuncia en tres pasos.' },
    { kind: 'points', items: [
      'Sonríe con las comisuras de los labios — como si fueras a decir «i», pero sin decir la «i».',
      'La lengua se levanta en forma de joroba hacia el paladar (el techo de la boca). La punta de la lengua se aleja de los dientes y sube.',
      'Todo es un solo movimiento — no agregues una «y» (й) después. No es «t-y-a», es «tya» de golpe.',
    ] },
    {
      kind: 'table',
      head: ['Dura (твёрдая)', 'Suave (мягкая)'],
      rows: [
        ['л — lengua plana, tocando los dientes', 'ль — lengua en joroba, labios sonriendo'],
        ['лук (cebolla)', 'люк (escotilla)'],
        ['мыл (lavó)', 'мил (amable)'],
        ['нос (nariz)', 'нёс (llevaba)'],
      ],
    },
    { kind: 'points', items: [
      'El error más común de los cubanos: ❌ decir «ть-й-а» (con una «y» de más) — ✅ decir «тя»: la lengua sube una sola vez y los labios sonríen.',
      'Truco para las vocales difíciles (а, о, у, э): di primero «и», luego cambia a la vocal pero sin pronunciar la «и»: тя = posición de «и» + «а»; тё = posición de «и» + «о»; тю = posición de «и» + «у».',
      'Resumen en una frase: consonante suave = sonrisa + lengua en joroba + sin «y» extra.',
    ] },
    { kind: 'examples', items: [
      { ru: 'Тётя', es: 'Tía' },
      { ru: 'Дядя', es: 'Tío' },
      { ru: 'Пять', es: 'Cinco' },
      { ru: 'Пить', es: 'Beber' },
      { ru: 'Спать', es: 'Dormir' },
    ] },
  ],
}

const refYry: RefTopic = {
  id: 'ref-yry',
  title: 'Cómo pronunciar la letra ы',
  titleRu: 'Как произносить «ы»',
  level: 'a1',
  summary: 'Di «i» pero echa la lengua hacia atrás: «ы» = dureza, «и» = suavidad — con pares быть/бить',
  blocks: [
    { kind: 'text', text: 'En español no existe el sonido [ы]: lo oyes como «i» o como algo entre «i» y «u». La clave: con «ы» la lengua se va hacia atrás, y no se queda junto a los dientes como con «и». Fórmula: «Di "i", pero echa la lengua hacia atrás sin cambiar los labios». Eso es «ы».' },
    { kind: 'points', items: [
      'Truco «muestra la garganta»: di «и» — la lengua adelante, la punta junto a los dientes inferiores, los labios sonriendo. Ahora echa la lengua hacia atrás: la punta se aleja de los dientes y el dorso sube hacia el paladar blando. No cambies los labios — siguen sonriendo, como con «и». Sale «ы».',
      'Puedes mostrarlo con las manos: la palma = la lengua. Con «и» la palma está junto a los dedos (los dientes); con «ы» está retirada hacia atrás.',
      'Truco «ы = и + у, pero sin la "у"»: «ы» es como si quisieras decir «и», pero la lengua cambió de opinión y se fue hacia la «у». Labios de «и», lengua de «у». Estira «и-и-и» y poco a poco echa la lengua hacia atrás hasta que salga «ы-ы-ы» — es una transición suave, así es más fácil atrapar el sonido.',
    ] },
    {
      kind: 'table',
      head: ['Con «и» (suave)', 'Con «ы» (dura)', 'Significados'],
      rows: [
        ['бить', 'быть', 'golpear — ser'],
        ['мил', 'мыл', 'amable — lavó'],
        ['ви', 'вы', 'vi — ustedes'],
        ['пил', 'пыл', 'bebió — ardor'],
        ['ти', 'ты', 'ti — tú'],
      ],
    },
    { kind: 'points', items: [
      'Pares de contraste (¡obligatorio!): sin pares no vas a oír la diferencia. Que el significado te muestre la diferencia: «мыло» (jabón) vs «мило» (lindo) — perfecto.',
      '¿«ы» suaviza la consonante? ¡No, al contrario!: би — consonante suave (бь), бы — consonante dura (б). «ы» es una señal de dureza: si después de la consonante va «ы» — la consonante es dura, la lengua va atrás; si va «и» — la consonante es suave, la lengua va adelante y los labios sonríen. Idea clave: «ы» = dureza, «и» = suavidad.',
      '«ы» al inicio de palabra es raro («ыкать», el nombre de la letra): no hace falta sufrir con eso. Lo importante es «ы» después de consonantes: мы, вы, ты, сын, был, мыло, рыба.',
      'Comprobación táctil: pon un dedo en el centro de la lengua — con «ы» se siente que la lengua se fue hacia atrás y el dorso subió. O la palma frente a la boca: con «ы» la corriente de aire es más ancha y más sorda que con «и».',
      'El error principal: ❌ decir «и» en vez de «ы» (мы → ми, был → бил) — ❌ suavizar la consonante antes de «ы» (мы → мьи) — ✅ lengua atrás, labios como con «и», consonante dura.',
      'Orden de enseñanza: 1) oído — pares para reconocer (быть/бить, мыл/мил), señala dónde está «ы»; 2) aislado — «и-и-ы-ы», transición suave; 3) en palabras — мы, вы, ты, был, мыло; 4) contraste — бить/быть, пил/пыл, hasta que oigas la diferencia; 5) elogia el contraste, no la perfección: si «мы» y «ми» suenan diferentes — ya es una victoria.',
    ] },
    { kind: 'examples', items: [
      { ru: 'Мы были там', es: 'Estuvimos allí' },
      { ru: 'Ты мыл рыбу', es: 'Lavaste el pescado' },
      { ru: 'Вы были в школе', es: 'Estuvieron en la escuela' },
      { ru: 'Сын и мыло', es: 'El hijo y el jabón' },
      { ru: 'Рыба и сыр', es: 'Pescado y queso' },
    ] },
  ],
}

const refSignos: RefTopic = {
  id: 'ref-signos',
  title: 'ь, ъ y las letras dobles',
  titleRu: 'Ь, ъ и буквы е, ё, ю, я',
  level: 'a2',
  summary: 'е/ё/ю/я esconden dos sonidos; ь suaviza, ъ separa — con trucos para no equivocarte',
  blocks: [
    { kind: 'text', text: 'Cuatro letras rusas esconden dos sonidos: е, ё, ю, я = ye / yo / yu / ya. Al inicio o tras vocal suenan completas; tras consonante, la consonante se suaviza y la vocal suena breve.' },
    {
      kind: 'table',
      head: ['Letra', 'Al inicio o tras vocal', 'Tras consonante'],
      rows: [
        ['е', 'ye: еда «yedá»', 'ñ suave: нет «ñet»'],
        ['ё', 'yo: ёлка «yólka»', 'ñ suave: мёд «myot»'],
        ['ю', 'yu: юг «yuk»', 'u suave: люди «lyúdi»'],
        ['я', 'ya: яма «yáma»', 'ña suave: мясо «myáso»'],
      ],
    },
    { kind: 'points', items: [
      'ь no suena: solo suaviza la consonante anterior (соль, очень). Piensa en una «y» brevísima pegada a la consonante.',
      'ъ solo aparece entre prefijo y raíz: подъезд, объём — separa y no suena.',
      'Truco «ñ rusa»: нет suena como «ñet» con la ñ de «mañana»: la n se hace blanda y se le pega una i breve.',
    ] },
    { kind: 'examples', items: [
      { ru: 'Соль и чай, пожалуйста', es: 'Sal y té, por favor' },
      { ru: 'Очень вкусно', es: 'Muy rico' },
      { ru: 'Мёд, хлеб и молоко', es: 'Miel, pan y leche' },
    ] },
  ],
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
      head: ['Persona', 'I: рабо́тать', 'II: говори́ть'],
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
      head: ['Forma', 'работать', 'irregular: идти → шёл'],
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
      head: ['Forma', 'Imperfectivo (proceso)', 'Perfectivo (resultado)'],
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
      head: ['Forma', 'a pie (идти)', 'en vehículo (ехать)'],
      rows: [
        ['presente 1s', 'иду', 'еду'],
        ['presente 2s', 'идёшь', 'едешь'],
        ['presente 3s', 'идёт', 'едет'],
        ['pasado', 'шёл / шла / шли', 'ехал / ехала / ехали'],
      ],
    },
    { kind: 'points', items: [
      'Куда ты идёшь? — ¿adónde vas (a pie)? Куда ты едешь? — en coche/guagua/tren.',
      'Dirección = в/на + acusativo: иду в магазин, еду на работу.',
      'Medios de transporte: на автобусе, на поезде, на машине — «en» con на + preposicional.',
    ] },
    { kind: 'examples', items: [
      { ru: 'Я еду на автобусе', es: 'Voy en guagua' },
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
      head: ['Persona', 'буду', 'Ejemplo'],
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
      head: ['Persona', 'мыться', 'ложиться', 'просыпаться'],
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

// Cortesía (lección 14, P4): «мне бы», «можно», «вы не могли бы»
const refCortesia: RefTopic = {
  id: 'ref-cortesia',
  title: 'Cortesía: мне бы, можно',
  titleRu: 'Вежливые формы',
  level: 'a1',
  lesson: 14,
  summary: '«Мне бы ко́фе», «Мо́жно заплати́ть?» — pedir y desear sin sonar brusco',
  blocks: [
    {
      kind: 'table',
      head: ['Fórmula', 'Cuándo', 'Ejemplo', 'Traducción'],
      rows: [
        ['Мне бы + accusativo', 'pedido suave en cafetería', 'Мне бы ко́фе, пожа́луйста', 'Me gustaría un café, por favor'],
        ['Можно + infinitivo', 'permiso, pregunta', 'Мо́жно заплати́ть?', '¿Puedo pagar?'],
        ['Вы не могли бы…?', 'petición muy educada', 'Вы не могли бы мне помо́чь?', '¿Podría ayudarme?'],
        ['Дайте, пожалуйста', 'pedido directo (lección 14)', 'Да́йте, пожа́луйста, рис', 'Deme arroz, por favor'],
        ['Спасибо / Спасибо большое', 'agradecimiento', 'Списибо большо́е', 'Muchas gracias'],
      ],
    },
    { kind: 'points', items: [
      '«Мне бы ко́фе» — literalmente «a mí un café»: sin verbo, sin género — la fórmula más fácil y más educada para pedir.',
      '«Мо́жно + infinitivo» pide permiso: Мо́жно войти́? — ¿Puedo pasar?, Мо́жно смотре́ть? — ¿Puedo mirar?',
      '«Вы не могли бы…?» — literalmente «¿no podrían ustedes…?»: la forma más educada; el «не» no es negación, es suavidad.',
      'Regla-práctica: a desconocidos — «мне бы» y «можно»; «дайте» sin «пожалуйста» suena a orden.',
    ] },
    { kind: 'examples', items: [
      { ru: 'Мне бы кофе, пожалуйста', es: 'Me gustaría un café, por favor' },
      { ru: 'Можно заплатить?', es: '¿Puedo pagar?' },
      { ru: 'Вы не могли бы мне помочь?', es: '¿Podría ayudarme?' },
    ] },
  ],
}

// Три прошедших: маркер решает (урок 84).
// Зеркало ref-tres-pasados (урок 80 vamos → урок 84 davai):
// «Tres pasados: el marcador decide»
const refTresPasados: RefTopic = {
  id: 'ref-tres-pasados',
  title: 'Tres pasados: el marcador decide',
  titleRu: 'Три прошедших: маркер времени решает',
  level: 'a2',
  lesson: 84,
  summary: 'русская форма одна (отдыхал), испанский выбирает обстоятельство: период идёт → he descansado, период закрыт → descansé',
  blocks: [
    {
      kind: 'table',
      head: ['Marcador', 'Ruso', 'Español (glosa)'],
      rows: [
        ['период ещё идёт (periodo abierto): сегодня, на этой неделе, в этом месяце', 'На этой неделе я отдыхал', 'He descansado esta semana (perfecto)'],
        ['период закрыт (periodo cerrado): вчера, на прошлой неделе, в 2020-м', 'Вчера я отдыхал', 'Descansé ayer (indefinido)'],
        ['«ещё не» (todavía no) — siempre con perfecto', 'Я ещё не ел', 'Todavía no he comido'],
        ['«на днях» (el otro día) — episodio cerrado', 'На днях я вернулся', 'El otro día volví (indefinido)'],
      ],
    },
    { kind: 'points', items: [
      'В русском одна форма прошедшего (отдыхал) — разницу несёт не глагол, а ОБСТОЯТЕЛЬСТВО времени. Ищи маркер, потом выбирай форму.',
      'Период, который ещё идёт (эта неделя, этот месяц, сегодня) — perfecto: he + причастие. Период, который закрылся (вчера, в 2020-м) — indefinido.',
      '«Ещё не» всегда с perfecto: Todavía no he comido — действие пока не случилось.',
      'Один и тот же глагол получает разные формы только из-за маркера: He descansado esta semana, pero Descansé ayer.',
    ] },
    { kind: 'examples', items: [
      { ru: 'На этой неделе я отдыхал', es: 'Esta semana yo he descansado' },
      { ru: 'Вчера я отдыхал', es: 'Ayer yo descansé' },
      { ru: 'Я ещё не ел', es: 'Todavía no he comido' },
      { ru: 'На днях я вернулся', es: 'El otro día yo volví' },
    ] },
  ],
}
// Два прошедших в одной фразе (урок 79): фон + эпизод.
// Зеркало ref-dos-pasados (урок 75 vamos)
const refDosPasados: RefTopic = {
  id: 'ref-dos-pasados',
  title: 'Dos pasados en una frase',
  titleRu: 'Два прошедших: фон и эпизод',
  level: 'a2',
  lesson: 79,
  summary: 'фон длился (несовершенный вид, imperfecto), эпизод врывается (совершенный, indefinido)',
  blocks: [
    {
      kind: 'table',
      head: ['Rol', 'Ruso (aspecto)', 'Español (glosa)'],
      rows: [
        ['Fondo: duraba', 'работал, жил, читал (несов.)', 'trabajaba, vivía (imperfecto)'],
        ['Episodio: irrumpe', 'приехал, вышел, вернулся (сов.)', 'llegó, salió, volvió (indefinido)'],
        ['Conector de fondo', 'пока / когда', 'mientras / cuando'],
        ['Repetido: «в де́тстве» (en la infancia)', 'играл (каждый раз)', 'jugaba'],
        ['Antes / ahora', 'Раньше работал, теперь работаю', 'Antes trabajaba, ahora trabajo'],
      ],
    },
    { kind: 'points', items: [
      'Русский несёт контраст ВИДОМ глагола (работал ≠ приехал), испанский — ФОРМОЙ одного глагола (trabajaba ≠ llegó). Ошибка — одно прошедшее на оба действия.',
      'Схема рассказа: фон ставит сцену (Пока я работал…), эпизод двигает сюжет (…она приехала).',
      'Совершенные глаголы урока не имеют настоящего времени: «приеду» — это будущее (llegaré).',
      'в детстве / обычно / раньше — маркеры фона; вчера / однажды — маркеры эпизода.',
    ] },
    { kind: 'examples', items: [
      { ru: 'Пока я работал, она приехала', es: 'Mientras yo trabajaba, ella llegó' },
      { ru: 'Когда я жил в Гаване, приехал мой брат', es: 'Cuando yo vivía en La Habana, llegó mi hermano' },
      { ru: 'В детстве я играл на улице', es: 'De niño yo jugaba en la calle' },
      { ru: 'Раньше я жил в Гаване, теперь я живу в Москве', es: 'Antes yo vivía en La Habana, ahora yo vivo en Moscú' },
    ] },
  ],
}

// Урок 80 (зеркало «правила сапога» урока 76 vamos): чередование
// согласных при спряжении — русский аналог стем-изменений
const refAlternancias: RefTopic = {
  id: 'ref-alternancias',
  title: 'Consonantes que cambian',
  titleRu: 'Чередование согласных',
  level: 'a2',
  lesson: 80,
  summary: 'корень меняет согласный в одних формах и не меняет в других — как испанский «сапог»',
  blocks: [
    {
      kind: 'table',
      head: ['Infinitivo', 'Yo / tú', 'Alternancia'],
      rows: [
        ['писать', 'пишу́ / пи́шешь', 'с → ш'],
        ['платить', 'плачу́ / пла́тишь', 'т → ч'],
        ['любить', 'люблю́ / лю́бишь', 'б → бл'],
        ['находить', 'нахожу́ / на́ходишь', 'д → ж'],
        ['ходить', 'хожу́ / хо́дишь', 'д → ж'],
        ['беречь', 'берегу́ / бережёшь', 'г → ж + ё'],
      ],
    },
    { kind: 'points', items: [
      'Чередование видно ТОЛЬКО в спряжении: писать, но Я пишу́. Инфинитив ничего не подсказывает.',
      'Это то же «правило сапога», что и в испанском: prefiero/preferimos — корень меняется под ударением, nosotros сохраняет основу. В русском меняется согласный, в испанском — гласный.',
      'предпочитать и обедать — без чередования, но их глоссы — стем-изменения: prefiero, almuerzo (nosotros: preferimos, almorzamos).',
      'Прошедшее тоже особое: предпочта́л (не «предпочитал»), берёг/берегла.',
    ] },
    { kind: 'examples', items: [
      { ru: 'Я предпочитаю кофе', es: 'Prefiero el café' },
      { ru: 'Я не нахожу ключ', es: 'No encuentro la llave' },
      { ru: 'Я обедаю в два часа', es: 'Almuerzo a las dos' },
      { ru: 'Береги деньги', es: 'Cuida el dinero' },
    ] },
  ],
}

// Урок 81 (зеркало condicional урока 77 vamos): «бы» + прошедшее —
// мягкая просьба, желание и совет
const refCondicional: RefTopic = {
  id: 'ref-condicional',
  title: 'El condicional: «бы»',
  titleRu: 'Условное наклонение: бы',
  level: 'a2',
  lesson: 81,
  summary: '«бы» + прошедшее = мягкая модальность: me gustaría / podría / debería',
  blocks: [
    {
      kind: 'table',
      head: ['Función', 'Ruso', 'Español (glosa)'],
      rows: [
        ['Deseo', 'Мне хотелось бы отдохнуть', 'Me gustaría descansar'],
        ['Petición', 'Не мог бы ты мне помочь?', '¿Podrías ayudarme?'],
        ['Consejo', 'Тебе следовало бы отдохнуть', 'Deberías descansar'],
        ['Rechazo más suave', 'Мне не хотелось бы путешествовать', 'No me gustaría viajar'],
      ],
    },
    { kind: 'points', items: [
      'Частица «бы» не меняется — всё «время» уже в прошедшем: хотел бы / хотела бы / хотели бы.',
      '«Не мог бы ты…?» — вежливее, чем «Помоги мне»: отрицание + «бы» = просьба, а не отказ.',
      '«Тебе следовало бы…» — совет мягче, чем «должен» (урок 63): упрёк остаётся за «должен».',
      'У совершенных глаголов урока нет настоящего: помогу / отдохну / поеду / посмотрю — это futuro (ayudaré / descansaré).',
    ] },
    { kind: 'examples', items: [
      { ru: 'Мне хотелось бы отдохнуть', es: 'Me gustaría descansar' },
      { ru: 'Не мог бы ты мне помочь?', es: '¿Podrías ayudarme?' },
      { ru: 'Тебе следовало бы отдохнуть', es: 'Tú deberías descansar' },
      { ru: 'Мне хотелось бы путешествовать', es: 'Me gustaría viajar' },
    ] },
  ],
}

// ============================================================
// ВОЛНА B1 (уроки 85–120): движение, виды, падежи —
// 13 тем-шпаргалок пороговой грамматики
// (зеркало волны B1 справочника vamos 768d6d3: вместо subjuntivo —
// русская специфика B1, то, чего нет в испанском)
// ============================================================

// Урок 85: два глагола движения «a pie» — сейчас / регулярно / раз
const refMovIdti: RefTopic = {
  id: 'ref-mov-idti',
  title: 'Movimiento I: a pie — иду / хожу / пойду',
  titleRu: 'Глаголы движения: идти / ходить',
  level: 'b1',
  lesson: 85,
  summary: 'три слова «ir»: сейчас иду, cada día хожу, una vez пойду — el ruso pregunta SIEMPRE el modo',
  blocks: [
    {
      kind: 'table',
      head: ['Persona', 'идти́ (ahora)', 'ходи́ть (cada día)', 'пойти́ (una vez, futuro)'],
      rows: [
        ['я', 'иду́', 'хожу́', 'пойду́'],
        ['ты', 'идёшь', 'хо́дишь', 'пойдёшь'],
        ['он / она', 'идёт', 'хо́дит', 'пойдёт'],
        ['они', 'иду́т', 'хо́дят', 'пойду́т'],
      ],
    },
    { kind: 'points', items: [
      'идти́ = ir AHORA, en este momento: Я иду́ в шко́лу (voy andando ahora).',
      'ходи́ть = ir REGULARMENTE, cada día: Я хожу́ в шко́лу ка́ждый день (asisto a diario).',
      'пойти́ = ir UNA VEZ, acción futura cerrada: За́втра я пойду́ в ма́газин (mañana iré).',
      'пе́шком = a pie: Я иду́ пе́шком — al ir a pie se dice иду/хожу, no еду.',
    ] },
    { kind: 'examples', items: [
      { ru: 'Я иду в школу', es: 'Voy a pie a la escuela (ahora)' },
      { ru: 'Я хожу в школу каждый день', es: 'Voy a la escuela todos los días' },
      { ru: 'Завтра я пойду в магазин', es: 'Mañana iré a la tienda' },
    ] },
  ],
}

// Урок 86: два глагола движения «en vehículo» + пара приезжать/приехать
const refMovEhat: RefTopic = {
  id: 'ref-mov-ehat',
  title: 'Movimiento II: en vehículo — еду / езжу',
  titleRu: 'Глаголы движения: ехать / ездить',
  level: 'b1',
  lesson: 86,
  summary: 'е́ду (ahora) — е́зжу (cada semana); приезжа́ю ка́ждое ле́то, но за́втра прие́ду — llego',
  blocks: [
    {
      kind: 'table',
      head: ['Persona', 'е́хать (ahora)', 'е́здить (regularmente)', 'прие́хать (una vez)'],
      rows: [
        ['я', 'е́ду', 'е́зжу', 'прие́ду'],
        ['ты', 'е́дешь', 'е́здишь', 'прие́дешь'],
        ['он / она', 'е́дет', 'е́здит', 'прие́дет'],
        ['они', 'е́дут', 'е́здят', 'прие́дут'],
      ],
    },
    { kind: 'points', items: [
      'е́хать = ir EN VEHÍCULO ahora: Я е́ду на рабо́ту (voy al trabajo, en marcha).',
      'е́здить = ir en vehículo REGULARMENTE: Я е́зжу на авто́бусе (voy en guagua a diario).',
      'приезжа́ть / прие́хать = llegar: приезжа́ю ка́ждое ле́то (vengo cada verano — imperfecto) ↔ за́втра прие́ду (llegaré mañana — una vez).',
      'El medio de transporte: на + prepositivo: на авто́бусе, на маши́не, на пое́зде.',
    ] },
    { kind: 'examples', items: [
      { ru: 'Я еду на работу на автобусе', es: 'Voy al trabajo en guagua (ahora)' },
      { ru: 'Я езжу на работу на автобусе', es: 'Voy al trabajo en guagua (cada día)' },
      { ru: 'Я приезжаю каждое лето', es: 'Vengo cada verano' },
      { ru: 'Завтра я приеду', es: 'Mañana llegaré' },
    ] },
  ],
}

// Урок 87: приставка у- — направление «от», место ухода в родительном
const refMovU: RefTopic = {
  id: 'ref-mov-u',
  title: 'Movimiento III: el prefijo у- — irse',
  titleRu: 'Приставка у-: уходить / уехать',
  level: 'b1',
  lesson: 87,
  summary: 'у- = dirección DE salida: ушёл / уе́хала (se fue); «из до́ма» — родительный',
  blocks: [
    {
      kind: 'table',
      head: ['Forma', 'a pie', 'en vehículo'],
      rows: [
        ['infinitivo', 'уходи́ть', 'уезжа́ть'],
        ['ahora (несов.)', 'ухожу́', 'уезжа́ю'],
        ['pasado (сов.)', 'ушёл / ушла́', 'уе́хал / уе́хала'],
        ['futuro', 'у́йду', 'уе́ду'],
      ],
    },
    { kind: 'points', items: [
      'у- añade el sentido «IRSE, alejarse»: уйти́ = irse a pie, уе́хать = irse en vehículo (se fue).',
      'El lugar DE donde se sale — родительный con из: уйти́ из до́ма (irse DE casa), уе́хать из го́рода.',
      'ухожу́ / уезжа́ю — imperfecto (se va con regularidad): Он ухо́дит ра́ньше (se va antes).',
      'Прошедшее ушёл — irregular (шёл + у-); уе́хал — regular.',
    ] },
    { kind: 'examples', items: [
      { ru: 'Он ушёл', es: 'Se fue (a pie)' },
      { ru: 'Она уехала из Гаваны', es: 'Se fue de La Habana' },
      { ru: 'Он уходит раньше', es: 'Se va antes (a menudo)' },
    ] },
  ],
}

// Урок 88: приставки за- и в- — «по пути» и «внутрь»
const refMovZa: RefTopic = {
  id: 'ref-mov-za',
  title: 'Movimiento IV: за- (de paso) y в- (entrar)',
  titleRu: 'Приставки за- и в-',
  level: 'b1',
  lesson: 88,
  summary: 'Зайду́ к врачу́ (к + dativo), зае́ду за тобо́й (за + instrumental), вошёл в ко́мнату',
  blocks: [
    {
      kind: 'table',
      head: ['Construcción', 'Caso', 'Ejemplo'],
      rows: [
        ['зайти́ К кому́ (persona)', 'к + дат.', 'Зайду́ к врачу́'],
        ['зайти́ В куда́ (lugar)', 'в + вин.', 'Зайду́ в апте́ку'],
        ['зае́хать ЗА кем (recoger)', 'за + твор.', 'Зае́ду за тобо́й'],
        ['войти́ В куда́ (entrar)', 'в + вин.', 'Он вошёл в ко́мнату'],
      ],
    },
    { kind: 'points', items: [
      'за- = «DE PASO, por el camino»: зайти́ (a pie), зае́хать (en vehículo) — Зайду́ в магази́н по доро́ге.',
      'La meta de зайти — dos reglas: К + dativo con PERSONA (зайти́ к врачу́), В + acusativo con LUGAR (зайти́ в апте́ку).',
      'зае́хать ЗА + instrumental = pasar a RECOGER a alguien: Зае́ду за тобо́й в во́семь (te recojo a las ocho).',
      'войти́ — perfectivo de входи́ть: Он вошёл в ко́мнату (entró en la habitación).',
    ] },
    { kind: 'examples', items: [
      { ru: 'Зайду в аптеку по дороге', es: 'Pasaré por la farmacia de camino' },
      { ru: 'Заеду за тобой в восемь', es: 'Te recojo a las ocho' },
      { ru: 'Он вошёл в комнату', es: 'Entró en la habitación' },
    ] },
  ],
}

// Уроки 85–88, свод: предлоги направления и средство движения
const refMovKuda: RefTopic = {
  id: 'ref-mov-kuda',
  title: 'Movimiento V: куда / откуда / на чём',
  titleRu: 'Предлоги движения',
  level: 'b1',
  lesson: 88,
  summary: 'один вопрос — один предлог и падеж: в + вин. (куда), из + род. (откуда), на + предл. (средство)',
  blocks: [
    {
      kind: 'table',
      head: ['Pregunta', 'Preposición + caso', 'Ejemplo'],
      rows: [
        ['куда́? (dirección)', 'в / на + вин.', 'иду́ в магази́н, е́ду на рабо́ту'],
        ['отку́да? (salida)', 'из / с + род.', 'из до́ма, из го́рода'],
        ['к кому́? (persona)', 'к + дат.', 'иду́ к врачу́'],
        ['за кем? (recoger)', 'за + твор.', 'зае́ду за тобо́й'],
        ['на чём? (medio)', 'на + предл.', 'на авто́бусе, на маши́не'],
      ],
    },
    { kind: 'points', items: [
      'El ruso distingue SIEMPRE dirección (винительный) de lugar (предложный): иду́ В магази́н — estoy В магази́не.',
      'из + genitivo = de dónde salgo; к + dativo = hacia una persona; за + instrumental = a recoger / detrás de.',
      'El medio de transporte — на + prepositivo SIEMPRE (на авто́бусе), aunque sea «en»: пе́шком = a pie, sin предлог.',
    ] },
    { kind: 'examples', items: [
      { ru: 'Я иду в магазин', es: 'Voy a la tienda (ahora, a pie)' },
      { ru: 'Я еду на работу на автобусе', es: 'Voy al trabajo en guagua' },
      { ru: 'Он вышел из дома', es: 'Salió de casa' },
    ] },
  ],
}

// Урок 89: видовая пара — два глагола на одно действие
const refVidPary: RefTopic = {
  id: 'ref-vid-pary',
  title: 'Aspecto I: el par — делать / сделать',
  titleRu: 'Видовая пара',
  level: 'b1',
  lesson: 89,
  summary: 'imperfectivo = proceso, perfectivo = RESULTADO terminado: уже́ прочита́л — ya terminé',
  blocks: [
    {
      kind: 'table',
      head: ['Par', 'Imperfectivo (proceso)', 'Perfectivo (resultado)'],
      rows: [
        ['делать', 'Я де́лал (hacía)', 'Я сде́лал (hice y listo)'],
        ['читать', 'Я чита́л (leía)', 'Я прочита́л (me leí)'],
        ['покупать', 'Я покупа́л (compraba)', 'Я купи́л (compré)'],
        ['писать', 'Я пи́сал (escribía)', 'Я написа́л (escribí)'],
        ['получать', 'Я получа́л (recibía)', 'Я получи́л (recibí)'],
      ],
    },
    { kind: 'points', items: [
      'Cada acción tiene DOS verbos: el imperfectivo mira el PROCESO, el perfectivo el RESULTADO cerrado.',
      'El par se forma con prefijo (на-, по-, про-, с-): делать → сделать, писать → написать, читать → прочитать.',
      'уже́ («ya») pide perfectivo: Я уже́ сде́лал (ya lo hice) — la acción está terminada.',
      'El perfectivo NO tiene presente: куплю́, получу́, подпи́шу son futuro (ver la chuleta del futuro).',
    ] },
    { kind: 'examples', items: [
      { ru: 'Я делал домашнее задание', es: 'Hacía la tarea (proceso)' },
      { ru: 'Я сделал домашнее задание', es: 'Hice la tarea (terminado)' },
      { ru: 'Я уже прочитал книгу', es: 'Ya me leí el libro' },
    ] },
    // Линия времени (зеркало vamos): пара прош. НСВ/СВ + настоящее
    { kind: 'timeline', highlight: ['past-imp', 'past-perf', 'present'] },
  ],
}

// Урок 89: вид и испанское прошедшее — indefinido ↔ совершенный
const refVidEs: RefTopic = {
  id: 'ref-vid-es',
  title: 'Aspecto II: вид и indefinido / imperfecto',
  titleRu: 'Вид и испанское прошедшее',
  level: 'b1',
  lesson: 89,
  summary: 'el español marca el TIEMPO, el ruso el RESULTADO: сделал → hice, делал → hacía',
  blocks: [
    {
      kind: 'table',
      head: ['Aspecto ruso', 'Tiempo español', 'Ejemplo'],
      rows: [
        ['совершенный (resultado)', 'indefinido', 'Я написа́л письмо́ — Escribí la carta'],
        ['несовершенный (proceso)', 'imperfecto', 'Я писа́л письмо́ — Escribía la carta'],
        ['уже́ + совершенный', 'ya + indefinido', 'Я уже́ прочита́л — Ya leí'],
        ['каждый день (hábito)', 'imperfecto', 'Я покупа́л хле́б — Compraba pan'],
      ],
    },
    { kind: 'points', items: [
      'El español elige entre indefinido/imperfecto; el ruso elige entre ДВА ГЛАГОЛА — el перевод nunca contradice el aspecto.',
      'Acción cerrada y contada (ayer, una vez, ya) → perfectivo ↔ indefinido.',
      'Fondo, hábito, proceso (cada día, siempre, de niño) → imperfectivo ↔ imperfecto.',
      'La pregunta clave: ¿la acción TERMINÓ con resultado? → perfectivo. ¿Cómo era / estaba en curso? → imperfectivo.',
    ] },
    { kind: 'examples', items: [
      { ru: 'Вчера я прочитал статью', es: 'Ayer leí el artículo (indefinido)' },
      { ru: 'Я читал журнал', es: 'Leía la revista (imperfecto)' },
      { ru: 'Я уже написал письмо', es: 'Ya escribí la carta' },
    ] },
    // Линия времени (зеркало vamos): контраст прошлых видов с исп. прошедшим
    { kind: 'timeline', highlight: ['past-imp', 'past-perf'] },
  ],
}

// Урок 90: будущее двух видов — одна форма против буду + инфинитив
const refVidFuturo: RefTopic = {
  id: 'ref-vid-futuro',
  title: 'Aspecto III: futuro — куплю / буду покупать',
  titleRu: 'Будущее время двух видов',
  level: 'b1',
  lesson: 90,
  summary: 'perfectivo = UNA palabra (куплю́ = compraré); imperfectivo = бу́ду + infinitivo',
  blocks: [
    {
      kind: 'table',
      head: ['Futuro', 'Cómo se forma', 'Ejemplo'],
      rows: [
        ['совершенного вида', 'una sola forma', 'Я куплю́ хле́б — Compraré pan'],
        ['несовершенного вида', 'бу́ду + infinitivo', 'Я бу́ду покупа́ть — Voy a comprar'],
        ['получить', 'получу́', 'Я получу́ зарпла́ту — Recibiré el sueldo'],
        ['подписать', 'подпишу́', 'Он подпи́шет догово́р — Firmará el contrato'],
      ],
    },
    { kind: 'points', items: [
      'Futuro del perfectivo = UNA palabra, sin «буду»: куплю́, получу́, подпи́шу, прие́ду.',
      'Futuro del imperfectivo = бу́ду + infinitivo: бу́ду покупа́ть, бу́ду де́лать — proceso planeado.',
      'Elegir por resultado: «compraré (y ya está)» → куплю́; «ir a comprar (proceso)» → бу́ду покупа́ть.',
      'Los pares del curso: покупа́ть → куплю́, получа́ть → получу́, звони́ть → позвони́ю, объясни́ть → объясню.',
    ] },
    { kind: 'examples', items: [
      { ru: 'Завтра я куплю хлеб', es: 'Mañana compraré pan' },
      { ru: 'Завтра я буду покупать хлеб', es: 'Mañana voy a comprar pan' },
      { ru: 'Я получу зарплату в пятницу', es: 'Recibiré el sueldo el viernes' },
    ] },
    // Линия времени (зеркало vamos): пара будущих видов
    { kind: 'timeline', highlight: ['fut-perf', 'fut-imp'] },
  ],
}

// Урок 93: планы и намерения — собираюсь + инфинитив
const refVidPlan: RefTopic = {
  id: 'ref-vid-plan',
  title: 'Planes: собираюсь + infinitivo',
  titleRu: 'Планы: собираться',
  level: 'b1',
  lesson: 93,
  summary: 'Я собира́юсь пое́хать — pienso ir: intención, como «ir a» con voluntad',
  blocks: [
    {
      kind: 'table',
      head: ['Persona', 'Construcción', 'Español'],
      rows: [
        ['я', 'собира́юсь пое́хать', 'pienso ir'],
        ['ты', 'собира́ешься отдохну́ть', 'piensas descansar'],
        ['он / она', 'собира́ется купи́ть', 'piensa comprar'],
        ['мы', 'собира́емся звони́ть', 'pensamos llamar'],
      ],
    },
    { kind: 'points', items: [
      'собира́юсь + infinitivo = PLAN o intención (pienso / tengo pensado): Я собира́юсь пое́хать в Москву́.',
      'Reflexivo: собираюсь / собираешься / собирается — la partícula -ся cambia con la persona.',
      'позвони́ть (perfectivo de звони́ть) pide dativo: позвони́ть ма́ме (llamar a mamá) — ver la chuleta del dativo.',
      'позвать = llamar EN PERSONA (perfectivo de звать): Он позовёт друзе́й — distinto de позвони́ть (por teléfono).',
    ] },
    { kind: 'examples', items: [
      { ru: 'Я собираюсь поехать в Москву', es: 'Pienso ir a Moscú' },
      { ru: 'Она собирается отдохнуть', es: 'Piensa descansar' },
      { ru: 'Я позвоню маме завтра', es: 'Le llamaré a mamá mañana' },
    ] },
  ],
}

// Урок 91: родительный после много / мало / несколько / сколько
const refRodMnogo: RefTopic = {
  id: 'ref-rod-mnogo',
  title: 'Genitivo II: много книг — mucho + genitivo',
  titleRu: 'Родительный после много',
  level: 'b1',
  lesson: 91,
  summary: 'мно́го / ма́ло / ско́лько + РОДИТЕЛЬНЫЙ: мно́го книг, ма́ло вре́мени, мно́го друзе́й',
  blocks: [
    {
      kind: 'table',
      head: ['Palabra', 'Ruso', 'Español'],
      rows: [
        ['мно́го (contables)', 'мно́го книг / друзе́й', 'muchos libros / amigos'],
        ['мно́го (no contables)', 'мно́го вре́мени / воды́', 'mucho tiempo / agua'],
        ['ма́ло', 'ма́ло де́нег', 'poco dinero'],
        ['несколько', 'несколько мину́т', 'unos minutos'],
        ['ско́лько?', 'ско́лько лет?', '¿cuántos años?'],
      ],
    },
    { kind: 'points', items: [
      'Después de мно́го / ма́ло / не́сколько / ско́лько el sustantivo va SIEMPRE en РОДИТЕЛЬНЫЙ.',
      'No contables — genitivo SINGULAR: мно́го вре́мени, мно́го рабо́ты, мно́го воды́.',
      'де́ньги es plural-only: ма́ло де́нег (genitivo plural).',
      'у меня́ мно́го + родительный = tengo muchos…: У меня́ мно́го друзе́й (tengo muchos amigos).',
    ] },
    { kind: 'examples', items: [
      { ru: 'У меня много друзей', es: 'Tengo muchos amigos' },
      { ru: 'У меня мало времени', es: 'Tengo poco tiempo' },
      { ru: 'Мало денег, много работы', es: 'Poco dinero, mucho trabajo' },
    ] },
  ],
}

// Уроки 93, 97, 105: дательный — адресат, возраст, скучать по
const refDatKomu: RefTopic = {
  id: 'ref-dat-komu',
  title: 'Dativo II: кому? — звоню маме',
  titleRu: 'Дательный падеж: адресат',
  level: 'b1',
  lesson: 93,
  summary: 'звоню́ ма́ме, помогу́ дру́гу, Мне пятна́дцать лет, скуча́ю по тебе́ — «a quién»',
  blocks: [
    {
      kind: 'table',
      head: ['Construcción', 'Ruso', 'Español'],
      rows: [
        ['звони́ть кому́', 'Я звони́ю ма́ме', 'Le llamo a mamá'],
        ['помога́ть кому́', 'Я помогу́ дру́гу', 'Le ayudo al amigo'],
        ['La edad', 'Мне пятна́дцать лет', 'Tengo 15 años'],
        ['скуча́ть по кому́', 'Я скуча́ю по тебе́', 'Te extraño'],
      ],
    },
    { kind: 'points', items: [
      'El dativo responde ¿A QUIÉN? — destinatario: ма́ма → ма́ме, дру́г → дру́гу, жена́ → жене́.',
      'Позвони́ть pide dativo SIEMPRE: позвони́те мне (llámenme) — nunca «звони́ть ма́му».',
      'La edad: la persona en dativo (Мне, ему́, ма́ме) + число + лет: Мне двадца́ть лет.',
      'скуча́ть ПО + dativo: по тебе́, по ма́ме (extrañar a / añorar).',
    ] },
    { kind: 'examples', items: [
      { ru: 'Я звоню маме каждый день', es: 'Le llamo a mamá cada día' },
      { ru: 'Мне двадцать лет', es: 'Tengo veinte años' },
      { ru: 'Я скучаю по тебе', es: 'Te extraño' },
    ] },
  ],
}

// Уроки 92, 105, 106: творительный — стать кем, с кем, гордиться кем
const refTvorKem: RefTopic = {
  id: 'ref-tvor-kem',
  title: 'Instrumental II: стать врачом, с друзьями',
  titleRu: 'Творительный падеж: кем?',
  level: 'b1',
  lesson: 92,
  summary: 'ста́л врачо́м (se hizo médico), с А́ней (con Ana), горжу́сь сы́ном — «кем? / con quién»',
  blocks: [
    {
      kind: 'table',
      head: ['Construcción', 'Ruso', 'Español'],
      rows: [
        ['стать + твор. (profesión)', 'Он ста́л врачо́м', 'Se hizo médico'],
        ['хочу стать + твор.', 'Я хочу стать перево́дчиком', 'Quiero ser traductor'],
        ['с + твор. (compañía)', 'Мы встреча́емся с друзь́ями', 'Nos vemos con amigos'],
        ['горди́ться + твор.', 'Я горжу́сь сы́ном', 'Estoy orgulloso de mi hijo'],
      ],
    },
    { kind: 'points', items: [
      'El instrumental responde ¿CÓMO DE QUÉ? = «кем?»: врачо́м, учи́телем, инжене́ром, программи́стом.',
      'стать + instrumental = «hacerse» — cambio de estado: ста́л врачо́м (antes no era).',
      'Con compañía: С + instrumental — с дру́гом, с А́ней; los verbos de relaciones lo piden (знако́миться с, встреча́ться с, поми́риться с).',
      'Горди́ться + instrumental («кем?»): горжу́сь сы́ном (estoy orgulloso de mi hijo); femenino: учи́тельницей, перево́дчицей.',
    ] },
    { kind: 'examples', items: [
      { ru: 'Он стал врачом', es: 'Se hizo médico' },
      { ru: 'Я хочу стать переводчиком', es: 'Quiero ser traductor' },
      { ru: 'Мы встречаемся с друзьями', es: 'Nos vemos con amigos' },
      { ru: 'Я горжусь сыном', es: 'Estoy orgulloso de mi hijo' },
    ] },
  ],
}

// Урок 117: через + винительный — время и пространство
const refCherez: RefTopic = {
  id: 'ref-cherez',
  title: 'Через + acusativo: dentro de / a través de',
  titleRu: 'Через + винительный',
  level: 'b1',
  lesson: 117,
  summary: 'че́рез час (dentro de una hora), че́рез го́род (a través de); Я успе́ю (llegaré a tiempo)',
  blocks: [
    {
      kind: 'table',
      head: ['Significado', 'Ruso', 'Español'],
      rows: [
        ['tiempo: dentro de', 'че́рез час / неде́лю / ме́сяц', 'Dentro de una hora / semana / mes'],
        ['tiempo + futuro', 'Че́рез час я позвоню́', 'Dentro de una hora llamaré'],
        ['espacio: a través de', 'че́рез го́род / мо́ст', 'A través de la ciudad / el puente'],
        ['успе́ть (a tiempo)', 'Я успе́ю на авто́бус', 'Llegaré a tiempo a la guagua'],
      ],
    },
    { kind: 'points', items: [
      'че́рез + ACUSATIVO para el tiempo «dentro de»: conta hacia adelante desde ahora — че́рез неде́лю (dentro de una semana).',
      'че́рез con tiempo pide FUTURO (o pasado cerrado): че́рез час я позвоню́; el uso con presente habitual es raro.',
      'че́рез espacial = «a través de / por encima de»: че́рез го́род, че́рез у́лицу.',
      'успе́ть = llegar a tiempo (perfectivo): Я успе́ю на по́езд; pasado: Он успе́л (llegó a tiempo).',
    ] },
    { kind: 'examples', items: [
      { ru: 'Через час я позвоню', es: 'Dentro de una hora llamaré' },
      { ru: 'Через неделю я поеду в отпуск', es: 'Dentro de una semana me iré de vacaciones' },
      { ru: 'Я успею на автобус', es: 'Llegaré a tiempo a la guagua' },
    ] },
  ],
}

/** ============================================================
 *  Волна B2 (уроки 121–160): сослагательное, догадка, коннекторы,
 *  глаголы с предлогами, сроки, деепричастие, «ли», пожелания,
 *  идиомы — русская специфика верхнего порога (зеркало структуры
 *  B1-волн справочника; в испанском этих форм нет или они другие)
 *  ============================================================ */

const refEsliBy: RefTopic = {
  id: 'ref-esli-by',
  title: 'Si + pluscuamperfecto ruso: «если бы»',
  titleRu: 'Если бы: сослагательное',
  level: 'b2',
  lesson: 121,
  summary: 'Если бы я знал, я бы позвонил (Si lo hubiera sabido, habría llamado); если бы не дождь',
  blocks: [
    {
      kind: 'table',
      head: ['Construcción', 'Ruso', 'Español'],
      rows: [
        ['если бы + прошедшее', 'Если бы я знал…', 'Si lo hubiera sabido…'],
        ['…бы + прошедшее', '…я бы позвонил', '…habría llamado'],
        ['если бы не + род.', 'Если бы не дождь…', 'Si no fuera por la lluvia…'],
        ['Comparación (real)', 'Если пойдёт дождь… (реально)', 'Si llueve… (конструкция 96)'],
      ],
    },
    { kind: 'points', items: [
      'El «бы» va en AMBAS partes: Если бы знал, я бы позвонил — el «бы» duplica al habría/hubiera español.',
      'El verbo en AMBAS partes va en PASADO: para el ruso es simplemente pasado; para el español, pluscuamperfecto + condicional compuesto.',
      '«Если бы не» + genitivo = quitar la culpa del hombre: Если бы не дождь, я бы поехал (si no fuera por la lluvia…).',
      'No confundir con la condición REAL (lección 96): Если пойдёт дождь (si llueve) — ¡ahí va futuro!',
    ] },
    { kind: 'examples', items: [
      { ru: 'Если бы я знал, я бы позвонил', es: 'Si lo hubiera sabido, habría llamado' },
      { ru: 'Если бы у меня было время, я бы приехал', es: 'Si hubiera tenido tiempo, habría venido' },
      { ru: 'Если бы не ты, я бы всё потерял', es: 'Si no fuera por ti, lo habría perdido todo' },
    ] },
  ],
}

const refNavernoUzhe: RefTopic = {
  id: 'ref-naverno-uzhe',
  title: 'Suposición sobre el pasado: «наверное, уже…»',
  titleRu: 'Догадка о прошлом',
  level: 'b2',
  lesson: 123,
  summary: 'Он, наверное, уже ушёл (Seguramente ya se habrá ido); должно быть; видимо',
  blocks: [
    {
      kind: 'table',
      head: ['Ruso', 'Español', 'Matiz'],
      rows: [
        ['наверное, уже + прошедшее', 'seguramente ya habrá + participio', 'обычная догадка'],
        ['должно быть', 'debe de ser / probablemente', 'логический вывод'],
        ['видимо', 'por lo visto', 'по видимым признакам'],
        ['наверное + будущее', 'probablemente + futuro', 'о будущем (не о прошлом)'],
      ],
    },
    { kind: 'points', items: [
      'Conjetura sobre el PASADO: pasado simple, sin auxiliares — Он, наверное, уже ушёл.',
      'El español usa futuro perfecto (habrá salido); el ruso, el pasado simple: ahí está la trampa.',
      'Las palabras introductoras van entre comas: Он, наверное, уже спит (se duerme, probablemente).',
    ] },
    { kind: 'examples', items: [
      { ru: 'Он, наверное, уже ушёл', es: 'Seguramente ya se habrá ido' },
      { ru: 'Она, должно быть, забыла', es: 'Probablemente haya olvidado' },
      { ru: 'Они, видимо, опоздали', es: 'Por lo visto, llegaron tarde' },
    ] },
  ],
}

const refKonnektory: RefTopic = {
  id: 'ref-konnektory',
  title: 'Conectores de argumentación',
  titleRu: 'Коннекторы аргументации',
  level: 'b2',
  lesson: 125,
  summary: 'во-первых / во-вторых / наконец; не только… но и; несмотря на; тем не менее; в целом',
  blocks: [
    {
      kind: 'table',
      head: ['Función', 'Ruso', 'Español'],
      rows: [
        ['Enumeración', 'во-первых, во-вторых, наконец', 'en primer lugar, en segundo lugar, por último'],
        ['Adición', 'не только… но и; также', 'no solo… sino que también; además'],
        ['Contraste', 'однако, тем не менее', 'sin embargo, no obstante'],
        ['Concesión', 'хотя; несмотря на', 'aunque; a pesar de'],
        ['Conclusión', 'таким образом; в целом', 'de este modo; en general'],
      ],
    },
    { kind: 'points', items: [
      'Los conectores introductorios van entre comas: Однако, было поздно (sin embargo, era tarde).',
      '«Не то́лько… но и» es un par rígido: la segunda parte siempre con «и».',
      '«Несмотря́ на» + acusativo (solo nombres); «хотя» + frase entera con verbo: Несмотря на дождь / Aunque llovía.',
    ] },
    { kind: 'examples', items: [
      { ru: 'Он не только читает, но и пишет', es: 'No solo lee, sino que también escribe' },
      { ru: 'Несмотря на дождь, мы всё-таки вышли', es: 'A pesar de la lluvia, aun así salimos' },
      { ru: 'Во-первых, это дорого; во-вторых, далеко', es: 'En primer lugar, es caro; en segundo lugar, está lejos' },
    ] },
  ],
}

const refVerbPrep: RefTopic = {
  id: 'ref-verb-prep',
  title: 'Verbos con preposición: caso obligatorio',
  titleRu: 'Глаголы с предлогом и падежом',
  level: 'b2',
  lesson: 128,
  summary: 'зависеть от (+ род.), сомневаться в (+ предл.), настаивать на (+ предл.), добиваться (+ род.), привыкнуть к (+ дат.)',
  blocks: [
    {
      kind: 'table',
      head: ['Verbo', 'Caso', 'Ejemplo', 'Español'],
      rows: [
        ['зави́сеть', 'от + род.', 'Это зависит от пого́ды', 'depende del tiempo'],
        ['полага́ться', 'на + вин.', 'На меня́ можно положи́ться', 'puedes contar conmigo'],
        ['сомнева́ться', 'в + предл.', 'Я сомнева́юсь в э́том', 'dudo de esto'],
        ['добива́ться', '+ род.', 'добива́ться успе́ха', 'luchar por el éxito'],
        ['наста́ивать', 'на + предл.', 'наста́ивать на своём', 'insistir en lo suyo'],
        ['отка́зываться', 'от + род.', 'отка́зываться от предложе́ния', 'renunciar a la oferta'],
        ['привыкну́ть', 'к + дат.', 'Я привы́к к хо́лоду', 'me acostumbré al frío'],
        ['обраща́ться', 'с + тв.', 'обраща́ться с клие́нтами', 'tratar a los clientes'],
      ],
    },
    { kind: 'points', items: [
      'La preposición española y la rusa a menudo NO coinciden: depender DE = зави́сеть ОТ; dudar DE = сомнева́ться В.',
      'El caso tras el verbo funciona como la contracción de artículo en español: aprende verbo + preposición JUNTOS.',
      'Добива́ться + genitivo SIN preposición: добива́ться успе́ха (luchar por el éxito).',
    ] },
    { kind: 'examples', items: [
      { ru: 'Это зависит от погоды', es: 'Eso depende del tiempo' },
      { ru: 'Я привык к холоду', es: 'Me acostumbré al frío' },
      { ru: 'Он настаивает на своём', es: 'Insiste en lo suyo' },
    ] },
  ],
}

const refKSrok: RefTopic = {
  id: 'ref-k-srok',
  title: 'Plazos: «к + dativo»',
  titleRu: 'К + дательный: срок',
  level: 'b2',
  lesson: 130,
  summary: 'К пятнице я закончу (Para el viernes terminaré); к концу месяца; к вечеру',
  blocks: [
    {
      kind: 'table',
      head: ['Ruso', 'Español', 'Sentido'],
      rows: [
        ['к пя́тнице', 'para el viernes', 'срок: к этому дню — готово'],
        ['к конце́ ме́сяца', 'para fin de mes', 'срок'],
        ['к ве́черу', 'para la tarde', 'приблизительное время'],
        ['в пя́тницу (предл. 33)', 'el viernes', 'когда именно происходит'],
      ],
    },
    { kind: 'points', items: [
      '«К» + dativo: к пя́тнице, к конце́ — fecha límite, no el momento exacto.',
      'En la frase principal — futuro PERFECTIVO: К пя́тнице я зако́нчу отчёт.',
      'El español «para el viernes» usa la misma palabra para; no confundir con «в пя́тницу» (el viernes, el día del evento).',
    ] },
    { kind: 'examples', items: [
      { ru: 'К пятнице я закончу отчёт', es: 'Para el viernes terminaré el informe' },
      { ru: 'К концу месяца я всё заплачу', es: 'Para fin de mes lo pagaré todo' },
      { ru: 'Он вернётся к вечеру', es: 'Volverá para la tarde' },
    ] },
  ],
}

const refNesmotrya: RefTopic = {
  id: 'ref-nesmotrya',
  title: 'Concesión: «хотя» y «несмотря на»',
  titleRu: 'Уступка: хотя / несмотря на',
  level: 'b2',
  lesson: 126,
  summary: 'Хотя шёл дождь (Aunque llovía); Несмотря на дождь (A pesar de la lluvia); всё-таки',
  blocks: [
    {
      kind: 'table',
      head: ['Construcción', 'Ruso', 'Español'],
      rows: [
        ['хотя + фраза', 'Хотя шёл дождь, мы вышли', 'Aunque llovía, salimos'],
        ['несмотря на + вин.', 'Несмотря на дождь, мы вышли', 'A pesar de la lluvia, salimos'],
        ['всё-таки', 'мы всё-таки вышли', 'salimos aun así'],
        ['вопреки + дат.', 'вопреки прогно́зу', 'contra el pronóstico'],
      ],
    },
    { kind: 'points', items: [
      '«Хотя» une una FRASE completa con verbo; «несмотря́ на» — solo un nombre: ¡«несмотря́ на шёл дождь» es imposible!',
      '«Несмотря́ на» + acusativo: несмотря́ на дождь (como «че́рез дождь»).',
      '«Всё-таки» refuerza la concesión: вопреки всему́ — всё-таки получилось (contra todo — al final se logró).',
    ] },
    { kind: 'examples', items: [
      { ru: 'Несмотря на дождь, мы всё-таки вышли', es: 'A pesar de la lluvia, aun así salimos' },
      { ru: 'Хотя он устал, он помог нам', es: 'Aunque estaba cansado, nos ayudó' },
      { ru: 'Вопреки прогнозу, день был тёплый', es: 'Contra el pronóstico, el día fue cálido' },
    ] },
  ],
}

const refDeepr: RefTopic = {
  id: 'ref-deepr',
  title: 'Gerundio ruso: «говоря, читая»',
  titleRu: 'Деепричастие: одновременное действие',
  level: 'b2',
  lesson: 153,
  summary: 'Он читал, слушая музыку (Leía escuchando música); говоря по-русски',
  blocks: [
    {
      kind: 'table',
      head: ['Verbo', 'Gerundio', 'Español'],
      rows: [
        ['говори́ть', 'говоря́', 'hablando'],
        ['чита́ть', 'чита́я', 'leyendo'],
        ['слушать', 'слу́шая', 'escuchando'],
        ['рабо́тать', 'рабо́тая', 'trabajando'],
      ],
    },
    { kind: 'points', items: [
      'Del verbo IMPERFECTIVO: base del presente + -я: говоря́, чита́я (hablando, leyendo).',
      'El gerundio = acción SIMULTÁNEA al verbo principal: Он чита́л, слу́шая му́зыку (leía escuchando música).',
      'En español es el gerundio (-ando/-endo) — el sentido coincide, pero el ruso forma su otra palabra distinto.',
      'El PERFECTIVO lo forma con -в: прочитав (después de leer) — ¡NO hay simultaneidad!',
    ] },
    { kind: 'examples', items: [
      { ru: 'Он читал, слушая музыку', es: 'Leía escuchando música' },
      { ru: 'Говоря по-русски, я не думаю о грамматике', es: 'Hablando en ruso, no pienso en la gramática' },
    ] },
  ],
}

const refKosvLi: RefTopic = {
  id: 'ref-kosv-li',
  title: 'Pregunta indirecta: «ли»',
  titleRu: '«Ли» и время в косвенной речи',
  level: 'b2',
  lesson: 154,
  summary: 'Он спросил, приеду ли я (Preguntó si vendría); обещал, что приедет (prometió que vendría)',
  blocks: [
    {
      kind: 'table',
      head: ['Pregunta directa', 'Indirecta', 'Español'],
      rows: [
        ['Ты приедешь?', 'Он спросил, приеду ли я', 'Preguntó si vendría'],
        ['Будет ли дождь?', 'Я не знаю, будет ли дождь', 'No sé si lloverá'],
        ['«приеду ли» — el orden de «ли»', 'вопрос-слово + ЛИ', '—'],
      ],
    },
    { kind: 'points', items: [
      '«Ли» va JUSTO DESPUÉS de la palabra preguntada: прие́ду ЛИ я; дождь ЛИ бу́дет.',
      'El tiempo ruso en el estilo indirecto NO se corre: прие́ду → сказа́л, что прие́дет.',
      'El español sí lo corre: vendré → dijo que vendría (condicional) — ventaja: menos reglas que memorizar en ruso.',
      '«Обеща́ть, что + futuro»: Он обе́щал, что прие́дет (prometió que vendría).',
    ] },
    { kind: 'examples', items: [
      { ru: 'Он спросил, приеду ли я завтра', es: 'Preguntó si vendría mañana' },
      { ru: 'Он обещал, что приедет', es: 'Prometió que vendría' },
    ] },
  ],
}

const refHotBy: RefTopic = {
  id: 'ref-hot-by',
  title: 'Deseos: «хоть бы» y «пусть»',
  titleRu: 'Пожелания: хоть бы / пусть',
  level: 'b2',
  lesson: 156,
  summary: 'Хоть бы дождь кончился! (¡Ojalá pare la lluvia!); Пусть будет так! (¡Que sea así!)',
  blocks: [
    {
      kind: 'table',
      head: ['Construcción', 'Ruso', 'Español'],
      rows: [
        ['хоть бы + прошедшее', 'Хоть бы дождь кончился!', '¡Ojalá pare la lluvia!'],
        ['хоть бы + будущее', 'Хоть бы приехали!', '¡Ojalá vengan!'],
        ['пусть + будущее', 'Пусть будет так!', '¡Que sea así!'],
        ['пускай (то же)', 'Пускай они придут', 'Que vengan'],
      ],
    },
    { kind: 'points', items: [
      '«Хоть бы» = deseo FUERTE (a menudo impaciente): como el Ojalá + subjuntivo español.',
      'El verbo va en PASADO: Хоть бы дождь ко́нчился (el hecho TODAVÍA no ocurrió).',
      '«Пусть» = permiso o encargo: Пусть они приду́т (Que vengan).',
    ] },
    { kind: 'examples', items: [
      { ru: 'Хоть бы дождь кончился!', es: '¡Ojalá pare la lluvia!' },
      { ru: 'Пусть будет так!', es: '¡Que sea así!' },
    ] },
  ],
}

const refIdiomy: RefTopic = {
  id: 'ref-idiomy',
  title: 'Modismos B2',
  titleRu: 'Идиомы верхнего порога',
  level: 'b2',
  lesson: 151,
  summary: 'попасть впросак (meter la pata); водить за нос (tomar el pelo); иметь в виду (referirse a)',
  blocks: [
    {
      kind: 'table',
      head: ['Modismo', 'Literalmente', 'Español'],
      rows: [
        ['попасть впросак', 'попасть в неудобное положение', 'meter la pata / quedar mal'],
        ['водить за нос', 'обманывать (показывая нос)', 'tomar el pelo / engañar'],
        ['брать себя в руки', 'контролировать себя', 'controlarse'],
        ['иметь в виду', 'подразумевать', 'querer decir / referirse a'],
        ['дать слово', 'пообещать', 'prometer'],
        ['как рыба в воде', 'свободно', 'como pez en el agua'],
      ],
    },
    { kind: 'points', items: [
      'Los modismos NO se traducen literalmente: apréndelos de par en par.',
      'Попа́сть впроса́к — pasado de «попа́сть»: Он попа́л впроса́к (metió la pata).',
      'Дать сло́во = prometer (no «dar la palabra» en el sentido de ceder el uso de la palabra).',
    ] },
    { kind: 'examples', items: [
      { ru: 'Он попал впросак', es: 'Metió la pata' },
      { ru: 'Я не это имел в виду', es: 'No me refería a eso' },
    ] },
  ],
}

/** Todos los temas (orden = niveles y lecciones) */
export const REFERENCE_TOPICS: RefTopic[] = [
  // Alfabeto y lectura — la base, al principio de la lista
  refAlphabet,
  refLetras,
  refAcentos,
  refSuaves,
  refYry,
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
  refSignos,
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
  refCortesia,
  refDosPasados,
  // Волна 9 (уроки 80–84): чередования, условное «бы», маркеры трёх прошедших
  refAlternancias,
  refCondicional,
  refTresPasados,
  // Волна B1 (уроки 85–120): движение, виды, падежи
  refMovIdti,
  refMovEhat,
  refMovU,
  refMovZa,
  refMovKuda,
  refVidPary,
  refVidEs,
  refVidFuturo,
  refVidPlan,
  refRodMnogo,
  refDatKomu,
  refTvorKem,
  refCherez,
  // Волна B2 (уроки 121–160): сослагательное, коннекторы, предлоги,
  // сроки, деепричастие, «ли», пожелания, идиомы
  refEsliBy,
  refNavernoUzhe,
  refKonnektory,
  refVerbPrep,
  refNesmotrya,
  refKSrok,
  refDeepr,
  refKosvLi,
  refHotBy,
  refIdiomy,
]

/** Tema por identificador */
export function getRefTopic(id: string): RefTopic | undefined {
  return REFERENCE_TOPICS.find((t) => t.id === id)
}
