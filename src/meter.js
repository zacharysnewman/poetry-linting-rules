import { iambicProblem, SOFT_WORDS } from "./iambic.js"
import { prons, stress, syllables } from "./pronounce.js"

// A meter is a pattern like "x/xx/", or { feet, loose, soft } for iambic verse
export const patternOf = meter => typeof meter === "string" ? meter : "x/".repeat(meter.feet) + (meter.soft ? "x" : "")
export const isSoft = meter => patternOf(meter).endsWith("x")
export const spoken = meter => [...patternOf(meter)].map(c => c === "/" ? "DUM" : "da").join("-")
// A weak syllable can never carry the beat. A strong one can only miss it in a soft word,
// in a word with another strong syllable to carry it ("an ENgineer WORKing"), or in the word that
// opens a line ("eating APples and PEARS")
const fits = (word, s, meter, opens) => {
  if (meter.length < s.length) return false
  const strong = [...s].filter(c => c === "/").length
  const canSoften = opens || SOFT_WORDS.has(word) || (strong > 1 && meter.slice(0, s.length).includes("/"))
  return [...s].every((c, i) => c === "." || c === meter[i] || (c === "/" && canSoften))
}

// What can be left of the meter after saying a word, over all its readings and pronunciations
const remainders = (word, meter, opens) => word.readings.flatMap(reading =>
  reading.reduce((lefts, w, i) => lefts.flatMap(left =>
    prons(w).map(stress).filter(s => fits(w, s, left, opens && i === 0)).map(s => left.slice(s.length))), [meter]))

// Read as far into the meter as any reading allows.
// at = index of the word that breaks it (or the word count), left = meter still unused there
const furthest = (words, meter, at = 0) => {
  let best = { at, left: meter }
  if (at === words.length) return best
  for (const left of new Set(remainders(words[at], meter, at === 0))) {
    const next = furthest(words, left, at + 1)
    if (next.at > best.at || (next.at === best.at && next.left.length < best.left.length)) best = next
  }
  return best
}

// null if the words scan, otherwise what went wrong under the closest meter
export const meterProblem = (words, meters) => {
  if (typeof meters[0] !== "string") {
    const found = []
    for (const meter of meters) {
      const problem = iambicProblem(words, meter)
      if (!problem) return null
      found.push(problem)
    }
    // Wrong stress says more than wrong length, and the first meter is the plain one
    const best = found.find(p => p.kind === "breaks") ?? found.reduce((a, b) => b.at > a.at ? b : a)
    return { kind: best.kind, word: words[Math.min(best.at, words.length - 1)].text, expected: spoken(meters[0]) }
  }
  const tries = meters.map(m => ({ ...furthest(words, m), expected: spoken(m) }))
  if (tries.some(t => t.at === words.length && t.left === "")) return null
  const t = tries.reduce((x, y) => y.at > x.at ? y : x)
  const kind = t.at === words.length ? "short" : t.left === "" ? "long" : "breaks"
  return { kind, word: words[Math.min(t.at, words.length - 1)].text, expected: t.expected }
}

// Every total you can get by picking one count from each list
const totals = lists => [...lists.reduce((sums, list) =>
  new Set([...sums].flatMap(sum => list.map(n => sum + n))), new Set([0]))]

// null if some mix of readings gives the target, otherwise the closest count
export const syllableProblem = (words, target) => {
  const counts = totals(words.map(word =>
    word.readings.flatMap(reading => totals(reading.map(w => prons(w).map(syllables))))))
  if (counts.includes(target)) return null
  return counts.reduce((a, b) => Math.abs(b - target) < Math.abs(a - target) ? b : a)
}
