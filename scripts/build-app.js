// Puts the app, the rules and their data together in site/, ready to serve
import { createHash } from "node:crypto"
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { dictionary as cmu } from "cmu-pronouncing-dictionary"
import lists from "wordlist-english"
import { words as additions } from "../src/additions.js"

const from = path => new URL(`../${path}`, import.meta.url), to = path => from(`site/${path}`)
const RULES = ["additions", "forms", "iambic", "index", "letters", "meter", "numbers", "old-rhymes", "old-words", "parse", "pronounce", "refrain", "rhyme", "shape", "words"]
const files = { ...Object.fromEntries(["app", "house", "lint", "poems"].map(f => [`${f}.js`, `app/${f}.js`])), ...Object.fromEntries(RULES.map(f => [`rules/${f}.js`, `src/${f}.js`])) }

// Browsers keep files for a while, so each version of the code gets a folder of its own. Otherwise, after
// an update, a new page could run with old scripts. The dictionary rarely changes, so it stays put
const hash = createHash("sha256")
for (const path of Object.values(files)) hash.update(readFileSync(from(path)))
const version = `v-${hash.digest("hex").slice(0, 8)}`
rmSync(to(""), { recursive: true, force: true })
for (const folder of [`${version}/rules`, "dictionary"]) mkdirSync(to(folder), { recursive: true })
for (const [file, path] of Object.entries(files)) cpSync(from(path), to(`${version}/${file}`))
const page = readFileSync(from("app/index.html"), "utf8"), versioned = page.replace('"./rules/cmu.js"', '"./dictionary/cmu.js"')
  .replace('"./rules/"', `"./${version}/rules/"`).replace('src="app.js"', `src="./${version}/app.js"`)
if (versioned.split(version).length !== 3 || !versioned.includes("./dictionary/cmu.js")) throw new Error("app/index.html has changed, so build-app.js can't point it at its files")
writeFileSync(to("index.html"), versioned)
cpSync(from("app/cmu.js"), to("dictionary/cmu.js"))
writeFileSync(to("dictionary/cmu.csv"), Object.entries(cmu).map(([word, pron]) => `${word},${pron}`).join("\n"))

// Words for the rhyme finder, the commonest first
const RUDE = /fuck|shit|cunt|nigg|fag|bitch|whore|slut|rape|rapist|bastard|piss|wank|cock$|dick$|tits?$|porn|^ass(es|hole)?$|^arse|spic$|kike|dyke|twat|^cum/
const ranks = new Map()
for (const rank of [10, 20, 35]) for (const word of [...lists[`english/${rank}`], ...lists[`english/american/${rank}`]]) {
  const known = word in cmu || word in additions
  if (known && !ranks.has(word) && /^([a-z]{2,}|[ai])$/.test(word) && !RUDE.test(word)) ranks.set(word, rank)
}
writeFileSync(to(`${version}/common.csv`), ["word,rank", ...[...ranks].map(row => row.join(","))].join("\n"))
