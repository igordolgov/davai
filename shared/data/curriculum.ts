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
]
