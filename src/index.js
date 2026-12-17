import { forms, layout } from "./forms.js"
import { meterProblem, syllableProblem } from "./meter.js"
import { oldRhyme } from "./old-rhymes.js"
import { parse } from "./parse.js"
import { isOld, useWords } from "./pronounce.js"
import { beforeRefrain, checkRefrain, sameEnd } from "./refrain.js"
import { ending, looksAlike, nearly, rhymes } from "./rhyme.js"

const readable = line => line.words.length > 0 && line.words.every(w => w.readings.length)

// Whether the poem's other lines start with capitals, so a number that opens a line can match
const capitalized = (lines, line) => {
  const others = lines.filter(l => l !== line && l.words.length && !l.words[0].number)
  return others.length > 0 && others.every(l => l.capital)
}

// `needs` is the part of a form the rule checks, if it's only for some; forms without it are skipped
const defineRule = ({ description, needs, messages, ...meta }, check) => ({
  meta: { type: "problem", docs: { description }, schema: [], messages, ...meta },
  create: ctx => ({
    TaggedTemplateExpression(node) {
      const name = node.tag.name
      if (!name || !Object.hasOwn(forms, name) || (needs && !forms[name][needs])) return
      useWords(ctx.settings.poetry?.words)
      const at = i => ctx.sourceCode.getLocFromIndex(i)
      // `where` is a line or word to underline; null underlines the tag
      const report = (where, messageId, data, extra) => ctx.report({
        loc: where ? { start: at(where.start), end: at(where.end) } : node.tag.loc, messageId, data, ...extra })
      const form = forms[name], all = parse(node.quasi, ctx.sourceCode)
      // Blank lines part the stanzas, in forms that have them. In the rest, one holds a missing line's place
      const lines = form.breaks || !form.lines ? all.filter((line, i) => {
        if (line.words.length) line.afterBlank = i > 0 && !all[i - 1].words.length
        return line.words.length
      }) : all
      // The app fills empty lines with a placeholder word, so they keep their place
      const placeholder = ctx.settings.poetry?.placeholder
      if (placeholder) for (const line of lines) line.empty = line.words[0]?.text === placeholder
      check({ name: form.label ?? name, form: layout(form, lines.length), lines, options: ctx.options[0] ?? {}, report, text: ctx.sourceCode.text })
    },
  }),
})

// The last line is probably still being typed if its meter isn't used up yet, or in a form
// without meter, if more lines are due. Its last word isn't judged as a rhyme until then
const unfinished = (form, lines, i) => i === lines.length - 1 && (form.meter
  ? readable(lines[i]) && meterProblem(lines[i].words, form.meter[i])?.kind === "short"
  : lines.length < form.lines)
// The rhyming end of each line that is ready to be checked
const endings = (form, lines) => {
  const rhyming = form.repeats?.[0]?.kind === "ending" ? beforeRefrain(form, lines) : line => line.words
  return lines.slice(0, form.lines).map((line, i) => {
    // A rondeau's refrain has no rhyme of its own
    const words = form.repeats?.[i]?.kind === "opening" ? [] : rhyming(line)
    return words.length && !unfinished(form, lines, i) ? ending(words, form.meter?.[i], form.verse) : undefined
  })
}
// A line that comes back has already been checked where it first stood
const returns = (form, lines, i) => {
  const r = form.repeats?.[i]
  return r?.kind === "line" && lines[i].words.length > 0 && lines[r.from].words.length > 0 && sameEnd(lines[i], lines[r.from])
}

const unrhymed = (a, b) => a && b && a !== b && a.readable && b.readable && !rhymes(a, b).length
// The line each line should rhyme with, under whichever of the form's schemes fits best
const partners = (form, ends) => {
  const tries = form.schemes.map(groups => groups.map(g => groups.indexOf(g)))
  // A near rhyme is likelier to be what the poet meant than no rhyme at all
  const miss = (a, b) => !unrhymed(a, b) ? 0 : oldRhyme(a, b) || nearly(a, b) ? 0.4 : 1
  const misses = tries.map(first => ends.reduce((sum, a, i) => sum + miss(a, ends[first[i]]), 0))
  return tries[misses.indexOf(Math.min(...misses))]
}

