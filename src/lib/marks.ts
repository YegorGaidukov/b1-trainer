import type { Word } from "../content";
import { wordOf } from "../content";
import { addDays, dayKey, startOf } from "./dates";
import type { Both } from "./lang";
import type { MarkedWord, Place, State } from "./types";

/* Where a word stands. A mark is found again by its sentence, so it shows wherever the same German sentence is shown. */

export interface Sentence { text: string; start: number }
/** After these a full stop does not end a sentence. */
const SHORT = /(?:^|[\s(„"])(?:\p{L}|\d{1,2}|bzw|ca|Dr|evtl|Fr|Hr|inkl|Nr|Prof|St|Std|Str|Tel|usw|vgl|Min|Mio)$/u;
/** The sentences of a text without the space around them, and without the dots that stand for "to be completed". */
export function sentences(text: string): Sentence[] {
  const out: Sentence[] = [];
  const add = (from: number, to: number) => {
    const raw = text.slice(from, to), body = raw.trim().replace(/\s*…$/, "");
    if (body) out.push({ text: body, start: from + raw.length - raw.trimStart().length });
  };
  let from = 0;
  for (const m of text.matchAll(/\n+|[.!?…]+[“”"»«)]*(?=\s+[\p{Lu}\d„"»«(])/gu)) {
    if (m[0].startsWith(".") && SHORT.test(text.slice(from, m.index))) continue;
    add(from, m.index + m[0].length);
    from = m.index + m[0].length;
  }
  add(from, text.length);
  return out;
}

/** Where a gap in an exercise is still empty, the text says this. */
export const BLANK = "___";
/** Where a mark is in this sentence, or null. A sentence marked before its gap was filled is recognised too. */
export function placeIn(sentence: string, p: Place): number | null {
  if (p.sentence === sentence) return p.start;
  const gap = p.sentence.indexOf(BLANK);
  if (gap < 0) return null;
  const before = p.sentence.slice(0, gap), after = p.sentence.slice(gap + BLANK.length);
  if (sentence.length < before.length + after.length || !sentence.startsWith(before) || !sentence.endsWith(after)) return null;
  const at = p.start < gap ? p.start : p.start + sentence.length - p.sentence.length;
  return sentence.startsWith(p.text, at) ? at : null;
}

/* Marking. These change the state in place, like everything inside `update`. */

const all = (s: State) => (s.marked ??= { words: {}, places: [] });
export const markedWords = (s: State): MarkedWord[] => Object.values(s.marked?.words ?? {});
/** The card that trains a marked word: its own, or the one the app has for it anyway. */
export const cardIdOf = (w: MarkedWord): string | null => w.same ?? (w.card ? w.id : null);
const trainedSince = (s: State, w: MarkedWord) => { const id = cardIdOf(w), c = id ? s.cards[id] : undefined; return !!c?.last && c.last > w.at; };

export type NewMark = Omit<Place, "word"> & { lemma?: string; meaning?: Both };
export function addMark(s: State, m: NewMark, now: Date) {
  const { words, places } = all(s), { lemma, meaning, ...place } = m;
  const known = lemma && Object.values(words).find((w) => w.lemma === lemma && w.meaning?.en === meaning?.en);
  let id = known ? known.id : `o:${now.getTime().toString(36)}:${m.text}`;
  if (!known) words[id] = { id, at: now.getTime(), text: m.text, sentence: m.sentence, start: m.start, from: m.from, lemma, meaning };
  places.push({ ...place, word: id });
}

/** Puts the date of an app's card back if marking had moved it and nothing was trained since. */
function restore(s: State, w: MarkedWord) {
  const c = w.same ? s.cards[w.same] : undefined;
  if (c && w.due !== undefined && !trainedSince(s, w)) c.due = w.due;
}
/** Takes one highlight away. Its word goes with the last one, unless it has been trained: then a slip of the finger would cost progress. */
export function unmark(s: State, p: Place) {
  const m = all(s), w = m.words[p.word];
  m.places = m.places.filter((x) => !(x.word === p.word && x.sentence === p.sentence && x.start === p.start));
  if (!w || m.places.some((x) => x.word === p.word) || trainedSince(s, w)) return;
  restore(s, w);
  delete m.words[p.word];
}
/** Removes a word, its highlights, its own card and its hook. A card of the app stays. */
export function removeWord(s: State, id: string) {
  const m = all(s), w = m.words[id];
  if (!w) return;
  restore(s, w);
  delete m.words[id]; delete s.cards[id]; delete s.hooks?.[id];
  m.places = m.places.filter((p) => p.word !== id);
}

/* What Claude finds out about a word. */

/** `same`: a card of the app, or another marked word, with this meaning. `card`: null if the word cannot be asked on its own. */
export interface Explained { lemma: string; meaning: Both; same: string | null; card: MarkedWord["card"] }
const plain = (s: string) => s.toLocaleLowerCase("de");
export function explain(s: State, id: string, x: Explained, now: Date) {
  const m = all(s), w = m.words[id];
  if (!w) return; // unmarked meanwhile
  const others = Object.values(m.words).filter((o) => o.id !== id && o.card !== undefined);
  const twin = others.find((o) => o.id === x.same || (x.same ? o.same === x.same : plain(o.lemma ?? "") === plain(x.lemma) && plain(o.meaning?.en ?? "") === plain(x.meaning.en)));
  if (twin) {
    for (const p of m.places) if (p.word === id) p.word = twin.id;
    delete m.words[id];
    return;
  }
  Object.assign(w, { lemma: x.lemma, meaning: x.meaning, card: x.card });
  if (!x.same || !wordOf(x.same)) return;
  w.same = x.same;
  const c = s.cards[x.same], tomorrow = startOf(addDays(dayKey(now), 1));
  if (c && c.due > tomorrow) { w.due = c.due; c.due = tomorrow; }
}

const partOf = (from: string) => (from.startsWith("part:") ? from.slice(5) : null);
/** `finish`: its exam part is still running. `waiting`: Claude has not explained it yet. `list`: it cannot be a card. */
export function statusOf(s: State, w: MarkedWord): "finish" | "waiting" | "list" | "card" {
  if (w.card === undefined) { const part = partOf(w.from); return part && !s.readingParts?.[part]?.done ? "finish" : "waiting"; }
  return cardIdOf(w) ? "card" : "list";
}

/* Training. */

/** The word behind a card, also one of the learner's own. */
export function cardWord(s: State, card: string): Word | undefined {
  const w = s.marked?.words[card];
  if (!w?.card || !w.lemma || !w.meaning) return wordOf(card);
  const art = /^(der|die|das) (.+)$/.exec(w.lemma);
  return { id: w.id, theme: "", de: w.lemma, gender: (art?.[1] as Word["gender"]) ?? null, bare: art?.[2] ?? w.lemma, meaning: w.meaning, ...w.card };
}
const joined = (s: State, now: Date) => markedWords(s).filter((w) => w.at < startOf(dayKey(now)));
/** Cards of marked words that have not been asked yet, from the day after they were marked, the oldest first. */
export const markedNew = (s: State, now: Date): string[] =>
  [...new Set(joined(s, now).sort((a, b) => a.at - b.at).flatMap((w) => cardIdOf(w) ?? []))].filter((id) => !s.cards[id]);
/** How many marked words were asked for the first time today. */
export const markedToday = (s: State, now: Date): number =>
  joined(s, now).filter((w) => { const c = s.cards[cardIdOf(w) ?? ""]; return c && c.reps === 1 && c.last !== null && c.last >= startOf(dayKey(now)); }).length;
