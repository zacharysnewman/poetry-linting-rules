import { haikuOf, invalid, testRule } from "../helpers.js"

// One reading: autofixed. Several: the writer picks, and --fix leaves it alone.
const fixed = (line, raw, words) => {
  const code = haikuOf("red", line, "green")
  return invalid(code, [[raw, `Spell out "${raw}" as "${words}".`]], code.replace(raw, words))
}
const choice = (line, raw, ...words) => invalid(haikuOf("red", line, "green"), [[raw, `Spell out "${raw}" in words.`, words]])
const line = text => haikuOf("red", text, "green")

testRule("spell-out-numbers", {
  valid: ["seven cats", "at 10:30", "3.5 cats", "$5", "5%", "B2B", "v1.2.3", "caf\\u00e9", "agent 007", "the '90s", "red ${35} blue"].map(line),
  invalid: [
    fixed("has 7 cats", "7", "seven"),
    fixed("a 35-year-old", "35", "thirty-five"),
    fixed("the 22nd", "22nd", "twenty-second"),
    fixed("wait...5 cats", "5", "five"),
    choice("in 1984", "1984", "nineteen eighty-four", "one thousand nine hundred eighty-four"),
    { name: "capitalized to match the other lines", ...invalid("haiku`7 cats\nRed\nGreen`",
      [["7", "Spell out \"7\" as \"Seven\"."]], "haiku`Seven cats\nRed\nGreen`") },
    { name: "keeps interpolations", ...invalid("haiku`red ${7} and 12 ${x}`",
      [["12", "Spell out \"12\" as \"twelve\"."]], "haiku`red ${7} and twelve ${x}`") },
  ],
})
testRule("spell-out-decimals", {
  valid: ["three point five", "35 cats", "$3.50", "3.5%", "v1.2.3"].map(line),
  invalid: [
    fixed("about 3.14 pies", "3.14", "three point one four"),
    fixed("only .7 left", ".7", "point seven"),
    choice("ran 3.5 miles", "3.5", "three point five", "three and a half"),
  ],
})
testRule("spell-out-percentages", {
  valid: ["five percent", "5 cats", "3.5 cats"].map(line),
  invalid: [
    fixed("up 5%, then", "5%", "five percent"),
    fixed("up 10 % now", "10 %", "ten percent"),
    choice("up 3.5%", "3.5%", "three point five percent", "three and a half percent"),
  ],
})
testRule("spell-out-money", {
  valid: ["five dollars", "5 cats", "$3.5"].map(line),
  invalid: [
    fixed("it costs $5.", "$5", "five dollars"),
    fixed("win $5 million, now", "$5 million", "five million dollars"),
    fixed("for €1 each", "€1", "one euro"),
    choice("it costs $3.50", "$3.50", "three fifty", "three dollars and fifty cents"),
  ],
})
testRule("spell-out-times", {
  valid: ["ten thirty", "1030 cats", "10:75", "2:1"].map(line),
  invalid: [
    fixed("at 10:17, rain", "10:17", "ten seventeen"),
    choice("at 10:30", "10:30", "ten thirty", "half past ten"),
    choice("at 10:00", "10:00", "ten o'clock", "ten"),
  ],
})
