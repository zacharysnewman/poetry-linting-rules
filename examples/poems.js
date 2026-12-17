import { haiku, limerick } from "poetry-linting-rules/tags"

console.log(limerick`
  A coder who wanted to rhyme
  Had types check the beat all the time.
  When one foot was wrong,
  Or a line ran too long,
  The build would go red on a dime!
`)

console.log()

console.log(haiku`
  Red lines fade to green.
  The compiler holds its breath.
  The build passes now.
`)
