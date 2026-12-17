import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { test } from "node:test"
import { flagged, flaggedFile } from "./flagged.js"

test("classics are flagged exactly where flagged.txt says", () => {
  assert.equal(flagged(), readFileSync(flaggedFile, "utf8"), "If this is an improvement, run: npm run update-classics")
})
