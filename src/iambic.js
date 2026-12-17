import { isVowel, prons, stress } from "./pronounce.js"

// Small words that verse often says softly, as in "to feed upon rabbits"
// Two-syllable words whose stress moves to suit the beat, as in "the unknown land" / "a land unknown"
const SHIFTING = ("almost antique complete divine extreme foregone outright serene sincere sometime sometimes somewhat supreme therefore thereby twofold unborn " +
  "unkind unknown unseen unswept unused outworn methinks upright whereby wherefore wherein besides forlorn obscure profound remote secure").split(" ")
export const SOFT_WORDS = new Set([...SHIFTING, ...("about above across after again against along among any around because before behind being below " +
  "beneath beside between beyond every having into many never only other over under until unto upon very within without").split(" ")])

// Older verse runs neighboring vowels together ("cruel", "being") and shortens "heaven" to "heav'n"
const FULL_ED = new Set("blessed winged unstained despised confined enraged engraved forked cursed buried deceased confounded washed wiped bemoaned enclasped fixed refreshed scythed soothed".split(" "))
const run = new Map()
export const verseProns = word => {
  const full = prons(word), key = word
  if (run.get(key)?.full !== full) {
    const short = full.flatMap(p => p.flatMap((s, i) => {
      const drop = [...p.slice(0, i), ...p.slice(i + 1)]
      if (i > 0 && s.endsWith("0") && isVowel(p[i - 1])) return [drop]
      if (/^(AH|IH)0$/.test(s) && p[i - 1] === "V" && p[i + 1] === "N" && i === p.length - 2) return [drop]
      // "lov'st", "giv'th"
      if (s === "AH0" && /(est|eth)$/.test(word) && i === p.length - (word.endsWith("est") ? 3 : 2)) return [drop]
      return []
    }))
    if (word.startsWith("spirit")) short.push(...full.map(p => p.filter((s, i) => i !== p.indexOf("IH0"))))
    // Endings that are still sometimes said in full
    if (FULL_ED.has(word)) short.push(...full.map(p => [...p.slice(0, -1), "AH0", "D"]))
    run.set(key, { full, all: [...full, ...short] })
  }
  return run.get(key).all
}

// Words that melt into a vowel after them: "th' expense", "man' a day"
const melts = (pron, next) => next && isVowel(next[0]) && pron.length > 0 &&
  (/^(AH|IY|IH|UW|OW)0$/.test(pron.at(-1)) || (pron.length < 3 && /^(DH|T|W|Y|HH|SH)$/.test(pron[0]) && /^(AH|IY|IH|UW|EY)\d$/.test(pron[1])))

// Reads words as iambic verse of `feet` da-DUMs. Any one-syllable word can fall anywhere.
// The main stress of a longer word has to land on a beat, except that:
//   - a line, or a phrase after a pause, can open DUM-da ("Feeding the ...")
//   - a line can turn one other foot around
//   - small words like "upon" can be said softly
// Returns null if it fits, or { at, kind }: the word where it goes wrong, and how
export const iambicProblem = (words, { feet, loose, soft }) => {
  const size = feet * 2 + (soft ? 1 : 0), seen = new Set()
  let furthest = 0, shortest = Infinity, longest = 0
  // pos: syllables so far (strict), or beats so far with `gap` weak syllables since (loose)
  const strict = (at, pos, turned, total) => {
    const key = `${at},${pos},${turned}`
    if (seen.has(key)) return false
    seen.add(key)
    if (at === words.length) return pos === size
    furthest = Math.max(furthest, at)
    return options(words, at).some(({ stresses, name }) => {
      const now = pos + stresses.length
      if (now > size) return false
      let turn = turned
      for (let k = 0; k < stresses.length; k++) {
        const beat = (pos + k) % 2 === 1 && pos + k < feet * 2
        if (stresses[k] !== "/" || stresses.length === 1 || beat || SOFT_WORDS.has(name)) continue
        if (stresses[k + 1] !== "x" || pos + k >= feet * 2 - 1) return false
        const opens = pos + k === 0 || (k === 0 && words[at].pause)
        if (!opens && turn) return false
        turn = turn || !opens
      }
      return strict(at + 1, now, turn, total)
    })
  }
  const free = (at, beats, gap) => {
    const key = `${at},${beats},${gap}`
    if (seen.has(key)) return false
    seen.add(key)
    if (at === words.length) return beats === feet && gap === (soft ? 1 : 0)
    furthest = Math.max(furthest, at)
    return options(words, at).some(({ stresses, name }) => {
      const walk = (k, b, g) => {
        if (k === stresses.length) return free(at + 1, b, g)
        const strong = stresses[k] === "/" && stresses.length > 1 && !SOFT_WORDS.has(name)
        // A beat needs a weak syllable since the last one, unless it opens the line
        if ((g > 0 || b === 0) && b < feet && walk(k + 1, b + 1, 0)) return true
        return (!strong || (at === 0 && k === 0)) && g < 2 && walk(k + 1, b, g + 1)
      }
      return walk(0, beats, gap)
    })
  }
  if (loose ? free(0, 0, 0) : strict(0, 0, false)) return null
  // Say whether it's the wrong length, or the stress
  let min = 0, max = 0, over = -1
  words.forEach((w, i) => {
    const sizes = options(words, i).map(o => o.stresses.length)
    min += Math.min(...sizes); max += Math.max(...sizes)
    if (over < 0 && min > (loose ? feet * 3 + 1 : size)) over = i
  })
  if (max < (loose ? feet * 2 - 1 : size)) return { at: words.length, kind: "short" }
  if (over >= 0) return { at: over, kind: "long" }
  return { at: furthest, kind: "breaks" }
}

// Each way to say a word where it stands: its stresses, and its name
const options = (words, at) => {
  const next = words[at + 1]?.readings.flatMap(r => prons(r[0])).find(p => p.length)
  const found = new Map()
  for (const reading of words[at].readings) {
    let said = [""]
    reading.forEach((w, i) => {
      const last = i === reading.length - 1
      said = said.flatMap(before => verseProns(w).flatMap(pron => {
        const s = pron.length ? stress(pron) : "", melted = last && melts(pron, next) ? [before + s.slice(0, -1)] : []
        // One-syllable words inside a longer reading are still free to fall anywhere
        return [before + s, ...melted]
      }))
    })
    for (const s of said) found.set(s, { stresses: s, name: reading.length === 1 ? reading[0] : "" })
  }
  return [...found.values()]
}
