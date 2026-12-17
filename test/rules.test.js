import assert from "node:assert/strict"
import { test } from "node:test"
import { Linter } from "eslint"
import plugin from "../src/index.js"
import { readings } from "../src/numbers.js"
import { known } from "../src/pronounce.js"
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
check("digits are reported and still counted", "haiku", H({ 1: "7 lines fade to green" }),
  ["spell-out-numbers | 7 | Spell out \"7\" as \"Seven\".", "syllables | 7 lines fade to green | Line 1 has 6 syllables, expected 5."])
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

test("number readings", () => {
  const expected = {
    0: ["zero"], 7: ["seven"], 13: ["thirteen"], 35: ["thirty-five"], 40: ["forty"], 100: ["one hundred"],
    215: ["two hundred fifteen"], "1,000": ["one thousand"], 1000000: ["one million"], 2005: ["two thousand five"],
    "12,345": ["twelve thousand three hundred forty-five"],
    "1st": ["first"], "12th": ["twelfth"], "20th": ["twentieth"], "22nd": ["twenty-second"], "35th": ["thirty-fifth"], "100th": ["one hundredth"],
    1984: ["nineteen eighty-four", "one thousand nine hundred eighty-four"],
    1905: ["nineteen oh five", "one thousand nine hundred five"], 1900: ["nineteen hundred", "one thousand nine hundred"],
    "007": [], "3.5": [], "$5": [], "5%": [], "10:30": [], "90s": [], "-5": [], "1st ": [], "2th": [], "1,00": [], "½": [],
  }
  for (const [raw, words] of Object.entries(expected)) assert.deepEqual(readings(raw), words, raw)
})

const config = [{ plugins: { poetry: plugin }, rules: { "poetry/spell-out-numbers": "error" } }]
const fix = body => linter.verifyAndFix(`haiku\`${body}\``, config).output.slice(6, -1)
test("autofix replaces only the number", () => {
  assert.equal(fix("\n  I have 35 cats,\n  7th ${7} of 12.\n"), "\n  I have thirty-five cats,\n  Seventh ${7} of twelve.\n")
  assert.equal(fix("7 cats\nasleep"), "seven cats\nasleep")
  assert.equal(fix("A 35-year-old"), "A thirty-five-year-old")
  for (const same of ["in 1984", "3.5 cats", "it costs $5", "at 10:30", "the '90s", "B2B", "-5 out", "caf\\u00e9"]) assert.equal(fix(same), same)
})
test("years offer a choice instead of an autofix", () => {
  const [m, ...others] = linter.verify("haiku`in 1984`", config)
  assert.equal(others.length, 0)
  assert.equal(m.message, 'Spell out "1984" in words.')
  assert.equal(m.fix, undefined)
  assert.deepEqual(m.suggestions.map(s => s.desc),
    ['Replace with "nineteen eighty-four".', 'Replace with "one thousand nine hundred eighty-four".'])
})
check("number the rule can't spell", "haiku", H({ 1: "It costs $5 now" }),
  ["spell-out-numbers | $5 | Spell out \"$5\" in words."])
check("digits rhyme by sound", "limerick", L({ 4: "Or a line ran to 35" }), [
  "spell-out-numbers | 35 | Spell out \"35\" as \"thirty-five\".",
  "meter | Or a line ran to 35 | Line runs long at \"thirty\" (expected da-DUM-da-da-DUM).",
  "rhyme | 35 | \"five\" doesn't rhyme with \"wrong\".",
])
test("every spelled-out word is in the dictionary", () => {
  for (let n = 0; n < 3000; n++) for (const r of readings(String(n))) assert.ok(r.split(/[ -]/).every(known), r)
  for (let n = 1; n < 200; n++) for (const s of ["st", "nd", "rd", "th"]) for (const r of readings(n + s)) assert.ok(r.split(/[ -]/).every(known), r)
})
