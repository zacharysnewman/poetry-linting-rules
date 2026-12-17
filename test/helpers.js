import { describe, it } from "node:test"
import { RuleTester } from "eslint"
import plugin from "../src/index.js"

RuleTester.describe = describe
RuleTester.it = it

// Builds `limerick`...`` from lines, indented the way people write them
export const poem = (tag, lines) => `${tag}\`\n  ${lines.join("\n  ")}\n\``
const LIMERICK = [
  "A coder who wanted to rhyme", "Had types check the beat all the time",
  "When one foot was wrong", "Or a line ran too long", "The build would go red on a dime",
]
const HAIKU = ["Red lines fade to green", "The compiler holds its breath", "The build passes now"]
const DACTYLS = ["Higgledy-piggledy,", "Emily Dickinson", "Stayed in her bedroom and", "Scribbled all day,", "Dashes and capitals,", "Idiosyncrasies", "Nobody published till", "She was away."]
const swap = (lines, changes) => lines.map((line, i) => changes[i + 1] ?? line)

// A good poem with some lines replaced: limerick({ 2: "Had linters..." })
export const limerick = (changes = {}) => poem("limerick", swap(LIMERICK, changes))
export const haiku = (changes = {}) => poem("haiku", swap(HAIKU, changes))
// Made up, since the form dates from 1951 and no real one is in the public domain
export const doubleDactyl = (changes = {}) => poem("doubleDactyl", swap(DACTYLS, changes))
export const limerickOf = (...lines) => poem("limerick", lines)
export const haikuOf = (...lines) => poem("haiku", lines)

// `errors` are [underlined text, message, suggestions?]. Underlined text is found in the code,
// last match first, since the problem is usually at the end of a line or poem. Punctuation after a
// word ("tiger;") only helps find the right one.
export const invalid = (code, errors, output) => ({
  code,
  ...(output === undefined ? {} : { output }),
  errors: errors.map(([find, message, suggestions]) => {
    const underlined = find.replace(/[;.]$/, "")
    const isTag = code.startsWith(`${underlined}\``)
    const start = isTag ? 0 : code.lastIndexOf(find)
    if (start < 0) throw new Error(`"${underlined}" is not in the poem`)
    const before = code.slice(0, start).split("\n")
    const column = before.at(-1).length + 1
    return {
      message, line: before.length, column, endLine: before.length, endColumn: column + underlined.length,
      ...(suggestions ? { suggestions: suggestions.map(words => ({
        desc: `Replace with "${words}".`,
        output: code.slice(0, start) + words + code.slice(start + underlined.length),
      })) } : {}),
    }
  }),
})

export const testRule = (name, cases) => new RuleTester().run(name, plugin.rules[name], cases)
