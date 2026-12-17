import { lettersIn } from "./letters.js"

// Each poem form is data. The key is the template tag that uses it.
//   label      what messages call it, if not the key
//   lines      number of lines, or...
//   stanza     lines in a stanza that can repeat any number of times, or...
//   terza      true for tercets that interlock (ABA BCB CDC) and close with a line or a couplet
//   breaks     for forms with a fixed length, the lines a blank line may come before
//   syllables  syllables per line
//   meter      accepted meters per line (see below)
//   rhyme      rhyme scheme, one letter per line, or a list of schemes it may follow
//   repeats    what each line brings back (see refrain.js), by line, counting from 0
//   chain      true for stanzas whose lines 2 and 4 return as lines 1 and 3 of the next
//   ghazal     true for couplets that all end on the same words, with a rhyme just before them
//   steady     lines should keep to one length: "rhyme" compares those that rhyme together, "poem" all of them
//   name       who it should name: "someone" in line 1 (clerihew), its "subject" in line 2 (double dactyl), or the "poet" in the last couplet (ghazal)
//   beats      da-DUMs per line, for a beat some poets keep (cinquain)
//   takes      "word" if the tag is given one, as in acrostic("ROSE")`...`
//   starts     what its lines start with: the letters of that "word", or of the "alphabet"
//   avoids     letters it does without: those of that "word", or all "vowels" but one
//   everyLetter  true if it uses the whole alphabet
//   spelling   true for letter games, where it doesn't matter how words sound
//   nonsense   true if line 1 can be made-up words
//   longWord   true if one line should be a single six-syllable word
//   min        the fewest lines, for forms that can be any length
//   verse      true to let a light ending rhyme, as in "bounteously" / "free", in forms without a meter

// Limerick meters are written out: x = weak, / = strong.
// Lines may end on an extra weak syllable, for rhymes like "habits" / "rabbits"
const withSoftEnding = patterns => [...patterns, ...patterns.map(p => `${p}x`)]
const LONG = withSoftEnding(["x/xx/xx/", "xx/xx/xx/"])
const SHORT = withSoftEnding(["x/xx/", "xx/xx/"])
// A double dactyl is strict: DUM-da-da DUM-da-da, then DUM-da-da-DUM to close each verse
const DACTYLS = ["/xx/xx"], CLOSE = ["/xx/"]

// Iambic meters count da-DUM feet, with the variations poets use (see iambic.js).
// loose: ballads also allow an extra weak syllable between beats, or none to start
const iambic = (feet, loose = false) => [{ feet, loose, soft: false }, { feet, loose, soft: true }]
const PENTAMETER = iambic(5)

const countBy = (...syllables) => ({ lines: syllables.length, syllables })
const sonnet = (label, breaks, rhyme) => ({ label, lines: 14, breaks, meter: Array(14).fill(PENTAMETER), rhyme })
const stanzas = (label, rhyme, meter = Array(rhyme.length).fill(PENTAMETER)) => ({ label, stanza: rhyme.length, rhyme, meter })

const wholeLines = lines => Object.fromEntries(Object.entries(lines).map(([i, from]) => [i, { kind: "line", from }]))
// Each stanza of a sestina takes the last stanza's end words in the order 6, 1, 5, 2, 4, 3.
// Three closing lines have all six
const sestina = () => {
  let order = [0, 1, 2, 3, 4, 5]
  const repeats = {}
  for (let i = 6; i < 36; i++) {
    if (i % 6 === 0) order = [5, 0, 4, 1, 3, 2].map(k => order[k])
    repeats[i] = { kind: "word", from: order[i % 6] }
  }
  for (const i of [36, 37, 38]) repeats[i] = { kind: "closing", from: 0 }
  return repeats
}

