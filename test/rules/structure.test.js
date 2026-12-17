import { haiku, haikuOf, invalid, limerick, limerickOf, testRule } from "../helpers.js"

testRule("structure", {
  valid: [
    limerick(),
    haiku(),
    { name: "quotes and curly apostrophes", code: haiku({ 1: "Don’t 'fade' red to “green”" }) },
    { name: "dropped letters", code: haiku({ 1: "'Tis red goin' green" }) },
    { name: "readable numbers", code: haiku({ 1: "7 of 1984", 2: "3.5% $5 10:30" }) },
    { name: "interpolations", code: haiku({ 1: "Red ${a} lines ${b /* c */} fade" }) },
    { name: "other tags", code: "html`hi`; a.haiku`hi`; toString`hi`; constructor`hi`" },
  ],
  invalid: [
    // Edmund Clerihew Bentley, Biography for Beginners (1905)
    { name: "known limit: words missing from the dictionary", ...invalid(
      "clerihew`Sir Humphry Davy\nAbominated gravy.\nHe lived in the odium;\nOf having discovered sodium.`",
      [["odium;", "Can't pronounce \"odium\"."]]) },
    invalid("etheree`snow`", [["etheree", "An etheree has 10 lines, got 1."]]),
    { name: "without meter, only rhyming words need a pronunciation", ...invalid("clerihew`Sir Blorptypes Zzxq\nsat\ncat\nhat`",
      [["Zzxq", "Can't pronounce \"zzxq\"."]]) },
    invalid("haiku``", [["haiku", "A haiku has 3 lines, got 0."]]),
    invalid(haikuOf("Red lines fade to green"), [["haiku", "A haiku has 3 lines, got 1."]]),
    invalid(limerickOf("one", "two", "three", "four", "five", "six"), [["limerick", "A limerick has 5 lines, got 6."]]),
    invalid(limerick({ 3: "" }), [["limerick", "Line 3 is blank."]]),
    invalid(limerick({ 2: "Had blorptypes check zzxq" }), [
      ["blorptypes", "Can't pronounce \"blorptypes\"."], ["zzxq", "Can't pronounce \"zzxq\"."]]),
    ...["007", "90s", "-5", "v1.2.3", "½", "2th", "10:75", "10k"].map(raw =>
      invalid(haiku({ 1: `Agent ${raw} here` }), [[raw, `Can't pronounce "${raw.toLowerCase()}".`]])),
  ],
})
