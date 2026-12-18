#!/bin/bash
# qa-chest-bot.sh — сессия «Test de opciones» (только тест-выбор):
# случайный вариант → Siguiente, очередь повторения ошибок проходится
# случайностью, до итогов с сундуком (≥6 ответов). Варианты QuizChoice
# отвечают на .click() — pointer-события нужны только плиткам сборки.
set -u
cd /home/z/my-project/davai
AB="agent-browser"
PORT=3100
$AB open http://localhost:$PORT/practice >/dev/null; sleep 2
SEED=$(node scripts/seed-davai.mjs)
$AB storage local set davai.progress "$SEED" >/dev/null
$AB eval "localStorage.removeItem('davai.reminderDone')" >/dev/null
$AB reload >/dev/null; sleep 3
$AB eval "(() => { [...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Test de opciones')?.click(); return 'ok' })()" >/dev/null
sleep 2

for i in $(seq 1 260); do
  $AB eval "(() => {
    if (!document.querySelector('[role=progressbar][aria-valuemax=\"10\"]')) return 'done'
    const next=[...document.querySelectorAll('button')].find((b)=>b.textContent.trim()==='Siguiente' && getComputedStyle(b).visibility==='visible' && !b.disabled)
    if (next) { next.click(); return 'next' }
    const opts=[...document.querySelectorAll('button.btn.justify-start')].filter((b)=>b.offsetParent && !b.disabled)
    if (opts.length) { opts[Math.floor(Math.random()*opts.length)].click(); return 'opt' }
    return 'wait'
  })()" >/dev/null
  sleep 0.55
  HAS=$($AB eval "(() => document.body.textContent.includes('Abre el cofre') ? 'YES' : 'no')()" 2>/dev/null)
  if [ "$HAS" = "YES" ]; then echo "chest reached at iter $i"; break; fi
done

$AB eval "(() => { const b=document.querySelector('[aria-label=\"Abre el cofre\"]'); if(!b) return 'NO CHEST BTN'; b.click(); return 'clicked' })()"
sleep 1.8
$AB eval "(() => { const o=document.querySelector('.chest--open'); return JSON.stringify({open: !!o, sparks: document.querySelectorAll('.chest-spark').length, phrase: document.querySelector('.chest-phrase')?.textContent.trim() ?? 'NO', reward: document.body.textContent.match(/(XP de bonus|×2 XP durante|Racha protegida)/)?.[0] ?? '?'}) })()"
$AB screenshot /tmp/render/davai-chest-open.png >/dev/null 2>&1
echo "shot"
