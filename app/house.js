// The house rules: which ones each form has, and what the app calls them
import { forms } from "#rules/forms.js"

const rhymed = f => f.rhyme
// when: the forms it's for    off: only checked if switched on    under: a choice within another rule
export const RULES = [
  { id: "syllables", name: "Count syllables", when: f => f.syllables },
  { id: "meter", name: "Keep the beat", when: f => f.meter },
  { id: "clerihew-name", name: "Name someone in line 1", why: "With a capital, so it can tell", when: f => f.name === "someone" },
  { id: "double-dactyl-name", name: "Name the subject in line 2", why: "With a capital, so it can tell", when: f => f.name === "subject" },
  { id: "double-dactyl-word", name: "Fit in a six-syllable word", why: "On a line of its own, after the name", when: f => f.longWord },
  { id: "first-letters", name: "Start each line with its letter", when: f => f.starts },
  { id: "allowed-letters", name: "Keep to the letters allowed", when: f => f.avoids },
  { id: "every-letter", name: "Use every letter", when: f => f.everyLetter },
  { id: "refrain", name: "Bring back what repeats", when: f => f.repeats },
  { id: "rhyme", name: "Rhyme where it should", when: rhymed },
  { id: "distinct-rhymes", name: "Different letters sound different", why: "The A lines shouldn’t rhyme with the B lines", 
    // The rest have one rhyme to a verse
    when: (f, form) => rhymed(f) && !["doubleDactyl", "ballad", "rubaiyat", "heroicCouplets", "ghazal"].includes(form) },
  { id: "steady-lines", name: "Keep lines a steady length", why: "Within a syllable of each other", when: f => f.steady },
  { id: "no-repeat", name: "No rhyming a word with itself", when: rhymed },
  { id: "lear", under: "no-repeat", name: "Except in the last line", why: "Edward Lear did it all the time", off: true, when: (f, form) => form === "limerick" },
  { id: "no-eye-rhyme", name: "No rhymes that only look right", why: "Such as cough and bough", when: rhymed },
  { id: "no-old-rhymes", name: "No old rhymes", why: "Such as love and prove, which poets once rhymed", when: rhymed },
  { id: "no-homophones", name: "No sound-alike rhymes", why: "Such as night and knight", when: rhymed },
  { id: "no-old-words", name: "Point out old words", why: "Such as hath and o’er", when: () => true },
  { id: "numbers", name: "Spell out numbers", why: "Digits are still counted if this is off", when: () => true },
  { id: "structure", name: "Point out unknown words", when: f => !f.spelling },
  { id: "cinquain-beat", name: "Go da-DUM", why: "One beat, then two, three, four and one", off: true, when: f => f.beats },
  { id: "pantoum-ending", name: "End on the first line", off: true, when: f => f.chain },
  { id: "third-line", under: "pantoum-ending", name: "Bring back line 3 as well", why: "In the second line of the last verse", off: true, when: f => f.chain },
  { id: "ghazal-name", name: "Name the poet at the end", why: "In the last couplet, with a capital", off: true, when: f => f.name === "poet" },
]
export const rulesFor = form => RULES.filter(r => r.when(forms[form], form))
