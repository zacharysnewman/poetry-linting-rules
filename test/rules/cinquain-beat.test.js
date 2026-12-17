import { examples } from "../../app/poems.js"
import { haiku, invalid, poem, testRule } from "../helpers.js"

const real = (form, title) => examples[form].find(p => p.title === title).lines.filter(Boolean)
const change = (lines, changes) => lines.map((line, i) => changes[i + 1] ?? line)
testRule("cinquain-beat", {
  valid: [
    { name: "November Night", code: poem("cinquain", real("cinquain", "November Night")) },
    { name: "a line of the wrong length is for syllables", code: poem("cinquain", change(real("cinquain", "November Night"), { 1: "Listen to the rain" })) },
    { name: "other forms", code: haiku() },
  ],
  invalid: [
    { name: "Blue Hyacinths", ...invalid(poem("cinquain", real("cinquain", "Blue Hyacinths")), [["What perfumed immortal breath sighing", "The beat trips at \"perfumed\" (expected da-DUM-da-DUM-da-DUM-da-DUM)."]]) },
  ],
})
