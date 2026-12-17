import type { Linter } from "eslint"
import type { Known } from "./known.js"

declare const said: unique symbol
/** A pronunciation made by `like`, `rhymes` or `sounds`. */
export type Pronunciation = string & { [said]: true }

/** Resolves to S if every word in it is known, or else to a message about the first one that isn't. */
type CheckWords<S extends string, Rest extends string = S> =
  Rest extends `${infer Word} ${infer More}`
    ? Lowercase<Word> extends keyof Known ? CheckWords<S, More> : `"${Word}" isn't a word we know`
    : Lowercase<Rest> extends keyof Known ? S : `"${Rest}" isn't a word we know`
type CheckWord<S extends string> = S extends `${string} ${string}` ? "needs one word to rhyme with" : CheckWords<S>

export type Start =
  | "" | "b" | "bl" | "br" | "ch" | "d" | "dr" | "f" | "fl" | "fr" | "g" | "gl" | "gr" | "h" | "j" | "k" | "kl" | "kr" | "kw"
  | "l" | "m" | "n" | "p" | "pl" | "pr" | "r" | "s" | "sh" | "shr" | "sk" | "skr" | "skw" | "sl" | "sm" | "sn" | "sp" | "spl"
  | "spr" | "st" | "str" | "sv" | "sw" | "t" | "th" | "thr" | "tr" | "tw" | "v" | "w" | "y" | "z" | "zh"

type Vowel = "AA" | "AE" | "AH" | "AO" | "AW" | "AY" | "EH" | "ER" | "EY" | "IH" | "IY" | "OW" | "OY" | "UH" | "UW"
export type Sound = `${Vowel}${0 | 1 | 2}` | "B" | "CH" | "D" | "DH" | "F" | "G" | "HH" | "JH" | "K" | "L" | "M" | "N" | "NG"
  | "P" | "R" | "S" | "SH" | "T" | "TH" | "V" | "W" | "Y" | "Z" | "ZH"

/**
 * Said like these words run together. The first gets the main stress, unless another is in capitals.
 * @example like("cube control")
 * @example like("super BASE")
 */
export function like<const S extends string>(words: CheckWords<S>): Pronunciation

/**
 * Rhymes with a word, after a different starting sound.
 * @example rhymes("nod", { start: "z" })
 */
export function rhymes<const S extends string>(word: CheckWord<S>, options: { start: Start }): Pronunciation

/**
 * Exact sound codes, for when nothing else fits. Vowels end in 1 (main stress), 2 (lighter) or 0 (none).
 * @example sounds("D", "IY1", "N", "OW0")
 */
export function sounds(...codes: Sound[]): Pronunciation

/** An ESLint config that teaches the rules your words. Give a list if a word can be said several ways. */
export function defineWords(words: Record<string, Pronunciation | Pronunciation[]>): Linter.Config
