type PoemTag = (strings: TemplateStringsArray, ...values: unknown[]) => string

export const limerick: PoemTag
export const haiku: PoemTag
