import { examples } from "../../app/poems.js"
import { invalid, limerick, poem, testRule } from "../helpers.js"

const real = (form, title) => examples[form].find(p => p.title === title).lines.filter(Boolean)
const change = (lines, changes) => lines.map((line, i) => changes[i + 1] ?? line)
testRule("clerihew-name", {
  valid: [
    ...examples.clerihew.map(({ title, lines }) => ({ name: title, code: poem("clerihew", lines) })),
    { name: "a name by itself", code: poem("clerihew", ["Voltaire", "Had excellent hair"]) }, // made up
    { name: "a first line still being typed", code: poem("clerihew", ["The"]) },
    { name: "other forms", code: limerick() },
  ],
  invalid: [
    // Made up
    invalid(poem("clerihew", ["The man I admire", "Once fell in a fire"]), [["The man I admire", "Line 1 should name someone."]]),
  ],
})
