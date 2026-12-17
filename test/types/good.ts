import type { Linter } from "eslint"
import poetry from "poetry-linting-rules"
import { acrostic, haiku, pangram } from "poetry-linting-rules/tags"
import { defineWords, like, rhymes, sounds } from "poetry-linting-rules/words"

export default [
  poetry.configs.recommended,
  defineWords({
    kubectl: like("cube control"),
    supabase: like("super BASE"),
    tslint: like("tea ess linter"),
    zod: rhymes("nod", { start: "z" }),
    gif: [rhymes("if", { start: "g" }), rhymes("if", { start: "j" })],
    deno: sounds("D", "IY1", "N", "OW0"),
  }),
] satisfies Linter.Config[]
export const poems: string[] = [haiku`hi`, acrostic("HI")`hi`, pangram`hi`]
