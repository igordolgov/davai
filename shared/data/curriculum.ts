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
    'adv-zdes', 'adv-tam', 'adv-seychas',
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
    'conj-i', 'conj-no', 'conj-a', 'conj-ili',
  ],
  // 8. Глаголы I: работать, жить, читать — настоящее время
  [
    'v-rabotat', 'v-zhit', 'v-chitat', 'v-pisat', 'v-govorit', 'v-znat',
    'v-delat', 'v-dumat', 'v-slushat', 'v-smotret', 'v-idti', 'v-ekhat',
    'v-est', 'v-pit',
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
    'adv-segodnya', 'adv-zavtra', 'adv-vchera',
  ],
  // 11. Хотеть и мочь: я хочу читать, можно? нужно?
  [
    'v-khotet', 'v-moch', 'v-davat',
    'adv-nuzhno', 'adv-mozhno',
    'ph-ya-ne-ponimayu', 'ph-govorite-medlennee',
  ],
  // 12. Погода: сегодня холодно, идёт дождь
  [
    'n-pogoda', 'adv-kholodno', 'adv-zharko', 'adv-teplo',
    'n-solntse', 'n-dozhd', 'n-sneg', 'n-veter',
  ],
  // 13. Вещи, деньги и хобби: мне нравится музыка
  [
    'n-kniga', 'n-muzyka', 'n-kino', 'n-futbol', 'n-sport', 'n-pesnya',
    'n-telefon', 'n-kompyuter', 'n-dengi', 'n-peso', 'n-rubli',
    'v-liubit', 'v-nravitsya',
  ],
  // 14. В кафе и магазине: дайте пожалуйста кофе, счёт, сколько стоит
  [
    'n-menu', 'n-schet', 'n-chashka', 'n-stakan', 'n-sumka',
    'v-platit', 'v-pokupat', 'prep-za',
    'ph-dayte', 'ph-skolko-stoit', 'ph-schet-please', 'ph-u-vas-est',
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
]
