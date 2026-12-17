import { prons, stress, syllables } from "./pronounce.js"

const spoken = meter => [...meter].map(c => c === "/" ? "DUM" : "da").join("-")
const fits = (s, meter) => meter.length >= s.length && [...s].every((c, i) => c === "." || c === meter[i])

// Read as far into the meter as any pronunciation allows.
// at = index of the word that breaks it (or the word count), left = meter still unused there
const furthest = (words, meter, at = 0) => {
  let best = { at, left: meter }
  if (at === words.length) return best
  for (const pron of prons(words[at])) {
    const s = stress(pron)
    if (!fits(s, meter)) continue
    const next = furthest(words, meter.slice(s.length), at + 1)
    if (next.at > best.at || (next.at === best.at && next.left.length < best.left.length)) best = next
  }
  return best
}

// null if the words scan, otherwise what went wrong under the closest meter
export const meterProblem = (words, meters) => {
  const tries = meters.map(m => ({ ...furthest(words, m), expected: spoken(m) }))
  if (tries.some(t => t.at === words.length && t.left === "")) return null
  const t = tries.reduce((x, y) => y.at > x.at ? y : x)
  const kind = t.at === words.length ? "short" : t.left === "" ? "long" : "breaks"
  return { kind, word: words[Math.min(t.at, words.length - 1)], expected: t.expected }
}

// null if some mix of pronunciations gives the target, otherwise the closest count
export const syllableProblem = (words, target) => {
  const totals = words.reduce((sums, w) =>
    new Set([...sums].flatMap(n => prons(w).map(p => n + syllables(p)))), new Set([0]))
  if (totals.has(target)) return null
  return [...totals].reduce((a, b) => Math.abs(b - target) < Math.abs(a - target) ? b : a)
}
