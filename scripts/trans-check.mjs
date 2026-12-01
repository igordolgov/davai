import { getWord } from '../shared/data/words'
import { transcribeRu, transcribeWord } from '../shared/phrases/transcription'
for (const id of ['n-golova', 'n-avtobus', 'n-futbolka', 'v-gulyat', 'num-pyatsot', 'adv-na-proshloy-nedele']) {
  const wd = getWord(id)
  console.log(id, wd.ruAccent || wd.ru, '→', transcribeRu(wd.ruAccent || wd.ru, 'lat'))
}
console.log('фраза:', transcribeRu('У меня болит голова', 'lat'))
console.log('фраза:', transcribeRu('Вчера я работал', 'lat'))
