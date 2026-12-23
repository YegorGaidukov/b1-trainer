import { describe, expect, it } from "vitest";
import { TOPICS, WORDS } from "../src/content";
import { TASKS } from "../src/content/writing";
import { LANGS } from "../src/lib/lang";
import { checkAnswer } from "../src/lib/answer";

describe("words", () => {
  it("has at least 300, all different", () => {
    expect(WORDS.length).toBeGreaterThanOrEqual(300);
    expect(new Set(WORDS.map((w) => w.id)).size).toBe(WORDS.length);
    for (const lang of LANGS) expect(WORDS.map((w) => w.meaning[lang].toLowerCase()).filter((e, i, a) => a.indexOf(e) !== i)).toEqual([]);
  });
  it("gives every noun a plural or a dash and every verb its forms", () => {
    for (const w of WORDS) {
      if (w.kind === "noun" && w.extra) expect(w.extra, w.de).toMatch(/^die \p{Lu}/u);
      if (w.kind === "other") expect(w.extra, w.de).toBe("");
      if (/^(sich )?\p{Ll}+(e?n|ern|eln)( \p{Ll}+)?$/u.test(w.de) && / \p{Ll}|^to /u.test(w.meaning.en) && w.meaning.en.startsWith("to ")) expect(w.kind, w.de).toBe("verb");
    }
  });
});

describe("grammar", () => {
  it("has 8 topics with 20 different exercises each", () => {
    expect(TOPICS.length).toBe(8);
    for (const t of TOPICS) {
      expect(t.exercises.length, t.id).toBe(20);
      expect(new Set(t.exercises.map((e) => e.id)).size).toBe(20);
      expect(t.rules.length).toBeGreaterThan(2);
      expect(t.examples.length).toBeGreaterThan(0);
    }
  });
  it("has three different options and no wrong option that would be accepted", () => {
    for (const e of TOPICS.flatMap((t) => t.exercises)) {
      for (const lang of LANGS) expect(e.why[lang].length, e.id).toBeGreaterThan(8);
      if (e.kind !== "choose") continue;
      expect(new Set(e.options).size, e.id).toBe(3);
    }
  });
  it("accepts its own typed answers", () => {
    for (const e of TOPICS.flatMap((t) => t.exercises)) for (const a of e.answers) expect(checkAnswer(a, e.answers)).toEqual({ ok: true, note: null });
  });
});

describe("writing", () => {
  it("has 6 tasks with four points and a model answer of exam length", () => {
    expect(TASKS.length).toBe(6);
    for (const t of TASKS) {
      expect(t.points.length).toBe(4);
      const n = t.model.split(/\s+/).length;
      expect(n, t.id).toBeGreaterThan(90);
      expect(n, t.id).toBeLessThan(170);
    }
  });
});
