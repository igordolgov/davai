// Демо-прогресс: уроки 1–5 выучены (для QA сборки фраз)
const known = ['ph-privet','ph-zdravstvuyte','ph-spasibo','ph-pozhaluysta','ph-do-svidaniya','ph-poka','ph-izvinite','ph-kak-dela','ph-dobryy-den','ph-dobroe-utro','ph-dobryy-vecher','conj-da','adv-net',
'p-ya','p-ty','p-on','p-ona','p-my','p-vy','p-oni','qw-kto','qw-chto','qw-gde','qw-kak','adv-zdes','adv-tam','adv-seychas',
'n-semya','n-mama','n-papa','n-brat','n-sestra','n-syn','n-doch','n-drug','n-podruga','n-muzh','n-zhena','n-otets','n-mat','n-rebenok','det-moy','det-tvoy','det-nash','det-etot',
'n-chelovek','n-muzhchina','n-zhenshchina','n-student','n-studentka','n-vrach','n-kubinets','n-russkiy',
'n-khleb','n-voda','n-moloko','n-kofe','n-chay','n-sup','n-maslo']
const words = {}
for (const id of known) words[id] = { correct: 3, wrong: 0, knownAt: 1 }
const p = { version: 1, words, phrases: {}, answers: { correct: 60, wrong: 2 }, streakDates: ['2026-11-28','2026-11-29'], achievements: {}, settings: {}, updatedAt: Date.now() }
console.log(JSON.stringify(p))
