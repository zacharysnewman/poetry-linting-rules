import { haiku, invalid, limerick, limerickOf, poem, testRule } from "../helpers.js"
import { examples } from "../../app/poems.js"
import { classics, limericks } from "../poems.js"

const sonnet = examples.shakespeareanSonnet[0].lines

testRule("rhyme", {
  valid: [
    // Sestets may go CDCDCD, CDECDE, CDDCEE and so on. Browning uses the first
    { name: "either kind of sestet", code: poem("petrarchanSonnet", examples.petrarchanSonnet[0].lines) },
    { name: "a light ending that takes the beat", code: poem("shakespeareanSonnet", sonnet.with(0, "That time I dreamed of all eternity").with(2, "Upon those boughs which shake and speak to me")) },
    { name: "interlocking stanzas", code: poem("terzaRima", examples.terzaRima[0].lines) },
    { name: "unrhymed lines of a ballad", code: poem("ballad", examples.ballad[2].lines) },
    ...Object.entries({ ...limericks, ...classics }).map(([name, body]) => ({ name, code: `limerick\`${body}\`` })),
    ...[
      ["He said that he knew it", "And then he ran through it"],
      ["The dressmaker needed", "A microscope, she did"],
      ["He said he's a poet", "And wants us to know it"],
      ["He went to the cellar", "And tried hard to tell her"],
      ["He started to do it", "And then he went through it"],
    ].map(([a, b]) => ({ name: `two words: ${a} / ${b}`, code: limerick({ 3: a, 4: b }) })),
    { name: "weighty last word", code: limerick({ 3: "But in swallowing a dish", 4: "That was quite full of fish" }) },
    { name: "repeats are left to no-repeat", code: limerick({ 5: "The build would go red all the time" }) },
    { name: "any reading of a number", code: limerick({ 3: "We set off again", 4: "At a time like 10:30, or ten" }) },
    { name: "unfinished last line", code: limerickOf("A coder who wanted to rhyme", "Had types") },
    { name: "clerihew line still being typed", code: "clerihew`Sir Christopher Wren\nSaid, I am going`" },
    { name: "unreadable words are left to structure", code: limerick({ 5: "The build would go blorptypes" }) },
    { name: "forms without rhyme", code: haiku() },
  ],
  invalid: [
    { name: "second stanza of a ballad", ...invalid(poem("ballad", examples.ballad[3].lines.with(8, "Nor any drop of rain.")),
      [["rain", "\"rain\" doesn't rhyme with \"shrink\"."]]) },
    { name: "terza rima", ...invalid(poem("terzaRima", examples.terzaRima[0].lines.with(4, "I have looked down the saddest city street.")),
      [["street.", "\"street\" doesn't rhyme with \"rain\"."]]) },
    invalid(limerick({ 5: "The build would go red on the line" }), [["line", "\"line\" doesn't rhyme with \"rhyme\"."]]),
    invalid(limerick({ 4: "Or a line ran too short" }), [["short", "\"short\" doesn't rhyme with \"wrong\"."]]),
    invalid("clerihew`Sir Christopher Wren\nSaid he was busy\nIf anyone calls\nSay I am asleep`",
      [["busy", "\"busy\" doesn't rhyme with \"wren\"."], ["asleep", "\"asleep\" doesn't rhyme with \"calls\"."]]),
    { name: "two words: both are underlined", ...invalid(limerick({ 3: "The cat saw a kettle", 4: "The captain forgot it" }),
      [["forgot it", "\"forgot it\" doesn't rhyme with \"kettle\"."]]) },
    invalid(limerick({ 4: "Or a line ran to 35" }), [["35", "\"35\" doesn't rhyme with \"wrong\"."]]),
  ],
})
