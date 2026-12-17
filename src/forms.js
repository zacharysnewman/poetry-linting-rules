// Each poem form is data. The key is the template tag that uses it.
//   label      what messages call it, if not the key
//   lines      number of lines, or...
//   stanza     lines in a stanza that can repeat any number of times, or...
//   terza      true for tercets that interlock (ABA BCB CDC) and close with a line or a couplet
//   breaks     for forms with a fixed length, the lines a blank line may come before
//   syllables  syllables per line
//   meter      accepted meters per line (see below)
//   rhyme      rhyme scheme, one letter per line, or a list of schemes it may follow

// Limerick meters are written out: x = weak, / = strong.
// Lines may end on an extra weak syllable, for rhymes like "habits" / "rabbits"
const withSoftEnding = patterns => [...patterns, ...patterns.map(p => `${p}x`)]
const LONG = withSoftEnding(["x/xx/xx/", "xx/xx/xx/"])
const SHORT = withSoftEnding(["x/xx/", "xx/xx/"])

// Iambic meters count da-DUM feet, with the variations poets use (see iambic.js).
// loose: ballads also allow an extra weak syllable between beats, or none to start
const iambic = (feet, loose = false) => [{ feet, loose, soft: false }, { feet, loose, soft: true }]
const PENTAMETER = iambic(5)

const countBy = (...syllables) => ({ lines: syllables.length, syllables })
const sonnet = (label, breaks, rhyme) => ({ label, lines: 14, breaks, meter: Array(14).fill(PENTAMETER), rhyme })
const stanzas = (label, rhyme, meter = Array(rhyme.length).fill(PENTAMETER)) => ({ label, stanza: rhyme.length, rhyme, meter })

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
  shakespeareanSonnet: sonnet("Shakespearean sonnet", [4, 8, 12], "ABABCDCDEFEFGG"),
  petrarchanSonnet: sonnet("Petrarchan sonnet", [4, 8, 11, 12],
    ["CDECDE", "CDCDCD", "CDCDEE", "CDDCEE", "CDEDCE", "CDCEDE", "CDECED", "CDCCDC", "CDDCDC"].map(sestet => `ABBAABBA${sestet}`)),
  spenserianSonnet: sonnet("Spenserian sonnet", [4, 8, 12], "ABABBCBCCDCDEE"),
  ballad: stanzas("ballad", "ABCB", [iambic(4, true), iambic(3, true), iambic(4, true), iambic(3, true)]),
  rubaiyat: stanzas("rubaiyat", "AABA"),
  rhymeRoyal: stanzas("poem in rhyme royal", "ABABBCC"),
  ottavaRima: stanzas("poem in ottava rima", "ABABABCC"),
  heroicCouplets: stanzas("poem in heroic couplets", "AA"),
  terzaRima: { label: "poem in terza rima", terza: true, rhyme: true, meter: [PENTAMETER] },
}

// What a form asks of a poem with `count` lines:
//   lines    how many it should have   missing  how many it's short of a whole stanza, if it has no set length
//   meter, syllables  per line         schemes  each rhyme scheme it may follow, as a list of rhyme groups per line
//   mayBreak(i)  whether a blank line may come before line i
export const layout = (form, count) => {
  const { stanza, terza } = form
  if (stanza) {
    const lines = Math.max(1, Math.ceil(count / stanza)) * stanza, at = Array.from({ length: lines }, (_, i) => i)
    return { lines, missing: lines - count, meter: at.map(i => form.meter[i % stanza]),
      schemes: [at.map(i => `${Math.floor(i / stanza)}${form.rhyme[i % stanza]}`)], mayBreak: i => i % stanza === 0 }
  }
  if (terza) {
    const full = Math.floor(count / 3), left = count % 3
    const interlocked = Array.from({ length: Math.max(count, 4) }, (_, i) => Math.floor(i / 3) + (i % 3 === 1 ? 1 : 0))
    // Two lines after the last tercet are a closing couplet, or the start of another tercet
    const closed = interlocked.map((g, i) => left === 2 && i === count - 1 ? full : g)
    return { lines: Math.max(count, 4), missing: count < 4 ? 4 - count : left ? 0 : 1, meter: interlocked.map(() => form.meter[0]),
      schemes: [closed, interlocked], mayBreak: i => i % 3 === 0 }
  }
  return { ...form, schemes: form.rhyme && [form.rhyme].flat().map(r => [...r]), mayBreak: i => form.breaks?.includes(i) ?? false }
}
