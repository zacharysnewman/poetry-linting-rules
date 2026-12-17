// Template tags the rules look for. Each returns the poem with indentation removed.
const poem = (strings, ...values) =>
  String.raw({ raw: strings }, ...values).trim().split("\n").map(line => line.trim()).join("\n")

export const limerick = poem
export const haiku = poem
