import { examples } from "../../app/poems.js"
import { invalid, limerick, poem, testRule } from "../helpers.js"
import { classics, limericks } from "../poems.js"

const sonnet = n => poem("shakespeareanSonnet", examples.shakespeareanSonnet.find(p => p.title === `Sonnet ${n}`).lines)
const old = (a, b) => `"${a}" and "${b}" were rhymed in older poems, but don't rhyme now.`
testRule("no-old-rhymes", {
  valid: [
    ...Object.entries({ ...limericks, ...classics }).map(([name, body]) => ({ name, code: `limerick\`${body}\`` })),
    { name: "Sonnet 73", code: sonnet(73) },
    // Made up
    { name: "eye rhymes are left to no-eye-rhyme", code: limerick({ 3: "It ended in cough", 4: "Or else in a bough" }) },
    { name: "words that never rhymed are left to rhyme", code: limerick({ 4: "Or a line ran too short" }) },
  ],
  invalid: [
    { name: "a -y like \"eye\"", ...invalid(sonnet(1), [["memory:", old("memory", "die")]].map(([w, m]) => [w.slice(0, -1), m])) },
    { name: "\"love\" words with endings, and \"doom\"", ...invalid(sonnet(116), [["remove", old("remove", "love")], ["doom", old("doom", "come")], ["loved", old("loved", "proved")]]) },
    { name: "a light -ate in full", ...invalid(sonnet(18), [["date", old("date", "temperate")]]) },
  ],
})
