import { examples } from "../../app/poems.js"
import { invalid, limerick, poem, testRule } from "../helpers.js"

const real = (form, title) => examples[form].find(p => p.title === title).lines.filter(Boolean)
const change = (lines, changes) => lines.map((line, i) => changes[i + 1] ?? line)
const kiss = real("triolet", "A Kiss")
testRule("steady-lines", {
  valid: [
    { name: "each rhyme with its own length", code: poem("triolet", kiss) },
    { name: "rondeau with its short refrain", code: poem("rondeau", real("rondeau", "In Flanders Fields")) },
    { name: "villanelle", code: poem("villanelle", real("villanelle", "When I Saw You Last, Rose")) },
    { name: "ghazal", code: poem("ghazal", real("ghazal", "Come back, my Saki, come")) },
    { name: "a line still being typed", code: poem("triolet", [...kiss.slice(0, 2), "Let"]) },
    { name: "a word it doesn't know", code: poem("triolet", change(kiss, { 3: "Let it blorp as it may or it might or it won't" })) },
    { name: "forms with a meter", code: limerick({ 1: "A coder" }) },
  ],
  invalid: [
    invalid(poem("triolet", change(kiss, { 5: "But the pleasure of it soon gives way" })), [["But the pleasure of it soon gives way", "Line 5 has 9 syllables, but lines like it have 5."]]),
  ],
})
