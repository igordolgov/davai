// ============================================================
// shared/data/words/adjectives.ts — прилагательные.
// Формы им.п. строит фабрика ruA (по муж. форме);
// косвенные падежи — морфология.
// ============================================================

import type { Word } from '../../types'
import { a, acc } from './helpers'

export const ADJECTIVES: Word[] = [
  acc(a('a-bolshoy', 'большой', 'grande', 9, 'grande', { ruAccent: 'большо́й' }), 'большо́й'),
  acc(a('a-malenkiy', 'маленький', 'pequeño', 9, 'pequeña', { ruAccent: 'ма́ленький' }), 'ма́ленький'),
  acc(a('a-novyy', 'новый', 'nuevo', 9, 'nueva', { ruAccent: 'но́вый' }), 'но́вый'),
  acc(a('a-staryy', 'старый', 'viejo', 9, 'vieja', { ruAccent: 'ста́рый' }), 'ста́рый'),
  acc(a('a-krasivyy', 'красивый', 'bonito', 9, 'bonita', { ruAccent: 'краси́вый' }), 'краси́вый'),
  acc(a('a-khoroshiy', 'хороший', 'bueno', 9, 'buena', { ruAccent: 'хоро́ший' }), 'хоро́ший'),
  acc(a('a-plohoy', 'плохой', 'malo', 9, 'mala', { ruAccent: 'плохо́й' }), 'плохо́й'),
  acc(a('a-vkusnyy', 'вкусный', 'rico (sabroso)', 9, 'rica', { ruAccent: 'вку́сный' }), 'вку́сный'),
  acc(a('a-dorogoy', 'дорогой', 'caro', 9, 'cara', { ruAccent: 'дорого́й' }), 'дорого́й'),
  acc(a('a-deshevy', 'дешёвый', 'barato', 9, 'barata', { ruAccent: 'дешёвый' }), 'дешёвый'),
]
