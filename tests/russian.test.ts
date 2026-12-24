import { afterEach, describe, expect, it, vi } from "vitest";
import { TOPICS, USES, WORDS } from "../src/content";
import { VERBS } from "../src/content/forms";
import { STORIES } from "../src/content/stories";
import { parseCommon } from "../src/content/stories/parse";
import { systemFor } from "../src/lib/claude";
import { niceDate } from "../src/lib/dates";
import { deviceLang, setLang, tr } from "../src/lib/lang";
import { emptyState, exportBackup, parseBackup } from "../src/lib/state";
import { en } from "../src/text/en";
import { plural, ru } from "../src/text/ru";

afterEach(() => { setLang("en"); vi.unstubAllGlobals(); });
const files = import.meta.glob<string>("../src/{content,text}/**/*ru.{txt,ts}", { query: "?raw", import: "default", eager: true });

describe("Russian", () => {
  it("is there for every word, topic and exercise", () => {
    const all = [...WORDS.flatMap((w) => [w.meaning, w.sentenceMeaning]), ...[...USES.values()].map((u) => u.meaning), ...VERBS.map((v) => v.meaning),
      ...TOPICS.flatMap((t) => [t.title, t.purpose, ...t.rules, ...t.examples.map((e) => e.meaning), ...t.exercises.map((e) => e.why)]),
      ...STORIES.map((s) => s.about), ...STORIES.map((s) => s.author)];
    // 23 texts name only German forms, such as "sehen, sah, gesehen.". One more means something was left untranslated.
    expect(all.filter((b) => !/[а-яё]/i.test(b.ru)).map((b) => b.ru)).toHaveLength(23);
    for (const b of all) expect(b.ru).not.toBe("");
  });
  it("is there for every common word of the stories", () => {
    const raw = (f: string) => files[`../src/content/stories/${f}`];
    const english = import.meta.glob<string>("../src/content/stories/common.txt", { query: "?raw", import: "default", eager: true });
    for (const [form, g] of parseCommon(Object.values(english)[0], raw("common.ru.txt"))) expect(g.meaning.ru, form).toMatch(/[а-яё]/i);
  });
  it("mixes no Latin letters into Russian words", () => {
    expect(Object.keys(files)).toHaveLength(11);
    for (const [name, text] of Object.entries(files)) expect(text.match(/[a-zäöüß][а-яё]|[а-яё][a-zäöüß]/gi), name).toBeNull();
  });
  it("has text for every English text of the interface", () => {
    const empty = (o: object, at = ""): string[] => Object.entries(o).flatMap(([k, v]) => v && typeof v === "object" ? empty(v, `${at}${k}.`) : v === "" ? [at + k] : []);
    expect(empty(ru)).toEqual(empty(en));
  });
  it("counts correctly", () => {
    expect([1, 2, 5, 11, 12, 21, 22, 111].map((n) => plural(n, "слово", "слова", "слов")))
      .toEqual(["1 слово", "2 слова", "5 слов", "11 слов", "12 слов", "21 слово", "22 слова", "111 слов"]);
  });
  it("is what new learners with a Russian phone get, and only they", () => {
    for (const [phone, lang] of [["ru-RU", "ru"], ["ru", "ru"], ["en-GB", "en"], ["de-DE", "en"]]) { vi.stubGlobal("navigator", { language: phone }); expect(deviceLang()).toBe(lang); }
  });
  it("changes meanings, dates and the language Claude explains in", () => {
    expect(tr({ en: "house", ru: "дом" })).toBe("house");
    setLang("ru");
    expect(tr({ en: "house", ru: "дом" })).toBe("дом");
    expect(niceDate("2027-01-05")).toMatch(/5 января/);
    expect(systemFor("ru")).toContain("Russian"); expect(systemFor("ru")).not.toContain("in simple English");
    expect(systemFor("en")).toContain("in simple English");
  });
  it("is kept in a saved copy, and copies from before it still load", () => {
    const s = emptyState();
    expect(parseBackup(exportBackup(s)).settings.lang).toBeUndefined();
    s.settings.lang = "ru";
    expect(parseBackup(exportBackup(s)).settings.lang).toBe("ru");
  });
});
