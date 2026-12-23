import { describe, expect, it } from "vitest";
import groupsRaw from "../src/content/lookalikes.txt?raw";
import { LEARNING_ORDER, TOPICS, WORDS, wordById } from "../src/content";
import { APART, parseGroups } from "../src/content/order";
import { TASKS } from "../src/content/writing";
import { wordsForTask, usesWord } from "../src/lib/practice";
import { emptyState, exportBackup, parseBackup } from "../src/lib/state";

const w = (de: string) => wordById.get(`w:${de}`)!;

describe("order of new words", () => {
  const groups = parseGroups(groupsRaw);
  it("contains every word once", () => {
    expect([...LEARNING_ORDER].sort()).toEqual(WORDS.map((x) => x.id).sort());
  });
  it("names only words that exist", () => {
    for (const g of groups) for (const de of g) expect(w(de), de).toBeDefined();
  });
  it("keeps easily confused words about three days apart", () => {
    const at = new Map(LEARNING_ORDER.map((id, i) => [id, i]));
    for (const g of groups) for (const a of g) for (const b of g) if (a !== b)
      expect(Math.abs(at.get(`w:${a}`)! - at.get(`w:${b}`)!), `${a} / ${b}`).toBeGreaterThanOrEqual(APART);
  });
  it("mixes the topics within a day", () => {
    for (let i = 0; i + 20 <= LEARNING_ORDER.length; i += 20) {
      const themes = LEARNING_ORDER.slice(i, i + 20).map((id) => wordById.get(id)!.theme);
      expect(new Set(themes).size, `day ${i / 20 + 1}`).toBeGreaterThanOrEqual(8);
    }
  });
});

describe("recent words for an email", () => {
  const now = Date.now(), card = (daysAgo: number) => ({ due: now, stability: 1, difficulty: 5, reps: 1, lapses: 0, state: 2, steps: 0, last: now - daysAgo * 86_400_000 });
  it("gives nothing before any words are learned", () => {
    expect(wordsForTask(emptyState(), TASKS[0], WORDS, now)).toEqual([]);
  });
  it("prefers recent words that fit the task and leaves out old ones", () => {
    const s = emptyState();
    for (const de of ["schwanger", "die Verbindung", "der Ausflug", "vorschlagen"]) s.cards[`w:${de}`] = card(1);
    s.cards["w:ankommen"] = card(20);
    const got = wordsForTask(s, TASKS.find((t) => t.id === "besuch")!, WORDS, now);
    expect(new Set(got)).toEqual(new Set(["w:die Verbindung", "w:der Ausflug", "w:vorschlagen"]));
  });
  it("does not ask for words already used in another email", () => {
    const s = emptyState();
    for (const de of ["die Verbindung", "der Ausflug", "vorschlagen", "das Ziel"]) s.cards[`w:${de}`] = card(1);
    s.texts.kurs = { taskId: "kurs", draft: "", startedAt: null, versions: [{ text: "Der Ausflug war schön.", at: now, correction: null }], waiting: false, words: ["w:der Ausflug"] };
    expect(wordsForTask(s, TASKS.find((t) => t.id === "besuch")!, WORDS, now)).not.toContain("w:der Ausflug");
  });
  it("only uses themes that exist", () => {
    const themes = new Set(WORDS.map((x) => x.theme));
    for (const t of TASKS) for (const x of t.themes) expect(themes.has(x), x).toBe(true);
    expect(TOPICS.length).toBe(8);
  });
  it("notices a word in its different forms", () => {
    expect(usesWord(w("der Ausflug"), "Wir machen einen Ausflug.")).toBe(true);
    expect(usesWord(w("der Ausflug"), "Ich mag Ausflüge.")).toBe(true);
    expect(usesWord(w("vorschlagen"), "Ich schlage vor, dass wir essen gehen.")).toBe(true);
    expect(usesWord(w("vorschlagen"), "Er hat es vorgeschlagen.")).toBe(true);
    expect(usesWord(w("sich freuen auf"), "Ich freue mich auf dich.")).toBe(true);
    expect(usesWord(w("umziehen"), "Wir sind umgezogen.")).toBe(true);
    expect(usesWord(w("günstig"), "Ein günstiges Hotel.")).toBe(true);
    expect(usesWord(w("statt"), "Das Fest findet in der Stadt statt.")).toBe(true);
    expect(usesWord(w("der Ausflug"), "Wir gehen ins Kino.")).toBe(false);
    expect(usesWord(w("die Reise"), "Das ist ein Kreis.")).toBe(false);
  });
  it("keeps the words in a saved copy and still reads copies without them", () => {
    const s = emptyState();
    s.texts.kurs = { taskId: "kurs", draft: "a", startedAt: null, versions: [], waiting: false, words: ["w:das Ziel"] };
    const copy = exportBackup(s);
    expect(parseBackup(copy)).toEqual(s);
    expect(parseBackup(copy.replace(',"words":["w:das Ziel"]', "")).texts.kurs.words).toBeUndefined();
  });
});
