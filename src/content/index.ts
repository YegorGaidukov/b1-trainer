import wordsRaw from "./words.txt?raw";
import grammarRaw from "./grammar.txt?raw";
import wordsRu from "./words.ru.txt?raw";
import grammarRu from "./grammar.ru.txt?raw";
import verbsRaw from "./verbs.txt?raw";
import verbsRu from "./verbs.ru.txt?raw";
import answersRaw from "./answers.txt?raw";
import groupsRaw from "./lookalikes.txt?raw";
import hooksRaw from "./hooks.ru.txt?raw";
import { learningOrder, parseGroups, withUses } from "./order";
import type { Both } from "../lib/lang";
import type { Topic } from "../lib/types";

export type Gender = "der" | "die" | "das";
export interface Word { id: string; theme: string; de: string; gender: Gender | null; bare: string; kind: "noun" | "verb" | "other"; extra: string; meaning: Both; before: string; gap: string; after: string; sentenceMeaning: Both; /** What also counts as right when it is translated. Missing in marked words from before this was asked. */ also?: Both<string[]> }
/** A second sentence for a verb. Its gap is what learners get wrong: the preposition, the form or the case. */
export interface Use { before: string; gap: string; after: string; meaning: Both }
export interface Exercise { id: string; topic: string; kind: "choose" | "type"; before: string; after: string; hint: Both | null; answers: string[]; options: string[]; why: Both }
export interface GrammarTopic { id: Topic; title: Both; purpose: Both; rules: Both[]; examples: { de: string; meaning: Both }[]; exercises: Exercise[] }

