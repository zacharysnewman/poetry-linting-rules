import { haiku, invalid, limerick, testRule } from "../helpers.js"
import { classics, limericks } from "../poems.js"

const LONG = "da-DUM-da-da-DUM-da-da-DUM"
testRule("meter", {
  valid: [
    ...Object.entries({ ...limericks, ...classics }).map(([name, body]) => ({ name, code: `limerick\`${body}\`` })),
    { name: "extra weak opening syllable", code: limerick({ 1: "It's a coder who wanted to rhyme" }) },
    { name: "soft ending", code: limerick({ 1: "A coder who wanted a kettle" }) },
    { name: "soft small word", code: limerick({ 1: "He lived upon nothing but rhyme" }) },
    { name: "two strong syllables", code: limerick({ 1: "An engineer working on rhyme" }) },
    { name: "strong opening word", code: limerick({ 3: "Eating apples and pears" }) },
    { name: "numbers", code: limerick({ 1: "A coder who wanted 11" }) },
    { name: "unreadable words are left to structure", code: limerick({ 1: "A blorptypes" }) },
    { name: "forms without meter", code: haiku() },
  ],
  invalid: [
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
