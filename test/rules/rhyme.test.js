import { haiku, invalid, limerick, limerickOf, testRule } from "../helpers.js"
import { classics, limericks } from "../poems.js"

testRule("rhyme", {
  valid: [
    ...Object.entries({ ...limericks, ...classics }).filter(([name]) => name !== "niger" && name !== "lynn").map(([name, body]) => ({ name, code: `limerick\`${body}\`` })),
    { name: "repeats are left to no-repeat", code: limerick({ 5: "The build would go red all the time" }) },
    { name: "any reading of a number", code: limerick({ 3: "We set off again", 4: "At a time like 10:30, or ten" }) },
    { name: "unfinished last line", code: limerickOf("A coder who wanted to rhyme", "Had types") },
    { name: "unreadable words are left to structure", code: limerick({ 5: "The build would go blorptypes" }) },
    { name: "forms without rhyme", code: haiku() },
  ],
  invalid: [
    invalid(limerick({ 5: "The build would go red on the line" }), [["line", "\"line\" doesn't rhyme with \"rhyme\"."]]),
    invalid(limerick({ 4: "Or a line ran too short" }), [["short", "\"short\" doesn't rhyme with \"wrong\"."]]),
    { name: "known limit: old pronunciations", ...invalid(`limerick\`${classics.niger}\``,
      [["tiger;", "\"tiger\" doesn't rhyme with \"niger\"."], ["tiger.", "\"tiger\" doesn't rhyme with \"niger\"."]]) },
    { name: "known limit: rhymes across words", ...invalid(`limerick\`${classics.lynn}\``,
      [["did", "\"did\" doesn't rhyme with \"needed\"."]]) },
    invalid(limerick({ 4: "Or a line ran to 35" }), [["35", "\"35\" doesn't rhyme with \"wrong\"."]]),
  ],
})
