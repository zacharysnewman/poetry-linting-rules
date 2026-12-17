# poetry-linting-rules

ESLint rules that check the poems in your code. Limericks have to scan and rhyme, and haiku have to be 5-7-5.

```js
import { haiku, limerick } from "poetry-linting-rules/tags"

haiku`
  Red lines fade to green.
  The compiler holds.
  The build passes now.
`
// error  Line 2 has 5 of 7 syllables  poetry/syllables
```

## Setup

Not on npm yet, so install it from GitHub. Needs ESLint 9 or later.

```sh
npm i -D eslint github:zacharysnewman/poetry-linting-rules
```

```js
// eslint.config.js
import poetry from "poetry-linting-rules"

export default [poetry.configs.recommended]
```

For TypeScript, add the parser and a `files` pattern:

```js
import parser from "@typescript-eslint/parser"
import poetry from "poetry-linting-rules"

export default [
  { files: ["**/*.ts"], languageOptions: { parser } },
  { files: ["**/*.ts"], ...poetry.configs.recommended },
]
```

The rules go by the tag's name, so you can also define your own `limerick` and `haiku` tags. If your code runs in production with the tags from this package, install it as a regular dependency instead of with `-D`.

## Rules

| Rule | Recommended | Forms | Reports |
|---|---|---|---|
| `poetry/structure` | error | all | Wrong number of lines, blank lines, words it can't pronounce |
| `poetry/spell-out-numbers` 🔧 💡 | error | all | Digits instead of words, like "7" for "seven" |
| `poetry/syllables` | error | haiku | Lines with the wrong syllable count |
| `poetry/meter` | warn | limerick | Lines that don't scan |
| `poetry/rhyme` | error | limerick | Lines that break the rhyme scheme |
| `poetry/no-repeat` | error | limerick | A word rhymed with itself |
| `poetry/no-homophones` | error | limerick | Rhymes whose last stressed syllables sound identical, like "night" / "knight" or "time" / "bedtime" |

🔧 Autofixable with `eslint --fix`, your editor's quick fix, or fix on save. 💡 Offers choices in your editor.

`spell-out-numbers` autofixes whole numbers and ordinals ("35" → "thirty-five", "7th" → "seventh"). Numbers that could be years, like "1984", have two readings, so you choose one in your editor. Anything else ("3.5", "$5", "10:30") is reported for you to rewrite.

If you turn the rule off, whole numbers and ordinals still count toward syllables, meter and rhyme. Lines with other kinds of numbers aren't checked for syllables or meter.

## How it works

Words are looked up in the [CMU Pronouncing Dictionary](https://www.npmjs.com/package/cmu-pronouncing-dictionary), so syllables and rhymes come from sounds, not spelling. If a word has several pronunciations ("fire" can be one syllable or two), a line passes if any of them fit.

Limits:

- American English only, and only words in the dictionary.
- A last line that stops short isn't checked for rhyme, so you don't get rhyme errors while typing it. `poetry/meter` still reports the line.

## Adding a form

Forms are data in [`src/forms.js`](src/forms.js):

```js
tanka: { lines: 5, syllables: [5, 7, 5, 7, 7] },
```

Add a matching tag in `src/tags.js` and `src/tags.d.ts`, and the rules pick it up.

## Development

```sh
npm install
npm test
npm run lint
```
