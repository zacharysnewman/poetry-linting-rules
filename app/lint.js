// Runs the real poetry-linting-rules on plain lines of text, with a small stand-in for ESLint
import plugin from "#rules/index.js"
import { forms } from "#rules/forms.js"
import { meterProblem, syllableProblem } from "#rules/meter.js"
import { parse } from "#rules/parse.js"
import { prons, syllables, useWords } from "#rules/pronounce.js"
import { ending } from "#rules/rhyme.js"

export { forms, useWords }
const BLANK = "zzq" // holds the place of an empty line, so later lines keep their numbers

export const lint = (form, lines, { words = {}, off = {}, lastLineMayRepeat = false } = {}) => {
  useWords(words)
  const last = lines.findLastIndex(l => /[\p{L}\p{N}]/u.test(l))
  const used = lines.slice(0, last + 1).map(l => /[\p{L}\p{N}]/u.test(l) ? l : BLANK)
  const text = "`" + used.join("\n") + "`"
  const starts = []
  used.reduce((at, l, i) => (starts[i] = at, at + l.length + 1), 1)
  const node = { tag: { name: form, loc: null }, quasi: { range: [0, text.length], quasis: [{ range: [0, text.length] }] } }
  const sourceCode = { text, getLocFromIndex: i => i }
  const fixer = { replaceTextRange: (range, words) => words }
  const problems = []
  if (last >= 0) for (const [name, rule] of Object.entries(plugin.rules)) {
    if (off[name]) continue
    rule.create({
      sourceCode, settings: { poetry: { words } }, options: name === "no-repeat" ? [{ allowInLastLine: lastLineMayRepeat }] : [],
      report({ loc, messageId, data, fix, suggest }) {
        if (!loc) return
        const line = starts.findLastIndex(s => s <= loc.start)
        if (used[line] === BLANK) return
        problems.push({ rule: name, kind: messageId, data, line, start: loc.start - starts[line], end: loc.end - starts[line],
          fixes: fix ? [fix(fixer)] : (suggest ?? []).map(s => s.fix(fixer)) })
      },
    }).TaggedTemplateExpression(node)
  }
  return { problems, progress: lines.slice(0, forms[form].lines).map((l, i) => progress(form, l, i)) }
}

const read = line => parse({ range: [0, line.length + 2], quasis: [{ range: [0, 0] }] }, { text: "`" + line + "`" })[0]?.words ?? []
const count = words => words.reduce((n, w) => n + (w.readings[0]?.reduce((m, r) => m + syllables(prons(r)[0]), 0) ?? 0), 0)

// Stitches for one line: { stitches: [{ strong, state }], have, want, done }
const progress = (form, line, i) => {
  const { syllables: counts, meter } = forms[form]
  const words = read(line), readable = words.length > 0 && words.every(w => w.readings.length)
  if (counts) {
    const want = counts[i], off = readable ? syllableProblem(words, want) : count(words)
    const have = readable && off === null ? want : off
    return { have, want, done: readable && have === want,
      stitches: Array.from({ length: Math.max(have, want) }, (_, n) => ({ state: n >= want ? "extra" : n < have ? "in" : "out" })) }
  }
  if (meter) {
    const fits = readable && meter[i].find(m => !meterProblem(words, [m]))
    const problem = readable && !fits ? meterProblem(words, meter[i]) : null
    const pattern = fits || meter[i].find(m => problem && spoken(m) === problem.expected) || meter[i][0]
    const have = fits ? fits.length : count(words)
    const bad = problem && problem.kind !== "short" ? words.findIndex(w => w.text === problem.word) : -1
    const good = bad < 0 ? have : count(words.slice(0, bad))
    return { have, want: pattern.length, done: Boolean(fits), stitches: Array.from({ length: Math.max(pattern.length, have) }, (_, n) =>
      ({ strong: pattern[n] === "/", state: n >= have ? "out" : n >= good || n >= pattern.length ? "extra" : "in" })) }
  }
  return { done: words.length > 0, stitches: [] }
}
const spoken = meter => [...meter].map(c => c === "/" ? "DUM" : "da").join("-")

// Rhyme finder
const asEnd = word => ending([{ text: word, readings: prons(word).length ? [[word]] : [] }]).sounds.filter(s => s.rhyme)
let index
export const buildRhymes = async () => {
  if (index) return
  const rows = (await (await fetch(new URL("./common.csv", import.meta.url))).text()).split("\n").slice(1)
  const made = new Map()
  for (let i = 0; i < rows.length; i++) {
    const [word, rank] = rows[i].split(",")
    for (const { rhyme, onset } of asEnd(word)) {
      if (!made.has(rhyme)) made.set(rhyme, [])
      made.get(rhyme).push({ word, onset, rank: Number(rank), size: syllables(prons(word)[0]) })
    }
    if (i % 2500 === 2499) await new Promise(r => setTimeout(r))
  }
  index = made
}
export const findRhymes = word => {
  const target = word.toLowerCase().replaceAll("’", "'"), sounds = asEnd(target)
  if (!sounds.length) return null
  const found = new Map()
  for (const s of sounds) for (const r of index.get(s.rhyme) ?? [])
    if (r.word !== target && r.onset !== s.onset && !found.has(r.word)) found.set(r.word, r)
  for (const s of sounds) for (const r of index.get(s.rhyme) ?? []) if (r.onset === s.onset) found.delete(r.word)
  return [...found.values()].sort((a, b) => a.size - b.size || a.rank - b.rank || a.word.localeCompare(b.word))
}
