// Letter games look at spelling, not sound. Accents don't count: "é" is an e
const plain = text => text.normalize("NFD").toLowerCase()
export const lettersIn = text => plain(text).match(/[a-z]/g) ?? []
const ALPHABET = [..."abcdefghijklmnopqrstuvwxyz"]
const VOWELS = new Set("aeiou")

const written = line => line.words.length > 0 && !line.empty
const wordsOf = (lines, text) => lines.filter(written).flatMap(line => line.words.map(w => ({ ...w, letters: lettersIn(text.slice(w.start, w.end)) })))

// The letter each line should start with. An alphabet poem that skips one, like J in older ones,
// carries on from the letter it used
export const initials = (form, lines, text) => {
  if (form.starts === "word") return lettersIn(form.word ?? "")
  let next = 0
  return Array.from({ length: Math.max(form.lines, lines.length) }, (_, i) => {
    const want = ALPHABET[next], line = lines[i], got = line && written(line) && lettersIn(text.slice(line.start, line.end))[0]
    const jump = got ? ALPHABET.indexOf(got) : -1
    next = jump > next && jump < next + 3 ? jump + 1 : next + 1
    return want
  })
}
export const wrongStarts = (form, lines, text) => {
  const want = initials(form, lines, text)
  return lines.flatMap((line, i) => {
    if (!written(line)) return []
    const letter = want[i], first = line.words[0]
    return lettersIn(text.slice(line.start, line.end))[0] === letter ? [] : [{ first, n: i + 1, letter: letter?.toUpperCase() }]
  })
}

// The letters a poem has to do without
const banned = (form, lines, text) => {
  if (form.avoids === "word") return new Set(lettersIn(form.word ?? ""))
  // The vowel used most is the one to keep. Y is free
  const used = wordsOf(lines, text).flatMap(w => w.letters).filter(l => VOWELS.has(l))
  const count = v => used.filter(u => u === v).length
  const keep = [...VOWELS].reduce((a, b) => count(b) > count(a) ? b : a)
  return new Set([...VOWELS].filter(v => v !== keep))
}
export const strayLetters = (form, lines, text) => {
  const no = banned(form, lines, text)
  return wordsOf(lines, text).flatMap(word => {
    const found = [...new Set(word.letters.filter(l => no.has(l)))]
    return found.length ? [{ word, letters: found.map(l => l.toUpperCase()).join(", ") }] : []
  })
}

export const unused = (lines, text) => {
  const used = new Set(wordsOf(lines, text).flatMap(w => w.letters))
  return ALPHABET.filter(l => !used.has(l)).map(l => l.toUpperCase())
}
