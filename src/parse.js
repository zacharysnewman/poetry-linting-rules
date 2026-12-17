import { readNumber } from "./numbers.js"
import { known } from "./pronounce.js"

// A number with whatever is attached to it: 7, 35th, 1,000, 3.5, $5, $5 million, 5%, 10:30, 90s
const AMOUNT = /[$£€]\p{N}[\p{N},.]*[ ](?:hundred|thousand|million|billion|trillion)(?!\p{L})/u
const PREFIX = /(?:(?<![\p{L}\p{N}])[-−])?[$£€#]?(?:(?<![\p{L}\p{N}.])\.)?/u
const NUMBER = /(?<!\\)\p{N}[\p{L}\p{M}\p{N}]*(?:[.,:/]\p{N}[\p{L}\p{M}\p{N}]*)*(?:['’]\p{L}+)?(?: ?%)?/u
// Keeps v1.2.3 in one piece, so part of it is never taken for a number
const WORD = /['’‘]*\p{L}[\p{L}\p{M}\p{N}'’‘]*(?:(?<=\p{N})[.,:/]\p{N}[\p{L}\p{M}\p{N}]*)*/u
const TOKEN = new RegExp(`(?<number>${AMOUNT.source}|${PREFIX.source}${NUMBER.source})|${WORD.source}`, "giu")

const clean = raw => {
  const word = raw.toLowerCase().replaceAll("’", "'").replaceAll("‘", "'")
  // Keep "'tis" and "goin'", but unwrap 'quoted' words
  return known(word) ? word : word.replace(/^'+|'+$/g, "")
}

// readings = each way to say the word, as a list of dictionary words. Most words have one;
// "1984" has two, and "007" has none. Numbers also have number: { kind, readings }
const toWord = (match, offset) => {
  const raw = match[0], start = offset + match.index, end = start + raw.length
  const text = clean(raw)
  // Project words can start with a number, like "3D"
  if (!match.groups.number || known(text)) {
    return { text, start, end, readings: known(text) ? [[text]] : [] }
  }
  const number = readNumber(raw)
  return { text: raw, start, end, number, readings: number.readings.map(r => r.split(/[ -]/)) }
}

// Lines of a tagged template with source positions: { start, end, capital, words }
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
    const words = [...line.matchAll(TOKEN)].map(m => ({ ...toWord(m, offset), pause: /[,.;:!?—–)(]\s*[“"‘']?$/.test(line.slice(0, m.index)) }))
    offset += line.length + 1
    return { words, start: words[0]?.start, end: words.at(-1)?.end, capital: /^\P{L}*\p{Lu}/u.test(line) }
  })
  while (lines.length && !lines[0].words.length) lines.shift()
  while (lines.length && !lines.at(-1).words.length) lines.pop()
  return lines
}
