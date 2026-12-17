import { isSoft, meterProblem } from "./meter.js"
import { isVowel, prons, syllables } from "./pronounce.js"

// Consonant clusters that can start an English syllable (any single consonant can too)
const CLUSTERS = new Set(("P L,P R,P Y,B L,B R,B Y,T R,T W,D R,D W,K L,K R,K W,K Y,G L,G R,G W,F L,F R,F Y," +
  "TH R,TH W,SH R,HH Y,M Y,V Y,S P,S T,S K,S M,S N,S L,S W,S F,S P L,S P R,S P Y,S T R,S K R,S K W,S K Y").split(","))

// Unstressed "uh" and "ih" are interchangeable: "poet" / "know it"
const soften = sounds => sounds.map(s => /^(AH|IH)\d$/.test(s) ? "ə" : s)
// "here" and "fear" are listed with different vowels, but sound the same before an R
const plain = sounds => sounds.join(" ").replace(/\d/g, "").replace(/\bIY R\b/g, "IH R").replace(/\bUW R\b/g, "UH R")

// Split at a stressed vowel: "crime" -> { onset: "K R", rhyme: "AY M" }
const splitAt = (pron, vowel, rest = []) => {
  let start = vowel
  while (start > 0 && !isVowel(pron[start - 1]) &&
    (start === vowel || CLUSTERS.has(pron.slice(start - 1, vowel).join(" ")))) start--
  const after = pron.slice(vowel + 1).flatMap(s => s.endsWith("0") ? soften([s]) : s)
  return {
    onset: pron.slice(start, vowel).join(" "),
    rhyme: plain([pron[vowel], ...after, ...soften(rest)]),
  }
}

// A word can rhyme from its last main stress or any lighter stress after it:
// "bedtime" goes with both "bedtime" and "time", "doorway" with both "Norway" and "way"
const oneWord = word => prons(word).flatMap(pron => {
  const main = pron.findLastIndex(s => s.endsWith("1"))
  return pron.flatMap((s, i) => isVowel(s) && (syllables(pron) === 1 || (i >= main && !s.endsWith("0")))
    ? [{ key: word, ...splitAt(pron, i) }] : [])
})

// In iambic verse the last beat can fall on a lighter ending, which then carries the rhyme:
// "eternity" / "thee", "ornament" / "content". A dull vowel there can take back its full sound
const lightEnding = word => prons(word).flatMap(pron => {
  const vowel = pron.findLastIndex(isVowel), before = pron.findLastIndex((s, i) => i < vowel && isVowel(s))
  if (syllables(pron) < 3 || !pron[vowel].endsWith("0") || !pron[before].endsWith("0")) return []
  return (/^(AH|IH)0$/.test(pron[vowel]) ? ["AH1", "IH1", "EH1", "AE1"] : [pron[vowel]]).map(v =>
    ({ key: word, ...splitAt(pron.map((s, i) => i === vowel ? v : s), vowel) }))
})

// Two words rhyme together when the beat is on the first: "knew it" / "threw it", "needed" / "she did"
const DROPS_H = new Set(["he", "him", "his", "her"])
const twoWords = (first, last) => prons(first).flatMap(pron => {
  const vowel = pron.findLastIndex(isVowel)
  if (syllables(pron) > 1 && pron[vowel].endsWith("0")) return []
  return prons(last).filter(p => syllables(p) === 1)
    .flatMap(p => DROPS_H.has(last) && p[0] === "HH" ? [p, p.slice(1)] : [p])
    .map(p => ({ key: `${first} ${last}`, ...splitAt(pron, vowel, p) }))
})

// Last words that usually go unstressed, for when the meter doesn't settle where the beat is
const LIGHT = new Set(("a am an are at be been by can could did do does for from had has have he her him his i in is it " +
  "me my of on or she should that the them they to us was we were will with would you").split(" "))

// Where a line's rhyme starts, and every way it can sound:
// { start, end, text, readable, sounds: [{ key, onset, rhyme, span: { start, end, text } }] }
export const ending = (words, meters = [], light = false) => {
  const last = words.at(-1), before = words.at(-2)
  // A word we can't pronounce can still be compared by spelling
  if (!last.readings.length) return { ...last, readable: false, sounds: [{ key: last.text, span: last }] }
  const scans = soft => {
    const patterns = meters.filter(m => isSoft(m) === soft)
    return patterns.length > 0 && words.every(w => w.readings.length) && !meterProblem(words, patterns)
  }
  const hard = scans(false), soft = scans(true)
  const verse = light || meters.some(m => typeof m !== "string")
  const one = last.readings.flatMap(r => [...oneWord(r.at(-1)), ...(verse ? lightEnding(r.at(-1)) : [])]).map(s => ({ ...s, span: last }))
  const both = before && { start: before.start, end: last.end, text: `${before.text} ${last.text}` }
  const two = last.readings.flatMap(r => {
    const word = r.at(-1)
    if (hard === soft && !LIGHT.has(word)) return []
    // A number like 10:30 can hold both words itself
    return r.length > 1 ? twoWords(r.at(-2), word).map(s => ({ ...s, span: last }))
      : (before?.readings ?? []).flatMap(b => twoWords(b.at(-1), word)).map(s => ({ ...s, span: both }))
  })
  if (!two.length || (hard && !soft)) return { ...last, readable: true, sounds: one }
  const small = last.readings.some(r => LIGHT.has(r.at(-1)))
  // A weighty last word may carry the rhyme even if the meter says otherwise: "swallowing a dish"
  if (!small) return { ...last, readable: true, sounds: [...one, ...two] }
  return { ...two[0].span, readable: true, sounds: hard === soft || verse ? [...two, ...one] : two }
}

// How two line endings rhyme, over every way they can sound
export const rhymes = (a, b) => a.sounds.flatMap(x => b.sounds.flatMap(y =>
  x.key === y.key || (x.rhyme && x.rhyme === y.rhyme)
    ? [{ same: x.key === y.key, homophone: x.onset === y.onset, a: x.span, b: y.span }] : []))

// The same sounds after the vowel, like "faith" / "death"
const close = s => s.rhyme?.match(/^\S+ (.+)$/)?.[1]
export const nearly = (a, b) => a.sounds.some(x => close(x) && b.sounds.some(y => close(y) === close(x)))

// Words that look like they rhyme but don't sound it: "cough" / "bough"
const tail = word => word.match(/[aeiouy]+[^aeiouy]+e?$|[aeiouy]+$/)?.[0]
export const looksAlike = (a, b) => {
  const [x, y] = [a, b].map(end => tail(end.text.toLowerCase().split(" ").at(-1)))
  return x !== undefined && x.length > 1 && x === y
}