export const forms = {
  limerick: { lines: 5, meter: [LONG, LONG, SHORT, SHORT, LONG], rhyme: "AABBA" },
  clerihew: { lines: 4, name: "someone", rhyme: "AABB" },
  doubleDactyl: { label: "double dactyl", lines: 8, breaks: [4], nonsense: true, name: "subject", longWord: true, rhyme: "ABCDEFGD",
    meter: [DACTYLS, DACTYLS, DACTYLS, CLOSE, DACTYLS, DACTYLS, DACTYLS, CLOSE] },
  haiku: countBy(5, 7, 5),
  senryu: countBy(5, 7, 5),
  lune: countBy(5, 3, 5),
  tanka: countBy(5, 7, 5, 7, 7),
  cinquain: { ...countBy(2, 4, 6, 8, 2), beats: [1, 2, 3, 4, 1].map(feet => iambic(feet)) },
  fib: countBy(1, 1, 2, 3, 5, 8),
  nonet: countBy(9, 8, 7, 6, 5, 4, 3, 2, 1),
  etheree: countBy(1, 2, 3, 4, 5, 6, 7, 8, 9, 10),
  shakespeareanSonnet: sonnet("Shakespearean sonnet", [4, 8, 12], "ABABCDCDEFEFGG"),
  petrarchanSonnet: sonnet("Petrarchan sonnet", [4, 8, 11, 12],
    ["CDECDE", "CDCDCD", "CDCDEE", "CDDCEE", "CDEDCE", "CDCEDE", "CDECED", "CDCCDC", "CDDCDC"].map(sestet => `ABBAABBA${sestet}`)),
  spenserianSonnet: sonnet("Spenserian sonnet", [4, 8, 12], "ABABBCBCCDCDEE"),
  ballad: stanzas("ballad", "ABCB", [iambic(4, true), iambic(3, true), iambic(4, true), iambic(3, true)]),
  rubaiyat: stanzas("rubaiyat", "AABA"),
  rhymeRoyal: stanzas("poem in rhyme royal", "ABABBCC"),
  ottavaRima: stanzas("poem in ottava rima", "ABABABCC"),
  heroicCouplets: stanzas("poem in heroic couplets", "AA"),
  triolet: { lines: 8, steady: "rhyme", verse: true, rhyme: "ABAAABAB", repeats: wholeLines({ 3: 0, 6: 0, 7: 1 }) },
  rondeau: { lines: 15, steady: "rhyme", verse: true, breaks: [5, 9], rhyme: "AABBAAABRAABBAR", repeats: { 8: { kind: "opening", from: 0 }, 14: { kind: "opening", from: 0 } } },
  villanelle: { lines: 19, steady: "rhyme", verse: true, breaks: [3, 6, 9, 12, 15], rhyme: "ABAABAABAABAABAABAA", repeats: wholeLines({ 5: 0, 8: 2, 11: 0, 14: 2, 17: 0, 18: 2 }) },
  pantoum: { stanza: 4, steady: "poem", min: 8, verse: true, chain: true, rhyme: true, repeats: true },
  ghazal: { stanza: 2, steady: "poem", name: "poet", min: 10, verse: true, ghazal: true, rhyme: true, repeats: true },
  sestina: { lines: 39, steady: "poem", breaks: [6, 12, 18, 24, 30, 36], repeats: sestina() },
  acrostic: { takes: "word", starts: "word", spelling: true },
  abecedarian: { lines: 26, breaks: Array.from({ length: 25 }, (_, i) => i + 1), starts: "alphabet", spelling: true },
  lipogram: { takes: "word", avoids: "word", spelling: true },
  univocalic: { avoids: "vowels", spelling: true },
  pangram: { everyLetter: true, spelling: true },
  terzaRima: { label: "poem in terza rima", terza: true, rhyme: true, meter: [PENTAMETER] },
}

// What a form asks of a poem with `count` lines:
//   lines    how many it should have   missing  how many it's short of a whole stanza, if it has no set length
//   meter, syllables  per line         schemes  each rhyme scheme it may follow, as a list of rhyme groups per line
//   repeats  what each line brings back, if the form has a refrain
//   near(i, j)   whether lines i and j are close enough that different rhymes there should sound different
//   mayBreak(i)  whether a blank line may come before line i
//   word     what the tag was given
export const layout = (form, count, word) => {
  const { stanza, terza, verse } = form
  if (form.spelling) {
    // As many lines as the word has letters, or any number. They can be parted anywhere
    const letters = form.starts === "word" ? lettersIn(word ?? "").length : 0
    return { ...form, word, ...(form.lines || letters ? { lines: form.lines ?? letters } : { lines: Math.max(count, 1), missing: count ? 0 : 1 }), free: true, mayBreak: () => true }
  }
  if (form.chain || form.ghazal) {
    const lines = Math.max(form.min, Math.ceil(count / stanza) * stanza), at = Array.from({ length: lines }, (_, i) => i)
    const stanzaOf = i => Math.floor(i / stanza)
    return { lines, missing: lines - count, verse, steady: form.steady, chain: form.chain, near: (i, j) => stanzaOf(i) === stanzaOf(j), mayBreak: i => i % stanza === 0,
      repeats: at.map(i => form.ghazal ? i === 0 || i % 2 ? { kind: "ending", from: 1 } : undefined
        : i >= stanza && i % 2 === 0 ? { kind: "line", from: i - 3 } : undefined),
      schemes: [at.map(i => form.ghazal ? i === 0 || i % 2 ? "A" : `${i}` : stanzaOf(i) + i % 2)] }
  }
  if (stanza) {
    const lines = Math.max(1, Math.ceil(count / stanza)) * stanza, at = Array.from({ length: lines }, (_, i) => i)
    return { lines, missing: lines - count, meter: at.map(i => form.meter[i % stanza]), near: (i, j) => Math.floor(i / stanza) === Math.floor(j / stanza),
      schemes: [at.map(i => `${Math.floor(i / stanza)}${form.rhyme[i % stanza]}`)], mayBreak: i => i % stanza === 0 }
  }
  if (terza) {
    const full = Math.floor(count / 3), left = count % 3
    const interlocked = Array.from({ length: Math.max(count, 4) }, (_, i) => Math.floor(i / 3) + (i % 3 === 1 ? 1 : 0))
    // Two lines after the last tercet are a closing couplet, or the start of another tercet
    const closed = interlocked.map((g, i) => left === 2 && i === count - 1 ? full : g)
    return { lines: Math.max(count, 4), missing: count < 4 ? 4 - count : left ? 0 : 1, meter: interlocked.map(() => form.meter[0]), near: (i, j) => Math.abs(i - j) < 3,
      schemes: [closed, interlocked], mayBreak: i => i % 3 === 0 }
  }
  return { ...form, near: () => true, repeats: form.repeats && Array.from({ length: form.lines }, (_, i) => form.repeats[i]), schemes: form.rhyme && [form.rhyme].flat().map(r => [...r]), mayBreak: i => form.breaks?.includes(i) ?? false }
}
