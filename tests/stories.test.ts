import { describe, expect, it } from "vitest";
import { STORIES } from "../src/content/stories";
import { parseCommon, parseStory } from "../src/content/stories/parse";
import { emptyState, exportBackup, parseBackup } from "../src/lib/state";

const raw = import.meta.glob<string>("../src/content/stories/*.txt", { query: "?raw", import: "default", eager: true });
const common = parseCommon(raw["../src/content/stories/common.txt"], raw["../src/content/stories/common.ru.txt"]);
const at = (story: ReturnType<typeof parseStory>, s: number, word: string, nth = 0) => {
  const x = story.paragraphs.flat()[s];
  return x.glosses[x.parts.filter((p) => p.text === word)[nth].g!];
};

describe("story format", () => {
  const small = parseCommon("der = der | the\ner = er | he\nmir = ich | me", "der = (артикль)\ner = он\nmir = мне");
  it("joins the parts of one verb and keeps the text unchanged", () => {
    const s = parseStory("P\nD Er steht auf.\nE He gets up.\nG steht+auf = aufstehen | to get up", "E Он встаёт.\nG steht+auf = вставать", small);
    expect(s.problems).toEqual([]);
    expect(at(s, 0, "steht")).toBe(at(s, 0, "auf"));
    expect(s.paragraphs[0][0].parts.map((p) => p.text).join("")).toBe("Er steht auf.");
  });
  it("tells two uses of one word apart", () => {
    const s = parseStory("P\nD Der Mann, der lacht.\nE The man who laughs.\nG Mann = der Mann | man\nG lacht = lachen | to laugh\nG der#2 = der | who", "E Мужчина, который смеётся.\nG Mann = мужчина\nG lacht = смеяться\nG der#2 = который", small);
    expect(s.problems).toEqual([]);
    expect(at(s, 0, "Der").meaning).toEqual({ en: "the", ru: "(артикль)" });
    expect(at(s, 0, "der").meaning).toEqual({ en: "who", ru: "который" });
  });
  it("carries a meaning on until it is explained anew", () => {
    const s = parseStory("P\nD Er lacht.\nE He laughs.\nG lacht = lachen | to laugh\nD Er lacht.\nE He laughs.\nD Er lacht.\nE He mocks.\nG lacht = lachen | to mock", "E Он смеётся.\nG lacht = смеяться\nE Он смеётся.\nE Он насмехается.\nG lacht = насмехаться", small);
    expect([0, 1, 2].map((i) => at(s, i, "lacht").meaning.en)).toEqual(["to laugh", "to laugh", "to mock"]);
    expect([0, 1, 2].map((i) => at(s, i, "lacht").meaning.ru)).toEqual(["смеяться", "смеяться", "насмехаться"]);
  });
  it("reports words without a meaning and glosses without a word", () => {
    const s = parseStory("P\nD Er lacht.\nE He laughs.\nG weint = weinen | to cry", "E Он смеётся.\nG weint = плакать", small);
    expect(s.problems).toHaveLength(2);
  });
  it("reports missing and extra Russian", () => {
    const german = "P\nD Er lacht.\nE He laughs.\nG lacht = lachen | to laugh";
    expect(parseStory(german, "E Он смеётся.", small).problems).toHaveLength(1);
    expect(parseStory(german, "E Он смеётся.\nG lacht = смеяться\nG weint = плакать", small).problems).toHaveLength(1);
    expect(parseStory(german, "E Он смеётся.\nG lacht = смеяться\nE Лишнее.", small).problems).toHaveLength(1);
  });
});

describe.each(STORIES)("$title", (story) => {
  const text = raw[`../src/content/stories/${story.id}.txt`];
  const { paragraphs, problems } = parseStory(text ?? "", raw[`../src/content/stories/${story.id}.ru.txt`] ?? "", common);
  it("explains every word and translates every sentence", () => {
    expect(problems).toEqual([]);
    expect(paragraphs.every((p) => p.length > 0)).toBe(true);
    expect(Math.abs(paragraphs.flat().flatMap((s) => s.parts.filter((p) => p.g !== null)).length - story.words)).toBeLessThan(story.words * 0.05);
  });
  it("gives believable plurals", () => {
    for (const g of paragraphs.flat().flatMap((s) => s.glosses)) {
      const m = g.lemma.match(/^(?:der|die|das) ([A-ZÄÖÜ]\S*), die (\S+)/);
      expect(g.lemma).not.toMatch(/, (-|¨)/);
      if (m) expect(m[2].length - m[1].length, g.lemma).toBeLessThanOrEqual(3);
    }
  });
  it("uses today's spelling and no middle dots", () => {
    expect(text).not.toMatch(/·/);
    for (const s of paragraphs.flat()) expect(s.de).not.toMatch(/\b(daß|muß|läßt|gieng|seyn|Thür|bey|jezt|wußte|mißbrauche)\b/i);
  });
});

it("keeps the reading place in a saved copy and reads older copies", () => {
  const s = emptyState();
  expect(parseBackup(exportBackup(s)).reading).toBeUndefined();
  s.reading = { gesetz: { at: 3, done: false } };
  expect(parseBackup(exportBackup(s))).toEqual(s);
});
