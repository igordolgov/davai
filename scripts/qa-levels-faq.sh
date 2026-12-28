#!/bin/bash
# qa-levels-faq.sh — QA порта каркаса уровней B1/B2 + ЧаВо на прод-сборке:
# 1) переключатель уровней: A1/A2 активны, B1/B2 серые (каркас без контента);
# 2) сид A2: подзаголовок A2, сетка уроков A2, B1/B2 остаются неактивны;
#    зеркало переключателя следует за асинхронно загруженным прогрессом
# 3) Guía: поиск находит новую тему «tres pasados» (урок 84) у пользователя A2;
# 4) /faq: 16 вопросов, поиск сужает, ссылка «Abrir», пустое состояние;
# 5) входы ЧаВо: Настройки (мобильный), шапка (1280px), футер (lg), на 1024
#    пункта FAQ в шапке нет и overflow нет;
# 6) /progress при выученном уровне: подсказка с параметром
#    («Abrir las lecciones A2») — ветка levelDone;
# 7) /exam: гейт уровня параметризован («El examen A2 se abrirá…»).
set -u
cd /home/z/my-project/davai
PORT=3102
if ! curl -s -o /dev/null -w '%{http_code}' http://localhost:$PORT/ 2>/dev/null | grep -q 200; then
  setsid nohup env PORT=$PORT node .output/server/index.mjs > /tmp/davai-server-qa.log 2>&1 < /dev/null &
  for i in $(seq 1 30); do sleep 1; curl -s -o /dev/null -w '%{http_code}' http://localhost:$PORT/ 2>/dev/null | grep -q 200 && break; done
fi
echo "server: $(curl -s -o /dev/null -w '%{http_code}' http://localhost:$PORT/)"
AB="agent-browser"
$AB set viewport 390 844 >/dev/null

# Сиды: частичный A1 (уроки 1–5), полный A1 (все слова урока <=14), A2
node scripts/seed-davai.mjs > /tmp/seed-a1.json
bun -e "
import { ALL_WORDS } from './shared/data/words/index.ts'
const a1 = ALL_WORDS.filter((w) => w.lesson <= 14)
const words = {}
for (const w of a1) words[w.id] = { correct: 3, wrong: 0, knownAt: 1 }
const full = { version: 1, words, phrases: {}, answers: { correct: 300, wrong: 5 }, streakDates: ['2026-11-28','2026-11-29'], achievements: {}, settings: {}, updatedAt: Date.now() }
await Bun.write('/tmp/seed-a1-full.json', JSON.stringify(full))
" >/dev/null
SEED_A1=$(cat /tmp/seed-a1.json)
SEED_A1_FULL=$(cat /tmp/seed-a1-full.json)
SEED_A2=$(node -e "
const s = JSON.parse(require('fs').readFileSync('/tmp/seed-a1.json','utf8'));
s.settings = { level: 'a2' };
console.log(JSON.stringify(s))")

echo "=== 1. Переключатель уровней (сид A1) ==="
$AB open http://localhost:$PORT/lessons >/dev/null; sleep 2
$AB storage local set davai.progress "$SEED_A1" >/dev/null
$AB reload >/dev/null; sleep 3
$AB eval "(() => {
  const btns = [...document.querySelectorAll('.join button')].map(b => ({ t: b.textContent.trim(), dis: b.disabled, primary: b.className.includes('btn-primary') }))
  if (btns.length !== 4) return 'FAIL: buttons ' + JSON.stringify(btns)
  const [a1, a2, b1, b2] = btns
  const ok = a1.t === 'A1' && a1.primary && !a1.dis && a2.t === 'A2' && !a2.dis && b1.t === 'B1' && b1.dis && b2.t === 'B2' && b2.dis
  return ok ? 'OK: A1 active, A2 on, B1/B2 disabled' : 'FAIL: ' + JSON.stringify(btns)
})()"

echo "=== 2. Сид A2: зеркало переключателя следует за прогрессом ==="
$AB storage local set davai.progress "$SEED_A2" >/dev/null
$AB reload >/dev/null; sleep 4
$AB eval "(() => {
  const btns = [...document.querySelectorAll('.join button')].map(b => ({ t: b.textContent.trim(), dis: b.disabled, primary: b.className.includes('btn-primary') }))
  const a2 = btns.find(b => b.t === 'A2')
  const b1 = btns.find(b => b.t === 'B1')
  const subtitle = [...document.querySelectorAll('p')].map(p => p.textContent).find(t => t.includes('Nivel A2'))
  const cardNums = [...document.querySelectorAll('.grid .card, .grid a')].map(c => c.textContent.match(/№\s*(\d+)|^(\d{1,3})/)?.[1] ?? '').filter(Boolean)
  return JSON.stringify({ a2primary: a2?.primary, b1dis: b1?.dis, subtitle: !!subtitle, firstCards: cardNums.slice(0, 3), cards: cardNums.length })
})()"

