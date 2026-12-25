import { describe, expect, it } from "vitest";
import { SETS } from "../src/content/reading";
import { emptyTry, itemsOf, mark, nextPart, PARTS, READING_NOS, score, type ReadingNo } from "../src/lib/reading";
import { emptyDay, emptyState, exportBackup, parseBackup } from "../src/lib/state";
import type { State } from "../src/lib/types";

const count = (text: string) => text.split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length;
const NO: ReadingNo[] = [1, 2, 3];

describe.each(SETS)("set $id", (set) => {
  it("has the numbers of telc Deutsch B1", () => {
    expect([set.headings.length, set.texts.length]).toEqual([10, 5]);
    expect(set.article.questions).toHaveLength(5);
    expect([set.situations.length, set.ads.length]).toEqual([10, 12]);
    for (const part of NO) expect(itemsOf(set, part).length * PARTS[part].each).toBe(PARTS[part].points);
  });
  it("uses every heading and advert once at most, and x one to three times", () => {
    const letters = (part: ReadingNo) => itemsOf(set, part).map((x) => x.answer);
    for (const part of NO) for (const l of letters(part)) expect(PARTS[part].letters).toContain(l);
    expect(new Set(letters(1)).size).toBe(5);
    const none = letters(3).filter((l) => l === "x").length;
    expect(none).toBeGreaterThanOrEqual(1); expect(none).toBeLessThanOrEqual(3);
    expect(new Set(letters(3)).size).toBe(10 - none + 1);
    expect(new Set(letters(2)).size).toBe(3);
  });
  it("has texts as long as in the exam", () => {
    for (const x of set.texts) { expect(count(x.text), x.text).toBeGreaterThanOrEqual(60); expect(count(x.text), x.text).toBeLessThanOrEqual(95); }
    const article = count(set.article.paragraphs.join(" "));
    expect(article).toBeGreaterThanOrEqual(290); expect(article).toBeLessThanOrEqual(400);
    for (const x of set.situations) expect(count(x.text), x.text).toBeLessThanOrEqual(24);
  });
  it("explains every answer in both languages and quotes the text exactly", () => {
    const sources = { 1: set.texts.map((x) => x.text), 2: set.article.questions.map(() => set.article.paragraphs.join(" ")), 3: set.situations.map(() => set.ads.map((a) => a.text).join(" ")) };
    const flat = (s: string) => s.toLowerCase().replace(/[.!?]$/, "");
    for (const part of NO) itemsOf(set, part).forEach((x, i) => {
      expect(x.why.ru).toMatch(/[а-яё]/i);
      expect(`${x.why.en}${x.why.ru}`).not.toMatch(/·|[a-zäöüß][а-яё]|[а-яё][a-zäöüß]/i);
      for (const why of [x.why.en, x.why.ru]) {
        const parts = why.split("*");
        expect(parts.length % 2, why).toBe(1);
        parts.filter((_, k) => k % 2).flatMap((q) => q.split(" … ")).forEach((q) => expect(flat(sources[part][i]), q).toContain(flat(q)));
      }
    });
  });
});

it("moves a heading that is used again, but not the x or an answer to a question", () => {
  expect(mark({ 0: "c", 1: "d" }, 2, "c", 1)).toEqual({ 1: "d", 2: "c" });
  expect(mark({ 0: "x" }, 1, "x", 3)).toEqual({ 0: "x", 1: "x" });
  expect(mark({ 0: "a" }, 1, "a", 2)).toEqual({ 0: "a", 1: "a" });
  expect(mark({ 0: "a" }, 0, "b", 2)).toEqual({ 0: "b" });
});

it("counts points as telc does", () => {
  const all = (part: ReadingNo) => Object.fromEntries(itemsOf(SETS[0], part).map((x, i) => [i, x.answer]));
  for (const part of NO) expect(score(itemsOf(SETS[0], part), all(part), part).points).toBe(25);
  const { 0: _, ...nine } = all(3);
  expect(score(itemsOf(SETS[0], 3), nine, 3)).toEqual({ right: 9, points: 22.5 });
  expect(score(itemsOf(SETS[0], 1), {}, 1)).toEqual({ right: 0, points: 0 });
});

it("goes on with what was started, then takes new parts, then the weakest", () => {
  const s: State = emptyState();
  expect(nextPart(s, SETS, READING_NOS)).toEqual({ set: "1", part: 1 });
  s.readingParts = { "1.1": { given: { 0: "h" }, seconds: 60, done: true, results: [{ at: 1, points: 5, seconds: 60 }] } };
  expect(nextPart(s, SETS, READING_NOS)).toEqual({ set: "1", part: 2 });
  s.readingParts["2.3"] = { ...emptyTry(), given: { 0: "a" } };
  expect(nextPart(s, SETS, READING_NOS)).toEqual({ set: "2", part: 3 });
  for (const set of SETS) for (const part of NO) s.readingParts[`${set.id}.${part}`] = { given: {}, seconds: 1, done: true, results: [{ at: part, points: set.id === "3" ? 10 : 20, seconds: 1 }] };
  expect(nextPart(s, SETS, READING_NOS)).toEqual({ set: "3", part: 1 });
});

it("is kept in a saved copy, and older copies still load", () => {
  const s = emptyState();
  s.days["2026-12-23"] = emptyDay();
  expect(parseBackup(exportBackup(s))).toEqual(s);
  s.readingParts = { "1.3": { given: { 0: "k", 1: "x" }, seconds: 90, done: true, results: [{ at: 5, points: 12.5, seconds: 90 }] } };
  s.days["2026-12-24"] = { ...emptyDay(), reading: 1 };
  expect(parseBackup(exportBackup(s))).toEqual(s);
});
