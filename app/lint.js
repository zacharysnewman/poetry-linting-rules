// Runs the real poetry-linting-rules on plain lines of text, with a small stand-in for ESLint
import plugin, { OPTIONAL, rhymeGroups } from "#rules/index.js"
import { forms, layout } from "#rules/forms.js"
import { initials, unused } from "#rules/letters.js"
import { meterProblem, patternOf, spoken, syllableProblem } from "#rules/meter.js"
import { parse } from "#rules/parse.js"
import { prons, syllables, useWords } from "#rules/pronounce.js"
import { cues } from "#rules/refrain.js"
import { hasLongWord } from "#rules/shape.js"
import { ending } from "#rules/rhyme.js"

export { forms, layout, useWords }
const BLANK = "zzq" // holds the place of an empty line, so later lines keep their numbers

// A real poem in poems.js lists where it bends a rule, each as "line rule what", like "5 no-repeat lynn/lynn"
export const bend = ({ rule, line, data }) => `${line + 1} ${rule} ${data.a ? `${data.a}/${data.b}` : data.word ?? data.count ?? data.words ?? data.letter ?? data.from ?? ""}`.trim()

// `real` is the poem from poems.js these lines started as. Its bends are let through in lines that haven't been changed
export const lint = (form, lines, { words = {}, off = {}, lastLineMayRepeat = false, thirdLine = false, word = "", real } = {}) => {
  useWords(words)
  const last = lines.findLastIndex(l => /[\p{L}\p{N}]/u.test(l))
  const used = lines.slice(0, last + 1).map(l => /[\p{L}\p{N}]/u.test(l) ? l : BLANK)
  const text = "`" + used.join("\n") + "`"
  const starts = []
  used.reduce((at, l, i) => (starts[i] = at, at + l.length + 1), 1)
  const tag = forms[form].takes ? { type: "CallExpression", callee: { name: form }, arguments: [{ type: "Literal", value: word }], loc: null } : { name: form, loc: null }
  const node = { tag, quasi: { range: [0, text.length], quasis: [{ range: [0, text.length] }] } }
  const sourceCode = { text, getLocFromIndex: i => i }
  const fixer = { replaceTextRange: (range, words) => words }
  const problems = []
  if (last >= 0) for (const [name, rule] of Object.entries(plugin.rules)) {
    if ((off[name] ?? OPTIONAL.has(name)) || name === "no-old-words" && real?.oldWords) continue
    rule.create({
      sourceCode, settings: { poetry: { words, placeholder: BLANK } }, options: name === "no-repeat" ? [{ allowInLastLine: lastLineMayRepeat }] : name === "pantoum-ending" ? [{ thirdLine }] : [],
      report({ loc, messageId, data = {}, fix, suggest }) {
        if (!loc) return
        const line = starts.findLastIndex(s => s <= loc.start)
        if (used[line] === BLANK) return
        problems.push({ rule: name, kind: messageId, data, line, start: loc.start - starts[line], end: loc.end - starts[line],
          fixes: fix ? [fix(fixer)] : (suggest ?? []).map(s => s.fix(fixer)) })
      },
    }).TaggedTemplateExpression(node)
  }
  // Which line of the real poem each line is, or -1 if it's been changed. Lines may have been taken out before it
  const original = real?.lines.filter(Boolean) ?? []
  let reached = -1
  const origin = lines.map((l, i) => {
    const found = original[i] === l && i > reached ? i : original.indexOf(l, reached + 1)
    if (found >= 0) reached = found
    return found
  })
  // A refrain is only let through while the line it comes from is unchanged too
  const allowed = p => {
    if (!real?.bends || origin[p.line] < 0) return false
    const from = p.data.from && origin[p.data.from - 1] + 1
    return (p.rule !== "refrain" || from !== 0) && real.bends.includes(bend({ ...p, line: origin[p.line], data: { ...p.data, ...(from ? { from } : {}) } }))
  }
  const bent = new Set(problems.filter(p => allowed(p) && ["meter", "syllables"].includes(p.rule)).map(p => p.line))
  // One plan for the lines written so far, and one for every line on show
  const now = layout(forms[form], last + 1, word), shown = layout(forms[form], Math.max(lines.length, 1), word)
  const parsed = lines.map(l => ({ words: read(l) })), groups = rhymeGroups(shown, parsed)
  // What each line should bring back: the text of a line to repeat, or the words to open, end or include
  const back = cues(shown, parsed).map(c => c && { kind: c.kind, from: c.from + 1, text: c.line ? lines[c.from].trim() : "",
    words: (c.words ?? []).map(w => w.text ?? w) })
  // A sestina has end words instead of rhymes
  const endWords = form === "sestina" && shown.repeats.map((r, i) => i < 6 ? i : r.kind === "word" ? r.from : -1)
  return { problems: problems.filter(p => !allowed(p)), missing: last < 0 ? null : now.missing ?? now.lines - last - 1, groups, endWords, cues: back,
    letters: starting(shown, lines), wantsWord: Boolean(shown.longWord) && !off["double-dactyl-word"] && !hasLongWord(parsed),
    unused: shown.everyLetter && !off["every-letter"] ? unused([{ words: [{ start: 0, end: lines.join(" ").length }] }], lines.join(" ")) : [],
    starts: lines.map((_, i) => i > 0 && !shown.free && shown.mayBreak(i)), 
    progress: lines.map((l, i) => {
      const p = progress(shown, l, i)
      return bent.has(i) ? { ...p, done: true, stitches: p.stitches.slice(0, p.have).map(s => ({ ...s, state: "in" })) } : p
    }) }
}

