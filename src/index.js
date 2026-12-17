import { forms, layout } from "./forms.js"
import { lettersIn, strayLetters, unused, wrongStarts } from "./letters.js"
import { meterProblem, syllableProblem } from "./meter.js"
import { oldRhyme } from "./old-rhymes.js"
import { parse } from "./parse.js"
import { isOld, useWords } from "./pronounce.js"
import { beforeRefrain, checkRefrain, sameEnd } from "./refrain.js"
import { hasLongWord, names, uneven } from "./shape.js"
import { ending, looksAlike, nearly, rhymes } from "./rhyme.js"

const readable = line => line.words.length > 0 && line.words.every(w => w.readings.length)

// Whether the poem's other lines start with capitals, so a number that opens a line can match
const capitalized = (lines, line) => {
  const others = lines.filter(l => l !== line && l.words.length && !l.words[0].number)
  return others.length > 0 && others.every(l => l.capital)
}

// The form a tag names, and the word it's given: `haiku` or `acrostic("ROSE")`.
// The word is null if it can't be read from the code, such as a variable
const readTag = tag => {
  if (tag.type !== "CallExpression") return { name: tag.name }
  const { name } = tag.callee, [given] = tag.arguments
  if (!name || !Object.hasOwn(forms, name) || !forms[name].takes) return {}
  return { name, word: !given ? undefined : given.type === "Literal" ? String(given.value)
    : given.type === "TemplateLiteral" && !given.expressions.length ? given.quasis[0].value.cooked : null }
}

