type PoemTag = (strings: TemplateStringsArray, ...values: unknown[]) => string

export const limerick: PoemTag
export const clerihew: PoemTag
export const doubleDactyl: PoemTag
export const haiku: PoemTag
export const senryu: PoemTag
export const lune: PoemTag
export const tanka: PoemTag
export const cinquain: PoemTag
export const fib: PoemTag
export const nonet: PoemTag
export const etheree: PoemTag
export const shakespeareanSonnet: PoemTag
export const petrarchanSonnet: PoemTag
export const spenserianSonnet: PoemTag
export const ballad: PoemTag
export const rubaiyat: PoemTag
export const rhymeRoyal: PoemTag
export const ottavaRima: PoemTag
export const heroicCouplets: PoemTag
export const terzaRima: PoemTag
export const triolet: PoemTag
export const rondeau: PoemTag
export const villanelle: PoemTag
export const pantoum: PoemTag
export const ghazal: PoemTag
export const sestina: PoemTag

/** A poem whose lines start with the letters of `word`: acrostic("ROSE")`...` */
export const acrostic: (word: string) => PoemTag
/** A poem that never uses `letters`: lipogram("e")`...` */
export const lipogram: (letters: string) => PoemTag

export const abecedarian: PoemTag
export const univocalic: PoemTag
export const pangram: PoemTag