// The letters down the side of an acrostic or an alphabet poem
const starting = (form, lines) => {
  if (!form.starts) return null
  let at = 0
  const placed = lines.map(l => { const start = at; at += l.length + 1; return { start, end: start + l.length, words: l.trim() ? [{}] : [] } })
  return initials(form, placed, lines.join("\n")).map(l => l?.toUpperCase())
}

const read = line => parse({ range: [0, line.length + 2], quasis: [{ range: [0, 0] }] }, { text: "`" + line + "`" })[0]?.words ?? []
const count = words => words.reduce((n, w) => n + (w.readings[0]?.reduce((m, r) => m + syllables(prons(r)[0]), 0) ?? 0), 0)

// Stitches for one line: { stitches: [{ strong, state }], have, want, done }
const progress = (form, line, i) => {
  const { syllables: counts, meter } = form
  const words = read(line), readable = words.length > 0 && words.every(w => w.readings.length)
  // Made-up words are welcome, but can't be counted
  if (form.nonsense && i === 0 && words.length && !readable) return { done: true, stitches: [] }
  if (counts) {
    const want = counts[i], off = readable ? syllableProblem(words, want) : count(words)
    const have = readable && off === null ? want : off
    return { have, want, done: readable && have === want,
      stitches: Array.from({ length: Math.max(have, want) }, (_, n) => ({ state: n >= want ? "extra" : n < have ? "in" : "out" })) }
  }
  if (meter) {
    const fits = readable && meter[i].find(m => !meterProblem(words, [m]))
    const problem = readable && !fits ? meterProblem(words, meter[i]) : null
    const pattern = patternOf(fits || meter[i].find(m => problem && spoken(m) === problem.expected) || meter[i][0])
    // A line that fits may have swallowed or added a syllable, so count it by its pattern
    const have = fits ? pattern.length : count(words)
    const bad = problem && problem.kind !== "short" ? words.findIndex(w => w.text === problem.word) : -1
    const good = bad < 0 ? have : count(words.slice(0, bad))
    return { have, want: pattern.length, done: Boolean(fits), stitches: Array.from({ length: Math.max(pattern.length, have) }, (_, n) =>
      ({ strong: pattern[n] === "/", state: n >= have ? "out" : n >= good || n >= pattern.length ? "extra" : "in" })) }
  }
  return { done: words.length > 0, stitches: [] }
}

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
