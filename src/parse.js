import { known } from "./pronounce.js"

const clean = raw => {
  const word = raw.toLowerCase().replaceAll("’", "'").replaceAll("‘", "'")
  // Keep "'tis" and "goin'", but unwrap 'quoted' words
  return known(word) ? word : word.replace(/^'+|'+$/g, "")
}

// Lines of a tagged template with source positions: { start, end, words: [{ text, start, end }] }
export const parse = (quasi, source) => {
  const base = quasi.range[0] + 1
  let text = source.text.slice(base, quasi.range[1] - 1)
  // Blank out ${...} without moving anything after it
  quasi.quasis.slice(1).forEach((next, i) => {
    const from = quasi.quasis[i].range[1] - 2 - base, to = next.range[0] + 1 - base
    text = text.slice(0, from) + " ".repeat(to - from) + text.slice(to)
  })
  let offset = base
  const lines = text.split("\n").map(line => {
    const words = [...line.matchAll(/[\p{L}\p{M}\p{N}'’‘]+/gu)]
      .map(m => ({ text: clean(m[0]), start: offset + m.index, end: offset + m.index + m[0].length }))
      .filter(w => w.text)
    offset += line.length + 1
    return { words, start: words[0]?.start, end: words.at(-1)?.end }
  })
  while (lines.length && !lines[0].words.length) lines.shift()
  while (lines.length && !lines.at(-1).words.length) lines.pop()
  return lines
}
