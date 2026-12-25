import { checkAnswer, type Verdict } from "./answer";
import type { Both } from "./lang";
import { dayKey, daysBetween, startOf } from "./dates";
import { round, stopNewWordsOn, type QueueItem } from "./plan";
import { isDue } from "./srs";
import type { State } from "./types";

export const TENSES = ["present", "perfect", "past", "before", "future"] as const;
export type Tense = (typeof TENSES)[number];
/** The names are the same in every language of the app. */
export const TENSE_NAME: Record<Tense, string> = { present: "Präsens", perfect: "Perfekt", past: "Präteritum", before: "Plusquamperfekt", future: "Futur" };
/** "er" also stands for sie and es, and the plural "sie" has the form of "wir". */
export const PERSONS = ["ich", "du", "er", "wir", "ihr"] as const;
export type Person = (typeof PERSONS)[number];
export type Forms = Record<Person, string>;

/** `past` is the form with ich. `aux` has the usual one first. It is empty for verbs without a Perfekt here. `all`: also asked in the Plusquamperfekt and the Futur. `when` and `rest` complete the sentence it is asked in. */
export interface Verb { de: string; present: Forms; past: string; aux: ("hat" | "ist")[]; participle: string; all: boolean; meaning: Both; when: string; rest: string }

const each = (make: (p: Person) => string) => Object.fromEntries(PERSONS.map((p) => [p, make(p)])) as Forms;

/** The endings of the Präteritum. ich and er are the same. */
export function pastOf(ich: string): Forms {
  const weak = ich.endsWith("e"), t = /[td]$/.test(ich), s = /[sß]$/.test(ich);
  return { ich, du: ich + (weak ? "st" : t ? "est" : s ? "t" : "st"), er: ich, wir: ich + (weak ? "n" : "en"), ihr: ich + (t ? "et" : "t") };
}

const HABEN = { present: { ich: "habe", du: "hast", er: "hat", wir: "haben", ihr: "habt" }, past: pastOf("hatte") };
const SEIN = { present: { ich: "bin", du: "bist", er: "ist", wir: "sind", ihr: "seid" }, past: pastOf("war") };
const WERDEN: Forms = { ich: "werde", du: "wirst", er: "wird", wir: "werden", ihr: "werdet" };

/** All persons of a tense. `aux` chooses another helping verb where two are possible. */
export function formsIn(v: Verb, tense: Tense, aux = v.aux[0]): Forms {
  const helper = aux === "ist" ? SEIN : HABEN;
  switch (tense) {
    case "present": return v.present;
    case "past": return pastOf(v.past);
    case "perfect": return each((p) => `${helper.present[p]} ${v.participle}`);
    case "before": return each((p) => `${helper.past[p]} ${v.participle}`);
    case "future": return each((p) => `${WERDEN[p]} ${v.de}`);
  }
}

export const tensesOf = (v: Verb): Tense[] => TENSES.filter((t) => (t === "perfect" ? v.aux.length > 0 : t === "before" || t === "future" ? v.all : true));

/** The persons a card asks, one after the other. Those that are often wrong come first. */
const ASKED: Record<Tense, Person[]> = {
  present: ["du", "er", "ihr", "ich", "wir"], perfect: ["er", "ich", "du", "wir", "ihr"], past: ["er", "du", "wir", "ich", "ihr"],
  before: ["ich", "er", "wir", "du", "ihr"], future: ["du", "ich", "er", "ihr", "wir"],
};
/** Only these are common with du and ihr in the Präteritum. "du gingst" is right, but people say "du bist gegangen". */
const PAST_WITH_DU = new Set(["sein", "haben", "werden", "wissen"]);
export function personOfCard(v: Verb, tense: Tense, reps: number): Person {
  const asked = tense === "past" && v.aux.length && !PAST_WITH_DU.has(v.de) ? ASKED.past.filter((p) => p !== "du" && p !== "ihr") : ASKED[tense];
  return asked[reps % asked.length];
}

/** The sentence a form is asked in: text, gap, text, and once more gap, text where the form has two words. */
export function sentenceOf(v: Verb, tense: Tense, person: Person): string[] {
  const [finite, ...second] = formsIn(v, tense)[person].split(" ");
  const time = { present: "", perfect: v.when, past: v.when, before: "vorher", future: "morgen" }[tense];
  const who = `${person[0].toUpperCase()}${person.slice(1)} `, middle = ` ${time && `${time} `}${v.rest}`;
  return second.length ? [who, finite, `${middle} `, second.join(" "), "."] : [who, finite, `${middle}.`];
}

