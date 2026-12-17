import assert from "node:assert/strict"
import { test } from "node:test"
import { readNumber } from "../src/numbers.js"
import { known } from "../src/pronounce.js"

test("number readings", () => {
  const expected = {
    number: {
      0: "zero", 7: "seven", 13: "thirteen", 35: "thirty-five", 40: "forty", 215: "two hundred fifteen",
      "1,000": "one thousand", "1,984": "one thousand nine hundred eighty-four", 2500: "two thousand five hundred",
      "12,345": "twelve thousand three hundred forty-five", 1000000: "one million",
      1984: "nineteen eighty-four|one thousand nine hundred eighty-four",
      1905: "nineteen oh five|one thousand nine hundred five", 1900: "nineteen hundred|one thousand nine hundred",
      1066: "ten sixty-six|one thousand sixty-six", 2005: "two thousand five|twenty oh five",
      1000: "one thousand", 2000: "two thousand", 2026: "twenty twenty-six|two thousand twenty-six",
      "1st": "first", "12th": "twelfth", "20th": "twentieth", "22nd": "twenty-second", "100th": "one hundredth",
    },
    decimal: {
      3.5: "three point five|three and a half", 0.5: "zero point five|one half", ".5": "point five", 3.14: "three point one four",
      2.25: "two point two five|two and a quarter", "3.05": "three point zero five|three point oh five",
    },
    percentage: {
      "5%": "five percent", "5 %": "five percent", "100%": "one hundred percent", "1,000%": "one thousand percent",
      "2000%": "two thousand percent", "1984%": "one thousand nine hundred eighty-four percent",
      "3.5%": "three point five percent|three and a half percent", "9.9%": "nine point nine percent",
    },
    money: {
      $5: "five dollars", $1: "one dollar", "$1,000": "one thousand dollars", "$5.00": "five dollars",
      "$3.50": "three fifty|three dollars and fifty cents", "$1.05": "one oh five|one dollar and five cents",
      "$0.50": "fifty cents", "$0.01": "one cent", "£1.01": "one oh one|one pound and one penny", "€5": "five euros",
      "$5 million": "five million dollars", "$3.5 million": "three point five million dollars|three and a half million dollars",
    },
    time: {
      "10:30": "ten thirty|half past ten", "10:00": "ten o'clock|ten", "9:05": "nine oh five|five past nine",
      "12:45": "twelve forty-five|quarter to one", "10:17": "ten seventeen", "15:30": "fifteen thirty", "15:00": "fifteen hundred",
    },
  }
  for (const [kind, cases] of Object.entries(expected)) {
    for (const [raw, said] of Object.entries(cases)) assert.deepEqual(readNumber(raw), { kind, readings: said.split("|") }, raw)
  }
  for (const raw of ["007", "1.2.3", "-5%", "007%", "90s", "-5", "2th", "1,00", "1,00th", "0th", "½", "0:30", "25:00", "10:75", "2:1", "$3.5", "#5", "10k"])
    assert.deepEqual(readNumber(raw), { readings: [] }, raw)
})
test("every spelled-out word is in the dictionary", () => {
  const raws = []
  for (let n = 0; n < 3000; n++) raws.push(`${n}`, `${n}%`, `$${n}`, `£${n}`, `€${n}`)
  for (let n = 0; n < 200; n++) raws.push(...["st", "nd", "rd", "th"].map(s => n + s))
  for (let n = 0; n < 100; n++) for (const s of "$£€") raws.push(`${s}1.${`${n}`.padStart(2, 0)}`, `2.${n}`)
  for (let h = 0; h < 24; h++) for (let m = 0; m < 60; m++) raws.push(`${h}:${`${m}`.padStart(2, 0)}`)
  for (const raw of raws) for (const r of readNumber(raw).readings) assert.ok(r.split(/[ -]/).every(known), `${raw}: ${r}`)
})
