import type { AnswerNote } from "./answer";
import type { Person } from "./forms";
import type { Stage } from "./plan";
import type { PartNo } from "./reading";
import type { Grade } from "./types";

/** What the learner did with one question. `s`: seconds until the answer, missing when the app was in the background meanwhile. */
export interface Given { said: string; ok: boolean; note: AnswerNote; skipped: boolean; s?: number; /** What the app could tell about a mistake, see slips.ts. */ slip?: "person" | "order"; /** A translation the app did not know. The learner said that it is right. */ own?: true; /** The hint was opened before the answer. */ hint?: true }

/** One line of the learning log. Read by scripts/review.mjs. Without an upload nothing is recorded. */
export type Entry =
  | { k: "word"; card: string; stage: Stage | "mistake"; grade: Grade; fresh: boolean; first: boolean; test?: true } & Given
  | { k: "form"; card: string; person: Person; grade: Grade; fresh: boolean; first: boolean } & Given
  | { k: "practice"; card: string; /** Only for verb forms. */ person?: Person; form: string; typed: number; of: number; slips: string[] }
  | { k: "grammar"; id: string; topic: string; test?: true } & Given
  | { k: "lookup"; story: string; word: string; sentence: string }
  | { k: "translate"; story: string; sentence: string }
  | { k: "mark"; on: boolean; word: string; sentence: string; screen: string }
  | { k: "hook"; card: string; /** Empty when the one of the app came back. */ text: string }
  | { k: "ask"; by: "open" | "more" | "simpler" | "typed"; text: string; line: string; screen: string; question?: string }
  | { k: "reading" | "gaps" | "listening"; set: string; part: PartNo; points: number; of: number; s: number; items: { n: number; said: string; answer: string }[] }
  | { k: "exam"; part: string; points: number; of: number };

export const toLine = (e: Entry, now = new Date()) => JSON.stringify({ at: now.toISOString(), v: __VERSION__, ...e });

let hiddenAt = 0;
if (typeof document !== "undefined") document.addEventListener("visibilitychange", () => { hiddenAt = Date.now(); });
export const secondsSince = (start: number) => (hiddenAt >= start ? undefined : Math.round((Date.now() - start) / 100) / 10);
