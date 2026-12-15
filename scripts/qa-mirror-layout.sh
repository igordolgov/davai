#!/bin/bash
# qa-mirror-layout.sh — QA зеркального переноса ручных правок vamos
# (a14d0dc «компоновка на начальной странице на десктопе» +
# 29a1ea6 «цвет обводки карандаша») в davai:
#   1) десктоп 1366×900: грид дашборда 4 колонки, герой span 2,
#      GameCard — СВОЯ колонка рядом с героем (не под карточками
#      повторения), повторения — следующая колонка; без overflow
#   2) мобильный 390×844 и 360×740: тепловая карта выше карточек
#      повторения, без горизонтального overflow
#   3) практика: у кнопки «Corregir la frase» (✎) обводка border-gray-500
# Запуск: APP=davai REPO_DIR=/home/z/my-project/davai PORT=3100 bash scripts/qa-mirror-layout.sh
set -e
REPO_DIR=${REPO_DIR:-/home/z/my-project/davai}
PORT=${PORT:-3100}
APP=${APP:-davai}
if [[ $APP == davai ]]; then
  LS_KEY=${LS_KEY:-davai.progress}; MIRROR_KEY=vamos.progress
else
  LS_KEY=${LS_KEY:-vamos.progress}; MIRROR_KEY=davai.progress
fi

cd "$REPO_DIR"

export PORT
node .output/server/index.mjs > /tmp/qa-mirror-server.log 2>&1 &
SRV=$!
sleep 3
cleanup() { kill $SRV 2>/dev/null; }
trap cleanup EXIT

curl -s -o /dev/null -w "server: %{http_code}\n" http://localhost:$PORT/ || exit 1

AB="agent-browser"

fail() { echo "QA FAIL: $1"; exit 1; }

check() { python3 -c "import json;print(json.dumps(json.loads(json.loads(open('$1').read()))))" > "$1.d"; cat "$1.d"; }

# Демо-прогресс: 40 выученных слов + 8 «в процессе» (карточка
# повторения) + остальные новые (SRS к показу), уровень 3 (600 XP)
SEED=$(node -e "
const fs=require('fs');
const src=fs.readFileSync('shared/data/curriculum.ts','utf8');
const ids=[...src.matchAll(/'([a-z0-9-]+)'/g)].map(m=>m[1]).filter(s=>/^(p|v|n|a|d|qw|c|num|cstr|prep|adv|ph|conj|det)-/.test(s));
const words={};
ids.slice(0,40).forEach((id)=>{words[id]={correct:5,wrong:0,knownAt:1}});
ids.slice(40,48).forEach((id)=>{words[id]={correct:1,wrong:0}});
const p={version:1,words,phrases:{},answers:{correct:60,wrong:2},streakDates:['2026-12-10','2026-12-11','2026-12-12'],dayCounts:{'2026-12-10':12,'2026-12-11':20,'2026-12-12':5},xp:600,game:{freeze:1,boost:3},achievements:{},settings:{},updatedAt:Date.now()};
console.log(JSON.stringify(p));
")

# ---------- 1. Десктоп 1366×900: GameCard — своя колонка ----------
$AB set viewport 1366 900 > /dev/null
$AB open http://localhost:$PORT/ > /dev/null
sleep 2
$AB eval "localStorage.removeItem('$LS_KEY'); localStorage.removeItem('$MIRROR_KEY')" > /dev/null
$AB storage local set "$LS_KEY" "$SEED" > /dev/null
$AB reload > /dev/null
sleep 4

$AB eval "(() => {
  const hero = document.querySelector('section.hero');
  // GameCard — section.card c aria-label «Actividad»
  const gc = [...document.querySelectorAll('section.card')].find(
    (e) => e.getAttribute('aria-label') === 'Actividad');
  // Колонка повторений: div, следующий за GameCard среди детей грида
  const grid = gc ? gc.parentElement : null;
  const kids = grid ? [...grid.children] : [];
  const gi = kids.indexOf(gc);
  const next = gi >= 0 ? kids[gi + 1] : null;
  const cols = grid ? getComputedStyle(grid).gridTemplateColumns.split(' ').length : 0;
  const r = (e) => e ? e.getBoundingClientRect() : null;
  const h = r(hero), g = r(gc), n = r(next);
  const row = (a, b) => a && b ? Math.abs(a.top - b.top) < 20 : false;
  const colsIdx = (e) => e ? Math.round((e.left + 2 - grid.getBoundingClientRect().left) / ((grid.getBoundingClientRect().width + 8) / cols)) + 1 : -1;
  return JSON.stringify({
    found: !!gc, gridCols: cols,
    heroSpan2: hero ? getComputedStyle(hero).gridColumnEnd === 'span 2' || getComputedStyle(hero).gridColumn.includes('span 2') : false,
    sameRowHero: row(h, g),
    gcRightOfHero: h && g ? g.left >= h.right - 4 : false,
    nextRightOfGc: g && n ? n.left >= g.right - 4 : false,
    sameRowNext: row(g, n),
    gcCol: colsIdx(g),
    fit: document.documentElement.scrollHeight - window.innerHeight,
    hov: document.documentElement.scrollWidth - window.innerWidth
  });
})()" > /tmp/qa-mirror-desktop.json
check /tmp/qa-mirror-desktop.json
python3 -c "
import json; d=json.load(open('/tmp/qa-mirror-desktop.json.d'))
assert d['found'], 'десктоп: GameCard (aria-label Actividad) не найдена'
assert d['gridCols']==4, f\"десктоп: у грида {d['gridCols']} колонок вместо 4\"
assert d['heroSpan2'], 'десктоп: герой не занимает 2 колонки'
assert d['sameRowHero'], 'десктоп: GameCard не в одном ряду с героем'
assert d['gcRightOfHero'], 'десктоп: GameCard не правее героя'
assert d['nextRightOfGc'] and d['sameRowNext'], 'десктоп: повторения не в следующей колонке за GameCard'
assert d['gcCol']==3, f\"десктоп: GameCard в колонке {d['gcCol']} вместо 3\"
assert d['hov']==0, 'десктоп: горизонтальный overflow'
assert d['fit']<=0, f\"десктоп: дашборд не умещается (fit={d['fit']})\"
"

