import { describe, expect, it } from "vitest";

// The rules marked ✓ in DESIGN.md.
const one = (files: Record<string, string>) => Object.values(files)[0];
const css = one(import.meta.glob<string>("../src/style.css", { query: "?raw", import: "default", eager: true }));
const doc = one(import.meta.glob<string>("../DESIGN.md", { query: "?raw", import: "default", eager: true }));
const icon = one(import.meta.glob<string>("../public/icon.svg", { query: "?raw", import: "default", eager: true }));
const screens = import.meta.glob<string>("../src/ui/*.tsx", { query: "?raw", import: "default", eager: true });

const start = css.indexOf("* { box-sizing");
const roots = css.slice(0, start), rules = css.slice(start).replace(/\/\*[\s\S]*?\*\//g, "");
const tokens = (block: string) => Object.fromEntries([...block.matchAll(/--([\w-]+): (#[0-9a-f]{6});/g)].map((m) => [m[1], m[2]]));
const light = tokens(roots);

const values = (property: string) => [...rules.matchAll(new RegExp(`[ {;]${property}: ([^;}]+)`, "g"))].map((m) => m[1].trim());
const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => { const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

describe("design system", () => {
  it("finds the styles", () => { expect(start).toBeGreaterThan(0); expect(Object.keys(light).length).toBeGreaterThan(20); });

  it("is always light", () => { expect(roots).toContain("color-scheme: only light"); expect(css).not.toContain("prefers-color-scheme"); });

  it("writes colours only as tokens", () => {
    expect(rules.match(/#[0-9a-f]{3,8}\b|\b(rgb|hsl|oklch)a?\(/gi) ?? []).toEqual([]);
    for (const [file, text] of Object.entries(screens)) expect(text.match(/#[0-9a-f]{6}\b|\brgba?\(/gi) ?? [], file).toEqual([]);
  });

  it("takes sizes, tracking and corners from tokens", () => {
    const known = (name: string) => new RegExp(`--${name}: `).test(roots);
    for (const v of values("font-size")) expect(v).toMatch(/^var\(--(small|body|lead|title|heading|big|display)\)$/);
    for (const v of values("letter-spacing")) expect(v).toMatch(/^(0|inherit|var\(--(near|snug|tight)\))$/);
    for (const v of values("border-radius")) expect(v).toMatch(/^(inherit|999px|(var\(--r(-field|-mark|-line)?\)|0)( (var\(--r(-turn|-bend)?\)|0))*)$/);
    for (const m of rules.matchAll(/var\(--([\w-]+)\)/g)) if (m[1] !== "tap") expect(known(m[1]), m[1]).toBe(true);
  });

  const cards = ["words", "tenses", "grammar", "writing", "reading", "exam", "der", "die", "das"].map((c) => ["on-colour", c]);
  const pairs = [["ink", "ground"], ["soft", "ground"], ["paper-ink", "paper"], ["soft", "paper"], ["soft", "done"], ["btn-text", "btn"], ["ink", "key"], ["ink", "key-side"], ["on-black", "black"], ["on-black-soft", "black"], ...cards];
  it("keeps text readable", () => {
    for (const [text, surface] of pairs) expect(contrast(light[text], light[surface]), `${text} on ${surface}`).toBeGreaterThanOrEqual(4.5);
  });

  it("has one palette: the genders are three of the topic colours", () => {
    expect([light.der, light.die, light.das]).toEqual([light.tenses, light.writing, light.exam]);
  });

  it("has the first four cards of Today on the app icon", () => {
    expect([...icon.matchAll(/fill="(#[0-9a-f]{6})"/g)].map((m) => m[1])).toEqual([light.words, light.tenses, light.grammar, light.writing]);
  });

  it("describes the colours that are really used", () => {
    for (const [, name, a] of doc.matchAll(/^\| `--([\w-]+)` \| `(#[0-9a-f]{6})` \|/gm)) {
      expect(light[name], name).toBe(a);
    }
  });
});
