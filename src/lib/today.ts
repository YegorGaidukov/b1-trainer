import { CARD_ORDER } from "../content";
import { addDays, dayKey } from "./dates";
import { cardWord } from "./marks";
import { wordQueue } from "./plan";
import { askedIn, openRound } from "./round";
import type { Round, State } from "./types";

/** The round of Wörter that was left halfway today. */
export const openWords = (s: State, today: string) => openRound(s, "words", today, (id) => !!cardWord(s, id) || !!s.mistakes[id]);

/** A round left halfway goes on, with the words that were missed. One the learner started after the plan does not make the day unfinished again. */
export const planned = <Q>(plan: Q[], round: Round | null) => (round && (plan.length || !round.extra) ? { round, queue: askedIn(round) } : { round: null, queue: plan });

/** What is left in Wörter today: on Today, and as the number on the app icon. */
export const wordsToday = (s: State, now: Date) => planned(wordQueue(s, CARD_ORDER, now), openWords(s, dayKey(now)));

/** Days in a row with anything done. Today counts once something is done, and until then the row is not broken. */
export function daysInARow(s: State, today: string): number {
  const did = (day: string) => Object.values(s.days[day] ?? {}).some((n) => n > 0);
  let day = did(today) ? today : addDays(today, -1), n = 0;
  for (; did(day); day = addDays(day, -1)) n++;
  return n;
}
