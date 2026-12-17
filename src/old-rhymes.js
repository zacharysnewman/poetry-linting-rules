import { isVowel, prons, syllables } from "./pronounce.js"

// Words that poets rhymed freely up to the 1800s, though they sound different now. Some were
// said alike once; others were kept up by tradition. poetry/no-old-rhymes points them out
const GROUPS = [
  "love above dove glove move prove remove approve improve reprove strove grove rove",
  "come doom tomb womb", "come some home",
  "blood flood good stood hood wood mood brood food rood",
  "gone foregone one none moan bone stone alone groan own shone",
  "past last fast cast waste haste taste chaste",
  "beard heard herd", "word sword lord accord record afford reword",
  "ear hear fear tear year near dear clear appear there where everywhere wear bear swear",
  "earth birth mirth dearth hearth", "heaven even given striven seven driven", "great heat beat seat feat defeat eat meat treat",
  "dead head mead weed bead plead lead", "field shield held", "young tongue among long wrong strong song",
  "watch latch match catch", "want cant grant plant pant", "war far star bar", "warm swarm arm harm charm",
  "fierce pierce verse universe", "join line divine mine", "toil toyle assoyle spoil compile smile while", "tea obey away day",
].map(group => new Set(group.split(" ")))

const ENDINGS = [/(?:'s|s)$/, /(?:'d|ed|d)$/, /ing$/]
// "loved" / "proved": the same ending on both
const stems = (a, b) => [[a, b], ...ENDINGS.filter(end => end.test(a) && end.test(b))
  .flatMap(end => ["", "e"].flatMap(x => ["", "e"].map(y => [a.replace(end, x), b.replace(end, y)])))]

// A light last syllable could take a full vowel: "memory" / "die", "temperate" / "date"
const FULL = [[/(?:y|ies)$/, /^AY[12]( Z)?$/, /^IY0( Z)?$/], [/ates?$/, /^EY[12] T( S)?$/, /^AH0 T( S)?$/]]
const tail = pron => pron.slice(pron.findLastIndex(isVowel)).join(" ")
const full = (a, b) => FULL.some(([spelled, strong, light]) => spelled.test(a) &&
  prons(a).some(p => syllables(p) > 2 && light.test(tail(p)) &&
    prons(b).some(q => strong.test(tail(q)) && /Z|S/.test(tail(q)) === /Z|S/.test(tail(p)))))

export const oldRhyme = (a, b) => {
  const [x, y] = [a, b].map(end => end.text.toLowerCase().split(" ").at(-1))
  return stems(x, y).some(([p, q]) => GROUPS.some(g => g.has(p) && g.has(q))) || full(x, y) || full(y, x)
}
