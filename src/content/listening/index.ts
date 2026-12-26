import type { Both } from "../../lib/lang";
import audio from "./audio.json";
import { set1 } from "./1";
import { set2 } from "./2";
import { set3 } from "./3";
import { set4 } from "./4";
import { set5 } from "./5";
import { set6 } from "./6";

/**
 * Hören in the format of telc Deutsch B1. Everything is written for this app, nothing is taken from telc.
 * The recordings are made from these texts by a speech model. `audio.json` says for every recording which text it was made from,
 * so a text cannot change without its recording (see tests/listening.test.ts).
 */
interface Item { /** What is right or wrong about it. */ says: string; right: boolean; why: Both }
/** Somebody speaks alone. `who` is the voice, `at` is where one hears it. */
export interface Spoken extends Item { who: string; at?: "phone" | "hall"; text: string }
export interface ListeningSource {
  id: string;
  /** Part 1: five people answer the same question. */
  question: string; people: Spoken[];
  /** Part 2: one conversation. Every line is "voice: what is said". `names`: what the people are called. */
  talk: { about: string; names: Record<string, string>; lines: string; items: (Item & { /** The line that decides it, counted from 1. */ line: number })[] };
  /** Part 3: five announcements. */
  calls: Spoken[];
}

export interface HeardItem { says: string; answer: "+" | "-"; why: Both; /** Which recording of the part it belongs to. */ clip: number; /** In a conversation: the line that decides it, counted from 0. */ line?: number }
/** One recording: its file, how long it is, when each line starts, and what is said. */
export interface Clip { file: string; seconds: number; at: number[]; lines: { who: string; name?: string; text: string }[] }
export interface HeardPart { about: string; items: HeardItem[]; clips: Clip[] }
export interface ListeningSet { id: string; h1: HeardPart; h2: HeardPart; h3: HeardPart }

const files: Record<string, Omit<Clip, "lines">> = audio;
const clip = (name: string, lines: Clip["lines"]): Clip => ({ ...(files[name] ?? { file: "", seconds: 0, at: [] }), lines });
const item = (x: Item, at: number): HeardItem => ({ says: x.says, answer: x.right ? "+" : "-", why: x.why, clip: at });
export const linesOf = (talk: string) => talk.trim().split("\n").map((l) => { const at = l.indexOf(": "); return { who: l.slice(0, at), text: l.slice(at + 2) }; });

export function build(s: ListeningSource): ListeningSet {
  const alone = (about: string, all: Spoken[], first: number): HeardPart => ({ about, items: all.map(item), clips: all.map((x, i) => clip(`${s.id}-${first + i}`, [{ who: x.who, text: x.text }])) });
  return {
    id: s.id, h1: alone(s.question, s.people, 41), h3: alone("", s.calls, 56),
    h2: { about: s.talk.about, items: s.talk.items.map((x) => ({ ...item(x, 0), line: x.line - 1 })), clips: [clip(`${s.id}-46`, linesOf(s.talk.lines).map((l) => ({ ...l, name: s.talk.names[l.who] })))] },
  };
}

export const LISTENING_SETS: ListeningSet[] = [set1, set2, set3, set4, set5, set6].map(build);
