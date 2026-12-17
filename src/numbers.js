const ONES = ("zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen " +
  "fifteen sixteen seventeen eighteen nineteen").split(" ")
const TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split(" ")
const SCALES = [[1e9, "billion"], [1e6, "million"], [1e3, "thousand"], [100, "hundred"]]
const IRREGULAR = { one: "first", two: "second", three: "third", five: "fifth", eight: "eighth", nine: "ninth", twelve: "twelfth" }

// 35 -> "thirty-five"
export const cardinal = n => {
  if (n < 20) return ONES[n]
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : "")
  const [size, name] = SCALES.find(([size]) => n >= size)
  const rest = n % size
  return `${cardinal(Math.floor(n / size))} ${name}${rest ? ` ${cardinal(rest)}` : ""}`
}

// 35 -> "thirty-fifth"
const ordinal = n => cardinal(n).replace(/[a-z]+$/, last =>
  IRREGULAR[last] ?? (last.endsWith("y") ? `${last.slice(0, -1)}ieth` : `${last}th`))
const suffix = n => n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th"

const toNumber = digits => Number(digits.replaceAll(",", ""))
// 5 -> "oh five", 35 -> "thirty-five"
const twoDigits = n => n < 10 ? `oh ${ONES[n]}` : cardinal(n)

// 1984 -> "nineteen eighty-four", 1905 -> "nineteen oh five", 1900 -> "nineteen hundred"
const year = n => `${cardinal(Math.floor(n / 100))} ${n % 100 ? twoDigits(n % 100) : "hundred"}`
const integer = digits => {
  const n = toNumber(digits)
  // Any bare four-digit number from 1000 to 2099 could be a year; there's no way to tell from the digits
  if (!/^\d{4}$/.test(digits) || n === 1000 || n === 2000 || n >= 2100) return [cardinal(n)]
  return n > 2000 && n < 2010 ? [cardinal(n), year(n)] : [year(n), cardinal(n)]
}

const FRACTIONS = { 5: ["a half", "one half"], 25: ["a quarter", "one quarter"], 75: ["three quarters", "three quarters"] }
const decimal = (whole, places) => {
  const digits = [...places].map(d => ONES[d]).join(" ")
  const start = whole ? `${cardinal(toNumber(whole))} ` : ""
  const said = [`${start}point ${digits}`]
  if (places.includes("0")) said.push(`${start}point ${digits.replaceAll("zero", "oh")}`)
  if (whole && FRACTIONS[places]) {
    const [after, alone] = FRACTIONS[places]
    said.push(whole === "0" ? alone : `${start}and ${after}`)
  }
  return said
}

const percentage = (whole, places) =>
  (places ? decimal(whole, places) : [cardinal(toNumber(whole))]).map(s => `${s} percent`)

const CURRENCIES = {
  $: ["dollar", "dollars", "cent", "cents"],
  "£": ["pound", "pounds", "penny", "pence"],
  "€": ["euro", "euros", "cent", "cents"],
}
const money = (symbol, whole, places, scale) => {
  const [one, many, coin, coins] = CURRENCIES[symbol], n = toNumber(whole)
  if (scale) return (places ? decimal(whole, places) : [cardinal(n)]).map(s => `${s} ${scale.toLowerCase()} ${many}`)
  if (places && places.length !== 2) return []
  const cents = Number(places ?? 0)
  const notes = `${cardinal(n)} ${n === 1 ? one : many}`
  const change = `${cardinal(cents)} ${cents === 1 ? coin : coins}`
  if (!cents) return [notes]
  return n ? [`${cardinal(n)} ${twoDigits(cents)}`, `${notes} and ${change}`] : [change]
}

const time = (hour, minute) => {
  if (hour < 1 || hour > 23) return []
  const h = cardinal(hour)
  if (minute === 0) return hour > 12 ? [`${h} hundred`] : [`${h} o'clock`, h]
  const said = [`${h} ${twoDigits(minute)}`]
  if (hour > 12) return said
  if (minute === 5) said.push(`five past ${h}`)
  if (minute === 15) said.push(`quarter past ${h}`)
  if (minute === 30) said.push(`half past ${h}`)
  if (minute === 45) said.push(`quarter to ${cardinal(hour % 12 + 1)}`)
  return said
}

const INT = String.raw`0|[1-9]\d{0,11}|[1-9]\d{0,2}(?:,\d{3}){1,3}`
const KINDS = [
  ["number", `(${INT})`, ([n]) => integer(n)],
  ["number", `(?!0)(${INT})(st|nd|rd|th)`, ([n, end]) => end.toLowerCase() === suffix(toNumber(n)) ? [ordinal(toNumber(n))] : []],
  ["decimal", String.raw`(${INT})?\.(\d+)`, ([whole, places]) => decimal(whole, places)],
  ["percentage", String.raw`(${INT})(?:\.(\d+))? ?%`, ([whole, places]) => percentage(whole, places)],
  ["money", String.raw`([$£€])(${INT})(?:\.(\d+))?(?: ([a-z]+))?`, parts => money(...parts)],
  ["time", String.raw`(\d{1,2}):([0-5]\d)`, ([h, m]) => time(Number(h), Number(m))],
].map(([kind, pattern, say]) => [kind, new RegExp(`^${pattern}$`, "i"), say])

// { kind, readings }: every way to say a number, likeliest first. No readings if we can't tell ("007", "90s")
export const readNumber = raw => {
  for (const [kind, pattern, say] of KINDS) {
    const match = raw.match(pattern)
    const readings = match ? say(match.slice(1)) : []
    if (readings.length) return { kind, readings }
  }
  return { readings: [] }
}
