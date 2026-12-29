import type { Step } from "./forms";
import type { Both, Lang } from "./lang";

export type Topic =
  | "word-order" | "connectors" | "perfect" | "cases" | "adjectives" | "verb-prepositions" | "relative" | "zu-infinitive"
  | "konjunktiv" | "passive" | "vocabulary" | "spelling" | "register" | "other";
export type Grade = "again" | "hard" | "good" | "easy";
export type Mark = "A" | "B" | "C" | "D";

export interface SrsCard { due: number; stability: number; difficulty: number; reps: number; lapses: number; state: number; steps: number; last: number | null }
export interface MistakeCard { id: string; before: string; answer: string; after: string; reason: string; topic: Topic }
export interface CorrectionItem { original: string; sentence: string; answer: string; reason: string; topic: Topic }
export interface Correction {
  marks: { task: Mark; communication: Mark; accuracy: Mark };
  /** The text has nothing to do with the task. Missing in corrections made before telc's rule was followed exactly. */
  offTopic?: boolean;
  points: { covered: boolean; comment: string }[];
  corrections: CorrectionItem[];
  top: string[];
  corrected: string;
}
export interface Version { text: string; at: number; correction: Correction | null }
export interface TextEntry { taskId: string; draft: string; startedAt: number | null; versions: Version[]; waiting: boolean; words?: string[] }
export interface DayLog { words: number; newWords: number; grammar: number; writing: number; exam: number; /** Exam parts read. Missing on days before this was counted. */ reading?: number; /** Listening, in the app or outside. Counted with `exam` at first. */ listening?: number }
export interface ExResult { right: number; wrong: number; last: number }

/** One part of a reading set. `given`: letters by the place of the item in the part, from 0. `done`: finished, so the answers are shown. */
export interface ReadingTry { given: Record<string, string>; seconds: number; done: boolean; /** Questions to Mephi while the clock ran. */ asked?: number; results: { at: number; points: number; seconds: number }[] }

/** Where a word is highlighted: the sentence, and where in it. `from`: "part:1.3", "story:kaese" or the name of a screen. */
export interface Place { sentence: string; start: number; text: string; from: string; word: string }
/**
 * A word the learner marked, as it stood in its first sentence. `lemma` and `meaning` come from the story at once, or from Claude later.
 * `card`: what the training needs, missing until Claude has made it, null if the word cannot be asked on its own.
 * `same`: the app's own card for this meaning, which is used instead. `due`: when that card was due before the mark moved it.
 */
export interface MarkedWord {
  id: string; at: number; text: string; sentence: string; start: number; from: string;
  lemma?: string; meaning?: Both; same?: string; due?: number;
  card?: { kind: "noun" | "verb" | "other"; extra: string; before: string; gap: string; after: string; sentenceMeaning: Both; /** What also counts as right when it is translated. Missing in cards from before this was asked. */ also?: Both<string[]>; /** A Russian hook to remember it by. Missing in cards from before there were any. */ hook?: string } | null;
}

/** A round of Wörter or Zeiten: what is asked, and how far the learner is. */
export interface Round { day: string; queue: Step[]; at: number; right: number; extra?: boolean }
/** The starting test while it is not finished: its questions by id, the next one, wrong answers per topic, and the words known. */
export interface StartingTest { items: string[]; words: string[]; at: number; wrong: Record<string, number>; known: number }

export interface State {
  v: 1;
  /** `lang` is missing in copies saved before there was a choice. It means English. `limit` is dollars a month for Claude. `mephi`: whether he moves, missing as long as the phone decides. `badge`: the number on the app icon. */
  settings: { lang?: Lang; limit?: number; mephi?: boolean; badge?: boolean; examDate: string | null; place: string; registerBy: string | null; registered: boolean; minutes: 60 | 90 | 120; startedOn: string | null };
  cards: Record<string, SrsCard>;
  /** Per card of Zeiten: how many persons were right, which decides who is asked next. Missing in copies saved before it was kept. */
  turns?: Record<string, number>;
  mistakes: Record<string, MistakeCard>;
  exercises: Record<string, ExResult>;
  topicsDone: Record<string, number>;
  topicOrder: string[];
  placement: "todo" | "done" | "skipped";
  /** Only there while the starting test is not finished. */
  test?: StartingTest;
  /** Rounds that were left halfway. They count only on their own day. */
  rounds?: { words?: Round; tenses?: Round };
  texts: Record<string, TextEntry>;
  days: Record<string, DayLog>;
  /** Per story: the paragraph reached. Missing in copies saved before stories existed. */
  reading?: Record<string, { at: number; done: boolean }>;
  /** Reading in the exam format, by set and part ("1.3"). Missing in copies saved before it existed. */
  readingParts?: Record<string, ReadingTry>;
  /** Missing until the first word is marked. */
  marked?: { words: Record<string, MarkedWord>; places: Place[] };
  /** Hooks the learner wrote, by the id of the word. Missing until the first one. */
  hooks?: Record<string, string>;
  reports: { id: string; at: number }[];
  /** All costs of Claude in dollars, and the same per month ("2026-12"). Months before the usage bar existed are missing. */
  spent: number;
  usage?: Record<string, { emails: number; questions: number }>;
  lastBackup: number | null;
}
