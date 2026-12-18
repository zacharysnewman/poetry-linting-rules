import { examples } from "./poems.js"
import { RULES, rulesFor } from "./house.js"

const $ = id => document.getElementById(id)
const make = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e }
const button = (text, onclick, className = "") => make("button", { type: "button", textContent: text, onclick, className })
const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`

// form: [its lines to start with, name, what to call several, about, and for any-length forms, what to add]
const FORMS = {
  limerick: [5, "Limerick", "limericks", "Five bouncy lines. Long stitches get the beat, and lines with the same letter rhyme."],
  clerihew: [4, "Clerihew", "clerihews", "Four lines poking fun at someone famous, with any rhythm you like. Their name goes in line 1."],
  doubleDactyl: [8, "Double dactyl", "double dactyls", "Start with nonsense, like higgledy-piggledy, then a name. Every line gallops DUM-da-da DUM-da-da, but lines 4 and 8 stop short and rhyme. One line, often the sixth, is a single six-syllable word."],
  haiku: [3, "Haiku", "haiku", "Three lines of 5, 7 and 5 syllables. Include a season, and two images with a pause between them."],
  senryu: [3, "Senryu", "senryu", "Three lines of 5, 7 and 5 syllables, like a haiku, but about people instead of nature."],
  tanka: [5, "Tanka", "tanka", "Five lines of 5, 7, 5, 7 and 7 syllables, with a turn around the middle."],
  cinquain: [5, "Cinquain", "cinquains", "Five lines that swell and shrink: 2, 4, 6, 8, then 2 syllables."],
  lune: [3, "Lune", "lunes", "A pocket-sized poem of 5, 3 and 5 syllables."],
  fib: [6, "Fib", "fibs", "Each line adds up the two before it: 1, 1, 2, 3, 5, 8 syllables."],
  nonet: [9, "Nonet", "nonets", "Nine syllables, then eight, then seven, all the way down to one."],
  etheree: [10, "Etheree", "etherees", "One syllable, then two, then three, growing to ten."],
  shakespeareanSonnet: [14, "Shakespearean", "Shakespearean sonnets", "Three verses of four lines, then two that rhyme. The thought turns at line 9 or in the last two lines. Each line goes da-DUM five times."],
  petrarchanSonnet: [14, "Petrarchan", "Petrarchan sonnets", "Eight lines set out a thought, and line 9 turns it. The last six can rhyme a few ways, so the letters shift to match yours."],
  spenserianSonnet: [14, "Spenserian", "Spenserian sonnets", "Like Shakespeare’s, but each verse passes a rhyme along to the next. The last two lines turn or sum up the thought."],
  ballad: [4, "Ballad", "ballads", "Storytelling verses that swing between four beats and three. Only lines 2 and 4 of each have to rhyme.", "verse"],
  rubaiyat: [4, "Rubaiyat", "rubaiyat", "Four-line verses where the third line wanders off from the rhyme.", "verse"],
  heroicCouplets: [4, "Heroic couplets", "heroic couplets", "Pairs of rhyming lines, as many as you like. Each line goes da-DUM five times.", "couplet"],
  terzaRima: [4, "Terza rima", "terza rima", "Threes that lock together: the middle line of each sets up the next. Finish on one line or two.", "three"],
  ottavaRima: [8, "Ottava rima", "ottava rima", "Eight-line verses: six lines trading two rhymes, then a couplet that’s good for a joke.", "verse"],
  rhymeRoyal: [7, "Rhyme royal", "rhyme royal", "Seven-line verses, rhymed ABABBCC.", "verse"],
  triolet: [8, "Triolet", "triolets", "Eight short lines, and you only write five. Line 1 comes back twice, and line 2 ends the poem."],
  rondeau: [15, "Rondeau", "rondeaus", "Two rhymes all the way through. The opening words of line 1 come back on their own, twice."],
  villanelle: [19, "Villanelle", "villanelles", "Lines 1 and 3 take turns coming back, then meet at the end."],
  pantoum: [8, "Pantoum", "pantoums", "Lines 2 and 4 of each verse come back as lines 1 and 3 of the next. Many end on the line they began with.", "verse"],
  ghazal: [10, "Ghazal", "ghazals", "At least five couplets, each complete on its own. Lines 1 and 2, then every second line, end on the same words, with a rhyme just before them.", "couplet"],
  sestina: [39, "Sestina", "sestinas", "No rhymes. Six words take turns ending the lines, in a new order each verse, and the last three lines have two each."],
  acrostic: [4, "Acrostic", "acrostics", "The first letters of the lines spell a word or a name, from top to bottom."],
  abecedarian: [26, "Abecedarian", "abecedarians", "Twenty-six lines, starting with A, then B, all the way to Z."],
  lipogram: [4, "Lipogram", "lipograms", "Never use the letter you choose. E is the classic, and the hardest.", "line"],
  univocalic: [4, "Univocalic", "univocalics", "Use only one vowel all the way through. Y is free.", "line"],
  pangram: [4, "Pangram", "pangrams", "Use every letter of the alphabet at least once. Some of the real ones did it by luck.", "line"],
}
const FAMILIES = {
  "Light verse": ["limerick", "clerihew", "doubleDactyl"],
  "By syllable": ["haiku", "senryu", "tanka", "cinquain", "lune", "fib", "nonet", "etheree"],
  "Sonnets": ["shakespeareanSonnet", "petrarchanSonnet", "spenserianSonnet"],
  "Verses": ["ballad", "rubaiyat", "heroicCouplets", "terzaRima", "ottavaRima", "rhymeRoyal"],
  "Refrains": ["triolet", "rondeau", "villanelle", "pantoum", "ghazal", "sestina"],
  "Letter games": ["acrostic", "abecedarian", "lipogram", "univocalic", "pangram"],
}
// Forms that start from a word or letter of your own: [label, what to do if it's missing]
const ASKS = { acrostic: ["Spell out", "Choose a word to spell out."], lipogram: ["Leave out", "Choose a letter to leave out."] }
const formName = (form, word) => word ? `${FORMS[form][1]} ${form === "acrostic" ? "on" : "without"} ${word.trim().toUpperCase()}` : form.endsWith("Sonnet") ? `${FORMS[form][1]} sonnet` : FORMS[form][1]
// How many lines each "Add a verse" adds
const STEP = { ballad: 4, rubaiyat: 4, heroicCouplets: 2, terzaRima: 3, ottavaRima: 8, rhymeRoyal: 7, pantoum: 4, ghazal: 2, lipogram: 1, univocalic: 1, pangram: 1 }
// Where the verses start in forms of a set length, for copying and reading
const VERSES = { doubleDactyl: [4], shakespeareanSonnet: [4, 8, 12], petrarchanSonnet: [8], spenserianSonnet: [4, 8, 12], rondeau: [5, 9], villanelle: [3, 6, 9, 12, 15], sestina: [6, 12, 18, 24, 30, 36] }
// Why a form has no real poems to show
const NONE = { doubleDactyl: "This one was invented in 1951, so there are none in the public domain yet." }
const RHYMED = form => !["By syllable", "Letter games"].some(f => FAMILIES[f].includes(form))
const STARTS = ["b","bl","br","ch","d","dr","f","fl","fr","g","gl","gr","h","j","k","kl","kr","kw","l","m","n","p","pl","pr","r","s","sh","shr","sk","skr","skw","sl","sm","sn","sp","spl","spr","st","str","sw","t","th","thr","tr","tw","v","w","y","z"]

// ---- State, kept in this browser as you type
const KEY = "poems-rule" // from the app's first name; changing it would lose people's drafts
// A poem by someone else keeps its credit, even once it's been changed
const fromExample = ({ title, author, year, source, word, lines }) => ({ title, ...(word ? { word } : {}), lines: lines.filter(Boolean), credit: { title, author, year, source, lines: lines.filter(Boolean) } })
const starter = fromExample(examples.limerick[0])
let state = { form: "limerick", drafts: { limerick: starter }, rules: {}, words: {} }
const stored = () => { try { return JSON.parse(localStorage.getItem(KEY)) } catch { return null } }
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(state)) } catch {} }
// The real poem a draft started as, if it did
const realOf = (form, credit) => credit && examples[form]?.find(p => p.title === credit.title && p.author === credit.author)
// Each form opens with a real poem, if we have one, until it's cleared or written over
const draft = () => state.drafts[state.form] ??= examples[state.form] ? fromExample(examples[state.form][0]) : { title: "", lines: [] }
const wordLength = () => (draft().word ?? "").normalize("NFD").match(/[a-z]/gi)?.length ?? 0
// The fewest lines an any-length form can shrink to, if not what it starts with
const FEWEST = { heroicCouplets: 2, lipogram: 1, univocalic: 1, pangram: 1 }
// Any-length forms show whole verses: as many as were asked for, or as what's written needs
const size = () => {
  const start = FORMS[state.form][0], step = STEP[state.form], filled = draft().lines.findLastIndex(l => l.trim()) + 1
  if (state.form === "acrostic") return Math.max(wordLength() || start, filled)
  if (!step) return start
  // Terza rima has a line after its threes, or two
  const base = state.form === "terzaRima" ? filled > start && filled % step === 2 ? 2 : 1 : 0
  return Math.max(FEWEST[state.form] ?? start, draft().rows ?? start, Math.ceil((filled - base) / step) * step + base)
}

// ---- Writing
// `at` is the line the rhyme basket adds to, and `on` the one last written in, or -1 for none yet
let partners = null, tools, at = 0, on = -1, typing = -1, timer, teaching = null, undo = null, wasDone = null
const rows = []

const say = (text, action, run) => {
  $("say").replaceChildren(text, ...(action ? [" ", button(action, () => { $("say").textContent = ""; run() }, "plain")] : []))
}
const STARTED = "A real one to start you off. Clear it to write your own."
const drawForms = () => {
  const family = Object.keys(FAMILIES).find(f => FAMILIES[f].includes(state.form))
  $("families").replaceChildren(...Object.keys(FAMILIES).map(f => {
    const b = button(f, () => { state.form = (state.last ??= {})[f] ?? FAMILIES[f][0]; open() }); b.ariaPressed = f === family; return b
  }))
  ;(state.last ??= {})[family] = state.form
  $("forms").replaceChildren(...FAMILIES[family].map(f => {
    const b = button(FORMS[f][1], () => { state.form = f; open() }); b.ariaPressed = f === state.form; return b
  }))
  for (const row of ["families", "forms"]) $(row).querySelector("[aria-pressed=true]").scrollIntoView({ block: "nearest", inline: "center" })
  $("about").textContent = FORMS[state.form][3]
}
const open = () => {
  at = 0; on = -1; typing = -1; teaching = null; wasDone = null; rows.length = 0
  drawForms(); drawRules()
  if (!state.drafts[state.form] && tools) say(examples[state.form] ? STARTED : "")
  $("title").value = draft().title
  const asks = ASKS[state.form]
  $("ask").hidden = !asks
  if (asks) { $("ask-label").textContent = asks[0]; if ($("key") !== document.activeElement) $("key").value = draft().word ?? "" }
  const count = size(), more = FORMS[state.form][4]
  $("grow").hidden = !more; $("grow").textContent = `Add a ${more}`
  $("lines").replaceChildren(...Array.from({ length: count }, (_, i) => {
    const under = make("div", { ariaHidden: "true" }), pen = make("textarea", { id: `line-${i}`, rows: 1, value: draft().lines[i] ?? "", spellcheck: true,
      ariaLabel: `Line ${i + 1}`, enterKeyHint: i < count - 1 || more ? "next" : "done" })
    const knit = make("div", { className: "knit" }), notes = make("div")
    pen.setAttribute("aria-describedby", `notes-${i}`); notes.id = `notes-${i}`
    pen.onfocus = () => { at = on = i; drawTrim(); if (tools) suggest() }
    pen.onblur = e => {
      if (typing === i) typing = -1
      // A line past the end of an acrostic's word goes once it's empty
      if (state.form === "acrostic" && rows.length > size()) while (rows.length > size()) { rows.pop().pen.closest(".line").remove(); draft().lines.length = rows.length }
      // Checking redraws the notes, so not while moving to a button in one
      if (!e.relatedTarget?.closest?.(".line button")) check()
    }
    pen.onkeydown = e => {
      if (e.isComposing) return
      const go = (to, end) => { const p = rows[to]?.pen; if (!p) return; e.preventDefault(); p.focus(); const c = end ? p.value.length : 0; p.setSelectionRange(c, c) }
      if (e.key === "Enter") { e.preventDefault(); if (i < count - 1) go(i + 1, true); else if (more && pen.value.trim()) addVerse(); else pen.blur() }
      if (e.key === "Backspace" && !pen.value) go(i - 1, true)
      if (e.key === "ArrowDown" && pen.selectionStart === pen.value.length) go(i + 1, true)
      if (e.key === "ArrowUp" && pen.selectionStart === 0) go(i - 1, true)
    }
    pen.onpaste = e => {
      const lines = e.clipboardData.getData("text").trim().split(/\r?\n/).map(l => l.trim()).filter(Boolean)
      if (lines.length < 2) return
      e.preventDefault(); remember("Pasted")
      const all = rows.map(r => r.pen.value); all.splice(i, lines.length, ...lines)
      draft().lines = more ? all : all.slice(0, count); open()
    }
    pen.oninput = () => {
      if (pen.value.includes("\n")) pen.value = pen.value.replace(/\s*\n\s*/g, " ")
      typing = i; clearTimeout(timer); timer = setTimeout(() => { typing = -1; check() }, 1400)
      changed()
    }
    rows.push({ pen, under, knit, notes })
    const letter = make("b", RHYMED(state.form) ? { title: "Lines with the same letter rhyme" } : {})
    rows[i].letter = letter
    return make("div", { className: "line" }, letter, make("div", {}, make("div", { className: "pen" }, under, pen), knit, notes))
  }))
  drawTrim(); changed(); if (tools) suggest()
  drawShelf()
}
const addVerse = () => {
  const at = rows.length; draft().rows = at + STEP[state.form]; open(); rows[at].pen.focus()
}
// The verse last written in, or else the last one: [its first line, the line after it]. Null if there's none to spare
const spare = () => {
  const step = STEP[state.form], count = rows.length
  if (!step || count - step < (FEWEST[state.form] ?? FORMS[state.form][0])) return null
  const from = on < 0 ? count : Math.floor(on / step) * step
  return from + step > count ? [count - step, count] : [from, from + step]
}
const span = (from, to) => to - from === 1 ? `line ${to}` : `lines ${from + 1}–${to}`
const drawTrim = () => {
  const cut = spare()
  $("trim").hidden = !cut
  if (cut) $("trim").textContent = `Remove ${span(...cut)}`
}
const removeLines = (from, to) => {
  remember(`Removed ${span(from, to)}`)
  const d = draft(), left = rows.length - (to - from)
  d.lines = rows.map(r => r.pen.value).toSpliced(from, to - from)
  if (STEP[state.form]) d.rows = left
  open()
}
$("trim").onclick = () => {
  const before = $("more").getBoundingClientRect().top
  removeLines(...spare())
  // Keeps a keyboard's place, without opening a phone's
  ;($("trim").hidden ? $("grow") : $("trim")).focus({ preventScroll: true })
  // The lines above are gone, so hold the buttons and Undo still
  scrollBy({ top: $("more").getBoundingClientRect().top - before, behavior: "instant" })
}
$("grow").onclick = addVerse
$("key").oninput = () => { draft().word = $("key").value; if (state.form === "acrostic") open(); else { keep(); check() } }
$("key").onkeydown = e => { if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); rows[0].pen.focus() } }
const grow = () => [$("title"), ...rows.map(r => r.pen)].forEach(pen => { pen.style.height = "auto"; pen.style.height = `${pen.scrollHeight}px` })
const changed = () => {
  const d = draft(), lines = rows.map(r => r.pen.value)
  // An empty page someone chose stays empty
  d.cleared = !lines.some(l => l.trim()) && Boolean(examples[state.form])
  d.lines = lines; d.title = $("title").value
  if (d.credit && !lines.some(l => l.trim())) delete d.credit
  grow(); drawCredit(); keep(); check()
}
const creditText = ({ credit: c, lines }) => c ? `${lines.join("\n").trim() === c.lines.join("\n") ? "" : `After “${c.title}” `}by ${c.author}, ${c.year}` : ""
const drawCredit = () => {
  const c = draft().credit
  $("credit").replaceChildren(...(c ? [creditText(draft()), ". ", make("a", { href: c.source, target: "_blank", rel: "noopener", textContent: "Source" })] : []))
}
$("title").onkeydown = e => { if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); rows[0].pen.focus() } }
$("title").oninput = () => { $("title").value = $("title").value.replace(/\s*\n\s*/g, " "); grow(); draft().title = $("title").value; keep() }

// ---- Checking
const off = () => {
  const o = Object.fromEntries(rulesFor(state.form).map(r => [r.id, !isOn(r.id)]))
  for (const k of ["numbers", "decimals", "percentages", "money", "times"]) o[`spell-out-${k}`] = o.numbers
  return o
}
const WORDING = {
  unknown: (d, t) => `“${t}” isn’t in the dictionary.`, few: d => `${plural(d.expected - d.count, "more syllable")} to go.`,
  many: d => `${plural(d.count - d.expected, "syllable")} too many.`,
  breaks: (d, t, w) => `The beat trips at “${w}”. Aim for ${d.expected}.`, short: d => `A little more to go. Aim for ${d.expected}.`,
  long: (d, t, w) => `It runs on at “${w}”. Aim for ${d.expected}.`,
  rhyme: d => `“${d.a}” doesn’t rhyme with “${d.b}”.`, repeat: d => `“${d.a}” is rhymed with itself in line ${d.first}.`,
  eye: d => `“${d.a}” and “${d.b}” look alike, but don’t rhyme.`,
  oldRhyme: d => `“${d.a}” and “${d.b}” rhymed in older poems, but they don’t now.`, old: (d, t) => `“${t}” is an old word.`,
  homophone: d => `“${d.a}” and “${d.b}” sound the same where they rhyme. Try a new first sound.`,
  starts: d => `Start this line with ${d.letter}.`, extra: () => "This line is one too many.", has: (d, t) => `“${t}” has ${d.letters}.`,
  line: d => `Line ${d.from} comes back here.`, opening: d => `Use just the first few words of line ${d.from} here.`,
  ending: d => `This line should end with “${d.words}”.`, none: () => "End the first two lines on the same words.",
  closingEnd: () => "End this line on one of the six words.", closingInside: () => "Fit another of the six words inside this line.",
  mixed: d => `“${d.a}” rhymes with “${d.b}” in line ${d.first}, but lines with different letters should sound different.`,
  uneven: d => `This line has ${plural(d.count, "syllable")}. Lines like it have ${d.usual}.`,
  name: () => "Name someone here, with a capital.", poet: () => "Name the poet in the last couplet, with a capital.",
  subject: () => "Name who or what it’s about here, with a capital.",
  circle: d => `Line ${d.from} comes back here to end the poem.`, offbeat: (d, t, w) => `The beat trips at “${w}”. Aim for ${d.expected}.`,
  closing: d => `The last three lines still need ${d.words.split(", ").map(w => `“${w}”`).join(", ")}.`,
  spell: (d, t) => `Write “${t}” in words?`, choose: (d, t) => `Write “${t}” in words?`,
}
// Matters of taste. Their notes are gold, and the poem can be finished with them. Every other note is red
const TASTE = new Set(["repeat", "homophone", "eye", "oldRhyme", "old", "uneven", "circle", "offbeat", "poet"])
const WHOLE = ["few", "many", "short", "breaks", "long", "line", "opening", "closing", "closingInside", "uneven", "name", "subject", "poet", "circle", "offbeat"]

// The rules work in lowercase; show words the way they were written
const written = (word, lines) => word && (lines.join("\n").match(new RegExp(`(?<![\\p{L}'’])${word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/'/g, "['’]").replace(/ /g, "[^\\p{L}\\n]+")}(?![\\p{L}'’])`, "iu"))?.[0] ?? word)

// Notes that appear mid-press would move a button out from under the finger, so they wait for it to lift
let pressing = false, waiting = false
const release = () => { pressing = false; if (waiting) { waiting = false; check() } }
addEventListener("mousedown", () => { pressing = true }, true)
addEventListener("mouseup", () => setTimeout(release), true)
addEventListener("click", () => { pressing = false; setTimeout(release) }, true)
for (const gone of ["dragend", "blur"]) addEventListener(gone, e => { if (e.target === window || gone === "dragend") release() }, true)

const check = () => {
  if (pressing) { waiting = true; return }
  if (!tools) { rows.forEach(r => r.knit.replaceChildren()); return }
  const lines = rows.map(r => r.pen.value)
  const { problems, progress, missing, groups, endWords, cues, letters, unused, wantsWord, starts } = tools.lint(state.form, lines, { words: state.words, off: off(), lastLineMayRepeat: state.form === "limerick" && isOn("lear"), thirdLine: isOn("third-line"), word: draft().word, real: realOf(state.form, draft().credit) })
  rows.forEach((row, i) => {
    const text = lines[i], here = document.activeElement === row.pen
    let mine = problems.filter(p => p.line === i)
    // Don't nag about a line or word that's still being typed
    if (here) mine = mine.filter(p => !["few", "short", "uneven"].includes(p.kind))
    if (typing === i) mine = mine.filter(p => p.end < text.trimEnd().length || /\s$/.test(text) && p.kind === "unknown")
    // Notes on the line being written stay gold until it's left
    mine = mine.map(p => ({ ...p, gold: here || TASTE.has(p.kind) }))
    paint(row, text, mine); stitches(row, progress[i], i); bringBack(row, cues[i], text, i)
    note(row, mine, text, i, lines)
  })
  // Letter the rhyme scheme in order: A, B, C... A line with no partner gets none in these forms
  const seen = [], marks = groups ?? (endWords || null), alone = g => g === -1 || ["ghazal", "doubleDactyl"].includes(state.form) && marks.filter(x => x === g).length < 2
  rows.forEach((row, i) => {
    const letter = marks && !alone(marks[i])
    if (letter && !seen.includes(marks[i])) seen.push(marks[i])
    // A rondeau's refrain stands outside its rhymes
    const refrain = state.form === "rondeau" && (i === 8 || i === 14)
    if (letters) {
      row.letter.textContent = letters[i] ?? ""
      row.letter.title = letters[i] ? `Start this line with ${letters[i]}` : ""
      return
    }
    row.letter.textContent = refrain ? "R" : letter ? String.fromCharCode(65 + seen.indexOf(marks[i]) % 26) : ""
    row.letter.title = refrain ? "The refrain" : !letter ? "" : endWords ? "Lines with the same letter end on the same word" : "Lines with the same letter rhyme"
    row.letter.parentElement.classList.toggle("gap", starts[i] && state.form !== "heroicCouplets")
  })
  partners = groups
  const written = lines.slice(0, lines.findLastIndex(l => l.trim()) + 1), holds = written.every((l, i) => l.trim() && progress[i].done)
  const ask = ASKS[state.form] && !wordLength() ? ASKS[state.form][1] : ""
  $("left").textContent = ask || (!written.length ? "" : unused.length ? `Still to use: ${unused.join(", ")}` : wantsWord ? "One line still needs to be a single six-syllable word." : STEP[state.form] && missing > 0 ? `${plural(missing, "more line")} to finish.` : "")
  finish(written.length > 0 && !ask && !unused.length && !wantsWord && missing === 0 && holds && typing < 0 && !problems.some(p => !TASTE.has(p.kind)))
}
const paint = (row, text, mine) => {
  const parts = []; let done = 0
  // The whole-line notes have stitches of their own, so only words get a wavy line
  for (const p of mine.filter(p => !WHOLE.includes(p.kind)).sort((a, b) => a.start - b.start)) {
    if (p.start < done) continue
    parts.push(text.slice(done, p.start), make("mark", { textContent: text.slice(p.start, p.end), className: p.gold ? "meh" : "" })); done = p.end
  }
  row.under.replaceChildren(...parts, text.slice(done))
}
const stitches = (row, p, i) => {
  if (!p.stitches.length) { row.knit.replaceChildren(); return }
  const meter = p.stitches[0].strong !== undefined
  row.knit.innerHTML = p.stitches.map(s => `<i class="${s.state}${meter ? s.strong ? " strong" : " weak" : ""}"></i>`).join("")
  row.knit.append(make("span", { textContent: p.done ? "" : `${p.have} of ${p.want}` }))
  row.knit.role = "img"; row.knit.ariaLabel = p.done ? "All stitches in" : `${p.have} of ${p.want} syllables`
}
// Shows what a line should bring back while there's still room for it
const bringBack = (row, cue, text, i) => {
  const empty = !text.trim(), ends = cue && ["word", "ending"].includes(cue.kind), has = ends && cue.words.join(" ") === words(text).slice(-cue.words.length).join(" ")
  row.pen.placeholder = empty && cue?.text ? cue.text : i === 0 && !rows.some(r => r.pen.value) ? "Start here" : ""
  if (!cue || (!empty && (!ends || has) && cue.kind !== "closing")) return
  if (cue.text) row.knit.append(button(`Bring back line ${cue.from}`, () => { row.pen.value = cue.text; changed(); (rows[i + 1]?.pen ?? row.pen).focus() }, "back"))
  else row.knit.append(make("span", { textContent: cue.kind === "opening" ? `The first few words of line ${cue.from}` : cue.kind === "closing" ? `Two to a line. Still to fit in: ${cue.words.join(", ")}`
    : `Ends with “${cue.words.join(" ")}”` }))
}
const words = text => (text.toLowerCase().replaceAll("’", "'").match(/[\p{L}\p{N}']+/gu) ?? []).map(w => w.replace(/^'+|'+$/g, ""))
const note = (row, mine, text, i, lines) => {
  // Keep the open teaching box, so typing in it isn't interrupted
  if (teaching?.line === i && mine.some(p => p.kind === "unknown" && p.data.word === teaching.word)) return
  if (teaching?.line === i) teaching = null
  row.notes.replaceChildren(...mine.map(p => {
    const part = text.slice(p.start, p.end), box = make("div", { className: `note${p.gold ? " meh" : ""}` },
      make("span", { textContent: WORDING[p.kind]({ ...p.data, a: written(p.data.a, lines), b: written(p.data.b, lines) }, part, written(p.data.word, [text])) }))
    const swap = words => { row.pen.value = text.slice(0, p.start) + words + text.slice(p.end); changed(); row.pen.focus() }
    if (p.fixes.length) box.append(...p.fixes.map(f => button(["line", "circle"].includes(p.kind) ? `Use line ${p.data.from}` : f, () => swap(f))))
    if (["rhyme", "repeat", "homophone", "eye", "oldRhyme"].includes(p.kind)) box.append(button("Find a rhyme", () => {
      at = i; look(written(p.data.b, lines).split(" ").at(-1)); $("rh").scrollIntoView({ behavior: "smooth", block: "center" })
    }))
    if (p.kind === "extra" && state.form === "acrostic") box.append(button(`Remove line ${i + 1}`, () => removeLines(i, i + 1)))
    if (p.kind === "unknown") box.append(button("Teach it", () => teach(box, p.data.word, i)))
    return box
  }))
}
const finish = done => {
  if (done === wasDone) return
  $("done").classList.toggle("on", done)
  $("cheer").textContent = done ? ["It rules! Every line holds.", "All stitched up. It rules!", "Cast off! This one rules."][draft().lines.join().length % 3] : ""
  if (done) band()
  wasDone = done
}

// ---- Teaching it a word
const teach = (box, word, line) => {
  teaching = { word, line }
  const like = make("input", { id: "like", placeholder: "cube control", autocomplete: "off", autocapitalize: "off" })
  const start = make("select", { id: "start" }, make("option", { value: "", textContent: "no sound" }), ...STARTS.map(s => make("option", { value: s, textContent: s })))
  const rhyme = make("input", { id: "rhymes-with", placeholder: "nod", autocomplete: "off", autocapitalize: "off" })
  const out = make("p", { role: "status" }), ok = button("Teach it", () => {
    state.words = { ...state.words, [word]: said }; teaching = null; keep(); drawWords(); check(); saveWords(); say(`Got it. It knows “${word}” now.`)
  }, "main")
  let said = null
  const hear = run => {
    try { said = run(); out.textContent = `That makes ${plural((said.match(/\d/g) ?? []).length, "syllable")}.` }
    catch (e) { said = null; const w = e.message.match(/"([^"]+)" isn't a word/); out.textContent = w ? `It doesn’t know “${w[1]}” either. Try another word.` : "" }
    ok.disabled = !said; ok.style.opacity = said ? 1 : .5
  }
  like.oninput = () => { rhyme.value = ""; hear(() => tools.like(like.value)) }
  rhyme.oninput = start.onchange = () => { like.value = ""; hear(() => tools.rhymes(rhyme.value.trim(), { start: start.value })) }
  box.append(make("div", { className: "teach" },
    make("label", { htmlFor: "like", textContent: `“${word}” sounds like these words together` }), make("div", {}, like),
    make("label", { htmlFor: "rhymes-with", textContent: "Or it starts with a sound, then rhymes with a word" }), make("div", {}, start, rhyme), out,
    make("div", {}, ok, button("Never mind", () => { teaching = null; check() }, "plain"))))
  box.lastChild.querySelector("div").style.display = "flex"; hear(() => { throw Error("") }); like.focus()
}
const drawWords = () => {
  const names = Object.keys(state.words)
  $("none").hidden = names.length > 0
  $("words").replaceChildren(...names.map(w => make("li", {}, make("span", { textContent: w }), button("Forget", () => {
    const { [w]: _, ...rest } = state.words; state.words = rest; keep(); drawWords(); check(); saveWords() }, "plain"))))
}

// ---- Rhymes
const look = async word => {
  $("word").value = word
  if (!word) { $("found").replaceChildren(); return }
  if (!tools) return
  $("found").replaceChildren(make("p", { textContent: "Looking…" }))
  await tools.buildRhymes()
  if ($("word").value !== word) return
  const found = tools.findRhymes(word)
  const chips = list => list.map(r => button(r.word, () => place(r.word)))
  $("found").replaceChildren(...(found?.length ? [...chips(found.slice(0, 18)), ...(found.length > 18 ? [button("More", e => { e.target.remove(); $("found").append(...chips(found.slice(18, 90))) }, "plain")] : [])]
    : [make("p", { textContent: found ? `Nothing common rhymes with “${word}”. Try ending the line another way.` : `“${word}” isn’t in the dictionary.` })]))
}
const endWord = line => line?.match(/[\p{L}'’]+(?=[^\p{L}]*$)/u)?.[0]
// Offer rhymes for the line this one should match
const suggest = () => {
  const first = partners?.[at]
  const target = first < at ? endWord(rows[first].pen.value) : null
  if (target && target !== $("word").value) look(target)
}
const place = word => {
  const { pen } = rows[at], text = pen.value, last = endWord(text)
  const scheme = partners, bad = tools.lint(state.form, rows.map(r => r.pen.value), { words: state.words, word: draft().word, real: realOf(state.form, draft().credit) }).problems
    .some(p => p.line === at && ["rhyme", "repeat", "homophone", "eye", "oldRhyme"].includes(p.kind))
  const offered = scheme && last && tools.findRhymes($("word").value)?.some(r => r.word === last.toLowerCase())
  remember(`Added “${word}”`)
  // Swap a last word that doesn't work, or an earlier pick from the basket
  if (last && (bad || offered)) { const cut = text.lastIndexOf(last); pen.value = text.slice(0, cut) + word + text.slice(cut + last.length) }
  else pen.value = `${text.trimEnd()}${text.trim() ? " " : ""}${word}`
  changed()
  const box = pen.getBoundingClientRect()
  if (box.top < 0 || box.bottom > innerHeight) pen.scrollIntoView({ behavior: "smooth", block: "center" })
}
$("seek").onsubmit = e => { e.preventDefault(); look($("word").value.trim()) }

// ---- Buttons
// Poems keep just their lines; the gaps between verses are put back for reading and copying
const spaced = (form, lines) => {
  const step = form === "heroicCouplets" ? 0 : STEP[form]
  return lines.flatMap((l, i) => i && (step > 1 ? i % step === 0 : VERSES[form]?.includes(i)) ? ["", l] : [l])
}
const remember = what => {
  const form = state.form, before = structuredClone(draft())
  say(`${what}.`, "Undo", () => { state.form = form; state.drafts[form] = before; keep(); open() })
}
const load = d => { state.drafts[state.form] = d; keep(); open() }
$("example").onclick = () => $("shelf").scrollIntoView({ behavior: "smooth" })
$("clear").onclick = () => { remember("Cleared"); load({ title: "", lines: [] }); (ASKS[state.form] ? $("key") : rows[0].pen).focus() }
$("copy").onclick = async () => {
  const text = [draft().title, spaced(state.form, draft().lines).join("\n").trim(), creditText(draft()).replace(/^./, c => c.toUpperCase())].filter(Boolean).join("\n\n")
  try { await navigator.clipboard.writeText(text); say("Copied.") } catch { say("Copying was blocked. Select the lines to copy them.") }
}

// ---- Lists of poems that open one at a time, for real poems and the drawer
// items: [{ key, title, by, lines, actions }], open: the key of one to show open, if any
const FIRST = 8
const drawList = (id, items, open, all) => {
  const list = $(id), more = $(`${id}-all`)
  list.replaceChildren(...items.slice(0, all ? undefined : FIRST).map(p => {
    const title = make("summary", {}, p.title, make("small", { textContent: p.by }))
    const item = make("details", { className: "poem", open: p.key === open }, title, make("div", {},
      make("blockquote", {}, ...p.lines.map(l => make("p", { textContent: l || "\u00a0" }))), make("div", { className: "more" }, ...p.actions)))
    item.dataset.key = p.key
    title.onclick = () => {
      const before = title.getBoundingClientRect().top
      // Close the open one, and hold this one still while the page shrinks above it
      for (const other of list.children) if (other !== item) other.open = false
      requestAnimationFrame(() => scrollBy(0, title.getBoundingClientRect().top - before))
    }
    return item
  }))
  more.hidden = all || items.length <= FIRST
  more.textContent = `Show all ${items.length}`
  more.onclick = () => {
    drawList(id, items, openIn(id), true); markShelf()
    list.children[FIRST].querySelector("summary").focus({ preventScroll: true })
  }
}
const openIn = id => [...$(id).children].find(d => d.open)?.dataset.key
const toEditor = (name, d) => { remember(`Opened “${name}”`); load(d); scrollTo({ top: 0, behavior: "smooth" }) }

const drawShelf = () => {
  const poems = examples[state.form], name = FORMS[state.form][2]
  $("example").hidden = !poems; $("sh").textContent = `Real ${name}`
  $("kind").textContent = poems ? "Published, in the public domain, and free to borrow from." : NONE[state.form] ?? "We haven’t found any in the public domain yet, so there are none to show."
  drawList("list", (poems ?? []).map(p => ({ key: p.title, title: p.title, by: `${p.author}, ${p.year}`, lines: p.lines, actions: [
    button("Write from this one", () => toEditor(p.title, fromExample(p))),
    make("a", { href: p.source, target: "_blank", rel: "noopener", textContent: "Source" })] })))
  markShelf()
}
// Even the greats bend a rule now and then
const markShelf = () => {
  examples[state.form]?.forEach((p, i) => {
    const small = $("list").children[i]?.querySelector("small"); if (!small) return
    // Rhyming a word with itself was the fashion, refrains vary, and an old rhyme rhymed at the time
    const bends = p.bends?.some(b => !/ (no-repeat|no-old-rhymes|refrain|steady-lines)\b/.test(b))
    small.textContent = `${p.author}, ${p.year}${bends ? ". Bends the rules" : ""}`
  })
}

// ---- The drawer: private to each person when signed in, or this browser if not
let db, mine, poems = []
const LOCAL = "poems-rule-drawer"
const local = list => { try { if (list) localStorage.setItem(LOCAL, JSON.stringify(list)); return JSON.parse(localStorage.getItem(LOCAL)) ?? [] } catch { return list ?? [] } }
const day = at => {
  const d = new Date(at), thisYear = d.getFullYear() === new Date().getFullYear()
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric", ...(thisYear ? {} : { year: "numeric" }) })
}
// Keeps the same poem open, if one was
const drawSaved = () => {
  const open = openIn("saved"), all = $("saved").children.length > FIRST
  $("where").textContent = poems.length ? (mine ? "Only you can see these." : "Kept in this browser only.") : "Poems you save will be kept here."
  drawList("saved", poems.filter(p => FORMS[p.form]).map(p => {
    const name = p.title || p.lines.find(Boolean)
    return { key: p.id, title: name, by: `${formName(p.form, p.word)}${p.credit ? ` ${creditText(p).replace(/^After/, "after")}` : ""}. Saved ${day(p.at)}`, lines: spaced(p.form, p.lines.slice(0, p.lines.findLastIndex(Boolean) + 1)), actions: [
      button("Edit", () => { state.form = p.form; toEditor(name, { title: p.title, lines: [...p.lines], id: p.id, ...(p.word ? { word: p.word } : {}), ...(p.credit ? { credit: p.credit } : {}) }) }),
      button("Delete", () => drop(p), "plain")] }
  }), open, all)
}
const put = async p => {
  poems = [p, ...poems.filter(x => x.id !== p.id)].sort((a, b) => b.at - a.at); drawSaved()
  if (mine) await mine.doc(p.id).set(p); else local(poems)
}
const drop = async p => {
  poems = poems.filter(x => x.id !== p.id); drawSaved()
  say(`Deleted “${p.title || p.lines[0]}”.`, "Undo", () => put(p))
  try { if (mine) await mine.doc(p.id).delete(); else local(poems) } catch { say("That didn’t delete. Try again."); poems = [p, ...poems]; drawSaved() }
}
$("save").onclick = async () => {
  const d = draft(), lines = d.lines.map(l => l.trim())
  if (!lines.some(Boolean)) { say("Write a line first, then save it."); return }
  d.id ??= `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`; keep()
  say("Saving…")
  try { await put({ id: d.id, form: state.form, title: d.title.trim(), lines, at: Date.now(), ...(d.word ? { word: d.word.trim() } : {}), ...(d.credit ? { credit: d.credit } : {}) }); say(mine ? "Saved to your poem drawer." : "Saved in this browser.") }
  catch { say("That didn’t save. Try again.") }
}
let wordDoc
const saveWords = () => { wordDoc?.set({ words: state.words }).catch(() => {}) }
const connect = async () => {
  poems = local(); drawSaved()
  try {
    db = await window.claude?.use?.("db"); const user = await window.claude?.use?.("user"), id = await user?.id()
    if (!db || !id) return
    const shelf = db.collection(`data/users/${id}`), got = await shelf.get(), early = poems
    mine = shelf; poems = got.docs.map(d => d.data()).filter(p => Array.isArray(p.lines)).sort((a, b) => b.at - a.at); drawSaved()
    // Move over anything saved here before signing in was ready
    for (const p of early) if (!poems.some(x => x.id === p.id)) await put(p)
    if (early.length) local([])
    const doc = db.collection(`data/users/${id}/lists/words`).doc("all"), snap = await doc.get()
    wordDoc = doc
    if (snap.exists) { state.words = { ...snap.data().words, ...state.words }; keep(); drawWords(); check() }
  } catch {}
}

// ---- House rules, each poem type with its own
const isOn = (id, form = state.form) => state.rules[form]?.[id] ?? !RULES.find(r => r.id === id).off
const drawRules = () => {
  const row = ({ id, name, why, under }) => {
    const box = make("input", { type: "checkbox", id: `rule-${id}`, checked: isOn(id), role: "switch" })
    box.onchange = () => {
      state.rules[state.form] = { ...state.rules[state.form], [id]: box.checked }
      keep(); wasDone = null; check(); drawRules(); $(`rule-${id}`).focus()
    }
    return make("label", { className: `rule${under ? " under" : ""}` }, make("span", {}, name, ...(why ? [make("small", { textContent: why })] : [])), box)
  }
  // A choice within a rule only shows while the rule is on
  const mine = rulesFor(state.form).filter(r => !r.under || isOn(r.under)), extra = r => r.off && r.id !== "lear"
  $("house").textContent = `House rules for ${FORMS[state.form][2]}`
  $("rules").replaceChildren(...mine.filter(r => !extra(r)).map(row),
    ...(mine.some(extra) ? [make("h3", { textContent: "Extras" }), make("p", {}, make("small", { textContent: "Customs some poets keep. Off unless you want them." })), ...mine.filter(extra).map(row)] : []))
}

// ---- Knitting
const FONT = { P: "111110001100011111010000100001000", O: "01110100011000110001100011000101110", E: "11111100001000011110100001000011111", M: "10001110111010110101100011000110001", S: "01111100001000001110000010000111110", R: "11110100011000111110101001001010001", U: "10001100011000110001100011000101110", L: "10000100001000010000100001000011111", "!": "1111101" }
FONT.P = "11110100011000111110100001000010000"
FONT.T = "11111001000010000100001000010000100"
FONT.Y = "10001100010101000100001000010000100"
const letters = text => Array.from({ length: 7 }, (_, y) => [...text].map(c => {
  if (c === " ") return "00"; const w = c === "!" ? 1 : 5; return FONT[c].slice(y * w, y * w + w) }).join("0"))
// 1 and 2 are yarn colors; solid runs, so no stitch stands alone
const EDGE = ["111111", "000000", "220022", "222222", "022220", "000000", "111111"], MOTIF = ["00010000", "00101000", "01020100", "10222010", "01020100", "00101000", "00010000"]
const stitch = (g, x, y, w, h, color) => {
  g.fillStyle = color
  for (const s of [-1, 1]) { g.beginPath(); const c = x + w / 2; g.moveTo(c + s * w * .46, y - h * .1); g.bezierCurveTo(c + s * w * .62, y + h * .45, c + s * w * .34, y + h * .95, c + s * w * .02, y + h * 1.3); g.bezierCurveTo(c - s * w * .02, y + h * .75, c + s * w * .12, y + h * .2, c + s * w * .46, y - h * .1); g.fill() }
}
const knit = (canvas, rowsFor) => {
  const W = canvas.clientWidth, H = canvas.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2); if (!W) return
  canvas.width = W * dpr; canvas.height = H * dpr
  const g = canvas.getContext("2d"); g.scale(dpr, dpr)
  const { w, h, paint } = rowsFor(W, H)
  for (let y = -1; y * h < H; y++) for (let x = 0; x * w < W; x++) stitch(g, x * w, y * h, w, h, paint(x, y))
}
const YARN = ["#92294a", "#f3b7bd", "#f0ae2a", "#fff3f1", "#a9d2ea"]
const header = () => knit($("knit"), (W, H) => {
  const small = W < 600, words = small ? ["POETRY", "RULES!"] : ["POETRY RULES!"], art = words.map(letters)
  const wide = Math.max(...art.map(a => a[0].length)), w = Math.min(W / (wide + (small ? 10 : 12)), H / (small ? 23 : 21) / .88), h = w * .88
  const cols = Math.ceil(W / w), tall = Math.ceil(H / h), block = words.length * 7 + (words.length - 1) * 2, top = Math.round((tall - block) / 2)
  return { w, h, paint: (x, y) => {
    const n = Math.floor((y - top) / 9), r = (y - top) % 9
    if (y >= top && art[n] && r < 7) { const left = Math.round((cols - art[n][0].length) / 2); if (art[n][r][x - left] === "1") return YARN[3] }
    if (y < top - 1) { const e = top - 2 - y; if (e === 1) return YARN[2]; if (e > 2 && EDGE[e - 3]) return [YARN[0], YARN[1], YARN[4]][EDGE[e - 3][x % 6]] }
    const e = y - top - block - 1; if (e === 0) return YARN[2]; if (e > 1 && EDGE[e - 2]) return [YARN[0], YARN[1], YARN[4]][EDGE[e - 2][x % 6]]
    return YARN[0]
  } }
})
const band = () => knit($("band"), (W, H) => ({ w: H / 9 / .88, h: H / 9, paint: (x, y) => [YARN[0], YARN[1], YARN[2]][MOTIF[y - 1]?.[x % 8] ?? 0] }))
const resize = new ResizeObserver(() => { header(); if (wasDone) band(); grow() })
document.fonts?.addEventListener?.("loadingdone", grow)
resize.observe($("knit"))

// ---- Start
const start = data => {
  const was = data?.drafts ? data : stored()
  if (was?.drafts && FORMS[was.form]) state = { ...state, ...was }
  // Earlier versions started with an example of our own
  if (state.drafts.limerick?.example) state.drafts.limerick = starter
  // Earlier versions had one set of house rules for every form, kept as what was switched off
  if (state.off) {
    for (const form of Object.keys(FORMS)) state.rules[form] = { ...Object.fromEntries(RULES.filter(r => state.off[r.id] !== undefined).map(r => [r.id, r.id === "lear" ? state.off.lear : !state.off[r.id]])), ...state.rules[form] }
    delete state.off
  }
  // Earlier versions left the other forms blank
  for (const [form, d] of Object.entries(state.drafts)) if (!d.cleared && !d.title && !d.lines?.some(l => l.trim())) delete state.drafts[form]
  open(); drawWords(); connect()
}
window.claude?.hot?.snapshot?.(() => state)
if (window.claude?.hot?.ready) window.claude.hot.ready(start); else start(window.claude?.hot?.data)

const SIZE = 3618089
addEventListener("dictionary", e => { if (!tools) $("say").textContent = `Getting the dictionary… ${Math.min(99, Math.round(e.detail / SIZE * 100))}%` })
try {
  const [engine, helpers] = await Promise.all([import("./lint.js"), import("./rules/words.js")])
  tools = { ...engine, like: helpers.like, rhymes: helpers.rhymes }
  say(draft().credit ? STARTED : "")
  check(); markShelf(); await tools.buildRhymes()
  // Open the basket on the first line that needs a rhyme, or else the last one
  if (!rows.some(r => r.pen === document.activeElement)) {
    const needs = tools.lint(state.form, rows.map(r => r.pen.value), { words: state.words, word: draft().word, real: realOf(state.form, draft().credit) }).problems.find(p => p.kind === "rhyme")
    at = needs ? needs.line : rows.length - 1
  }
  suggest()
} catch (e) { console.error(e); say("The dictionary didn’t load, so lines can’t be checked yet.", "Try again", () => location.reload()) }
