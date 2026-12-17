#!/bin/bash
# qa-color-look.sh — скриншоты цветного режима «Сборки фразы» на прод-сборке:
# смотрим, насколько ВИДНА ролевая раскраска плиток (жалоба пользователя:
# «практически нет раскраски»). Снимаем несколько упражнений подряд,
# обе темы.
set -x
cd /home/z/my-project/davai

PORT=3100
export PORT
node .output/server/index.mjs > /tmp/davai-server.log 2>&1 &
SRV=$!
sleep 3

cleanup() { kill $SRV 2>/dev/null; }
trap cleanup EXIT

curl -s -o /dev/null -w "server: %{http_code}\n" http://localhost:$PORT/ || exit 1

AB="agent-browser"
$AB open http://localhost:$PORT/ > /dev/null
sleep 2
# Прогресс ученика середины курса: ~40 выученных слов (уроки 1-8)
$AB storage local set davai.progress '{"version":1,"words":{"v-rabotat":{"correct":2,"wrong":0,"knownAt":1},"v-zhit":{"correct":1,"wrong":0},"n-mama":{"correct":3,"wrong":0,"knownAt":2},"v-est":{"correct":2,"wrong":0},"n-voda":{"correct":2,"wrong":0},"n-khleb":{"correct":2,"wrong":0},"v-pit":{"correct":2,"wrong":0},"n-moloko":{"correct":2,"wrong":0},"v-khotet":{"correct":2,"wrong":0},"n-kofe":{"correct":2,"wrong":0},"n-chai":{"correct":2,"wrong":0},"v-govorit":{"correct":2,"wrong":0},"v-chitat":{"correct":2,"wrong":0},"n-kniga":{"correct":2,"wrong":0},"v-slushat":{"correct":2,"wrong":0},"n-muzyka":{"correct":2,"wrong":0},"v-smotret":{"correct":2,"wrong":0},"n-telefon":{"correct":2,"wrong":0},"n-dom":{"correct":2,"wrong":0},"n-rabota":{"correct":2,"wrong":0},"n-shkola":{"correct":2,"wrong":0},"n-mashina":{"correct":2,"wrong":0},"n-gorod":{"correct":2,"wrong":0},"n-ulitsa":{"correct":2,"wrong":0},"n-magazin":{"correct":2,"wrong":0},"n-kafe":{"correct":2,"wrong":0},"n-drug":{"correct":2,"wrong":0},"n-semya":{"correct":2,"wrong":0},"n-papa":{"correct":2,"wrong":0},"n-rebenok":{"correct":2,"wrong":0},"pn-ya":{"correct":2,"wrong":0},"pn-ty":{"correct":2,"wrong":0},"pn-on":{"correct":2,"wrong":0},"pn-ona":{"correct":2,"wrong":0},"pn-my":{"correct":2,"wrong":0},"pn-vy":{"correct":2,"wrong":0},"pn-oni":{"correct":2,"wrong":0},"qw-kto":{"correct":2,"wrong":0},"qw-chto":{"correct":2,"wrong":0},"qw-gde":{"correct":2,"wrong":0}},"phrases":{},"answers":{"correct":5,"wrong":0},"streakDates":[],"achievements":{},"settings":{},"updatedAt":1}' > /dev/null
$AB reload > /dev/null
sleep 3

rm -rf /tmp/render/qa-color && mkdir -p /tmp/render/qa-color

# Заходим в практику → режим «Сборка фразы» (construir)
$AB open "http://localhost:$PORT/practice" > /dev/null
sleep 3
$AB screenshot /tmp/render/qa-color/menu.png > /dev/null

# Клик по карточке «Construir frases»
$AB eval "(() => { const b=[...document.querySelectorAll('button, a')].find(e=>/Construir/i.test(e.innerText)); if(!b) return 'NO BUILD BUTTON: ' + document.body.innerText.slice(0,200); b.click(); return 'clicked' })()"
sleep 3
$AB screenshot /tmp/render/qa-color/ex1.png > /dev/null

# «Дальше» × 4 — разные упражнения
for i in 2 3 4 5; do
  $AB eval "(() => { const b=[...document.querySelectorAll('button')].find(e=>/^Siguiente/.test(e.innerText)); if(b) b.click(); return b?'next':'NO NEXT' })()" > /dev/null
  sleep 2
  $AB screenshot /tmp/render/qa-color/ex$i.png > /dev/null
done

echo "screenshots done"
ls -la /tmp/render/qa-color/
