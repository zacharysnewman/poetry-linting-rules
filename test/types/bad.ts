import { defineWords, like, rhymes, sounds } from "poetry-linting-rules/words"

export default defineWords({
  a: like("cube cuttle"),
  b: like("Cuttle cube"),
  c: rhymes("feltt", { start: "sv" }),
  d: rhymes("two words", { start: "s" }),
  e: rhymes("nod", { start: "zz" }),
  f: sounds("D", "EH"),
  g: "cube control",
})
