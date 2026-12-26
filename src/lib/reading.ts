import type { Item, ReadingSet } from "../content/reading";
import type { ReadingTry, State } from "./types";

/** Parts of Lesen, the two parts of Sprachbausteine, and the three of Hören. */
export type ReadingNo = 1 | 2 | 3;
export type GapNo = "s1" | "s2";
export type HeardNo = "h1" | "h2" | "h3";
export type PartNo = ReadingNo | GapNo | HeardNo;
export const READING_NOS = [1, 2, 3] as const, GAP_NOS = ["s1", "s2"] as const, HEARD_NOS = ["h1", "h2", "h3"] as const;
/** Number of the first item, points for each and for all, letters to choose from. `once`: a letter fits only one item. telc suggests 15 minutes for part 1 of Lesen and gives 90 for everything here, the rest is our own estimate. How long Hören takes is given by the recordings and pauses. */
export const PARTS: Record<PartNo, { first: number; each: number; points: number; minutes: number; letters: string; once: boolean }> = {
  1: { first: 1, each: 5, points: 25, minutes: 15, letters: "abcdefghij", once: true },
  2: { first: 6, each: 5, points: 25, minutes: 20, letters: "abc", once: false },
  3: { first: 11, each: 2.5, points: 25, minutes: 20, letters: "abcdefghijklx", once: true },
  s1: { first: 21, each: 1.5, points: 15, minutes: 10, letters: "abc", once: false },
  s2: { first: 31, each: 1.5, points: 15, minutes: 10, letters: "abcdefghijklmno", once: true },
  h1: { first: 41, each: 5, points: 25, minutes: 5, letters: "+-", once: false },
  h2: { first: 46, each: 2.5, points: 25, minutes: 10, letters: "+-", once: false },
  h3: { first: 56, each: 5, points: 25, minutes: 7, letters: "+-", once: false },
};
/** Which of the three it is. The learning log and the days count them apart. */
export const kindOf = (part: PartNo) => (typeof part === "number" ? "reading" : part[0] === "h" ? "listening" : "gaps");
/** The whole written exam needs 60 percent. As a mark for one part it is only a guide. */
export const goalOf = (part: PartNo) => (PARTS[part].points * 6) / 10;

export interface PartRef<P extends PartNo = PartNo> { set: string; part: P }
export const partKey = (r: PartRef) => `${r.set}.${r.part}`;
export const itemsOf = (set: ReadingSet, part: ReadingNo): Item[] => (part === 1 ? set.texts : part === 2 ? set.article.questions : set.situations);
export const emptyTry = (): ReadingTry => ({ given: {}, seconds: 0, done: false, results: [] });

/** Marks one answer, the way it works on the answer sheet: a heading or an advert fits only once, so it leaves the item that had it. The x can be used again. */
export function mark(given: Record<string, string>, item: number, letter: string, part: PartNo): Record<string, string> {
  const rest = Object.entries(given).filter(([n, l]) => n !== String(item) && (!PARTS[part].once || letter === "x" || l !== letter));
  return { ...Object.fromEntries(rest), [item]: letter };
}

export function score(items: { answer: string }[], given: Record<string, string>, part: PartNo) {
  const right = items.filter((x, i) => given[i] === x.answer).length;
  return { right, points: right * PARTS[part].each };
}

/** What to do next: what was started, then what is new, then the weakest result, the oldest of those first. */
export function nextPart<P extends PartNo>(s: State, sets: { id: string }[], parts: readonly P[]): PartRef<P> {
  const all = sets.flatMap((set) => parts.map((part) => ({ set: set.id, part })));
  const of = (r: PartRef) => s.readingParts?.[partKey(r)];
  const last = (r: PartRef) => of(r)!.results.at(-1)!;
  return all.find((r) => { const t = of(r); return t && !t.done && Object.keys(t.given).length > 0; })
    ?? all.find((r) => !of(r)?.results.length)
    ?? [...all].sort((a, b) => last(a).points - last(b).points || last(a).at - last(b).at)[0];
}
