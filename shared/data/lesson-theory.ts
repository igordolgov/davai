// ============================================================
// shared/data/lesson-theory.ts — chuleta antes de la lección.
//
// Teoría corta (2–5 puntos) de cada lección: se muestra en la
// página de la lección encima de las palabras — como el Guidebook
// de Duolingo, pero más compacta. Los puntos son reglas prácticas
// que influyen directamente en la construcción de frases.
// ============================================================

/** Teoría de una lección */
export interface LessonTheory {
  /** Puntos-regla cortos */
  points: string[]
}

/** Teoría por número de lección */
export const LESSON_THEORY: Record<number, LessonTheory> = {
  1: { points: [
    'Приве́т / Спаси́бо / Да / Нет — las cuatro primeras palabras: saludo, gracias, sí, no.',
    '«Пожа́луйста» sirve para «por favor» y también como respuesta a «спасибо».',
    'El ruso no usa artículos: во́да es «agua» y «el agua» a la vez.',
  ] },
  2: { points: [
    'я, ты, он, она́, мы, вы, они́ — el sujeto casi siempre se dice: el ruso NO suelta el pronombre tan a menudo como el español.',
    '«вы» sirve para «usted» y «ustedes»: un solo verbo, Вы хоти́те?',
    'Preguntas sin invertir: Кто э́то? — igual que la afirmación, con la palabra pregunta delante.',
  ] },
  3: { points: [
    '«У меня́ есть» = «tengo»: la posesión se dice con «en mí hay».',
    'Después de «есть» el objeto va en nominativo: У меня́ есть брат. Después de «нет» — en genitivo: У меня́ нет бра́та.',
    'El posesivo concuerda con lo poseído: мой бра́т, моя́ сестра́, моё окно́.',
  ] },
  4: { points: [
    'Sin verbo «ser» en presente: Я студе́нт — «Yo estudiante».',
    'La negación: Это не пробле́ма — «не» delante de lo negado.',
    'Las profesiones van sin artículo y sin verbo: Он врач — «Él médico».',
  ] },
  5: { points: [
    'Я хочу́ ко́фе — el infinitivo de «querer» + objeto directo sin preposición.',
    'Los objetos de comida van en acusativo: Я ем хле́б.',
    '«пить» para bebidas, «есть» para comida: пить во́ду, есть суп.',
  ] },
  6: { points: [
    'La edad va en dativo: Мне пять лет — «a mí 5 años».',
    'После ско́лько y «много» — genitivo: ско́лько лет? много во́ды.',
    '1 год, 2–4 го́да, 5+ лет — tres formas de «año» según el número.',
  ] },
  7: { points: [
    'Dirección = в/на + acusativo: Я иду́ в магази́н.',
    'Lugar = в/на + preposicional: Я в магази́не. La vocal final cambia el destino al lugar.',
    '«из» = desde: Я иду́ из шко́лы — «salgo de la escuela».',
  ] },
  8: { points: [
    'Dos conjugaciones: -ать → рабо́таю, -ить → говорю́.',
    'Seis formas personales: ю/ешь/ет/ем/ете/ут (o ю/ишь/ит/им/ите/ят).',
    'El presente ruso sirve para «trabajo» y «estoy trabajando» a la vez.',
  ] },
  9: { points: [
    'El adjetivo va ANTES del sustantivo y concuerda en género: большо́й дом, больша́я ко́мната.',
    'Plural del adjetivo: больши́е дома́.',
    'Preguntas «cómo es» → Како́й э́то дом? — «¿qué casa es?»',
  ] },
  10: { points: [
    'сего́дня (hoy), за́втра (mañana), вчера́ (ayer) — la base temporal de cada conversación.',
    '«час» (hora), «день» (día), «у́тро» (mañana-amanecer), «ве́чер» (tarde-noche).',
    'У́тром / ве́чером = «por la mañana / por la tarde» — el instrumental convierte la hora en adverbio.',
  ] },
  11: { points: [
    'Мне ну́жно + infinitivo = «necesito»: la persona en dativo, el verbo sin conjugar.',
    'Мо́жно? = «¿se puede?»; нельзя́ = «prohibido».',
    'Я хочу́ чита́ть — querer y poder van con infinitivo igual que en español.',
  ] },
  12: { points: [
    'El clima sin sujeto: Сего́дня хо́лодно — «hoy (está) frío».',
    'Идёт дождь — la lluvia «camina»: идёт = va.',
    'Хо́лодно / жа́рко / тепло́ — adverbios, no adjetivos.',
  ] },
  13: { points: [
    'Мне нра́вится + nominativo: «a mí agrada la música».',
    'нра́вится (singular) / нра́вятся (plural): el verbo concuerda con la COSA.',
    'мно́го + genitivo: мно́го книг — «muchos libros».',
  ] },
  14: { points: [
    'Дайте, пожа́луйста, ко́фе — la fórmula universal del pedido (forma «вы»).',
    'Ме́ню / счёт: э́то счёт, пожа́луйста = «la cuenta, por favor».',
    'Ско́лько сто́ит? — ¿cuánto cuesta? «стоить» es el verbo de los precios.',
  ] },

  // ===== A2 =====
  15: { points: [
    'El pasado es UNA terminación: -л (él), -ла (ella), -ло (neutro), -ли (plural): рабо́тал, рабо́тала.',
    'No cambia por persona: «yo» y «él» mismos — Я рабо́тал / Он рабо́тал.',
    'Negación: Я не рабо́тал — el verbo queda en pasado igual.',
  ] },
  16: { points: [
    'Los verbos regulares forman el pasado fácilmente: купи́л (compré), чита́л (leía).',
    'El ASPECTO importa: чита́л (proceso) vs прочита́л (terminado).',
    'Я купи́л хле́б — con objeto directo en acusativo, igual que en presente.',
  ] },
  17: { points: [
    'Irregulares del pasado: идти́ → шёл/шла́, есть → ел, мочь → смог.',
    'быть → был/была́/было/были — «haber estado».',
    'У меня́ была́ игрá — «tener» en pasado concuerda con la COSA: был/была́/было.',
  ] },
  18: { points: [
    'Comparación con родительный: ко́фе доро́же воды́ — «el café es más caro QUE el agua» (lo comparado va en genitivo).',
    'бо́льше / ме́ньше / лу́чше / ху́же — más/menos/mejor/peor.',
    'как = «como»: Кру́пный как слон — «grande como un elefante».',
  ] },
  19: { points: [
    'У меня́ боли́т голова́ — «me duele la cabeza»: la parte doliente en nominativo, y «боли́т» (singular) o «боля́т» (plural).',
    'Мне пло́хо / Мне хорошо́ — «estoy mal / bien».',
    'вра́ч / аптека — médico y farmacia: Я иду́ к врачу́ (dativo de dirección).',
  ] },
  20: { points: [
    'Два verbos «ir»: идти́ (a pie) y е́хать (en vehículo).',
    'Medio de transporte: на + preposicional: на авто́бусе, на маши́не.',
    'Е́ду в Ме́ксику — dirección con acusativo: е́ду, иду́ + в/на + acusativo.',
  ] },
  21: { points: [
    'Я покупа́ю шта́ны — la ropa va en acusativo.',
    'Ме́рить / пробова́ть — probarse: Я пробу́ю футбо́лку.',
    'Иметь puesta: Я ношу́ очки́ — «llevo gafas».',
  ] },
  22: { points: [
    'Números grandes: две́сти (200), ты́сяча (1000).',
    'Ско́лько сто́ил биле́т? — pasado de «стоить»: сто́ил/сто́ила.',
    'Después de «сколько» — genitivo: ско́лько ве́щей?',
  ] },
  23: { points: [
    'Los reflexivos terminan en -ся: встава́ть → Я встаю́, он встаёт.',
    'La rutina: просыпа́ться (despertarse), мы́ться (ducharse), ложи́ться (acostarse).',
    '¿Во сколько ты встаёшь? — Во ско́лько ты встаёшь? (preposicional de hora).',
  ] },
  24: { points: [
    'El imperfecto (hábito): Ра́ньше я рабо́тал — «Antes trabajaba».',
    '«вчера» pide perfectivo: купи́л; «ра́ньше» pide imperfectivo: покупа́л.',
    'Обы́чно = normalmente — el marcador del hábito.',
  ] },
  25: { points: [
    'Futuro imperfectivo: бу́ду + infinitivo: Я бу́ду рабо́тать.',
    'Futuro perfectivo: una palabra: Я прочита́ю, Я сде́лаю.',
    'Ма́ñana я бу́ду чита́ть / прочита́ю — proceso vs resultado.',
  ] },
}

/** Teoría de una lección por número */
export function theoryOf(lesson: number): LessonTheory | undefined {
  return LESSON_THEORY[lesson]
}
