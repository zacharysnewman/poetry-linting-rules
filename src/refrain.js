// Lines and words that come back: whole lines (triolet, villanelle, pantoum), the opening words of
// line 1 (rondeau), the last word of a line (sestina), or the same ending all through (ghazal)
const texts = line => line.words.map(w => w.text)
const startsWith = (words, start) => start.every((w, i) => w === words[i])
const written = line => line?.words.length > 0 && !line.empty
export const sameEnd = (a, b) => texts(a).at(-1) === texts(b).at(-1)

// How many words a ghazal's refrain has: as many as line 2 shares with most of the other lines that
// should end alike, or else with line 1
export const refrainLength = (form, lines) => {
  const model = lines[1]
  const others = lines.filter((line, i) => i !== 1 && written(line) && form.repeats[i]?.kind === "ending")
  if (!written(model) || !others.length) return 0
  const tail = (line, n) => texts(line).slice(-n).join(" ")
  const shared = (lines, n = 0) => n + 1 < model.words.length && lines.length > 0 &&
    lines.filter(o => tail(o, n + 1) === tail(model, n + 1)).length > lines.length / 2 ? shared(lines, n + 1) : n
  return shared(others) || shared(lines.slice(0, 1).filter(written))
}
const endsWith = (line, tail) => texts(line).slice(-tail.length).join(" ") === tail.join(" ")
// The words of a line up to the refrain, which is where a ghazal's rhyme falls
export const beforeRefrain = (form, lines) => {
  const n = refrainLength(form, lines)
  return line => !n ? line.words : line.words.length > n && endsWith(line, texts(lines[1]).slice(-n)) ? line.words.slice(0, -n) : []
}

const opens = (line, first) => line.words.length < first.words.length && startsWith(texts(first), texts(line))
// The six end words of a sestina that its last three lines don't have yet
const left = lines => {
  const closing = new Set(lines.slice(36).filter(written).flatMap(texts))
  return lines.slice(0, 6).filter(written).map(line => texts(line).at(-1)).filter(word => !closing.has(word))
}

// What each line should bring back, as far as the poem shows yet: { kind, from, line?, words? }
//   line: the line to repeat, from line `from`    words: the words to open, end or include
export const cues = (form, lines) => {
  const n = form.repeats?.some(r => r?.kind === "ending") ? refrainLength(form, lines) : 0
  return (form.repeats ?? []).map((r, i) => {
    if (!r) return null
    const from = lines[r.from]
    if (r.kind === "line") return written(from) ? { ...r, line: from } : null
    if (r.kind === "word") return written(from) ? { ...r, words: from.words.slice(-1) } : null
    if (r.kind === "closing") return lines.slice(0, 6).filter(written).length === 6 && left(lines).length ? { ...r, words: left(lines) } : null
    if (r.kind === "ending") return n && i !== 1 ? { ...r, words: lines[1].words.slice(-n) } : null
    // A rondeau picks its refrain the first time, then keeps to it
    const set = lines[form.repeats.findIndex(x => x?.kind === "opening")]
    if (!written(from)) return null
    return set !== lines[i] && written(set) && opens(set, from) ? { ...r, line: set, from: lines.indexOf(set) } : r
  })
}

// Where a line doesn't bring back what it should: calls back with (line or word, message, data, what to put there)
export const checkRefrain = (form, lines, report) => {
  const expected = cues(form, lines), last = lines.length - 1, typing = i => i === last && lines.length < form.lines
  // Each closing line of a sestina ends on one of the six words and has another inside
  const closing = (i, line) => {
    const six = lines.slice(0, 6).filter(written).map(l => texts(l).at(-1)), words = texts(line), n = i + 1, missing = left(lines)
    if (six.length < 6 || typing(i)) return
    if (!six.includes(words.at(-1))) return report(line.words.at(-1), "closingEnd", { n })
    if (!words.slice(0, -1).some(w => six.includes(w) && w !== words.at(-1))) return report(line, "closingInside", { n })
    if (i === last && missing.length) report(line, "closing", { words: missing.join(", ") })
  }
  lines.forEach((line, i) => {
    const cue = expected[i]
    if (!written(line)) return
    const n = i + 1, word = line.words.at(-1)
    // Nothing to compare yet, unless a ghazal's first two lines have nothing in common
    if (form.repeats[i]?.kind === "ending" && i === 1 && lines.length > 2 && !refrainLength(form, lines)) return report(word, "none", {})
    if (form.repeats[i]?.kind === "closing") return closing(i, line)
    if (!cue) return
    const from = cue.from + 1
    if (cue.kind === "line" || cue.kind === "opening" && cue.line) {
      const all = texts(cue.line)
      if (all.join(" ") === texts(line).join(" ") || (typing(i) && startsWith(all, texts(line).slice(0, -1)))) return
      report(line, "line", { n, from }, [line, cue.line, cue.line])
    } else if (cue.kind === "opening") {
      if (!opens(line, lines[cue.from])) report(line, "opening", { n, from })
    } else if (!typing(i) && !endsWith(line, cue.words.map(w => w.text))) {
      const [first, end] = [cue.words[0], cue.words.at(-1)]
      report(word, "ending", { n, words: cue.words.map(w => w.text).join(" "), from }, cue.kind === "word" && [word, first, end])
    }
  })
}
