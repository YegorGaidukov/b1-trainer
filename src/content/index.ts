import wordsRaw from "./words.txt?raw";
import grammarRaw from "./grammar.txt?raw";
import groupsRaw from "./lookalikes.txt?raw";
import { learningOrder, parseGroups } from "./order";
import type { Topic } from "../lib/types";

export type Gender = "der" | "die" | "das";
export interface Word { id: string; theme: string; de: string; gender: Gender | null; bare: string; kind: "noun" | "verb" | "other"; extra: string; en: string; before: string; gap: string; after: string; sentenceEn: string }
export interface Exercise { id: string; topic: string; kind: "choose" | "type"; before: string; after: string; hint: string | null; answers: string[]; options: string[]; why: string }
export interface GrammarTopic { id: Topic; title: string; purpose: string; rules: string[]; examples: { de: string; en: string }[]; exercises: Exercise[] }

/** Straight quotes in the text files become proper ones on screen. */
const quotes = (s: string) => s.replace(/"([^"]*)"/g, "“$1”");
const cells = (line: string) => line.split("|").map((c) => c.trim());
const fail = (what: string, line: string): never => { throw new Error(`${what}: ${line}`); };

export function parseWords(raw: string): Word[] {
  let theme = "";
  const out: Word[] = [];
  for (const line of raw.split(/\r?\n/)) {
    if (line.startsWith("## ")) { theme = line.slice(3).trim(); continue; }
    if (!line.trim() || line.startsWith("#")) continue;
    const c = cells(line);
    if (c.length !== 5) fail("word needs 5 cells", line);
    const [de, extra, en, sentence, sentenceEn] = c;
    const m = /^([^[]*)\[([^\]]+)\]([^[]*)$/.exec(sentence) ?? fail("sentence needs one [gap]", line);
    const art = /^(der|die|das) (.+)$/.exec(de);
    out.push({
      id: `w:${de}`, theme, de, gender: (art?.[1] as Gender) ?? null, bare: art?.[2] ?? de,
      kind: art ? "noun" : /, (hat|ist) /.test(extra) ? "verb" : "other",
      extra: extra === "-" ? "" : extra, en, before: m[1], gap: m[2], after: m[3], sentenceEn,
    });
  }
  return out;
}

export function parseGrammar(raw: string): GrammarTopic[] {
  const out: GrammarTopic[] = [];
  for (const line of raw.split(/\r?\n/)) {
    if (!line.trim() || line.startsWith("#")) continue;
    const t = out.at(-1);
    if (line.startsWith("== ")) {
      const [id, title, purpose] = cells(line.slice(3));
      out.push({ id: id as Topic, title, purpose, rules: [], examples: [], exercises: [] });
    } else if (!t) fail("line before first topic", line);
    else if (line.startsWith("- ")) t.rules.push(quotes(line.slice(2)));
    else if (line.startsWith("> ")) { const [de, en] = cells(line.slice(2)); t.examples.push({ de, en }); }
    else {
      const [kind, sentence, answers, why] = cells(line);
      const parts = sentence.split("___");
      if (parts.length !== 2 || !why || !/^[ct]$/.test(kind)) fail("bad exercise", line);
      const hint = /\s*\(([^)]+)\)$/.exec(parts[1]);
      const list = answers.split(" / ");
      t.exercises.push({
        id: `g:${t.id}:${sentence}`, topic: t.id, kind: kind === "c" ? "choose" : "type",
        before: parts[0], after: hint ? parts[1].slice(0, hint.index) : parts[1], hint: hint?.[1] ?? null,
        answers: kind === "c" ? [list[0]] : list, options: kind === "c" ? list : [], why: quotes(why),
      });
    }
  }
  return out;
}

export const WORDS = parseWords(wordsRaw);
export const TOPICS = parseGrammar(grammarRaw);
export const wordById = new Map(WORDS.map((w) => [w.id, w]));
export const exerciseById = new Map(TOPICS.flatMap((t) => t.exercises).map((e) => [e.id, e]));
/** Ids of all words in the order in which new ones are introduced. */
export const LEARNING_ORDER = learningOrder(WORDS, parseGroups(groupsRaw)).map((de) => `w:${de}`);
