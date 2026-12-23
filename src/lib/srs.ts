import { createEmptyCard, fsrs, Rating, type Card, type State } from "ts-fsrs";
import { dayKey, startOf } from "./dates";
import type { Grade, SrsCard } from "./types";

const scheduler = fsrs({ request_retention: 0.9, enable_fuzz: false, enable_short_term: false });
const RATING = { again: Rating.Again, hard: Rating.Hard, good: Rating.Good, easy: Rating.Easy } as const;

export const newCard = (now: Date): SrsCard => ({ due: now.getTime(), stability: 0, difficulty: 0, reps: 0, lapses: 0, state: 0, steps: 0, last: null });

const toLib = (c: SrsCard, now: Date): Card => ({
  ...createEmptyCard(now),
  due: new Date(c.due), stability: c.stability, difficulty: c.difficulty, reps: c.reps, lapses: c.lapses,
  state: c.state as State, learning_steps: c.steps, last_review: c.last === null ? undefined : new Date(c.last),
});

/** Everything is seen once more before the exam: nothing is scheduled later than the morning of the day before it. */
export function review(c: SrsCard, grade: Grade, now: Date, examDate: string | null = null): SrsCard {
  const n = scheduler.next(toLib(c, now), now, RATING[grade]).card;
  // From midnight of the day it is due, so an evening session does not hide words the next morning.
  let due = startOf(dayKey(n.due));
  if (examDate) {
    const latest = startOf(examDate) - 18 * 3_600_000;
    if (latest > now.getTime()) due = Math.min(due, latest);
  }
  return { due, stability: n.stability, difficulty: n.difficulty, reps: n.reps, lapses: n.lapses, state: n.state, steps: n.learning_steps, last: now.getTime() };
}

export const isDue = (c: SrsCard, now: Date) => c.due <= now.getTime();
