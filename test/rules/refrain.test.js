import { examples } from "../../app/poems.js"
import { haiku, invalid, poem, testRule } from "../helpers.js"

const real = (form, title) => examples[form].find(p => p.title === title).lines.filter(Boolean)
// A real poem with some lines changed, to break its refrain: change(lines, { 4: "..." })
const change = (lines, changes) => lines.map((line, i) => changes[i + 1] ?? line)
const kiss = real("triolet", "A Kiss"), flanders = real("rondeau", "In Flanders Fields"), rose = real("villanelle", "When I Saw You Last, Rose")
const sultan = real("pantoum", "In the Sultan’s Garden"), saki = real("ghazal", "Come back, my Saki, come"), eve = real("sestina", "When from the portals of her paradise")

testRule("refrain", {
  valid: [
    { name: "triolet", code: poem("triolet", kiss) },
    { name: "rondeau", code: poem("rondeau", flanders) },
    { name: "villanelle", code: poem("villanelle", rose) },
    { name: "pantoum", code: poem("pantoum", sultan) },
    { name: "ghazal", code: poem("ghazal", saki) },
    { name: "sestina", code: poem("sestina", eve) },
    { name: "new punctuation and capitals", code: poem("triolet", change(kiss, { 4: "rose kissed me to-day…", 8: "Will she KISS me to-morrow!" })) },
    { name: "a refrain still being typed", code: poem("triolet", [...kiss.slice(0, 3), "Rose kis"]) },
    { name: "a line whose partner isn't written yet", code: poem("pantoum", sultan.slice(0, 2)) },
    { name: "forms without a refrain", code: haiku() },
  ],
  invalid: [
    invalid(poem("triolet", change(kiss, { 4: "Rose kissed me at noon" })), [["Rose kissed me at noon", "Line 4 should repeat line 1.", ["Rose kissed me to-day"]]]),
    { name: "each refrain of a villanelle", ...invalid(poem("villanelle", change(rose, { 6: "When I saw you, Rose" })),
      [["When I saw you, Rose", "Line 6 should repeat line 1.", ["When I saw you last, Rose"]]]) },
    { name: "a pantoum's next verse", ...invalid(poem("pantoum", change(sultan, { 5: "The fountain in the court was cold" }).slice(0, 8)),
      [["The fountain in the court was cold", "Line 5 should repeat line 2.", [sultan[1].replace(/[^\p{L}]+$/u, "")]]]) },
    { name: "a rondeau that opens wrong", ...invalid(poem("rondeau", change(flanders, { 9: "On Flanders fields" })),
      [["On Flanders fields", "Line 9 should be the opening words of line 1."]]) },
    { name: "a rondeau that changes its refrain", ...invalid(poem("rondeau", change(flanders, { 15: "In Flanders" })),
      [["In Flanders", "Line 15 should repeat line 9.", ["In Flanders fields"]]]) },
    { name: "a ghazal's ending", ...invalid(poem("ghazal", change(saki, { 6: "Love’s hand shall bear me up, through stain and fear" })),
      [["fear", "Line 6 should end with \"am i\", like line 2."]]) },
    // Made up
    { name: "a ghazal that loses its refrain early", ...invalid(poem("ghazal", ["I bring the tea again", "You shake the tree again", "The lamp is low", "The moon is out", "The cat comes in"]),
      [["out", "Line 4 should end with \"again\", like line 2."]]) },
    { name: "a ghazal with no refrain", ...invalid(poem("ghazal", ["The kettle sings", "The lamp is low", "The rain comes down"]),
      [["low", "The first two lines should end with the same words."]]) },
    { name: "a sestina's end words", ...invalid(poem("sestina", change(eve, { 7: "“O angel,” cried she, “bitter is the doom" })),
      [["doom", "Line 7 should end with \"fate\", like line 6.", ["fate"]]]) },
    { name: "a sestina's close", ...invalid(poem("sestina", change(eve, { 37: "O wondrous rose of love most passing sweet", 38: "Whate’er our lot in earthly paradise", 39: "Grant that our tears be dewdrops in thy rose" })), [
      ["sweet", "Line 37 should end with one of the six end words."],
      ["Whate’er our lot in earthly paradise", "Line 38 should have another of the six end words inside it."],
      ["Grant that our tears be dewdrops in thy rose", "The last three lines still need \"heart, fair, fate\"."]]) },
  ],
})
