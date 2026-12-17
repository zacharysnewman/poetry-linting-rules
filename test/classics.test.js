import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { test } from "node:test"
import { classicPoems } from "./classics.js"
import { flagged, flaggedFile } from "./flagged.js"
import { forms } from "../src/forms.js"

test("classics are flagged exactly where flagged.txt says", () => {
  assert.equal(flagged(), readFileSync(flaggedFile, "utf8"), "If this is an improvement, run: npm run update-classics")
})
test("classics have the right number of lines", () => {
  for (const { form, lines } of classicPoems) assert.equal(lines.length, forms[form].lines, lines[0])
})
