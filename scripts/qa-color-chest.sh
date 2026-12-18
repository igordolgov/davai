#!/bin/bash
# qa-color-chest.sh — прицельный QA: в «Test de opciones» раскраски
# слов БОЛЬШЕ НЕТ (запрос пользователя: «убери раскрашивания слов
# в Практике из всех разделов, кроме Сборки фразы»), плитки сборки
# остаются цветными; сундук на итогах (бот отвечает до конца).
set -u
cd /home/z/my-project/davai
PORT=3100
if ! curl -s -o /dev/null -w '%{http_code}' http://localhost:$PORT/ 2>/dev/null | grep -q 200; then
  echo "server not running"; exit 1
fi
AB="agent-browser"
$AB set viewport 390 844 >/dev/null
$AB open http://localhost:$PORT/practice >/dev/null; sleep 2
SEED=$(node scripts/seed-davai.mjs)
$AB storage local set davai.progress "$SEED" >/dev/null
$AB reload >/dev/null; sleep 3

echo "=== Без раскраски: сессия «Test de opciones» ==="
$AB eval "(() => { const b=[...document.querySelectorAll('button, a')].find(x=>/opciones|Test de opciones/i.test(x.textContent)); if(!b) return 'no btn'; b.click(); return 'started' })()"
sleep 3
RUW_HITS=0
for i in $(seq 1 12); do
  RES=$($AB eval "(() => {
    const ruw=[...document.querySelectorAll('.ruw')];
    if (ruw.length) return JSON.stringify({kind:'COLORING-SEEN', ruw: ruw.length, classes: [...new Set(ruw.map(s=>(s.className.match(/ruw--\\w+/)||[''])[0]))]})
    const btns=[...document.querySelectorAll('button')];
    const opt=btns.find(b=>b.className.includes('btn')&&!b.disabled&&!/Comprobar|Siguiente/i.test(b.textContent)&&b.getAttribute('aria-label')!=='Abre el cofre');
    const chk=btns.find(b=>/Comprobar/.test(b.textContent)&&!b.disabled)||btns.find(b=>/Siguiente/.test(b.textContent)&&!b.disabled);
    if (opt) { opt.click(); return 'chose' }
    if (chk) { chk.click(); return 'next' }
    return 'idle'
  })()")
  echo "step $i: $RES"
  case "$RES" in *COLORING-SEEN*) RUW_HITS=$((RUW_HITS+1));; esac
  sleep 0.9
done
if [ "$RUW_HITS" -gt 0 ]; then echo "FAIL: .ruw в тесте-выборе ($RUW_HITS)"; else echo "OK: .ruw в тесте-выборе нет"; fi
$AB screenshot /tmp/render/davai-choice-plain.png >/dev/null 2>&1

echo "=== Сундук: сессия «Test de opciones» до итогов (бот отвечает) ==="
# Только тест-выбор: плитки сборки не отвечают на синтетический
# .click() (нужны pointer-события) — в миксе бот застревает (см. qa-chest-bot.sh)
$AB open http://localhost:$PORT/practice >/dev/null; sleep 2
$AB eval "(() => { const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Test de opciones'); b?.click(); return 'started' })()" >/dev/null
sleep 2
for i in $(seq 1 260); do
  $AB eval "(() => {
    if (!document.querySelector('[role=progressbar][aria-valuemax=\"10\"]')) return 'done'
    const next=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Siguiente' && getComputedStyle(b).visibility==='visible' && !b.disabled)
    if (next) { next.click(); return 'next' }
    const opts=[...document.querySelectorAll('button.btn.justify-start')].filter(b=>b.offsetParent && !b.disabled)
    if (opts.length) { opts[Math.floor(Math.random()*opts.length)].click(); return 'opt' }
    return 'wait'
  })()" >/dev/null
  sleep 0.55
  HAS=$($AB eval "(() => document.body.textContent.includes('Abre el cofre') ? 'yes' : 'no')()" 2>/dev/null)
  [ "$HAS" = "yes" ] && { echo "chest button reached at iter $i"; break; }
done
$AB eval "(() => { const b=document.querySelector('[aria-label=\"Abre el cofre\"]'); if(!b) return 'NO CHEST BTN'; b.click(); return 'opened' })()"
sleep 1.6
$AB eval "(() => { const o=document.querySelector('.chest--open'); if(!o) return 'NOT OPEN'; return JSON.stringify({open: true, sparks: document.querySelectorAll('.chest-spark').length, phrase: document.querySelector('.chest-phrase')?.textContent.trim() ?? 'NO PHRASE', reward: document.body.textContent.match(/(XP de bonus|×2 XP durante|Racha protegida)/)?.[0] ?? '?'}) })()"
$AB screenshot /tmp/render/davai-chest-open.png >/dev/null 2>&1
echo "done"
