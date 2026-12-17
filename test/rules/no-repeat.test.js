import { haikuOf, invalid, limerick, testRule } from "../helpers.js"
import { classics, limericks } from "../poems.js"

testRule("no-repeat", {
  valid: [
    ...Object.entries(limericks).map(([name, body]) => ({ name, code: `limerick\`${body}\`` })),
    { name: "homophones are left to no-homophones", code: limerick({ 5: "The build would go red on the rime" }) },
    { name: "forms without rhyme", code: haikuOf("now", "now", "now") },
  ],
  invalid: [
    invalid(limerick({ 4: "Or a line ran too wrong" }), [["wrong", "\"wrong\" is rhymed with itself (line 3)."]]),
    invalid(limerick({ 5: "The build would go red on the rhyme" }), [["rhyme", "\"rhyme\" is rhymed with itself (line 1)."]]),
    invalid(limerick({ 5: "The build would go red all the time" }), [["time", "\"time\" is rhymed with itself (line 2)."]]),
    invalid(limerick({ 3: "It took until five", 4: "And they only made 5" }), [["5", "\"5\" is rhymed with itself (line 3)."]]),
    { name: "Lear", ...invalid(`limerick\`${classics.chin}\``, [["chin", "\"chin\" is rhymed with itself (line 1)."]]) },
  ],
})