/** Straight quotes in the text files become proper ones on screen. */
const quotes = (en: string, ru: string): Both => ({ en: en.replace(/"([^"]*)"/g, "“$1”"), ru: ru.replace(/"([^"]*)"/g, "«$1»") });
const lines = (raw: string) => raw.split(/\r?\n/).filter((l) => l.trim() && !/^#(?!# )/.test(l));
const cells = (line: string) => line.split("|").map((c) => c.trim());
const fail = (what: string, line: string): never => { throw new Error(`${what}: ${line}`); };

const gapIn = (sentence: string, line: string) => { const m = /^([^[]*)\[([^\]]+)\]([^[]*)$/.exec(sentence) ?? fail("sentence needs one [gap]", line); return { before: m[1], gap: m[2], after: m[3] }; };

/** Word lists and their Russian, which is found by the German word. */
export function parseWords(raw: string, ruRaw: string): Word[] {
  let theme = "";
  const out: Word[] = [];
  const russian = new Map(lines(ruRaw).map((l) => { const [de, ...rest] = cells(l); return [de, rest]; }));
  for (const line of lines(raw)) {
    if (line.startsWith("## ")) { theme = line.slice(3).trim(); continue; }
    const c = cells(line);
    if (c.length !== 5) fail("word needs 5 cells", line);
    const [de, extra, en, sentence, sentenceEn] = c;
    const ru = russian.get(de) ?? fail("no Russian for", de);
    if (ru.length !== 2 || !ru[0] || !ru[1]) fail("Russian needs 3 cells", de);
    const art = /^(der|die|das) (.+)$/.exec(de);
    out.push({
      id: `w:${de}`, theme, de, gender: (art?.[1] as Gender) ?? null, bare: art?.[2] ?? de,
      kind: art ? "noun" : /, (hat|ist) /.test(extra) ? "verb" : "other",
      extra: extra === "-" ? "" : extra, meaning: { en, ru: ru[0] }, ...gapIn(sentence, line), sentenceMeaning: { en: sentenceEn, ru: ru[1] },
    });
  }
  if (russian.size !== out.length) fail("Russian for words that are not in the list", `${russian.size}, not ${out.length}`);
  return out;
}

/** What also counts as right when a word is translated, by the German word. */
export function parseAnswers(raw: string): Map<string, Both<string[]>> {
  const list = (cell: string) => cell.split(",").map((x) => x.trim()).filter(Boolean);
  return new Map(lines(raw).map((line) => {
    const c = cells(line);
    if (c.length !== 3) fail("answers need 3 cells", line);
    return [c[0], { en: list(c[1]), ru: list(c[2]) }];
  }));
}
function withAnswers(words: Word[], raw: string): Word[] {
  const answers = parseAnswers(raw);
  if (answers.size !== words.length) fail("answers for another number of words", `${answers.size}, not ${words.length}`);
  return words.map((w) => ({ ...w, also: answers.get(w.de) ?? fail("no answers for", w.de) }));
}

/** The hooks to remember words by, by the id of the word. Every word has one. */
export function parseHooks(raw: string, words: Word[]): Map<string, { text: string; note?: string }> {
  const ids = new Map(words.map((w) => [w.de, w.id])), out = new Map<string, { text: string; note?: string }>();
  for (const line of lines(raw)) {
    const [de, text, note, ...rest] = cells(line), id = ids.get(de) ?? fail("hook for a word that is not in the list", line);
    if (!text || rest.length || out.has(id)) fail("bad hook", line);
    out.set(id, { text, ...(note && { note }) });
  }
  for (const w of words) if (!out.has(w.id)) fail("no hook for", w.de);
  return out;
}

/** The sentences that show how verbs are used, by the id of the verb. */
export function parseUses(raw: string, ruRaw: string): Map<string, Use> {
  const russian = new Map(lines(ruRaw).map((l) => cells(l) as [string, string]));
  const out = new Map(lines(raw).map((line) => {
    const [de, sentence, en] = cells(line);
    if (!en) fail("verb needs 3 cells", line);
    return [`w:${de}`, { ...gapIn(sentence, line), meaning: { en, ru: russian.get(de) ?? fail("no Russian for", de) } }] as const;
  }));
  if (russian.size !== out.size) fail("Russian for verbs that are not in the list", `${russian.size}, not ${out.size}`);
  return out;
}

/** The Russian file has the same lines in the same order, and repeats the German sentence of every example and exercise as a check. */
export function parseGrammar(raw: string, ruRaw: string): GrammarTopic[] {
  const out: GrammarTopic[] = [];
  const english = lines(raw), russian = lines(ruRaw);
  if (english.length !== russian.length) fail("Russian grammar has another number of lines", `${russian.length}, not ${english.length}`);
  english.forEach((line, i) => {
    const t = out.at(-1), ruLine = russian[i], mark = /^(== |- |> )/.exec(line)?.[1] ?? "";
    if (!ruLine.startsWith(mark)) fail("Russian grammar is out of step at", line);
    const ru = cells(ruLine.slice(mark.length));
    if (mark === "== ") {
      const [id, title, purpose] = cells(line.slice(3));
      if (ru[0] !== id) fail("Russian grammar is out of step at", line);
      out.push({ id: id as Topic, title: { en: title, ru: ru[1] }, purpose: { en: purpose, ru: ru[2] }, rules: [], examples: [], exercises: [] });
    } else if (!t) fail("line before first topic", line);
    else if (mark === "- ") t.rules.push(quotes(line.slice(2), ruLine.slice(2)));
    else if (mark === "> ") {
      const [de, en] = cells(line.slice(2));
      if (ru[0] !== de) fail("Russian grammar is out of step at", line);
      t.examples.push({ de, meaning: { en, ru: ru[1] } });
    } else {
      const [kind, sentence, answers, why] = cells(line);
      const parts = sentence.split("___");
      if (parts.length !== 2 || !why || !/^[ct]$/.test(kind)) fail("bad exercise", line);
      if (ru[0] !== sentence || !ru[1]) fail("Russian grammar is out of step at", line);
      const hint = /\s*\(([^)]+)\)$/.exec(parts[1]);
      const list = answers.split(" / ");
      t.exercises.push({
        id: `g:${t.id}:${sentence}`, topic: t.id, kind: kind === "c" ? "choose" : "type",
        before: parts[0], after: hint ? parts[1].slice(0, hint.index) : parts[1], hint: hint && { en: hint[1], ru: ru[2] ?? hint[1] },
        answers: kind === "c" ? [list[0]] : list, options: kind === "c" ? list : [], why: quotes(why, ru[1]),
      });
    }
  });
  return out;
}

export const WORDS = withAnswers(parseWords(wordsRaw, wordsRu), answersRaw);
export const HOOKS = parseHooks(hooksRaw, WORDS);
export const TOPICS = parseGrammar(grammarRaw, grammarRu);
export const USES = parseUses(verbsRaw, verbsRu);
export const wordById = new Map(WORDS.map((w) => [w.id, w]));
export const exerciseById = new Map(TOPICS.flatMap((t) => t.exercises).map((e) => [e.id, e]));
/** Ids of all words in the order in which new ones are introduced. */
export const LEARNING_ORDER = learningOrder(WORDS.map((w) => ({ ...w, verb: w.kind === "verb" })), parseGroups(groupsRaw)).map((de) => `w:${de}`);
/** A verb has two cards: "w:" asks what it means, "v:" how it is used. The second one follows a few words after the first. */
export const CARD_ORDER = withUses(LEARNING_ORDER, (id) => USES.has(id));
export const isUse = (card: string) => card.startsWith("v:");
export const wordOf = (card: string) => wordById.get(card.replace(/^v:/, "w:"));