// `needs` is the part of a form the rule checks, if it's only for some; forms without it are skipped
const defineRule = ({ description, needs, messages, only = () => true, ...meta }, check) => ({
  // docs.forms: the forms it checks
  meta: { type: "problem", docs: { description, forms: Object.keys(forms).filter(f => (!needs || forms[f][needs]) && only(forms[f])) }, schema: [], messages, ...meta },
  create: ctx => ({
    TaggedTemplateExpression(node) {
      const { name, word } = readTag(node.tag)
      if (!name || !Object.hasOwn(forms, name) || (needs && !forms[name][needs]) || !only(forms[name])) return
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
      check({ name: form.label ?? name, form: layout(form, lines.length, word), lines, options: ctx.options[0] ?? {}, report, text: ctx.sourceCode.text })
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
    // A word that can't be read can't be counted
    if (form.missing === undefined && form.word !== null && lines.length !== form.lines) report(null, "count", { name: `${/^[aeiou]/.test(name) ? "An" : "A"} ${name}`, expected: form.lines, n: lines.length })
    lines.forEach((line, i) => { if (!line.words.length) report(null, "blank", { n: i + 1 }) })
    // Without syllables or meter to check, only the rhyming words need a pronunciation
    const spoken = (line, i) => form.spelling || (form.nonsense && i === 0) ? [] : form.syllables || form.meter ? line.words : line.words.slice(-1)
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
      closingEnd: "Line {{n}} should end with one of the six end words.",
      closingInside: "Line {{n}} should have another of the six end words inside it.",
      replace: "Replace with \"{{words}}\".",
    },
  }, ({ form, lines, report, text }) => checkRefrain(form, lines, (where, messageId, data, swap) => {
    const words = swap && text.slice(swap[1].start, swap[2].end)
    report(where, messageId, data, swap && { suggest: [{ messageId: "replace", data: { words }, fix: fixer => fixer.replaceTextRange([swap[0].start, swap[0].end], words) }] })
  })),

  "first-letters": defineRule({
    description: "Require lines to start with the letters of a word, or of the alphabet",
    needs: "starts",
    messages: {
      starts: "Line {{n}} should start with {{letter}}.",
      extra: "The last letter has been used, so this line is one too many.",
      word: "Say what it should spell, like {{name}}(\"ROSE\").",
    },
  }, ({ name, form, lines, report, text }) => {
    if (form.word === null) return
    if (form.starts === "word" && !lettersIn(form.word ?? "").length) return report(null, "word", { name })
    for (const { first, n, letter } of wrongStarts(form, lines, text)) report(first, letter ? "starts" : "extra", { n, letter })
  }),

  "allowed-letters": defineRule({
    description: "Disallow the letters a lipogram leaves out, or all vowels but one in a univocalic",
    needs: "avoids",
    messages: { has: "\"{{word}}\" has {{letters}}.", letter: "Say which letter to leave out, like {{name}}(\"e\")." },
  }, ({ name, form, lines, report, text }) => {
    if (form.word === null) return
    if (form.avoids === "word" && !lettersIn(form.word ?? "").length) return report(null, "letter", { name })
    for (const { word, letters } of strayLetters(form, lines, text)) report(word, "has", { word: word.text, letters })
  }),

  "every-letter": defineRule({
    description: "Require every letter of the alphabet",
    needs: "everyLetter",
    messages: { unused: "Still to use: {{letters}}." },
  }, ({ lines, report, text }) => {
    const left = unused(lines, text)
    if (left.length) report(null, "unused", { letters: left.join(", ") })
  }),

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

  "distinct-rhymes": defineRule({
    description: "Require lines with different letters in the rhyme scheme to sound different",
    needs: "rhyme",
    // Where the form has only one rhyme to a stanza, there's nothing to confuse it with
    only: form => form.terza || form.chain || [form.rhyme].flat().some(r => r !== true && new Set([...r].filter((g, i, all) => all.indexOf(g) !== all.lastIndexOf(g))).size > 1),
    messages: { mixed: "\"{{a}}\" rhymes with \"{{b}}\" (line {{first}}), but these lines should have different rhymes." },
  }, ({ form, lines, report }) => {
    const ends = endings(form, lines), first = partners(form, ends)
    // The line that starts each rhyme, for rhymes that at least two lines share
    const starts = first.flatMap((f, i) => f === i && first.lastIndexOf(i) !== i && form.repeats?.[i]?.kind !== "opening" ? [i] : [])
    for (const i of starts) for (const j of starts) {
      if (j >= i || !ends[i] || !ends[j] || !form.near(i, j) || !ends[i].readable || !ends[j].readable) continue
      const [pair] = rhymes(ends[i], ends[j])
      if (pair) { report(pair.a, "mixed", { a: pair.a.text, b: pair.b.text, first: j + 1 }); break }
    }
  }),

  "steady-lines": defineRule({
    description: "Require lines to keep the length the poem starts with, in forms that don't set one",
    needs: "steady",
    messages: { uneven: "Line {{n}} has {{count}} syllables, but lines like it have {{usual}}." },
  }, ({ form, lines, report }) => {
    // The last line may still be being typed
    const whole = lines.length < form.lines ? lines.slice(0, -1) : lines
    for (const { line, ...data } of uneven(form, whole)) report(line, "uneven", data)
  }),

  "clerihew-name": defineRule({
    description: "Require the first line of a clerihew to name someone",
    needs: "name",
    only: form => form.name === "someone",
    messages: { name: "Line 1 should name someone." },
  }, ({ lines, report, text }) => {
    const [line] = lines
    // A name alone on the line, like "Voltaire", or anywhere after its first word
    if (lines.length > 1 && line.words.length && !line.empty && !names(line, text, line.words.length === 1).length) report(line, "name")
  }),

  "double-dactyl-name": defineRule({
    description: "Require the second line of a double dactyl to name its subject",
    needs: "name",
    only: form => form.name === "subject",
    messages: { subject: "Line 2 should name the poem's subject." },
  }, ({ lines, report, text }) => {
    const line = lines[1]
    if (lines.length > 2 && line.words.length && !line.empty && !names(line, text, line.words.length === 1).length) report(line, "subject")
  }),

  "double-dactyl-word": defineRule({
    description: "Require a line of a double dactyl to be one six-syllable word",
    needs: "longWord",
    messages: { word: "One line after the name should be a single six-syllable word." },
  }, ({ form, lines, report }) => {
    if (lines.length >= form.lines && !lines.some(l => l.empty) && !hasLongWord(lines)) report(null, "word")
  }),

  "ghazal-name": defineRule({
    description: "Require the last couplet of a ghazal to name the poet",
    needs: "name",
    only: form => form.name === "poet",
    schema: [{ type: "object", properties: { name: { type: "string" } }, additionalProperties: false }],
    messages: { poet: "The last couplet should name the poet." },
  }, ({ form, lines, options, report, text }) => {
    if (form.missing || lines.slice(-2).some(l => l.empty)) return
    const named = options.name ? lines.slice(-2).some(l => l.words.some(w => w.text === options.name.toLowerCase())) : lines.slice(-2).some(l => names(l, text, true).length)
    if (!named) report(lines.at(-1), "poet")
  }),

  "pantoum-ending": defineRule({
    description: "Require a pantoum to end on the line it began with",
    needs: "chain",
    schema: [{ type: "object", properties: { thirdLine: { type: "boolean" } }, additionalProperties: false }],
    messages: { circle: "Line {{n}} should repeat line {{from}}, to bring the poem full circle.", replace: "Replace with \"{{words}}\"." },
    hasSuggestions: true,
  }, ({ form, lines, options, report, text }) => {
    if (form.missing) return
    const say = line => line.words.map(w => w.text).join(" ")
    for (const [back, from] of [[lines.length - 1, 0], ...(options.thirdLine ? [[lines.length - 3, 2]] : [])]) {
      const a = lines[back], b = lines[from]
      if (a.empty || b.empty || say(a) === say(b)) continue
      const words = text.slice(b.start, b.end)
      report(a, "circle", { n: back + 1, from: from + 1 }, { suggest: [{ messageId: "replace", data: { words }, fix: fixer => fixer.replaceTextRange([a.start, a.end], words) }] })
    }
  }),

  "cinquain-beat": defineRule({
    description: "Require a cinquain to go da-DUM, with one, two, three, four, then one beat",
    needs: "beats",
    messages: { offbeat: "The beat trips at \"{{word}}\" (expected {{expected}})." },
  }, ({ form, lines, report }) => lines.slice(0, form.lines).forEach((line, i) => {
    if (!readable(line) || line.empty) return
    const problem = meterProblem(line.words, form.beats[i])
    // A line of the wrong length is for syllables
    if (problem?.kind === "breaks") report(line, "offbeat", { word: problem.word, expected: problem.expected })
  })),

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
const STYLE = new Set(["meter", "refrain", "no-repeat", "no-homophones", "no-eye-rhyme", "no-old-rhymes", "no-old-words", "distinct-rhymes", "steady-lines", "clerihew-name", "double-dactyl-name", "double-dactyl-word"])
// Customs that many good poets skip, so they're off unless asked for
export const OPTIONAL = new Set(["pantoum-ending", "cinquain-beat", "ghazal-name"])

const plugin = { meta: { name: "poetry-linting-rules", version: "0.1.0" }, rules }
plugin.configs = {
  recommended: {
    plugins: { poetry: plugin },
    rules: Object.fromEntries(Object.keys(rules).map(r => [`poetry/${r}`, OPTIONAL.has(r) ? "off" : STYLE.has(r) ? "warn" : "error"])),
  },
}
export default plugin