/** Only the words for the gaps. Typing the person or the whole sentence is fine. */
export function gapsOnly(v: Verb, tense: Tense, person: Person, text: string): string {
  const middle = sentenceOf(v, tense, person)[2].replace(/\.$/, "").trim();
  return ` ${text} `.replace(/[\s,.…]+/g, " ").replace(` ${middle} `, " ").trim().replace(/^(ich|du|er|sie|es|wir|ihr)\s+/i, "");
}
/** There are two gaps and only one word. That is a misunderstanding and not yet an answer. */
export const isHalf = (v: Verb, tense: Tense, person: Person, text: string) =>
  formsIn(v, tense)[person].includes(" ") && !gapsOnly(v, tense, person, text).includes(" ");

export function checkVerbForm(v: Verb, tense: Tense, person: Person, text: string): Verdict {
  const right = (v.aux.length ? v.aux : [undefined]).map((aux) => formsIn(v, tense, aux)[person]);
  return checkAnswer(gapsOnly(v, tense, person, text), [...new Set(right)]);
}

export const cardId = (v: Verb, tense: Tense) => `f:${v.de}:${tense}`;
export const isForm = (id: string) => id.startsWith("f:");

/** Whose turn it is among the persons of a card. It moves on only after a right answer, so a missed person comes back the next day. Before turns were kept, it was the number of answers, and a last answer that was wrong left the card unstable. */
export function turnOf(s: State, id: string): number {
  const c = s.cards[id];
  return s.turns?.[id] ?? (!c ? 0 : c.stability < 1 ? Math.max(0, c.reps - 1) : c.reps);
}
/** Call it before the card is reviewed. */
export const takeTurn = (s: State, id: string, ok: boolean) => { const at = turnOf(s, id); (s.turns ??= {})[id] = ok ? at + 1 : at; };

/** `look`: the form is only shown. */
export interface Step extends QueueItem { look?: true }
/** Every new form is shown before it is asked, with another one in between, so that it has to be remembered and not just copied. */
export function withLooks(queue: QueueItem[]): Step[] {
  const fresh = queue.filter((q) => q.isNew);
  return [...queue.filter((q) => !q.isNew), ...fresh.flatMap((q, i): Step[] => [{ ...q, look: true }, ...(i ? [fresh[i - 1]] : [])]), ...fresh.slice(-1)];
}

/** How many verbs later each tense of a verb comes, so that they are not all new on the same day. */
const LATER: Record<Tense, number> = { present: 0, perfect: 3, past: 6, before: 12, future: 15 };
export const formOrder = (verbs: Verb[]): string[] =>
  verbs.flatMap((v, i) => tensesOf(v).map((t) => ({ id: cardId(v, t), at: i + LATER[t] }))).sort((a, b) => a.at - b.at).map((x) => x.id);

/** About five minutes a day, with this many new forms at most. */
export const FORMS_A_DAY = 15;
export const NEW_FORMS = 8;

/** What is due, then new forms. Forms answered earlier today count, so leaving and coming back does not start the day again. */
export function formQueue(s: State, ids: string[], now: Date): QueueItem[] {
  const today = dayKey(now), midnight = startOf(today), exam = s.settings.examDate;
  const seen = ids.filter((id) => s.cards[id]);
  const done = seen.filter((id) => (s.cards[id].last ?? 0) >= midnight);
  const room = Math.max(0, FORMS_A_DAY - done.length);
  const due = seen.filter((id) => isDue(s.cards[id], now)).sort((a, b) => s.cards[a].due - s.cards[b].due).slice(0, room);
  const stop = exam !== null && daysBetween(today, stopNewWordsOn(exam)) <= 0;
  const fresh = stop ? 0 : Math.max(0, Math.min(NEW_FORMS - done.filter((id) => s.cards[id].reps === 1).length, room - due.length));
  return [...due.map((id) => ({ id, isNew: false })), ...ids.filter((id) => !s.cards[id]).slice(0, fresh).map((id) => ({ id, isNew: true }))];
}

export const moreForms = (s: State, ids: string[], now: Date) => round(s, ids, new Set(ids), FORMS_A_DAY, now);
