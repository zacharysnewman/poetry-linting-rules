import { examples } from "../../app/poems.js"
import { haiku, invalid, limerick, poem, testRule } from "../helpers.js"
import { classics, limericks } from "../poems.js"

const spenser = examples.spenserianSonnet.find(p => p.title.startsWith("Amoretti, LXXX ")).lines
testRule("no-old-words", {
  valid: [
    ...Object.entries({ ...limericks, ...classics }).map(([name, body]) => ({ name, code: `limerick\`${body}\`` })),
    // Made up, with words that are easily mistaken for old ones
    { name: "his, means, teeth, greenest, twentieth", code: haiku({ 1: "His twentieth teeth", 3: "Always means greenest" }) },
    { name: "words it doesn't know are left to structure", code: haiku({ 1: "Blorpeth" }) },
  ],
  invalid: [
    // Made up
    invalid(limerick({ 3: "When one foot doth fail" }), [["doth", "\"doth\" is an old word."]]),
    { name: "verb endings", ...invalid(haiku({ 1: "The builder sendeth", 3: "Feed'st thou the linter" }),
      [["sendeth", "\"sendeth\" is an old word."], ["Feed'st", "\"feed'st\" is an old word."], ["thou", "\"thou\" is an old word."]]) },
    // Edmund Spenser, 1595
    { name: "old spellings", ...invalid(poem("spenserianSonnet", spenser.slice(-2)), [["prayses", "\"prayses\" is an old word."], ["meane", "\"meane\" is an old word."],
      ["handmayd", "\"handmayd\" is an old word."], ["Faery", "\"faery\" is an old word."], ["Queene", "\"queene\" is an old word."]]) },
  ],
})
