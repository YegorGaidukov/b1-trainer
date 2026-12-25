import { describe, expect, it } from "vitest";
import { TOPICS } from "../src/content";
import { VERBS } from "../src/content/forms";
import { ENDINGS } from "../src/lib/article";
import { formsIn } from "../src/lib/forms";
import { LANGS } from "../src/lib/lang";
import { ALT, GROUPS, pagesOf, pieces, PAGES, plainText, type Page, type Scheme } from "../src/content/theory";
import { whole } from "../src/ui/Figure";

/** Every string, however deep. */
const strings = (x: unknown): string[] => typeof x === "string" ? [x] : x && typeof x === "object" ? Object.values(x).flatMap(strings) : [];
/** Every string that a learner with this language sees, the German too. */
const inLang = (x: unknown, lang: "en" | "ru"): string[] => typeof x === "string" ? [x] : !x || typeof x !== "object" ? []
  : "en" in x && "ru" in x ? inLang(x[lang], lang) : Object.values(x).flatMap((y) => inLang(y, lang));
const page = (id: string) => PAGES.find((p) => p.id === id)!;
const views = (p: Page, lang: "en" | "ru") => Array.isArray(p.views) ? p.views : p.views[lang];
const schemes = <K extends Scheme["kind"]>(id: string, kind: K) => views(page(id), "ru").map((v) => v.scheme).filter((s): s is Extract<Scheme, { kind: K }> => s.kind === kind);

describe("Theorie", () => {
  it("has twelve short pages in three groups", () => {
    expect(new Set(PAGES.map((p) => p.id)).size).toBe(12);
    expect(GROUPS.flat()).toEqual(PAGES);
    for (const p of PAGES) for (const lang of LANGS) {
      const vs = views(p, lang);
      expect(vs.length, p.id).toBeGreaterThan(0); expect(vs[p.first ?? 0], p.id).toBeDefined();
      if (vs.length > 1) for (const v of vs) expect(v.tab, p.id).toBeTruthy();
      expect(p.folds[lang].length, p.id).toBeGreaterThan(0); expect(p.folds[lang].length, p.id).toBeLessThanOrEqual(3);
      expect(new Set(p.folds[lang].map((f) => f.title)).size, p.id).toBe(p.folds[lang].length);
      for (const f of p.folds[lang]) expect(f.text || f.pairs, f.title).toBeTruthy();
      // One sentence says the rule. Prepositions need none, because the two questions say it.
      for (const v of vs) if (p.id !== "prepositions") expect(v.lead ?? v.note ?? p.lead, p.id).toBeTruthy();
    }
  });
  it("has a scheme for every topic of Grammatik", () => {
    for (const t of TOPICS) expect(pagesOf(t.id).length, t.id).toBeGreaterThan(0);
  });
  it("explains everything in both languages", () => {
    for (const p of [...PAGES, ALT]) {
      for (const s of inLang(p, "ru")) expect(s.match(/[a-zäöüß][а-яё]|[а-яё][a-zäöüß]/gi), s).toBeNull();
      for (const s of inLang(p, "en")) { expect(s).not.toBe(""); expect(s).not.toMatch(/[а-яё]/i); }
    }
    for (const p of PAGES) for (const v of views(p, "ru")) for (const x of [v.lead, v.note, p.lead]) if (x) expect(x.ru).toMatch(/[а-яё]/i);
  });
  it("says the rule itself and does not compare the languages", () => {
    for (const s of PAGES.flatMap(strings)) expect(s).not.toMatch(/по-русски|по-немецки|в русском|мешает русский|\bin English|^English |^German /i);
  });
  it("closes every highlight", () => {
    for (const s of PAGES.flatMap(strings)) expect((s.match(/\*/g) ?? []).length % 2, s).toBe(0);
    expect(pieces("mach*st*")).toEqual([{ text: "mach" }, { text: "st", as: "topic" }]);
    expect(pieces("*der:den Mann*!")).toEqual([{ text: "den Mann", as: "der" }, { text: "!" }]);
  });
  it("does not break an ending from its hyphen", () => {
    expect(whole("und -en, *-e*, be-, Haus-tür")).toBe("und -\u2060en, *-\u2060e*, be-, Haus-tür");
    expect(whole("По-русски")).toBe("По-\u2060русски");
  });
  it("teaches the same verb forms as Zeiten", () => {
    ["machen", "haben", "sein"].forEach((de, i) => {
      const f = formsIn(VERBS.find((v) => v.de === de)!, "present");
      expect(schemes("endings", "persons")[i].rows.map((r) => plainText(r[0])), de).toEqual([`ich ${f.ich}`, `du ${f.du}`, `er ${f.er}`, `wir ${f.wir}`, `ihr ${f.ihr}`, `sie ${f.wir}`]);
    });
  });
  it("gives every noun the article its ending has", () => {
    for (const { of, words } of schemes("articles", "nouns")[0].rows) for (const [de] of words) {
      const rule = ENDINGS.find((r) => r.fits.test(plainText(de)) && / always /.test(r.text.en));
      if (rule) expect(rule.gender, de).toBe(of);
    }
  });
  it("uses the same articles for the cases and for the relative clauses", () => {
    const cases = schemes("cases", "cases")[0].rows;
    schemes("relative", "jobs").forEach((s, i) => {
      const articles = cases[i].cells.map((c) => plainText(c).split(" ")[0]);
      expect(s.of).toBe(cases[i].of);
      // Only the Dativ plural is longer.
      expect(s.rows.map((r) => r[0])).toEqual(s.of === "topic" ? [...articles.slice(0, 2), "denen"] : articles);
    });
  });
});
