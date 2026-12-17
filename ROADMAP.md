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

- [x] Shakespearean sonnet: ABAB CDCD EFEF GG
- [x] Petrarchan sonnet: ABBAABBA, then usually CDECDE or CDCDCD
- [x] Spenserian sonnet: ABAB BCBC CDCD EE
- [x] Ballad stanza: alternating 4 and 3 beats, ABCB
- [x] Rubaiyat: AABA
- [x] Rhyme royal: ABABBCC
- [x] Ottava rima: ABABABCC
- [x] Heroic couplets: AA BB CC, any length
- [x] Terza rima: ABA BCB CDC, any length (also needs stanzas)

## 3. Stanzas and refrains

Checked by `poetry/refrain`.

- [x] Triolet: 8 lines, two of them repeated
- [x] Villanelle: 19 lines, two refrains
- [x] Rondeau: the opening words return as a refrain
- [x] Pantoum: lines carry into the next stanza, any length
- [x] Ghazal: couplets ending on the same word or phrase, any length
- [x] Sestina: six end words in a fixed rotation

## 4. Letters instead of sounds

Checked by `poetry/first-letters`, `poetry/allowed-letters` and `poetry/every-letter`. The word or letter goes in brackets: `acrostic("ROSE")`.

- [x] Acrostic: first letters spell a word
- [x] Abecedarian: lines start A, B, C
- [x] Lipogram: avoids a chosen letter
- [x] Univocalic: uses only one vowel
- [x] Pangram: uses every letter

## 5. One-off

- [x] Double dactyl: strict DUM-da-da meter, a nonsense opening line, a name in line 2, and a line that is one six-syllable word. Invented in 1951, so there are no public domain poems to show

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
