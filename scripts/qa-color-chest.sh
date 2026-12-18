#!/bin/bash
# qa-color-chest.sh — прицельный QA: раскраска в сессии «Test de
# opciones» (варианты ES → RU) и сундук на итогах (бот отвечает до конца).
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

echo "=== Раскраска: сессия «Test de opciones» ==="
$AB eval "(() => { const b=[...document.querySelectorAll('button, a')].find(x=>/opciones|Test de opciones/i.test(x.textContent)); if(!b) return 'no btn'; b.click(); return 'started' })()"
sleep 3
for i in $(seq 1 12); do
  RES=$($AB eval "(() => {
    const ruw=[...document.querySelectorAll('.ruw')];
    if (ruw.length) {
      const colored=ruw.filter(s=>/ruw--/.test(s.className));
      return JSON.stringify({ruw: ruw.length, colored: colored.length, classes: [...new Set(colored.map(s=>(s.className.match(/ruw--\\w+/)||[''])[0]))], sample: ruw.slice(0,8).map(s=>s.textContent.trim())})
    }
    const btns=[...document.querySelectorAll('button')];
    const opt=btns.find(b=>b.className.includes('btn')&&!b.disabled&&!/Comprobar|Siguiente/i.test(b.textContent)&&b.getAttribute('aria-label')!=='Abre el cofre');
    const chk=btns.find(b=>/Comprobar/.test(b.textContent)&&!b.disabled)||btns.find(b=>/Siguiente/.test(b.textContent)&&!b.disabled);
    if (opt) { opt.click(); return 'chose' }
    if (chk) { chk.click(); return 'next' }
    return 'idle'
  })()")
  echo "step $i: $RES"
  sleep 0.9
done
$AB screenshot /tmp/render/davai-choice-colors.png >/dev/null 2>&1

echo "=== Сундук: сессия до итогов (бот отвечает) ==="
$AB open http://localhost:$PORT/practice >/dev/null; sleep 2
$AB eval "(() => { const b=[...document.querySelectorAll('button, a')].find(x=>/mixto|Mixto/i.test(x.textContent)); b?.click(); return 'started' })()" >/dev/null
sleep 2
for i in $(seq 1 160); do
  $AB eval "(() => {
    const pool=[...document.querySelectorAll('button.word-tile')].filter(b=>!b.className.includes('invisible'));
    if (pool.length) { pool[0].click(); return 'tile' }
    const btns=[...document.querySelectorAll('button')];
    const comprobar=btns.find(b=>/Comprobar/.test(b.textContent.trim())&&!b.disabled);
    if (comprobar) { comprobar.click(); return 'check' }
    const sig=btns.find(b=>/Siguiente/.test(b.textContent.trim())&&!b.disabled);
    if (sig) { sig.click(); return 'next' }
    // Тест-выбор: клик по первому активному варианту-кнопке (не плитка)
    const opt=btns.find(b=>!b.disabled && !/Comprobar|Siguiente|Abre el cofre|megaphone|audio/i.test(b.textContent) && b.className.includes('btn') && !b.className.includes('word-tile') && !b.className.includes('btn-xs'));
    if (opt) { opt.click(); return 'choose' }
    return 'idle'
  })()" >/dev/null
  HAS=$($AB eval "(() => document.body.textContent.includes('Abre el cofre') ? 'yes' : 'no')()")
  [ "$HAS" = "yes" ] && { echo "chest button reached at iter $i"; break; }
done
$AB eval "(() => { const b=document.querySelector('[aria-label=\"Abre el cofre\"]'); if(!b) return 'NO CHEST BTN'; b.click(); return 'opened' })()"
sleep 1.6
$AB eval "(() => { const o=document.querySelector('.chest--open'); if(!o) return 'NOT OPEN'; return JSON.stringify({open: true, sparks: document.querySelectorAll('.chest-spark').length, phrase: document.querySelector('.chest-phrase')?.textContent.trim() ?? 'NO PHRASE', reward: document.body.textContent.match(/(XP de bonus|×2 XP durante|Racha protegida)/)?.[0] ?? '?'}) })()"
$AB screenshot /tmp/render/davai-chest-open.png >/dev/null 2>&1
echo "done"