// The rhyme group of each line, for showing the scheme
export const rhymeGroups = (form, lines) => form.schemes && partners(form, endings(form, lines))

// How each line that doesn't rhyme with its partner falls short: an old rhyme, one for the eye, or none
const eachMiss = (kind, messageId) => ({ form, lines, report }) => {
  const ends = endings(form, lines), first = partners(form, ends)
  ends.forEach((a, i) => {
    const b = ends[first[i]]
    if (unrhymed(a, b) && !returns(form, lines, i) && kind === (oldRhyme(a, b) ? "old" : looksAlike(a, b) ? "eye" : "none")) report(a, messageId, { a: a.text, b: b.text })
  })
}

// For each line, find the first earlier line it should rhyme with where `test` picks out a bad rhyme
const eachClash = (messageId, test) => ({ form, lines, options, report }) => {
  const ends = endings(form, lines), first = partners(form, ends)
  ends.forEach((a, i) => {
    if (!a || returns(form, lines, i) || (options.allowInLastLine && i === form.lines - 1)) return
    for (let j = 0; j < i; j++) {
      const clash = ends[j] && first[j] === first[i] && test(rhymes(a, ends[j]))
      if (clash) return report(clash.a, messageId, { a: clash.a.text, b: clash.b.text, first: j + 1 })
    }
  })
}

const spellOut = (kind, description) => defineRule({
  description,
  fixable: "code",
  hasSuggestions: true,
  messages: {
    spell: "Spell out \"{{text}}\" as \"{{words}}\".",
    choose: "Spell out \"{{text}}\" in words.",
    replace: "Replace with \"{{words}}\".",
  },
}, ({ lines, report }) => lines.forEach(line => line.words.filter(w => w.number?.kind === kind).forEach(w => {
  const { text } = w
  const options = w.number.readings.map(words =>
    w === line.words[0] && capitalized(lines, line) ? words[0].toUpperCase() + words.slice(1) : words)
  const replaceWith = words => fixer => fixer.replaceTextRange([w.start, w.end], words)
  // One reading is safe to autofix; with several, the writer picks
  if (options.length === 1) report(w, "spell", { text, words: options[0] }, { fix: replaceWith(options[0]) })
  else report(w, "choose", { text }, { suggest: options.map(words =>
    ({ messageId: "replace", data: { words }, fix: replaceWith(words) })) })
})))

