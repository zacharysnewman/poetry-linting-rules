import assert from "node:assert/strict"
import { test } from "node:test"
import { Linter } from "eslint"
import plugin from "../src/index.js"

const linter = new Linter()
const lint = (code, words) => linter.verify(code, [plugin.configs.recommended,
  ...(words === undefined ? [] : [{ settings: { poetry: { words } } }])]).map(m => m.message)
const haiku = first => `haiku\`${first}\nThe compiler holds its breath\nThe build passes now\``

test("project words are used by every rule", () => {
  const code = haiku("Kubectl apply")
  assert.deepEqual(lint(code), ["Can't pronounce \"kubectl\"."])
  assert.deepEqual(lint(code, { kubectl: "K UW1 B K AH0 T AH0 L" }), [])
  assert.deepEqual(lint(code, { kubectl: "K Y UW1 B" }), ["Line 1 has 3 of 5 syllables."])
  assert.deepEqual(lint("clerihew`Sir Blorp\nmade soup\nwith a crumb\nof gum`", { blorp: "B L UW1 P" }), [])
})
test("project words don't leak into other configs", () => {
  const code = haiku("Kubectl apply")
  assert.deepEqual(lint(code, { kubectl: "K UW1 B K AH0 T AH0 L" }), [])
  assert.deepEqual(lint(code), ["Can't pronounce \"kubectl\"."])
  assert.deepEqual(lint(code, {}), ["Can't pronounce \"kubectl\"."])
})
test("project words replace built-in ones", () => {
  assert.deepEqual(lint(haiku("Red lines fade to green"), { green: "G R IY1 N IY0" }), ["Line 1 has 6 syllables, expected 5."])
})
test("project words take several pronunciations, endings, capitals and numbers", () => {
  const words = { Zod: "z aa1 d | Z AA1 D IY0", "3d": "TH R IY1 D IY1", "o’zed": "OW0 Z EH1 D" }
  for (const first of ["Zod fades to green now", "Zod will fade to green", "Two zods fade to green", "A 3D red line", "O'zed fades to green"])
    assert.deepEqual(lint(haiku(first), words), [], first)
})
test("mistakes in project words are explained", () => {
  for (const [words, message] of [
    [{ zod: "Z AA D" }, "needs a number after the vowel \"AA\" in \"zod\": 1, 2 or 0"],
    [{ zod: "Z QQ1 D" }, "has an unknown sound \"QQ1\" in \"zod\""],
    [{ zod: "Z AA0 D" }, "needs a main stress in \"zod\": a vowel ending in 1"],
    [{ zod: 1 }, "needs a string for \"zod\""],
    [{ zod: "" }, "has an unknown sound \"\" in \"zod\""],
    [{ "two words": "T UW1" }, "has \"two words\", but each entry must be a single word"],
    [["zod"], "must be an object"],
    [null, "must be an object"],
    ["zod", "must be an object"],
  ]) assert.throws(() => lint(haiku("Red"), words), e => e.message.includes(`settings.poetry.words ${message}`), message)
})
