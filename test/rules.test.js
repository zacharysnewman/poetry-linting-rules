import assert from "node:assert/strict"
import { test } from "node:test"
import { Linter } from "eslint"
import plugin from "../src/index.js"
import { readNumber } from "../src/numbers.js"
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
    number: {
      0: "zero", 7: "seven", 13: "thirteen", 35: "thirty-five", 40: "forty", 215: "two hundred fifteen",
      "1,000": "one thousand", "1,984": "one thousand nine hundred eighty-four", 2500: "two thousand five hundred",
      "12,345": "twelve thousand three hundred forty-five", 1000000: "one million",
      1984: "nineteen eighty-four|one thousand nine hundred eighty-four",
      1905: "nineteen oh five|one thousand nine hundred five", 1900: "nineteen hundred|one thousand nine hundred",
      1066: "ten sixty-six|one thousand sixty-six", 2005: "two thousand five|twenty oh five",
      1000: "one thousand", 2000: "two thousand", 2026: "twenty twenty-six|two thousand twenty-six",
      "1st": "first", "12th": "twelfth", "20th": "twentieth", "22nd": "twenty-second", "100th": "one hundredth",
    },
    decimal: {
      3.5: "three point five|three and a half", 0.5: "zero point five|one half", ".5": "point five", 3.14: "three point one four",
      2.25: "two point two five|two and a quarter", "3.05": "three point zero five|three point oh five",
    },
    percentage: {
      "5%": "five percent", "5 %": "five percent", "100%": "one hundred percent", "1,000%": "one thousand percent",
      "2000%": "two thousand percent", "1984%": "one thousand nine hundred eighty-four percent",
      "3.5%": "three point five percent|three and a half percent", "9.9%": "nine point nine percent",
    },
    money: {
      $5: "five dollars", $1: "one dollar", "$1,000": "one thousand dollars", "$5.00": "five dollars",
      "$3.50": "three fifty|three dollars and fifty cents", "$1.05": "one oh five|one dollar and five cents",
      "$0.50": "fifty cents", "$0.01": "one cent", "£1.01": "one oh one|one pound and one penny", "€5": "five euros",
      "$5 million": "five million dollars", "$3.5 million": "three point five million dollars|three and a half million dollars",
    },
    time: {
      "10:30": "ten thirty|half past ten", "10:00": "ten o'clock|ten", "9:05": "nine oh five|five past nine",
      "12:45": "twelve forty-five|quarter to one", "10:17": "ten seventeen", "15:30": "fifteen thirty", "15:00": "fifteen hundred",
    },
  }
  for (const [kind, cases] of Object.entries(expected)) {
    for (const [raw, said] of Object.entries(cases)) assert.deepEqual(readNumber(raw), { kind, readings: said.split("|") }, raw)
  }
  for (const raw of ["007", "1.2.3", "-5%", "007%", "90s", "-5", "2th", "1,00", "1,00th", "0th", "½", "0:30", "25:00", "10:75", "2:1", "$3.5", "#5", "10k"])
    assert.deepEqual(readNumber(raw), { readings: [] }, raw)
})
test("every spelled-out word is in the dictionary", () => {
  const raws = []
  for (let n = 0; n < 3000; n++) raws.push(`${n}`, `${n}%`, `$${n}`, `£${n}`, `€${n}`)
  for (let n = 0; n < 200; n++) raws.push(...["st", "nd", "rd", "th"].map(s => n + s))
  for (let n = 0; n < 100; n++) for (const s of "$£€") raws.push(`${s}1.${`${n}`.padStart(2, 0)}`, `2.${n}`)
  for (let h = 0; h < 24; h++) for (let m = 0; m < 60; m++) raws.push(`${h}:${`${m}`.padStart(2, 0)}`)
  for (const raw of raws) for (const r of readNumber(raw).readings) assert.ok(r.split(/[ -]/).every(known), `${raw}: ${r}`)
})