# ---------- 2. Мобильный 390×844: карта выше повторений ----------
$AB set viewport 390 844 > /dev/null
$AB reload > /dev/null
sleep 3
$AB eval "(() => {
  const gc = [...document.querySelectorAll('section.card')].find(
    (e) => e.getAttribute('aria-label') === 'Actividad');
  // Первая карточка повторения: ссылка на /practice с текстом «repasar»
  const rev = [...document.querySelectorAll('a')].find(
    (e) => e.getAttribute('href') === '/practice' && e.offsetParent !== null);
  const g = gc ? gc.getBoundingClientRect() : null;
  const r = rev ? rev.getBoundingClientRect() : null;
  return JSON.stringify({
    found: !!gc, revFound: !!rev,
    gcAboveRev: g && r ? g.top < r.top : null,
    hov: document.documentElement.scrollWidth - window.innerWidth
  });
})()" > /tmp/qa-mirror-mobile.json
check /tmp/qa-mirror-mobile.json
python3 -c "
import json; d=json.load(open('/tmp/qa-mirror-mobile.json.d'))
assert d['found'], 'мобильный: GameCard не найдена'
assert d['revFound'], 'мобильный: карточка повторения не найдена (сид?)'
assert d['gcAboveRev'], 'мобильный: тепловая карта не выше карточек повторения'
assert d['hov']==0, 'мобильный: горизонтальный overflow'
"
$AB screenshot /tmp/qa-mirror-mobile-$APP.png > /dev/null

# Узкий экран 360×740
$AB set viewport 360 740 > /dev/null
$AB reload > /dev/null
sleep 3
$AB eval "(() => JSON.stringify({
  gc: !!([...document.querySelectorAll('section.card')].find((e) => e.getAttribute('aria-label') === 'Actividad' && e.offsetParent !== null)),
  hov: document.documentElement.scrollWidth - window.innerWidth
}))()" > /tmp/qa-mirror-narrow.json
check /tmp/qa-mirror-narrow.json
python3 -c "
import json; d=json.load(open('/tmp/qa-mirror-narrow.json.d'))
assert d['gc'] and d['hov']==0, '360px: нет карты или есть горизонтальный overflow'
"

# ---------- 3. Практика: у ✎ обводка border-gray-500 ----------
$AB set viewport 390 844 > /dev/null
$AB open "http://localhost:$PORT/practice" > /dev/null
sleep 4
$AB eval "(() => { const btn=document.querySelector('button.glass-card'); if(!btn) return 'NO BUTTON'; btn.click(); return 'started' })()"
sleep 2
$AB eval "(() => {
  const fix = [...document.querySelectorAll('button')].find(
    (e) => e.getAttribute('aria-label') === 'Corregir la frase' && e.offsetParent !== null);
  if (!fix) return JSON.stringify({ found: false });
  const cl = [...fix.classList];
  return JSON.stringify({ found: true,
    gray: cl.includes('border-gray-500'),
    primary: cl.includes('border-primary') });
})()" > /tmp/qa-mirror-fixbtn.json
check /tmp/qa-mirror-fixbtn.json
python3 -c "
import json; d=json.load(open('/tmp/qa-mirror-fixbtn.json.d'))
assert d['found'], 'практика: кнопка Corregir la frase не найдена'
assert d['gray'] and not d['primary'], 'практика: у ✎ обводка не border-gray-500'
"

echo "ВСЕ ПРОВЕРКИ ПРОЙДЕНЫ"
