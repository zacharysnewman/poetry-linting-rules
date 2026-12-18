import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { test } from "node:test"
import { examples } from "../app/poems.js"
import { Linter } from "eslint"
import { bend, forms, layout, lint } from "../app/lint.js"
import { RULES, rulesFor } from "../app/house.js"
import plugin, { OPTIONAL } from "../src/index.js"

test("every example is credited to a real source", () => {
  for (const [form, poems] of Object.entries(examples)) for (const poem of poems) {
    const lines = poem.lines.filter(Boolean), plan = layout(forms[form], lines.length, poem.word)
    assert.equal(plan.missing ?? plan.lines - lines.length, 0, poem.title)
    for (const key of ["title", "author", "year", "source"]) assert.ok(poem[key], `${poem.title ?? form} has no ${key}`)
    assert.match(poem.source, /^https:\/\//)
    assert.ok(Number(poem.year.match(/\d{4}/)[0]) < 1929, `${poem.title} may not be in the public domain`)
  }
})
test("the first poem for each form keeps its rules", () => {
  for (const [form, [poem]] of Object.entries(examples)) {
    const bends = lint(form, poem.lines.filter(Boolean), { word: poem.word }).problems.filter(p => p.rule !== "no-old-words").map(bend)
    assert.deepEqual(bends.filter(b => !/ no-(repeat|old-rhymes) /.test(b)), [], poem.title)
  }
})
test("every real poem passes, with no more exceptions than it needs", () => {
  for (const [form, poems] of Object.entries(examples)) for (const poem of poems) {
    const lines = poem.lines.filter(Boolean), { problems, progress } = lint(form, lines, { real: poem, word: poem.word })
    assert.deepEqual(problems.map(bend), [], poem.title)
    assert.ok(progress.every(p => p.done), poem.title)
    const all = lint(form, lines, { word: poem.word }).problems, old = all.filter(p => p.rule === "no-old-words")
    assert.equal(Boolean(poem.oldWords), old.length > 0, `${poem.title}: oldWords`)
    assert.deepEqual([...poem.bends ?? []].sort(), [...new Set(all.filter(p => !old.includes(p)).map(bend))].sort(), poem.title)
  }
})
test("real poems get the same notes from ESLint as from the app", () => {
  const linter = new Linter(), rules = (form, poem) => linter.verify(`${form}${poem.word ? `("${poem.word}")` : ""}\`\n${poem.lines.join("\n")}\n\``, [plugin.configs.recommended])
    .map(m => `${poem.lines.slice(0, m.line - 1).filter(Boolean).length} ${m.ruleId.replace("poetry/", "")}`)
  for (const [form, poems] of Object.entries(examples)) for (const poem of poems)
    assert.deepEqual(rules(form, poem).sort(), lint(form, poem.lines.filter(Boolean), { word: poem.word }).problems.map(p => `${p.line + 1} ${p.rule}`).sort(), poem.title)
})
test("an exception only covers the line and words it names", () => {
  const real = examples.limerick.find(p => p.title === "There was a Young Lady of Lynn"), lines = [...real.lines]
  assert.deepEqual(real.bends, ["5 no-repeat lynn/lynn"])
  // Changing another line keeps it; changing its own line, by so much as a word, ends it
  assert.deepEqual(lint("limerick", lines.with(1, "Who was so uncommonly thin"), { real }).problems, [])
  assert.deepEqual(lint("limerick", lines.with(4, "To fit that Young Lady of Lynn."), { real }).problems.map(bend), real.bends)
})
test("an exception stays with its line when a verse before it is taken out", () => {
  for (const [form, step] of [["ballad", 4], ["heroicCouplets", 2], ["ottavaRima", 8], ["rhymeRoyal", 7]]) for (const real of examples[form]) {
    const lines = real.lines.filter(Boolean)
    for (let at = 0; lines.length > step && at < lines.length; at += step)
      assert.deepEqual(lint(form, lines.toSpliced(at, step), { real }).problems.map(bend), [], `${real.title}, without line ${at + 1}`)
  }
})
test("the app offers what a refrain needs", () => {
  const { lines } = examples.villanelle[0], rows = [...lines.filter(Boolean).slice(0, 4), ...Array(15).fill("")]
  const { cues, problems } = lint("villanelle", rows)
  assert.deepEqual([cues[5].from, cues[5].text, cues[8].from, cues[8].text], [1, rows[0], 3, rows[2]])
  assert.deepEqual(problems.filter(p => p.rule === "refrain"), [])
  // Made up
  const ghazal = lint("ghazal", ["I bring the tea again", "You break the tree again", ...Array(8).fill("")])
  assert.deepEqual(ghazal.cues.map(c => c?.words.join(" ") ?? ""), ["again", "", "", "again", "", "again", "", "again", "", "again"])
  const sestina = lint("sestina", [...examples.sestina[0].lines.filter(Boolean).slice(0, 6), ...Array(33).fill("")])
  assert.deepEqual(sestina.cues.slice(6, 12).map(c => c.words[0]), ["fate", "paradise", "rose", "heart", "fair", "tears"])
  assert.deepEqual(sestina.cues[36].words.length, 6)
  const rondeau = lint("rondeau", [...examples.rondeau[0].lines.filter(Boolean).slice(0, 9), ...Array(6).fill("")])
  assert.deepEqual([rondeau.cues[14].from, rondeau.cues[14].text], [9, "In Flanders fields."])
})
test("each form's house rules are the ones the linter checks it for", () => {
  for (const rule of Object.keys(plugin.rules)) {
    const house = RULES.find(r => r.id === (rule.startsWith("spell-out") ? "numbers" : rule))
    assert.ok(house, `${rule} has no house rule`)
    // Letter games only use structure to count lines, which has no switch
    const shown = plugin.rules[rule].meta.docs.forms.filter(f => rule !== "structure" || !forms[f].spelling)
    assert.deepEqual(Object.keys(forms).filter(f => rulesFor(f).includes(house)), shown, rule)
    assert.equal(Boolean(house.off), OPTIONAL.has(rule), rule)
  }
})
test("a clerihew that names no one gets a note", () => {
  // Made up
  assert.deepEqual(lint("clerihew", ["The man I admire", "Once fell in a fire", "", ""]).problems.map(p => [p.kind, p.line, bend(p)]), [["name", 0, "1 clerihew-name"]])
})
test("optional rules are only checked if asked for", () => {
  const { lines } = examples.pantoum.find(p => p.title === "In Town"), changed = [...lines.filter(Boolean).slice(0, -1), "Nobody here is horrid"]
  const circle = options => lint("pantoum", changed, options).problems.filter(p => p.rule === "pantoum-ending").map(p => p.data.from)
  assert.deepEqual([circle(), circle({ off: { "pantoum-ending": false } }), circle({ off: { "pantoum-ending": false }, thirdLine: true })], [[], [1], [1, 3]])
})
test("the app shows which letters are due", () => {
  // Made up
  assert.deepEqual(lint("acrostic", ["", "", ""], { word: "Zoë!" }).letters, ["Z", "O", "E"])
  assert.deepEqual(lint("abecedarian", ["Any", "Bee", "Dances", ""]).letters.slice(0, 4), ["A", "B", "C", "E"])
  assert.deepEqual(lint("pangram", ["The quick brown fox jumps over", "a lazy cat"]).unused, ["D", "G"])
  assert.equal(lint("pangram", ["", ""]).unused.length, 26)
})
test("a double dactyl takes nonsense, and says what it still needs", () => {
  // Made up
  const lines = ["Blorpity-florpity,", "Emily Dickinson", "Stayed in her bedroom and", "Scribbled all day,", "Dashes and capitals,", "Idiosyncrasies", "Nobody published till", "She was away."]
  const { problems, progress, wantsWord } = lint("doubleDactyl", lines)
  assert.deepEqual([problems, progress.every(p => p.done), wantsWord], [[], true, false])
  const without = lines.with(5, "Letters and other things")
  assert.equal(lint("doubleDactyl", without).wantsWord, true)
  assert.equal(lint("doubleDactyl", without, { off: { "double-dactyl-word": true } }).wantsWord, false)
})
test("titles are unique within a form", () => {
  for (const poems of Object.values(examples)) assert.equal(new Set(poems.map(p => p.title)).size, poems.length)
})
test("problems land on the right line, even after blank ones", () => {
  const { problems, progress } = lint("haiku", ["", "I have 35 cats", "blorpy"])
  assert.deepEqual(problems.map(p => [p.kind, p.line, p.start, p.end, p.fixes]), [
    ["unknown", 2, 0, 6, []], ["spell", 1, 7, 9, ["thirty-five"]], ["few", 1, 0, 14, []]])
  assert.deepEqual(progress.map(p => p.done), [false, false, false])
})
test("the app covers every form", () => {
  const app = readFileSync(new URL("../app/app.js", import.meta.url), "utf8")
  for (const [form, { lines, min, stanza = "\\d" }] of Object.entries(forms))
    assert.match(app, new RegExp(`^  ${form}: \\[${lines ?? min ?? `(${stanza}|4)`}, `, "m"))
  for (const form of Object.keys(forms)) assert.equal(app.split(`"${form}"`).length > 1, true, `${form} is in no family`)
})
