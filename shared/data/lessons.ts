// ============================================================
// shared/data/lessons.ts — уроки приложения.
//
// Курс русского для испаноговоорящих: заголовки и описания —
// на испанском (интерфейс DAVAI — испанский). Порядок задаёт
// curriculum.ts.
// ============================================================

import type { Word } from '../types'

/** Описание одного урока */
export interface Lesson {
  /** Номер урока (совпадает с полем Word.lesson) */
  number: number
  /** Заголовок на испанском (интерфейс) */
  titleEs: string
  /** Короткое описание на испанском (для карточки урока) */
  hintEs: string
  /** С какого урока фразы с этими словами «расцветают» */
  unlocksFrom?: string
}

/** Все уроки приложения (порядок изучения — см. curriculum.ts) */
export const LESSONS: Lesson[] = [
  { number: 1, titleEs: 'Saludos y cortesía', hintEs: 'приве́т, спаси́бо, да, нет — saluda y da las gracias' },
  { number: 2, titleEs: 'Yo y tú: pronombres y preguntas', hintEs: 'я, ты, кто, где — pregúnta «¿Quién es?» desde ya', unlocksFrom: 'Lección 2: «Кто это?» — tu primera pregunta desde el día uno' },
  { number: 3, titleEs: 'La familia y «mi»', hintEs: 'мама, брат, мой, моя + «у меня есть» = tengo', unlocksFrom: 'Lección 3: «У меня есть брат» — tu primera frase con genitivo' },
  { number: 4, titleEs: 'Gente y profesiones', hintEs: 'я студент, она врач — sin verbo «ser»: «Я студент»', unlocksFrom: 'Lección 4: «Я студент» — sin «ser», ¡como en ruso real!' },
  { number: 5, titleEs: 'Comida y bebidas', hintEs: 'хлеб, вода, кофе + «Я хочу кофе»', unlocksFrom: 'Lección 5: «Я хочу кофе» — tu primer pedido' },
  { number: 6, titleEs: 'Números 1–10', hintEs: 'оди́н, два, три + «Мне пять лет»', unlocksFrom: 'Lección 6: «Мне пять лет» — decir la edad en ruso' },
  { number: 7, titleEs: 'Lugares y preposiciones', hintEs: 'магазин, парк + «Я иду в магазин»', unlocksFrom: 'Lección 7: «Я иду в магазин» — acusativo de dirección' },
  { number: 8, titleEs: 'Verbos I: presente', hintEs: 'работать, жить, читать — 6 formas personales', unlocksFrom: 'Lección 8: «Я работаю» — la primera conjugación completa' },
  { number: 9, titleEs: 'Adjetivos: género', hintEs: 'большой, хорошая — el adjetivo concuerda en género', unlocksFrom: 'Lección 9: «Дом большой» — el adjetivo sigue al sustantivo' },
  { number: 10, titleEs: 'El tiempo', hintEs: 'сегодня, завтра, час, день — habla del tiempo', unlocksFrom: 'Lección 10: «Сейчас день» — mañana y tarde en ruso' },
  { number: 11, titleEs: 'Querer y poder', hintEs: 'хотеть, мочь + «Мне нужно читать»', unlocksFrom: 'Lección 11: «Я хочу читать» — infinitivos con modales' },
  { number: 12, titleEs: 'El clima', hintEs: 'сегодня холодно, дождь — «¿Qué tiempo hace?»', unlocksFrom: 'Lección 12: «Сегодня холодно» — el clima sin sujeto' },
  { number: 13, titleEs: 'Cosas, dinero y aficiones', hintEs: 'книга, деньги, «Мне нравится музыка»', unlocksFrom: 'Lección 13: «Мне нравится музыка» — gustar con nominativo' },
  { number: 14, titleEs: 'En el café y en la tienda', hintEs: 'меню, счёт, «Дайте, пожалуйста, кофе»', unlocksFrom: 'Lección 14: «Дайте, пожалуйста, кофе» — ordena como en La Habana' },

  // =========================================================
  // УРОВЕНЬ A2 (15–22): включается переключателем на странице уроков
  // =========================================================
  { number: 15, titleEs: 'Pasado I: ¿dónde estuviste?', hintEs: 'Вчера я рабо́тал, на про́шлой неде́ле — tu primera frase en pasado', unlocksFrom: 'Lección 15: «Вчера я рабо́тал» — el pasado, paso a paso' },
  { number: 16, titleEs: 'Pasado II: verbos regulares', hintEs: 'Я купи́л хлеб, Я чита́л кни́гу — действия de ayer' },
  { number: 17, titleEs: 'Pasado III: verbos irregulares', hintEs: 'У меня́ была́ игра́, Я игра́л — шёл/ел/мог' },
  { number: 18, titleEs: 'Comparaciones', hintEs: 'Кофе доро́же воды́, кни́га лу́чше — más/menos/mejor que' },
  { number: 19, titleEs: 'El cuerpo y la salud', hintEs: 'У меня́ боли́т голова́ — duele/duelen + le duele' },
  { number: 20, titleEs: 'Transporte y viajes', hintEs: 'Я е́ду на авто́бусе — en guagua, en tren, en avión' },
  { number: 21, titleEs: 'La ropa', hintEs: 'Я покупа́ю штаны́, Я примеря́ю футбо́лку' },
  { number: 22, titleEs: 'Números grandes y precios', hintEs: 'двести… ты́сяча + «Ско́лько сто́ил биле́т?» — el pasado de los precios' },

  // =========================================================
  // УРОВЕНЬ A2, ВОЛНА 2 (23–25): возвратные, imperfecto, futuro
  // =========================================================
  { number: 23, titleEs: 'Mi día: verbos reflexivos', hintEs: 'Я встаю́ в семь — Me levanto a las siete; У́тром я мо́юсь; ¿A qué hora te levantas?' },
  { number: 24, titleEs: 'Pasado habitual: imperfecto', hintEs: 'Ра́ньше я рабо́тал — Antes trabajaba; «вчера» → купи́л, «ра́ньше» → покупа́л' },
  { number: 25, titleEs: 'Futuro simple', hintEs: 'За́втра я бу́ду рабо́тать — Mañana trabajaré; бу́ду + infinitivo' },

  // =========================================================
  // УРОВЕНЬ A2, ВОЛНА 3 (26–41): расширение словаря до полного
  // покрытия A1–A2 (зеркало vamos). Грамматика уже изучена.
  // =========================================================
  { number: 26, titleEs: 'La familia II', hintEs: 'ба́бушка, де́душка, дя́дя — toda la familia: У меня́ есть внук' },
  { number: 27, titleEs: 'Los animales', hintEs: 'собака, кошка, медве́дь — У меня́ есть собака' },
  { number: 28, titleEs: 'La naturaleza', hintEs: 'мо́ре, гора́, лес — Я е́ду к мо́рю' },
  { number: 29, titleEs: 'La comida II', hintEs: 'апельси́н, су́п, торт — Мне нра́вится моро́женое' },
  { number: 30, titleEs: 'La casa y la cocina', hintEs: 'холоди́льник, таре́лка, ви́лка — Ку́хня чи́стая' },
  { number: 31, titleEs: 'La ciudad II y direcciones', hintEs: 'музе́й, напра́во, пря́мо — Иди́те пря́мо' },
  { number: 32, titleEs: 'Las profesiones II', hintEs: 'по́вар, инжене́р, нача́льник — Нача́льник мно́го рабо́тает' },
  { number: 33, titleEs: 'El cuerpo II', hintEs: 'рот, нос, лицо́, се́рдце — У меня́ бо́лит го́рло' },
  { number: 34, titleEs: 'Transporte II y viajes', hintEs: 'такси, чемода́н, па́спорт — Где мой чемода́н?' },
  { number: 35, titleEs: 'La ropa II', hintEs: 'ю́бка, носки́, очки́ — Носки́ но́вые' },
  { number: 36, titleEs: 'Deporte y ocio', hintEs: 'конце́рт, вечери́нка, прогу́лка — Мне нра́вится футбо́л' },
  { number: 37, titleEs: 'Emociones y carácter', hintEs: 'злой, у́мный, симпати́чный — Он зо́л' },
  { number: 38, titleEs: 'Verbos II', hintEs: 'спра́шивать, отвеча́ть, учи́ть — Я рису́ю соба́ку' },
  { number: 39, titleEs: 'Escuela y trabajo', hintEs: 'тетра́дь, экза́мен, зарпла́та — Я пишу́ сообще́ние' },
  { number: 40, titleEs: 'Ordinales', hintEs: 'пе́рвый, второ́й, после́дний — пе́рвый день' },
  { number: 41, titleEs: 'Países y nacionalidades', hintEs: 'Ро́ссия, Москва́, Испа́ния — Я из Росси́и' },

  // =========================================================
  // УРОВЕНЬ A2, ВОЛНА 4 (42–51): добивание A1–A2 до полного
  // покрытия CEFR (зеркало волн 3 vamos). Грамматика уже изучена.
  // =========================================================
  { number: 42, titleEs: 'Colores II', hintEs: 'се́рый, кори́чневый, ро́зовый — Её сума́ серая' },
  { number: 43, titleEs: 'La salud II', hintEs: 'ка́шель, грипп, табле́тка — У меня́ кашель' },
  { number: 44, titleEs: 'La casa II y la cocina II', hintEs: 'по́л, дива́н, ча́шка — Дива́н ста́рый' },
  { number: 45, titleEs: 'La ciudad III, el trabajo y el dinero', hintEs: 'заво́д, по́чта, совеща́ние — Заво́д далеко́' },
  { number: 46, titleEs: 'La comida III', hintEs: 'сала́т, пе́рец, фасо́ль — Я ем фасо́ль' },
  { number: 47, titleEs: 'Animales II y naturaleza II', hintEs: 'черепа́ха, кро́лик, о́стров — У меня́ есть кро́лик' },
  { number: 48, titleEs: 'Verbos III', hintEs: 'води́ть, обнима́ть, арендова́ть — Я вожу́ маши́ну' },
  { number: 49, titleEs: 'Transporte III y conexión', hintEs: 'маши́на, ра́дио, фотоаппара́т — Я е́ду на маши́не' },
  { number: 50, titleEs: 'Adverbios de lugar', hintEs: 'наве́рное, наверху́, ря́дом — Ко́шка наверху́; Ря́дом магази́н' },
  { number: 51, titleEs: 'Gente, ropa y misceláneos', hintEs: 'юри́ст, сапоги́, миллио́н — Юри́ст рабо́тает здесь' },
  { number: 52, titleEs: 'Ideas y conceptos', hintEs: 'вопро́с, отве́т, и́мя, пра́вда — Я зна́ю отве́т' },
  { number: 53, titleEs: 'La casa y los muebles', hintEs: 'ко́мната, стол, дверь, окно́ — Дверь откры́та' },
  { number: 54, titleEs: 'Cosas I y II', hintEs: 'ключ, часы́, руба́шка, пода́рок — Где мой ключ?' },
  { number: 55, titleEs: 'Los insectos', hintEs: 'муха, кома́р, пчела́, бабочка — repelente: ¡Los mosquitos son terribles!', unlocksFrom: 'Lección 55: «В квартире комар» — первые фразы о насекомых' },
  { number: 56, titleEs: 'Frutas de Cuba', hintEs: 'ма́нго, анана́с, папа́йя (lechosa), маме́й — ¡Está dulce!' },
  { number: 57, titleEs: 'Pescados y mariscos', hintEs: 'лангу́ст — главное блюдо кубинских ресторанов; кре́ветки, туне́ц' },
  { number: 58, titleEs: 'Verduras y viandas', hintEs: 'ю́ка, мала́нга, бата́т — гарниры Кубы; че́снок — база софрито' },
  { number: 59, titleEs: 'Utensilios de cocina', hintEs: 'кастрю́ля, сковорода́, дуршла́г — la olla a presión: сердце кубинской кухни', unlocksFrom: 'Lección 59: «Дай, пожалуйста, ложку» — что просят на кухне' },
  { number: 60, titleEs: 'De compras en Cuba', hintEs: 'боде́га по карточкам (la libreta), агроры́нок; по́лфу́нта, дю́жина', unlocksFrom: 'Lección 60: «Я иду в бодегу» — куда ходят за едой' },

  // =========================================================
  // УРОВЕНЬ A2, ВОЛНА 5 (61–75, P4): точечные дополнения A2 —
  // наречия, времена года, глаголы IV/V, праздники, русская еда,
  // дом II, деньги II, профессии III, транспорт, техника, тело III
  // =========================================================
  { number: 61, titleEs: 'Adverbios de tiempo', hintEs: 'ча́сто, ре́дко, всегда́, никогда́ — Я часто читаю; уже́ купи́л' },
  { number: 62, titleEs: 'Las estaciones', hintEs: 'ле́то, зима́, весна́, о́сень — Ле́том жа́рко; Зимо́й идёт снег' },
  { number: 63, titleEs: 'Verbos IV', hintEs: 'уме́ть, помога́ть, звони́ть, боя́ться — Я уме́ю гото́вить; Помоги́те мне!' },
  { number: 64, titleEs: 'Adjetivos III', hintEs: 'чи́стый, грязный, свобо́дный, больно́й — Моя́ ко́мната чи́стая' },
  { number: 65, titleEs: 'Cada, otro y la ciudad', hintEs: 'ка́ждый, друго́й, са́мый — Мне ну́жен друго́й а́дрес; Где здесь банк?' },
  { number: 66, titleEs: 'Las fiestas', hintEs: 'пра́здник, день рожде́ния, Но́вый год — С Но́вым го́дом! С днём рожде́ния!' },
  { number: 67, titleEs: 'Comida rusa', hintEs: 'борщ, блины́, пельме́ни, сгущёнка — Мне нра́вится борщ' },
  { number: 68, titleEs: 'La casa II', hintEs: 'зана́веска, шка́ф, балко́н, замо́к — За́мок на две́ри но́вый' },
  { number: 69, titleEs: 'La tienda y el dinero II', hintEs: 'коше́лёк, сда́ча, чек, ски́дка — У меня́ нет наличных' },
  { number: 70, titleEs: 'Profesiones III', hintEs: 'води́тель, программи́ст, электрик — Это программи́ст' },
  { number: 71, titleEs: 'Transporte y calle', hintEs: 'трамва́й, маршру́тка, перекрёсток — На маршру́тке быстре́е' },
  { number: 72, titleEs: 'Técnica y conexión', hintEs: 'нау́шники, экра́н, кла́виатура — У меня́ есть нау́шники' },
  { number: 73, titleEs: 'Apariencia II', hintEs: 'высо́кий, молодо́й, весёлый — Он молодо́й и весёлый' },
  { number: 74, titleEs: 'El cuerpo III', hintEs: 'лоб, язы́к, ноготь, кость — У меня́ болит го́рло и язы́к' },
  { number: 75, titleEs: 'Deberes y verbos V', hintEs: 'глади́ть, стира́ть, обеща́ть, пока́зывать — Я глажу руба́шку' },

  // =========================================================
  // УРОВЕНЬ A2, ВОЛНА 6 (76–77, P4): календарь — дни и месяцы
  // =========================================================
  { number: 76, titleEs: 'Los días de la semana', hintEs: 'понеде́льник, вто́рник… — В понеде́льник я рабо́таю; Я то́же; Я до́лжен' },
  { number: 77, titleEs: 'Los meses y el tiempo', hintEs: 'я́нварь… дека́брь, гра́дус — Мой день рожде́ния в ма́е; Сего́дня пять гра́дусов' },
  // Волна 7б: языки и состояния
  { number: 78, titleEs: 'Los idiomas y los estados', hintEs: 'по-испа́нски, по-ру́сски — Я говорю́ по-испа́нски; Я изуча́ю ру́сский; Я уста́лый' },

  // =========================================================
  // УРОВЕНЬ A2, ВОЛНА 8 (79): два прошедших — фон + эпизод
  // (зеркало урока 75 vamos)
  // =========================================================
  { number: 79, titleEs: 'Dos pasados: fondo y episodio', hintEs: 'Пока я рабо́тал, она прие́хала — Mientras trabajaba, llegó; по́ка, когда́, в де́тстве, тепе́рь; прие́хать, прийти́, вы́йти, верну́ться' },

  // =========================================================
  // УРОВЕНЬ A2, ВОЛНА 9 (80–84): зеркала уроков 76–80 vamos —
  // чередование согласных, условное «бы», запреты/давай,
  // направление, три прошедших по маркеру
  // =========================================================
  { number: 80, titleEs: 'Alternancias de consonantes', hintEs: 'писа́ть — пишу́, ходи́ть — хожу́, бере́чь — берегу́; предпочита́ть (prefiero), обе́дать (almuerzo)' },
  { number: 81, titleEs: 'El condicional: «бы»', hintEs: 'Мне хоте́лось бы отдо́хнуть (Me gustaría descansar); Не мог бы ты помо́чь? (¿Podrías ayudarme?); Тебе́ следова́ло бы… (Deberías); помо́чь, отдо́хнуть, пое́хать, посмотре́ть' },
  { number: 82, titleEs: 'Prohibiciones y «давай»', hintEs: 'Не говори́ так бы́стро! (No hables tan rápido); Не кричи́ так!; Дава́й петь! (Vamos a cantar); так (así)' },
  { number: 83, titleEs: 'Invitación con destino', hintEs: 'Дава́й в кино! (Vamos al cine); Дава́й на пло́щадь!; Дава́й домо́й!; Не говори́те так бы́стро, пожа́луйста; це́нтр' },
  { number: 84, titleEs: 'Tres pasados: el marcador decide', hintEs: 'На э́той неде́ле я отдыха́л (he descansado), вчера́ я отдыха́л (descansé); Я ещё не ел (Todavía no he comido); на дня́х (el otro día)' },

  // =========================================================
  // УРОВЕНЬ B1 (85–120): глаголы движения, видовые пары, падежные
  // конструкции, сложные предложения и пороговая лексика
  // =========================================================
  // Грамматическая волна 85–96: движение и виды — русская
  // специфика уровня B1 (то, чего нет в испанском)
  { number: 85, titleEs: 'Verbos de movimiento I: a pie', hintEs: 'Я иду́ (ahora) — Я хожу́ (cada día); Пойду́ в ма́газин (iré); пе́шком' },
  { number: 86, titleEs: 'Verbos de movimiento II: en vehículo', hintEs: 'Я е́ду (ahora) — Я е́зжу (cada semana); Приезжа́ю каждое ле́то — llego cada verano' },
  { number: 87, titleEs: 'Movimiento: el prefijo у-', hintEs: 'Он ушёл / Она́ уе́хала (se fue); «из до́ма» — dirección de salida; ухожу́ ра́ньше' },
  { number: 88, titleEs: 'Movimiento: el prefijo за-', hintEs: 'Зайду́ к врачу́ (pasaré por el médico); Зае́ду за тобо́й (te recojo); вошёл — входи́ть' },
  { number: 89, titleEs: 'Aspecto I: el par делать/сделать', hintEs: 'Я де́лал (proceso) — Я сде́лал (terminado); уже́ прочита́л книгу (Ya leí el libro)' },
  { number: 90, titleEs: 'Aspecto II: el futuro', hintEs: 'За́втра я куплю́ хлеб (compraré) — бу́ду покупа́ть (ir a comprar); получу́ зарпла́ту' },
  { number: 91, titleEs: 'Cantidad: много + genitivo', hintEs: 'У меня́ мно́го книг (tengo muchos libros); мно́го вре́мени (mucho tiempo); ма́ло де́нег' },
  { number: 92, titleEs: 'Стать + instrumental', hintEs: 'Он хо́чет стать врачо́м (quiere ser médico); Я стал программи́стом' },
  { number: 93, titleEs: 'Planes: собираться + infinitivo', hintEs: 'Я собира́юсь пое́хать (pienso ir); Он позвони́т (llamará) — пара к звони́ть' },
  { number: 94, titleEs: 'Causa y consecuencia', hintEs: '…потому́ что… (porque); Идёт дождь, поэ́тому я до́ма (por eso)' },
  { number: 95, titleEs: 'Objetivos: чтобы', hintEs: 'Я изуча́ю ру́сский, что́бы рабо́тать (aprendo ruso para trabajar)' },
  { number: 96, titleEs: 'Condición: если + futuro', hintEs: 'Е́сли пойдёт дождь, я оста́нусь до́ма (Si llueve, me quedaré en casa)' },
  // Тематическая волна 97–113
  { number: 97, titleEs: 'Números 11–19', hintEs: 'оди́ннадцать…девятна́дцать; Ско́лько тебе́ лет? — Мне пятна́дцать лет' },
  { number: 98, titleEs: 'Trabajo y entrevista', hintEs: 'резюме́ (CV), вака́нсия, собеседование, о́пыт, до́лжность; Я устро́ился на рабо́ту' },
  { number: 99, titleEs: 'Profesiones y contratos', hintEs: 'перево́дчик, догово́р (contrato), клие́нт; Он подпи́шет догово́р (firmará)' },
  { number: 100, titleEs: 'Apartamento y vecinos', hintEs: 'кварти́ра, сосе́д, эта́ж, лифт, аре́нда; Мы живём на пя́том эта́же' },
  { number: 101, titleEs: 'Dinero y banco', hintEs: 'креди́т, долг (deuda), проце́нт; Я коплю́ на маши́ну (ahorro para el carro)' },
  { number: 102, titleEs: 'Servicios y turnos', hintEs: 'о́чередь (la fila), услу́га, беспла́тно; Я запишу́сь на приём (pediré cita)' },
  { number: 103, titleEs: 'Viajes II', hintEs: 'пое́здка, экску́рсия, путеводи́тель; Я фотографи́рую мо́ре (fotografío el mar)' },
  { number: 104, titleEs: 'Coche y carretera', hintEs: 'парко́вка, запра́вка (gasolinera); Я заправля́ю маши́ну (pongo gasolina)' },
  { number: 105, titleEs: 'Emociones II', hintEs: 'Я рад (me alegro), гру́стный; Я скуча́ю по тебе́ (te extraño); горжу́сь сыном' },
  { number: 106, titleEs: 'Relaciones', hintEs: 'знако́миться, встреча́ться, ссо́риться, поми́риться — все «с + instrumental»' },
  { number: 107, titleEs: 'Carácter II', hintEs: 'че́стный (honesto), ле́нивый (perezoso), надёжный, жа́дный, споко́йный' },
  { number: 108, titleEs: 'Éxito y riesgo', hintEs: 'шанс (oportunidad), риск, уда́ча (suerte), успе́х (éxito)' },
  { number: 109, titleEs: 'Reglas y documentos', hintEs: 'ви́за, докуме́нт, разреше́ние (permiso), анке́та; Запо́лните анке́ту' },
  { number: 110, titleEs: 'Medios y noticias', hintEs: 'но́вость, статья́, журна́л, програ́мма; Я чита́ю но́вости' },
  { number: 111, titleEs: 'Conceptos abstractos B1', hintEs: 'мы́сль, смысл, причи́на, возмо́жность, слу́чай, реше́ние; реши́ть пробле́му' },
  { number: 112, titleEs: 'Encuentros y acuerdos', hintEs: 'догова́риваться о це́не (ponerse de acuerdo), встре́ча; Он позо́вёт друзе́й' },
  { number: 113, titleEs: 'Salud III: en el médico', hintEs: 'здоро́вье (salud), боле́знь; записа́ться на приём — pedir consulta' },
  // Финальная волна 114–120
  { number: 114, titleEs: 'Estilo indirecto: «сказал, что»', hintEs: 'Он сказа́л, что прие́дет за́втра (Dijo que vendrá mañana); время не сдвигается' },
  { number: 115, titleEs: 'Impersonal: Говорят, кажется', hintEs: 'Говоря́т, что он рабо́тает здесь (Dicen que…); Мне ка́жется, что он за́нят (Me parece que…)' },
  { number: 116, titleEs: 'Opinión y acuerdo', hintEs: 'мне́ние; Я соглашу́сь с тобо́й (acepto); Я предлага́ю по́мощь (propongo); отказа́ться от' },
  { number: 117, titleEs: 'Tiempo: через + acusativo', hintEs: 'Че́рез час я позвоню́ (dentro de una hora llamaré); Я успе́ю (llegaré a tiempo)' },
  { number: 118, titleEs: 'Peticiones y explicaciones', hintEs: 'Он объясни́т (explicará); Извини́сь! (Disculpate); повтори́те, пожа́луйста' },
  { number: 119, titleEs: 'Promesas y metas', hintEs: 'це́ль (meta); Я вы́полню зада́ние (cumpliré); Она́ забо́тится о се́мье (cuida de…)' },
  { number: 120, titleEs: 'Graduación B1', hintEs: 'Поздравля́ю! (¡Felicidades!) Молоде́ц! (¡Bien hecho!) У́дачи! (¡Suerte!)' },

  // =========================================================
  // УРОВЕНЬ B2 (121–160): сослагательное, аргументация, глаголы
  // с предлогами, тематика верхнего порога, идиомы
  // =========================================================
  // Грамматическое ядро 121–130: сослагательное, догадка,
  // коннекторы, уступка, глаголы с предлогами, сроки
  { number: 121, titleEs: 'Condicional: si + pasado', hintEs: 'Если бы я знал, я бы позвонил (Si lo hubiera sabido, habría llamado); Если бы не дождь…' },
  { number: 122, titleEs: 'Cortesía II: querría', hintEs: 'Я хотел бы кофе (Querría un café); Мне бы хотелось; Не могли бы вы помочь?' },
  { number: 123, titleEs: 'Suposición sobre el pasado', hintEs: 'Он, наверное, уже ушёл (Seguramente ya se habrá ido); должно быть; видимо' },
  { number: 124, titleEs: 'Argumentación I: enumerar', hintEs: 'Во-первых… во-вторых… наконец (En primer lugar…); таким образом' },
  { number: 125, titleEs: 'No solo… sino también', hintEs: 'Он не только читает, но и пишет (No solo lee, sino que también escribe); однако; тем не менее' },
  { number: 126, titleEs: 'Concesión: aunque, a pesar de', hintEs: 'Хотя было поздно… (Aunque era tarde); Несмотря на дождь (A pesar de la lluvia); всё-таки' },
  { number: 127, titleEs: 'Verbos con preposición I', hintEs: 'Это зависит от погоды (depende del tiempo); Я сомневаюсь в этом (dudo de eso); полагаться на' },
  { number: 128, titleEs: 'Verbos con preposición II', hintEs: 'Добиваться успеха (luchar por el éxito); настаивать на своём (insistir); отказываться от' },
  { number: 129, titleEs: 'Acostumbrarse y tratar', hintEs: 'Я привык к холоду (Me acostumbré al frío); обращаться с клиентами (tratar a los clientes)' },
  { number: 130, titleEs: 'Plazos: para + fecha', hintEs: 'К пятнице я закончу отчёт (Para el viernes terminaré el informe); к концу месяца; срок' },
  // Тематическая волна 131–150
  { number: 131, titleEs: 'Carrera II', hintEs: 'повыше́ние (el ascenso); Он уволился (Renunció); окла́д, пре́мия; Его уволили (Lo despidieron)' },
  { number: 132, titleEs: 'Negocios', hintEs: 'партнёр (el socio), сделка (el trato); Он вложил деньги (Invirtió dinero); при́быль' },
  { number: 133, titleEs: 'Finanzas II', hintEs: 'вклад (el depósito), нало́г (el impuesto), ипотека (la hipoteca), ста́вка (la tasa)' },
  { number: 134, titleEs: 'Accidentes y emergencias', hintEs: 'пожа́р (el incendio); вызвать полицию (llamar a la policía); страховка (el seguro)' },
  { number: 135, titleEs: 'Política y sociedad', hintEs: 'прави́тельство (el gobierno), вы́боры (las elecciones); Я голосовал (Voté); власть' },
  { number: 136, titleEs: 'Ecología', hintEs: 'приро́да (la naturaleza), загрязне́ние (la contaminación); Защитим природу!' },
  { number: 137, titleEs: 'Estudios II: entrar en la universidad', hintEs: 'Он поступил в университет (Entró a la universidad); сдать экзамен (aprobar); стипендия' },
  { number: 138, titleEs: 'Tecnología II', hintEs: 'устройство (el dispositivo), приложение (la app); обновить (actualizar); настроить' },
  { number: 139, titleEs: 'Arte y cine', hintEs: 'выставка (la exposición), спектакль (la obra); режиссёр (el director); роман (la novela)' },
  { number: 140, titleEs: 'Deporte II', hintEs: 'трениро́вка (el entrenamiento), соревнование (la competencia); Наша команда победит!' },
  { number: 141, titleEs: 'Cocina II: recetas', hintEs: 'реце́пт (la receta); варить (hervir), запекать (hornear), смешивать (mezclar)' },
  { number: 142, titleEs: 'Ley y justicia', hintEs: 'суд (el juicio), адвокат (el abogado), свидетель (el testigo); Он виновен (Es culpable)' },
  { number: 143, titleEs: 'Documentos II', hintEs: 'заявление (la solicitud), справка (el certificado), подпись (la firma)' },
  { number: 144, titleEs: 'Verbos de valoración', hintEs: 'Я ценю твою помощь (Valoro tu ayuda); заслуживать (merecer); осуждать (condenar)' },
  { number: 145, titleEs: 'Verbos de cambio', hintEs: 'улучшать (mejorar), ухудшать (empeorar); Цены увеличиваются (Los precios aumentan)' },
  { number: 146, titleEs: 'Adjetivos II', hintEs: 'то́чный (exacto), глубо́кий (profundo), широ́кий (ancho), узкий (angosto), поле́зный (útil)' },
  { number: 147, titleEs: 'Conceptos II', hintEs: 'значе́ние (el significado), вы́года (la ventaja), недоста́ток (la desventaja)' },
  { number: 148, titleEs: 'Emociones III', hintEs: 'Я переживаю (Me preocupo); Не обижайся! (¡No te ofendas!); Мне стыдно (Me da vergüenza)' },
  { number: 149, titleEs: 'Carácter III', hintEs: 'упря́мый (terco), ще́дрый (generoso), скро́мный (modesto), эгоисти́чный (egoísta)' },
  { number: 150, titleEs: 'Sociedad III', hintEs: 'гражда́нин (el ciudadano — мн.ч. гражда́не); пра́во (el derecho), обязанность (la obligación)' },
  // Финальная волна 151–160
  { number: 151, titleEs: 'Modismos I', hintEs: 'попа́сть впросак (meter la pata); води́ть за нос (tomar el pelo); брать себя в руки' },
  { number: 152, titleEs: 'Modismos II', hintEs: 'иметь в виду (referirse a); дать слово (prometer); как рыба в воде' },
  { number: 153, titleEs: 'Gerundio ruso: -я', hintEs: 'Говоря по-русски… (Hablando ruso); Он читал, слушая музыку; Оказалось, что…' },
  { number: 154, titleEs: 'Estilo indirecto III: «ли»', hintEs: 'Он спросил, приеду ли я (Preguntó si vendría); Он обещал, что приедет' },
  { number: 155, titleEs: 'Rumor: «будто»', hintEs: 'Говорят, будто он уехал (Dicen que se fue); я́кобы (supuestamente)' },
  { number: 156, titleEs: 'Deseos: «хоть бы»', hintEs: 'Хоть бы дождь кончился! (¡Ojalá pare la lluvia!); Пусть будет так! (¡Que sea así!)' },
  { number: 157, titleEs: 'Argumentación II', hintEs: 'С одной стороны… с другой стороны (Por un lado… por otro); в целом; на самом деле' },
  { number: 158, titleEs: 'Permitir y prohibir', hintEs: 'Мне позволили войти (Me permitieron entrar); Запрещено курить (Prohibido fumar)' },
  { number: 159, titleEs: 'Logros', hintEs: 'Он достиг цели (Alcanzó la meta); заслужить доверие (merecer la confianza); результат' },
  { number: 160, titleEs: 'Graduación B2', hintEs: 'С выпускным! (¡Feliz graduación!) Держу кулаки! (¡Cruzo los dedos!) Успехов! (¡Éxitos!)' },
]

