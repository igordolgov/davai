#!/bin/bash
# qa-color-mobile.sh — мобильный вид цветного режима + тёмная тема:
# 390×844 (iPhone), сборка фразы с включённым цветом. Снимаем
# пул плиток и собранную фразу, обе темы.
set -x
cd /home/z/my-project/davai

PORT=3100
export PORT
node .output/server/index.mjs > /tmp/davai-server.log 2>&1 &
SRV=$!
sleep 3

cleanup() { kill $SRV 2>/dev/null; }
trap cleanup EXIT

AB="agent-browser"
$AB set viewport 390 844 > /dev/null
$AB open http://localhost:$PORT/ > /dev/null
sleep 2
$AB storage local set davai.progress '{"version":1,"words":{"v-rabotat":{"correct":2,"wrong":0,"knownAt":1},"v-zhit":{"correct":1,"wrong":0},"n-mama":{"correct":3,"wrong":0,"knownAt":2},"v-est":{"correct":2,"wrong":0},"n-voda":{"correct":2,"wrong":0},"n-khleb":{"correct":2,"wrong":0},"v-pit":{"correct":2,"wrong":0},"n-moloko":{"correct":2,"wrong":0},"v-khotet":{"correct":2,"wrong":0},"n-kofe":{"correct":2,"wrong":0},"n-chai":{"correct":2,"wrong":0},"v-govorit":{"correct":2,"wrong":0},"v-chitat":{"correct":2,"wrong":0},"n-kniga":{"correct":2,"wrong":0},"v-slushat":{"correct":2,"wrong":0},"n-muzyka":{"correct":2,"wrong":0},"v-smotret":{"correct":2,"wrong":0},"n-telefon":{"correct":2,"wrong":0},"n-dom":{"correct":2,"wrong":0},"n-rabota":{"correct":2,"wrong":0},"n-shkola":{"correct":2,"wrong":0},"n-mashina":{"correct":2,"wrong":0},"n-gorod":{"correct":2,"wrong":0},"n-ulitsa":{"correct":2,"wrong":0},"n-magazin":{"correct":2,"wrong":0},"n-kafe":{"correct":2,"wrong":0},"n-drug":{"correct":2,"wrong":0},"n-semya":{"correct":2,"wrong":0},"n-papa":{"correct":2,"wrong":0},"n-rebenok":{"correct":2,"wrong":0},"pn-ya":{"correct":2,"wrong":0},"pn-ty":{"correct":2,"wrong":0},"pn-on":{"correct":2,"wrong":0},"pn-ona":{"correct":2,"wrong":0},"pn-my":{"correct":2,"wrong":0},"pn-vy":{"correct":2,"wrong":0},"pn-oni":{"correct":2,"wrong":0},"qw-kto":{"correct":2,"wrong":0},"qw-chto":{"correct":2,"wrong":0},"qw-gde":{"correct":2,"wrong":0}},"phrases":{},"answers":{"correct":5,"wrong":0},"streakDates":[],"achievements":{},"settings":{},"updatedAt":1}' > /dev/null
$AB reload > /dev/null
sleep 3

rm -rf /tmp/render/qa-color-m && mkdir -p /tmp/render/qa-color-m

$AB open "http://localhost:$PORT/practice" > /dev/null
sleep 3
$AB eval "(() => { const b=[...document.querySelectorAll('button, a')].find(e=>/Construir/i.test(e.innerText)); if(!b) return 'NO BUILD BUTTON'; b.click(); return 'clicked' })()"
sleep 3
$AB screenshot /tmp/render/qa-color-m/m1.png > /dev/null

# Ответить верно: собрать фразу кликами по плиткам в порядке эталона,
# затем Comprobar → скрин с зелёным/красным фидбеком
$AB eval "(() => {
  const phrase = (document.querySelector('.text-2xl, h1, .card h2')?.innerText || '').trim();
  return phrase;
})()" > /tmp/render/qa-color-m/question.txt
cat /tmp/render/qa-color-m/question.txt

# Тёмная тема
$AB eval "(() => { document.documentElement.setAttribute('data-theme','davai-dark'); return 'dark' })()" > /dev/null
sleep 1
$AB screenshot /tmp/render/qa-color-m/m-dark.png > /dev/null

echo done; ls -la /tmp/render/qa-color-m/
