import assert from "node:assert/strict"
import { test } from "node:test"
import { dictionary as cmu } from "cmu-pronouncing-dictionary"
import { words as additions } from "../src/additions.js"
import { words as oldWords } from "../src/old-words.js"
import { prons, syllables } from "../src/pronounce.js"

const words = { ...additions, ...oldWords }
const say = word => prons(word).map(p => p.join(" "))
const counts = word => [...new Set(prons(word).map(syllables))].sort()

test("simple endings build on a listed word", () => {
  const expected = {
    tearless: "T EH1 R L AH0 S", clattered: "K L AE1 T ER0 D", clanged: "K L AE1 NG D", "wing'd": "W IH1 NG D",
    vapour: "V EY1 P ER0", "bunyan's": "B AH1 N Y AH0 N Z",
    dragonflies: "D R AE1 G AH0 N F L AY2 Z", hotfixes: "HH AA1 T F IH2 K S AH0 Z", rebased: "R IY0 B EY1 S T",
    refactoring: "R IY0 F AE1 K T ER0 IH0 NG",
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

test("added words are valid and needed", () => {
  const sounds = new Set(Object.values(cmu).flatMap(pron => pron.split(" ")))
  for (const [word, said] of Object.entries(words)) {
    const listed = [word, `${word}(2)`, `${word}(3)`, `${word}(4)`].map(k => cmu[k])
    for (const pron of said.split(" | ")) {
      for (const sound of pron.split(" ")) assert.ok(sounds.has(sound), `${word}: "${sound}" isn't a CMU sound`)
      assert.equal(pron.match(/1/g)?.length, 1, `${word} needs exactly one main stress`)
      assert.ok(!listed.includes(pron), `${word} is already in the dictionary`)
    }
  }
})
