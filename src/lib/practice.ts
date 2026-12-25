import type { Exercise, GrammarTopic, Word } from "../content";
import type { WritingTask } from "../content/writing";
import { tr } from "./lang";
import { checkAnswer, type Verdict } from "./answer";
import type { Correction, State } from "./types";

/** Fisher-Yates. `random` can be fixed in tests. */
export function shuffle<T>(list: readonly T[], random: () => number = Math.random): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

const open = (s: State, e: Exercise) => { const r = s.exercises[e.id]; return !r || r.wrong >= r.right; };
/** Share of the topic's exercises answered right more often than wrong. */
export const mastery = (s: State, t: GrammarTopic) => t.exercises.filter((e) => !open(s, e)).length / t.exercises.length;

export function nextTopic(s: State, topics: GrammarTopic[]): GrammarTopic {
  const rank = new Map(s.topicOrder.map((id, i) => [id, i]));
  const ordered = topics.map((t, i) => ({ t, r: rank.get(t.id) ?? 100 + i })).sort((a, b) => a.r - b.r).map((x) => x.t);
  const undone = ordered.find((t) => !s.topicsDone[t.id]);
  return undone ?? [...ordered].sort((a, b) => mastery(s, a) - mastery(s, b) || s.topicsDone[a.id] - s.topicsDone[b.id])[0];
}

export const SESSION = 20;
/** So many exercises of a session come from topics that were practised before. */
export const OLDER = 6;
/** So many missed ones at most, as long as there is something else, so that a repeated topic also brings new sentences. */
const MISSED = 8, MISSED_OLDER = 4;
/** Practised, and not only asked in the starting test, which has two exercises for each topic. */
const met = (s: State, t: GrammarTopic) => !!s.topicsDone[t.id] || t.exercises.filter((e) => s.exercises[e.id]).length > 2;
/** Missed and new exercises of this topic, and between them some from older topics: missed ones, new ones, then those not seen for longest. */
export function grammarSession(s: State, topic: GrammarTopic, topics: GrammarTopic[], random?: () => number): Exercise[] {
  const pick = (list: Exercise[], most: number) => {
    const all = shuffle(list, random), missed = all.filter((e) => s.exercises[e.id] && open(s, e));
    const others = all.filter((e) => !missed.includes(e)).sort((a, b) => (s.exercises[a.id]?.last ?? 0) - (s.exercises[b.id]?.last ?? 0));
    const fresh = others.filter((e) => !s.exercises[e.id]), known = others.filter((e) => s.exercises[e.id]);
    return [...missed.slice(0, most), ...fresh, ...missed.slice(most), ...known];
  };
  const older = pick(topics.filter((t) => t !== topic && met(s, t)).flatMap((t) => t.exercises), MISSED_OLDER).slice(0, OLDER);
  const list = shuffle(pick(topic.exercises, MISSED).slice(0, SESSION - older.length), random);
  // The topic itself comes first, then every third exercise is an older one.
  older.forEach((e, i) => list.splice(4 + i * 3, 0, e));
  return list;
}

/** The grammar topic with most mistakes in a text comes next, even if it was done before. */
export function bringForward(s: State, c: Correction, topics: GrammarTopic[]): string | null {
  const count = new Map<string, number>();
  for (const x of c.corrections) if (topics.some((t) => t.id === x.topic)) count.set(x.topic, (count.get(x.topic) ?? 0) + 1);
  const top = [...count].sort((a, b) => b[1] - a[1])[0]?.[0];
  if (!top) return null;
  delete s.topicsDone[top];
  s.topicOrder = [top, ...(s.topicOrder.length ? s.topicOrder : topics.map((t) => t.id)).filter((id) => id !== top)];
  return top;
}

