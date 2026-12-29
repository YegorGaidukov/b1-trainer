import { z } from "zod";
import { LANGS } from "./lang";
import type { DayLog, State } from "./types";

export const emptyState = (): State => ({
  v: 1,
  settings: { examDate: null, place: "", registerBy: null, registered: false, minutes: 90, startedOn: null },
  cards: {}, mistakes: {}, exercises: {}, topicsDone: {}, topicOrder: [], placement: "todo",
  texts: {}, days: {}, reports: [], spent: 0, lastBackup: null,
});

export const emptyDay = (): DayLog => ({ words: 0, newWords: 0, grammar: 0, writing: 0, exam: 0 });

const mark = z.enum(["A", "B", "C", "D"]);
const topic = z.enum(["word-order", "connectors", "perfect", "cases", "adjectives", "verb-prepositions", "relative", "zu-infinitive", "konjunktiv", "passive", "vocabulary", "spelling", "register", "other"]);
const num = z.number();
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable();
const both = z.object({ en: z.string(), ru: z.string() });
const correction = z.object({
  marks: z.object({ task: mark, communication: mark, accuracy: mark }), offTopic: z.boolean().optional(),
  points: z.array(z.object({ covered: z.boolean(), comment: z.string() })),
  corrections: z.array(z.object({ original: z.string(), sentence: z.string(), answer: z.string(), reason: z.string(), topic })),
  top: z.array(z.string()), corrected: z.string(),
});
const round = z.object({ day: z.string(), queue: z.array(z.object({ id: z.string(), isNew: z.boolean(), look: z.literal(true).optional() })), at: num, right: num, extra: z.boolean().optional() });
const stateSchema = z.object({
  v: z.literal(1),
  settings: z.object({ lang: z.enum(LANGS).optional(), limit: num.positive().optional(), mephi: z.boolean().optional(), badge: z.boolean().optional(), examDate: date, place: z.string(), registerBy: date, registered: z.boolean(), minutes: z.union([z.literal(60), z.literal(90), z.literal(120)]), startedOn: date }),
  cards: z.record(z.string(), z.object({ due: num, stability: num, difficulty: num, reps: num, lapses: num, state: num, steps: num, last: num.nullable() })),
  turns: z.record(z.string(), num).optional(),
  mistakes: z.record(z.string(), z.object({ id: z.string(), before: z.string(), answer: z.string(), after: z.string(), reason: z.string(), topic })),
  exercises: z.record(z.string(), z.object({ right: num, wrong: num, last: num })),
  topicsDone: z.record(z.string(), num),
  topicOrder: z.array(z.string()),
  placement: z.enum(["todo", "done", "skipped"]),
  test: z.object({ items: z.array(z.string()), words: z.array(z.string()), at: num, wrong: z.record(z.string(), num), known: num }).optional(),
  rounds: z.object({ words: round.optional(), tenses: round.optional() }).optional(),
  texts: z.record(z.string(), z.object({ taskId: z.string(), draft: z.string(), startedAt: num.nullable(), versions: z.array(z.object({ text: z.string(), at: num, correction: correction.nullable() })), waiting: z.boolean(), words: z.array(z.string()).optional() })),
  days: z.record(z.string(), z.object({ words: num, newWords: num, grammar: num, writing: num, exam: num, reading: num.optional(), listening: num.optional() })),
  reading: z.record(z.string(), z.object({ at: num, done: z.boolean() })).optional(),
  readingParts: z.record(z.string(), z.object({ given: z.record(z.string(), z.string()), seconds: num, done: z.boolean(), asked: num.optional(), results: z.array(z.object({ at: num, points: num, seconds: num })) })).optional(),
  marked: z.object({
    words: z.record(z.string(), z.object({
      id: z.string(), at: num, text: z.string(), sentence: z.string(), start: num, from: z.string(), lemma: z.string().optional(), meaning: both.optional(), same: z.string().optional(), due: num.optional(),
      card: z.object({ kind: z.enum(["noun", "verb", "other"]), extra: z.string(), before: z.string(), gap: z.string(), after: z.string(), sentenceMeaning: both, also: z.object({ en: z.array(z.string()), ru: z.array(z.string()) }).optional(), hook: z.string().optional() }).nullable().optional(),
    })),
    places: z.array(z.object({ sentence: z.string(), start: num, text: z.string(), from: z.string(), word: z.string() })),
  }).optional(),
  hooks: z.record(z.string(), z.string()).optional(),
  reports: z.array(z.object({ id: z.string(), at: num })),
  spent: num,
  usage: z.record(z.string(), z.object({ emails: num, questions: num })).optional(),
  lastBackup: num.nullable(),
});

/** Unknown fields (an API key above all) are dropped, because only the schema's fields are written. */
export const exportBackup = (s: State): string => JSON.stringify({ app: "b1-trainer", v: 1, state: stateSchema.parse(s) });

export function parseBackup(text: string): State {
  const file = z.object({ app: z.literal("b1-trainer"), v: z.literal(1), state: stateSchema }).parse(JSON.parse(text));
  return file.state;
}