const rules = {
  structure: defineRule({
    description: "Require the form's number of lines, and words that can be pronounced",
    messages: {
      count: "{{name}} has {{expected}} lines, got {{n}}.",
      more: "A {{name}} needs {{n}} more {{lines}} to finish.",
      blank: "Line {{n}} is blank.",
      gap: "This blank line splits a stanza.",
      unknown: "Can't pronounce \"{{word}}\".",
    },
  }, ({ name, form, lines, report }) => {
    if (form.missing) report(null, "more", { name, n: form.missing, lines: form.missing === 1 ? "line" : "lines" })
    lines.forEach((line, i) => { if (line.afterBlank && !form.mayBreak(i)) report(line, "gap") })
    if (form.missing === undefined && lines.length !== form.lines) report(null, "count", { name: `${/^[aeiou]/.test(name) ? "An" : "A"} ${name}`, expected: form.lines, n: lines.length })
    lines.forEach((line, i) => { if (!line.words.length) report(null, "blank", { n: i + 1 }) })
    // Without syllables or meter to check, only the rhyming words need a pronunciation
    const spoken = line => form.syllables || form.meter ? line.words : line.words.slice(-1)
    lines.flatMap(spoken).filter(w => !w.readings.length)
      .forEach(w => report(w, "unknown", { word: w.text }))
  }),

  "spell-out-numbers": spellOut("number", "Require whole numbers and ordinals to be written as words"),
  "spell-out-decimals": spellOut("decimal", "Require decimals to be written as words"),
  "spell-out-percentages": spellOut("percentage", "Require percentages to be written as words"),
  "spell-out-money": spellOut("money", "Require amounts of money to be written as words"),
  "spell-out-times": spellOut("time", "Require clock times to be written as words"),

  syllables: defineRule({
    description: "Require the form's syllable count on each line",
    needs: "syllables",
    messages: {
      few: "Line {{n}} has {{count}} of {{expected}} syllables.",
      many: "Line {{n}} has {{count}} syllables, expected {{expected}}.",
    },
  }, ({ form, lines, report }) => lines.slice(0, form.lines).forEach((line, i) => {
    if (!readable(line)) return
    const expected = form.syllables[i], count = syllableProblem(line.words, expected)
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
    const problem = meterProblem(line.words, form.meter[i])
    if (problem) report(line, problem.kind, { word: problem.word, expected: problem.expected })
  })),

  refrain: defineRule({
    description: "Require lines and words to come back where the form repeats them",
    needs: "repeats",
    hasSuggestions: true,
    messages: {
      line: "Line {{n}} should repeat line {{from}}.",
      opening: "Line {{n}} should be the opening words of line {{from}}.",
      ending: "Line {{n}} should end with \"{{words}}\", like line {{from}}.",
      none: "The first two lines should end with the same words.",
      closing: "The last three lines still need \"{{words}}\".",
      replace: "Replace with \"{{words}}\".",
    },
  }, ({ form, lines, report, text }) => checkRefrain(form, lines, (where, messageId, data, swap) => {
    const words = swap && text.slice(swap[1].start, swap[2].end)
    report(where, messageId, data, swap && { suggest: [{ messageId: "replace", data: { words }, fix: fixer => fixer.replaceTextRange([swap[0].start, swap[0].end], words) }] })
  })),

  rhyme: defineRule({
    description: "Require the form's rhyme scheme",
    needs: "rhyme",
    messages: { rhyme: "\"{{a}}\" doesn't rhyme with \"{{b}}\"." },
  }, eachMiss("none", "rhyme")),

  "no-eye-rhyme": defineRule({
    description: "Disallow rhymes that only work on the page",
    needs: "rhyme",
    messages: { eye: "\"{{a}}\" and \"{{b}}\" look alike, but don't rhyme." },
  }, eachMiss("eye", "eye")),

  "no-old-rhymes": defineRule({
    description: "Disallow rhymes that older poets used, but that don't rhyme now",
    needs: "rhyme",
    messages: { oldRhyme: "\"{{a}}\" and \"{{b}}\" were rhymed in older poems, but don't rhyme now." },
  }, eachMiss("old", "oldRhyme")),

  "no-old-words": defineRule({
    description: "Disallow words and spellings that are out of use",
    messages: { old: "\"{{word}}\" is an old word." },
  }, ({ lines, report }) => lines.flatMap(line => line.words).filter(w => isOld(w.text))
    .forEach(w => report(w, "old", { word: w.text }))),

  "no-repeat": defineRule({
    description: "Disallow rhyming a word with itself",
    needs: "rhyme",
    // Lear liked to end a limerick on a word he'd already rhymed
    schema: [{
      type: "object",
      properties: { allowInLastLine: { type: "boolean" } },
      additionalProperties: false,
    }],
    messages: { repeat: "\"{{a}}\" is rhymed with itself (line {{first}})." },
  }, eachClash("repeat", pairs => pairs.every(p => p.same) && pairs[0])),

  "no-homophones": defineRule({
    description: "Disallow rhymes whose final stressed syllables sound identical",
    needs: "rhyme",
    messages: { homophone: "\"{{a}}\" sounds the same as \"{{b}}\" (line {{first}}) from the rhyming syllable on." },
  }, eachClash("homophone", pairs =>
    // If every pair is the same word, that's for no-repeat
    pairs.every(p => p.same || p.homophone) && pairs.find(p => !p.same))),
}

// Matters of style, where good poets differ
const STYLE = new Set(["meter", "refrain", "no-repeat", "no-homophones", "no-eye-rhyme", "no-old-rhymes", "no-old-words"])

const plugin = { meta: { name: "poetry-linting-rules", version: "0.1.0" }, rules }
plugin.configs = {
  recommended: {
    plugins: { poetry: plugin },
    rules: Object.fromEntries(Object.keys(rules).map(r => [`poetry/${r}`, STYLE.has(r) ? "warn" : "error"])),
  },
}
export default plugin
