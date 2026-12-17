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

// 1984 -> "nineteen eighty-four", 1905 -> "nineteen oh five", 1900 -> "nineteen hundred"
const year = n => {
  const rest = n % 100
  return `${cardinal(Math.floor(n / 100))} ${rest === 0 ? "hundred" : rest < 10 ? `oh ${ONES[rest]}` : cardinal(rest)}`
}

// Ways to say a number, likeliest first. Empty if we'd only be guessing ("3.5", "$5", "007").
export const readings = raw => {
  const m = raw.match(/^(0|[1-9]\d{0,11}|[1-9]\d{0,2}(?:,\d{3}){1,3})(st|nd|rd|th)?$/i)
  if (!m) return []
  const n = Number(m[1].replaceAll(",", ""))
  if (m[2]) return m[2].toLowerCase() === suffix(n) ? [ordinal(n)] : []
  const yearLike = /^\d{4}$/.test(m[1]) && ((n >= 1100 && n < 2000) || (n >= 2010 && n < 2100))
  return yearLike ? [year(n), cardinal(n)] : [cardinal(n)]
}
