import type { Item, ReadingSet } from "../content/reading";
import type { ReadingTry, State } from "./types";

export type PartNo = 1 | 2 | 3;
/** The three parts of the exam: number of the first item, points for each, letters to choose from. telc suggests 15 minutes for part 1, the other two are our own estimate. */
export const PARTS: Record<PartNo, { first: number; each: number; minutes: number; letters: string }> = {
  1: { first: 1, each: 5, minutes: 15, letters: "abcdefghij" },
  2: { first: 6, each: 5, minutes: 20, letters: "abc" },
  3: { first: 11, each: 2.5, minutes: 20, letters: "abcdefghijklx" },
};
export const PART_POINTS = 25;
/** The whole written exam needs 60 percent. As a mark for one part it is only a guide. */
export const GOAL = 0.6 * PART_POINTS;

export interface PartRef { set: string; part: PartNo }
export const partKey = (r: PartRef) => `${r.set}.${r.part}`;
export const itemsOf = (set: ReadingSet, part: PartNo): Item[] => (part === 1 ? set.texts : part === 2 ? set.article.questions : set.situations);
export const emptyTry = (): ReadingTry => ({ given: {}, seconds: 0, done: false, results: [] });

/** Marks one answer, the way it works on the answer sheet: a heading or an advert fits only once, so it leaves the item that had it. The x can be used again. */
export function mark(given: Record<string, string>, item: number, letter: string, part: PartNo): Record<string, string> {
  const rest = Object.entries(given).filter(([n, l]) => n !== String(item) && (part === 2 || letter === "x" || l !== letter));
  return { ...Object.fromEntries(rest), [item]: letter };
}

export function score(items: Item[], given: Record<string, string>, part: PartNo) {
  const right = items.filter((x, i) => given[i] === x.answer).length;
  return { right, points: right * PARTS[part].each };
}

/** What to do next: what was started, then what is new, then the weakest result, the oldest of those first. */
export function nextPart(s: State, sets: ReadingSet[]): PartRef {
  const all = sets.flatMap((set) => ([1, 2, 3] as const).map((part) => ({ set: set.id, part })));
  const of = (r: PartRef) => s.readingParts?.[partKey(r)];
  const last = (r: PartRef) => of(r)!.results.at(-1)!;
  return all.find((r) => { const t = of(r); return t && !t.done && Object.keys(t.given).length > 0; })
    ?? all.find((r) => !of(r)?.results.length)
    ?? [...all].sort((a, b) => last(a).points - last(b).points || last(a).at - last(b).at)[0];
}
