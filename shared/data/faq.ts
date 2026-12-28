// ============================================================
// shared/data/faq.ts — «Preguntas frecuentes» (ЧаВо).
//
// Пункт запроса пользователя: «добавим... новые фичи из vamos в davai
// (чаво, педагогические приёмы...) — то, что максимально облегчит
// изучение испаноговорящим». Страница /faq собирает ответы на частые
// вопросы о механике приложения: как начать, что значат Repaso/SRS/
// Examen/Conjugaciones, как включить A2, куда делись данные.
//
// Контент — испанский (интерфейс ветки только es-419), данные чистые
// (без импортов) — их читают страница и тесты. «to» — внутренний
// маршрут-подсказка «попробовать прямо сейчас».
// ============================================================

/** Вопрос-ответ справки */
export interface FaqItem {
  /** Стабильный id (якорь, ключ теста) */
  id: string
  /** Вопрос (испанский) */
  q: string
  /** Ответ: 1–3 предложения без жаргона */
  a: string
  /** Куда пойти после ответа (внутренний маршрут) — опционально */
  to?: string
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-start',
    q: '¿Cómo empiezo?',
    a: 'Abre «Lecciones» y sigue las tarjetas: palabra → transcripción → audio. Después practica en «Práctica» — la app te propondrá repetir cada palabra justo antes de olvidarla.',
    to: '/lessons',
  },
  {
    id: 'faq-map',
    q: '¿Qué hay en cada pantalla?',
    a: 'Inicio — el siguiente paso. Lecciones — palabras y teoría. Palabras — el diccionario completo. Práctica — ejercicios de todo tipo. Repaso — tarjetas SRS, palabras débiles y errores de conjugación. Examen — comprobación del nivel. Progreso — estadísticas.',
    to: '/progress',
  },
  {
    id: 'faq-transcription',
    q: '¿Por qué la transcripción «sh\'iká» y las marcas de acento?',
    a: 'La transcripción latina muestra cómo se LEE (la ortografía rusa no lo dice), y el acento agudo marca la sílaba tónica: «щека» → sh\'iká. En Ajustes puedes cambiar a transcripción en cirílico didáctico. Cada palabra y cada frase tienen audio.',
    to: '/settings',
  },
  {
    id: 'faq-practice-kinds',
    q: '¿Qué tipos de ejercicio hay?',
    a: 'Elegir, Construir (fichas), Audio, Traducción activa (tecleado) y «Di la frase» (micrófono). Las pistas se retiran poco a poco (escalera de apoyos): cuanto menos ayuda — más fuerte queda la memoria.',
    to: '/practice',
  },
  {
    id: 'faq-errors',
    q: '¿Qué pasa si me equivoco?',
    a: 'El ejercicio vuelve a la cola de repaso de la sesión y al final la repetimos hasta responder bien. Los errores de conjugación se acumulan en la sección «Errores de conjugación» del Repaso.',
    to: '/review',
  },
  {
    id: 'faq-srs',
    q: '¿Qué son las «Tarjetas SRS»?',
    a: 'Repaso espaciado (sistema de cajas de Leithner): la app programa cuándo repasar cada palabra — hoy, en 3 días, en una semana. La previsión de la semana está en Inicio y Progreso.',
    to: '/review',
  },
  {
    id: 'faq-conj',
    q: '¿Qué es «Conjugaciones»?',
    a: 'Entrenador de formas rusas con 4 ejes: presente, pasado, imperativo «tú» e imperativo «ustedes». Respondes tecleando, hablando o eligiendo; debajo siempre hay el gloss en español y la explicación de la forma.',
    to: '/practice',
  },
  {
    id: 'faq-exam',
    q: '¿Cómo funciona el «Examen»?',
    a: '20 preguntas sin pistas, cada una con su tiempo; el umbral del 80% confirma el nivel y da un bonus de XP (una sola vez por examen). Puedes repetirlo cuantas veces quieras — se guarda el mejor resultado.',
    to: '/exam',
  },
  {
    id: 'faq-levels',
    q: '¿Cómo activo el nivel A2?',
    a: 'En «Lecciones» cambia A1 → A2: A1 son las lecciones 1–14, A2 va de la 15 a la 84. Los niveles B1/B2 aparecerán con nuevas oleadas del curso. El examen A2 confirma el nivel y abre la insignia.',
    to: '/lessons',
  },
  {
    id: 'faq-frases',
    q: '¿Qué significa «ya puedes decir N frases»?',
    a: 'La app cuenta cuántas frases reales se pueden construir con las palabras que ya sabes. En «Oportunidades» verás qué palabra abrirá más frases nuevas — útil para elegir qué aprender hoy.',
    to: '/opportunities',
  },
  {
    id: 'faq-guia',
    q: '¿Qué es la «Guía»?',
    a: 'Chuletas del ruso por nivel: alfabeto, género, casos, pasado, verbos de movimiento, alternancias… Cada tema enlaza la lección donde se practica.',
    to: '/reference',
  },
  {
    id: 'faq-speech',
    q: '¿Qué son los Diálogos y el Traductor de pensamientos?',
    a: 'Diálogos: conversaciones de la vida diaria con audio y traducción. Traductor: escribes lo que piensas en español y la app muestra cómo decirlo con las frases del curso.',
    to: '/dialogues',
  },
  {
    id: 'faq-goal',
    q: '¿La meta del día?',
    a: 'Por defecto son 20 respuestas al día; se cambia en Ajustes. El anillo de la meta se puede ocultar — la serie de días y la meta siguen contando aunque el anillo no se muestre.',
    to: '/settings',
  },
  {
    id: 'faq-appearance',
    q: '¿Puedo cambiar el tema y el tamaño de letra?',
    a: 'Sí: tema claro/oscuro, tamaño de texto, color de fichas, sonido, transcripción lat/cir — todo en Ajustes.',
    to: '/settings',
  },
  {
    id: 'faq-data',
    q: '¿Dónde se guardan mis datos?',
    a: 'En tu dispositivo y, si entras con código de progreso, también en tu cuenta. En Ajustes puedes exportar/importar el progreso en JSON o borrarlo todo.',
    to: '/settings',
  },
  {
    id: 'faq-two-translations',
    q: '¿Por qué a veces hay dos traducciones?',
    a: 'El ruso tiene variantes naturales por género, registro o contexto («праздновать» / «отпраздновать»). En los ejercicios de tecleado se aceptan todas las variantes correctas.',
  },
]
