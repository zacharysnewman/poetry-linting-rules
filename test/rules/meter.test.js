import { doubleDactyl, haiku, invalid, limerick, poem, testRule } from "../helpers.js"
import { examples } from "../../app/poems.js"
import { classics, limericks } from "../poems.js"

const LONG = "da-DUM-da-da-DUM-da-da-DUM"
const SONNET = examples.shakespeareanSonnet[0].lines, IAMBIC = "da-DUM-da-DUM-da-DUM-da-DUM-da-DUM"
const couplet = line => poem("heroicCouplets", [line, "A little learning is a dangerous thing"])
testRule("meter", {
  valid: [
    { name: "Shakespeare", code: poem("shakespeareanSonnet", SONNET) },
    { name: "Dickinson", code: poem("ballad", examples.ballad[0].lines) },
    // Each of these is a real line of verse, showing one freedom poets take
    ...Object.entries({
      "opens DUM-da": "Nature’s bequest gives nothing but doth lend,",
      "soft ending": "To be, or not to be, that is the question:",
      "DUM-da after a pause": "Then can I drown an eye, unused to flow,",
      "small word said softly": "When I do count the clock that tells the time,",
      "vowels run together": "The expense of spirit in a waste of shame",
      "heaven as one syllable": "Sometime too hot the eye of heaven shines,",
      "lov’st": "Thou that art now the world’s fresh ornament",
    }).map(([name, line]) => ({ name, code: couplet(line) })),
    { name: "extra weak syllables in a ballad", code: poem("ballad", examples.ballad[2].lines) },
    ...Object.entries({ ...limericks, ...classics }).map(([name, body]) => ({ name, code: `limerick\`${body}\`` })),
    { name: "extra weak opening syllable", code: limerick({ 1: "It's a coder who wanted to rhyme" }) },
    { name: "soft ending", code: limerick({ 1: "A coder who wanted a kettle" }) },
    { name: "soft small word", code: limerick({ 1: "He lived upon nothing but rhyme" }) },
    { name: "two strong syllables", code: limerick({ 1: "An engineer working on rhyme" }) },
    { name: "strong opening word", code: limerick({ 3: "Eating apples and pears" }) },
    { name: "numbers", code: limerick({ 1: "A coder who wanted 11" }) },
    { name: "unreadable words are left to structure", code: limerick({ 1: "A blorptypes" }) },
    // Made up, apart from the names
    { name: "double dactyl", code: doubleDactyl() },
    { name: "nonsense that isn't in the dictionary", code: doubleDactyl({ 1: "Blorpity-florpity" }) },
    { name: "a name that leans on its first word", code: doubleDactyl({ 2: "Hans Christian Andersen" }) },
    { name: "forms without meter", code: haiku() },
  ],
  invalid: [
    { name: "double dactyl, off the beat", ...invalid(doubleDactyl({ 3: "The happy fellow was" }), [["The happy fellow was", "Meter breaks at \"happy\" (expected DUM-da-da-DUM-da-da)."]]) },
    { name: "double dactyl, closing line too long", ...invalid(doubleDactyl({ 4: "Scribbled all day long" }), [["Scribbled all day long", "Line runs long at \"long\" (expected DUM-da-da-DUM)."]]) },
    { name: "iambic, too short", ...invalid(couplet("Nature’s bequest gives nothing"),
      [["Nature’s bequest gives nothing", `Line stops short after "nothing" (expected ${IAMBIC}).`]]) },
    { name: "iambic, too long", ...invalid(couplet("When I do count the clock that tells the time of day again"),
      [["When I do count the clock that tells the time of day again", `Line runs long at "day" (expected ${IAMBIC}).`]]) },
    { name: "iambic, stress off the beat", ...invalid(couplet("The garden seemed golden under morning skies"),
      [["The garden seemed golden under morning skies", `Meter breaks at "morning" (expected ${IAMBIC}).`]]) },
    invalid(limerick({ 2: "Had linters checking all the time" }),
      [["Had linters checking all the time", `Meter breaks at "checking" (expected ${LONG}).`]]),
    { name: "most words don't soften", ...invalid(limerick({ 1: "The green coder wanted to rhyme" }),
      [["The green coder wanted to rhyme", `Meter breaks at "wanted" (expected da-${LONG}).`]]) },
    invalid(limerick({ 2: "Had types" }), [["Had types", `Line stops short after "types" (expected ${LONG}).`]]),
    invalid(limerick({ 3: "When one foot was wrong right now then" }),
      [["When one foot was wrong right now then", "Line runs long at \"then\" (expected da-da-DUM-da-da-DUM-da)."]]),
    invalid(limerick({ 4: "Or a line ran to 35" }),
      [["Or a line ran to 35", "Line runs long at \"35\" (expected da-DUM-da-da-DUM)."]]),
  ],
})
