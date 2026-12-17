// Template tags the rules look for. Each returns the poem with indentation removed.
const poem = (strings, ...values) =>
  String.raw({ raw: strings }, ...values).trim().split("\n").map(line => line.trim()).join("\n")

export const limerick = poem
export const clerihew = poem
export const haiku = poem
export const senryu = poem
export const lune = poem
export const tanka = poem
export const cinquain = poem
export const fib = poem
export const nonet = poem
export const etheree = poem
