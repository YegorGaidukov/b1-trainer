import { describe, expect, it } from "vitest";
import { WORDS } from "../src/content";
import { loadStory, STORIES } from "../src/content/stories";
import { articleRule, ENDINGS } from "../src/lib/article";
import { LANGS } from "../src/lib/lang";

const nouns = WORDS.filter((w) => w.gender);
const ruleOf = (de: string) => articleRule(WORDS.find((w) => w.de === de)!)?.en ?? null;

describe("article rules", () => {
  it("explains endings, compounds, people and plurals", () => {
    expect(ruleOf("die Bewerbung")).toBe("The ending *-ung* is always *die*.");
    expect(ruleOf("die Fahrkarte")).toBe("The last part decides: *die Karte*, so *die Fahrkarte*.");
    expect(ruleOf("der Kunde")).toBe("A man is *der*, a woman is *die*: *die Kundin*.");
    expect(ruleOf("die Nebenkosten")).toContain("plural");
  });
  it("names the same German words in Russian, in the same order", () => {
    const german = (x: string) => x.match(/\*[^*]+\*/g);
    for (const w of nouns) { const r = articleRule(w); if (r) { expect(german(r.ru), w.de).toEqual(german(r.en)); expect(r.ru, w.de).toMatch(/[а-яё]/i); } }
  });
  it("says nothing where there is no rule", () => { for (const de of ["der Müll", "die Wahl", "das Ziel"]) expect(ruleOf(de), de).toBeNull(); });
  it("never names another article than the word has", () => {
    for (const w of nouns) { const r = articleRule(w); if (r) for (const lang of LANGS) expect(r[lang], w.de).toMatch(new RegExp(`\\*${w.gender}\\b`)); }
  });
  it("names a last part that is in the word and has its article", () => {
    for (const w of nouns) {
      const m = articleRule(w)?.en.match(/^The last part decides: \*(der|die|das) (.+?)\*/);
      if (m) { expect(m[1], w.de).toBe(w.gender); expect(w.bare.endsWith(m[2].toLowerCase()), w.de).toBe(true); }
    }
  });
  it("says always only where no noun in the app is different", async () => {
    const all = nouns.map((w) => w.de);
    for (const s of STORIES) for (const p of await loadStory(s.id)) for (const x of p) for (const g of x.glosses) if (/^(der|die|das) \p{Lu}/u.test(g.lemma) && !g.lemma.includes("(plural)")) all.push(g.lemma.split(/[,(]/)[0].trim());
    expect(all.length).toBeGreaterThan(400);
    for (const r of ENDINGS.filter((x) => / always /.test(x.text.en) && !/nearly/.test(x.text.en))) for (const de of all) if (r.fits.test(de.slice(4))) expect(de.slice(0, 3), de).toBe(r.gender);
  });
  it("uses every ending", () => { for (const r of ENDINGS) expect(nouns.some((w) => articleRule(w) === r.text), r.text.en).toBe(true); });
});
