import { dictionary as cmu } from "cmu-pronouncing-dictionary"
import { words } from "./words.js"

// Pronunciations from the dictionary and our additions to it, as arrays of sounds
const listed = word => [
  ...[word, `${word}(2)`, `${word}(3)`, `${word}(4)`].filter(k => Object.hasOwn(cmu, k)).map(k => cmu[k]),
  ...(Object.hasOwn(words, word) ? words[word].split(" | ") : []),
].map(pron => pron.split(" "))

const VOICELESS = new Set(["P", "T", "K", "F", "TH"]), HISSING = new Set(["S", "Z", "SH", "ZH", "CH", "JH"])
const addS = end => HISSING.has(end) ? ["AH0", "Z"] : VOICELESS.has(end) ? ["S"] : ["Z"]
const addEd = end => ["T", "D"].includes(end) ? ["AH0", "D"]
  : VOICELESS.has(end) || ["S", "SH", "CH"].includes(end) ? ["T"] : ["D"]
// Endings that always sound the same, for words like "tearless" whose stem is listed
const ENDINGS = [
  [/less$/, () => ["L", "AH0", "S"]],
  [/ness$/, () => ["N", "AH0", "S"]],
  [/(?<=s|x|z|ch|sh)es$/, addS],
  [/'s$|(?<![su])s$/, addS],
  [/ed$/, addEd],
  [/ing$/, () => ["IH0", "NG"]],
]
const built = word => {
  // "wing'd" -> "winged", "dragonflies" -> "dragonflys", "vapour" -> "vapor"
  const modern = word.replace(/'d$/, "ed").replace(/ies$/, "ys").replace(/our(?=$|s|ed|ing|less)/, "or")
  if (modern !== word && listed(modern).length) return listed(modern)
  for (const [ending, sounds] of ENDINGS) {
    const stem = modern.replace(ending, "")
    if (stem === modern || stem.length < 3) continue
    // clatter-ed, wreath(e)-ing, trim(m)-ed
    const base = [stem, `${stem}e`, stem.replace(/(.)\1$/, "$1")].map(listed).find(p => p.length)
    if (base) return base.map(pron => [...pron, ...sounds(pron.at(-1))])
  }
  return []
}

// Verse often squeezes two syllables into one: "flower" like "flour", "heav'nly", "curious" as "cur-yus"
const squeezed = pron => pron.flatMap((sound, i) => {
  const next = pron[i + 1], after = pron[i + 2], drop = [...pron.slice(0, i), ...pron.slice(i + 1)]
  const swap = (at, to) => pron.map((s, j) => j === at ? to : s)
  if (/^A[WY]/.test(sound) && next === "ER0") return [swap(i + 1, "R")]
  if (sound === "IY0" && /^(AH|ER)0$/.test(next)) return [swap(i, "Y")]
  if (i > 0 && sound === "AH0" && /^[NLR]$/.test(next) && !/\d$/.test(pron[i - 1]) &&
    (/0$/.test(after) || (after === "L" && /0$/.test(pron[i + 3])))) return [drop]
  return []
})

// Every way to say a word, as arrays of sounds: "time" -> [["T", "AY1", "M"]]
const cache = new Map()
export const prons = word => {
  if (!cache.has(word)) {
    const full = listed(word).length ? listed(word) : built(word)
    cache.set(word, [...full, ...full.flatMap(squeezed)])
  }
  return cache.get(word)
}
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
