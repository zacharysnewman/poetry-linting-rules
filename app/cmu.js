// The CMU Pronouncing Dictionary, loaded as text so progress can be shown
const response = await fetch(new URL("./cmu.csv", import.meta.url))
if (!response.ok) throw new Error("The dictionary didn't load")
const reader = response.body.getReader(), decoder = new TextDecoder()
let text = "", bytes = 0
for (;;) {
  const { done, value } = await reader.read()
  if (done) break
  bytes += value.length
  text += decoder.decode(value, { stream: true })
  dispatchEvent(new CustomEvent("dictionary", { detail: bytes }))
}
export const dictionary = {}
for (const line of text.split("\n")) {
  const comma = line.indexOf(",")
  if (comma > 0) dictionary[line.slice(0, comma)] = line.slice(comma + 1)
}
