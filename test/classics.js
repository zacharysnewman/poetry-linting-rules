import { examples } from "../app/poems.js"

// Every public domain poem in the app, ready to lint: { form, title, lines, code }
export const classicPoems = Object.entries(examples).flatMap(([form, poems]) =>
  poems.map(({ title, lines }) => ({ form, title, lines, code: `${form}\`\n${lines.join("\n")}\n\`` })))
