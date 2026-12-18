#!/bin/bash
# qa-features.sh — QA новых функций davai на прод-сборке:
# 1) XP-чип в шапке (есть на всех страницах, число = прогрессу);
# 2) раскраска слов ТОЛЬКО в «Сборке фразы»: в тесте-выборе .ruw нет
#    (запрос пользователя: «убери раскрашивания слов в Практике из
#    всех разделов, кроме Сборки фразы»);
# 3) сундук: открытие → награда + фраза + искры;
# 4) Настройки: блок «Recordatorio» (тумблер + время);
# 5) «Progreso por partes del discurso» скрыт на мобильном при
#    выученном уровне (проверка на сиде с выученным словарём).
set -u
cd /home/z/my-project/davai
PORT=3100
if ! curl -s -o /dev/null -w '%{http_code}' http://localhost:$PORT/ 2>/dev/null | grep -q 200; then
  setsid nohup env PORT=$PORT node .output/server/index.mjs > /tmp/davai-server.log 2>&1 < /dev/null &
  for i in $(seq 1 30); do sleep 1; curl -s -o /dev/null -w '%{http_code}' http://localhost:$PORT/ 2>/dev/null | grep -q 200 && break; done
fi
echo "server: $(curl -s -o /dev/null -w '%{http_code}' http://localhost:$PORT/)"
AB="agent-browser"
$AB set viewport 390 844 >/dev/null
$AB open http://localhost:$PORT/ >/dev/null; sleep 2
SEED=$(node scripts/seed-davai.mjs)
$AB storage local set davai.progress "$SEED" >/dev/null
$AB storage local set davai.theme davai-light >/dev/null
$AB eval "localStorage.removeItem('davai.reminderDone')" >/dev/null
$AB reload >/dev/null; sleep 3

echo "=== 1. XP-чип в шапке ==="
$AB eval "(() => { const c=document.querySelector('.xp-chip'); if(!c) return 'NO CHIP'; return JSON.stringify({chip: c.textContent.trim(), visible: c.offsetParent !== null, top: Math.round(c.getBoundingClientRect().top)}) })()"
$AB eval "(() => { const p=JSON.parse(localStorage.getItem('davai.progress')); return 'xp in progress: ' + (p.xp ?? 0) })()"

echo "=== 2. Раскраска слов только в «Сборке фразы»: сессия теста-выбора ==="
$AB open http://localhost:$PORT/practice >/dev/null; sleep 3
# Микс: листаем несколько упражнений; во ВСЕХ карточках вне сборки .ruw быть не должно
$AB eval "(() => { const b=[...document.querySelectorAll('button, a')].find(x=>/mixto|микс|Mixto/i.test(x.textContent)); if(!b) return 'no mix btn: '+[...document.querySelectorAll('button,a')].map(x=>x.textContent.trim().slice(0,18)).join('|'); b.click(); return 'clicked' })()"
sleep 4
RUW_TOTAL=0
STEPS_SEEN=''
for i in 1 2 3 4 5 6 7 8; do
  RES=$($AB eval "(() => {
    const ruw=[...document.querySelectorAll('.ruw')];
    const pool=[...document.querySelectorAll('button.word-tile')].filter(b=>!b.className.includes('invisible'));
    if (pool.length) return JSON.stringify({kind:'build', ruw: ruw.length, tiles: pool.length})
    if (ruw.length) return JSON.stringify({kind:'COLORING-SEEN', ruw: ruw.length})
    const btns=[...document.querySelectorAll('button')];
    const opt=btns.find(b=>b.className.includes('btn')&&!b.disabled&&!/Comprobar|Siguiente/i.test(b.textContent)&&!b.className.includes('word-tile')&&!b.className.includes('btn-xs'));
    const chk=btns.find(b=>/Comprobar/.test(b.textContent)&&!b.disabled)||btns.find(b=>/Siguiente/.test(b.textContent)&&!b.disabled);
    if (opt) { opt.click(); return 'chose' }
    if (chk) { chk.click(); return 'next' }
    return 'idle'
  })()")
  echo "step $i: $RES"
  case "$RES" in *COLORING-SEEN*) RUW_TOTAL=$((RUW_TOTAL+1));; esac
  sleep 1
  $AB eval "(() => { const btns=[...document.querySelectorAll('button')]; const nxt=btns.find(b=>/Siguiente/.test(b.textContent)&&!b.disabled); if(nxt){nxt.click();return 'ok'}; return '' })()" >/dev/null
  sleep 1
done
if [ "$RUW_TOTAL" -gt 0 ]; then echo "FAIL: .ruw найдены вне сборки ($RUW_TOTAL)"; else echo "OK: .ruw в тесте-выборе нет — раскраска только в «Сборке фразы»"; fi
$AB screenshot /tmp/render/davai-choice-plain.png 2>/dev/null

