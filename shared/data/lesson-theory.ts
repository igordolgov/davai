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
}

/** Teoría de una lección por número */
export function theoryOf(lesson: number): LessonTheory | undefined {
  return LESSON_THEORY[lesson]
}
