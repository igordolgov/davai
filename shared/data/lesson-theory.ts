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
    'Я покупа́ю штаны́ — la ropa va en acusativo.',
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
    'За́втра я бу́ду чита́ть / прочита́ю — proceso vs resultado.',
  ] },
  // ============================================================
  // A2, волна 3 (26–41): расширение словаря (зеркало vamos).
  // Грамматика изучена — пункты про употребление новых слов.
  // ============================================================
  26: { points: [
    'Семья II: ба́бушка и де́душка — los abuelos; дя́дя и тётя — el tío y la tía.',
    'племя́нник/племя́нница — el sobrino/la sobrina; внук и вну́чка — los nietos.',
    '«У меня́ есть ба́бушка» — U «у меня есть» работает со всей семьёй.',
  ] },
  27: { points: [
    'Животные: собака (perro), ко́шка (gato), медве́дь (oso), лев (león).',
    '«У меня́ есть собака» — Tengo un perro;animate существительные — как люди.',
    'Только м.р. и ж.р.: медве́дь, лев — м.р.; собака, мышь — ж.р.',
  ] },
  28: { points: [
    'Природа: мо́ре (mar), гора́ (montaña), лес (bosque), река́ (río).',
    '«Я е́ду к мо́рю» — Voy al mar; «гуля́ть в лесу́» — caminar por el bosque.',
    'Средний род: мо́ре, о́зеро, не́бо — ср.р. как «вре́мя».',
  ] },
  29: { points: [
    'Фрукты и овощи: апельси́н (naranja), лимо́н (limón), карто́шка (papa), лук (cebolla).',
    'Приёмы пищи: за́втрак (desayuno), о́бед (almuerzo), у́жин (cena).',
    '«Мне нра́вится моро́женое» — Me gusta el helado.',
  ] },
  30: { points: [
    'Посуда: таре́лка (plato), ви́лка (tenedor), ло́жка (cuchara), но́ж (cuchillo).',
    'Техника: холоди́льник (nevera). «Ку́хня чи́стая» — la cocina está limpia.',
    'Средний род: полотенце, мы́ло, зерка́ло.',
  ] },
  31: { points: [
    'Направления: напра́во (a la derecha), нале́во (a la izquierda), пря́мо (todo recto).',
    '«Иди́те пря́мо» — Siga todo recto; «поверни́те напра́во» — gire a la derecha.',
    'Учреждения: музе́й, це́рковь, библиоте́ка, теа́тр, пло́щадь.',
  ] },
  32: { points: [
    'Профессии II: по́вар (cocinero), официа́нт (camarero), инжене́р (ingeniero).',
    '«Она́ — медсестра́» — Ella es enfermera; «нача́льник» — для м. и ж. рода.',
    'медсестра́ — ж.р., как «студе́нтка»: «Она́ — продаве́ц» — vendedora (ж.р. в исп.).',
  ] },
  33: { points: [
    'Тело II: рот (boca), нос (nariz), лицо́ (cara), се́рдце (corazón).',
    '«У меня́ бо́лит нос» — me duele la nariz (исп. с артиклем, рус. без).',
    'во́лосы — только мн.ч. (los pelos → el pelo в исп. ед.ч.).',
  ] },
  34: { points: [
    'такси и метро́ — несклоняемые: «Я е́ду на такси́» — Voy en taxi.',
    'В поездке: чемода́н (maleta), ка́рта (mapa), па́спорт (pasaporte).',
    '«Где мой чемода́н?» — ¿Dónde está mi maleta?',
  ] },
  35: { points: [
    'Одежда II: ю́бка (falda), сви́тер (suéter), реме́нь (cinturón), ша́рф (bufanda).',
    'носки́, сапоги́, очки́ — только мн.ч., как по-русски: «Я покупа́ю очки́».',
    '«Но́ски но́вые» — los calcetines son nuevos.',
  ] },
  36: { points: [
    'Отдых: конце́рт (concierto), вечери́нка (fiesta), прогу́лка (paseo).',
    '«Мне нра́вится футбо́л» — Me gusta el fútbol (футбол — урок 13).',
    'кани́кулы — только мн.ч.: «Я е́ду в кани́кулы» — Voy de vacaciones.',
  ] },
  37: { points: [
    'Характер: Он зо́л — está enojado; Он seríозный — es serio.',
    'у́мный и глу́пый — про человека; ску́чный — и про человека, и про книгу.',
    'по́лный и пусто́й, откры́тый и закры́тый — про предметы: «Бу́тылка пуста́».',
  ] },
  38: { points: [
    'Глаголы II: спра́шивать (preguntar), отвеча́ть (responder), учи́ть (enseñar).',
    '«Я рису́ю соба́ку» — Dibujo un perro; «Я мо́ю таре́лку» — Lavo el plato.',
    'смея́ться и пла́кать — без дополнения: «Она́ смеётся» — Ella se ríe.',
  ] },
  39: { points: [
    'Школа: тетра́дь (cuaderno), рюкза́к (mochila), экза́мен (examen).',
    'Работа: зарпла́та (sueldo), фи́рма (empresa), колле́га (colega).',
    '«Я пишу́ сообще́ние» — Escribo un mensaje; интерне́т — м.р.',
  ] },
  40: { points: [
    'Порядковые: пе́рвый (primero), второ́й (segundo), тре́тий (tercero), после́дний (último).',
    'Согласуются как прилагательные: пе́рвая страни́ца, пе́рвое лицо́.',
    '«пе́рвый день» — el primer día (в исп.primer, без -o перед сущ.).',
  ] },
  41: { points: [
    'Страны: Росси́я (Rusia), Москва́ (Moscú), Испа́ния (España), Мексика.',
    '«Я из Росси́и» — Soy de Rusia; «Отку́да ты?» — ¿De dónde eres?',
    'россия́нин, испа́нец — национальность: «Она́ — россия́нка» (ж.р.).',
  ] },

  // ============================================================
  // A2, волна 4 (42–51): добивание A1–A2 до полного покрытия.
  // ============================================================
  42: { points: [
    'Цвета II: се́рый (gris), кори́чневый (marrón), ро́зовый (rosa), ора́нжевый (naranja), фиоле́товый (morado).',
    '«Её сума́ се́рая» — Su bolsa es gris; прилагательные согласуются в роде.',
    'Цвета — про предметы и места: «бе́лый дом» — casa blanca.',
  ] },
  43: { points: [
    'Болезни: просту́да (resfriado), грипп (gripe), ка́шель (tos).',
    '«У меня́ ка́шель» — Tengo tos (без «есть»); табле́тки и реце́пт — la pastilla, la receta.',
    'ко́жа и губа́ — la piel, el labio: части тела (урок 19).',
  ] },
  44: { points: [
    'Дом II: по́л (suelo), плита́ (estufa), дива́н (sofá), ковёр (alfombra), ле́стница (escalera).',
    'Посуда II уже есть: стака́н и ча́шка — урок 22; здесь — мебель и помещение.',
    'Свойства: дива́н удо́бный — cómodo; полотенце мо́крое — mojado; чемода́н лёгкий — ligero.',
  ] },
  45: { points: [
    'Город III: заво́д (fábrica), по́чта (correo), мост (puente), запра́вка (gasolinera).',
    'Работа и деньги: совеща́ние (reunión), моне́та (moneda), ка́рточка (tarjeta).',
    '«За́втра совеща́ние» — Mañana hay reunión (hay — «есть» для событий).',
  ] },
  46: { points: [
    'Еда III: сала́т (ensalada), пе́рец (pimiento), пече́нье (galleta), кукуру́за (maíz), фасо́ль (frijol).',
    '«Я ем фасо́ль» — Como frijoles (кубинское plural: los frijoles).',
    '«Мне нра́вится сала́т» — Me gusta la ensalada.',
  ] },
  47: { points: [
    'Животные II: овца́ (oveja), черепа́ха (tortuga), обезья́на (mono), кро́лик (conejo), волк (lobo).',
    '«У меня́ есть кро́лик» — Tengo un conejo (питомцы).',
    'Природа II: расте́ние (planta), о́стров (isla). «Я е́ду на о́стров» — Voy a la isla.',
  ] },
  48: { points: [
    'Глаголы III: води́ть (manejar), ненави́деть (odiar), улыбаться (sonreír).',
    '«Я вожу́ маши́ну» — Manejo un carro; чередование: вожу́, но во́дишь.',
    'обнима́ть и целова́ть — с одушевлённым: «Она обнима́ет сы́на» — Abraza a su hijo.',
    'арендова́ть (alquilar), возвращаться (regresar), приглаша́ть (invitar), предла́гать (ofrecer).',
  ] },
  49: { points: [
    'Транспорт III: маши́на (carro) — «Я е́ду на маши́не» — Voy en carro.',
    'рейс (vuelo): «Мой ре́йс опозда́л» — Mi vuelo se retrasó.',
    'Связь и техника: ра́дио, ви́део, пиани́но — несклоняемые (ср.р.).',
  ] },
  50: { points: [
    'Место: наверху́ (arriba), внизу́ (abajo), впереди́ (delante), позади́ (detrás).',
    '«Ко́шка наверху́» — El gato está arriba; «ря́дом магази́н» — cerca hay un mercado.',
    '«напро́тив» и «наве́рное» — разные слова: enfrente (место) ≠ quizás (допущение).',
  ] },
  51: { points: [
    'Люди: юри́ст (abogado), сотру́дник (empleado), парикма́хер (peluquero), де́вушка (chica).',
    'Состояния: же́натый/холосто́й — casado/soltero; удивлённый и влюблённый — sorprendido/enamorado.',
    'Сапоги́, перча́тки — одежда II; «пе́рвый миллио́н» — el primer millón.',
  ] },
  52: { points: [
    'Понятия: вопро́с (pregunta), отве́т (respuesta), сло́во (palabra), и́мя (nombre).',
    '«Я зна́ю отве́т» — Sé la respuesta; «У меня́ есть вопро́с» — Tengo una pregunta.',
    'и́мя — нерегулярное: и́мени, и́менем; имена́, имён.',
    'пра́вда (verdad), иде́я (idea), исто́рия (historia) — ж.р.: «Она́ пра́вая» — ella tiene razón.',
  ] },
  53: { points: [
    'Мебель: стол (mesa), стул (silla), крова́ть (cama) — стул: сту́лья, сту́льев (нерегулярное мн.ч.).',
    'Дом: ко́мната (habitación), ку́хня (cocina), ва́нная (baño), дверь (puerta), окно́ (ventana).',
    '«Дверь откры́та» — la puerta está abierta; «о́кна больши́е» — las ventanas son grandes.',
  ] },
  54: { points: [
    'Вещи: ключ (llave), руба́шка (camisa), боти́нок (zapato), пода́рок (regalo).',
    'часы́ — только мн.ч. (los relojes); оде́жда — la ropa (неисчисляемое).',
    'Письмо́ (carta), бумага́ (papel), каранда́ш (lápiz), ру́чка (pluma), фи́льм (película), фо́то (foto).',
  ] },
  55: { points: [
    'Насекомые — одушевлённые: Я вижу комара, муху (вин. = род.).',
    'На Кубе против комаров — repelente: ¡Los mosquitos son terribles!',
    'Мн.ч. после 2–4: два комара, две мухи; после 5+: пять комаров.',
  ] },
  56: { points: [
    'Манго и авокадо не склоняются: Я ем манго, нет манго — во всех падежах манго.',
    'Виноград — масса: Я купил виноград, нет винограда.',
    'Фрукты Кубы: манго, папайя (lechosa), мамей — ¡Está dulce!',
  ] },
  57: { points: [
    'Лангуст — главное блюдо кубинских ресторанов: Хочу лангуста.',
    'Морепродукты — только мн.ч.: Я ем морепродукты, нет морепродуктов.',
    'Тунец и сардина — консервы бодеги: У вас есть тунец?',
  ] },
  58: { points: [
    'Юка, маланга, батат — «viandas» — корневые гарниры Кубы.',
    'Чеснок + лук — база софрито: без них на Кубе не готовят.',
    'Масса без числа: Я купил чеснок, нет чеснока (не «один чеснок»).',
  ] },
  59: { points: [
    'Посуда: кастрюля, сковорода, дуршлаг; тарелка/вилка/ложка/нож — урок 30.',
    'la olla a presión — скороварка: сердце кубинской кухни; ступка — pilón для чеснока.',
    'Дай, пожалуйста, кастрюлю — вин.п. после «дай».',
  ] },
  60: { points: [
    'Куда ходят за едой: бодега (лавка по карточке la libreta), агрорынок (рынок), пекарня.',
    'Я иду В бодегу (вин.п. для направления), Я В бодеге (предл.п. для места).',
    'Меры рынка: полфунта мяса, дюжина яиц — на Кубе взвешивают в libras.',
  ] },
  // ==== Волна 5 (уроки 61–75, P4) ====
  61: { points: [
    'Частотность перед глаголом: Я часто читаю, Я иногда гуляю, Я редко смотрю телевизор.',
    '«Никогда» = само отрицание: Я никогда не курю (не «никогда я не» — «не» после «никогда»).',
    '«Уже» — результат готов: Я уже купил хлеб (прошедшее совершённое).',
  ] },
  62: { points: [
    'Времена года: лето, зима, весна, осень. Наречием — летом, зимой, весной, осенью.',
    'Летом жарко. Зимой холодно. — сезон + предикатив (урок 12), без глагола.',
    'Тёплый/прохладный согласуются: тёплая вода, прохладный вечер.',
  ] },
  63: { points: [
    'Уметь + инфинитив: Я умею готовить, Ты умеешь плавать (умение = sabes).',
    'Помогать кому? — дательный: Я помогаю маме. Звонить кому? — Я звоню другу.',
    'Бояться кого/чего? — родительный: Я боюсь собак; Я боюсь темноты.',
  ] },
  64: { points: [
    'Чистый ↔ грязный: Моя комната чистая, Кухня грязная (краткая форма — чиста, грязна).',
    'Свободный/занятый — про людей и места: Стол свободный, Он занят.',
    'Здоровый/больной — про людей: Он здоров, Она больна; важный: Это важно!',
  ] },
  65: { points: [
    'Каждый + ед.ч.: каждый день, каждую неделю (род и число согласуются).',
    'Другой/другая/другое: Мне нужен другой адрес, Другая машина лучше.',
    'Где здесь + место?: Где здесь банк? Где здесь банкомат?',
  ] },
  66: { points: [
    'Поздравления — формулы: С Новым годом! С днём рождения! С праздником!',
    'Желать кому + чего (род.п.): Я желаю тебе счастья и здоровья.',
    'День рождения — el cumpleaños: «Мне 30 лет» — буквально «мне есть 30 лет».',
  ] },
  67: { points: [
    'Русская еда: борщ, блины, пельмени, каша — слова-карточки, попробуйте на вкус!',
    'Мне нравится борщ (ед.ч.) / Мне нравятся блины (мн.ч.) — gustar работает и здесь.',
    'С чего? — род.п.: блин с икрой, чай с сахаром.',
  ] },
  68: { points: [
    'Дом II: занавеска, подушка, одеяло, шкаф — «У меня есть» работает и с ними.',
    'Замок на двери, лампа на потолке — место через «на + предл.п.».',
    'Потолок = techo (верх), пол = suelo (низ): не путать с «потолок floors».',
  ] },
  69: { points: [
    'Деньги II: кошелёк, сдача, чек, скидка, касса, наличные.',
    'Сколько с вас? — Вот сдача. — У меня нет наличных, только карта.',
    'Копить на что? — род.п. + «на»: Я коплю на поездку.',
  ] },
  70: { points: [
    'Профессии без артикля-звания: Это программист, Он электрик.',
    'Мне нужен сантехник / электрик — так вызывают мастера (мы дома, как plumbero).',
    'Водитель = conductor; шофёр — тоже «водитель», чуть разговорнее.',
  ] },
  71: { points: [
    'На маршрутке быстрее, чем на автобусе — «на + предл.п.» для транспорта.',
    'Светофор на перекрёстке; поворот направо/налево — город II (урок 31) работает.',
    'Пробка = tapón: Большая пробка на шоссе!',
  ] },
  72: { points: [
    'Техника: У меня есть наушники (мн.ч.!), Экран большой, Зарядка сломалась.',
    'Звонок = llamada: жду звонка (род.п. после «ждать»).',
    'Клавиатура/мышь — женский род: моя клавиатура, моя мышь.',
  ] },
  73: { points: [
    'Он молодой, Она молодая — род прилагательного согласуется с человеком.',
    'Высокий/низкий — про людей и дома: высокий мужчина, низкий дом.',
    'Весёлый/скромный/модный — характер и стиль: Она весёлая и модная.',
  ] },
  74: { points: [
    'Тело III: лоб, щека, язык, ноготь, кость, мышца — «У меня болит + ед.ч.».',
    'У меня болят мышцы (мн.ч.!) — болит/болят по числу.',
    'Язык — это и «tongue», и «idioma»: русский язык = русский язык.',
  ] },
  75: { points: [
    'Домашние дела: Я глажу рубашку, Она подметает кухню, Я поливаю цветы.',
    'Обещать + инфинитив: Он обещает помочь; Советовать + инфинитив: Я советую читать.',
    'Заканчивать + вин.п.: Я заканчиваю работу.',
  ] },
  // ==== Волна 6 (уроки 76–77, P4) ====
  76: { points: [
    'Дни недели в точке времени — «в + вин.п.»: в понедельник, в среду, в пятницу, в воскресенье.',
    'Повторяемость — «по + дат.мн.»: по вторникам = los martes (по вторникам я не работаю).',
    '«Тоже» после слова: Я тоже хочу кофе. «Должен» меняется по роду: я должен / она должна / мы должны.',
  ] },
  77: { points: [
    'Месяцы — «в + предл.п.»: в мае, в январе, в декабре (не «в май»).',
    'Мой день рождения в мае — дата через «в + месяц».',
    'Погода числом: Сегодня пять градусов, Зимой минус десять градусов.',
  ] },
  78: { points: [
    'Языки без предлога: Я говорю по-испански, Я изучаю русский (hablar/estudiar + idioma).',
    'Состояния — «быть + усталый/голодный»: Я усталый, Я голодный (estar cansado / tener hambre).',
    'Скажи мне правду — императив «скажи/скажите» от «сказать» (di / diga).',
  ] },

  // ==== Волна 8 (урок 79): два прошедших — фон + эпизод ====
  79: { points: [
    'Два прошедших в одной фразе: фон (длилось) — несовершенный вид: Пока я работал; эпизод (врывается) — совершенный: …она приехала.',
    'По-испански: фон — imperfecto (trabajaba), эпизод — indefinido (llegó). Русский разносит виды по разным глаголам, испанский — по формам одного.',
    'пока и когда открывают фон: Пока я ел, он вышел; Когда я жил в Гаване, приехал мой брат. Оба союза требуют прошедшего времени.',
    'в детстве — маркер многократного: В детстве я играл (каждый день). Один раз — вчера играл: эпизод.',
    'Пара «раньше → теперь»: Раньше я жил в Гаване, теперь я живу в Москве. Раньше — несовершенный вид, теперь — настоящее.',
    'Совершенные глаголы урока: приехал (llegó), пришёл (vino), вышел (salió), вернулся (volvió) — у них НЕТ настоящего времени: «приеду» = будущее.',  ] },

  // ==== Волна 9 (уроки 80–84): зеркала уроков 76–80 vamos ====
  80: { points: [
    'У многих глаголов согласный в корне меняется при спряжении: писать — Я пишу́ (с→ш), платить — Я плачу́ (т→ч), любить — Я люблю (б→бл), находить — Я нахожу́ (д→ж).',
    'Новые глаголы: ходить — хожу́ (д→ж), беречь — берегу́, бережёшь, берегут (г→ж); обедать и предпочитать — без чередования.',
    'По-испански то же самое — «правило сапога»: корень меняется ТОЛЬКО под ударением (prefiero, almuerzo), а nosotros сохраняет основу (preferimos, almorzamos).',
    'Сравни в «Conjugación»: писать→пишу́ и preferir→prefiero — оба языка меняют корень в одних формах и не меняют в других.',
  ] },
  81: { points: [
    '«бы» + прошедшее — мягкая модальность: Мне хотелось бы отдохнуть. Частица «бы» не меняется — время уже в прошедшем.',
    'По-испански это condicional: Me gustaría descansar (желание), Podría ayudar (возможность/просьба), Deberías descansar (совет).',
    '«Не мог бы ты мне помочь?» — мягче, чем «Помоги мне»: вежливая просьба (¿Podrías ayudarme?).',
    '«Тебе следовало бы отдохнуть» — совет мягче, чем «должен» (Deberías descansar).',
    'Совершенные глаголы урока: помочь, отдохнуть, поехать, посмотреть — у них нет настоящего: «помогу» = futuro (ayudaré).',
  ] },
  82: { points: [
    'Запрет = «не» + императив: Не говори так быстро! Не кричи так! — форма та же, что и в просьбе.',
    'По-испански запрет — «наоборот»: не -ar → -es (no hables), не -er/-ir → -as (no comas).',
    '«Давай + инфинитив» — приглашение: Давай петь! Давай гулять! (Vamos a cantar).',
    'так = así; «так быстро» = tan rápido: Не говори так! — ¡No hables así!',
  ] },
  83: { points: [
    '«Давай + направление» — приглашение к месту: Давай в кино! Давай на площадь! Давай домой! — в/на + вин. п.',
    'По-испански a + el = al: al cine, al centro; но a la plaza; a casa — без артикля (Давай домой).',
    'Вежливый запрет на «вы» — с «пожалуйста»: Не говорите так быстро, пожалуйста (No hable tan rápido, por favor).',
    '«центр» — el centro: Давай в центр! — Vamos al centro.',
  ] },
  84: { points: [
    'Маркер решает время: отрезок НЕ закрыт (сегодня, на этой неделе) → perfecto (he descansado); отрезок ЗАКРЫТ (вчера, на днях, на прошлой неделе) → indefinido (descansé).',
    'Русский вид не различает: «отдыхал» — и там и там. Испанское время выбирает МАРКЕР, не русский перевод.',
    '«ещё не» — результата до сих пор нет: Я ещё не ел (Todavía no he comido) — по-русски несовершенный вид.',
    '«на днях» — закрытый недавний период: На днях я работал (el otro día) → indefinido.',
  ] },

  // ===== B1: глаголы движения, виды, падежи, сложные фразы =====
  85: { points: [
    'Dos verbos para ir A PIE: идти́ (ahora, en marcha) — Я иду́ в шко́лу (voy a la escuela); ходи́ть (cada día, regularmente) — Я хожу́ в шко́лу.',
    'Пойти́ es el par perfecto: UNA salida en futuro — Я пойду́ в ма́газин (iré a la tienda).',
    'пе́шком = a pie: Я иду́ пе́шком (voy a pie) — con идти́/ходи́ть, en lugar de «на авто́бусе».',
  ] },
  86: { points: [
    'Dos verbos EN VEHÍCULO: е́хать (ahora, en marcha) — Я е́ду на рабо́ту; е́здить (regularmente) — Я е́зжу на рабо́ту на авто́бусе.',
    'приезжа́ть es el par imperfectivo de прие́хать (llegar): Я приезжа́ю ка́ждое ле́то (vengo cada verano), pero За́втра я прие́ду (llegaré mañana).',
    'En pasado: е́здил ↔ iba (regular); пое́хал ↔ fui (una vez).',
  ] },
  87: { points: [
    'El prefijo у- señala SALIDA: уйти́ (irse a pie), уе́хать (irse en vehículo) — Он ушёл / Она́ уе́хала (se fue).',
    'El lugar de donde sales va en GENITIVO: уйти́ из до́ма (irse de casa), уе́хать из го́рода (salir de la ciudad).',
    'ухожу́ es el par imperfectivo (se va, regularmente): Он ухо́дит ра́ньше (se va antes).',
  ] },
  88: { points: [
    'El prefijo за- = «de camino»: зайти́ (pasar a), зае́хать (pasar en vehículo) — Зайду́ в магази́н по доро́ге (paso a la tienda de camino).',
    'Con зайти́ la PERSONA va en dativo con к, el LUGAR en acusativo con в: зайти́ к врачу́ (pasar por el médico), зайти́ в апте́ку (entrar a la farmacia).',
    'Зае́хать ЗА + INSTRUMENTAL = recoger a alguien: зае́хать за тобо́й (te recojo).',
    'Войти́ es el par perfecto de входи́ть: Он вошёл в ко́мнату (entró en la habitación).',
  ] },
  89: { points: [
    'Par de aspecto: де́лать (proceso) ↔ сде́лать (terminado): Я де́лал дома́шнее зада́ние (hacía la tarea) — Я сде́лал дома́шнее зада́ние (la hice y quedo lista).',
    'El aspecto PERFECTIVO habla del RESULTADO: уже́ прочита́л (ya terminé de leer), написа́л (escribí y está listo).',
    'Para traducir: perfectivo → indefinido (hice, leí, escribí); imperfectivo → imperfecto (hacía, leía).',
    '«Уже́» pide perfectivo: Я уже́ сде́лал (Ya lo hice) — la acción está completa.',
  ] },
  90: { points: [
    'El futuro PERFECTIVO es una sola palabra, sin «бу́ду»: куплю́ (compraré), получу́ (recibiré).',
    'El par del futuro: бу́ду покупа́ть (proceso, «ir a comprar») ↔ куплю́ (resultado, «compraré»).',
    'Купи́ть es el par perfecto de покупа́ть; полу́чить — recibir: получи́ть зарпла́ту / письмо́ / по́дарок.',
  ] },
  91: { points: [
    'Después de мно́го / ма́ло / не́сколько va el GENITIVO: мно́го книг (muchos libros), мно́го люде́й (mucha gente).',
    'Lo incontable va en genitivo SINGULAR: мно́го вре́мени (mucho tiempo), мно́го рабо́ты (mucho trabajo), мно́го воды́ (mucha agua).',
    'Ма́ло де́нег (poco dinero): «де́ньги» solo existe en plural y su genitivo es де́нег.',
    'У меня́ мно́го + genitivo = tengo muchos…: У меня́ мно́го друзе́й (tengo muchos amigos).',
  ] },
  92: { points: [
    'Стать + INSTRUMENTAL para «llegar a ser»: Он ста́л врачо́м (se hizo médico) — ¿кем? instrumental.',
    'Querer llegar a ser: Я хочу́ стать программи́стом (quiero ser programador) — en español basta ser, pero el ruso pide instrumental.',
    'La profesión en instrumental singular: врачо́м, учи́телем, инжене́ром (femenino: учи́тельницей).',
  ] },
  93: { points: [
    'Собира́юсь + infinitivo = plan o intención: Я собира́юсь пое́хать (pienso ir), Она́ собира́ется отдохну́ть (piensa descansar).',
    'Позвони́ть es el par perfecto de звони́ть: Я позвони́ю тебе́ за́втра (te llamaré mañana).',
    'A QUIÉN llamas va en DATIVO: позвони́ть ма́ме (llamar a mamá).',
  ] },
  94: { points: [
    'Потому́ что = porque (la CAUSA): Я не рабо́таю, потому́ что боле́ю (no trabajo porque estoy enfermo).',
    'Поэ́тому = por eso (la CONSECUENCIA): Идёт дождь, поэ́тому я до́ма (llueve, por eso estoy en casa).',
    'El orden es fijo: causa → «потому́ что» → consecuencia; consecuencia → «поэ́тому» → conclusión.',
  ] },
  95: { points: [
    'Что́бы + infinitivo = el PROPÓSITO (un solo sujeto): Я изуча́ю ру́сский, что́бы рабо́тать (aprendo ruso para trabajar).',
    'Al español se va con para + infinitivo: что́бы жить (para vivir), что́бы отдохну́ть (para descansar).',
    'Что́бы NO cambia el tiempo del verbo: el propósito siempre va en infinitivo.',
  ] },
  96: { points: [
    'Después de е́сли el ruso pone FUTURO (no presente, como harías en español): Е́сли пойдёт дождь, я оста́нусь до́ма.',
    'La traducción: si + presente → futuro: Si llueve, me quedaré en casa.',
    'Дома́ es adverbio, sin preposición: Я дома́ (estoy en casa), оста́нусь дома́ (me quedaré en casa).',
  ] },
  97: { points: [
    'Los números 11–19 son una sola palabra: оди́ннадцать, двена́дцать… девятна́дцать (como dieciséis).',
    'La edad: Мне пятна́дцать лет (tengo 15 años) — dativo + «лет».',
    'Después de мно́го / ско́лько — genitivo: ско́лько лет? (¿cuántos años?), мно́го рубле́й (muchos rublos).',
  ] },
  98: { points: [
    'Резюме́ NO se declina: отправить резюме́ (mandar el CV) — la forma nunca cambia.',
    'Устроиться на рабо́ту = conseguir empleo: Я устро́ился на но́вую рабо́ту (conseguí un trabajo nuevo) — «на + acusativo».',
    'En la entrevista preguntan por la experiencia: На собесе́довании спра́шивают об о́пыте.',
  ] },
  99: { points: [
    'Догово́р = contrato: подписа́ть догово́р (firmar el contrato). ¡Cuidado con el acento: догово́р, no «до́говор»!',
    'Подпи́шет es perfectivo: Он подпи́шет догово́р за́втра (firmará el contrato mañana).',
    'Перево́дчик / клие́нт son animados: Я зна́ю переводчика (conozco al traductor) — el acusativo igual al genitivo.',
  ] },
  100: { points: [
    'El piso va con «на + prepositivo»: Мы живём на пя́том эта́же (vivimos en el quinto piso).',
    'Аре́нда = alquiler: снима́ть кварти́ру (alquilar un apartamento — lección 48).',
    'Сосе́д es animado: Я зна́ю сосе́да (conozco al vecino).',
  ] },
  101: { points: [
    'Dinero y banco: креди́т (crédito), долг (deuda), проце́нт (porcentaje).',
    'Копи́ть = ahorrar: Я коплю́ на маши́ну (ahorro para el carro) — «на + acusativo» para el objetivo.',
  ] },
  102: { points: [
    'О́чередь = la fila / la cola: больша́я о́чередь (una fila larga); стоя́ть в о́череди (hacer fila).',
    'Записа́ться на приём = pedir cita: Я запишу́сь на приём (pediré cita) — «на + acusativo».',
    'Беспла́тно = gratis: Это беспла́тно? (¿Es gratis?).',
  ] },
  103: { points: [
    'Пое́здка = viaje (el trayecto); путеше́ствовать = viajar (verbo A2).',
    'Э́кскурсия = excursión: пое́хать на экску́рсию (ir de excursión) — «на + acusativo».',
    'Фотографи́ровать + acusativo: Я фотографи́рую мо́ре / друзе́й (fotografío el mar / a los amigos).',
  ] },
  104: { points: [
    'Парко́вка = aparcamiento; запра́вка = gasolinera (lección 45): Маши́на на запра́вке (el carro en la gasolinera).',
    'Заправля́ть маши́ну = echar gasolina: Я заправля́ю маши́ну (pongo gasolina al carro).',
  ] },
  105: { points: [
    'Рад es la forma CORTA (no existe «радый»): Я рад (estoy contento), она́ ра́да — cambia con el género.',
    'Скуча́ть по + DATIVO: Я скуча́ю по тебе́ / по ма́ме (te extraño / extraño a mamá).',
    'Горди́ться + INSTRUMENTAL: Я горжу́сь сыном (estoy orgulloso de mi hijo) — ¿кем?',
  ] },
  106: { points: [
    'Los verbos de relación piden «с + INSTRUMENTAL»: знако́миться с А́ней (conocer a Ana), встреча́ться с друзь́ями (quedar con amigos).',
    'Ссо́риться / поми́риться son el par del conflicto: Мы ссо́рились и поми́рились (peleamos y nos reconciliamos).',
    'Отноше́ния solo en plural: у них хоро́шие отноше́ния (tienen buenas relaciones).',
  ] },
  107: { points: [
    'Carácter: че́стный (honesto), ле́нивый (perezoso), надё́жный (confiable), жа́дный (avaricioso), споко́йный (tranquilo).',
    'El adjetivo concuerda con el sustantivo: че́стный челове́к (una persona honesta), че́стный отве́т (una respuesta honesta).',
  ] },
  108: { points: [
    'Шанс = la oportunidad: есть шанс (hay una oportunidad); уда́ча = la suerte: уда́ча улыба́ется (la suerte sonríe).',
    'Успе́х = el éxito: большо́й успе́х (un gran éxito); риск = el riesgo: Это риск? (¿Es un riesgo?).',
  ] },
  109: { points: [
    'Documentos: ви́за (visa), докуме́нт (documento), разреше́ние (permiso), анке́та (formulario).',
    'Запо́лнить анке́ту = rellenar el formulario: Запо́лните анке́ту, пожа́луйста.',
    'Запо́лните es el «usted» cortés: la forma de ustedes para UNA persona (formal).',
  ] },
  110: { points: [
    'Medios: но́вость (noticia), статья́ (artículo), журна́л (revista), програ́мма (programa).',
    'Я чита́ю но́вости (leo las noticias): «но́вости» es solo plural; su genitivo — новосте́й (мно́го новосте́й).',
  ] },
  111: { points: [
    'Abstractos B1: мы́сль (pensamiento), смысл (sentido), возмо́жность (posibilidad), слу́чай (caso), реше́ние (solución); причи́на = la razón (lección 52).',
    'Реши́ть пробле́му = resolver el problema: del verbo реши́ть sale el sustantivo реше́ние.',
  ] },
  112: { points: [
    'Догова́риваться о + PREPOSITIVO: догова́риваться о це́не (ponerse de acuerdo sobre el precio).',
    'Позва́ть = llamar para que venga: Он позо́вёт друзе́й (llamará a los amigos) — ¡ojo! ≠ позвони́ть (por teléfono).',
    'Встре́ча = la reunión: у меня́ встре́ча (tengo una reunión).',
  ] },
  113: { points: [
    'Здоро́вье = la salud: Здоро́вье ва́жнее де́нег (la salud es más importante que el dinero).',
    'Боле́знь = la enfermedad: серьё́зная боле́знь (una enfermedad grave).',
    'Приём = consulta: запи́саться на приём (pedir consulta — приём у врача́).',
  ] },
  114: { points: [
    'Estilo indirecto: Он сказа́л, что прие́дет (Dijo que vendrá) — la conjunción «что» = que.',
    'El tiempo NO se corre: сказа́л вчера́, что прие́дет ЗА́ВТРА — el futuro queda futuro (ventaja: el español diría vendría).',
    'Сказа́ть concuerda en persona y género: я сказа́л / она́ сказа́ла / мы сказа́ли.',
  ] },
  115: { points: [
    'Говоря́т, что… = Dicen que…: Говоря́т, что он рабо́тает здесь (dicen que trabaja aquí).',
    'Мне ка́жется, что… = Me parece que…: Мне ка́жется, что он за́нят (me parece que está ocupado).',
    'Después de «ка́жется» el estado va con estar: ка́жется, что он уста́лый (está cansado).',
  ] },
  116: { points: [
    'Соглашу́сь с + INSTRUMENTAL: Я соглашу́сь с тобо́й (estoy de acuerdo contigo).',
    'Предлага́ть по́мощь = ofrecer ayuda (verbo de la lección 48); proponer un plan — предло́жить план.',
    'Отка́жусь от + GENITIVO: отка́жусь от ко́фе (renuncio al café).',
  ] },
  117: { points: [
    'Че́рез + acusativo de TIEMPO = «dentro de»: че́рез час (dentro de una hora), че́рез неде́лю (dentro de una semana).',
    'Че́рез también es «a través de» (lugar): че́рез го́род (a través de la ciudad).',
    'Успе́ть = llegar a tiempo: Я успе́ю (llegaré a tiempo); Он успе́л на по́езд (llegó a tiempo al tren).',
  ] },
  118: { points: [
    'Объясни́ть + acusativo: объясни́ть пра́вило (explicar la regla); Он объясни́т (explicará).',
    'Извини́ться = disculparse: Извини́сь! (¡Disculpate!); я извиню́сь (me disculparé).',
    'Повтори́те, пожа́луйста = ¡Repita, por favor!: повтори́ть сло́во / вопро́с.',
  ] },
  119: { points: [
    'Це́ль = la meta / el objetivo: больша́я це́ль (una gran meta).',
    'Вы́полнить зада́ние = cumplir la tarea: Я вы́полню зада́ние (cumpliré la tarea).',
    'Забо́титься о + PREPOSITIVO: Она́ забо́тится о се́мье (cuida de la familia).',
  ] },
  120: { points: [
    'Поздравля́ю! = ¡Felicidades!: поздравля́ю с пра́здником (felicitaciones por la fiesta) — «с + instrumental».',
    'Молоде́ц! = ¡Bien hecho!: el elogio por el resultado (ты сдал — ¡bien hecho!).',
    'У́дачи! = ¡Suerte!: el deseo va en genitivo (у́дачи на экза́мене! — ¡suerte en el examen!).',
  ] },
  // =========================================================
  // УРОВЕНЬ B2 (121–160)
  // =========================================================
  121: { points: [
    '«Если бы» + pasado = el irreal: Если бы я знал, я бы позвонил (Si lo hubiera sabido, habría llamado).',
    'La partícula «бы» va TAMBIÉN en la segunda parte: …я бы позвонил — como el español habría llamado.',
    'El español si + pluscuamperfecto (Si lo hubiera sabido) en ruso es el MISMO pasado, sin «had».',
  ] },
  122: { points: [
    '«Я хотел бы» = quisiera: forma de pasado + бы (хотела бы — en femenino).',
    '«Мне бы хоте́лось» es más suave que «я хочу» (me gustaría ≠ quiero).',
    '«Не могли бы вы…?» es la petición más cortés (¿Podrían…?): pasado de «мочь» + бы.',
  ] },
  123: { points: [
    'Conjetura sobre el PASADO: pasado + наверное / до́лжно быть / ви́димо.',
    'Он, наверное, уже ушёл (Seguramente ya se habrá ido): el español usa futuro perfecto, el ruso — el pasado simple.',
    '«До́лжно быть» no habla de deudas: es el introductor «debe de ser».',
  ] },
  124: { points: [
    'Enumeración: Во-перв́ых… во-вторы́х… наконе́ц (en primer lugar… en segundo lugar… por último).',
    '«Таки́м о́бразом» introduce la conclusión: de este modo / así que.',
    'Después de «во-перв́ых» va coma y se sigue la misma frase.',
  ] },
  125: { points: [
    'Не то́лько… но и = no solo… sino que también: la segunda parte con «и».',
    '«Одна́ко» y «тем не ме́нее» marcan contraste: sin embargo / no obstante.',
    'El verbo de la segunda parte puede repetirse o quedar solo con «и».',
  ] },
  126: { points: [
    '«Хотя» + hecho: Хотя бы́ло по́здно, мы рабо́тали (aunque era tarde, trabajamos) — indicativo.',
    '«Несмотря́ на» + acusativo: Несмотря́ на дождь (a pesar de la lluvia).',
    '«Всё-таки» = aun así / al final sí (contra todo).',
  ] },
  127: { points: [
    'Зави́сеть от + GENITIVO: Это зави́сит от пого́ды (eso depende del clima).',
    'Сомнева́ться в + PREPOSITIVO: Я сомнева́юсь в э́том (dudo de esto).',
    'Полага́ться на + acusativo: На меня́ мо́жно положи́ться (puedes contar conmigo).',
  ] },
  128: { points: [
    'Добива́ться + GENITIVO (sin preposición): добива́ться успе́ха (luchar por el éxito).',
    'Наста́ивать на + PREPOSITIVO: наста́ивать на своём (insistir en lo suyo).',
    'Отка́зываться от + GENITIVO: отка́зываться от предложе́ния (renunciar a la oferta) — par de «отказа́ться» (lección 116).',
  ] },
  129: { points: [
    'Привыка́ть к + DATIVO: Я привы́к к хо́лоду (me acostumbré al frío).',
    'Привы́к es pasado SIN «-л» tras «к»: привы́к / привы́кла.',
    'Обраща́ться с + INSTRUMENTAL: хорошо́ обраща́ться с клие́нтами (tratar bien a los clientes).',
  ] },
  130: { points: [
    '«К» + DATIVO = plazo: к пя́тнице, к концу́ ме́сяца (para el viernes, para fin de mes).',
    'En la frase principal — futuro PERFECTIVO: К пя́тнице я зако́нчу отчёт (para el viernes terminaré el informe).',
    'El español Para el viernes terminaré es el mismo futuro; aquí no hace falta «haber terminado».',
  ] },
  131: { points: [
    'Повыше́ние = ascenso: получи́ть повыше́ние (obtener un ascenso).',
    'Уво́литься (uno mismo) = renunciar; уво́лить (a otro) = despedir: Его уволи́ли (lo despidieron).',
    'Окла́д = sueldo fijo; пре́мия = bono / prima.',
  ] },
  132: { points: [
    'Сде́лка = trato / operación: заключи́ть сде́лку (cerrar un trato).',
    'Вложи́ть (деньги) = invertir: Он вложи́л все де́ньги в де́ло (invirtió todo el dinero en el negocio).',
    'При́быль = ganancia / beneficio (femenino: моя при́быль).',
  ] },
  133: { points: [
    'Вклад = depósito (en el banco); el aporte a una causa es взнос.',
    'Нало́г = impuesto: плати́ть нало́ги (pagar impuestos — en plural).',
    'Ипоте́ка = hipoteca: взять ипоте́ку (sacar una hipoteca).',
  ] },
  134: { points: [
    'Пожа́р = incendio (no «о́гонь» — ese es el fuego); ава́рия = accidente (lección 71).',
    'Вы́звать + acusativo = hacer venir: вы́звать поли́цию / вы́звать врача́ (llamar a la policía / al médico).',
    'Страхо́вка = seguro: оформи́ть страхо́вку (contratar el seguro).',
  ] },
  135: { points: [
    'Вы́боры solo en plural: Вы́боры прошли́ (las elecciones ya se hicieron).',
    'Голосова́ть на + PREPOSITIVO: голосова́ть на вы́борах (votar en las elecciones).',
    'Власть es femenino; власти (plural) = las autoridades.',
  ] },
  136: { points: [
    'Защища́ть / защити́ть приро́ду = proteger la naturaleza (par de aspecto).',
    'Загрязне́ние = contaminación; му́сор = basura (solo singular).',
    'Aquí приро́да = la naturaleza, no «среда» (ese es Wednesday — lección 76).',
  ] },
  137: { points: [
    'Поступи́ть в + acusativo: поступи́ть в университе́т (entrar a la universidad).',
    'Сда́ть экза́мен = aprobar el examen (¡сдал / сдала́ — pasado sin «-л» tras «д»!).',
    'Стипе́ндия = beca: получа́ть стипе́ндию (recibir beca).',
  ] },
  138: { points: [
    'Обнови́ть = actualizar: обнови́ть приложе́ние (actualizar la app).',
    'Настро́ить = configurar: настро́ить телефо́н (configurar el teléfono).',
    'Устро́йство = dispositivo (cualquier aparato).',
  ] },
  139: { points: [
    'Идти́ на вы́ставку / спекта́кль = ir a la exposición / a la obra — «на + acusativo».',
    'Режиссёр = director (de cine); спекта́кль = obra de teatro.',
    'Рома́н = novela (el libro), no «romance».',
  ] },
  140: { points: [
    'Побе́дить es irregular: побежу́, победи́шь, победи́т… (бед → бе́ж).',
    'Соревнова́ние = competencia: уча́ствовать в соревнова́нии (participar en la competencia).',
    'Боле́льщик = hincha / aficionado: «боле́ть за кома́нду» (ser hincha de un equipo).',
  ] },
  141: { points: [
    'Вари́ть = hervir / cocinar (en agua); запека́ть = hornear (en el horno).',
    'Сме́шивать = mezclar: сме́шивать всё в ми́ске (mezclar todo en el bol).',
    'По реце́пту = según la receta.',
  ] },
  142: { points: [
    'Суд = juicio / tribunal: идти́ в суд (ir al tribunal).',
    'Вино́вный en forma corta: Он вино́вен (es culpable).',
    'Свиде́тель = testigo — masculino también para mujer: Она свиде́тель.',
  ] },
  143: { points: [
    'Заявле́ние = solicitud: написа́ть заявле́ние (escribir la solicitud).',
    'Спра́вка = certificado: медици́нская спра́вка (certificado médico).',
    'По́дпись = firma: поста́вить по́дпись (poner la firma); подписа́ть ya lo viste (lección 99).',
  ] },
  144: { points: [
    'Цени́ть = valorar / apreciar: Я ценю́ твою́ по́мощь (aprecio tu ayuda).',
    'Заслу́живать = merecer (par: заслу́жить): заслу́живать дове́рия (merecer confianza) — + GENITIVO.',
    'Осужда́ть = condenar / criticar: не осужда́й его́ (no lo juzgues).',
  ] },
  145: { points: [
    'Улучша́ть ↔ ухудшáть = mejorar ↔ empeorar (antónimos emparejados).',
    'Увели́чивать = aumentar; сокраща́ть = reducir / recortar.',
    'Los cuatro son imperfectivos: el PROCESO del cambio.',
  ] },
  146: { points: [
    'То́чный = exacto / preciso; глубо́кий = profundo.',
    'Широ́кий ↔ у́зкий = ancho ↔ angosto (antónimos de tamaño).',
    'Поле́зный = útil (¡no confundir con по́лный = lleno!).',
  ] },
  147: { points: [
    'Значе́ние = significado: значе́ние сло́ва (el significado de la palabra).',
    'Вы́года ↔ недоста́ток = ventaja ↔ desventaja (pros y contras).',
    'En la argumentación: «есть вы́года, но есть недоста́ток» (hay ventajas, pero también desventajas).',
  ] },
  148: { points: [
    'Пережива́ть (за + acusativo) = preocuparse: Не пережива́й! (¡No te preocupes!).',
    'Обижа́ться = ofenderse: Не обижа́йся! (¡No te ofendas!).',
    'Мне сты́дно = me da vergüenza (construcción impersonal).',
  ] },
  149: { points: [
    'Упря́мый = terco; ще́дрый = generoso.',
    'Скро́мный = modesto / humilde (palabra positiva).',
    'Эгоисти́чный = egoísta (negativa).',
  ] },
  150: { points: [
    'Граждани́н = ciudadano; plural IRREGULAR: гражда́не (no «гражданины»).',
    'Име́ть пра́во на + acusativo / + infinitivo: име́ть пра́во на о́тдых (tener derecho al descanso).',
    'Обя́занность = obligación / deber: права́ и обя́занности (derechos y obligaciones).',
  ] },
  151: { points: [
    'Попа́сть впроса́к = meter la pata (quedar en una situación incómoda).',
    'Води́ть за нос = tomar el pelo (engañar en broma).',
    'Бра́ть себя́ в ру́ки = controlarse: Возьми́ себя́ в ру́ки! (¡Contrólate!).',
  ] },
  152: { points: [
    'Име́ть в виду́ = querer decir / referirse a: Я не э́то име́л в виду́ (no me refería a eso).',
    'Дать сло́во = prometer: Я даю́ сло́во (lo prometo).',
    'Как ры́ба в воде́ = como pez en el agua (sentirse libre).',
  ] },
  153: { points: [
    'El gerundio ruso termina en «-я» (imperfectivos): говоря́, чита́я, слу́шая — hablando, leyendo, escuchando.',
    'Significa acción SIMULTÁNEA: Он чита́л, слу́шая му́зыку (leía escuchando música).',
    'Ока́залось, что… = Resultó que… (introductor).',
  ] },
  154: { points: [
    'Pregunta indirecta con «ли»: Он спроси́л, прие́ду ли я (preguntó si vendría).',
    '«Ли» va justo después de la palabra preguntada: прие́ду ЛИ я.',
    'El tiempo ruso NO se corre: обеща́л, что прие́дет — el español pone vendría (condicional).',
  ] },
  155: { points: [
    '«Бу́дто» = supuestamente, sin confirmar: Говоря́т, бу́дто он уе́хал (dicen que se fue, pero sin confirmar).',
    'Я́кобы = supuestamente (duda sobre la verdad).',
    'Говоря́т, что… (lección 115) es neutro; бу́дто / я́кобы añaden duda.',
  ] },
  156: { points: [
    'Хоть бы + pasado = deseo fuerte: Хоть бы дождь ко́нчился! (¡ojalá pare la lluvia!).',
    'Пусть + presente / futuro = permiso o deseo: Пусть бу́дет так! (¡que así sea!).',
    'Хоть бы ≈ Ojalá: en los dos casos — el subjuntivo español.',
  ] },
  157: { points: [
    'С одно́й стороны́… с друго́й стороны́ = por un lado… por otro lado.',
    'В це́лом = en general / en conjunto (la conclusión).',
    'На са́мом де́ле = en realidad (precisar la verdad).',
  ] },
  158: { points: [
    'Позво́лить + DATIVO + infinitivo: Мне позво́лили войти́ (me dejaron entrar).',
    'Запрети́ть: Здесь запрещено́ кури́ть (aquí está prohibido fumar).',
    'Par de aspecto: позво́лять ↔ позво́лить.',
  ] },
  159: { points: [
    'Дости́чь це́ли = alcanzar la meta; pasado: дости́г (¡sin «-л»!), дости́гла.',
    'Заслу́жить дове́рие = merecer (y ganar) la confianza.',
    'Результа́т = resultado: хоро́ший результа́т (un buen resultado).',
  ] },
  160: { points: [
    'С выпускны́м! = ¡Feliz graduación! (el saludo al terminar el curso) — «с + instrumental».',
    'Держу́ кула́ки! = literalmente «aprieto los puños por ti» — así se desea suerte.',
    'Успе́хов! = ¡Éxitos! — genitivo: жела́ю успе́хов (deseo éxitos).',
  ] },
}

/** Teoría de una lección por número */
export function theoryOf(lesson: number): LessonTheory | undefined {
  return LESSON_THEORY[lesson]
}
