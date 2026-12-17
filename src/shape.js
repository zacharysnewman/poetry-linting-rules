import { prons, syllables } from "./pronounce.js"

// Every syllable count a line can have
const sums = lists => [...lists.reduce((all, list) => new Set([...all].flatMap(a => list.map(b => a + b))), new Set([0]))]
const counts = line => sums(line.words.map(w => w.readings.flatMap(r => sums(r.map(word => prons(word).map(syllables))))))

// Lines that stray from the length the poem has set itself: [{ line, n, count, usual }]
// Lines that rhyme together are compared with each other, since many poets give each rhyme its own length.
// One syllable either way is normal, as in "sorrow" / "to-morrow" endings
export const uneven = (form, lines) => {
  const groups = new Map()
  lines.slice(0, form.lines).forEach((line, i) => {
    const kind = form.repeats?.[i]?.kind
    if (!line.words.length || line.empty || !line.words.every(w => w.readings.length)) return
    // Not a line that has already been counted, or a rondeau's short refrain
    if (kind === "line" || kind === "opening") return
    const key = form.steady === "rhyme" ? form.schemes[0][i] : ""
    groups.set(key, [...groups.get(key) ?? [], { line, i, can: counts(line) }])
  })
  return [...groups.values()].flatMap(group => {
    const fits = n => group.filter(l => l.can.includes(n)).length
    const usual = [...new Set(group.flatMap(l => l.can))].reduce((best, n) => fits(n) > fits(best) ? n : best)
    return group.flatMap(({ line, i, can }) => {
      const count = can.reduce((a, b) => Math.abs(b - usual) < Math.abs(a - usual) ? b : a)
      return Math.abs(count - usual) > 1 ? [{ line, n: i + 1, count, usual }] : []
    })
  })
}

// Whether a double dactyl has a line that is one six-syllable word. It can't be the nonsense, the name or a short
// closing line. A word that isn't in the dictionary gets the benefit of the doubt
export const hasLongWord = lines => [2, 4, 5, 6].some(i => {
  const line = lines[i]
  return line?.words.length === 1 && !line.empty && (!line.words[0].readings.length || counts(line).includes(6))
})

// Words that start with a capital because they're someone's name, as far as capitals can tell.
// A capital that opens a line or a sentence only counts if `opening` allows it, and the word isn't an everyday opener
const PLAIN = /^(i|i'.+|o|oh|ah|alas)$/
const OPENERS = new Set(("a all an and are as at but by can come could did do does each for from go had has have he her here his how if in is it " +
  "its let like lo my no nor not now of on once one or our she so some such that the their then there these they this those though through thus to too " +
  "until up upon was we were what when where whether which while who whose why will with would yet you your").split(" "))
export const names = (line, text, opening = false) => line.words.filter((w, i) => {
  if (!/^\p{Lu}/u.test(text.slice(w.start, w.end)) || PLAIN.test(w.text)) return false
  const opens = i === 0 || /[.!?:“"]\s*[“"‘']?$/.test(text.slice(line.start, w.start))
  return !opens || (opening && !OPENERS.has(w.text))
})
