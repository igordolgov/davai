// ============================================================
// shared/data/words/b2.ts — не-глагольная лексика волны B2
// (уроки 121–160): союзы и коннекторы аргументации, частицы
// сослагательного, тематические блоки верхнего порога (карьера,
// бизнес, финансы, происшествия, политика, экология, закон,
// технологии, искусство), идиомы и выпускные формулы.
// Ударения сверены по словарям (Зализняк, Грамота.ру).
// ============================================================

import type { Word } from '../../types'
import { n, a, adv, conj, prep, ph, acc } from './helpers'

export const B2_WORDS: Word[] = [
  // --- 121. Если бы (сослагательное) ---
  acc(conj('c-esli-by', 'если бы', 'si (+ pluscuamperfecto)', 121, {
    esHint: 'Если бы я знал, я бы позвонил — Si lo hubiera sabido, habría llamado',
    ruAccent: 'е́сли бы',
  }), 'е́сли бы'),
  acc(conj('c-esli-by-ne', 'если бы не', 'si no fuera por', 121, {
    esHint: 'Если бы не дождь, мы бы поехали — Si no fuera por la lluvia, habríamos ido',
    ruAccent: 'е́сли бы не',
  }), 'е́сли бы не'),

  // --- 122. Вежливые желания ---
  acc(ph('ph-ya-khotel-by', 'я хотел бы', 'quisiera', 122, {
    esHint: 'я хотела бы — quisiera (женщина): форма прошедшего по роду',
    ruAccent: 'я хоте́л бы',
  }), 'я хоте́л бы'),
  acc(ph('ph-mne-by-hotelos', 'мне бы хотелось', 'me gustaría', 122, {
    esHint: 'Мне бы хотелось кофе — Me gustaría un café',
    ruAccent: 'мне бы хоте́лось',
  }), 'мне бы хоте́лось'),
  acc(ph('ph-ne-mogli-by-vy', 'не могли бы вы', '¿podrían…?', 122, {
    esHint: 'Не могли бы вы помочь? — ¿Podrían ayudarme? — самая вежливая просьба',
    ruAccent: 'не могли́ бы вы',
  }), 'не могли́ бы вы'),

  // --- 123. Догадка о прошлом (наверное, уже + прошедшее) ---
  acc(adv('adv-naverno', 'наверное', 'seguramente / probablemente', 123, {
    esHint: 'Он, наверное, уже ушёл — Seguramente ya se habrá ido',
    ruAccent: 'наве́рное',
  }), 'наве́рное'),
  acc(adv('adv-dolzhno-byt', 'должно быть', 'debe de ser / probablemente', 123, {
    esHint: 'Он, должно быть, дома — Debe de estar en casa',
    ruAccent: 'должно́ быть',
  }), 'должно́ быть'),
  acc(adv('adv-vidimo', 'видимо', 'por lo visto / evidentemente', 123, {
    esHint: 'Он, видимо, забыл — Por lo visto, se olvidó',
    ruAccent: 'ви́димо',
  }), 'ви́димо'),

  // --- 124. Аргументация: перечисление ---
  acc(conj('c-vo-pervyh', 'во-первых', 'en primer lugar', 124, {
    esHint: 'Во-первых, это дорого; во-вторых, далеко',
    ruAccent: 'во-пе́рвых',
  }), 'во-пе́рвых'),
  acc(conj('c-vo-vtoryh', 'во-вторых', 'en segundo lugar', 124, {
    ruAccent: 'во-вторы́х',
  }), 'во-вторы́х'),
  acc(adv('adv-nakonets', 'наконец', 'por último / finalmente', 124, {
    ruAccent: 'наконе́ц',
  }), 'наконе́ц'),
  acc(adv('adv-takim-obrazom', 'таким образом', 'de este modo / así', 124, {
    ruAccent: 'таким о́бразом',
  }), 'таким о́бразом'),

  // --- 125. Не только... но и; однако ---
  acc(conj('c-ne-tolko', 'не только', 'no solo', 125, {
    esHint: 'Он не только читает, но и пишет — No solo lee, sino que también escribe',
    ruAccent: 'не то́лько',
  }), 'не то́лько'),
  acc(conj('c-no-i', 'но и', 'sino que también', 125, {
    esHint: 'вторая часть конструкции «не только…»',
    ruAccent: 'но и',
  }), 'но и'),
  acc(adv('adv-odnako', 'однако', 'sin embargo', 125, {
    ruAccent: 'одна́ко',
  }), 'одна́ко'),
  acc(adv('adv-tem-ne-menee', 'тем не менее', 'no obstante', 125, {
    ruAccent: 'тем не ме́нее',
  }), 'тем не ме́нее'),

  // --- 126. Уступка: хотя, несмотря на ---
  acc(conj('c-hotya', 'хотя', 'aunque', 126, {
    esHint: 'Хотя было поздно, мы работали — Aunque era tarde, trabajábamos',
    ruAccent: 'хотя́',
  }), 'хотя́'),
  prep('prep-nesmotrya-na', 'несмотря на', 'a pesar de', 126, ['abstract', 'thing', 'time'], {
    esHint: 'несмотря на + винительный: Несмотря на дождь — A pesar de la lluvia',
  }),
  acc(adv('adv-vse-taki', 'всё-таки', 'aun así / al final', 126, {
    ruAccent: 'всё-та́ки',
  }), 'всё-та́ки'),

  // --- 130. Сроки: к + дательный ---
  prep('prep-k', 'к', 'para (plazo)', 130, ['time'], {
    esHint: 'К пятнице — Para el viernes; к + дательный: к концу месяца',
  }),
  acc(n('n-konets', 'конец', 'el final', 'm', 130, 'abstract', {
    esHint: 'к концу месяца — para fin de mes',
    ruAccent: 'ко́нец',
  }), 'ко́нец'),
  acc(n('n-srok', 'срок', 'el plazo', 'm', 130, 'time', {
    esHint: 'срок годности — fecha de vencimiento',
    ruAccent: 'срок',
  }), 'срок'),

  // --- 131. Карьера II ---
  acc(n('n-povyshenie', 'повышение', 'el ascenso', 'n', 131, 'abstract', {
    esHint: 'Он получил повышение — Consiguió un ascenso',
    ruAccent: 'повыше́ние',
  }), 'повыше́ние'),
  acc(n('n-oklad', 'оклад', 'el sueldo base', 'm', 131, 'money', {
    ruAccent: 'окла́д',
  }), 'окла́д'),
  acc(n('n-premiya', 'премия', 'la prima / el bono', 'f', 131, 'money', {
    ruAccent: 'пре́мия',
  }), 'пре́мия'),

  // --- 132. Бизнес ---
  acc(n('n-predpriyatie', 'предприятие', 'la empresa', 'n', 132, 'place', {
    ruAccent: 'предприя́тие',
  }), 'предприя́тие'),
  acc(n('n-partner', 'партнёр', 'el socio', 'm', 132, 'person', {
    ruAccent: 'партнёр',
  }), 'партнёр'),
  acc(n('n-sdelka', 'сделка', 'el trato / la operación', 'f', 132, 'abstract', {
    ruAccent: 'сде́лка',
  }), 'сде́лка'),
  acc(n('n-pribyl', 'прибыль', 'la ganancia / el beneficio', 'f', 132, 'money', {
    ruAccent: 'при́быль',
  }), 'при́быль'),

  // --- 133. Финансы II ---
  acc(n('n-vklad', 'вклад', 'el depósito', 'm', 133, 'money', {
    ruAccent: 'вкла́д',
  }), 'вкла́д'),
  acc(n('n-nalog', 'налог', 'el impuesto', 'm', 133, 'money', {
    ruAccent: 'нало́г',
  }), 'нало́г'),
  acc(n('n-ipoteka', 'ипотека', 'la hipoteca', 'f', 133, 'money', {
    ruAccent: 'ипоте́ка',
  }), 'ипоте́ка'),
  acc(n('n-stavka', 'ставка', 'la tasa (de interés)', 'f', 133, 'abstract', {
    ruAccent: 'ста́вка',
  }), 'ста́вка'),

  // --- 134. Происшествия ---
  acc(n('n-pozhar', 'пожар', 'el incendio', 'm', 134, 'abstract', {
    ruAccent: 'пожа́р',
  }), 'пожа́р'),
  acc(n('n-strahovka', 'страховка', 'el seguro', 'f', 134, 'abstract', {
    ruAccent: 'страхо́вка',
  }), 'страхо́вка'),
  acc(n('n-politsiya', 'полиция', 'la policía', 'f', 134, 'place', {
    esHint: 'вызвать полицию — llamar a la policía',
    ruAccent: 'поли́ция',
  }), 'поли́ция'),

  // --- 135. Политика и общество ---
  acc(n('n-pravitelstvo', 'правительство', 'el gobierno', 'n', 135, 'abstract', {
    ruAccent: 'прави́тельство',
  }), 'прави́тельство'),
  acc(n('n-vybory', 'выборы', 'las elecciones', 'm', 135, 'abstract', {
    pluralOnly: true,
    esHint: 'только мн.ч.: выборы прошли — las elecciones',
    ruAccent: 'вы́боры',
  }), 'вы́боры'),
  acc(n('n-vlast', 'власть', 'el poder', 'f', 135, 'abstract', {
    esHint: 'творительный «властью»',
    ruAccent: 'власть',
  }), 'власть'),

  // --- 136. Экология ---
  acc(n('n-priroda', 'природа', 'la naturaleza', 'f', 136, 'abstract', {
    esHint: 'защищать природу — proteger la naturaleza',
    ruAccent: 'приро́да',
  }), 'приро́да'),
  acc(n('n-zagryaznenie', 'загрязнение', 'la contaminación', 'n', 136, 'abstract', {
    ruAccent: 'загрязне́ние',
  }), 'загрязне́ние'),
  acc(n('n-musor', 'мусор', 'la basura', 'm', 136, 'thing', {
    singularOnly: true,
    esHint: 'только ед.ч. (в испанском тоже la basura)',
    ruAccent: 'му́сор',
  }), 'му́сор'),

  // --- 137. Образование II ---
  acc(n('n-stipendiya', 'стипендия', 'la beca', 'f', 137, 'money', {
    ruAccent: 'стипе́ндия',
  }), 'стипе́ндия'),
  acc(n('n-diplom', 'диплом', 'el diploma / el título', 'm', 137, 'thing', {
    ruAccent: 'дипло́м',
  }), 'дипло́м'),

  // --- 138. Технологии ---
  acc(n('n-ustroystvo', 'устройство', 'el dispositivo', 'n', 138, 'thing', {
    ruAccent: 'устро́йство',
  }), 'устро́йство'),
  acc(n('n-prilozhenie', 'приложение', 'la aplicación', 'n', 138, 'thing', {
    ruAccent: 'приложе́ние',
  }), 'приложе́ние'),

  // --- 139. Искусство и кино ---
  acc(n('n-vystavka', 'выставка', 'la exposición', 'f', 139, 'place', {
    esHint: 'идти на выставку — ir a la exposición',
    ruAccent: 'вы́ставка',
  }), 'вы́ставка'),
  acc(n('n-spektakl', 'спектакль', 'la obra de teatro', 'm', 139, 'thing', {
    ruAccent: 'спекта́кль',
  }), 'спекта́кль'),
  acc(n('n-rezhisser', 'режиссёр', 'el director (de cine)', 'm', 139, 'person', {
    ruAccent: 'режиссёр',
  }), 'режиссёр'),
  acc(n('n-roman', 'роман', 'la novela', 'm', 139, 'thing', {
    ruAccent: 'рома́н',
  }), 'рома́н'),

  // --- 140. Спорт II ---
  acc(n('n-trenirovka', 'тренировка', 'el entrenamiento', 'f', 140, 'sport', {
    ruAccent: 'трениро́вка',
  }), 'трениро́вка'),
  acc(n('n-sorevnovanie', 'соревнование', 'la competencia', 'n', 140, 'sport', {
    ruAccent: 'соревнова́ние',
  }), 'соревнова́ние'),
  acc(n('n-bolelshchik', 'болельщик', 'el hincha / el aficionado', 'm', 140, 'person', {
    ruAccent: 'боле́льщик',
  }), 'боле́льщик'),

  // --- 141. Кухня II ---
  acc(n('n-retsept', 'рецепт', 'la receta', 'm', 141, 'thing', {
    ruAccent: 'реце́пт',
  }), 'реце́пт'),

  // --- 142. Закон и право ---
  acc(n('n-sud', 'суд', 'el juicio / el tribunal', 'm', 142, 'place', {
    ruAccent: 'суд',
  }), 'суд'),
  acc(n('n-advokat', 'адвокат', 'el abogado', 'm', 142, 'person', {
    ruAccent: 'адво́кат',
  }), 'адво́кат'),
  acc(n('n-svidetel', 'свидетель', 'el testigo', 'm', 142, 'person', {
    ruAccent: 'свиде́тель',
  }), 'свиде́тель'),
  acc(n('n-prestuplenie', 'преступление', 'el delito / el crimen', 'n', 142, 'abstract', {
    ruAccent: 'преступле́ние',
  }), 'преступле́ние'),
  acc(a('adj-vinovnyy', 'виновный', 'culpable', 142, 'culpable', {
    esHint: 'Он виновен — Es culpable (краткая форма)',
    ruAccent: 'вино́вный',
  }), 'вино́вный'),

  // --- 143. Документы II ---
  acc(n('n-zayavlenie', 'заявление', 'la solicitud', 'n', 143, 'thing', {
    esHint: 'написать заявление — escribir una solicitud',
    ruAccent: 'заявле́ние',
  }), 'заявле́ние'),
  acc(n('n-spravka', 'справка', 'el certificado', 'f', 143, 'thing', {
    ruAccent: 'спра́вка',
  }), 'спра́вка'),
  acc(n('n-podpis', 'подпись', 'la firma', 'f', 143, 'thing', {
    ruAccent: 'по́дпись',
  }), 'по́дпись'),

  // --- 146. Прилагательные II ---
  acc(a('adj-tochnyy', 'точный', 'exacto / preciso', 146, 'exacta / precisa', {
    ruAccent: 'то́чный',
  }), 'то́чный'),
  acc(a('adj-glubokiy', 'глубокий', 'profundo', 146, 'profunda', {
    ruAccent: 'глубо́кий',
  }), 'глубо́кий'),
  acc(a('adj-shirokiy', 'широкий', 'ancho', 146, 'ancha', {
    ruAccent: 'широ́кий',
  }), 'широ́кий'),
  acc(a('adj-uzkiy', 'узкий', 'angosto / estrecho', 146, 'angosta / estrecha', {
    ruAccent: 'у́зкий',
  }), 'у́зкий'),
  acc(a('adj-poleznyy', 'полезный', 'útil', 146, 'útil', {
    ruAccent: 'поле́зный',
  }), 'поле́зный'),

  // --- 147. Абстрактные II ---
  acc(n('n-znachenie', 'значение', 'el significado', 'n', 147, 'abstract', {
    ruAccent: 'значе́ние',
  }), 'значе́ние'),
  acc(n('n-vygoda', 'выгода', 'la ventaja / el beneficio', 'f', 147, 'abstract', {
    ruAccent: 'вы́года',
  }), 'вы́года'),
  acc(n('n-nedostatok', 'недостаток', 'la desventaja / la falta', 'm', 147, 'abstract', {
    ruAccent: 'недоста́ток',
  }), 'недоста́ток'),

  // --- 148. Эмоции III ---
  acc(n('n-styd', 'стыд', 'la vergüenza', 'm', 148, 'abstract', {
    esHint: 'Мне стыдно — Me da vergüenza',
    ruAccent: 'стыд',
  }), 'стыд'),
  acc(a('adj-zloy', 'злой', 'malo / enojado', 148, 'mala / enojada', {
    ruAccent: 'зло́й',
  }), 'зло́й'),

  // --- 149. Характер III ---
  acc(a('adj-upryamyy', 'упрямый', 'terco / obstinado', 149, 'terca / obstinada', {
    ruAccent: 'упря́мый',
  }), 'упря́мый'),
  acc(a('adj-shchedryy', 'щедрый', 'generoso', 149, 'generosa', {
    ruAccent: 'ще́дрый',
  }), 'ще́дрый'),
  acc(a('adj-skromnyy', 'скромный', 'modesto / humilde', 149, 'modesta / humilde', {
    ruAccent: 'скро́мный',
  }), 'скро́мный'),
  acc(a('adj-egoistichnyy', 'эгоистичный', 'egoísta', 149, 'egoísta', {
    ruAccent: 'эгоисти́чный',
  }), 'эгоисти́чный'),

  // --- 150. Общество III ---
  acc(n('n-grazhdanin', 'гражданин', 'el ciudadano', 'm', 150, 'person', {
    // нерегулярное мн.ч.: граждане/граждан (не «гражданины»)
    plCases: { nom: 'граждане', gen: 'граждан', dat: 'гражданам', acc: 'граждан', instr: 'гражданами', prep: 'гражданах' },
    ruAccent: 'граждани́н',
  }), 'граждани́н'),
  acc(n('n-pravo', 'право', 'el derecho', 'n', 150, 'abstract', {
    esHint: 'иметь право — tener derecho',
    ruAccent: 'пра́во',
  }), 'пра́во'),
  acc(n('n-obyazannost', 'обязанность', 'la obligación / el deber', 'f', 150, 'abstract', {
    ruAccent: 'обя́занность',
  }), 'обя́занность'),
  acc(n('n-soobschestvo', 'сообщество', 'la comunidad', 'n', 150, 'abstract', {
    ruAccent: 'соо́бщество',
  }), 'соо́бщество'),

  // --- 151. Идиомы I ---
  acc(ph('ph-popast-vprosak', 'попасть впросак', 'meter la pata / quedar mal', 151, {
    esHint: 'прошедшее: попал впросак — metió la pata',
    ruAccent: 'попа́сть впроса́к',
  }), 'попа́сть впроса́к'),
  acc(ph('ph-vodit-za-nos', 'водить за нос', 'tomar el pelo / engañar', 151, {
    esHint: 'Он меня водит за нос — Me toma el pelo',
    ruAccent: 'води́ть за нос',
  }), 'води́ть за нос'),
  acc(ph('ph-vzyat-sebya-v-ruki', 'брать себя в руки', 'controlarse', 151, {
    esHint: 'Возьми себя в руки! — ¡Contrólate!',
    ruAccent: 'брать себя́ в ру́ки',
  }), 'брать себя́ в ру́ки'),

  // --- 152. Идиомы II ---
  acc(ph('ph-imet-v-vidu', 'иметь в виду', 'querer decir / referirse a', 152, {
    esHint: 'Я не это имел в виду — No me refería a eso',
    ruAccent: 'име́ть в ви́ду',
  }), 'име́ть в ви́ду'),
  acc(ph('ph-dat-slovo', 'дать слово', 'prometer', 152, {
    esHint: 'Я тебе даю слово — Te lo prometo',
    ruAccent: 'дать сло́во',
  }), 'дать сло́во'),
  acc(ph('ph-kak-ryba-v-vode', 'как рыба в воде', 'como pez en el agua', 152, {
    ruAccent: 'как ры́ба в воде́',
  }), 'как ры́ба в воде́'),

  // --- 153. Разумеется ---
  acc(adv('adv-razumeetsya', 'разумеется', 'por supuesto / desde luego', 153, {
    ruAccent: 'разуме́ется',
  }), 'разуме́ется'),

  // --- 154. Косвенный вопрос: ли ---
  acc(conj('c-li', 'ли', 'si (pregunta indirecta)', 154, {
    esHint: 'Он спросил, приеду ли я — Preguntó si vendría; «ли» ставится после слова-вопроса',
    ruAccent: 'ли',
  }), 'ли'),

  // --- 155. Молва: будто, якобы ---
  acc(conj('c-budto', 'будто', 'que supuestamente / como si', 155, {
    esHint: 'Говорят, будто он уехал — Dicen que se fue (sin confirmar)',
    ruAccent: 'бу́дто',
  }), 'бу́дто'),
  acc(adv('adv-yakoby', 'якобы', 'supuestamente', 155, {
    ruAccent: 'я́кобы',
  }), 'я́кобы'),

  // --- 156. Пожелания: хоть бы, пусть ---
  acc(conj('c-hot-by', 'хоть бы', 'ojalá (deseo fuerte)', 156, {
    esHint: 'Хоть бы дождь кончился! — ¡Ojalá pare la lluvia!',
    ruAccent: 'хо́ть бы',
  }), 'хо́ть бы'),
  acc(conj('c-pust', 'пусть', 'que + subjuntivo', 156, {
    esHint: 'Пусть будет так! — ¡Que sea así!',
    ruAccent: 'пусть',
  }), 'пусть'),

  // --- 159. Результаты ---
  acc(n('n-rezultat', 'результат', 'el resultado', 'm', 159, 'abstract', {
    ruAccent: 'результа́т',
  }), 'результа́т'),

  // --- 157. Аргументация II ---
  acc(ph('ph-s-odnoy-storony', 'с одной стороны', 'por un lado', 157, {
    ruAccent: 'с одно́й стороны́',
  }), 'с одно́й стороны́'),
  acc(ph('ph-s-drugoy-storony', 'с другой стороны', 'por otro lado', 157, {
    ruAccent: 'с друго́й стороны́',
  }), 'с друго́й стороны́'),
  acc(adv('adv-v-tselom', 'в целом', 'en general / en conjunto', 157, {
    ruAccent: 'в це́лом',
  }), 'в це́лом'),
  acc(adv('adv-na-samom-dele', 'на самом деле', 'en realidad', 157, {
    ruAccent: 'на са́мом де́ле',
  }), 'на са́мом де́ле'),

  // --- 160. Выпускные формулы ---
  acc(ph('ph-s-vypusknym', 'с выпускным!', '¡feliz graduación!', 160, {
    ruAccent: 'с выпускны́м',
  }), 'с выпускны́м!'),
  acc(ph('ph-derzhu-kulaki', 'держу кулаки', 'estoy cruzando los dedos', 160, {
    esHint: 'дословно «сжимаю кулаки за тебя»',
    ruAccent: 'держу́ кулаки́',
  }), 'держу́ кулаки́'),
  acc(ph('ph-uspehov', 'успехов!', '¡muchos éxitos!', 160, {
    ruAccent: 'успе́хов',
  }), 'успе́хов!'),
]
