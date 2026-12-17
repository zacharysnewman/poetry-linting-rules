import { readings } from "./numbers.js"
import { known } from "./pronounce.js"

// A number with whatever is attached to it: 7, 35th, 1,000, 3.5, $5, 10:30, 90s
const NUMBER = /(?:(?<![\p{L}\p{N}])[-−])?[$£€#]?(?<!\\)\p{N}[\p{L}\p{M}\p{N}]*(?:[.,:/]\p{N}[\p{L}\p{M}\p{N}]*)*(?:['’]\p{L}+)?%?/u
const WORD = /['’‘]*\p{L}[\p{L}\p{M}\p{N}'’‘]*/u
const TOKEN = new RegExp(`(?<number>${NUMBER.source})|${WORD.source}`, "gu")

const clean = raw => {
  const word = raw.toLowerCase().replaceAll("’", "'").replaceAll("‘", "'")
  // Keep "'tis" and "goin'", but unwrap 'quoted' words
  return known(word) ? word : word.replace(/^'+|'+$/g, "")
}

// "35" reads as the words "thirty" and "five", so a line with digits can still be checked
const toWords = (match, offset) => {
  const raw = match[0], start = offset + match.index, end = start + raw.length
  if (!match.groups.number) return [{ text: clean(raw), start, end }]
  const number = { raw, readings: readings(raw) }
  return (number.readings[0]?.split(/[ -]/) ?? [raw])
    .map((text, i) => ({ text, start, end, isNumber: true, number: i === 0 ? number : undefined }))
}

// Lines of a tagged template with source positions: { start, end, words: [{ text, start, end }] }
// The first word of a number also has number: { raw, readings }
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
    const words = [...line.matchAll(TOKEN)].flatMap(m => toWords(m, offset))
    offset += line.length + 1
    return { words, start: words[0]?.start, end: words.at(-1)?.end, capital: /^\P{L}*\p{Lu}/u.test(line) }
  })
  while (lines.length && !lines[0].words.length) lines.shift()
  while (lines.length && !lines.at(-1).words.length) lines.pop()
  return lines
}
