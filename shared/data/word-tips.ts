// ============================================================
// shared/data/word-tips.ts — объяснения при неверном ответе.
//
// На испанском (интерфейс DAVAI): почему русское слово/фразу
// легко перепутать и лайфхак запоминания. Ключи — id слов и
// id шаблонов. Для слов без записи показывается автопояснение
// (autoWordTip в practice.ts), для фраз — autoPhraseTip.
// ============================================================

/** Объяснение ошибки: почему легко путать и как запомнить */
export interface WordTip {
  /** Почему ошибиться легко / в чём разница (простыми словами) */
  why: string
  /** Лайфхак запоминания */
  hack: string
  /** Пример употребления: русская фраза + испанский перевод */
  ex?: { es: string; ru: string }
}

/** Подсказки по словам словаря (id → объяснение) */
export const WORD_TIPS: Record<string, WordTip> = {
  // --- Род и несклоняемые ---
  'n-kofe': {
    why: '«ко́фе» — masculino en ruso estándar: «мой кофе». No se declina: quiero café, sin café, sobre el café — siempre «кофе».',
    hack: 'Aunque termina en -е (parece neutro), es MASCULINO: «мой кофе». Y nunca cambia: кофе, кофе, кофе.',
    ex: { ru: 'Я хочу кофе без сахара.', es: 'Quiero café sin azúcar.' },
  },
  'n-menu': {
    why: '«меню́» — neutro y no se declina: «Это меню», «без меню», «в меню».',
    hack: 'Palabras extranjeras terminadas en -о/-у (меню, кино, радио, кафе) son neutras y no cambian nunca.',
    ex: { ru: 'Дайте, пожалуйста, меню.', es: 'El menú, por favor.' },
  },
  'n-den': {
    why: '«день» — masculino con terminación de femenino (-ь). En genitivo cambia: день → дня («нет дня»).',
    hack: 'Sustantivos en -ь: si son personas/animales (мать, отец en -ь no...) mira el diccionario. день = día: masculino.',
    ex: { ru: 'Сегодня хороший день.', es: 'Hoy es un buen día.' },
  },
  'n-vremya': {
    why: '«вре́мя» es irregular: genitivo «времени», plural «времена́».',
    hack: 'время/имя se declinarán con -ени-: времени, имени. Aprende las dos juntas.',
    ex: { ru: 'У меня нет времени.', es: 'No tengo tiempo.' },
  },
  'n-dengi': {
    why: '«де́ньги» — SOLO plural (como «dinero» en inglés money). Genitivo: «нет денег».',
    hack: 'En ruso el dinero es siempre plural: деньги están, деньги cuestan. Singular «деньга» no se usa.',
    ex: { ru: 'У меня нет денег.', es: 'No tengo dinero.' },
  },
  'n-voda': {
    why: '«вода́» — femenino (terminación -а), aunque en español lleve «el» (el agua). Genitivo: воды («бутылка воды»).',
    hack: 'El género ruso no depende del español: вода termina en -а → femenina, siempre.',
    ex: { ru: 'Я хочу воду.', es: 'Quiero agua.' },
  },

  // --- Вопросительные слова ---
  'qw-kto': {
    why: '«кто» — solo para personas (¿quién?). Para cosas: «что».',
    hack: 'кто suena como «cto» invertido... mejor: QUÉ para cosas, КТО para gente (como «quién» empieza igual).',
    ex: { ru: 'Кто это?', es: '¿Quién es?' },
  },
  'qw-chto': {
    why: '«что» — para cosas (¿qué?). Se pronuncia [што]: la ч se lee como ш ante т.',
    hack: 'что se escribe con ч pero suena [што]. Es la única trampa de pronunciación más común del ruso.',
    ex: { ru: 'Что это?', es: '¿Qué es?' },
  },
  'qw-gde': {
    why: '«где» — dónde (ubicación). Para direcciones se usa «куда́» — aún no está en el curso.',
    hack: 'где = DÓNDE está. Es casi «gde»: piensa «¿gde está?».',
    ex: { ru: 'Где магазин?', es: '¿Dónde está la tienda?' },
  },
  'qw-skolko': {
    why: '«ско́лько» — cuánto. Después de 5 el sustantivo va en genitivo plural: «пять минут».',
    hack: '¿CUÁNTO? — «сколько». En el café: «Сколько стоит?» + genitivo: пять минут, три рубля.',
    ex: { ru: 'Сколько это стоит?', es: '¿Cuánto cuesta?' },
  },

  // --- Verbos clave ---
  'v-khotet': {
    why: '«хоте́ть» es irregular: хочу, хочешь, хочет, хотим, хотите, хотят (raíz cambia en 1s/2s/3s).',
    hack: 'хочу-хочешь-хочет — memoriza los tres primeros juntos; el resto es regular.',
    ex: { ru: 'Я хочу кофе.', es: 'Quiero café.' },
  },
  'v-moch': {
    why: '«мочь» (poder) es muy irregular: могу, можешь, может... Pasado: мог/могла.',
    hack: 'мочь = «мож-»: могу, можешь, может. El г desaparece: мог.',
    ex: { ru: 'Я могу платить.', es: 'Puedo pagar.' },
  },
  'v-idti': {
    why: '«идти́» (ir a pie) es irregular: иду, идёшь, идёт. Pasado: шёл/шла. Para vehículo: «е́хать».',
    hack: 'идти = a pie, ехать = en carro/moto/guagua. Igual que «ir» en español cubre ambos, el ruso los separa.',
    ex: { ru: 'Я иду в магазин.', es: 'Voy a la tienda (a pie).' },
  },
  'v-nravitsya': {
    why: '«нравиться» funciona como «gustar»: a mí me gusta. La COSA es el sujeto: «Мне нравится музыка» (la música me gusta).',
    hack: 'Piensa al revés: la cosa agrada. «Мне (a mí) нравится + nominativo». Plural: «нравятся».',
    ex: { ru: 'Мне нравится русская музыка.', es: 'Me gusta la música rusa.' },
  },
  'v-est': {
    why: '«есть» (comer) no se confunde con «есть» de «у меня есть» (hay/tengo) — el contexto y la estructura los separan.',
    hack: 'Comer: «Я ем суп». Tener: «У меня есть суп». Dos palabras idénticas: cero problema en la práctica.',
    ex: { ru: 'Я ем суп.', es: 'Como sopa.' },
  },

  // --- Numeros ---
  'num-odin': {
    why: '«оди́н» concuerda en género: один стол (m), одна школа (f), одно море (n).',
    hack: 'Como «un/una»: memoriza el trío один/одна/одно.',
    ex: { ru: 'Одна школа, один стол.', es: 'Una escuela, un escritorio.' },
  },
  'num-dva': {
    why: '«два» (m/n) y «две» (f): два стола, две школы. Después de 2 el sustantivo va en GENITIVO singular.',
    hack: '2–4 → genitivo singular: два стола, три школы, четыре года.',
    ex: { ru: 'У меня два брата.', es: 'Tengo dos hermanos.' },
  },
  'num-pyat': {
    why: 'Desde «пять» el sustantivo va en GENITIVO PLURAL: пять минут, пять столов.',
    hack: '5+ → genitivo plural. Es la regla del café: пять минут, por favor.',
    ex: { ru: 'Мне пять лет.', es: 'Tengo cinco años.' },
  },

  // --- Adjetivos: tipo de base ---
  'a-bolshoy': {
    why: '«большой» tiene -ой tónico: большие, больших. Femenino: большая.',
    hack: 'Los adjetivos en -ой son tónicos: большой, дорогой, плохой. Femenino siempre -ая.',
    ex: { ru: 'Дом большой.', es: 'La casa es grande.' },
  },
  'a-khoroshiy': {
    why: '«хороший»: femenino «хорошая» (¡sin я!), neutro «хорошее», plural «хорошие».',
    hack: 'Después de ж/ш/ч/щ la «а/е/и» reemplaza a «я/о/ы»: хороший → хорошая, хорошее, хорошие.',
    ex: { ru: 'Хорошая идея.', es: 'Buena idea.' },
  },
  'a-deshevy': {
    why: '«дешёвый» lleva ё (se pronuncia [o]): дешёвый = barato.',
    hack: 'ё siempre suena [o] tónica: дешёвый [deshÓvy], мёд [miot].',
    ex: { ru: 'Это дешёвый магазин.', es: 'Es una tienda barata.' },
  },

  // --- Frases de servicio ---
  'ph-pozhaluysta': {
    why: '«пожа́луйста» tiene dos usos: al pedir — «por favor»; en respuesta a «спасибо» — «de nada».',
    hack: 'Una palabra, dos usos: «Спасибо» — «Пожалуйста». «Дайте, пожалуйста, кофе».',
    ex: { ru: 'Счёт, пожалуйста.', es: 'La cuenta, por favor.' },
  },
  'ph-zdravstvuyte': {
    why: '«здра́вствуйте» — formal (usted). Con amigos: «приве́т».',
    hack: 'El primer «в» no se pronuncia: [zdrástvuyt\'e]. Es la palabra más larga del curso, pero la más útil.',
    ex: { ru: 'Здравствуйте!', es: '¡Buenos días!' },
  },
  'ph-u-vas-est': {
    why: '«У вас есть...?» — ¿tiene usted...? «у + genitivo» = tener: у меня есть = yo tengo.',
    hack: 'TENER = «У + genitivo + есть»: У меня есть, У тебя есть, У вас есть. La estructura más importante del ruso básico.',
    ex: { ru: 'У вас есть вода?', es: '¿Tiene agua?' },
  },
}

