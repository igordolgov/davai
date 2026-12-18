#!/bin/bash
# qa-guia-suaves-yry.sh — QA двух новых тем Guía («Consonantes suaves»,
# «Cómo pronunciar la letra ы»): карточки на месте, тема раскрывается,
# таблицы без горизонтальной прокрутки на мобильном 390×844, скриншоты.
set -e
REPO_DIR=${REPO_DIR:-/home/z/my-project/davai}
PORT=${PORT:-3100}
cd "$REPO_DIR"
export PORT
node .output/server/index.mjs > /tmp/qa-suaves-server.log 2>&1 &
SRV=$!
sleep 3
cleanup() { kill $SRV 2>/dev/null; }
trap cleanup EXIT

curl -s -o /dev/null -w "server: %{http_code}\n" http://localhost:$PORT/ || exit 1

AB="agent-browser"
$AB set viewport 390 844 > /dev/null
$AB open http://localhost:$PORT/reference > /dev/null
sleep 3

# список заголовков всех карточек — обе новые темы на месте?
$AB eval "(() => {
  const titles = [...document.querySelectorAll('button.card-body h2')].map(h => h.textContent.trim());
  return JSON.stringify({ n: titles.length, suaves: titles.findIndex(t => t.includes('Consonantes suaves')), yry: titles.findIndex(t => t.includes('letra ы')) });
})()" > /tmp/qa-suaves-idx.json
python3 -c "import json;print(json.dumps(json.loads(json.loads(open('/tmp/qa-suaves-idx.json').read()))))"
IDX=$(python3 -c "import json;print(json.loads(json.loads(open('/tmp/qa-suaves-idx.json').read()))['suaves'])")
IDY=$(python3 -c "import json;print(json.loads(json.loads(open('/tmp/qa-suaves-idx.json').read()))['yry'])")

for PAIR in "suaves $IDX" "yry $IDY"; do
  NAME=$(echo $PAIR | cut -d' ' -f1)
  I=$(echo $PAIR | cut -d' ' -f2)
  $AB eval "(() => { [...document.querySelectorAll('button.card-body')][$I].click(); return '\"ok\"'; })()" > /dev/null
  sleep 1
  $AB eval "(() => {
    const vis = (w) => getComputedStyle(w).visibility === 'visible' && w.clientWidth > 0;
    const wraps = [...document.querySelectorAll('.overflow-x-auto')].filter(vis);
    const card = [...document.querySelectorAll('.card')].find(c => c.querySelector('h2')?.textContent?.includes($I === $IDX ? 'Consonantes suaves' : 'letra ы'));
    const pCount = card ? card.querySelectorAll('p.text-sm').length : 0;
    const liCount = card ? card.querySelectorAll('ul li').length : 0;
    const exCount = card ? card.querySelectorAll('.bg-base-200').length : 0;
    return JSON.stringify({
      pageHov: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      tables: wraps.length,
      bad: wraps.filter(w => w.scrollWidth > w.clientWidth + 1).length,
      pCount, liCount, exCount,
    });
  })()" > /tmp/qa-suaves-$NAME.json
  python3 -c "import json;print('$NAME', json.dumps(json.loads(json.loads(open('/tmp/qa-suaves-$NAME.json').read()))))"
  $AB screenshot /tmp/qa-guia-$NAME.png > /dev/null
  $AB eval "(() => { [...document.querySelectorAll('button.card-body')][$I].click(); return '\"ok\"'; })()" > /dev/null
  sleep 0.3
done

python3 - <<'EOF'
import json
ok = True
for name in ('suaves', 'yry'):
    d = json.loads(json.loads(open(f'/tmp/qa-suaves-{name}.json').read()))
    assert d['pageHov'] == 0, f'{name}: горизонтальный overflow {d["pageHov"]}px'
    assert d['bad'] == 0, f'{name}: таблиц с прокруткой {d["bad"]}'
    assert d['pCount'] >= 1 and d['liCount'] >= 3 and d['exCount'] >= 5, f'{name}: блоки не отрисовались {d}'
    print(f"QA {name}: ок — таблицы {d['tables']} без прокрутки, текст+пункты+примеры на месте")
print('QA GUIA SUAVES+YRY: PASS')
EOF