echo "=== 3. Guía: поиск находит «tres pasados» (a2-сид) ==="
$AB open http://localhost:$PORT/reference >/dev/null; sleep 3
$AB eval "(() => {
  const inp = document.querySelector('input[type=search]')
  if (!inp) return 'FAIL: no search'
  inp.value = 'marcador'; inp.dispatchEvent(new Event('input'))
  return 'typed'
})()"
sleep 1
$AB eval "(() => {
  const cards = [...document.querySelectorAll('.card')].map(c => c.textContent)
  const hit = cards.find(c => c.includes('marcador') || c.includes('Tres pasados'))
  return hit ? 'OK: ' + hit.slice(0, 80).replace(/\s+/g, ' ') : 'FAIL: ' + cards.length + ' cards'
})()"

echo "=== 4. FAQ: 16 вопросов, поиск, ссылка ==="
$AB open http://localhost:$PORT/faq >/dev/null; sleep 2
$AB eval "(() => {
  const items = document.querySelectorAll('.collapse').length
  const h1 = document.querySelector('h1')?.textContent ?? ''
  return JSON.stringify({ h1, items })
})()"
$AB eval "(() => {
  const inp = document.querySelector('input[type=search]')
  inp.value = 'examen'; inp.dispatchEvent(new Event('input'))
  return 'typed'
})()"
sleep 1
$AB eval "(() => {
  const after = document.querySelectorAll('.collapse').length
  const link = document.querySelector('.collapse-content a')
  return JSON.stringify({ afterSearch: after, tryLink: !!link })
})()"
$AB eval "(() => { const i = document.querySelector('input[type=search]'); i.value='zzzz'; i.dispatchEvent(new Event('input')); return 'x' })()"
sleep 1
$AB eval "(() => 'empty state: ' + (document.body.textContent.includes('Nada encontrado') ? 'OK' : 'FAIL'))()"

echo "=== 5. Входы ЧаВо ==="
$AB open http://localhost:$PORT/settings >/dev/null; sleep 2
$AB eval "(() => document.body.textContent.includes('Preguntas frecuentes') ? 'OK: mobile settings has FAQ link' : 'FAIL: no FAQ link in settings')()"
$AB set viewport 1280 800 >/dev/null
$AB open http://localhost:$PORT/ >/dev/null; sleep 2
$AB eval "(() => {
  const faq = [...document.querySelectorAll('header a')].find(a => a.textContent.trim() === 'FAQ' && a.getAttribute('href') === '/faq')
  const visible = faq && faq.offsetParent !== null
  return visible ? 'OK: header FAQ visible at 1280' : 'FAIL: header FAQ at 1280'
})()"
$AB eval "(() => {
  const f = [...document.querySelectorAll('footer a')].find(a => a.getAttribute('href') === '/faq')
  return f ? 'OK: footer FAQ link' : 'FAIL: no footer link'
})()"
$AB set viewport 1024 768 >/dev/null
$AB reload >/dev/null; sleep 2
$AB eval "(() => {
  const faq = [...document.querySelectorAll('header a')].find(a => a.textContent.trim() === 'FAQ' && a.getAttribute('href') === '/faq')
  const hidden = !faq || faq.offsetParent === null
  const overflow = document.documentElement.scrollWidth > document.documentElement.clientWidth + 1
  return JSON.stringify({ hiddenAt1024: hidden, overflow })
})()"

echo "=== 6. /progress при выученном A1: CTA с параметром ==="
$AB storage local set davai.progress "$SEED_A1_FULL" >/dev/null
$AB open http://localhost:$PORT/progress >/dev/null; sleep 5
$AB eval "(() => {
  const body = document.body.textContent
  const cta = body.includes('Abrir las lecciones A2')
  return cta ? 'OK: CTA with {level}=A2' : 'FAIL: ' + (body.match(/Abrir las lecciones[^\n]{0,25}/) ?? ['CTA отсутствует'])[0]
})()"

echo "=== 7. /exam: гейт уровня параметризован ==="
$AB storage local set davai.progress "$SEED_A1" >/dev/null
$AB open http://localhost:$PORT/exam >/dev/null; sleep 3
$AB eval "(() => {
  const body = document.body.textContent
  const ok = body.includes('El examen A2 se abrirá tras activar el nivel A2')
  return ok ? 'OK: gateLevel {level}' : 'FAIL: ' + (body.match(/El examen[^\n]{0,60}/) ?? ['none'])[0]
})()"

echo "QA-LEVELS-FAQ DONE"
