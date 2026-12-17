import { isVowel, listedWord, readProjectWords, SOUNDS } from "./pronounce.js"

const fail = (call, message) => { throw new Error(`poetry-linting-rules: ${call}: ${message}`) }
const lookUp = (word, call) => listedWord(word.toLowerCase().replaceAll("’", "'"))[0] ??
  fail(call, `"${word}" isn't a word we know. Try another word that sounds like it.`)

// Gives a pronunciation its main stress if it has none, like "the"
const stressed = pron => pron.some(s => s.endsWith("1")) ? pron
  : pron.map((s, i) => i === pron.findIndex(isVowel) ? s.replace(/\d/, "1") : s)

// Said like these words run together: like("cube control"). The first word gets the main
// stress, unless another is in capitals: like("super BASE")
export const like = text => {
  const call = `like(${JSON.stringify(text)})`
  const words = typeof text === "string" ? text.trim().split(/\s+/) : []
  if (!words[0]) fail(call, "needs some words, like \"cube control\"")
  const loud = words.flatMap((w, i) => w.length > 1 && w === w.toUpperCase() && w !== w.toLowerCase() ? [i] : [])
  if (loud.length > 1 && loud.length < words.length) fail(call, "put only one word in capitals, for the main stress")
  const main = loud.length === 1 ? loud[0] : 0
  return words.flatMap((word, i) => {
    const pron = lookUp(word, call)
    return i === main ? stressed(pron) : pron.map(s => s.replace("1", "2"))
  }).join(" ")
}

const STARTS = {
  "": "", b: "B", bl: "B L", br: "B R", ch: "CH", d: "D", dr: "D R", f: "F", fl: "F L", fr: "F R",
  g: "G", gl: "G L", gr: "G R", h: "HH", j: "JH", k: "K", kl: "K L", kr: "K R", kw: "K W", l: "L", m: "M", n: "N",
  p: "P", pl: "P L", pr: "P R", r: "R", s: "S", sh: "SH", shr: "SH R", sk: "S K", skr: "S K R", skw: "S K W",
  sl: "S L", sm: "S M", sn: "S N", sp: "S P", spl: "S P L", spr: "S P R", st: "S T", str: "S T R", sv: "S V", sw: "S W",
  t: "T", th: "TH", thr: "TH R", tr: "T R", tw: "T W", v: "V", w: "W", y: "Y", z: "Z", zh: "ZH",
}

// Rhymes with a word, after a different start: rhymes("nod", { start: "z" })
export const rhymes = (word, { start } = {}) => {
  const call = `rhymes(${JSON.stringify(word)}, { start: ${JSON.stringify(start)} })`
  if (typeof word !== "string" || !word || /\s/.test(word)) fail(call, "needs one word to rhyme with")
  if (typeof start !== "string" || !Object.hasOwn(STARTS, start))
    fail(call, `start must be one of these sounds: ${Object.keys(STARTS).filter(Boolean).join(", ")}, or "" for none`)
  const pron = stressed(lookUp(word, call))
  return [STARTS[start], ...pron.slice(pron.findLastIndex(s => s.endsWith("1")))].filter(Boolean).join(" ")
}

// Exact sounds, for when nothing else fits: sounds("D", "IY1", "N", "OW0")
export const sounds = (...codes) => {
  for (const code of codes) if (!SOUNDS.has(code)) fail("sounds()", `"${code}" isn't a sound code`)
  return codes.join(" ")
}

// An ESLint config that teaches the rules your words: { name: pronunciation, or a list of them }
export const defineWords = words => {
  const isObject = words !== null && typeof words === "object" && !Array.isArray(words)
  const settings = isObject ? Object.fromEntries(Object.entries(words).map(([name, said]) =>
    [name, Array.isArray(said) ? said.join(" | ") : said])) : words
  readProjectWords(settings, "defineWords")
  return { name: "poetry/words", settings: { poetry: { words: settings } } }
}
