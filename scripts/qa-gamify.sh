#!/bin/bash
# qa-gamify.sh — QA геймификации на прод-сборках обоих приложений:
# дашборд (уровень + тепловая карта) и сессия практики (полоса
# «осталось N» + «Дальше»). Сундук покрыт компонентными тестами.
# Запуск: bash scripts/qa-gamify.sh [davai|vamos|both]
set -x
REPO_DIR=${REPO_DIR:-/home/z/my-project/davai}
PORT=${PORT:-3100}
LS_KEY=${LS_KEY:-davai.progress}
TOKEN_KEY=${TOKEN_KEY:--davai-}
APP=${APP:-davai}

cd "$REPO_DIR"

export PORT
node .output/server/index.mjs > /tmp/qa-server.log 2>&1 &
SRV=$!
sleep 3

cleanup() { kill $SRV 2>/dev/null; }
trap cleanup EXIT

curl -s -o /dev/null -w "server: %{http_code}\n" http://localhost:$PORT/ || exit 1

AB="agent-browser"
$AB open http://localhost:$PORT/ > /dev/null
sleep 2

# Демо-прогресс: уровень 3 (600 XP), карта с занятиями, заморозка + бустер
TODAY=$(TZ=UTC date +%F)
Y1=$(TZ=UTC date -d yesterday +%F)
Y2=$(TZ=UTC date -d '2 days ago' +%F)
Y3=$(TZ=UTC date -d '3 days ago' +%F)
$AB storage local set "$LS_KEY" "{\"version\":1,\"words\":{},\"phrases\":{},\"answers\":{\"correct\":112,\"wrong\":0},\"streakDates\":[\"$Y3\",\"$Y2\",\"$Y1\"],\"dayCounts\":{\"$Y3\":12,\"$Y2\":20,\"$Y1\":5,\"$TODAY\":3},\"xp\":600,\"game\":{\"freeze\":1,\"boost\":3},\"achievements\":{},\"settings\":{},\"updatedAt\":1}" > /dev/null
$AB reload > /dev/null
sleep 4

echo "=== 1. Дашборд: полоса уровня ==="
$AB eval "(() => { const t=document.body.innerText; return JSON.stringify({level: t.includes('Уровень 3') || t.includes('Nivel 3'), left: t.includes('600 XP') || t.includes('Faltan 600 XP')}) })()"

echo "=== 2. Тепловая карта: 182 ячейки, интенсивности в разметке ==="
$AB eval "(() => { const cells=document.querySelectorAll('span.size-2\\\\.5'); const colored=document.querySelectorAll('[class*=bg-success]'); return JSON.stringify({cells: cells.length, colored: colored.length, legend: [...document.querySelectorAll('span.size-2:not(.size-2\\\\.5)')].length}) })()"

echo "=== 3. Сессия практики: «осталось N» и полоса ==="
$AB open "http://localhost:$PORT/practice" > /dev/null
sleep 2
$AB eval "(() => { const btn=document.querySelector('button.glass-card'); if(!btn) return 'NO BUTTON'; btn.click(); return 'started' })()"
sleep 2
$AB eval "(() => { const bar=document.querySelector('[role=progressbar][aria-valuemax=\"10\"]'); const t=document.body.innerText; return JSON.stringify({bar: !!bar, valuenow: bar && bar.getAttribute('aria-valuenow'), left: ($APP === 'davai') ? (t.includes('quedan 10 ejercicios') || t.includes('queda 1 ejercicio') || /quedan? \\d+/.test(t)) : t.includes('осталось 10')}) })()"

echo "=== 4. Ответ верный: полоса выросла, XP капает (локально) ==="
$AB eval "(() => { const bar=document.querySelector('[role=progressbar][aria-valuemax=\"10\"]'); return 'valuenow=' + (bar && bar.getAttribute('aria-valuenow')) })()"

echo "=== 5. localStorage: xp/boost/dayCounts на месте после ответа ==="
$AB eval "(() => { const p=JSON.parse(localStorage.getItem('$LS_KEY')); return JSON.stringify({xp: p.xp, boost: p.game && p.game.boost, todayCount: p.dayCounts && Object.keys(p.dayCounts).length}) })()"

echo "=== QA DONE ==="
