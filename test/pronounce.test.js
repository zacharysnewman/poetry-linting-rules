import assert from "node:assert/strict"
import { test } from "node:test"
import { prons, syllables } from "../src/pronounce.js"

const say = word => prons(word).map(p => p.join(" "))
const counts = word => [...new Set(prons(word).map(syllables))].sort()

test("simple endings build on a listed word", () => {
  const expected = {
    tearless: "T EH1 R L AH0 S", clattered: "K L AE1 T ER0 D", clanged: "K L AE1 NG D", "wing'd": "W IH1 NG D",
    vapour: "V EY1 P ER0", "bunyan's": "B AH1 N Y AH0 N Z",
  }
  for (const [word, pron] of Object.entries(expected)) assert.ok(say(word).includes(pron), `${word}: ${say(word)}`)
  for (const word of ["blorptypes", "blorpless", "zzing", "zzed", ""]) assert.deepEqual(prons(word), [], word)
})
test("verse can squeeze out a syllable", () => {
  for (const [word, n] of Object.entries({
    flower: [1, 2], fire: [1, 2], power: [1, 2], heavenly: [2, 3], curious: [2, 3],
    banana: [3], silent: [2], garden: [2], lion: [2], happy: [2],
  })) assert.deepEqual(counts(word), n, word)
})
