import { haikuOf, invalid, limerick, testRule } from "../helpers.js"
import { classics, limericks } from "../poems.js"

testRule("no-homophones", {
  valid: [
    ...Object.entries({ ...limericks, ...classics }).map(([name, body]) => ({ name, code: `limerick\`${body}\`` })),
    { name: "different consonant cluster", code: limerick({ 5: "The build would go red for the crime" }) },
    { name: "same word is left to no-repeat", code: limerick({ 5: "The build would go red all the time" }) },
    { name: "forms without rhyme", code: haikuOf("night", "knight", "night") },
  ],
  invalid: [
    invalid(limerick({ 5: "The build would go red on the rime" }),
      [["rime", "\"rime\" sounds the same as \"rhyme\" (line 1) from the rhyming syllable on."]]),
    invalid(limerick({ 3: "It ran through the night", 4: "And was fixed by a knight" }),
      [["knight", "\"knight\" sounds the same as \"night\" (line 3) from the rhyming syllable on."]]),
    { name: "two words", ...invalid(limerick({ 3: "The captain could write it", 4: "The cat tried to right it" }),
      [["right it", "\"right it\" sounds the same as \"write it\" (line 3) from the rhyming syllable on."]]) },
    { name: "shared final syllable", ...invalid(limerick({ 5: "The build would go red until bedtime" }),
      [["bedtime", "\"bedtime\" sounds the same as \"time\" (line 2) from the rhyming syllable on."]]) },
  ],
})
