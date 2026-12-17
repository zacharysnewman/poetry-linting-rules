# Roadmap

Poem forms to support, grouped by what they need. Check them off as they land.

## 0. Done first

- [x] Limerick: AABBA, with limerick meter
- [x] Haiku: 5-7-5

## 1. Data only: syllable counts or a rhyme scheme

- [x] Tanka: 5-7-5-7-7
- [x] Senryu: 5-7-5, like a haiku but about people
- [x] Cinquain: 2-4-6-8-2
- [x] Lune: 5-3-5
- [x] Fib: 1-1-2-3-5-8
- [x] Nonet: 9 syllables down to 1
- [x] Etheree: 1 syllable up to 10
- [x] Clerihew: AABB, loose meter

## 2. Iambic meter

Needs a meter check that accepts common variations, such as opening a line with DUM-da.

- [ ] Shakespearean sonnet: ABAB CDCD EFEF GG
- [ ] Petrarchan sonnet: ABBAABBA, then usually CDECDE or CDCDCD
- [ ] Spenserian sonnet: ABAB BCBC CDCD EE
- [ ] Ballad stanza: alternating 4 and 3 beats, ABCB
- [ ] Rubaiyat: AABA
- [ ] Rhyme royal: ABABBCC
- [ ] Ottava rima: ABABABCC
- [ ] Heroic couplets: AA BB CC, any length
- [ ] Terza rima: ABA BCB CDC, any length (also needs stanzas)

## 3. Stanzas and refrains

Needs blank lines between stanzas, and a rule that checks repeated lines or words. A repeated line that doesn't match could be autofixed.

- [ ] Triolet: 8 lines, two of them repeated
- [ ] Villanelle: 19 lines, two refrains
- [ ] Rondeau: the opening words return as a refrain
- [ ] Pantoum: lines carry into the next stanza, any length
- [ ] Ghazal: couplets ending on the same word or phrase, any length
- [ ] Sestina: six end words in a fixed rotation

## 4. Letters instead of sounds

Needs rules that look at spelling, and a way to pass in a word or letter.

- [ ] Acrostic: first letters spell a word
- [ ] Abecedarian: lines start A, B, C
- [ ] Lipogram: avoids a chosen letter
- [ ] Univocalic: uses only one vowel
- [ ] Pangram: uses every letter

## 5. One-off

- [ ] Double dactyl: strict DUM-da-da meter, a nonsense opening line, and a line that is one six-syllable word

## Other ideas

- [ ] Suggest words that rhyme and fit the meter
- [ ] Suggest close spellings for unknown words
- [x] Let users add their own pronunciations
- [x] Typed helpers for describing words: `like("cube control")`
- [ ] Describe words by how they're said: `"KOOB-kuh-tul"`
- [ ] A command that shows how a word will be read
- [ ] Read "10:30am" and "10:30 am" as "ten thirty a.m."
- [ ] Rhymes across three words

Not planned: free verse, odes and elegies, which have no fixed rules to check.