echo "=== 4. Настройки: Recordatorio ==="
$AB open http://localhost:$PORT/settings >/dev/null; sleep 2
$AB eval "(() => { const l=[...document.querySelectorAll('label')].find(x=>x.textContent.includes('Recordatorio de estudio')); if(!l) return 'NO REMINDER TOGGLE'; const i=l.querySelector('input[type=checkbox]'); const sel=document.querySelector('select')?.closest('label'); const timeSel=[...document.querySelectorAll('select')].map(s=>[...s.options].map(o=>o.value).join(',')).find(v=>v.includes('20:00')); return JSON.stringify({toggle: !!i, checked: i.checked, timeOptions: timeSel ?? 'NO TIME SELECT'}) })()"
$AB screenshot /tmp/render/davai-settings-reminder.png 2>/dev/null

echo "=== 5. Сундук: итоги сессии ==="
# Быстрая сессия: 10 ответов ботом, доходим до итогов
$AB open http://localhost:$PORT/practice >/dev/null; sleep 3
$AB eval "(() => { const b=[...document.querySelectorAll('button, a')].find(x=>/mixto|Mixto/i.test(x.textContent)); b?.click(); return 'start' })()" >/dev/null
for i in $(seq 1 40); do
  $AB eval "(() => {
    // Сборка: кликаем первую плитку пула до полной сборки, потом Comprobar
    const pool=[...document.querySelectorAll('button.word-tile')].filter(b=>!b.className.includes('invisible'));
    if (pool.length) { pool[0].click(); return 'tile' }
    const btns=[...document.querySelectorAll('button')];
    const act=btns.find(b=>/Comprobar|Corregir$/.test(b.textContent.trim())&&!b.disabled)
      || btns.find(b=>/^(Siguiente|Continuar)$/.test(b.textContent.trim())&&!b.disabled)
      || btns.find(b=>/Abre el cofre/.test(b.textContent));
    if (act) { act.click(); return 'act:'+act.textContent.trim().slice(0,14) }
    return 'idle'
  })()" >/dev/null
  RES=$($AB eval "(() => { return document.querySelector('.chest-wrap') ? 'CHEST-OPEN-VISIBLE' : (document.body.textContent.includes('Abre el cofre') ? 'chest-btn' : 'no') })()")
  [ "$RES" = "CHEST-OPEN-VISIBLE" ] && break
done
# Итоги: открыть сундук кликом по aria-label
$AB eval "(() => { const b=document.querySelector('[aria-label=\"Abre el cofre\"]'); if(!b) return 'NO CHEST BTN'; b.click(); return 'opened' })()"
sleep 1.5
$AB eval "(() => { const o=document.querySelector('.chest--open'); if(!o) return 'NOT OPEN'; return JSON.stringify({open: true, sparks: document.querySelectorAll('.chest-spark').length, phrase: document.querySelector('.chest-phrase')?.textContent.trim() ?? 'NO PHRASE', reward: document.body.textContent.match(/(XP de bonus|×2 XP durante|Racha protegida)/)?.[0] ?? '?'}) })()"
$AB screenshot /tmp/render/davai-chest-open.png 2>/dev/null

echo "=== 3. Скрытие «Progreso por partes» при выученном словаре (мобильный) ==="
# Сид со ВСЕМИ словами словаря выученными → levelDone=true → на мобильном секция скрыта
$AB open http://localhost:$PORT/ >/dev/null; sleep 2
ALLSEED=$($AB eval "(() => { return 'x' })()" >/dev/null; node -e "
const { ALL_WORDS } = require('/home/z/my-project/davai/shared/data/words/index.ts');
" 2>/dev/null || true)
# Простой путь: сид из seed-скрипта с расширенным словарём через bun
SEED_ALL=$(bun -e "
import { ALL_WORDS } from './shared/data/words/index.ts'
const words = {}
for (const w of ALL_WORDS) words[w.id] = { correct: 3, wrong: 0, knownAt: 1 }
const p = { version: 1, words, phrases: {}, answers: { correct: 300, wrong: 5 }, streakDates: ['2026-12-17'], achievements: {}, settings: {}, updatedAt: Date.now() }
console.log(JSON.stringify(p))
")
$AB storage local set davai.progress "$SEED_ALL" >/dev/null
$AB reload >/dev/null; sleep 3
$AB eval "(() => { const s=[...document.querySelectorAll('section')].find(x=>x.textContent.includes('Progreso por partes del discurso')); if (!s) return 'SECTION ABSENT (скрыта на мобильном — ок)'; const cs=getComputedStyle(s); return JSON.stringify({display: cs.display, hiddenClass: s.className.includes('hidden')}) })()"
echo "done"
