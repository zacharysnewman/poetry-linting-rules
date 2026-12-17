import { writeFileSync } from "node:fs"
import { Linter } from "eslint"
import plugin from "../src/index.js"
import { classicPoems } from "./classics.js"

// What each rule's entries usually mean, checked by hand
const NOTES = {
  structure: "Words the dictionary doesn't have",
  syllables: "Lines where the poet left the form, or says a word differently",
  meter: "Names with an unusual stress, and describing words said softly",
  rhyme: "British or older accents, rhymes by eye, and loose rhymes",
  "no-eye-rhyme": "Words that rhymed once, or only ever by eye",
  "no-homophones": "Rhymes with the same sound before the stressed vowel",
}
export const flaggedFile = new URL("./flagged.txt", import.meta.url)

// no-repeat is left out, since repeating a word was the fashion
export const flagged = () => {
  const linter = new Linter()
  const found = classicPoems.flatMap(({ form, lines, code }) => linter.verify(code, [plugin.configs.recommended])
    .filter(m => m.ruleId !== "poetry/no-repeat")
    .map(m => ({ rule: m.ruleId.replace("poetry/", ""), text: `${form} | ${lines[m.line - 2]} | ${m.message}` })))
  return Object.entries(NOTES).map(([rule, note]) =>
    [`# ${rule}: ${note}`, ...found.filter(f => f.rule === rule).map(f => f.text)].join("\n")).join("\n\n") + "\n"
}

if (process.argv.includes("--update")) writeFileSync(flaggedFile, flagged())