const SPELL = ALL.filter(r => r.startsWith("spell-out"))
const config = [{ plugins: { poetry: plugin }, rules: Object.fromEntries(SPELL.map(r => [`poetry/${r}`, "error"])) }]
const fix = body => linter.verifyAndFix(`haiku\`${body}\``, config).output.slice(6, -1)
test("autofix replaces only the number", () => {
  assert.equal(fix("\n  I have 35 cats,\n  7th ${7} of 12.\n"), "\n  I have thirty-five cats,\n  Seventh ${7} of twelve.\n")
  for (const [before, after] of Object.entries({
    "7 cats\nasleep": "seven cats\nasleep", "A 35-year-old": "A thirty-five-year-old",
    "It costs $5.": "It costs five dollars.", "Up 5%, then 10 %.": "Up five percent, then ten percent.", "Win $5 million, now": "Win five million dollars, now",
    "At 10:17, rain": "At ten seventeen, rain", "only .7 left": "only point seven left", "wait...5 cats": "wait...five cats",
  })) assert.equal(fix(before), after)
  for (const same of ["in 1984", "3.5 cats", "$3.50", "at 10:30", "the '90s", "B2B", "-5 out", "v1.2.3", "caf\\u00e9"])
    assert.equal(fix(same), same)
})
test("several readings offer a choice instead of an autofix", () => {
  const [m, ...others] = linter.verify("haiku`at 10:30`", config)
  assert.equal(others.length, 0)
  assert.equal(m.message, 'Spell out "10:30" in words.')
  assert.equal(m.fix, undefined)
  assert.deepEqual(m.suggestions.map(s => s.desc), ['Replace with "ten thirty".', 'Replace with "half past ten".'])
})

// With the spell-out rules off, digits are fine but still checked
const loose = (tag, lines) => lint(tag, lines, ALL.filter(r => !SPELL.includes(r)))
test("any reading can satisfy the syllable count", () => {
  for (const first of ["In 1984", "1984", "It costs 50 bucks", "I have $5", "Only 5%", "3.5%", "Wake at 10:30", "3.5 a day", "3.5 is it", "2005 ends"])
    assert.deepEqual(loose("haiku", H({ 1: first })).map(m => `${first}: ${m}`),
      { "In 1984": ["In 1984: syllables | In 1984 | Line 1 has 6 syllables, expected 5."] }[first] ?? [])
  assert.deepEqual(loose("haiku", H({ 1: "7 lines fade to green" })),
    ["syllables | 7 lines fade to green | Line 1 has 6 syllables, expected 5."])
})
test("any reading can satisfy the rhyme", () => {
  assert.deepEqual(loose("limerick", L({ 3: "We set off again", 4: "At 10:30, or then" })).filter(m => !m.startsWith("meter")), [])
  assert.deepEqual(loose("limerick", L({ 1: "The baker woke early at 10", 2: "The clock on the wall says 10:30", 5: "x" }))
    .filter(m => m.startsWith("rhyme") || m.startsWith("no-")), ["no-repeat | 10:30 | \"10:30\" is rhymed with itself (line 1)."])
  assert.deepEqual(loose("limerick", L({ 4: "Or a line ran to 35" })), [
    "meter | Or a line ran to 35 | Line runs long at \"35\" (expected da-DUM-da-da-DUM).",
    "rhyme | 35 | \"35\" doesn't rhyme with \"wrong\".",
  ])
})
check("each kind has its own rule", "haiku", ["7 at 10:17", "It costs $5 and 3.14", "The build passes now"], [
  "spell-out-numbers | 7 | Spell out \"7\" as \"Seven\".",
  "spell-out-times | 10:17 | Spell out \"10:17\" as \"ten seventeen\".",
  "syllables | 7 at 10:17 | Line 1 has 7 syllables, expected 5.",
  "spell-out-money | $5 | Spell out \"$5\" as \"five dollars\".",
  "spell-out-decimals | 3.14 | Spell out \"3.14\" as \"three point one four\".",
  "syllables | It costs $5 and 3.14 | Line 2 has 10 syllables, expected 7.",
])
check("unreadable number", "haiku", H({ 1: "Agent 007" }), ["structure | 007 | Can't pronounce \"007\"."])
