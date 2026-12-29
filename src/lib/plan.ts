import { addDays, dayKey, daysBetween, startOf } from "./dates";
import { markedNew, markedToday, markedWords } from "./marks";
import type { DayLog, SrsCard, State } from "./types";

export const STOP_NEW_DAYS = 8;
const NEW_PER_DAY = { 60: 14, 90: 20, 120: 28 } as const;
const REVIEW_CAP = { 60: 40, 90: 60, 120: 90 } as const;

/** So many marked words come on a day even if repeats fill it. */
const MARKED_PER_DAY = 5;

export const stopNewWordsOn = (examDate: string) => addDays(examDate, -STOP_NEW_DAYS);

export function newWordsToday(o: { unseen: number; today: string; examDate: string | null; minutes: 60 | 90 | 120; due: number; learnedToday: number }): number {
  if (o.examDate && daysBetween(o.today, stopNewWordsOn(o.examDate)) <= 0) return 0;
  const cap = REVIEW_CAP[o.minutes];
  if (o.due >= cap) return 0;
  return Math.max(0, Math.min(NEW_PER_DAY[o.minutes] - o.learnedToday, cap - o.due, o.unseen));
}

/**
 * What the chosen time leaves room for beside words, forms and grammar. `parts`: exam parts of Lesen, and the same number under Prüfung.
 * With 60 minutes, writing and reading take turns. It goes by what was really done, so a missed day skips nothing.
 */
export function dayPlan(s: State, today: string): { writing: boolean; parts: 0 | 1 | 2 } {
  if (s.settings.minutes !== 60) return { writing: true, parts: s.settings.minutes === 120 ? 2 : 1 };
  const last = (did: (d: DayLog) => number | undefined) => Object.keys(s.days).filter((k) => k < today && did(s.days[k])).sort().at(-1) ?? "";
  const writing = last((d) => d.writing) < last((d) => d.reading || examParts(d));
  return { writing, parts: writing ? 0 : 1 };
}
/** What was practised under Prüfung: Sprachbausteine, and listening in the app or elsewhere. */
export const examParts = (d: DayLog) => d.exam + (d.listening ?? 0);

/** Hören and Sprachbausteine take turns by day, and with both on one day the other one comes second. Hören comes first, because it has more points. */
export function hearNext(s: State, today: string): boolean {
  const last = (k: "exam" | "listening") => Object.keys(s.days).filter((d) => d < today && s.days[d][k]).sort().at(-1) ?? "", day = s.days[today];
  const hear = last("listening") <= last("exam");
  return day && !!day.listening !== !!day.exam ? !day.listening : hear;
}

export interface QueueItem { id: string; isNew: boolean }

const knownCards = (s: State, ids: string[]) => new Set([...ids, ...Object.keys(s.mistakes), ...markedWords(s).map((w) => w.id)]);
/** Recognising a noun says nothing about its article. So the day after its first question it is typed, however easy that was. */
const isNoun = (s: State, id: string) => /^w:(der|die|das) /.test(id) || s.marked?.words[id]?.card?.kind === "noun";
function dueAt(s: State, id: string, c: SrsCard, now: Date): number {
  const midnight = startOf(dayKey(now));
  return c.reps === 1 && c.last !== null && c.last < midnight && isNoun(s, id) ? Math.min(c.due, midnight) : c.due;
}
/** The cards that are due, the longest waiting first. */
const dueCards = (s: State, known: Set<string>, now: Date): string[] =>
  Object.entries(s.cards).filter(([id]) => known.has(id)).map(([id, c]) => ({ id, at: dueAt(s, id, c, now) }))
    .filter((x) => x.at <= now.getTime()).sort((a, b) => a.at - b.at).map((x) => x.id);
/** All words in the order in which new ones are introduced: what the learner marked comes first. */
const withMarked = (s: State, ids: string[], now: Date) => { const first = new Set(markedNew(s, now)); return [...first, ...ids.filter((id) => !first.has(id))]; };

/** What the plan suggests for today. It is not a limit: `moreWords` goes on from there. */
export function wordQueue(s: State, wordIds: string[], now: Date): QueueItem[] {
  const known = knownCards(s, wordIds);
  const allDue = dueCards(s, known, now);
  const today = dayKey(now);
  const day = s.days[today];
  const reviewed = day ? day.words - day.newWords : 0;
  const marked = markedNew(s, now), unseen = withMarked(s, wordIds, now).filter((id) => !s.cards[id]);
  const noMore = s.settings.examDate && daysBetween(today, stopNewWordsOn(s.settings.examDate)) <= 0;
  const fresh = Math.max(noMore ? 0 : Math.min(marked.length, MARKED_PER_DAY - markedToday(s, now)), newWordsToday({
    unseen: unseen.length, today, examDate: s.settings.examDate, minutes: s.settings.minutes,
    due: allDue.length + reviewed, learnedToday: day?.newWords ?? 0,
  }));
  return [
    ...allDue.slice(0, Math.max(0, REVIEW_CAP[s.settings.minutes] - reviewed)).map((id) => ({ id, isNew: false })),
    ...unseen.slice(0, fresh).map((id) => ({ id, isNew: true })),
  ];
}

/** One more round after the plan, as often as the learner likes: what is due, then new cards, then the shakiest ones not seen today. */
export function round(s: State, ids: string[], known: Set<string>, size: number, now: Date): QueueItem[] {
  const seen = Object.entries(s.cards).filter(([id]) => known.has(id));
  const due = dueCards(s, known, now).map((id) => ({ id, isNew: false }));
  const next = [...due, ...ids.filter((id) => !s.cards[id]).map((id) => ({ id, isNew: true }))].slice(0, size);
  if (next.length) return next;
  const midnight = startOf(dayKey(now));
  return seen.filter(([, c]) => c.last !== null && c.last < midnight).sort((a, b) => a[1].stability - b[1].stability).slice(0, size).map(([id]) => ({ id, isNew: false }));
}
export const moreWords = (s: State, ids: string[], now: Date) => round(s, withMarked(s, ids, now), knownCards(s, ids), NEW_PER_DAY[s.settings.minutes], now);

export type Stage = "choose" | "type" | "translate" | "sentence" | "use" | "perfect" | "past";
/** First the meaning is chosen. Then the German word is typed and filled into its sentence in turns, because producing it is the hard part. One question in five is translating it. */
export const stageOf = (reps: number): Stage => (reps === 0 ? "choose" : (["translate", "type", "sentence", "type", "sentence"] as const)[reps % 5]);
/** A repeat after a mistake, whose first answer has already been counted: a missed translation is asked again, otherwise the word is typed. */
export const repeatOf = (reps: number): Stage => (stageOf(reps - 1) === "translate" ? "translate" : "type");
/** The other card of a verb: in a sentence, then its Perfekt, then its Präteritum if that is irregular. */
export const useStageOf = (reps: number, irregular: boolean): Stage => (["use", "perfect", irregular ? "past" : "use"] as const)[reps % 3];
