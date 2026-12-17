import { examples } from "../../app/poems.js"
import { invalid, poem, testRule } from "../helpers.js"

const real = (form, title) => examples[form].find(p => p.title === title).lines.filter(Boolean)
const change = (lines, changes) => lines.map((line, i) => changes[i + 1] ?? line)
const town = real("pantoum", "In Town"), grave = real("pantoum", "Monologue d’Outre Tombe")
testRule("pantoum-ending", {
  valid: [
    { name: "ends where it began", code: poem("pantoum", town) },
    { name: "with line 3 as well", code: poem("pantoum", change(grave, { 60: grave[0] })), options: [{ thirdLine: true }] },
    { name: "a verse still being written", code: poem("pantoum", town.slice(0, 10)) },
  ],
  invalid: [
    { name: "a changed last line", ...invalid(poem("pantoum", grave), [["Morning and noon and night", "Line 60 should repeat line 1, to bring the poem full circle.", ["Morn and noon and night"]]]) },
    { name: "line 3", options: [{ thirdLine: true }], ...invalid(poem("pantoum", town), [["All over one’s eminent forehead", "Line 38 should repeat line 3, to bring the poem full circle.", ["June in the zenith is torrid"]]]) },
  ],
})
