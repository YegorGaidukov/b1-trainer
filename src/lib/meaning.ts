import type { Word } from "../content";
import type { Verdict } from "./answer";
import { LANGS } from "./lang";

/*
 * Whether a translation is right, in Russian or in English. There is seldom only one: the meaning on the card and the answers of
 * `also` (answers.txt, or Claude for marked words) count, with small differences and typing mistakes. A typing mistake must not turn the
 * answer into another word, because the learner would be told that включать and выключать are the same.
 */

/** "to look for, to search (a place)" as single meanings, each without what stands in brackets. */
export const singleMeanings = (s: string) => s.replace(/\([^)]*\)/g, " ").split(/[,;]/).map((x) => x.replace(/\s+/g, " ").trim()).filter(Boolean);
/** The same with the words in brackets: "смена на работе". A list or a remark in brackets does not belong to the meaning. */
const withBrackets = (s: string) => singleMeanings(s.replace(/\(([^(),;+]*)\)/g, "$1").replace(/\([^)]*\)/g, " "));

/** Words that say nothing about the meaning: "to be", "a", "one's", and in Russian "кому-то". */
const EMPTY = /^(to|be|an?|the|(my|your|him|her|it|one)self|one's|your|my|someone|somebody|something|sb|sth)$/;
const SOMEONE = /(?<!\p{L})(кого|кому|кем|ком|кто|чего|чему|чем|чём|что)-(то|либо|нибудь)(?!\p{L})/gu;
const ENDING = /(?<=[а-я]{4})(ый|ий|ой|ая|яя|ое|ее|ые|ие)$/;
/** The words that count, without the ending of a Russian adjective. */
function wordsOf(s: string): string[] {
  const all = s.normalize("NFC").toLowerCase().replace(/[\u2018\u2019\u02BC\u0060\u00B4]/g, "'").replace(SOMEONE, " ").replace(/ё/g, "е").replace(/[^\p{L}\d']+/gu, " ").trim().split(" ").filter(Boolean);
  const left = all.filter((w) => !EMPTY.test(w));
  return (left.length ? left : all).map((w) => w.replace(ENDING, ""));
}
const same = (a: string[], b: string[]) => a.length > 0 && a.join(" ") === b.join(" ");

/** "wait for" also counts as "wait". */
const PREPOSITION = /^(for|to|of|about|with|from|on|in|at|against|на|о|об|с|к|от|из|за|в|по|у|над|про)$/;
const withoutPreposition = (words: string[]) => (words.length > 1 && PREPOSITION.test(words.at(-1)!) ? words.slice(0, -1) : words);

/** Letters that are wrong, missing or too many. Two that changed places are one mistake. */
function mistakes(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i ? (j ? 0 : i) : j)));
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}
const reflexive = (w: string) => /(ся|сь)$/.test(w);
/** A short word has to be right, because one letter makes it another one. The first letter too: hire and fire, открывать and закрывать. */
function wordTyped(given: string, want: string): boolean {
  if (given === want) return true;
  if (want.length < 5 || given[0] !== want[0] || reflexive(given) !== reflexive(want)) return false;
  return mistakes(given, want) <= (want.length < 12 ? 1 : 2);
}
const typed = (given: string[], want: string[]) => given.length === want.length && want.every((w, i) => wordTyped(given[i], w));

/** Everything that is right for a word, as lists of words. */
const answersOf = (w: Word): string[][] => LANGS.flatMap((l) => [...singleMeanings(w.meaning[l]), ...withBrackets(w.meaning[l]), ...(w.also?.[l] ?? [])]).map(wordsOf);

/** `words`: all words of the app. What is exactly the meaning of another one is not a typing mistake. */
export function checkMeaning(w: Word, text: string, words: Word[]): Verdict {
  const right = answersOf(w), given = [text, ...singleMeanings(text)].map(wordsOf).filter((g) => g.length);
  if (given.some((g) => right.some((r) => same(g, r)))) return { ok: true, note: null };
  const near = given.filter((g) => right.some((r) => g.join("") === r.join("") || typed(g, r) || typed(g, withoutPreposition(r))));
  if (!near.length) return { ok: false, note: null };
  const others = words.filter((x) => x.de !== w.de).flatMap(answersOf);
  return { ok: near.some((g) => !others.some((o) => same(g, o))), note: null };
}
