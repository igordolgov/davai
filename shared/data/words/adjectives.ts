// ============================================================
// shared/data/words/adjectives.ts — прилагательные.
// Формы им.п. строит фабрика ruA (по муж. форме);
// косвенные падежи — морфология.
// ============================================================

import type { Word } from '../../types'
import { a, acc } from './helpers'

export const ADJECTIVES: Word[] = [
  acc(a('a-bolshoy', 'большой', 'grande', 9, 'grande', { ruComp: 'больше', ruAccent: 'большо́й' }), 'большо́й'),
  acc(a('a-malenkiy', 'маленький', 'pequeño', 9, 'pequeña', { ruComp: 'меньше', ruAccent: 'ма́ленький' }), 'ма́ленький'),
  acc(a('a-novyy', 'новый', 'nuevo', 9, 'nueva', { ruComp: 'новее', ruAccent: 'но́вый' }), 'но́вый'),
  acc(a('a-staryy', 'старый', 'viejo', 9, 'vieja', { ruComp: 'старше', ruAccent: 'ста́рый' }), 'ста́рый'),
  acc(a('a-krasivyy', 'красивый', 'bonito', 9, 'bonita', { ruComp: 'красивее', ruAccent: 'краси́вый' }), 'краси́вый'),
  acc(a('a-khoroshiy', 'хороший', 'bueno', 9, 'buena', { ruAccent: 'хоро́ший' }), 'хоро́ший'),
  acc(a('a-plohoy', 'плохой', 'malo', 9, 'mala', { ruAccent: 'плохо́й' }), 'плохо́й'),
  acc(a('a-vkusnyy', 'вкусный', 'rico (sabroso)', 9, 'rica', { ruAccent: 'вку́сный' }), 'вку́сный'),
  acc(a('a-dorogoy', 'дорогой', 'caro', 9, 'cara', { ruComp: 'дороже', ruAccent: 'дорого́й' }), 'дорого́й'),
  acc(a('a-deshevy', 'дешёвый', 'barato', 9, 'barata', { ruComp: 'дешевле', ruAccent: 'дешёвый' }), 'дешёвый'),

  // --- A2, урок 18: сравнения. «лучше»/«хуже» — отдельные слова
  // (adv-luchshe/adv-huzhe): «Книга лучше фильма» — es mejor/peor БЕЗ «más»
  acc(a('a-korotkiy', 'короткий', 'corto', 18, 'corta', { ruComp: 'короче', ruAccent: 'коро́ткий' }), 'коро́ткий'),
  acc(a('a-dlinnyy', 'длинный', 'largo', 18, 'larga', { ruComp: 'длиннее', ruAccent: 'дли́нный' }), 'дли́нный'),
  acc(a('a-silnyy', 'сильный', 'fuerte', 18, 'fuerte', { ruComp: 'сильнее', ruAccent: 'си́льный' }), 'си́льный'),
  acc(a('a-slabyy', 'слабый', 'débil', 18, 'débil', { ruComp: 'слабее', ruAccent: 'сла́бый' }), 'сла́бый'),
]
