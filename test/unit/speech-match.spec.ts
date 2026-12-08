// ============================================================
// test/unit/speech-match.spec.ts — нечёткая сверка произнесённой
// фразы с ответом (shared/speech.ts): без диакритики/пунктуации,
// ± местоимение-подлежащее, одна ошибка распознавания в длинном
// слове; артикль/порядок слов/лишнее слово НЕ прощаются.
// ============================================================
import { describe, it, expect } from 'vitest'
import { normalizePhrase, levenshtein, spokenMatchesAnswer } from '../../shared/speech'

describe('normalizePhrase', () => {
  it('нижний регистр + диакритика убрана', () => {
    expect(normalizePhrase('Los Sábados')).toBe('los sabados')
    expect(normalizePhrase('Miércoles')).toBe('miercoles')
    expect(normalizePhrase('Año')).toBe('ano')
  })

  it('пунктуация → пробел, пробелы схлопнуты', () => {
    expect(normalizePhrase('¿Cuánto cuesta el pan?')).toBe('cuanto cuesta el pan')
    expect(normalizePhrase('Los sábados escribo.')).toBe('los sabados escribo')
    expect(normalizePhrase('  dos   palabras  ')).toBe('dos palabras')
  })
})

describe('levenshtein', () => {
  it('базовые расстояния', () => {
    expect(levenshtein('escribo', 'escribo')).toBe(0)
    expect(levenshtein('escrivo', 'escribo')).toBe(1)
    expect(levenshtein('el', 'los')).toBe(3)
    expect(levenshtein('', 'abc')).toBe(3)
  })
})

