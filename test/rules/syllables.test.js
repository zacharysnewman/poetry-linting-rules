import { haiku, haikuOf, invalid, limerick, testRule } from "../helpers.js"
import { haiku as poems } from "../poems.js"

testRule("syllables", {
  valid: [
    haiku(),
    ...Object.entries(poems).map(([name, body]) => ({ name, code: `haiku\`${body}\`` })),
    { name: "fire as one syllable", code: haiku({ 1: "The fire fades to green" }) },
    { name: "fire as two syllables", code: haiku({ 1: "The fire fades green" }) },
    { name: "y as consonant and vowel", code: haiku({ 1: "Yes, happy canyon" }) },
    ...["1984", "I have $5", "Only 5%", "3.5%", "Wake at 10:30", "3.5 a day", "3.5 is it", "2005 ends"]
      .map(line => ({ name: `number: ${line}`, code: haiku({ 1: line }) })),
    { name: "unreadable words are left to structure", code: haiku({ 1: "blorptypes" }) },
    { name: "missing lines are left to structure", code: haikuOf("Red lines fade to green") },
    { name: "forms without syllable counts", code: limerick({ 1: "Short" }) },
  ],
  invalid: [
    invalid(haiku({ 2: "The compiler" }), [["The compiler", "Line 2 has 4 of 7 syllables."]]),
    invalid(haiku({ 3: "The build is passing now" }), [["The build is passing now", "Line 3 has 6 syllables, expected 5."]]),
    invalid(haiku({ 1: "7 lines fade to green" }), [["7 lines fade to green", "Line 1 has 6 syllables, expected 5."]]),
    invalid("haiku`\n${x /* a */} Red lines fade to green\n${y}The compiler\nThe build passes now`",
      [["The compiler", "Line 2 has 4 of 7 syllables."]]),
  ],
})
