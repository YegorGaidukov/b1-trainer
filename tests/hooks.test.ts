import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { HOOKS, parseHooks, WORDS } from "../src/content";
import { gradeOf } from "../src/lib/answer";
import { hookOf, isHook, LINE, OWN_LENGTH, setHook } from "../src/lib/hooks";
import { setLang } from "../src/lib/lang";
import { addMark, explain, markedWords, removeWord } from "../src/lib/marks";
import { emptyState, exportBackup, parseBackup } from "../src/lib/state";

beforeEach(() => setLang("ru"));
afterEach(() => setLang("en"));
const id = "w:die Miete", now = new Date("2027-01-10T18:00:00");

describe("the hooks of the app", () => {
  it("are there for every word", () => { expect([...HOOKS.keys()].sort()).toEqual(WORDS.map((w) => w.id).sort()); });
  it("have a counterpart, fit on a line and never show the German word", () => {
    for (const [word, h] of HOOKS) { expect(isHook(h.text), `${word}: ${h.text}`).toBe(true); expect(h.text.replaceAll("*", "").length, `${word}: ${h.text}`).toBeLessThanOrEqual(LINE); }
  });
  it("are all different", () => { expect(new Set([...HOOKS.values()].map((h) => h.text)).size).toBe(HOOKS.size); });
  it("are refused for unknown words, twice, or when one is missing", () => {
    const two = WORDS.slice(0, 2), line = (i: number) => `${two[i].de} | *Раз*.`;
    expect(parseHooks(`${line(0)}\n${line(1)} | Два.`, two).get(two[1].id)).toEqual({ text: "*Раз*.", note: "Два." });
    expect(() => parseHooks(line(0), two)).toThrow("no hook for");
    expect(() => parseHooks(`${line(0)}\n${line(0)}\n${line(1)}`, two)).toThrow("bad hook");
    expect(() => parseHooks("der Quatsch | *Раз*.", two)).toThrow("not in the list");
  });
});

describe("the learner's own hook", () => {
  it("comes before the one of the app, and an empty one brings that back", () => {
    const s = emptyState();
    setHook(s, id, "  Митя   сдал квартиру ");
    expect(hookOf(s, id)).toEqual({ text: "Митя сдал квартиру", own: true });
    setHook(s, id, " ");
    expect(hookOf(s, id)).toEqual(HOOKS.get(id)); expect(s.hooks).toEqual({});
  });
  it("has a longest length", () => { const s = emptyState(); setHook(s, id, "я".repeat(99)); expect(s.hooks![id]).toHaveLength(OWN_LENGTH); });
  it("is in a saved copy, and a copy from before still loads", () => {
    const s = emptyState();
    expect(parseBackup(exportBackup(s)).hooks).toBeUndefined();
    setHook(s, id, "Митя сдал квартиру");
    expect(parseBackup(exportBackup(s))).toEqual(s);
  });
  it("goes with a marked word that is removed", () => {
    const s = emptyState(), both = { en: "surroundings", ru: "окрестности" };
    addMark(s, { sentence: "Die Umgebung ist schön.", start: 4, text: "Umgebung", from: "story:kaese" }, now);
    const own = markedWords(s)[0].id;
    explain(s, own, { lemma: "die Umgebung", meaning: both, same: null, card: { kind: "noun", extra: "", before: "Die ", gap: "Umgebung", after: " ist schön.", sentenceMeaning: both, hook: "Вокруг одни *умники*." } }, now);
    expect(parseBackup(exportBackup(s))).toEqual(s);
    expect(hookOf(s, own)).toEqual({ text: "Вокруг одни *умники*." });
    setHook(s, own, "Моя"); removeWord(s, own);
    expect(s.hooks).toEqual({}); expect(hookOf(s, own)).toBeNull();
  });
});

it("makes a right answer hard when the hint was opened", () => {
  const right = { ok: true, note: null }, wrong = { ok: false, note: null };
  expect([gradeOf(right), gradeOf(right, true), gradeOf(wrong, true)]).toEqual(["good", "hard", "again"]);
});

it("shows no hooks in English", () => { setLang("en"); expect(hookOf(emptyState(), id)).toBeNull(); });
