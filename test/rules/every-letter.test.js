import { examples } from "../../app/poems.js"
import { haiku, invalid, poem, testRule } from "../helpers.js"

const real = (form, title) => examples[form].find(p => p.title === title).lines.filter(Boolean)
const change = (lines, changes) => lines.map((line, i) => changes[i + 1] ?? line)
testRule("every-letter", {
  valid: [
    ...examples.pangram.map(({ title, lines }) => ({ name: title, code: poem("pangram", lines) })),
    { name: "other forms", code: haiku() },
  ],
  invalid: [
    invalid(poem("pangram", real("pangram", "A, B, C, and D").slice(0, -2)), [["pangram", "Still to use: Z."]]),
  ],
})