/** Подсказки по шаблонам фраз (id → объяснение) */
export const PHRASE_TIPS: Record<string, WordTip> = {
  't-have-pos': {
    why: '«У + genitivo + есть» — así se dice «tener» en ruso. En negativo «есть» desaparece: «У меня нет + genitivo».',
    hack: 'У меня есть брат → Tengo un hermano. У меня нет брата → No tengo hermano. El sustantivo cambia a genitivo en negativo.',
    ex: { ru: 'У меня нет времени.', es: 'No tengo tiempo.' },
  },
  't-want-np': {
    why: '«Я хочу + acusativo»: хочу кофе, хочу воду. El objeto directo va en acusativo (femenino -у/-ю, el resto igual).',
    hack: 'После «хочу» el objeto va en acusativo: вода → воду (femenino cambia), кофе → кофе (no cambia).',
    ex: { ru: 'Я хочу воду.', es: 'Quiero agua.' },
  },
  't-pron-prof': {
    why: 'En ruso NO hay «ser» en presente: «Я студент» — directamente. Ni yo soy, ni artículos.',
    hack: 'Sujeto + sustantivo, punto: Я врач (yo médico). Es más fácil que en español.',
    ex: { ru: 'Я студент.', es: 'Soy estudiante.' },
  },
  't-go-to': {
    why: '«Идти/ехать + в/на + acusativo» = dirección: в магазин, на работу.',
    hack: 'Para DIRECCIÓN: en + acusativo (в школу). Para UBICACIÓN: en + prepositivo (в школе). Dos cajas, dos terminaciones.',
    ex: { ru: 'Я иду в магазин.', es: 'Voy a la tienda.' },
  },
  't-verb-place': {
    why: '«Жить/работать + в + prepositivo»: в городе, в школе — ubicación.',
    hack: 'Terminaciones del prepositivo: -е (в городе, в школе). «Где?» — prepositivo; «Куда?» — acusativo.',
    ex: { ru: 'Я живу в Гаване.', es: 'Vivo en La Habana.' },
  },
  't-where-q': {
    why: '«Где + nominativo?» — ¿dónde está? El sustantivo va en nominativo (es el sujeto de «estar»).',
    hack: 'Где магазин? — el sustantivo NO cambia (nominativo). La respuesta también: «Магазин здесь».',
    ex: { ru: 'Где магазин?', es: '¿Dónde está la tienda?' },
  },
  't-num-have': {
    why: 'Regla de los números: 1 → nominativo (один стол), 2–4 → genitivo singular (два стола), 5+ → genitivo plural (пять столов).',
    hack: '1-2-3-4-5: стол, стола, стола, стола, столов. Memoriza «стол» y tendrás la regla entera.',
    ex: { ru: 'У меня два брата и одна сестра.', es: 'Tengo dos hermanos y una hermana.' },
  },
  't-polite-cafe': {
    why: '«Дайте, пожалуйста, + acusativo» — la forma educada de pedir. Sin «por favor» suena brusco.',
    hack: 'Дайте, пожалуйста — tu mejor amigo en un café de Rusia. El objeto va en acusativo: воду, кофе, хлеб.',
    ex: { ru: 'Дайте, пожалуйста, кофе и счёт.', es: 'Un café y la cuenta, por favor.' },
  },
}