/** The verb with sich but without its preposition, because the preposition is often what is asked. */
export const verbOf = (w: Word) => w.de.split(" ").slice(0, w.de.startsWith("sich ") ? 2 : 1).join(" ");
export const formsOf = (w: Word) => { const [past, perfect] = w.extra.split(", "); return { past, perfect }; };
export function isIrregular(w: Word): boolean {
  const [past, ...rest] = formsOf(w).past.split(" ").filter((x) => x !== "sich");
  const stem = verbOf(w).replace("sich ", "").slice(rest.join("").length).replace(/(?<=e[lr])n$|en$/, "");
  return past !== `${stem}te` && past !== `${stem}ete`;
}
/** Verbs whose forms sound wrong with "er". */
const WITH_ES = new Set(["passieren", "regnen", "stattfinden", "wehtun", "gelingen", "gelten", "entstehen", "klappen", "sich lohnen", "ausfallen", "führen zu"]);
export const personOf = (w: Word) => (WITH_ES.has(w.de) ? "es" : "er");
/** A form of the verb. Typing "er" as well is fine. */
export const checkForm = (w: Word, form: string, text: string): Verdict => checkAnswer(text.trim().replace(/^(er|sie|es)\s+/i, ""), [form]);

/** A typed word. Without sich or the preposition it is right, but it comes back sooner. */
export function checkWord(w: Word, text: string): Verdict {
  const whole = checkAnswer(text, [w.de]);
  return !whole.ok && checkAnswer(text, acceptedForms(w)).ok ? { ok: true, note: "whole" } : whole;
}

/** What counts as right when typing a word: the full entry, or a verb or adjective without its preposition. */
export function acceptedForms(w: Word): string[] {
  if (w.kind === "noun") return [w.de];
  const parts = w.de.split(" ");
  const core = parts[0] === "sich" ? parts.slice(0, 2) : parts.slice(0, 1);
  return [...new Set([w.de, core.join(" "), core.at(-1)!])];
}

/** The meaning and three wrong ones of the same kind of word, from the same theme where possible, in the chosen language. Another meaning of the same word is not wrong, so it is never among them. */
export function meanings(w: Word, words: Word[], random?: () => number): string[] {
  const same = shuffle(words.filter((x) => x.kind === w.kind && x.de !== w.de && tr(x.meaning) !== tr(w.meaning)), random);
  const near = [...same.filter((x) => x.theme === w.theme), ...same.filter((x) => x.theme !== w.theme)];
  return shuffle([w, ...near.slice(0, 3)].map((x) => tr(x.meaning)), random);
}

const tokens = (t: string): string[] => t.toLocaleLowerCase("de").match(/[\p{L}]+/gu) ?? [];

/** Whether a text contains the word in one of its forms. Separable verbs count when both parts are there. */
export function usesWord(w: Word, text: string): boolean {
  const inText = tokens(text), has = (t: string) => inText.includes(t), starts = (t: string) => inText.some((x) => x.startsWith(t));
  const core = tokens(acceptedForms(w).at(-1)!).at(-1)!;
  if (w.kind === "noun") return [w.bare, w.extra.replace(/^die /, "")].some((f) => f && has(f.toLocaleLowerCase("de")));
  if (w.kind === "other") return core.length < 5 ? has(core) : starts(core);
  const [past, perfect] = w.extra.split(", ");
  const participle = tokens(perfect).at(-1)!;
  const pastWords = tokens(past).filter((t) => t !== "sich");
  const prefix = pastWords.length > 1 ? pastWords[1] : "";
  const stem = (prefix ? core.slice(prefix.length) : core).replace(/e?n$/, "");
  return has(participle) || starts(prefix + stem) || ((starts(stem) || starts(pastWords[0])) && (!prefix || has(prefix)));
}

const GENERAL = ["Words that connect and shape a text", "Useful verbs"];
/** Three words met in the last ten days: first those that fit the task, then general ones, then any. */
export function wordsForTask(s: State, task: WritingTask, words: Word[], now = Date.now(), random?: () => number): string[] {
  const used = new Set(Object.values(s.texts).flatMap((t) => t.words ?? []));
  const recent = shuffle(words.filter((w) => { const c = s.cards[w.id]; return c?.last && now - c.last < 10 * 86_400_000 && !used.has(w.id); }), random);
  const rank = (w: Word) => (task.themes.includes(w.theme) ? 0 : GENERAL.includes(w.theme) ? 1 : 2);
  return recent.sort((a, b) => rank(a) - rank(b)).slice(0, 3).map((w) => w.id);
}
