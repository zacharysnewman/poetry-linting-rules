import { examples } from "../../app/poems.js"
import { invalid, poem, testRule } from "../helpers.js"

const real = (form, title) => examples[form].find(p => p.title === title).lines.filter(Boolean)
const change = (lines, changes) => lines.map((line, i) => changes[i + 1] ?? line)
const saki = real("ghazal", "Come back, my Saki, come")
testRule("ghazal-name", {
  valid: [
    ...examples.ghazal.map(({ title, lines }) => ({ name: title, code: poem("ghazal", lines) })),
    { name: "a name you set", code: poem("ghazal", saki), options: [{ name: "Hafiz" }] },
    { name: "an unfinished ghazal", code: poem("ghazal", saki.slice(0, 4)) },
  ],
  invalid: [
    { name: "no name", ...invalid(poem("ghazal", change(saki, { 19: "And still beneath thy footstep is yearning to yield his soul;" })), [["While life abides, the thrall of my heart’s suzerain am I", "The last couplet should name the poet."]]) },
    { name: "someone else's name", options: [{ name: "Leaf" }], ...invalid(poem("ghazal", saki), [["While life abides, the thrall of my heart’s suzerain am I", "The last couplet should name the poet."]]) },
  ],
})
