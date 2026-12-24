import { addDays, dayKey, daysBetween, startOf } from "./dates";
import { isDue } from "./srs";
import type { State } from "./types";

export const STOP_NEW_DAYS = 8;
const NEW_PER_DAY = { 60: 14, 90: 20, 120: 28 } as const;
const REVIEW_CAP = { 60: 40, 90: 60, 120: 90 } as const;

export const stopNewWordsOn = (examDate: string) => addDays(examDate, -STOP_NEW_DAYS);

export function newWordsToday(o: { unseen: number; today: string; examDate: string | null; minutes: 60 | 90 | 120; due: number; learnedToday: number }): number {
  if (o.examDate && daysBetween(o.today, stopNewWordsOn(o.examDate)) <= 0) return 0;
  const cap = REVIEW_CAP[o.minutes];
  if (o.due >= cap) return 0;
  return Math.max(0, Math.min(NEW_PER_DAY[o.minutes] - o.learnedToday, cap - o.due, o.unseen));
}

export interface QueueItem { id: string; isNew: boolean }

/** What the plan suggests for today. It is not a limit: `moreWords` goes on from there. */
export function wordQueue(s: State, wordIds: string[], now: Date): QueueItem[] {
  const known = new Set([...wordIds, ...Object.keys(s.mistakes)]);
  const allDue = Object.entries(s.cards)
    .filter(([id, c]) => known.has(id) && isDue(c, now))
    .sort((a, b) => a[1].due - b[1].due);
  const today = dayKey(now);
  const day = s.days[today];
  const reviewed = day ? day.words - day.newWords : 0;
  const unseen = wordIds.filter((id) => !s.cards[id]);
  const fresh = newWordsToday({
    unseen: unseen.length, today, examDate: s.settings.examDate, minutes: s.settings.minutes,
    due: allDue.length + reviewed, learnedToday: day?.newWords ?? 0,
  });
  return [
    ...allDue.slice(0, Math.max(0, REVIEW_CAP[s.settings.minutes] - reviewed)).map(([id]) => ({ id, isNew: false })),
    ...unseen.slice(0, fresh).map((id) => ({ id, isNew: true })),
  ];
}

/** One more round after the plan, as often as the learner likes: what is due, then new cards, then the shakiest ones not seen today. */
export function round(s: State, ids: string[], known: Set<string>, size: number, now: Date): QueueItem[] {
  const seen = Object.entries(s.cards).filter(([id]) => known.has(id));
  const due = seen.filter(([, c]) => isDue(c, now)).sort((a, b) => a[1].due - b[1].due).map(([id]) => ({ id, isNew: false }));
  const next = [...due, ...ids.filter((id) => !s.cards[id]).map((id) => ({ id, isNew: true }))].slice(0, size);
  if (next.length) return next;
  const midnight = startOf(dayKey(now));
  return seen.filter(([, c]) => c.last !== null && c.last < midnight).sort((a, b) => a[1].stability - b[1].stability).slice(0, size).map(([id]) => ({ id, isNew: false }));
}
export const moreWords = (s: State, ids: string[], now: Date) => round(s, ids, new Set([...ids, ...Object.keys(s.mistakes)]), NEW_PER_DAY[s.settings.minutes], now);

export type Stage = "choose" | "type" | "sentence" | "use" | "perfect" | "past";
export const stageOf = (reps: number): Stage => (reps === 0 ? "choose" : reps % 2 ? "type" : "sentence");
/** The other card of a verb: in a sentence, then its Perfekt, then its Präteritum if that is irregular. */
export const useStageOf = (reps: number, irregular: boolean): Stage => (["use", "perfect", irregular ? "past" : "use"] as const)[reps % 3];
