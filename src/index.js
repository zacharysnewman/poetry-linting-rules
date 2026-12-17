import { forms } from "./forms.js"
import { meterProblem, syllableProblem } from "./meter.js"
import { parse } from "./parse.js"
import { known, rhymingPairs } from "./pronounce.js"

const texts = line => line.words.map(w => w.text)
const readable = line => line.words.length > 0 && texts(line).every(known)

// Whether the poem's other lines start with capitals, so a number that opens a line can match
const capitalized = (lines, line) => {
  const others = lines.filter(l => l !== line && l.words.length && !l.words[0].isNumber)
  return others.length > 0 && others.every(l => l.capital)
}

// `needs` is the part of a form the rule checks; forms without it are skipped
const defineRule = ({ description, needs, messages, ...meta }, check) => ({
  meta: { type: "problem", docs: { description }, schema: [], messages, ...meta },
  create: ctx => ({
    TaggedTemplateExpression(node) {
      const name = node.tag.name
      if (!name || !Object.hasOwn(forms, name) || !forms[name][needs]) return
      const at = i => ctx.sourceCode.getLocFromIndex(i)
      // `where` is a line or word to underline; null underlines the tag
      const report = (where, messageId, data, extra) => ctx.report({
        loc: where ? { start: at(where.start), end: at(where.end) } : node.tag.loc, messageId, data, ...extra })
      check({ name, form: forms[name], lines: parse(node.quasi, ctx.sourceCode), report })
    },
  }),
})

// The last line is probably still being typed if its meter isn't used up yet,
// so its last word isn't judged as a rhyme until then
const unfinished = (form, lines, i) => i === lines.length - 1 && form.meter && readable(lines[i]) &&
  meterProblem(texts(lines[i]), form.meter[i])?.kind === "short"
// Last word of each line that is ready to be checked for rhyme
const endings = (form, lines) => lines.slice(0, form.lines).map((line, i) =>
  line.words.length && !unfinished(form, lines, i) ? line.words.at(-1) : undefined)

// For each line, find the first earlier line it should rhyme with whose last word matches `test`
const eachClash = (messageId, test) => ({ form, lines, report }) => {
  const ends = endings(form, lines)
  ends.forEach((a, i) => {
    if (!a) return
    const j = ends.findIndex((b, j) => b && j < i && form.rhyme[j] === form.rhyme[i] && test(a.text, b.text))
    if (j !== -1) report(a, messageId, { a: a.text, b: ends[j].text, first: j + 1 })
  })
}

const rules = {
  structure: defineRule({
    description: "Require the form's number of lines, and words that can be pronounced",
    needs: "lines",
    messages: {
      count: "A {{name}} has {{expected}} lines, got {{n}}.",
      blank: "Line {{n}} is blank.",
      unknown: "Can't pronounce \"{{word}}\".",
    },
  }, ({ name, form, lines, report }) => {
    if (lines.length !== form.lines) report(null, "count", { name, expected: form.lines, n: lines.length })
    lines.forEach((line, i) => { if (!line.words.length) report(null, "blank", { n: i + 1 }) })
    lines.flatMap(line => line.words).filter(w => !w.isNumber && !known(w.text))
      .forEach(w => report(w, "unknown", { word: w.text }))
  }),

  "spell-out-numbers": defineRule({
    description: "Require numbers to be written as words",
    needs: "lines",
    fixable: "code",
    hasSuggestions: true,
    messages: {
      spell: "Spell out \"{{raw}}\" as \"{{words}}\".",
      choose: "Spell out \"{{raw}}\" in words.",
      replace: "Replace with \"{{words}}\".",
    },
  }, ({ lines, report }) => lines.forEach(line => line.words.filter(w => w.number).forEach(w => {
    const { raw } = w.number
    const options = w.number.readings.map(words =>
      w === line.words[0] && capitalized(lines, line) ? words[0].toUpperCase() + words.slice(1) : words)
    const replaceWith = words => fixer => fixer.replaceTextRange([w.start, w.end], words)
    // One reading is safe to autofix; with several (years), the writer picks
    if (options.length === 1) report(w, "spell", { raw, words: options[0] }, { fix: replaceWith(options[0]) })
    else report(w, "choose", { raw }, { suggest: options.map(words =>
      ({ messageId: "replace", data: { words }, fix: replaceWith(words) })) })
  }))),

  syllables: defineRule({
    description: "Require the form's syllable count on each line",
    needs: "syllables",
    messages: {
      few: "Line {{n}} has {{count}} of {{expected}} syllables.",
      many: "Line {{n}} has {{count}} syllables, expected {{expected}}.",
    },
  }, ({ form, lines, report }) => lines.slice(0, form.lines).forEach((line, i) => {
    if (!readable(line)) return
    const expected = form.syllables[i], count = syllableProblem(texts(line), expected)
    if (count !== null) report(line, count < expected ? "few" : "many", { n: i + 1, count, expected })
  })),

  meter: defineRule({
    description: "Require the form's meter",
    needs: "meter",
    messages: {
      breaks: "Meter breaks at \"{{word}}\" (expected {{expected}}).",
      short: "Line stops short after \"{{word}}\" (expected {{expected}}).",
      long: "Line runs long at \"{{word}}\" (expected {{expected}}).",
    },
  }, ({ form, lines, report }) => lines.slice(0, form.lines).forEach((line, i) => {
    if (!readable(line)) return
    const problem = meterProblem(texts(line), form.meter[i])
    if (problem) report(line, problem.kind, { word: problem.word, expected: problem.expected })
  })),

  rhyme: defineRule({
    description: "Require the form's rhyme scheme",
    needs: "rhyme",
    messages: { rhyme: "\"{{a}}\" doesn't rhyme with \"{{b}}\"." },
  }, ({ form, lines, report }) => {
    const ends = endings(form, lines)
    ends.forEach((a, i) => {
      const b = ends[form.rhyme.indexOf(form.rhyme[i])]
      if (a && b && a !== b && known(a.text) && known(b.text) && !rhymingPairs(a.text, b.text).length)
        report(a, "rhyme", { a: a.text, b: b.text })
    })
  }),

  "no-repeat": defineRule({
    description: "Disallow rhyming a word with itself",
    needs: "rhyme",
    messages: { repeat: "\"{{a}}\" is rhymed with itself (line {{first}})." },
  }, eachClash("repeat", (a, b) => a === b)),

  "no-homophones": defineRule({
    description: "Disallow rhymes whose final stressed syllables sound identical",
    needs: "rhyme",
    messages: { homophone: "\"{{a}}\" sounds the same as \"{{b}}\" (line {{first}}) from the rhyming syllable on." },
  }, eachClash("homophone", (a, b) => {
    if (a === b) return false // same word: no-repeat
    const pairs = rhymingPairs(a, b)
    return pairs.length > 0 && pairs.every(([x, y]) => x.onset === y.onset)
  })),
}

const plugin = { meta: { name: "poetry-linting-rules", version: "0.1.0" }, rules }
plugin.configs = {
  recommended: {
    plugins: { poetry: plugin },
    rules: Object.fromEntries(Object.keys(rules).map(r => [`poetry/${r}`, r === "meter" ? "warn" : "error"])),
  },
}
export default plugin
