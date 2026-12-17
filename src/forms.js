// Each poem form is data. The key is the template tag that uses it.
//   lines      number of lines
//   syllables  syllables per line
//   meter      accepted stress patterns per line (x = weak, / = strong)
//   rhyme      rhyme scheme, one letter per line
// Lines may end on an extra weak syllable, for rhymes like "habits" / "rabbits"
const withSoftEnding = patterns => [...patterns, ...patterns.map(p => `${p}x`)]
const LONG = withSoftEnding(["x/xx/xx/", "xx/xx/xx/"])
const SHORT = withSoftEnding(["x/xx/", "xx/xx/"])

export const forms = {
  limerick: { lines: 5, meter: [LONG, LONG, SHORT, SHORT, LONG], rhyme: "AABBA" },
  haiku: { lines: 3, syllables: [5, 7, 5] },
}
