import { haikuOf, invalid, limerick, testRule } from "../helpers.js"
import { classics, limericks } from "../poems.js"

testRule("no-repeat", {
  valid: [
    ...Object.entries(limericks).map(([name, body]) => ({ name, code: `limerick\`${body}\`` })),
    { name: "two words with the same ending", code: limerick({ 3: "The captain outdid it", 4: "The cat tried and hid it" }) },
    { name: "homophones are left to no-homophones", code: limerick({ 5: "The build would go red on the rime" }) },
    ...Object.entries(classics).map(([name, body]) =>
      ({ name: `allowInLastLine: ${name}`, code: `limerick\`${body}\``, options: [{ allowInLastLine: true }] })),
    { name: "forms without rhyme", code: haikuOf("now", "now", "now") },
  ],
  invalid: [
    invalid(limerick({ 4: "Or a line ran too wrong" }), [["wrong", "\"wrong\" is rhymed with itself (line 3)."]]),
    invalid(limerick({ 5: "The build would go red on the rhyme" }), [["rhyme", "\"rhyme\" is rhymed with itself (line 1)."]]),
    invalid(limerick({ 5: "The build would go red all the time" }), [["time", "\"time\" is rhymed with itself (line 2)."]]),
    invalid(limerick({ 3: "It took until five", 4: "And they only made 5" }), [["5", "\"5\" is rhymed with itself (line 3)."]]),
    { name: "a shared word before the rhyme doesn't count", ...invalid(limerick({ 1: "And he said that he worked all the time", 2: "And he knew that he slept all the time" }),
      [["time", "\"time\" is rhymed with itself (line 1)."]]) },
    { name: "two words", ...invalid(limerick({ 3: "The captain forgot it", 4: "The cat had forgot it" }),
      [["forgot it", "\"forgot it\" is rhymed with itself (line 3)."]]) },
    { name: "allowInLastLine still checks the other lines", options: [{ allowInLastLine: true }],
      ...invalid(limerick({ 2: "Had types check the beat of the rhyme" }), [["rhyme", "\"rhyme\" is rhymed with itself (line 1)."]]) },
    { name: "Lear", ...invalid(`limerick\`${classics.chin}\``, [["chin", "\"chin\" is rhymed with itself (line 1)."]]) },
  ],
})
