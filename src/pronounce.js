import { dictionary as cmu } from "cmu-pronouncing-dictionary"
import { words } from "./additions.js"

const VOWELS = "AA AE AH AO AW AY EH ER EY IH IY OW OY UH UW".split(" ")
export const SOUNDS = new Set([...VOWELS.flatMap(v => [`${v}0`, `${v}1`, `${v}2`]),
  ..."B CH D DH F G HH JH K L M N NG P R S SH T TH V W Y Z ZH".split(" ")])

// Checks words from a project's ESLint settings: { kubectl: "K UW1 B K AH0 T AH0 L" }
export const readProjectWords = (settings, from = "settings.poetry.words") => {
  const fail = message => { throw new Error(`poetry-linting-rules: ${from} ${message}`) }
  if (settings === null || typeof settings !== "object" || Array.isArray(settings))
    fail("must be an object, like { kubectl: \"K UW1 B K AH0 T AH0 L\" }")
  return new Map(Object.entries(settings).map(([name, said]) => {
    const word = name.toLowerCase().replaceAll("’", "'")
    if (!/^[\p{L}\p{N}'][\p{L}\p{M}\p{N}']*$/u.test(word)) fail(`has "${name}", but each entry must be a single word`)
    if (typeof said !== "string") fail(`needs a string for "${name}"`)
    return [word, said.split("|").map(text => {
      const pron = text.trim().toUpperCase().split(/\s+/)
      for (const sound of pron) {
        if (VOWELS.includes(sound)) fail(`needs a number after the vowel "${sound}" in "${name}": 1, 2 or 0`)
        if (!SOUNDS.has(sound)) fail(`has an unknown sound "${sound}" in "${name}"`)
      }
      if (!pron.some(s => s.endsWith("1"))) fail(`needs a main stress in "${name}": a vowel ending in 1`)
      return pron
    })]
  }))
}

// Each set of project words has its own cache. Rules call useWords before reading a poem
const NONE = {}
const states = new WeakMap([[NONE, { words: new Map(), cache: new Map() }]])
let state = states.get(NONE)
export const useWords = (settings = NONE) => {
  if (!states.has(settings)) {
    const words = readProjectWords(settings)
    states.set(settings, { words, cache: new Map() })
  }
  state = states.get(settings)
}

// Pronunciations from the dictionary and our additions to it, as arrays of sounds.
// A project's own words come first
export const listedWord = word => [
  ...[word, `${word}(2)`, `${word}(3)`, `${word}(4)`].filter(k => Object.hasOwn(cmu, k)).map(k => cmu[k]),
  ...(Object.hasOwn(words, word) ? words[word].split(" | ") : []),
].map(pron => pron.split(" "))
const listed = word => state.words.get(word) ?? listedWord(word)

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
export const prons = word => {
  const { cache } = state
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
