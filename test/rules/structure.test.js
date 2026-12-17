import { haiku, haikuOf, invalid, limerick, limerickOf, poem, testRule } from "../helpers.js"
import { examples } from "../../app/poems.js"

const SONNET = examples.shakespeareanSonnet[0].lines, BALLAD = examples.ballad[0].lines, TERZA = examples.terzaRima[0].lines

testRule("structure", {
  valid: [
    { name: "any number of stanzas", code: poem("ballad", BALLAD) }, { name: "one stanza", code: poem("ballad", BALLAD.slice(0, 4)) },
    { name: "closing couplet", code: poem("terzaRima", TERZA) }, { name: "closing line", code: poem("terzaRima", TERZA.slice(0, -1)) },
    { name: "blank lines between quatrains", code: poem("shakespeareanSonnet", SONNET.toSpliced(4, 0, "")) },
    limerick(),
    haiku(),
    { name: "quotes and curly apostrophes", code: haiku({ 1: "Don’t 'fade' red to “green”" }) },
    { name: "dropped letters", code: haiku({ 1: "'Tis red goin' green" }) },
    { name: "readable numbers", code: haiku({ 1: "7 of 1984", 2: "3.5% $5 10:30" }) },
    { name: "interpolations", code: haiku({ 1: "Red ${a} lines ${b /* c */} fade" }) },
    { name: "other tags", code: "html`hi`; a.haiku`hi`; toString`hi`; constructor`hi`" },
  ],
  invalid: [
    invalid(poem("shakespeareanSonnet", SONNET.slice(0, 13)), [["shakespeareanSonnet", "A Shakespearean sonnet has 14 lines, got 13."]]),
    invalid(poem("shakespeareanSonnet", SONNET.toSpliced(2, 0, "")), [[SONNET[2].slice(0, -1), "This blank line splits a stanza."]]),
    invalid(poem("ballad", BALLAD.slice(0, 7)), [["ballad", "A ballad needs 2 more lines to finish."]]),
    invalid(poem("heroicCouplets", ["A little learning is a dangerous thing"]), [["heroicCouplets", "A poem in heroic couplets needs 1 more line to finish."]]),
    invalid(poem("terzaRima", TERZA.slice(0, 3)), [["terzaRima", "A poem in terza rima needs 1 more line to finish."]]),
    invalid(poem("terzaRima", [...TERZA.slice(0, 2), "", ...TERZA.slice(2)]), [[TERZA[2], "This blank line splits a stanza."]]),
    invalid("etheree`snow`", [["etheree", "An etheree has 10 lines, got 1."]]),
    { name: "without meter, only rhyming words need a pronunciation", ...invalid("clerihew`Sir Blorptypes Zzxq\nsat\ncat\nhat`",
      [["Zzxq", "Can't pronounce \"zzxq\"."]]) },
    invalid("haiku``", [["haiku", "A haiku has 3 lines, got 0."]]),
    invalid(haikuOf("Red lines fade to green"), [["haiku", "A haiku has 3 lines, got 1."]]),
    invalid(limerickOf("one", "two", "three", "four", "five", "six"), [["limerick", "A limerick has 5 lines, got 6."]]),
    invalid(limerick({ 3: "" }), [["limerick", "Line 3 is blank."]]),
    invalid(limerick({ 2: "Had blorptypes check zzxq" }), [
      ["blorptypes", "Can't pronounce \"blorptypes\"."], ["zzxq", "Can't pronounce \"zzxq\"."]]),
    ...["007", "90s", "-5", "v1.2.3", "½", "2th", "10:75", "10k"].map(raw =>
      invalid(haiku({ 1: `Agent ${raw} here` }), [[raw, `Can't pronounce "${raw.toLowerCase()}".`]])),
  ],
})
