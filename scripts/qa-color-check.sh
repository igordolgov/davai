#!/bin/bash
# qa-color-check.sh — живая диагностика раскраски davai на прод-сборке:
# сессия «Construir frases», считаем цветные/серые плитки в DOM,
# скриншоты. Сервер поднимается и убивается внутри скрипта.
set -u
APP=${APP:-davai}
PORT=${PORT:-3100}
if [ "$APP" = "vamos" ]; then
  DIR=/home/z/my-project/vamos; LS_KEY=vamos.progress; PORT=${PORT:-3200}
else
  DIR=/home/z/my-project/davai; LS_KEY=davai.progress; PORT=${PORT:-3100}
fi
cd "$DIR"

# сервер: поднять, если не отвечает
if ! curl -s -o /dev/null -w '%{http_code}' "http://localhost:$PORT/" 2>/dev/null | grep -q 200; then
  setsid nohup env PORT=$PORT node .output/server/index.mjs > "/tmp/$APP-server.log" 2>&1 < /dev/null &
  for i in $(seq 1 30); do
    sleep 1
    curl -s -o /dev/null -w '%{http_code}' "http://localhost:$PORT/" 2>/dev/null | grep -q 200 && break
  done
fi
echo "server: $(curl -s -o /dev/null -w '%{http_code}' http://localhost:$PORT/)"

AB="agent-browser"
$AB set viewport 390 844 >/dev/null
$AB open "http://localhost:$PORT/practice" >/dev/null
sleep 2
SEED=$(node "scripts/seed-$APP.mjs" 2>/dev/null || node scripts/seed-davai.mjs)
$AB storage local set "$LS_KEY" "$SEED" >/dev/null
$AB storage local set "${APP}.theme" "$APP-light" >/dev/null
$AB reload >/dev/null
sleep 3

# Настройки: colorTiles должен быть on
$AB eval "(() => { const p=JSON.parse(localStorage.getItem('$LS_KEY')); p.settings=p.settings||{}; p.settings.colorTiles=true; p.settings.stagedBuild=false; localStorage.setItem('$LS_KEY', JSON.stringify(p)); return 'colorTiles=on, staged=off' })()"
$AB reload >/dev/null; sleep 3

# Начать сессию «Construir frases»: найти кнопку режима сборки
$AB snapshot 2>/dev/null | rg -i "construir|build" | head -5
$AB eval "(() => { const b=[...document.querySelectorAll('button, a')].find(x=>x.textContent.toLowerCase().includes('construir')); if(!b) return 'NO BUILD BTN'; b.click(); return 'clicked: '+b.textContent.trim().slice(0,40) })()"
sleep 4

# 12 упражнений: считаем плитки и их классы на каждом экране сборки
report=()
for i in $(seq 1 14); do
  RES=$($AB eval "(() => {
    const tiles=[...document.querySelectorAll('button.word-tile')];
    if (!tiles.length) {
      const skip=[...document.querySelectorAll('button')].find(b=>/^(Дальше|Siguiente|Проверить|Comprobar|Comprobar)$/i.test(b.textContent.trim()));
      if (skip) { skip.click(); return 'skipped' }
      return 'no-tiles'
    }
    const colored=tiles.filter(t=>!t.className.includes('word-tile--none') && !t.className.includes('word-tile--plain'));
    const kinds={};
    tiles.forEach(t=>{ const m=t.className.match(/word-tile--(\\w+)/); const k=m?m[1]:'none'; kinds[k]=(kinds[k]||0)+1 });
    const built=[...document.querySelectorAll('[data-pos]')].length;
    return JSON.stringify({n:tiles.length, colored:colored.length, kinds, built})
  })()")
  echo "step $i: $RES"
  # ответить: нажать Проверить/Дальше если есть
  $AB eval "(() => { const btns=[...document.querySelectorAll('button')]; const chk=btns.find(b=>/Проверить|Comprobar/.test(b.textContent))||btns.find(b=>/Дальше|Siguiente/.test(b.textContent)); if(chk&&!chk.disabled){chk.click();return 'ok'}; return 'none' })()" >/dev/null
  sleep 1.2
done

# скриншот сборки
$AB screenshot /tmp/render/davai-build-color.png 2>/dev/null || mkdir -p /tmp/render && $AB screenshot /tmp/render/davai-build-color.png
echo "shot saved"
