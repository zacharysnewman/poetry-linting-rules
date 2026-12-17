import assert from "node:assert/strict"
import { test } from "node:test"
import { Linter } from "eslint"
import plugin from "../src/index.js"
import { haiku } from "../src/tags.js"

const ALL = Object.keys(plugin.rules)
const linter = new Linter()

// Returns "rule | underlined text | message" for each problem
const lintSource = (source, rules = ALL) => linter.verify(source, [{
  plugins: { poetry: plugin },
  rules: Object.fromEntries(rules.map(r => [`poetry/${r}`, "error"])),
}]).map(m => {
  assert.ok(m.ruleId, m.message)
  assert.equal(m.line, m.endLine)
  const underlined = source.split("\n")[m.line - 1].slice(m.column - 1, m.endColumn - 1)
  return `${m.ruleId.replace("poetry/", "")} | ${underlined} | ${m.message}`
})
const lint = (tag, lines, rules) => lintSource(`${tag}\`\n  ${lines.join("\n  ")}\n\``, rules)

const LIMERICK = [
  "A coder who wanted to rhyme", "Had types check the beat all the time",
  "When one foot was wrong", "Or a line ran too long", "The build would go red on a dime",
]
const HAIKU = ["Red lines fade to green", "The compiler holds its breath", "The build passes now"]
const swap = (poem, changes) => poem.map((line, i) => changes[i + 1] ?? line)

const check = (name, tag, lines, expected) => test(`${tag}: ${name}`, () => {
  assert.deepEqual(lint(tag, lines).sort(), [...expected].sort())
  // Each rule reports the same thing when it runs alone
  for (const rule of ALL) {
    assert.deepEqual(lint(tag, lines, [rule]), expected.filter(e => e.startsWith(`${rule} |`)))
  }
})

const L = changes => swap(LIMERICK, changes)
check("valid", "limerick", LIMERICK, [])
check("missing line", "limerick", LIMERICK.slice(0, 4),
  ["structure | limerick | A limerick has 5 lines, got 4."])
check("blank line", "limerick", L({ 3: "" }), ["structure | limerick | Line 3 is blank."])
check("unknown word", "limerick", L({ 2: "Had blorptypes check all of the time" }),
  ["structure | blorptypes | Can't pronounce \"blorptypes\"."])
check("broken meter", "limerick", L({ 2: "Had linters checking all the time" }),
  ["meter | Had linters checking all the time | Meter breaks at \"checking\" (expected da-DUM-da-da-DUM-da-da-DUM)."])
check("bad rhyme", "limerick", L({ 5: "The build would go red on the line" }),
  ["rhyme | line | \"line\" doesn't rhyme with \"rhyme\"."])
check("repeated word", "limerick", L({ 5: "The build would go red all the time" }),
  ["no-repeat | time | \"time\" is rhymed with itself (line 2)."])
check("homophone", "limerick", L({ 5: "The build would go red on the rime" }),
  ["no-homophones | rime | \"rime\" sounds the same as \"rhyme\" (line 1) from the rhyming syllable on."])
check("different onset is a fair rhyme", "limerick", L({ 5: "The build would go red for the crime" }), [])
check("rhyme waits for an unfinished last line", "limerick", ["A coder who wanted to rhyme", "Had types"], [
  "structure | limerick | A limerick has 5 lines, got 2.",
  "meter | Had types | Line stops short after \"types\" (expected da-DUM-da-da-DUM-da-da-DUM).",
])

const H = changes => swap(HAIKU, changes)
check("valid", "haiku", HAIKU, [])
check("missing line", "haiku", HAIKU.slice(0, 2), ["structure | haiku | A haiku has 3 lines, got 2."])
check("too few syllables", "haiku", H({ 2: "The compiler" }),
  ["syllables | The compiler | Line 2 has 4 of 7 syllables."])
check("too many syllables", "haiku", H({ 3: "The build is passing now" }),
  ["syllables | The build is passing now | Line 3 has 6 syllables, expected 5."])
check("fire as one syllable", "haiku", H({ 1: "The fire fades to green" }), [])
check("fire as two syllables", "haiku", H({ 1: "The fire fades green" }), [])
check("y as vowel and consonant", "haiku", H({ 1: "Yes, happy canyon" }), [])
check("digits are not skipped silently", "haiku", H({ 1: "7 lines fade to green" }),
  ["structure | 7 | Can't pronounce \"7\"."])
check("curly apostrophes and quotes", "haiku", H({ 1: "Don’t 'fade' red to green" }), [])

test("interpolations keep positions right", () => {
  assert.deepEqual(lintSource("haiku`\n${x /* a */} Red lines fade to green\n${y}The compiler\nThe build passes now`"),
    ["syllables | The compiler | Line 2 has 4 of 7 syllables."])
})
test("other tags are ignored", () => {
  assert.deepEqual(lintSource("html`hi`; toString`hi`; a.haiku`hi`"), [])
})
test("every partial poem lints without crashing", () => {
  for (const [tag, poem] of [["limerick", LIMERICK], ["haiku", HAIKU]]) {
    const body = poem.join("\n")
    for (let i = 0; i <= body.length; i++) lintSource(`${tag}\`${body.slice(0, i)}\``)
  }
})
test("tags strip indentation", () => {
  assert.equal(haiku`
    one
    ${2} three
  `, "one\n2 three")
})
