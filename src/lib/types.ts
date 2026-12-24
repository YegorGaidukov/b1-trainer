import type { Lang } from "./lang";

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
  points: { covered: boolean; comment: string }[];
  corrections: CorrectionItem[];
  top: string[];
  corrected: string;
}
export interface Version { text: string; at: number; correction: Correction | null }
export interface TextEntry { taskId: string; draft: string; startedAt: number | null; versions: Version[]; waiting: boolean; words?: string[] }
export interface DayLog { words: number; newWords: number; grammar: number; writing: number; exam: number; /** Exam parts read. Missing on days before this was counted. */ reading?: number }
export interface ExResult { right: number; wrong: number; last: number }

/** One part of a reading set. `given`: letters by the place of the item in the part, from 0. `done`: finished, so the answers are shown. */
export interface ReadingTry { given: Record<string, string>; seconds: number; done: boolean; results: { at: number; points: number; seconds: number }[] }

export interface State {
  v: 1;
  /** `lang` is missing in copies saved before there was a choice. It means English. `limit` is dollars a month for Claude. */
  settings: { lang?: Lang; limit?: number; examDate: string | null; place: string; registerBy: string | null; registered: boolean; minutes: 60 | 90 | 120; startedOn: string | null };
  cards: Record<string, SrsCard>;
  mistakes: Record<string, MistakeCard>;
  exercises: Record<string, ExResult>;
  topicsDone: Record<string, number>;
  topicOrder: string[];
  placement: "todo" | "done" | "skipped";
  texts: Record<string, TextEntry>;
  days: Record<string, DayLog>;
  /** Per story: the paragraph reached. Missing in copies saved before stories existed. */
  reading?: Record<string, { at: number; done: boolean }>;
  /** Reading in the exam format, by set and part ("1.3"). Missing in copies saved before it existed. */
  readingParts?: Record<string, ReadingTry>;
  reports: { id: string; at: number }[];
  /** All costs of Claude in dollars, and the same per month ("2026-12"). Months before the usage bar existed are missing. */
  spent: number;
  usage?: Record<string, { emails: number; questions: number }>;
  lastBackup: number | null;
}
