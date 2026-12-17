// Puts the app, the rules and their data together in site/, ready to serve
import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs"
import { dictionary as cmu } from "cmu-pronouncing-dictionary"
import lists from "wordlist-english"
import { words as additions } from "../src/additions.js"

const from = path => new URL(`../${path}`, import.meta.url), to = path => from(`site/${path}`)
rmSync(to(""), { recursive: true, force: true })
mkdirSync(to("rules/"), { recursive: true })
for (const file of ["index.html", "app.js", "lint.js", "poems.js"]) cpSync(from(`app/${file}`), to(file))
for (const file of ["additions", "forms", "iambic", "index", "meter", "numbers", "old-rhymes", "old-words", "parse", "pronounce", "rhyme", "words"])
  cpSync(from(`src/${file}.js`), to(`rules/${file}.js`))
cpSync(from("app/cmu.js"), to("rules/cmu.js"))
writeFileSync(to("rules/cmu.csv"), Object.entries(cmu).map(([word, pron]) => `${word},${pron}`).join("\n"))

// Words for the rhyme finder, the commonest first
const RUDE = /fuck|shit|cunt|nigg|fag|bitch|whore|slut|rape|rapist|bastard|piss|wank|cock$|dick$|tits?$|porn|^ass(es|hole)?$|^arse|spic$|kike|dyke|twat|^cum/
const ranks = new Map()
for (const rank of [10, 20, 35]) for (const word of [...lists[`english/${rank}`], ...lists[`english/american/${rank}`]]) {
  const known = word in cmu || word in additions
  if (known && !ranks.has(word) && /^([a-z]{2,}|[ai])$/.test(word) && !RUDE.test(word)) ranks.set(word, rank)
}
writeFileSync(to("common.csv"), ["word,rank", ...[...ranks].map(row => row.join(","))].join("\n"))
