import { invalid, limerick, testRule } from "../helpers.js"
import { classics, limericks } from "../poems.js"

testRule("no-eye-rhyme", {
  valid: [
    ...Object.entries({ ...limericks, ...classics }).filter(([name]) => name !== "niger")
      .map(([name, body]) => ({ name, code: `limerick\`${body}\`` })),
    { name: "words that look different are left to rhyme", code: limerick({ 4: "Or a line ran too short" }) },
  ],
  invalid: [
    invalid(limerick({ 3: "It ended in love", 4: "Not easy to prove" }), [["prove", "\"prove\" and \"love\" look alike, but don't rhyme."]]),
    { name: "old pronunciations", ...invalid(`limerick\`${classics.niger}\``,
      [["tiger;", "\"tiger\" and \"niger\" look alike, but don't rhyme."], ["tiger.", "\"tiger\" and \"niger\" look alike, but don't rhyme."]]) },
  ],
})
