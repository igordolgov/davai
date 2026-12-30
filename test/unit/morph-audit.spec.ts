// ============================================================
// test/unit/morph-audit.spec.ts — регрессия аудита форм (4b97fea):
// ручной разбор выборки фраз нашёл мусорные формы — скан ниже не
// даёт им вернуться: беглые в род.мн., velar-мн.ч., «-ец», локативы
// «в саду/в церкви», одушевлённый вин., plural-only.
// ============================================================
import { describe, expect, it } from 'vitest'
import { getWord } from '../../shared/data/words'
import {
  ruGenitive,
  ruGenitivePlural,
  ruNounForm,
  ruAccusative,
  ruDative,
  ruPlural,
} from '../../shared/phrases/ru-morph'

describe('Морфология: регрессия аудита форм', () => {
  it('род. мн.: беглая гласная в «-ка» («восемь вилк» нет)', () => {
    expect(ruGenitivePlural(getWord('n-tenedor'))).toBe('вилок')
    expect(ruGenitivePlural(getWord('n-plato'))).toBe('тарелок')
    expect(ruGenitivePlural(getWord('n-cuchara'))).toBe('ложек')
    expect(ruGenitivePlural(getWord('n-chashka'))).toBe('чашек')
    expect(ruGenitivePlural(getWord('n-falda'))).toBe('юбок')
    expect(ruGenitivePlural(getWord('n-blusa'))).toBe('блузок')
    expect(ruGenitivePlural(getWord('n-gato'))).toBe('кошек')
    expect(ruGenitivePlural(getWord('n-utka'))).toBe('уток')
    expect(ruGenitivePlural(getWord('n-pastilla'))).toBe('таблеток')
    expect(ruGenitivePlural(getWord('n-enfermera'))).toBe('медсестёр')
    expect(ruGenitivePlural(getWord('n-veter'))).toBe('ветров')
    expect(ruGenitivePlural(getWord('n-chesnok'))).toBe('чесноков')
  })

  it('род. мн. ж.р. на «-ь»: «-ей», не род. ед. («соли/ночи/жизни» нет)', () => {
    expect(ruGenitivePlural(getWord('n-sol'))).toBe('солей')
    expect(ruGenitivePlural(getWord('n-noch'))).toBe('ночей')
    expect(ruGenitivePlural(getWord('n-zhizn'))).toBe('жизней')
    expect(ruGenitivePlural(getWord('n-plaza'))).toBe('площадей')
    expect(ruGenitivePlural(getWord('n-cita'))).toBe('записей')
    expect(ruGenitivePlural(getWord('n-cosa'))).toBe('вещей')
  })

  it('им. мн. после к/г/х/ж/ш/щ/ч — «-и» («сотрудникы» нет)', () => {
    expect(ruNounForm(getWord('n-empleado'), 'nom', 'pl')).toBe('сотрудники')
    expect(ruNounForm(getWord('n-vendedor'), 'nom', 'pl')).toBe('продавцы')
    expect(ruNounForm(getWord('n-policia'), 'nom', 'pl')).toBe('полице́йские')
    expect(ruNounForm(getWord('n-corazon-rus'), 'nom', 'pl')).toBe('сердца')
  })

  it('«-ец»: беглая «е» во всех формах («аргентинецев» нет)', () => {
    expect(ruNounForm(getWord('n-kubinets'), 'nom', 'pl')).toBe('кубинцы')
    expect(ruGenitive(getWord('n-kubinets'))).toBe('кубинца')
    expect(ruAccusative(getWord('n-taxista'))).toBe('таксиста')
    expect(ruAccusative(getWord('n-cocinero'))).toBe('повара')
  })

  it('локативы «-у́»: «в саде/в уголе/в лесе/в церкови» нет', () => {
    expect(ruNounForm(getWord('n-jardin'), 'prep', 'sg')).toBe('саду́')
    expect(ruNounForm(getWord('n-esquina'), 'prep', 'sg')).toBe('углу́')
    expect(ruNounForm(getWord('n-bosque'), 'prep', 'sg')).toBe('лесу́')
    expect(ruNounForm(getWord('n-iglesia'), 'prep', 'sg')).toBe('це́ркви')
    expect(ruNounForm(getWord('n-puente'), 'prep', 'sg')).toBe('на мосту́')
    expect(ruNounForm(getWord('n-suelo'), 'prep', 'sg')).toBe('на полу́')
  })

  it('датив: «звонит племяннику», «помогает малышу»', () => {
    expect(ruDative(getWord('n-sobrino'))).toBe('племяннику')
    expect(ruDative(getWord('n-sobrino'))).toBe('племяннику')
        expect(ruDative(getWord('n-uchitel'))).toBe('учителю')
  })

  it('датив субстантивированных прилагательных: «полице́йскому», «ванной»', () => {
    // зеркало фикса vamos («Мы не звоним этому полицейский»): правило
    // «-й → -ю» (музей) не должно трогать слова-прилагательные;
    // в davai формы заданы в sgCases — регрессия на случай удаления
    expect(ruDative(getWord('n-policia'))).toBe('полице́йскому')
    expect(ruDative(getWord('n-vannaya'))).toBe('ванной')
  })

  it('аудит мн.ч. и род.мн. по словарю (зеркало vamos bbfe0db — русский — целевой язык davai)', () => {
    // мн.ч.: ударные -а у м.р., беглые, субстантивированные, неисчислимые
    // (формы из исключений — без ударений, как в vamos; ударение ставят
    // данные слов с ruAccent/plCases)
    expect(ruPlural(getWord('n-khleb'))).toBe('хлеба')
    expect(ruPlural(getWord('n-sneg'))).toBe('снега')
    expect(ruPlural(getWord('n-veter'))).toBe('ветра')
    expect(ruPlural(getWord('n-adres'))).toBe('адреса')
    expect(ruPlural(getWord('n-sosed'))).toBe('соседи')
    expect(ruPlural(getWord('n-rusia-nac'))).toBe('россияне')
    expect(ruPlural(getWord('n-arbol'))).toBe('дере́вья')
    expect(ruPlural(getWord('n-lago'))).toBe('озёра')
    expect(ruPlural(getWord('n-vannaya'))).toBe('ванные')
    expect(ruPlural(getWord('n-boca'))).toBe('рты')
    expect(ruPlural(getWord('n-rodilla'))).toBe('колени')
    expect(ruPlural(getWord('n-frijol'))).toBe('фасо́ль')
    expect(ruPlural(getWord('n-zanahoria'))).toBe('морко́вь')
    expect(ruPlural(getWord('n-enfermera'))).toBe('медсёстры')
    // род. мн.ч.: срез им. мн.ч. давал «решени/соседов/ротов/колен»
    expect(ruGenitivePlural(getWord('n-reshenie'))).toBe('решений')
    expect(ruGenitivePlural(getWord('n-zagryaznenie'))).toBe('загрязнений')
    expect(ruGenitivePlural(getWord('n-sosed'))).toBe('соседей')
    expect(ruGenitivePlural(getWord('n-boca'))).toBe('ртов')
    expect(ruGenitivePlural(getWord('n-rodilla'))).toBe('коленей')
    expect(ruGenitivePlural(getWord('n-rusia-nac'))).toBe('россиян')
    expect(ruGenitivePlural(getWord('n-arbol'))).toBe('дере́вьев')
    expect(ruGenitivePlural(getWord('n-lago'))).toBe('озёр')
  })
})
