#!/bin/bash
# qa-davai.sh — браузерный QA практики ¡Davai!:
#   1) «Construir frases»: подсказка на испанском, собранные
#      плитки СЕРЫЕ (word-tile--plain), фидбек на испанском;
#   2) тест по слову исп → рус;
#   3) страница «Frases»: русская фраза + испанский перевод.
cd /home/z/my-project/davai
PORT=3300
export PORT
node .output/server/index.mjs > /tmp/davai-server.log 2>&1 &
SRV=$!
sleep 4
trap "kill $SRV 2>/dev/null" EXIT
curl -s -o /dev/null -w "server: %{http_code}\n" http://localhost:$PORT/ || exit 1
AB="agent-browser"
$AB set device "iPhone 14"

# --- прогресс: уроки 1–4 выучены (порог 2) + фразы ---
$AB open http://localhost:$PORT/practice > /dev/null
sleep 2
$AB storage local set davai.progress '{"version":1,"words":{"i-privet":{"correct":3,"wrong":0,"knownAt":1},"i-zdravstvujte":{"correct":3,"wrong":0,"knownAt":1},"i-do-svidanija":{"correct":3,"wrong":0,"knownAt":1},"i-poka":{"correct":3,"wrong":0,"knownAt":1},"i-spasibo":{"correct":3,"wrong":0,"knownAt":1},"i-pozhalujsta":{"correct":3,"wrong":0,"knownAt":1},"i-izvinite":{"correct":3,"wrong":0,"knownAt":1},"a-da":{"correct":3,"wrong":0,"knownAt":1},"a-net":{"correct":3,"wrong":0,"knownAt":1},"a-khorosho":{"correct":3,"wrong":0,"knownAt":1},"p-ya":{"correct":3,"wrong":0,"knownAt":1},"p-ty":{"correct":3,"wrong":0,"knownAt":1},"p-on":{"correct":3,"wrong":0,"knownAt":1},"p-ona":{"correct":3,"wrong":0,"knownAt":1},"p-my":{"correct":3,"wrong":0,"knownAt":1},"p-vy":{"correct":3,"wrong":0,"knownAt":1},"p-oni":{"correct":3,"wrong":0,"knownAt":1},"q-kto":{"correct":3,"wrong":0,"knownAt":1},"q-chto":{"correct":3,"wrong":0,"knownAt":1},"v-znat":{"correct":3,"wrong":0,"knownAt":1},"n-semya":{"correct":3,"wrong":0,"knownAt":1},"n-mama":{"correct":3,"wrong":0,"knownAt":1},"n-papa":{"correct":3,"wrong":0,"knownAt":1},"n-brat":{"correct":3,"wrong":0,"knownAt":1},"n-sestra":{"correct":3,"wrong":0,"knownAt":1},"n-syn":{"correct":3,"wrong":0,"knownAt":1},"n-doch":{"correct":3,"wrong":0,"knownAt":1},"n-muzh":{"correct":3,"wrong":0,"knownAt":1},"n-zhena":{"correct":3,"wrong":0,"knownAt":1},"n-drug":{"correct":3,"wrong":0,"knownAt":1},"n-kofe":{"correct":3,"wrong":0,"knownAt":1},"n-chay":{"correct":3,"wrong":0,"knownAt":1},"n-voda":{"correct":3,"wrong":0,"knownAt":1},"n-pivo":{"correct":3,"wrong":0,"knownAt":1},"n-moloko":{"correct":3,"wrong":0,"knownAt":1},"n-sok":{"correct":3,"wrong":0,"knownAt":1},"n-menyu":{"correct":3,"wrong":0,"knownAt":1},"n-schet":{"correct":3,"wrong":0,"knownAt":1},"n-sakhar":{"correct":3,"wrong":0,"knownAt":1},"n-sol":{"correct":3,"wrong":0,"knownAt":1},"v-xotet":{"correct":3,"wrong":0,"knownAt":1},"v-lyubit":{"correct":3,"wrong":0,"knownAt":1}},"answers":{"correct":50,"wrong":0},"streakDates":[],"achievements":{},"settings":{}}' > /dev/null

echo "=== 1. Сборка фразы: подсказка (исп.) и плитки ==="
$AB open http://localhost:$PORT/practice > /dev/null
sleep 2.5
$AB eval "[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Construir frases'))?.click(); 'build-started'"
sleep 2.5
$AB eval "(() => { const hint=document.querySelector('.card h2')?.textContent?.trim(); const pool=[...document.querySelectorAll('button.word-tile')].filter(b=>b.offsetParent); return JSON.stringify({ hint, pool: pool.slice(0,8).map(b=>b.textContent.trim()) }) })()"

echo "=== 2. Клик по плитке: собранная плитка СЕРАЯ? ==="
$AB eval "(() => { const pool=[...document.querySelectorAll('button.word-tile')].filter(b=>b.offsetParent&&!b.closest('[aria-label=\"Frase construida\"]')); const t=pool.find(b=>/я|ты|вы|мы|тебе/i.test(b.textContent.trim()))||pool[0]; if(!t) return 'NO_POOL'; const txt=t.textContent.trim(); t.click(); return 'clicked:'+txt })()"
sleep 0.8
$AB eval "(() => { const zone=document.querySelector('[aria-label=\"Frase construida\"]'); const built=zone?.querySelector('button.word-tile'); if(!built) return 'NO_BUILT'; const cs=getComputedStyle(built); return JSON.stringify({ text: built.textContent.trim(), bg: cs.backgroundColor, isPlain: built.className.includes('word-tile--plain'), isPrimary: built.className.includes('btn-primary') }) })()"

echo "=== 3. Скриншот сборки ==="
$AB screenshot /tmp/davai-build.png && echo "screenshot saved"

echo "=== 4. Страница Frases: русская фраза + перевод ==="
$AB open http://localhost:$PORT/phrases > /dev/null
sleep 2.5
$AB eval "(() => { const rows=[...document.querySelectorAll('.card')].slice(0,4).map(c=>c.textContent.replace(/\s+/g,' ').trim().slice(0,90)); return JSON.stringify(rows) })()"