/** Метаданные урока по номеру */
export function getLesson(number: number): Lesson | undefined {
  return LESSONS.find((l) => l.number === number)
}

// ============================================================
// Уровни: A1 — уроки 1–14 (база, настоящее время), A2 — уроки 15–84
// (прошедшее время, сравнения, здоровье, транспорт, одежда, числа,
// императив, условное «бы», три прошедших). Границы B1/B2 — план
// наполнения: волны контента русско-испанского курса (зеркало каркаса
// уровней vamos ab8196d; контент добавляется волнами, каркас держит
// структуру заранее). Уровни старше A1 скрыты переключателем на
// странице уроков (settings.level): пока уровень не включён, его уроки
// и слова не показываются и не попадают в практику. Уровень без
// контента (lessonsOfLevel пуст) неактивен в переключателе и нигде
// не запирает материал — levelMaxLesson даёт границу всего курса.
// ============================================================

/** Идентификатор уровня */
export type LevelId = 'a1' | 'a2' | 'b1' | 'b2'

/** Все уровни в порядке изучения */
export const LEVELS = ['a1', 'a2', 'b1', 'b2'] as const

/** Порядок уровня — для сравнений «выше/ниже» (гейты, фильтры) */
export const LEVEL_ORDER: Record<LevelId, number> = { a1: 1, a2: 2, b1: 3, b2: 4 }

