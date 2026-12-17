import { invalid, limerick, testRule } from "../helpers.js"
import { classics, limericks } from "../poems.js"

testRule("no-eye-rhyme", {
  valid: [
    ...Object.entries({ ...limericks, ...classics }).filter(([name]) => name !== "niger")
      .map(([name, body]) => ({ name, code: `limerick\`${body}\`` })),
    { name: "words that look different are left to rhyme", code: limerick({ 4: "Or a line ran too short" }) },
    { name: "old rhymes are left to no-old-rhymes", code: limerick({ 3: "It ended in love", 4: "Not easy to prove" }) },
  ],
  invalid: [
    // Made up
    invalid(limerick({ 3: "It ended in cough", 4: "Or else in a bough" }), [["bough", "\"bough\" and \"cough\" look alike, but don't rhyme."]]),
    { name: "Niger as it's said now", ...invalid(`limerick\`${classics.niger}\``,
      [["tiger;", "\"tiger\" and \"niger\" look alike, but don't rhyme."], ["tiger.", "\"tiger\" and \"niger\" look alike, but don't rhyme."]]) },
  ],
})
