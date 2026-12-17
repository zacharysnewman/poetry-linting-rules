import assert from "node:assert/strict"
import { readdirSync, readFileSync } from "node:fs"
import { test } from "node:test"
import { Linter } from "eslint"
import plugin from "../src/index.js"
import { examples } from "../app/poems.js"
import { forms } from "../src/forms.js"
import * as tags from "../src/tags.js"
import { classics, haiku, limericks, others } from "./poems.js"

const linter = new Linter()
const lint = code => linter.verify(code, [plugin.configs.recommended])
const poems = [
  ...Object.entries(haiku).map(([name, body]) => [name, `haiku\`${body}\``]),
  ...Object.entries({ ...limericks, ...classics }).map(([name, body]) => [name, `limerick\`${body}\``]),
  ...Object.entries(others).flatMap(([form, poems]) =>
    Object.entries(poems).map(([name, body]) => [`${form}: ${name}`, `${form}\`${body}\``])),
]

for (const [name, code] of poems) {
  test(`recommended config is happy with "${name}"`, () => {
    // Classics repeat words freely, and one hits a known limit covered in rhyme.test.js
    const allowed = name in classics ? ["poetry/no-repeat"] : []
    if (name === "niger") allowed.push("poetry/no-eye-rhyme")
    assert.deepEqual(lint(code).filter(m => !allowed.includes(m.ruleId)).map(m => m.message), [])
  })
}
test("every half-typed poem lints without crashing", () => {
  for (const [, code] of poems) {
    for (let i = code.indexOf("`") + 1; i < code.length; i++) {
      for (const m of lint(`${code.slice(0, i)}\``)) assert.ok(m.ruleId, m.message)
    }
  }
})
test("every rule is recommended, documented and tested", () => {
  const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8")
  const dir = new URL("./rules/", import.meta.url)
  const tests = readdirSync(dir).map(f => readFileSync(new URL(f, dir), "utf8")).join()
  for (const rule of Object.keys(plugin.rules)) {
    assert.ok(plugin.configs.recommended.rules[`poetry/${rule}`], `${rule} is not in recommended`)
    assert.ok(readme.includes(`\`poetry/${rule}\``), `${rule} is not in the README`)
    assert.ok(tests.includes(`testRule("${rule}"`), `${rule} has no tests`)
  }
})
test("every form has a good poem", () => {
  for (const form of Object.keys(forms)) assert.ok(examples[form] || poems.some(([, code]) => code.startsWith(`${form}\``)), form)
})
test("every form has a tag and is in the README", () => {
  const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8")
  for (const form of Object.keys(forms)) assert.ok(readme.includes(`| \`${form}\` |`), form)
  assert.deepEqual(Object.keys(tags).sort(), Object.keys(forms).sort())
})
test("tags strip indentation", () => {
  assert.equal(tags.haiku`
    one
    ${2} three
  `, "one\n2 three")
})
test("only matters of style are warnings", () => {
  const warnings = Object.entries(plugin.configs.recommended.rules).filter(([, level]) => level === "warn")
  assert.deepEqual(warnings.map(([rule]) => rule).sort(), ["poetry/clerihew-name", "poetry/distinct-rhymes", "poetry/double-dactyl-name", "poetry/double-dactyl-word", "poetry/meter", "poetry/no-eye-rhyme", "poetry/no-homophones", "poetry/no-old-rhymes", "poetry/no-old-words", "poetry/no-repeat", "poetry/refrain", "poetry/steady-lines"])
})
test("ESLint comments can let through one rule on one line of a poem", () => {
  const { lynn } = classics
  const bare = `limerick\`${lynn}\``, rules = code => lint(code).map(m => m.ruleId)
  assert.deepEqual(rules(bare), ["poetry/no-repeat"])
  assert.deepEqual(rules(`limerick\`${lynn.trimEnd()}\${/* eslint-disable-line poetry/no-repeat */""}\n\``), [])
  assert.deepEqual(rules(`limerick\`${lynn.trimEnd()}\${/* eslint-disable-line poetry/meter */""}\n\``).filter(Boolean), ["poetry/no-repeat"])
})
