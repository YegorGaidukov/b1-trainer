import { describe, expect, it } from "vitest";
import { GAP_SETS, LETTERS } from "../src/content/gaps";
import { goalOf, mark, nextPart, PARTS, score } from "../src/lib/reading";
import { emptyState } from "../src/lib/state";

const plain = (set: (typeof GAP_SETS)[number], part: "s1" | "s2") => set[part].paragraphs.map((p) => p.map((x) => (typeof x === "number" ? set[part].items[x].word : x)).join("")).join("\n");
const count = (text: string) => text.split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length;

describe.each(GAP_SETS)("Sprachbausteine $id", (set) => {
  it("has the numbers of telc Deutsch B1", () => {
    for (const part of ["s1", "s2"] as const) {
      expect(set[part].items).toHaveLength(10);
      expect(set[part].paragraphs.flat().filter((x) => typeof x === "number")).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
      expect(score(set[part].items, Object.fromEntries(set[part].items.map((x, i) => [i, x.answer])), part).points).toBe(15);
      expect(count(plain(set, part))).toBeGreaterThanOrEqual(100); expect(count(plain(set, part))).toBeLessThanOrEqual(175);
    }
  });
  it("offers three different choices in the letter, and fifteen different words for the reply", () => {
    for (const x of set.s1.items) { expect(new Set(x.options).size, x.word).toBe(3); expect(x.options[LETTERS.indexOf(x.answer)]).toBe(x.word); }
    // No letter so often that guessing it pays.
    for (const l of "abc") { const n = set.s1.items.filter((x) => x.answer === l).length; expect(n, l).toBeGreaterThanOrEqual(2); expect(n, l).toBeLessThanOrEqual(5); }
    expect(new Set(set.bank).size).toBe(15);
    expect(new Set(set.s2.items.map((x) => x.answer)).size).toBe(10);
    for (const x of set.s2.items) expect(set.bank[LETTERS.indexOf(x.answer)]).toBe(x.word.toLocaleLowerCase("de"));
  });
  it("has words short enough for three columns", () => { for (const w of set.bank) expect(w.length, w).toBeLessThanOrEqual(12); });
  it("explains every answer in both languages", () => {
    for (const x of [...set.s1.items, ...set.s2.items]) {
      expect(x.why.ru).toMatch(/[а-яё]/i);
      expect(`${x.why.en}${x.why.ru}`).not.toMatch(/·|[a-zäöüß][а-яё]|[а-яё][a-zäöüß]/i);
      for (const why of [x.why.en, x.why.ru]) expect(why.split("*").length % 2, why).toBe(1);
    }
  });
});

it("lets a word of the reply be used once, and a letter in the first part again and again", () => {
  expect(mark({ 0: "c" }, 1, "c", "s2")).toEqual({ 1: "c" });
  expect(mark({ 0: "c" }, 1, "c", "s1")).toEqual({ 0: "c", 1: "c" });
});
it("counts 1.5 points each, and 9 of 15 are the 60 percent", () => {
  expect(PARTS.s1.each).toBe(1.5); expect(goalOf("s1")).toBe(9); expect(goalOf(1)).toBe(15);
});
it("goes through the sets part by part, apart from Lesen", () => {
  const s = emptyState(), done = { given: {}, seconds: 1, done: true, results: [{ at: 1, points: 3, seconds: 1 }] };
  s.readingParts = { "1.1": done, "1.s1": done };
  expect(nextPart(s, GAP_SETS, ["s1", "s2"])).toEqual({ set: "1", part: "s2" });
});
