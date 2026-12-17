import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { test } from "node:test"
import { examples } from "../app/poems.js"
import { forms, lint } from "../app/lint.js"

test("every example is credited to a real source", () => {
  for (const [form, poems] of Object.entries(examples)) for (const poem of poems) {
    assert.equal(poem.lines.length, forms[form].lines, poem.title)
    for (const key of ["title", "author", "year", "source"]) assert.ok(poem[key], `${poem.title ?? form} has no ${key}`)
    assert.match(poem.source, /^https:\/\//)
    assert.ok(Number(poem.year.match(/\d{4}/)[0]) < 1929, `${poem.title} may not be in the public domain`)
  }
})
test("the first poem for each form keeps its rules", () => {
  // classics.test.js covers the rest
  for (const [form, [{ title, lines }]] of Object.entries(examples))
    assert.deepEqual(lint(form, lines).problems.filter(p => p.kind !== "repeat"), [], title)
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
  for (const [form, { lines }] of Object.entries(forms)) assert.match(app, new RegExp(`^  ${form}: \\[${lines}, `, "m"))
})
