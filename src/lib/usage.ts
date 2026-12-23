import { dayKey } from "./dates";
import type { State } from "./types";

/** Dollars a month until the learner sets their own amount. */
export const LIMIT = 5;
const month = (now: Date) => dayKey(now).slice(0, 7);

/** Notes what a request to Claude cost. */
export function spend(s: State, on: "emails" | "questions", cost: number, now = new Date()) {
  s.spent += cost;
  ((s.usage ??= {})[month(now)] ??= { emails: 0, questions: 0 })[on] += cost;
}

/** The current month. `bar` has the parts for emails and questions in percent. Together they never go past the end of the bar. */
export function thisMonth(s: State, now = new Date()) {
  const { emails, questions } = s.usage?.[month(now)] ?? { emails: 0, questions: 0 };
  const limit = s.settings.limit ?? LIMIT, sum = emails + questions, whole = Math.max(limit, sum);
  return { emails, questions, sum, limit, over: sum > limit, bar: [emails, questions].map((x) => (x / whole) * 100) };
}