describe('spokenMatchesAnswer — принятые фразы', () => {
  const ANSWER = ['los sábados escribo']

  it('точное совпадение с пунктуацией и диакритикой', () => {
    expect(spokenMatchesAnswer('Los sábados escribo.', ANSWER)).toBe('los sábados escribo')
  })

  it('распознавание потеряло ударение', () => {
    expect(spokenMatchesAnswer('los sabados escribo', ANSWER)).toBe('los sábados escribo')
  })

  it('лишнее местоимение-подлежащее («Yo…»)', () => {
    expect(spokenMatchesAnswer('Yo los sábados escribo', ANSWER)).toBe('los sábados escribo')
  })

  it('опущено местоимение-подлежащее', () => {
    expect(spokenMatchesAnswer('quiero hablar', ['yo quiero hablar'])).toBe('yo quiero hablar')
    expect(spokenMatchesAnswer('tu eres alto', ['eres alto'])).toBe('eres alto')
  })

  it('местоимение-подлежащее опущено НЕ в первой позиции (жалоба: «не засчитывается, если не сказал местоимение — а по смыслу всё понятно»)', () => {
    // однозначные формы прощаются в любой позиции
    expect(spokenMatchesAnswer('¿Dónde está?', ['¿Dónde está ella?'])).toBe('¿Dónde está ella?')
    expect(spokenMatchesAnswer('¿Dónde trabaja?', ['¿Dónde trabaja usted?'])).toBe('¿Dónde trabaja usted?')
    // и добавлены лишним в середине
    expect(spokenMatchesAnswer('¿Dónde ella vive?', ['¿Dónde vive?'])).toBe('¿Dónde vive?')
  })

  it('местоимение ± в любой позиции по-русски (lang=ru — эталон davai)', () => {
    expect(spokenMatchesAnswer('где работает?', ['Где он работает?'], 'ru')).toBe('Где он работает?')
    expect(spokenMatchesAnswer('где она живёт?', ['где живёт'], 'ru')).toBe('где живёт')
    expect(spokenMatchesAnswer('работаю здесь', ['я работаю здесь'], 'ru')).toBe('я работаю здесь')
  })

  it('артикль и притяжательное в середине НЕ прощаются (омонимы él/tú)', () => {
    // «el» в первой позиции прощается, в середине — нет: опущенный
    // артикль (или «tu» — притяжательное) меняет смысл
    expect(spokenMatchesAnswer('quiero pan', ['quiero el pan'])).toBeNull()
    expect(spokenMatchesAnswer('donde esta casa', ['¿Dónde está tu casa?'])).toBeNull()
  })

  it('одна ошибка распознавания в слове от 5 букв («escrivo»)', () => {
    expect(spokenMatchesAnswer('los sábados escrivo', ANSWER)).toBe('los sábados escribo')
  })

  it('лишнее местоимение в середине матчит эталон (alt-вариант больше не обязателен)', () => {
    const cands = ['los sábados escribo', 'los sábados yo escribo']
    // «yo» в середине — однозначное местоимение: прощается в любой позиции
    expect(spokenMatchesAnswer('los sábados yo escribo', cands)).toBe('los sábados escribo')
    // не-местоимение в середине по-прежнему не прощается
    expect(spokenMatchesAnswer('los sábados muy escribo', cands)).toBeNull()
  })

  it('русский язык: местоимение ± (lang=ru)', () => {
    expect(spokenMatchesAnswer('работаю', ['я работаю'], 'ru')).toBe('я работаю')
    expect(spokenMatchesAnswer('я работаю', ['работаю'], 'ru')).toBe('работаю')
  })

  it('распознавание вернуло цифры вместо числительных («30» ↔ «treinta»)', () => {
    expect(spokenMatchesAnswer('Tengo 30 años', ['tengo treinta años'])).toBe('tengo treinta años')
    expect(spokenMatchesAnswer('Cuesta 30 dolares', ['Cuesta treinta dólares'])).toBe('Cuesta treinta dólares')
    expect(spokenMatchesAnswer('Hace 20 grados', ['Hace veinte grados'])).toBe('Hace veinte grados')
    expect(spokenMatchesAnswer('son 5 pesos', ['son cinco pesos'])).toBe('son cinco pesos')
  })

  it('цифры: сотни и составные числа', () => {
    expect(spokenMatchesAnswer('Costó 500 pesos', ['Costó quinientos pesos'])).toBe('Costó quinientos pesos')
    expect(spokenMatchesAnswer('Tengo 100 libros', ['Tengo cien libros'])).toBe('Tengo cien libros')
    expect(spokenMatchesAnswer('Hay 21 libros', ['Hay veintiuno libros'])).toBe('Hay veintiuno libros')
    expect(spokenMatchesAnswer('32', ['treinta y dos'])).toBe('treinta y dos')
  })

  it('цифры по-русски (lang=ru)', () => {
    expect(spokenMatchesAnswer('мне 20 лет', ['мне двадцать лет'], 'ru')).toBe('мне двадцать лет')
    expect(spokenMatchesAnswer('у меня 2 брата', ['у меня два брата'], 'ru')).toBe('у меня два брата')
  })

  it('род числительного по цифре не проверяется (uno/una, один/одна)', () => {
    expect(spokenMatchesAnswer('tengo 1 hermana', ['tengo una hermana'])).toBe('tengo una hermana')
    expect(spokenMatchesAnswer('у меня 1 сестра', ['у меня одна сестра'], 'ru')).toBe('у меня одна сестра')
  })

  it('валюта: ASR вернул символ перед числом — в davai эталон русский (lang=ru)', () => {
    expect(spokenMatchesAnswer('$100', ['Сто песо'], 'ru')).toBe('Сто песо')
    expect(spokenMatchesAnswer('100 $', ['Сто долларов'], 'ru')).toBe('Сто долларов')
    expect(spokenMatchesAnswer('₽500', ['Пятьсот рублей'], 'ru')).toBe('Пятьсот рублей')
    expect(spokenMatchesAnswer('100 руб', ['Сто рублей'], 'ru')).toBe('Сто рублей')
    expect(spokenMatchesAnswer('$50', ['Пятьдесят песо'], 'ru')).toBe('Пятьдесят песо')
  })

  it('валюта: символы в испанской речи (lang=es)', () => {
    expect(spokenMatchesAnswer('$100', ['Cien pesos'])).toBe('Cien pesos')
    expect(spokenMatchesAnswer('€10', ['Diez euros'])).toBe('Diez euros')
    expect(spokenMatchesAnswer('€10', ['Diez dólares'])).toBeNull()
  })

  it('ahí ↔ allí — распознавание путает, свера прощает', () => {
    expect(spokenMatchesAnswer('el banco está allí', ['El banco está ahí'])).toBe('El banco está ahí')
    expect(spokenMatchesAnswer('La farmacia está ahí', ['La farmacia está allí'])).toBe('La farmacia está allí')
  })
})

describe('spokenMatchesAnswer — отклонённые фразы', () => {
  const ANSWER = ['los sábados escribo']

  it('неверный артикль (ошибка, которую упражнение учит)', () => {
    expect(spokenMatchesAnswer('El sábado escribo', ANSWER)).toBeNull()
  })

  it('лишнее слово — не местоимение', () => {
    expect(spokenMatchesAnswer('los sábados muy escribo', ANSWER)).toBeNull()
  })

  it('перестановка слов', () => {
    expect(spokenMatchesAnswer('los escribo sábados', ANSWER)).toBeNull()
  })

  it('другой день недели', () => {
    expect(spokenMatchesAnswer('los domingos escribo', ANSWER)).toBeNull()
  })

  it('пустая/мусорная строка', () => {
    expect(spokenMatchesAnswer('', ANSWER)).toBeNull()
    expect(spokenMatchesAnswer('???', ANSWER)).toBeNull()
  })

  it('короткое слово не прощается (el ≠ en)', () => {
    expect(spokenMatchesAnswer('en sábados escribo', ANSWER)).toBeNull()
  })

  it('ahí ↔ aquí — не одна группа похожих, не прощается', () => {
    expect(spokenMatchesAnswer('el banco está aquí', ['El banco está allí'])).toBeNull()
  })

  it('цифры не превращают неверное число в верное', () => {
    expect(spokenMatchesAnswer('Tengo 30 años', ['tengo veinte años'])).toBeNull()
    expect(spokenMatchesAnswer('son 4 pesos', ['son cinco pesos'])).toBeNull()
  })
})
