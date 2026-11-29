// ============================================================
// shared/data/words/interjections.ts — приветствия и формулы
// вежливости (урок 1). Каждое слово умеет звучать самостоятельной
// фразой (esPhrase) — они и попадают в упражнения.
// ============================================================

import type { Word } from '../../types'
import { interj } from './helpers'

export const INTERJECTIONS: Word[] = [
  interj('i-privet', 'приве́т', ['hola (informal)'], '¡Hola!', 1),
  interj('i-zdravstvujte', 'здра́вствуйте', ['buenos días', 'saludos'], '¡Buenos días!', 1, { esHint: 'formal, con desconocidos: ¡Buenos días! / ¡Buenas!' }),
  interj('i-do-svidanija', 'до свида́ния', ['adiós (formal)', 'hasta luego'], '¡Hasta luego!', 1),
  interj('i-poka', 'пока́', ['chao'], '¡Chao!', 1, { esHint: 'informal — como el «chao» cubano' }),
  interj('i-spasibo', 'спаси́бо', ['gracias'], '¡Gracias!', 1),
  interj('i-pozhalujsta', 'пожа́луйста', ['por favor', 'de nada'], '¡Por favor!', 1, { esHint: 'significa «por favor» y también «de nada»' }),
  interj('i-izvinite', 'извини́те', ['perdón', 'disculpe'], '¡Perdón!', 1),
]
