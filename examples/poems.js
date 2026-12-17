import { haiku, limerick } from "poetry-linting-rules/tags"

// William Bellamy, collected in 1903
console.log(limerick`
  There's a lady in Kalamazoo
  Who bites all her oysters in two;
  For she feels a misgiving,
  Should any be living,
  They'd kick up a hullabaloo.
`)

console.log()

// Amy Lowell, from "Twenty-four Hokku on a Modern Theme" (1921)
console.log(haiku`
  In the ghostly dawn
  I write new words for your ears—
  Even now you sleep.
`)
