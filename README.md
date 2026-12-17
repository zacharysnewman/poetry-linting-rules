# poetry-linting-rules

ESLint rules that check the poems in your code. Limericks have to scan and rhyme, haiku have to be 5-7-5, and [17 other forms](#forms) have rules of their own.

```js
import { haiku, limerick } from "poetry-linting-rules/tags"

// Amy Lowell, "Twenty-four Hokku on a Modern Theme", XVI (1921)
haiku`
  Last night it rained.
  Now, in the desolate dawn,
  Crying of blue jays.
`
// error  Line 1 has 4 of 5 syllables  poetry/syllables
```

## Poetry Rules!

[Poetry Rules!](https://zacharysnewman.github.io/poetry-rules/) is a cozy web app for writing poems with these rules. It lives in `app/` and runs the same code as the plugin.

## Setup

Not on npm yet, so install it from GitHub. Needs ESLint 9 or later.

```sh
npm i -D eslint github:zacharysnewman/poetry-rules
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

The rules go by the tag's name, so you can also define your own tags. If your code runs in production with the tags from this package, install it as a regular dependency instead of with `-D`.

## Forms

| Tag | Lines | Checks |
|---|---|---|
| `limerick` | 5 | Limerick meter, AABBA |
| `clerihew` | 4 | AABB |
| `doubleDactyl` | 8 | DUM-da-da DUM-da-da, with shorter lines 4 and 8 that rhyme |
| `haiku` | 3 | 5-7-5 |
| `senryu` | 3 | 5-7-5 |
| `lune` | 3 | 5-3-5 |
| `tanka` | 5 | 5-7-5-7-7 |
| `cinquain` | 5 | 2-4-6-8-2 |
| `fib` | 6 | 1-1-2-3-5-8 |
| `nonet` | 9 | 9 syllables down to 1 |
| `etheree` | 10 | 1 syllable up to 10 |
| `shakespeareanSonnet` | 14 | Iambic pentameter, ABAB CDCD EFEF GG |
| `petrarchanSonnet` | 14 | Iambic pentameter, ABBAABBA, then CDECDE, CDCDCD or a close relative |
| `spenserianSonnet` | 14 | Iambic pentameter, ABAB BCBC CDCD EE |
| `ballad` | 4, 8, 12… | Lines of 4 and 3 beats in turn, ABCB |
| `rubaiyat` | 4, 8, 12… | Iambic pentameter, AABA |
| `rhymeRoyal` | 7, 14, 21… | Iambic pentameter, ABABBCC |
| `ottavaRima` | 8, 16, 24… | Iambic pentameter, ABABABCC |
| `heroicCouplets` | 2, 4, 6… | Iambic pentameter, AA BB CC |
| `terzaRima` | 4 or more | Iambic pentameter, ABA BCB CDC, closing on a line or couplet |
| `triolet` | 8 | ABAAABAB; line 1 returns as lines 4 and 7, line 2 as line 8 |
| `rondeau` | 15 | AABBA AAB AABBA, with the opening words of line 1 as lines 9 and 15 |
| `villanelle` | 19 | ABA five times, then ABAA; lines 1 and 3 take turns returning |
| `pantoum` | 8, 12, 16… | ABAB; lines 2 and 4 return as lines 1 and 3 of the next stanza |
| `ghazal` | 10, 12, 14… | Couplets that end on the same words, with a rhyme just before them |
| `sestina` | 39 | Six end words in a set rotation, all six in the last three lines |
| `acrostic` | one per letter | Lines start with the letters of a word you give: `` acrostic("ROSE")`…` `` |
| `abecedarian` | 26 | Lines start with A, B, C and so on |
| `lipogram` | any | Never uses the letters you give: `` lipogram("e")`…` `` |
| `univocalic` | any | Only one vowel, not counting Y |
| `pangram` | any | Every letter of the alphabet |

More are planned in the [roadmap](ROADMAP.md).

## Rules

| Rule | Recommended | Forms | Reports |
|---|---|---|---|
| `poetry/structure` | error | all | Wrong number of lines, blank lines, words it can't pronounce |
| `poetry/spell-out-numbers` 🔧 💡 | error | all | "7", "35th", "1984" |
| `poetry/spell-out-decimals` 🔧 💡 | error | all | "3.5" |
| `poetry/spell-out-percentages` 🔧 💡 | error | all | "5%", "3.5%" |
| `poetry/spell-out-money` 🔧 💡 | error | all | "$5", "$3.50", "$5 million" (also £ and €) |
| `poetry/spell-out-times` 🔧 💡 | error | all | "10:30" |
| `poetry/syllables` | error | syllable forms | Lines with the wrong syllable count |
| `poetry/first-letters` | error | acrostic, abecedarian | Lines that start with the wrong letter |
| `poetry/allowed-letters` | error | lipogram, univocalic | Words with a letter that should be left out |
| `poetry/every-letter` | error | pangram | Letters that haven't been used |
| `poetry/meter` | warn | limerick, doubleDactyl, iambic forms | Lines that don't scan |
| `poetry/rhyme` | error | forms that rhyme | Lines that break the rhyme scheme |
| `poetry/refrain` 💡 | warn | triolet, rondeau, villanelle, pantoum, ghazal, sestina | Lines and words that should come back but don't |
| `poetry/distinct-rhymes` | warn | forms with two or more rhymes to a stanza | Lines with different letters that rhyme anyway, like a limerick all on one rhyme |
| `poetry/steady-lines` | warn | triolet, rondeau, villanelle, pantoum, ghazal, sestina | Lines more than a syllable longer or shorter than the ones they go with |
| `poetry/clerihew-name` | warn | clerihew | A first line that doesn't name anyone |
| `poetry/double-dactyl-name` | warn | doubleDactyl | A second line that doesn't name the subject |
| `poetry/double-dactyl-word` | warn | doubleDactyl | No line that is one six-syllable word |
| `poetry/no-repeat` ⚙️ | warn | forms that rhyme | A word rhymed with itself |
| `poetry/no-eye-rhyme` | warn | forms that rhyme | Words that look alike but don't rhyme, like "cough" / "bough" |
| `poetry/no-old-rhymes` | warn | forms that rhyme | Words that older poets rhymed but that don't rhyme now, like "love" / "prove" or "memory" / "die" |
| `poetry/no-old-words` | warn | all | Words and spellings out of use, like "hath", "o'er" and "queene" |
| `poetry/no-homophones` | warn | forms that rhyme | Rhymes whose last stressed syllables sound identical, like "night" / "knight" or "time" / "bedtime" |
| `poetry/pantoum-ending` 💡 ⚙️ | off | pantoum | A last line that isn't the first line again |
| `poetry/cinquain-beat` | off | cinquain | Lines that don't go da-DUM |
| `poetry/ghazal-name` ⚙️ | off | ghazal | A last couplet that doesn't name the poet |

🔧 Autofixable with `eslint --fix`, your editor's quick fix, or fix on save. 💡 Offers choices in your editor. ⚙️ Has options.

The warnings are matters of style, where good poets differ. The errors mean the poem doesn't fit its form, or has something the linter can't read or wants spelled out.

### Iambic meter

Iambic lines go da-DUM-da-DUM, but good ones vary. Any one-syllable word can fall anywhere, and the strong syllable of a longer word should land on a beat. A line can also:

- open with DUM-da, or do it after a pause or once elsewhere
- end on an extra soft syllable
- run vowels together ("the expense", "many a") or shorten a word ("heav'n", "lov'st")

Ballads can also add a weak syllable between beats. In Shakespeare's sonnets, about 3 lines in 100 get a warning, mostly over older pronunciations.

Forms with stanzas can have blank lines between them.

### Old poems

Old words are always understood. `no-old-words` only points them out, so turn it off for an old poem. If a poem breaks another rule on purpose, let through just that rule on just that line, with a comment inside `${}`:

```js
/* eslint-disable poetry/no-old-words */
const sonnet = shakespeareanSonnet`...`
/* eslint-enable poetry/no-old-words */

// Edward Lear, 1846
limerick`
  There was an Old Man of Quebec,
  A beetle ran over his neck;
  But he cried, "With a needle
  I'll slay you, O beadle!"
  That angry Old Man of Quebec.${/* eslint-disable-line poetry/no-repeat */""}
`
```

### Letter games

These look at spelling, so it doesn't matter whether a word is in the dictionary. Capitals, accents and punctuation are ignored. `acrostic` and `lipogram` are given a word or letters first, as text the linter can read:

```js
// Anonymous, 1890 or earlier
const poem = acrostic("BURKE")`
  Brilliant thy genius 'mongst a brilliant throng;
  Unique thy eloquence of pen and tongue;
  Rome's Tully loftier flights could scarce command,
  Kindling thy soul to thoughts that matchless stand
  Ever sublime and beautiful and grand.
`
```

A univocalic keeps whichever vowel it uses most.

### Names

`clerihew-name`, `double-dactyl-name` and `ghazal-name` can only go by capital letters, so any capitalized word after the start of the line counts.

### Optional rules

Three rules are off, since many good poets skip the customs they check:

```js
rules: {
  // thirdLine: line 3 also returns, as the second line of the last stanza
  "poetry/pantoum-ending": ["warn", { thirdLine: true }],
  // name: look for this name instead of any capitalized word
  "poetry/ghazal-name": ["warn", { name: "Hafiz" }],
  "poetry/cinquain-beat": "warn",
}
```

### Refrains

`poetry/refrain` compares words, not punctuation or capitals, so a line can come back as a question. Where a line is different, your editor offers to bring the first one back. It isn't autofixed, since many poets change a refrain on purpose.

- **Rondeau:** line 9 can be any opening words of line 1. Line 15 then has to match it.
- **Ghazal:** the refrain is whatever line 2 shares with most of the lines that should end alike. The rhyme is checked on the word before it.
- **Sestina:** each of the last three lines ends on one of the six words and has another inside it.
- **Triolet, villanelle and pantoum:** a returning line isn't reported as a word rhymed with itself.

These forms have no set meter, so `steady-lines` compares each poem's lines with each other.

### Repeated words

Edward Lear often ended a limerick on a word he had already rhymed. To allow that in the last line only:

```js
rules: { "poetry/no-repeat": ["warn", { allowInLastLine: true }] }
```

### Numbers

Every check reads numbers as words, so "35" counts as three syllables and rhymes with "alive". If a number can be said several ways, a line passes if any of them fits.

The `spell-out-*` rules decide whether digits are allowed at all. Turn off the ones you don't want:

```js
export default [
  poetry.configs.recommended,
  { rules: { "poetry/spell-out-times": "off" } },
]
```

Numbers with one reading are autofixed. For the rest, you choose in your editor:

| Number | Readings |
|---|---|
| 35 | thirty-five |
| 5% | five percent |
| $5 | five dollars |
| 1984 | nineteen eighty-four, one thousand nine hundred eighty-four |
| 3.5 | three point five, three and a half |
| $3.50 | three fifty, three dollars and fifty cents |
| 10:30 | ten thirty, half past ten |

Any four digits from 1001 to 2099 without a comma are treated as a possible year, except 2000. `poetry/structure` reports numbers it can't read, like "007" or "90s".

## How it works

Words are looked up in the [CMU Pronouncing Dictionary](https://www.npmjs.com/package/cmu-pronouncing-dictionary), so syllables and rhymes come from sounds, not spelling. If a word has several pronunciations ("fire" can be one syllable or two), a line passes if any of them fit. It also allows common squeezes from verse, like "flower" or "heav'nly" losing a syllable.

Limits:

- Modern American English only, and only words in the dictionary or [our additions](src/additions.js) and [old words](src/old-words.js), with or without a simple ending ("tearless", "wing'd").
- Two-word rhymes work when the last word is one soft syllable ("needed" / "she did"). Three-word rhymes aren't recognized.
- A last line that stops short isn't checked for rhyme, so you don't get rhyme errors while typing it. `poetry/meter` still reports the line.

## Your own words

For names and terms only your project uses, describe how they sound in your ESLint config. Every rule then knows them:

```js
// eslint.config.js or eslint.config.ts
import poetry from "poetry-linting-rules"
import { defineWords, like, rhymes } from "poetry-linting-rules/words"

export default [
  poetry.configs.recommended,
  defineWords({
    kubectl: like("cube control"),
    supabase: like("super BASE"),
    zod: rhymes("nod", { start: "z" }),
    gif: [rhymes("if", { start: "g" }), rhymes("if", { start: "j" })],
  }),
]
```

- **`like(words)`** runs words together. The first gets the main stress, unless you put another in capitals.
- **`rhymes(word, { start })`** swaps the sound before the rhyme. Use `start: ""` for none.
- **`sounds(...codes)`** takes exact [sound codes](#adding-a-word), for when nothing else fits.

Give a list if a word can be said several ways. Endings like -s and -ed are worked out for you. Your entry replaces the built-in one, so you can also correct a word.

In TypeScript, or JavaScript with `// @ts-check`, your editor suggests starting sounds and underlines words the linter doesn't know. That adds about a second to type checking, only in projects that import `poetry-linting-rules/words`.

The helpers return sound codes, so you can also write them yourself under `settings.poetry.words`.

## Adding a word

If `poetry/structure` says it can't pronounce a word other people would use too, add it to [`src/additions.js`](src/additions.js):

```js
dragonfly: "D R AE1 G AH0 N F L AY2",
```

Vowels end in a number: 1 for the main stress, 2 for a lighter one, 0 for none. To find the sounds, use the [helpers](#your-own-words): `like("dragon fly")` returns them. Words out of use go in [`src/old-words.js`](src/old-words.js) instead. Then run `npm run update-known`. Endings like -s, -ed, -ing and -less are worked out for you.

## Adding a form

Forms are data in [`src/forms.js`](src/forms.js):

```js
katauta: { lines: 3, syllables: [5, 7, 7] },
// or a stanza that can repeat
staveOfSix: { stanza: 6, rhyme: "ABABCC", meter: Array(6).fill(PENTAMETER) },
```

Add a matching tag in `src/tags.js` and `src/tags.d.ts`, a good poem in `test/poems.js`, a description in `app/app.js`, and a row in the table above.

## The app

`npm run build-app` puts the app, the rules and the dictionary together in `site/`. Serve that folder to try it, for example with `npx serve site`. Every push to `main` deploys it to GitHub Pages, once Pages is set to deploy from GitHub Actions in the repo settings.

Every poem in the app is a real one in the public domain, credited to its author. [CLAUDE.md](CLAUDE.md) has the rule, and `app/poems.js` has the poems.

## Development

```sh
npm install
npm test
npm run lint
```

Each rule's valid and invalid examples are in `test/rules/`. `test/poems.js` has good poems, including public domain classics, that guard against false alarms. If a good poem gets flagged, add it there.

The tests also run on every poem in `app/poems.js`, over 300 of them, and every one has to pass. Where a poet really does break a rule, the poem's `bends` lists the exact line, rule and words.
