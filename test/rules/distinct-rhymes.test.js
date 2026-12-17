import { examples } from "../../app/poems.js"
import { haiku, invalid, limerick, poem, testRule } from "../helpers.js"

const real = (form, title) => examples[form].find(p => p.title === title).lines.filter(Boolean)
const change = (lines, changes) => lines.map((line, i) => changes[i + 1] ?? line)
const mixed = (a, b, n) => `"${a}" rhymes with "${b}" (line ${n}), but these lines should have different rhymes.`
testRule("distinct-rhymes", {
  valid: [
    { name: "limerick", code: limerick() },
    { name: "sonnet", code: poem("shakespeareanSonnet", real("shakespeareanSonnet", "Sonnet 73")) },
    { name: "terza rima that comes back to its first rhyme", code: poem("terzaRima", real("terzaRima", "Acquainted with the Night")) },
    { name: "lines that don't have to rhyme at all", code: poem("ballad", ["The rain came down upon the town", "The lamps were burning low", "I put my heavy parcels down", "And watched the river flow"]) }, // made up
    { name: "forms without rhyme", code: haiku() },
  ],
  invalid: [
    // Made up
    invalid(limerick({ 3: "When the clock struck a chime", 4: "And the hour was prime" }), [["chime", mixed("chime", "rhyme", 1)]]),
    // Shakespeare brings back the sound of "year" at the end
    { name: "Sonnet 97", ...invalid(poem("shakespeareanSonnet", real("shakespeareanSonnet", "Sonnet 97")), [["cheer", mixed("cheer", "year", 2)]]) },
  ],
})
