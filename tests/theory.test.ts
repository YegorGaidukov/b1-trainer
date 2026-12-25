import { describe, expect, it } from "vitest";
import { TOPICS } from "../src/content";
import { VERBS } from "../src/content/forms";
import { ENDINGS } from "../src/lib/article";
import { formsIn } from "../src/lib/forms";
import { figuresOf, pieces, PAGES, plainText, type Figure } from "../src/content/theory";

/** Every string of a figure, however deep. */
const strings = (x: unknown): string[] => typeof x === "string" ? [x] : x && typeof x === "object" ? Object.values(x).flatMap(strings) : [];
/** Every text that exists in both languages. */
const both = (x: unknown): { en: string; ru: string }[] => {
  if (!x || typeof x !== "object") return [];
  return "en" in x && "ru" in x ? [x as { en: string; ru: string }] : Object.values(x).flatMap(both);
};
const page = (id: string) => PAGES.find((p) => p.id === id)!;
const table = (id: string, at = 0) => page(id).figures.filter((f): f is Extract<Figure, { kind: "table" }> => f.kind === "table")[at].rows.map((r) => r.map(plainText));

describe("Theorie", () => {
  it("has twelve short pages", () => {
    expect(PAGES).toHaveLength(12);
    expect(new Set(PAGES.map((p) => p.id)).size).toBe(12);
    for (const p of PAGES) {
      expect(p.figures.length, p.id).toBeGreaterThan(0); expect(p.figures.length, p.id).toBeLessThanOrEqual(3);
      expect(p.rules.length, p.id).toBeLessThanOrEqual(3); expect(p.examples.length, p.id).toBeLessThanOrEqual(2);
    }
  });
  it("has a figure for every topic of Grammatik", () => {
    for (const t of TOPICS) expect(figuresOf(t.id).length, t.id).toBeGreaterThan(0);
  });
  it("explains everything in both languages", () => {
    for (const p of PAGES) for (const b of both(p)) {
      expect(b.en, p.id).toMatch(/[a-z]/i); expect(b.ru, b.en).toMatch(/[а-яё]/i);
      expect(b.ru.match(/[a-zäöüß][а-яё]|[а-яё][a-zäöüß]/gi), b.ru).toBeNull();
      // German stands between stars, the same in both.
      expect((b.en.match(/\*[^*]+\*/g) ?? []).sort(), b.en).toEqual((b.ru.match(/\*[^*]+\*/g) ?? []).sort());
    }
  });
  it("closes every highlight", () => {
    for (const s of PAGES.flatMap(strings)) expect((s.match(/\*/g) ?? []).length % 2, s).toBe(0);
    expect(pieces("mach*st*")).toEqual([{ text: "mach" }, { text: "st", as: "topic" }]);
    expect(pieces("*der:den Mann*!")).toEqual([{ text: "den Mann", as: "der" }, { text: "!" }]);
  });
  it("teaches the same verb forms as Zeiten", () => {
    const forms = (de: string) => { const f = formsIn(VERBS.find((v) => v.de === de)!, "present"); return [f.ich, f.du, f.er, f.wir, f.ihr, f.wir]; };
    const rows = table("endings");
    ["machen", "haben", "sein"].forEach((v, i) => expect(rows.map((r) => r[i + 1]), v).toEqual(forms(v)));
    for (const [ich, du, er, wir] of table("endings", 1)) expect([ich, du, er, wir]).toEqual(forms(wir).slice(0, 4));
  });
  it("gives every noun the article its ending has", () => {
    const f = page("articles").figures.find((x) => x.kind === "genders") as Extract<Figure, { kind: "genders" }>;
    for (const { g, words } of f.rows) for (const w of words) {
      const rule = ENDINGS.find((r) => r.fits.test(plainText(w)) && / always /.test(r.text.en));
      if (rule) expect(rule.gender, w).toBe(g);
    }
  });
});
