// ============================================================
// shared/data/curriculum.ts — порядок изучения слов.
//
// Курс «Русский для испаноговоорящих» (Куба): сначала приветствия
// и местоимения (сразу можно здороваться и спрашивать), затем
// семья и «у меня есть» (первый живой шаблон), еда и числа
// (заказ и возраст), места и глаголы (куда иду и что делаю).
// Этот файл — единственный источник порядка уроков: index.ts
// назначает словам lesson по этим спискам и проверяет полноту.
// ============================================================

/** Слова каждого урока, в порядке изучения (индекс + 1 = номер урока) */
export const LESSON_WORDS: string[][] = [
  // 1. Приветствия и вежливость: привет, спасибо, да/нет
  [
    'ph-privet', 'ph-zdravstvuyte', 'ph-dobroe-utro', 'ph-dobryy-den', 'ph-dobryy-vecher',
    'ph-do-svidaniya', 'ph-poka', 'ph-spasibo', 'ph-pozhaluysta', 'ph-izvinite', 'ph-kak-dela',
    'conj-da', 'adv-net',
  ],
  // 2. Я и ты: местоимения + первые вопросы + место (здесь/там)
  [
    'p-ya', 'p-ty', 'p-on', 'p-ona', 'p-my', 'p-vy', 'p-oni',
    'qw-kto', 'qw-chto', 'qw-gde', 'qw-kak',
    'adv-zdes', 'adv-tam', 'adv-seychas', 'qw-kakoy',
  ],
  // 3. Семья и «мой/твой»: первый падежный шаблон «у меня есть»
  [
    'n-semya', 'n-mama', 'n-papa', 'n-mat', 'n-otets', 'n-brat', 'n-sestra',
    'n-syn', 'n-doch', 'n-zhena', 'n-muzh', 'n-rebenok', 'n-drug', 'n-podruga',
    'det-moy', 'det-tvoy', 'det-nash', 'det-etot',
  ],
  // 4. Люди и профессии: я студент, она врач
  [
    'n-chelovek', 'n-muzhchina', 'n-zhenshchina', 'n-student', 'n-studentka',
    'n-vrach', 'n-uchitel', 'n-uchitelnitsa',
    'n-kubinets', 'n-kubinka', 'n-russkiy', 'n-russkaya',
  ],
  // 5. Еда и напитки: я хочу кофе, я ем хлеб
  [
    'n-khleb', 'n-voda', 'n-moloko', 'n-kofe', 'n-chay', 'n-sakhar', 'n-sol',
    'n-sup', 'n-myaso', 'n-ryba', 'n-syr', 'n-yaytso', 'n-yabloko', 'n-frukt',
    'n-ris', 'n-kuritsa', 'n-maslo',
  ],
  // 6. Числа 1–10 и «сколько»: мне пять лет
  [
    'num-odin', 'num-dva', 'num-tri', 'num-chetyre', 'num-pyat', 'num-shest',
    'num-sem', 'num-vosem', 'num-devyat', 'num-desyat', 'qw-skolko',
  ],
  // 7. Места в городе + предлоги: я иду в магазин, живу в Гаване
  [
    'n-dom', 'n-rabota', 'n-shkola', 'n-magazin', 'n-restoran', 'n-gorod',
    'n-ulitsa', 'n-park', 'n-bolnitsa', 'n-kafe',
    'prep-v', 'prep-na', 'prep-u', 'prep-s', 'prep-bez',
    // слитые формы «с + местоимение»: Я иду с тобой — Voy contigo
    // (испанское conmigo/contigo — тоже одно слово)
    'p-somnoy', 'p-stoboy',
    'conj-i', 'conj-no', 'conj-a', 'conj-ili',
  ],
  // 8. Глаголы I: работать, жить, читать — настоящее время
  [
    'v-rabotat', 'v-zhit', 'v-chitat', 'v-pisat', 'v-govorit', 'v-znat',
    'v-delat', 'v-dumat', 'v-slushat', 'v-smotret', 'v-idti', 'v-ekhat',
    'v-est', 'v-pit', 'qw-kogda', 'qw-pochemu',
  ],
  // 9. Прилагательные: большой, вкусный — согласование в роде
  [
    'a-bolshoy', 'a-malenkiy', 'a-novyy', 'a-staryy', 'a-krasivyy',
    'a-khoroshiy', 'a-plohoy', 'a-vkusnyy', 'a-dorogoy', 'a-deshevy',
  ],
  // 10. Время: сегодня, завтра, час — «Сейчас день»
  [
    'n-vremya', 'n-den', 'n-noch', 'n-utro', 'n-vecher', 'n-nedelya',
    'n-mesyats', 'n-chas', 'n-minuta', 'n-god', 'n-zhizn',
    'adv-segodnya', 'adv-zavtra', 'adv-vchera', 'adv-nazad',
  ],
  // 11. Хотеть и мочь: я хочу читать, можно? нужно?
  [
    'v-khotet', 'v-moch', 'v-davat',
    'adv-nuzhno', 'adv-mozhno',
    'ph-ya-ne-ponimayu', 'ph-govorite-medlennee',
    'adv-medlennee', 'adv-bystree', 'adv-gromche', 'adv-tishe',
  ],
  // 12. Погода: сегодня холодно, идёт дождь
  [
    'n-pogoda', 'adv-kholodno', 'adv-zharko', 'adv-teplo',
    'n-solntse', 'n-dozhd', 'n-sneg', 'n-veter',
    'adv-oblahno', 'adv-yasno',
  ],
  // 13. Вещи, деньги и хобби: мне нравится музыка
  [
    'n-kniga', 'n-muzyka', 'n-kino', 'n-futbol', 'n-sport', 'n-pesnya',
    'n-telefon', 'n-kompyuter', 'n-dengi', 'n-peso', 'n-rubli',
    'v-liubit', 'v-nravitsya',
  ],
  // 14. В кафе и магазине: дайте пожалуйста кофе, счёт, сколько стоит;
  // вежливый императив «вы» (смотрите, слушайте) и бытовые просьбы
  // (положите, включите, выключите)
  // + вежливые формулы P4: «Мне бы кофе» (me gustaría) и
  // «Вы не могли бы мне помочь» (¿Podría ayudarme?)
  [
    'n-menu', 'n-schet', 'n-chashka', 'n-stakan', 'n-sumka',
    'v-platit', 'v-pokupat', 'prep-za',
    'ph-dayte', 'ph-skolko-stoit', 'ph-schet-please', 'ph-u-vas-est',
    'ph-polozhite', 'ph-vkliuchite', 'ph-vykliuchite',
    'ph-mne-by', 'ph-vy-ne-mogli-by', 'v-zakazyvat',
  ],

  // ============================================================
  // УРОВЕНЬ A2 (уроки 15–22) — включается переключателем «A2»
  // на странице уроков. Прошедшее время, сравнения, тело и
  // здоровье, транспорт, одежда, большие числа.
  // ============================================================

  // 15. Прошедшее I: вчера работал + маркеры времени (вчера, вчера
  // вечером, на прошлой неделе, в прошлом месяце, в прошлом году)
  [
    'adv-vchera-vecherom', 'adv-na-proshloy-nedele', 'adv-v-proshlom-mesyatse', 'adv-v-proshlom-godu',
    'v-gulyat', 'v-otdykhat',
  ],
  // 16. Прошедшее II: купил хлеб, читал книгу — новые обычные глаголы
  [
    'v-gotovit', 'v-ubirat', 'v-tancevat', 'v-pet',
    'v-begat', 'v-plavat', 'v-vyigryvat', 'v-terjat',
  ],
  // 17. Прошедшее III: играл, принёс, слышал + задание, игра, помощь
  [
    'v-igrat', 'v-prinosit', 'v-slyshat', 'n-zadanie', 'n-igra', 'n-pomoshch',
  ],
  // 18. Сравнения: дороже/дешевле + лучше/хуже + короткий…слабый
  [
    'adv-luchshe', 'adv-huzhe', 'a-korotkiy', 'a-dlinnyy', 'a-silnyy', 'a-slabyy',
  ],
  // 19. Тело и здоровье: у меня болит голова / болят глаза
  [
    'n-golova', 'n-gorlo', 'n-zhivot', 'n-spina', 'n-glaz', 'n-ruka',
    'n-noga', 'n-zub', 'n-stupnya', 'n-bol', 'n-zhar', 'n-lekarstvo',
    'n-apteka', 'n-stomatolog',
  ],
  // 20. Транспорт и поездки: я еду на автобусе; билет, вокзал, аэропорт
  [
    'n-avtobus', 'n-poezd', 'n-samolet', 'n-velosiped', 'n-mototsikl',
    'n-bilet', 'n-vokzal', 'n-aeroport', 'v-puthestvovat',
  ],
  // 21. Одежда: покупаю штаны, примеряю футболку
  [
    'n-futbolka', 'n-shtany', 'n-platye', 'n-kurtka', 'n-palto',
    'n-shlyapa', 'n-razmer', 'v-primeryat',
  ],
  // 22. Большие числа и цены: двести…тысяча; сколько стоил билет
  [
    'v-stoit',
    'num-dvesti', 'num-trista', 'num-chetyresta', 'num-pyatsot',
    'num-shestsot', 'num-semsot', 'num-vosemsot', 'num-devyatsot', 'num-tysyacha',
  ],

  // ============================================================
  // УРОВЕНЬ A2, ВОЛНА 2 (уроки 23–25) — возвратные глаголы
  // (мой день), прошедшее привычное (imperfecto), будущее время.
  // Русская грамматика строится на глаголах прошлых уроков,
  // новые слова — возвратные глаголы и маркеры времени.
  // ============================================================

  // 23. Мой день: возвратные глаголы — Я встаю в семь, Утром я моюсь,
  // Во сколько ты встаёшь?
  [
    'v-vstavat', 'v-prosypatsya', 'v-myt', 'v-britsya', 'v-krasitsya', 'v-lozhitsya',
    'adv-utrom', 'adv-dnyom', 'adv-vecherom',
  ],
  // 24. Прошедшее привычное (imperfecto): Раньше я работал, Обычно я читал книгу
  // — испанские маркеры antes/normalmente/todos los días → -aba/-ía
  [
    'adv-ranshe', 'adv-obychno', 'adv-kazhdyy-den',
  ],
  // 25. Будущее: Завтра я буду работать, Сегодня вечером я куплю хлеб —
  // испанский futuro simple (trabajaré, tendré, haré)
  [
    'adv-segodnya-vecherom', 'adv-skoro',
  ],

  // ============================================================
  // УРОВЕНЬ A2, ВОЛНА 3 (уроки 26–41): расширение словаря до
  // полного покрытия A1–A2 (зеркало vamos). Грамматика изучена —
  // новые слова сразу работают во всех временах и шаблонах.
  // ============================================================

  // 26. Семья II: бабушка и дедушка, дяди и тёти, внуки
  ['n-abuelo', 'n-abuela', 'n-tio', 'n-tia', 'n-primo', 'n-sobrino', 'n-sobrina', 'n-nieto', 'n-nieta', 'n-padres', 'n-pareja'],
  // 27. Животные и птицы: У меня есть собака, Я вижу кота, петух поёт
  ['n-perro', 'n-gato', 'n-pajaro', 'n-caballo', 'n-vaca', 'n-cerdo', 'n-oso', 'n-leon', 'n-raton', 'n-serpiente',
   'n-petukh', 'n-utka', 'n-golub', 'n-popugay', 'n-koza', 'n-yashcheritsa'],
  // 28. Природа: Я еду к морю, Лес большой
  ['n-arbol', 'n-flor', 'n-mar', 'n-montana', 'n-rio', 'n-lago', 'n-bosque', 'n-cielo', 'n-luna', 'n-estrella', 'n-campo'],
  // 29. Еда II: фрукты, овощи, приёмы пищи — Мне нравится мороженое
  ['n-naranja', 'n-limon', 'n-fresa', 'n-papa-rus', 'n-cebolla', 'n-zanahoria', 'n-pastel', 'n-helado', 'n-chocolate', 'n-jugo-rus', 'n-jamon', 'n-salchicha', 'n-desayuno', 'n-almuerzo', 'n-cena-rus'],
  // 30. Дом и кухня: посуда и техника — Кухня чистая
  ['n-sala', 'n-jardin', 'n-pared', 'n-nevera', 'n-plato', 'n-tenedor', 'n-cuchara', 'n-cuchillo', 'n-toalla', 'n-jabon', 'n-espejo', 'n-lampara'],
  // 31. Город II и направления: Поверните направо, Идите прямо
  ['n-museo', 'n-iglesia', 'n-biblioteca', 'n-oficina', 'n-plaza', 'n-supermercado', 'n-bar', 'n-teatro', 'n-esquina', 'n-semaforo', 'adv-derecha', 'adv-izquierda', 'adv-recto'],
  // 32. Профессии II: Повар работает здесь
  ['n-cocinero', 'n-camarero', 'n-policia', 'n-ingeniero', 'n-enfermera', 'n-vendedor', 'n-taxista', 'n-conductor', 'n-jefe'],
  // 33. Тело II: У меня болит горло уже есть — рот, нос, лицо
  ['n-boca', 'n-nariz', 'n-oreja', 'n-pelo-rus', 'n-cara-rus', 'n-dedo-rus', 'n-hombro', 'n-rodilla', 'n-cuello', 'n-corazon-rus'],
  // 34. Транспорт II и поездки: такси, чемодан, паспорт
  ['n-taxi', 'n-metro-rus', 'n-barco', 'n-maleta', 'n-mapa', 'n-pasaporte', 'n-chofer'],
  // 35. Одежда II: юбка, носки, очки
  ['n-falda', 'n-blusa', 'n-sueter', 'n-calcetines', 'n-cinturon', 'n-botas', 'n-pijama', 'n-lentes-rus', 'n-bufanda'],
  // 36. Спорт и отдых: концерт, вечеринка, прогулка
  ['n-partido', 'n-equipo', 'n-concierto', 'n-fiesta', 'n-baile', 'n-guitarra', 'n-paseo', 'n-vacaciones', 'n-juguete'],
  // 37. Эмоции и характер: Он злой, Она умная
  ['a-zloy', 'a-nervioso-rus', 'a-aburrido-rus', 'a-simpatico-rus', 'a-serio-rus', 'a-inteligente-rus', 'a-tonto', 'a-gordo-rus', 'a-delgado-rus', 'a-lleno-rus', 'a-vacio-rus', 'a-abierto-rus', 'a-cerrado-rus', 'a-peligroso'],
  // 38. Глаголы II: спрашивать, отвечать, учить, рисовать
  ['v-preguntar', 'v-responder', 'v-vender-rus', 'v-gastar', 'v-reir-rus', 'v-lavar', 'v-cepillar-rus', 'v-visitar', 'v-olvidar', 'v-ensenar-rus', 'v-dibujar', 'v-cambiar', 'v-llorar', 'v-gritar'],
  // 39. Школа и работа: тетрадь, экзамен, зарплата
  ['n-cuaderno', 'n-mochila', 'n-clase-rus', 'n-examen', 'n-universidad', 'n-empresa', 'n-sueldo', 'n-colega', 'n-precio', 'n-internet', 'n-mensaje', 'n-televisor'],
  // 40. Порядковые: первый, второй, последний
  ['a-primero-rus', 'a-segundo-rus', 'a-tercero-rus', 'a-ultimo-rus'],
  // 41. Страны и национальности: Я из России
  ['n-pais', 'n-rusia', 'n-moscu', 'n-espana', 'n-mexico', 'n-america', 'n-rusia-nac', 'n-espanol-nac', 'n-mexicano', 'n-americano'],

  // ============================================================
  // УРОВЕНЬ A2, ВОЛНА 4 (уроки 42–51): добивание A1–A2 до
  // полного покрытия CEFR (зеркало волн 3 vamos). Грамматика
  // изучена — новая лексика работает во всех временах и шаблонах.
  // ============================================================

  // 42. Цвета II: серый, коричневый, розовый — Афишка серая
  ['a-gris', 'a-marron', 'a-rosa', 'a-naranja', 'a-morado'],
  // 43. Здоровье II: У меня кашель, Мне нужен рецепт
  ['n-resfriado', 'n-gripe', 'n-tos', 'n-pastilla', 'n-receta', 'n-cita', 'n-piel', 'n-labio'],
  // 44. Дом II и посуда II: Кухня чистая, Диван удобный, Полотенце мокрое
  ['a-comodo', 'a-seco', 'a-mojado', 'a-pesado', 'a-ligero', 'n-suelo', 'n-estufa', 'n-sofa', 'n-alfombra', 'n-escalera'],
  // 45. Город III, работа и деньги II: Завод далеко, Совещение в понедельник
  ['n-fabrica', 'n-correo', 'n-puente', 'n-gasolinera', 'n-reunion', 'n-moneda', 'n-tarjeta'],
  // 46. Еда III: Мне нравится салат, Я ем фасоль — нут и чечевица бодеги,
  // мороженое уже в уроке 29
  ['n-ensalada', 'n-pimiento', 'n-galleta', 'n-maiz', 'n-frijol',
   'n-nut', 'n-chechevitsa', 'n-konfeta', 'n-myod', 'n-gazirovka', 'n-kokteyl'],
  // 47. Животные II и природа II: У меня есть кролик, Остров далеко
  ['n-oveja', 'n-tortuga', 'n-mono', 'n-conejo', 'n-lobo', 'n-planta', 'n-isla'],
  // 48. Глаголы III: Я вожу машину, Он обнимает сына, Я арендую дом
  ['v-manejar', 'v-odiar', 'v-sonreir', 'v-besar', 'v-abrazar', 'v-entrar', 'v-servir', 'v-alquilar', 'v-regresar', 'v-invitar', 'v-ofrecer'],
  // 49. Транспорт III и связь: Я еду на машине, Я слушаю радио
  ['n-mashina', 'n-vuelo', 'n-radio', 'n-video', 'n-piano', 'n-camara'],
  // 50. Наречия места: Кошка наверху, Рядом магазин
  ['adv-quizas', 'adv-arriba', 'adv-abajo', 'adv-delante', 'adv-detras', 'adv-enfrente', 'adv-cerca'],
  // 51. Люди, одежда и misc: Юрист работает здесь, Сапоги новые, Он женат
  ['a-sorprendido', 'a-enamorado', 'a-antipatico', 'a-casado', 'a-soltero', 'n-abogado', 'n-empleado', 'n-peluquero', 'n-chica', 'n-leccion', 'n-bota', 'n-guante', 'n-boton', 'n-nacionalidad', 'num-millon', 'n-mitad'],
  // 52. Абстрактные понятия: Я знаю ответ, У меня есть идея
  ['n-mundo', 'n-amor', 'n-problema', 'n-pregunta', 'n-respuesta', 'n-palabra', 'n-nombre', 'n-cosa', 'n-lugar', 'n-parte', 'n-manera', 'n-razon', 'n-verdad', 'n-idea', 'n-historia'],
  // 53. Дом и мебель: Стол в комнате, Дверь открыта
  ['n-komnata', 'n-kuhnya', 'n-stol', 'n-stul', 'n-dver', 'n-okno', 'n-krovat', 'n-vannaya'],
  // 54. Вещи I и II: Где мой ключ? Часы новые
  ['n-kluch', 'n-chasy', 'n-odezhda', 'n-rubashka', 'n-botinok', 'n-podarok', 'n-pismo', 'n-bumaga', 'n-karandash', 'n-ruchka', 'n-foto', 'n-film'],

  // ============================================================
  // УРОВЕНЬ A2, ВОЛНА 4, ПРОДОЛЖЕНИЕ (уроки 55–60): «то, что нужно
  // говорить на Кубе» — насекомые, фрукты и viandas, морская еда,
  // посуда, покупки.
  // ============================================================

  // 55. Насекомые: комар кусает, таракан бегает — repelente!
  ['n-mukha', 'n-komar', 'n-pchela', 'n-babochka', 'n-pauk', 'n-muravey', 'n-tarakan'],
  // 56. Фрукты Кубы: mango, piña, papaya (lechosa), mamey — ¡Está dulce!
  ['n-mango', 'n-ananas', 'n-papaya', 'n-guava', 'n-mamey', 'n-avokado', 'n-arbuz', 'n-vinograd'],
  // 57. Рыба и морепродукты: langosta — главное блюдо кубинских ресторанов
  ['n-langust', 'n-krevetka', 'n-krab', 'n-osminog', 'n-kalmar', 'n-ulitka', 'n-moreprodukty', 'n-tunets', 'n-sardina'],
  // 58. Овощи и viandas: юка/маланга/батат — гарниры Кубы;
  // чеснок — база софрито (лук и перец — уроки 29, 46)
  ['n-chesnok', 'n-kapusta', 'n-ogurets', 'n-tykva', 'n-yuka', 'n-malanga', 'n-batat'],
  // 59. Посуда и кухня: la olla a presión — сердце кубинской кухни
  ['n-kastryulya', 'n-skovoroda', 'n-durshlag', 'n-butylka', 'n-kuvshin', 'n-bokal', 'n-salfetka', 'n-stupka'],
  // 60. За покупками на Кубе: бодега по карточкам (la libreta), агрорынок;
  // меры рынка — media libra de carne, una docena de huevos
  ['n-bodega', 'n-pekarnya', 'n-agrorynok', 'n-duzhina', 'n-funt', 'n-kilogramm'],

  // ============================================================
  // УРОВЕНЬ A2, ВОЛНА 5 (уроки 61–75, P4): точечные дополнения
  // A2 — наречия частотности, времена года, глаголы IV/V,
  // прилагательные III, праздники, русская еда, дом II, деньги II,
  // профессии III, транспорт, техника, внешность, тело III.
  // Грамматика изучена — новые слова работают во всех шаблонах.
  // ============================================================

  // 61. Наречия времени и частотности: Я часто читаю,
  // Я никогда не курю; «уже» — для прошедшего; манера (волна 7):
  // Я говорю медленно — зеркало despacio/rápido vamos
  ['adv-davno', 'adv-nedavno', 'adv-chasto', 'adv-redko',
   'adv-vsegda', 'adv-nikogda', 'adv-inogda', 'adv-uzhe',
   'adv-medlenno', 'adv-bystro', 'adv-gromko', 'adv-tikho',
   'adv-khorosho', 'adv-plokho', 'adv-vmeste', 'adv-eshchyo'],
  // 62. Времена года: Летом жарко, Зимой идёт снег
  ['n-leto', 'n-zima', 'n-vesna', 'n-osen',
   'a-teplyy', 'a-prohladnyy', 'a-dozhdlivyy', 'a-snezhnyy'],
  // 63. Глаголы IV: Я умею готовить, Я звоню маме, Помогите мне
  ['v-umet', 'v-probovat', 'v-vybirat', 'v-pomogat', 'v-zvonit',
   'v-zakryvat', 'v-otkryvat', 'v-brat', 'v-nosit', 'v-stavit',
   'v-nadeyatsya', 'v-bojatsya'],
  // 64. Прилагательные III: Моя комната чистая, Он больной, Это важно
  ['a-chistyy', 'a-gryaznyy', 'a-svobodnyy', 'a-zanyatyy',
   'a-zdorovyy', 'a-bolnoy', 'a-vazhnyy', 'a-izvestnyy',
   'a-gromkiy', 'a-tikhiy', 'a-shirokiy', 'a-uzkiy'],
  // 65. Определители и город: Мне нужен другой адрес, Где здесь банк?
  ['a-kazhdyy', 'a-drugoy', 'a-samyy', 'a-takoy',
   'n-gostinitsa', 'n-adres', 'n-bank', 'n-bankomat'],
  // 66. Праздники: С Новым годом! С днём рождения! Я желаю тебе счастья
  ['n-prazdnik', 'n-den-rozhdeniya', 'n-novyy-god', 'n-svecha', 'n-schastye',
   'v-pozdravlyat', 'v-zhelat'],
  // 67. Русская еда: Мне нравится борщ, Это блины со сгущёнкой
  ['n-blin', 'n-borsch', 'n-kasha', 'n-varenye', 'n-tvorog', 'n-smetana',
   'n-kefir', 'n-grechka', 'n-lapsha', 'n-pelmeni', 'n-ikra', 'n-sguschyonka'],
  // 68. Дом II: Занавеска новая, Замок на двери
  ['n-zanaveska', 'n-podushka', 'n-odeyalo', 'n-shkaf', 'n-veshalka',
   'n-rozetka', 'n-potolok', 'n-koridor', 'n-balkon', 'n-zamok'],
  // 69. Магазин и деньги II: У меня нет наличных, Где сдача?
  ['n-koshelek', 'n-sdacha', 'n-chek', 'n-skidka', 'n-kassa', 'n-paket',
   'n-nalichnye', 'v-ahorrar'],
  // 70. Профессии III: Это программист, Мне нужен электрик
  ['n-voditel', 'n-programmist', 'n-elektrik', 'n-mehanik', 'n-santehnik',
   'n-stroitel', 'n-ohrannik', 'n-buhgalter', 'n-kurjer'],
  // 71. Транспорт и дорога: На маршрутке быстрее, Светофор на перекрёстке
  ['n-trolleybus', 'n-tramvay', 'n-marshrutka', 'n-perekryostok',
   'n-peshehod', 'n-shosse', 'n-probka', 'n-avariya'],
  // 72. Техника и связь: У меня есть наушники, Экран большой
  ['n-zvonok', 'n-zaryadka', 'n-naushniki', 'n-ekran', 'n-klaviatura', 'n-mysh'],
  // 73. Внешность и характер II: Он молодой, Она весёлая
  ['a-vysokyy', 'a-nizkiy', 'a-molodoy', 'a-sedoy', 'a-veselyy',
   'a-skromnyy', 'a-modnyy'],
  // 74. Тело III: Лоб, язык, ноготь — У меня болит кость
  ['n-sheka', 'n-lob', 'n-yazyk', 'n-nogot', 'n-kost', 'n-myshca', 'n-legkie'],
  // 75. Домашние дела и глаголы V: Я глажу рубашку, Он обещает помочь
  ['v-gladit', 'v-stirat', 'v-veshat', 'v-podmetat', 'v-polivat',
   'v-shit', 'v-vyazat', 'v-pokazyvat', 'v-nahodit', 'v-pryat',
   'v-brosat', 'v-obeschatsya', 'v-sovetovat', 'v-zakanchivat'],

  // ============================================================
  // УРОВЕНЬ A2, ВОЛНА 6 (уроки 76–77, P4): календарь — дни недели
  // и месяцы (планы, расписание, «Мой день рождения в мае»),
  // погода числом («Сегодня пять градусов»). Плюс «тоже» и
  // «должен» — добор модальности урока 11.
  // ============================================================

  // 76. Дни недели: В понедельник я работаю, По вторникам — нет;
  // Я тоже, Я должен
  ['n-ponedelnik', 'n-vtornik', 'n-sreda', 'n-chetverg', 'n-pyatnitsa',
   'n-subbota', 'n-voskresenye', 'adv-tozhe', 'adv-dolzhen'],
  // 77. Месяцы и погода числом: Мой день рождения в мае;
  // Сегодня пять градусов
  ['n-yanvar', 'n-fevral', 'n-mart', 'n-aprel', 'n-may', 'n-iyun',
   'n-iyul', 'n-avgust', 'n-sentyabr', 'n-oktyabr', 'n-noyabr', 'n-dekabr',
   'n-gradus'],

  // ============================================================
  // УРОВЕНЬ A2, ВОЛНА 7б (урок 78): языки и мета-фразы
  // («Я говорю по-испански», «Я изучаю русский») и состояния
  // («Я усталый» — estar). Закрытие остатка паритета с vamos
  // =====================================================

  // 78. Языки и состояния: Я говорю по-испански, Я изучаю русский,
  // Я усталый, Скажи мне правду, Дай мне кофе, Я заказываю меню
  ['adv-po-ispanski', 'adv-po-russki',
   'n-ispanskiy-yazyk', 'n-russkiy-yazyk',
   'v-izuchat', 'v-skazat',
   'a-ustalyy', 'a-golodnyy'],
  // УРОВЕНЬ A2, ГРАММАТИЧЕСКАЯ ВОЛНА 8 (урок 79): контраст двух
  // прошедших в одной фразе (зеркало урока 75 vamos). Фон —
  // несовершенный вид («работал», imperfecto в глоссе), эпизод —
  // совершенный («приехала», indefinido): самая частая ошибка
  // испаноговорящих — одно прошедшее на оба действия. Новые
  // слова: союзы фона, маркеры и 4 совершенных глагола-эпизода
  // (приехать/прийти/выйти/вернуться — первые perf-глаголы курса).
  // ============================================================

  // 79. Два прошедших: фон + эпизод — Пока я работал, она приехала;
  // В детстве я играл (несовершенный), вчера играл (эпизод);
  // Раньше…, теперь…
  ['c-poka', 'c-kogda', 'adv-v-detstve', 'adv-teper',
   'v-priehat', 'v-pridti', 'v-vyiti', 'v-vernutsya'],

  // ============================================================
  // УРОВЕНЬ A2, ГРАММАТИЧЕСКАЯ ВОЛНА 9 (уроки 80–84): зеркала
  // уроков 76–80 vamos. 80 — чередование согласных: писать→пишу,
  // платить→плачу уже известны — урок собирает их в ПРАВИЛО и
  // добавляет ходить (д→ж) и беречь (г→ж); испанский глосс несёт
  // «правило сапога» (prefiero, almuerzo). 81 — условное наклонение
  // «бы» (зеркало condicional) на новых совершенных глаголах.
  // 82 — запреты («не» + императив) и «давай». 83 — приглашение
  // с направлением. 84 — три прошедших: маркер решает время.
  // ============================================================

  // 80. Чередование согласных: писать — пишу (с→ш), ходить — хожу
  // (д→ж), беречь — берег(у́)… берегут (г→ж); предпочитать
  // (prefiero) и обедать (almuerzo) — пара к стем-изменениям
  ['v-predpochitat', 'v-hodit', 'v-obedat', 'v-berech'],

  // 81. Условное наклонение «бы»: Мне хотелось бы отдохнуть
  // (Me gustaría descansar), Не мог бы ты мне помочь? (¿Podrías
  // ayudarme?), Тебе следовало бы отдохнуть (Deberías descansar) —
  // на новых совершенных глаголах помочь/отдохнуть/поехать/посмотреть
  ['v-pomoch', 'v-otdochnut', 'v-poehat', 'v-posmotret'],

  // 82. Запреты и «давай»: Не говори так быстро! Не кричи так!
  // (No hables tan rápido; no hables — «наоборот») + Давай петь!
  // (Vamos a cantar); так (así), давай (vamos a)
  ['adv-tak', 'ph-davai'],

  // 83. Приглашение с направлением: Давай в кино! Давай на площадь!
  // Давай домой! (Vamos al cine — a+el=al в глоссе); вежливый
  // запрет на «вы»: Не говорите так быстро, пожалуйста;
  // центр (el centro)
  ['n-centr'],

  // 84. Три прошедших — выбор по маркеру: На этой неделе я отдыхал
  // (esta semana → he descansado), вчера работал (ayer → trabajé);
  // Я ещё не ел (Todavía no he comido); на днях (el otro día —
  // закрытый период → indefinido)
  ['adv-na-etoy-nedele', 'adv-na-dnyah'],

  // ============================================================
  // УРОВЕНЬ B1 (уроки 85–120): глаголы движения, видовые пары,
  // падежные конструкции, сложные предложения и пороговая лексика.
  // Грамматическая волна 85–96 — русская специфика (вместо
  // испанского subjuntivo: движение и виды), тематическая волна
  // 97–113, финальная 114–120 (косвенная речь, безличные, мнение).
  // ============================================================

  // 85. Движение I: идти/ходить — однократно vs регулярно (a pie);
  // пойти — совершенный «пойду» (iré), пешком
  ['v-poyti', 'adv-peshkom'],
  // 86. Движение II: ехать/ездить — en vehículo, однократно/регулярно;
  // приезжать — несовершенная пара к приехать (79)
  ['v-ezdit', 'v-priezzhat'],
  // 87. Движение III: приставка у- — направление ОТ: ушёл/уехал
  // (irse de); уходить — несовершенная пара
  ['v-uyti', 'v-uhodit', 'v-uehat'],
  // 88. Движение IV: приставка за- — «заглянуть» по пути: зайти
  // к врачу, заехать за другом; войти — пара к входить (48)
  ['v-zayti', 'v-zaehat', 'v-voiti'],
  // 89. Виды I: пары «делал → сделал» — завершённое действие:
  // уже сделал, прочитал, написал (hice, leí, escribí)
  ['v-sdelat', 'v-prochitat', 'v-napisat'],
  // 90. Виды II: будущее совершенного — «завтра куплю» (compraré)
  // против «буду покупать» (ir a comprar): купить, получить
  ['v-kupit', 'v-poluchit'],
  // 91. Количество: много/мало/несколько + родительный (мн. у счётных)
  ['adv-mnogo', 'adv-malo', 'adv-neskolko'],
  // 92. Стать + творительный: «Он хочет стать врачом» (quiere ser médico)
  ['v-stat'],
  // 93. Планы: собираться + инфинитив («собираюсь поехать» — pienso ir);
  // позвонить — совершенная пара к звонить (63)
  ['v-sobiratsya', 'v-pozvonit'],
  // 94. Причина и следствие: потому что / поэтому
  ['c-potomu-chto', 'adv-poetomu'],
  // 95. Цели: чтобы + инфинитив (para + infinitivo)
  ['c-chtoby'],
  // 96. Условие: если + будущее («Если пойдёт дождь, я останусь
  // дома» — Si llueve, me quedaré en casa); дома (наречие)
  ['c-esli', 'v-ostatsya', 'adv-doma'],
  // 97. Числа 11–19: возраст и цены, после «много/сколько» — родительный
  ['num-odinnadtsat', 'num-dvenadtsat', 'num-trinadtsat', 'num-chetyrnadtsat',
   'num-pyatnadtsat', 'num-shestnadtsat', 'num-semnadtsat', 'num-vosemnadtsat',
   'num-devyatnadtsat'],
  // 98. Работа и собеседование: резюме, вакансия, собеседование, опыт,
  // должность; устроиться на работу
  ['n-rezyume', 'n-vakansiya', 'n-sobesedovanie', 'n-opyt', 'n-dolzhnost', 'v-ustroitsya'],
  // 99. Профессии и документы работы: переводчик, договор, клиент;
  // подписать договор
  ['n-perevodchik', 'n-dogovor', 'n-klient', 'v-podpisat'],
  // 100. Квартира и соседи: квартира, сосед, этаж, лифт, аренда
  // (снимать — арендовать, урок 48)
  ['n-kvartira', 'n-sosed', 'n-ehtazh', 'n-lift', 'n-arenda'],
  // 101. Деньги и банк: кредит, долг, процент; копить — урок 69
  ['n-kredit', 'n-dolg', 'n-protsent'],
  // 102. Услуги и очередь: очередь, записаться на приём, бесплатно, услуга
  ['n-ochered', 'v-zapisatsya', 'adv-besplatno', 'n-usluga'],
  // 103. Путешествия II: поездка, экскурсия, путеводитель;
  // фотографировать
  ['n-poezdka', 'n-ekskursiya', 'n-putevoditel', 'v-fotografirovat'],
  // 104. Автомобиль и дорога: парковка, заправка; заправлять машину
  ['n-parkovka', 'v-zapravlyat'],
  // 105. Эмоции II: рад (краткая форма), грустный; скучать по + дат.,
  // гордиться + тв.
  ['a-rad', 'a-grustnyy', 'v-skuchat', 'v-gorditsya'],
  // 106. Отношения: знакомиться, встречаться, ссориться, помириться
  // — все «с + творительный»; отношения (только мн.ч.)
  ['v-znakomitsya', 'v-vstrechatsya', 'v-soritsya', 'v-pomiritsya', 'n-otnosheniya'],
  // 107. Характер II: честный, ленивый, надёжный, жадный, спокойный
  ['a-chestnyy', 'a-lenivyy', 'a-nadezhnyy', 'a-zhadnyy', 'a-spokoynyy'],
  // 108. Успех и риск: шанс, риск, удача, успех
  ['n-shans', 'n-risk', 'n-udacha', 'n-uspeh'],
  // 109. Правила и документы: виза, документ, разрешение, анкета;
  // заполнить анкету
  ['n-viza', 'n-dokument', 'n-razreshenie', 'n-anketa', 'v-zapolnit'],
  // 110. Медиа и новости: новость, статья, журнал, программа
  ['n-novost', 'n-statya', 'n-zhurnal', 'n-programma'],
  // 111. Абстрактные B1: мысль, смысл, причина, возможность, случай,
  // решение; решить проблему
  ['n-myisl', 'n-smyisl', 'n-vozmozhnost', 'n-sluchay', 'n-reshenie', 'v-reshit'],
  // 112. Встречи и договорённости: договариваться о + предл.,
  // встреча; позвать друга
  ['v-dogovarivatsya', 'n-vstrecha', 'v-pozvat'],
  // 113. Здоровье III: здоровье, болезнь; записаться на приём (102)
  ['n-zdorovye', 'n-bolezn', 'n-priyom'],
  // 114. Косвенная речь: «Он сказал, что придёт завтра» —
  // союз «что», время НЕ сдвигается (как в испанском)
  ['c-chto'],
  // 115. Безличные и мнение: Говорят, что… (Dicen que); Мне кажется,
  // что он занят (Me parece que está ocupado)
  ['v-kazatsya'],
  // 116. Мнение и согласие: мнение, согласиться с + тв., предлагать,
  // отказаться от + род.
  ['n-mnenie', 'v-soglasit', 'v-otkazatsya'],
  // 117. Время: через + винительный («Через час я позвоню» — dentro
  // de una hora); успеть
  ['prep-cherez', 'v-uspet'],
  // 118. Просьбы и объяснения: объяснить, извиниться, повторить
  ['v-obyasnit', 'v-izvinitsya', 'v-povtorit'],
  // 119. Обещания и цели: цель; выполнить задание, заботиться о + предл.
  ['n-tsel', 'v-vypolnit', 'v-zabotitsya'],
  // 120. Выпускной B1: Поздравляю! Молодец! Удачи!
  ['ph-pozdravlyayu', 'ph-molodets', 'ph-udachi'],

  // =========================================================
  // УРОВЕНЬ B2 (121–160): сослагательное и аргументация, глаголы
  // с предлогами, тематика верхнего порога, идиомы
  // =========================================================
  // Грамматическое ядро 121–130: сослагательное, догадка,
  // коннекторы, уступка, глаголы с предлогами, сроки
  // 121. Если бы + прошедшее (сослагательное): «Если бы я знал,
  // я бы позвонил» — Si lo hubiera sabido, habría llamado
  ['c-esli-by', 'c-esli-by-ne'],
  // 122. Вежливые желания: я хотел бы, мне бы хотелось, не могли бы вы
  ['ph-ya-khotel-by', 'ph-mne-by-hotelos', 'ph-ne-mogli-by-vy'],
  // 123. Догадка о прошлом: «Он, наверное, уже ушёл» — Seguramente ya se habrá ido
  ['adv-naverno', 'adv-dolzhno-byt', 'adv-vidimo'],
  // 124. Аргументация I: во-первых, во-вторых, наконец, таким образом
  ['c-vo-pervyh', 'c-vo-vtoryh', 'adv-nakonets', 'adv-takim-obrazom'],
  // 125. Не только... но и; однако, тем не менее
  ['c-ne-tolko', 'c-no-i', 'adv-odnako', 'adv-tem-ne-menee'],
  // 126. Уступка: хотя, несмотря на + вин., всё-таки
  ['c-hotya', 'prep-nesmotrya-na', 'adv-vse-taki'],
  // 127. Глаголы с предлогами I: зависеть от, полагаться на, сомневаться в
  ['v-zaviset', 'v-polagatsya', 'v-somnevatsya'],
  // 128. Глаголы с предлогами II: добиваться (+ род.), настаивать на,
  // отказываться от (пара к отказаться 116)
  ['v-dobivatsya', 'v-nastivat', 'v-otkazyvatsya'],
  // 129. Привыкать/привыкнуть к + дат.; обращаться с + тв.
  ['v-privykat', 'v-privyknut', 'v-obraschatsya'],
  // 130. Сроки: к + дат. («К пятнице я закончу» — Para el viernes
  // terminaré); закончить/заканчивать
  ['prep-k', 'n-konets', 'n-srok', 'v-zakonchit'],
  // Тематическая волна 131–150
  // 131. Карьера II: повышение, оклад, премия; уволиться, уволнять
  ['n-povyshenie', 'n-oklad', 'n-premiya', 'v-uvolitsya', 'v-uvolnyat'],
  // 132. Бизнес: предприятие, партнёр, сделка, прибыль; вложить/вкладывать
  ['n-predpriyatie', 'n-partner', 'n-sdelka', 'n-pribyl', 'v-vlozhit', 'v-vlazhivat'],
  // 133. Финансы II: вклад, налог, ипотека, ставка
  ['n-vklad', 'n-nalog', 'n-ipoteka', 'n-stavka'],
  // 134. Происшествия: авария, пожар, страховка, полиция; вызвать/вызывать
  // авария уже в уроке 71 — здесь происшествия B2
  ['n-pozhar', 'n-strahovka', 'n-politsiya', 'v-vyzvat', 'v-vyzyvat'],
  // 135. Политика и общество: правительство, выборы (только мн.ч.),
  // власть; голосовать
  ['n-pravitelstvo', 'n-vybory', 'n-vlast', 'v-golosovat'],
  // 136. Экология: среда, загрязнение, мусор; защищать/защитить
  ['n-priroda', 'n-zagryaznenie', 'n-musor', 'v-zaschischat', 'v-zaschitit'],
  // 137. Образование II: поступить/поступать, сдать экзамен,
  // стипендия, диплом
  ['v-postupit', 'v-postupat', 'v-sdat', 'n-stipendiya', 'n-diplom'],
  // 138. Технологии: устройство, приложение; обновить/обновлять,
  // настроить/настраивать
  ['n-ustroystvo', 'n-prilozhenie', 'v-obnovit', 'v-obnovlyat', 'v-nastroit', 'v-nastroivat'],
  // 139. Искусство и кино: выставка, спектакль, режиссёр, роман
  ['n-vystavka', 'n-spektakl', 'n-rezhisser', 'n-roman'],
  // 140. Спорт II: тренировка, соревнование, болельщик; победить
  ['n-trenirovka', 'n-sorevnovanie', 'n-bolelshchik', 'v-pobedit'],
  // 141. Кухня II: рецепт; варить, запекать, смешивать
  ['n-retsept', 'v-varit', 'v-zapekat', 'v-smeshivat'],
  // 142. Закон и право: суд, адвокат, свидетель, преступление, виновный
  ['n-sud', 'n-advokat', 'n-svidetel', 'n-prestuplenie', 'adj-vinovnyy'],
  // 143. Документы II: заявление, справка, подпись; подписать
  // подписать уже в уроке 99
  ['n-zayavlenie', 'n-spravka', 'n-podpis'],
  // 144. Глаголы оценки: ценить, оценивать, заслуживать, осуждать
  ['v-tsenit', 'v-otsenivat', 'v-zasluzhivat', 'v-osuzhdat'],
  // 145. Изменения: улучшать, ухудшать, увеличивать, сокращать
  ['v-uluchshat', 'v-uhudshat', 'v-uvelichivat', 'v-sokraschat'],
  // 146. Прилагательные II: точный, глубокий, широкий, узкий, полезный
  ['adj-tochnyy', 'adj-glubokiy', 'adj-shirokiy', 'adj-uzkiy', 'adj-poleznyy'],
  // 147. Абстрактные II: значение, выгода, недостаток
  ['n-znachenie', 'n-vygoda', 'n-nedostatok'],
  // 148. Эмоции III: переживать, обижаться; стыд, злой
  ['v-perezhivat', 'v-obizhatsya', 'n-styd', 'adj-zloy'],
  // 149. Характер III: упрямый, щедрый, скромный, эгоистичный
  ['adj-upryamyy', 'adj-shchedryy', 'adj-skromnyy', 'adj-egoistichnyy'],
  // 150. Общество III: гражданин (мн. граждане), право, обязанность,
  // сообщество
  ['n-grazhdanin', 'n-pravo', 'n-obyazannost', 'n-soobschestvo'],
  // Финальная волна 151–160
  // 151. Идиомы I: попасть впросак, водить за нос, брать себя в руки
  ['ph-popast-vprosak', 'ph-vodit-za-nos', 'ph-vzyat-sebya-v-ruki'],
  // 152. Идиомы II: иметь в виду, дать слово, как рыба в воде
  ['ph-imet-v-vidu', 'ph-dat-slovo', 'ph-kak-ryba-v-vode'],
  // 153. Оказаться; разумеется (+ деепричастие в теории урока)
  ['v-okazatsya', 'adv-razumeetsya'],
  // 154. Косвенная речь III: обещать, «ли» в косвенном вопросе
  ['c-li', 'v-sprosit', 'v-obeschat'],
  // 155. Молва: будто, якобы (без подтверждения)
  ['c-budto', 'adv-yakoby'],
  // 156. Пожелания: хоть бы (+ прошедшее), пусть; кончиться
  ['c-hot-by', 'c-pust', 'v-konchitsya'],
  // 157. Аргументация II: с одной/с другой стороны, в целом,
  // на самом деле
  ['ph-s-odnoy-storony', 'ph-s-drugoy-storony', 'adv-v-tselom', 'adv-na-samom-dele'],
  // 158. Позволять/позволить, запретить
  ['v-pozvolit', 'v-pozvolyat', 'v-zapretit'],
  // 159. Достижения: достичь (достиг), заслужить, результат
  ['v-dostich', 'v-zasluzhit', 'n-rezultat'],
  // 160. Выпускной B2: С выпускным! Держу кулаки! Успехов!
  ['ph-s-vypusknym', 'ph-derzhu-kulaki', 'ph-uspehov'],
]
