import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { test } from "node:test"
import { fileURLToPath } from "node:url"
import { Linter } from "eslint"
import ts from "typescript"
import plugin from "../src/index.js"
import { knownFile, knownTypes } from "../scripts/known.js"
import { defineWords, like, rhymes, sounds } from "../src/words.js"

test("like joins words, with one main stress", () => {
  assert.equal(like("cube control"), "K Y UW1 B K AH0 N T R OW2 L")
  assert.equal(like("  Engine   ex "), "EH1 N JH AH0 N EH2 K S")
  assert.equal(like("super BASE"), "S UW2 P ER0 B EY1 S")
  assert.equal(like("CUBE CONTROL"), like("cube control"))
  assert.equal(like("the"), "DH AH1")
  assert.equal(like("linter"), "L IH1 N T ER0")
})
test("rhymes keeps everything from the main stress on", () => {
  assert.equal(rhymes("nod", { start: "z" }), "Z AA1 D")
  assert.equal(rhymes("universal", { start: "v" }), "V ER1 S AH0 L")
  assert.equal(rhymes("if", { start: "" }), "IH1 F")
})
test("helper mistakes are explained", () => {
  for (const [run, message] of [
    [() => like("cube cuttle"), "like(\"cube cuttle\"): \"cuttle\" isn't a word we know. Try another word that sounds like it."],
    [() => like("a SUPER BASE"), "put only one word in capitals"],
    [() => like(""), "needs some words"],
    [() => rhymes("feltt", { start: "sv" }), "\"feltt\" isn't a word we know"],
    [() => rhymes("two words", { start: "s" }), "needs one word to rhyme with"],
    [() => rhymes("nod", { start: "zz" }), "start must be one of these sounds: b, bl,"],
    [() => rhymes("nod"), "start must be one of"],
    [() => sounds("D", "EH"), "\"EH\" isn't a sound code"],
    [() => defineWords({ kubectl: "cube control" }), "defineWords has an unknown sound \"CUBE\" in \"kubectl\""],
    [() => defineWords(null), "defineWords must be an object"],
  ]) assert.throws(run, e => e.message.includes(message), message)
})
test("defineWords teaches the rules, and configs add up", () => {
  const lint = (line, ...config) => new Linter().verify(`haiku\`${line}\nThe compiler holds its breath\nThe build passes now\``,
    [plugin.configs.recommended, ...config]).map(m => m.message)
  assert.deepEqual(lint("Kubectl says zod", defineWords({ kubectl: like("cube control") }), defineWords({ zod: rhymes("nod", { start: "z" }) })), [])
  for (const line of ["A gif fades to green"])
    assert.deepEqual(lint(line, defineWords({ gif: [rhymes("if", { start: "g" }), rhymes("if", { start: "j" })] })), [])
})
test("the list of known words is up to date", () => {
  assert.ok(knownTypes() === readFileSync(knownFile, "utf8"), "Run: npm run update-known")
})
test("types catch the same mistakes", () => {
  const files = ["good", "bad"].map(f => fileURLToPath(new URL(`./types/${f}.ts`, import.meta.url)))
  const program = ts.createProgram(files, { strict: true, noEmit: true, skipLibCheck: true, types: [],
    module: ts.ModuleKind.NodeNext, target: ts.ScriptTarget.ES2022 })
  const errors = file => ts.getPreEmitDiagnostics(program, program.getSourceFile(file)).map(d =>
    `${d.file.getLineAndCharacterOfPosition(d.start).line - 2} ${ts.flattenDiagnosticMessageText(d.messageText, " ")}`)
  assert.deepEqual(errors(files[0]), [])
  const bad = errors(files[1])
  const expected = ["\\\"cuttle\\\" isn't a word we know", "\\\"Cuttle\\\" isn't a word we know", "\\\"feltt\\\" isn't a word we know",
    "needs one word to rhyme with", "type 'Start'", "type 'Sound'", "Pronunciation"]
  assert.equal(bad.length, expected.length, bad.join("\n"))
  expected.forEach((message, i) => assert.ok(bad[i].startsWith(`${i + 1} `) && bad[i].includes(message), bad[i]))
})
