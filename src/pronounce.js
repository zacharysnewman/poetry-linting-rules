import { dictionary as cmu } from "cmu-pronouncing-dictionary"

// Every listed pronunciation of a word, as arrays of sounds: "time" -> [["T", "AY1", "M"]]
export const prons = word => [word, `${word}(2)`, `${word}(3)`, `${word}(4)`]
  .filter(k => Object.hasOwn(cmu, k)).map(k => cmu[k].split(" "))
export const known = word => prons(word).length > 0

// Vowel sounds end in a stress digit, and each one is a syllable
const isVowel = sound => /\d$/.test(sound)
export const syllables = pron => pron.filter(isVowel).length

// x = weak, / = strong, . = either (one-syllable words and secondary stress)
export const stress = pron => {
  const vowels = pron.filter(isVowel)
  if (vowels.length === 1) return "."
  return vowels.map(v => v.endsWith("0") ? "x" : v.endsWith("1") ? "/" : ".").join("")
}

// Consonant clusters that can start an English syllable (any single consonant can too)
const CLUSTERS = new Set(("P L,P R,P Y,B L,B R,B Y,T R,T W,D R,D W,K L,K R,K W,K Y,G L,G R,G W,F L,F R,F Y," +
  "TH R,TH W,SH R,HH Y,M Y,V Y,S P,S T,S K,S M,S N,S L,S W,S F,S P L,S P R,S P Y,S T R,S K R,S K W,S K Y").split(","))

// Split at a stressed vowel: "crime" -> { onset: "K R", rhyme: "AY M" }
const splitAt = (pron, vowel) => {
  let start = vowel
  while (start > 0 && !isVowel(pron[start - 1]) &&
    (start === vowel || CLUSTERS.has(pron.slice(start - 1, vowel).join(" ")))) start--
  return {
    onset: pron.slice(start, vowel).join(" "),
    rhyme: pron.slice(vowel).join(" ").replace(/\d/g, ""),
  }
}
// A word can rhyme from its last main stress or any lighter stress after it:
// "bedtime" goes with both "bedtime" and "time", "doorway" with both "Norway" and "way"
const endings = pron => {
  const main = pron.findLastIndex(s => s.endsWith("1"))
  return pron.flatMap((s, i) => i >= main && /[12]$/.test(s) ? [splitAt(pron, i)] : [])
}

// Every pair of pronunciations of a and b that rhymes
const rhymingPairs = (a, b) => prons(a).flatMap(endings).flatMap(x =>
  prons(b).flatMap(endings).filter(y => x.rhyme === y.rhyme).map(y => [x, y]))

// How two line endings can rhyme, over all their readings: [{ same, homophone }]
export const rhymes = (a, b) => {
  // A word we can't pronounce can still be compared by spelling
  const last = word => word.readings.length ? word.readings.map(r => r.at(-1)) : [word.text]
  return last(a).flatMap(x => last(b).flatMap(y => x === y ? [{ same: true }] :
    rhymingPairs(x, y).map(([p, q]) => ({ same: false, homophone: p.onset === q.onset }))))
}
