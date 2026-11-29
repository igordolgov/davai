// Установка seed-прогресса через CDP: читаем JSON из stdin, кладём в localStorage
// Использование: node set-storage.mjs <key> <file.json> [url]
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

const [key, file, url] = process.argv.slice(2)
const json = readFileSync(file, 'utf8').trim()

// agent-browser eval: передаём код, который парсит JSON из base64 —
// без проблем с кавычками
const b64 = Buffer.from(json, 'utf8').toString('base64')
const code = `(() => { localStorage.setItem('${key}', decodeURIComponent(escape(atob('${b64}')))); return 'set ' + localStorage.getItem('${key}').length; })()`
const out = execFileSync('agent-browser', ['eval', code], { encoding: 'utf8' })
console.log(out.trim())
if (url) {
  const out2 = execFileSync('agent-browser', ['open', url], { encoding: 'utf8' })
  console.log(out2.trim())
}