/** Верхний уровень курса (кумулятивные счётчики по умолчанию) */
export const TOP_LEVEL = LEVELS[LEVELS.length - 1]

/** Последний урок уровня A1 (A2 начинается с урока 15) */
export const A1_LAST_LESSON = 14

/** Последний урок уровня A2 (B1 начнётся с урока 85) */
export const A2_LAST_LESSON = 84

/** Границы наполнения B1/B2 (волны контента: уроки 85–120, 121–160) */
export const B1_LAST_LESSON = 120
export const B2_LAST_LESSON = 160

const LEVEL_LAST_LESSON: Record<LevelId, number> = {
  a1: A1_LAST_LESSON,
  a2: A2_LAST_LESSON,
  b1: B1_LAST_LESSON,
  b2: B2_LAST_LESSON,
}

/** Уровень урока по номеру */
export function lessonLevel(number: number): LevelId {
  if (number <= A1_LAST_LESSON) return 'a1'
  if (number <= A2_LAST_LESSON) return 'a2'
  if (number <= B1_LAST_LESSON) return 'b1'
  return 'b2'
}

/** Уроки конкретного уровня в порядке изучения */
export function lessonsOfLevel(level: LevelId): Lesson[] {
  return LESSONS.filter((l) => lessonLevel(l.number) === level)
}

/** Есть ли у уровня уроки (пустой уровень неактивен в переключателе) */
export function hasLessons(level: LevelId): boolean {
  return lessonsOfLevel(level).length > 0
}

/** Верхняя граница номеров уроков для уровня (для гейтов практики).
 *  Пустой уровень (контент ещё не добавлен) даёт границу всего курса —
 *  гейты не запирают материал раньше времени. */
export function levelMaxLesson(level: LevelId): number {
  return Math.min(LEVEL_LAST_LESSON[level], LESSONS.length)
}

/** Номер входит в диапазон «до уровня включительно» (кумулятивно) */
export function isLevelOrEarlier(number: number, level: LevelId): boolean {
  return LEVEL_ORDER[lessonLevel(number)] <= LEVEL_ORDER[level]
}

/** Слова, отсортированные по урокам и исходному порядку словаря */
export function wordsOrderedByLesson(words: Word[]): Word[] {
  return [...words].sort((x, y) => x.lesson - y.lesson)
}
