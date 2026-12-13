#!/bin/bash
# qa-pos-ring.sh — QA кликабельных колец прогресса (дашборд DAVAI):
# клик по кольцу открывает модалку со словами ТОЛЬКО этой части речи,
# сгруппированными по урокам; закрытие — Escape / ✕ / фон.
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
# Демо-прогресс: v-rabotat выучен (2 верных), v-zhit в процессе (1), n-mama выучено
$AB storage local set davai.progress '{"version":1,"words":{"v-rabotat":{"correct":2,"wrong":0,"knownAt":1},"v-zhit":{"correct":1,"wrong":0},"n-mama":{"correct":3,"wrong":0,"knownAt":2}},"phrases":{},"answers":{"correct":5,"wrong":0},"streakDates":[],"achievements":{},"settings":{},"updatedAt":1}' > /dev/null
$AB reload > /dev/null
sleep 4

echo "=== 1. Кольца на месте, у них role=button ==="
$AB eval "(() => { const rings=[...document.querySelectorAll('[role=button]')].filter(e=>e.querySelector('.radial-progress')); return rings.length + ' колец; labels: ' + rings.slice(0,3).map(e=>e.getAttribute('aria-label')).join(' | ') })()"

echo "=== 2. Клик по кольцу «verbos» → модалка со словами по урокам ==="
$AB eval "(() => { const r=[...document.querySelectorAll('[role=button]')].find(e=>(e.getAttribute('aria-label')||'').includes('verbos')); if(!r) return 'NO RING'; r.click(); return 'clicked' })()"
sleep 2
$AB eval "(() => { const m=document.querySelector('.modal'); if(!m) return 'NO MODAL'; const t=m.innerText; return JSON.stringify({header: t.slice(0,50).replace(/\\n/g,' | '), hasLeccion8: t.includes('Lección 8'), hasRabotat: t.includes('рабо́тать'), hasTrabajar: t.includes('trabajar'), hasAprendida: t.includes('aprendida'), hasProgreso: t.includes('en progreso'), hasNueva: t.includes('nueva')}) })()"

echo "=== 3. Escape закрывает ==="
$AB eval "(() => { window.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'})); return 'esc' })()"
sleep 1
$AB eval "(() => document.querySelector('.modal') ? 'MODAL STILL OPEN' : 'closed')()"

echo "=== 4. Другое кольцо — sustantivos: своя часть речи ==="
$AB eval "(() => { const r=[...document.querySelectorAll('[role=button]')].find(e=>(e.getAttribute('aria-label')||'').includes('sustantivos')); if(!r) return 'NO RING'; r.click(); return 'clicked' })()"
sleep 2
$AB eval "(() => { const m=document.querySelector('.modal'); if(!m) return 'NO MODAL'; const t=m.innerText; return JSON.stringify({count: (t.match(/\\d+ \\/ \\d+/)||[])[0], hasMama: t.includes('мама'), noRabotat: !t.includes('рабо́тать'), familia: t.includes('La familia')}) })()"

echo "=== 5. Кнопка ✕ закрывает ==="
$AB eval "(() => { document.querySelector('.modal button[aria-label=Cerrar]')?.click(); return 'x-clicked' })()"
sleep 1
$AB eval "(() => document.querySelector('.modal') ? 'MODAL STILL OPEN' : 'closed')()"
