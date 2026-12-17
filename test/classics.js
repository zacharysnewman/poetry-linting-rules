import { readdirSync, readFileSync } from "node:fs"

// Public domain poems in test/classics/<form>.txt: { form, lines, code }
const dir = new URL("./classics/", import.meta.url)
export const classicPoems = readdirSync(dir).filter(f => f.endsWith(".txt") && f !== "flagged.txt").flatMap(file => {
  const form = file.replace(".txt", "")
  const text = readFileSync(new URL(file, dir), "utf8").replace(/^#.*\n/gm, "")
  return text.trim().split(/\n{2,}/).map(poem => ({ form, lines: poem.split("\n"), code: `${form}\`\n${poem}\n\`` }))
})
