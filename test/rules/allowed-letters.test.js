import { examples } from "../../app/poems.js"
import { haiku, invalid, poem, testRule } from "../helpers.js"

const real = (form, title) => examples[form].find(p => p.title === title).lines.filter(Boolean)
const change = (lines, changes) => lines.map((line, i) => changes[i + 1] ?? line)
const nassan = real("lipogram", "The Fate of Nassan"), u = real("univocalic", "The Same Subject, Continued")
testRule("allowed-letters", {
  valid: [
    { name: "without E", code: poem("lipogram(\"e\")", nassan) },
    ...examples.univocalic.filter(p => !p.bends).map(({ title, lines }) => ({ name: title, code: poem("univocalic", lines) })),
    { name: "a letter it can't read", code: poem("lipogram(letter)", nassan) },
    { name: "other forms", code: haiku() },
  ],
  invalid: [
    invalid(poem("lipogram(\"e\")", change(nassan, { 2: "A hazy mountain crest to scan;" })), [["crest", "\"crest\" has E."]]),
    { name: "several letters", ...invalid(poem("lipogram(\"qz\")", nassan.slice(0, 2)), [["quits", "\"quits\" has Q."], ["hazy", "\"hazy\" has Z."]]) },
    { name: "an O among the Us", ...invalid(poem("univocalic", u), [["no", "\"no\" has O."]]) },
    { name: "accents", ...invalid(poem("lipogram(\"e\")", ["A café at dawn"]), [["café", "\"café\" has E."]]) }, // made up
    { name: "no letter", code: poem("lipogram()", nassan), errors: [{ message: "Say which letter to leave out, like lipogram(\"e\")." }] },
  ],
})
