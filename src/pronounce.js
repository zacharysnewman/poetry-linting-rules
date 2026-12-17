import { dictionary as cmu } from "cmu-pronouncing-dictionary"

// Every listed pronunciation of a word, as arrays of sounds: "time" -> [["T", "AY1", "M"]]
export const prons = word => [word, `${word}(2)`, `${word}(3)`, `${word}(4)`]
  .filter(k => Object.hasOwn(cmu, k)).map(k => cmu[k].split(" "))
export const known = word => prons(word).length > 0

// Vowel sounds end in a stress digit, and each one is a syllable
export const isVowel = sound => /\d$/.test(sound)
export const syllables = pron => pron.filter(isVowel).length

// x = weak, / = strong, . = either (one-syllable words and secondary stress)
export const stress = pron => {
  const vowels = pron.filter(isVowel)
  if (vowels.length === 1) return "."
  return vowels.map(v => v.endsWith("0") ? "x" : v.endsWith("1") ? "/" : ".").join("")
}
