import type { Step } from "./forms";
import type { Grade, Round, State } from "./types";

/** `extra`: a round the learner asked for after the plan of the day. */
export const startRound = (queue: Step[], day: string, extra: boolean): Round => ({ day, queue, at: 0, right: 0, ...(extra && { extra }) });

/** The round that was left halfway today. A card that is gone meanwhile, such as a word that is no longer marked, is left out. */
export function openRound(s: State, kind: keyof NonNullable<State["rounds"]>, day: string, exists: (id: string) => boolean): Round | null {
  const r = s.rounds?.[kind];
  if (r?.day !== day) return null;
  const queue = r.queue.filter((q, i) => i < r.at || exists(q.id));
  return r.at < queue.length ? { ...r, queue } : null;
}

/** The questions still to come. */
export const askedIn = (r: Round) => r.queue.slice(r.at).filter((q) => !q.look);
/** Whether the card is asked for the first time in this round. Only that answer counts for the plan, repeats are practice. */
export const isFirst = (r: Round) => r.queue.findIndex((q) => q.id === r.queue[r.at].id && !q.look) === r.at;
export const looked = (r: Round): Round => ({ ...r, at: r.at + 1 });
/** Moves on. A missed card comes back at the end, at most three tries a day. After that it waits for tomorrow. */
export function answered(r: Round, grade: Grade): Round {
  const { id } = r.queue[r.at], again = grade === "again" && r.queue.filter((q) => q.id === id && !q.look).length < 3;
  return { ...r, queue: again ? [...r.queue, { id, isNew: false }] : r.queue, at: r.at + 1, right: r.right + (grade !== "again" && isFirst(r) ? 1 : 0) };
}

export function keepRound(s: State, kind: keyof NonNullable<State["rounds"]>, r: Round) {
  if (r.at < r.queue.length) (s.rounds ??= {})[kind] = r; else delete s.rounds?.[kind];
}
