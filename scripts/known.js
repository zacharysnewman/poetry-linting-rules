// Writes src/known.d.ts: every word the linter knows, as a type
import { writeFileSync } from "node:fs"
import { dictionary as cmu } from "cmu-pronouncing-dictionary"
import { words } from "../src/additions.js"
import { words as oldWords } from "../src/old-words.js"

export const knownFile = new URL("../src/known.d.ts", import.meta.url)
export const knownTypes = () => {
  const all = new Set([...Object.keys(cmu).map(word => word.replace(/\(\d+\)$/, "")), ...Object.keys(words), ...Object.keys(oldWords)])
  return `// Made by npm run update-known. Don't edit.\nexport interface Known {\n${
    [...all].sort().map(word => `${JSON.stringify(word)}:1`).join("\n")}\n}\n`
}
if (process.argv[1] === new URL(import.meta.url).pathname) writeFileSync(knownFile, knownTypes())
