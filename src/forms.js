// Each poem form is data. The key is the template tag that uses it.
//   lines      number of lines
//   syllables  syllables per line
//   meter      accepted stress patterns per line (x = weak, / = strong)
//   rhyme      rhyme scheme, one letter per line
// Lines may end on an extra weak syllable, for rhymes like "habits" / "rabbits"
const withSoftEnding = patterns => [...patterns, ...patterns.map(p => `${p}x`)]
const LONG = withSoftEnding(["x/xx/xx/", "xx/xx/xx/"])
const SHORT = withSoftEnding(["x/xx/", "xx/xx/"])

const countBy = (...syllables) => ({ lines: syllables.length, syllables })

export const forms = {
  limerick: { lines: 5, meter: [LONG, LONG, SHORT, SHORT, LONG], rhyme: "AABBA" },
  clerihew: { lines: 4, rhyme: "AABB" },
  haiku: countBy(5, 7, 5),
  senryu: countBy(5, 7, 5),
  lune: countBy(5, 3, 5),
  tanka: countBy(5, 7, 5, 7, 7),
  cinquain: countBy(2, 4, 6, 8, 2),
  fib: countBy(1, 1, 2, 3, 5, 8),
  nonet: countBy(9, 8, 7, 6, 5, 4, 3, 2, 1),
  etheree: countBy(1, 2, 3, 4, 5, 6, 7, 8, 9, 10),
}
