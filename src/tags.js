// Template tags the rules look for. Each returns the poem with indentation removed.
const poem = (strings, ...values) =>
  String.raw({ raw: strings }, ...values).trim().split("\n").map(line => line.trim()).join("\n")

export const limerick = poem
export const clerihew = poem
export const doubleDactyl = poem
export const haiku = poem
export const senryu = poem
export const lune = poem
export const tanka = poem
export const cinquain = poem
export const fib = poem
export const nonet = poem
export const etheree = poem
export const shakespeareanSonnet = poem
export const petrarchanSonnet = poem
export const spenserianSonnet = poem
export const ballad = poem
export const rubaiyat = poem
export const rhymeRoyal = poem
export const ottavaRima = poem
export const heroicCouplets = poem
export const terzaRima = poem
export const triolet = poem
export const rondeau = poem
export const villanelle = poem
export const pantoum = poem
export const ghazal = poem
export const sestina = poem

// These are given a word or letter first: acrostic("ROSE")`...`
export const acrostic = () => poem
export const lipogram = () => poem

export const abecedarian = poem
export const univocalic = poem
export const pangram = poem
