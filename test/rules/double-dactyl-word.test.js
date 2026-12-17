import { doubleDactyl, invalid, limerick, poem, testRule } from "../helpers.js"

const message = "One line after the name should be a single six-syllable word."
// Made up
testRule("double-dactyl-word", {
  valid: [
    doubleDactyl(),
    { name: "in the first verse", code: doubleDactyl({ 3: "Characteristically", 6: "Letters and other things" }) },
    { name: "a word the dictionary lacks", code: doubleDactyl({ 6: "Hexasyllabically" }) },
    { name: "a poem still being written", code: poem("doubleDactyl", ["Higgledy-piggledy", "Emily Dickinson"]) },
    { name: "other forms", code: limerick() },
  ],
  invalid: [
    invalid(doubleDactyl({ 6: "Letters and other things" }), [["doubleDactyl", message]]),
    { name: "not as the name", ...invalid(doubleDactyl({ 2: "Mesopotamia", 6: "Letters and other things" }), [["doubleDactyl", message]]) },
    { name: "too short a word", ...invalid(doubleDactyl({ 6: "Capitals" }), [["doubleDactyl", message]]) },
  ],
})
