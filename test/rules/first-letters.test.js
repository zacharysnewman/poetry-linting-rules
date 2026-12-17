import { examples } from "../../app/poems.js"
import { haiku, invalid, poem, testRule } from "../helpers.js"

const real = (form, title) => examples[form].find(p => p.title === title).lines.filter(Boolean)
const change = (lines, changes) => lines.map((line, i) => changes[i + 1] ?? line)
const burke = real("acrostic", "Burke"), thumb = real("abecedarian", "Tom Thumb’s Alphabet")
testRule("first-letters", {
  valid: [
    ...examples.acrostic.map(({ title, word, lines }) => ({ name: title, code: poem(`acrostic("${word}")`, lines) })),
    { name: "alphabet", code: poem("abecedarian", thumb) },
    { name: "an acrostic still being written", code: poem("acrostic(\"BURKE\")", burke.slice(0, 2)) },
    { name: "capitals, spaces and accents in the word", code: poem("acrostic(`É t`)", ["Every day", "“Then night"]) }, // made up
    { name: "a word it can't read", code: poem("acrostic(name)", burke) },
    { name: "other forms", code: haiku() },
    { name: "other functions", code: poem("style(\"red\")", burke) },
  ],
  invalid: [
    invalid(poem("acrostic(\"BURKE\")", change(burke, { 2: "Grand thy eloquence of pen and tongue;" })), [["Grand", "Line 2 should start with U."]]),
    { name: "a line too many", ...invalid(poem("acrostic(\"BURKE\")", [...burke, "Yes, grand"]), [["Yes", "The last letter has been used, so this line is one too many."]]) },
    // Older alphabets treated I and J as one letter, so only the gap is reported
    { name: "The Siege of Belgrade", ...invalid(poem("abecedarian", real("abecedarian", "The Siege of Belgrade")),
      [["Kindred kill kinsmen".slice(0, 7), "Line 10 should start with J."], ["And", "The last letter has been used, so this line is one too many."]]) },
    { name: "no word", code: poem("acrostic()", burke), errors: [{ message: "Say what it should spell, like acrostic(\"ROSE\")." }] },
  ],
})
