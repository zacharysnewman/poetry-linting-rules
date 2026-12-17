import { doubleDactyl, invalid, limerick, poem, testRule } from "../helpers.js"

// Made up
testRule("double-dactyl-name", {
  valid: [
    doubleDactyl(),
    { name: "a name of one word", code: doubleDactyl({ 2: "Mesopotamia" }) },
    { name: "a second line still being typed", code: poem("doubleDactyl", ["Higgledy-piggledy", "the"]) },
    { name: "other forms", code: limerick() },
  ],
  invalid: [
    invalid(doubleDactyl({ 2: "Somebody somewhere once" }), [["Somebody somewhere once", "Line 2 should name the poem's subject."]]),
  ],
})
