import { describe, expect, it } from "vitest";
import { dayKey, daysBetween } from "../src/lib/dates";
import { checkAnswer, sameSpelling } from "../src/lib/answer";
import { isDue, newCard, review } from "../src/lib/srs";
import { newWordsToday, wordQueue, stopNewWordsOn, repeatOf, stageOf } from "../src/lib/plan";
import { writingScore, mistakeCards, estimate } from "../src/lib/score";
import { emptyState, parseBackup, exportBackup } from "../src/lib/state";

const at = (s: string) => new Date(s);

describe("dates", () => {
  it("uses the local calendar day", () => {
    expect(dayKey(new Date(2026, 11, 24, 23, 59))).toBe("2026-12-24");
    expect(dayKey(new Date(2026, 11, 25, 0, 1))).toBe("2026-12-25");
  });
  it("counts days across the clock change", () => {
    expect(daysBetween("2026-12-24", "2027-02-16")).toBe(54);
    expect(daysBetween("2027-03-27", "2027-03-29")).toBe(2);
  });
});

describe("sameSpelling", () => {
  it("lets no mistake through, not even in a capital, an umlaut or one letter", () => {
    expect(sameSpelling(" die  Kenntnisse. ", "die Kenntnisse")).toBe(true);
    for (const typed of ["die kenntnisse", "Die Kenntnisse", "die Kentnisse", "Kenntnisse", "der Kenntnisse", ""]) expect(sameSpelling(typed, "die Kenntnisse"), typed).toBe(false);
    expect(sameSpelling("die Pruefung", "die Prüfung")).toBe(false);
  });
  it("takes ae for ä on a computer, where the key may be missing", () => {
    expect(sameSpelling("die Uebung", "die Übung", true)).toBe(true);
    expect(sameSpelling("die Strasse", "die Straße", true)).toBe(true);
    expect(sameSpelling("die uebung", "die Übung", true)).toBe(false);
  });
});

describe("checkAnswer", () => {
  it("accepts the exact answer and trims spaces", () => {
    expect(checkAnswer("  die  Wohnung ", ["die Wohnung"])).toEqual({ ok: true, note: null });
  });
  it("counts a wrong article as wrong", () => {
    expect(checkAnswer("der Wohnung", ["die Wohnung"])).toEqual({ ok: false, note: "article" });
  });
  it("counts a missing article as wrong", () => {
    expect(checkAnswer("Wohnung", ["die Wohnung"])).toEqual({ ok: false, note: "article" });
  });
  it("accepts wrong capitals but says so", () => {
    expect(checkAnswer("die wohnung", ["die Wohnung"])).toEqual({ ok: true, note: "capital" });
  });
  it("does not complain about the first letter of a sentence gap", () => {
    expect(checkAnswer("Weil", ["weil"])).toEqual({ ok: true, note: null });
  });
  it("accepts ae, oe, ue and ss but says so", () => {
    expect(checkAnswer("die Pruefung", ["die Prüfung"])).toEqual({ ok: true, note: "umlaut" });
    expect(checkAnswer("die Strasse", ["die Straße"])).toEqual({ ok: true, note: "umlaut" });
  });
  it("does not accept a missing umlaut", () => {
    expect(checkAnswer("konnte", ["könnte"]).ok).toBe(false);
  });
  it("marks one wrong letter as close, still wrong", () => {
    expect(checkAnswer("die Wohnumg", ["die Wohnung"])).toEqual({ ok: false, note: "close" });
  });
  it("does not call short grammar words close", () => {
    expect(checkAnswer("dem", ["den"])).toEqual({ ok: false, note: null });
  });
  it("handles an empty answer and phone punctuation", () => {
    expect(checkAnswer("   ", ["weil"])).toEqual({ ok: false, note: null });
    expect(checkAnswer("geht’s.", ["geht's"])).toEqual({ ok: true, note: null });
  });
  it("accepts any listed variant", () => {
    expect(checkAnswer("wegen dem", ["wegen des", "wegen dem"]).ok).toBe(true);
  });
});

describe("scheduling", () => {
  it("shows a right answer later than a wrong one", () => {
    const now = at("2026-12-24T10:00:00");
    const good = review(newCard(now), "good", now);
    const again = review(newCard(now), "again", now);
    expect(isDue(good, at("2026-12-24T10:00:30"))).toBe(false);
    expect(good.due).toBeGreaterThan(again.due);
  });
  it("shows every word reviewed before the last day again by then", () => {
    let c = newCard(at("2027-01-20T10:00:00"));
    while (c.due < at("2027-02-15T00:00:00").getTime()) {
      c = review(c, "easy", new Date(c.due), "2027-02-16");
      expect(c.due).toBeLessThan(at("2027-02-16T00:00:00").getTime());
    }
    expect(c.reps).toBeGreaterThan(1);
  });
  it("does not schedule a review for tomorrow in the past when the exam is over", () => {
    const now = at("2027-03-01T10:00:00");
    const c = review(newCard(now), "good", now, "2027-02-16");
    expect(c.due).toBeGreaterThan(now.getTime());
  });
});

describe("daily plan", () => {
  it("stops new words 8 days before the exam", () => {
    expect(stopNewWordsOn("2027-02-16")).toBe("2027-02-08");
    expect(newWordsToday({ unseen: 300, today: "2027-02-08", examDate: "2027-02-16", minutes: 90, due: 0, learnedToday: 0 })).toBe(0);
  });
  it("gives about 20 a day at 90 minutes", () => {
    expect(newWordsToday({ unseen: 900, today: "2026-12-24", examDate: "2027-02-16", minutes: 90, due: 0, learnedToday: 0 })).toBe(20);
  });
  it("keeps the pace when fewer words are left, so each gets more reviews before the exam", () => {
    expect(newWordsToday({ unseen: 92, today: "2026-12-24", examDate: "2027-02-16", minutes: 90, due: 0, learnedToday: 0 })).toBe(20);
  });
  it("counts words already learned today", () => {
    expect(newWordsToday({ unseen: 880, today: "2026-12-24", examDate: "2027-02-16", minutes: 90, due: 0, learnedToday: 20 })).toBe(0);
  });
  it("drops new words when many are due after missed days", () => {
    expect(newWordsToday({ unseen: 900, today: "2027-01-10", examDate: "2027-02-16", minutes: 90, due: 100, learnedToday: 0 })).toBe(0);
  });
  it("works without an exam date", () => {
    expect(newWordsToday({ unseen: 900, today: "2026-12-24", examDate: null, minutes: 60, due: 0, learnedToday: 0 })).toBe(14);
  });
  it("caps the pile of due words, most overdue first", () => {
    const s = emptyState();
    const now = at("2027-01-10T09:00:00");
    const ids = Array.from({ length: 200 }, (_, i) => `w${i}`);
    ids.forEach((id, i) => (s.cards[id] = { ...newCard(now), due: now.getTime() - (i + 1) * 1000, reps: 1 }));
    const q = wordQueue(s, ids, now);
    expect(q.length).toBe(60);
    expect(q[0]).toEqual({ id: "w199", isNew: false });
  });
  it("asks for the German word four times out of five, first on its own because of the article, and once for its translation", () => {
    expect([0, 1, 2, 3, 4, 5, 6, 7].map((r) => stageOf(r))).toEqual(["choose", "type", "sentence", "type", "sentence", "translate", "type", "sentence"]);
  });
  it("asks a missed translation again in the same way, and after any other mistake the word itself", () => {
    expect([1, 2, 3, 4, 5, 6, 7].map((reps) => repeatOf(reps))).toEqual(["type", "type", "type", "type", "type", "translate", "type"]);
  });
});

describe("writing score", () => {
  it("scores 5/3/1/0 times three", () => {
    expect(writingScore({ task: "A", communication: "A", accuracy: "A" })).toBe(45);
    expect(writingScore({ task: "A", communication: "B", accuracy: "C" })).toBe(27);
  });
  it("gives zero only when the text is off the topic", () => {
    expect(writingScore({ task: "A", communication: "A", accuracy: "A" }, true)).toBe(0);
  });
  it("takes only its own points away for a D", () => {
    expect(writingScore({ task: "A", communication: "A", accuracy: "D" })).toBe(30);
    expect(writingScore({ task: "D", communication: "B", accuracy: "B" })).toBe(18);
    expect(writingScore({ task: "A", communication: "D", accuracy: "C" })).toBe(18);
  });
  const base = { original: "", reason: "r", topic: "cases" as const };
  it("makes a gap card from a corrected sentence", () => {
    const [c] = mistakeCards("t1", [{ ...base, sentence: "Ich warte auf den Bus.", answer: "den" }]);
    expect(c).toMatchObject({ before: "Ich warte auf ", answer: "den", after: " Bus.", topic: "cases" });
  });
  it("skips a gap that is missing or appears twice", () => {
    expect(mistakeCards("t1", [{ ...base, sentence: "Ich komme.", answer: "den" }])).toEqual([]);
    expect(mistakeCards("t1", [{ ...base, sentence: "Den Mann und den Hund sehe ich den Tag.", answer: "den" }])).toEqual([]);
  });
  it("matches whole words only", () => {
    const [c] = mistakeCards("t1", [{ ...base, sentence: "Der Garten gehört der Frau.", answer: "der" }]);
    expect(c.before).toBe("Der Garten gehört ");
  });
  it("says nothing until there is enough data", () => {
    expect(estimate([], 0)).toBeNull();
    expect(estimate([30, 27], 100)).toBeNull();
    expect(estimate([27, 27, 27], 100)).toEqual({ points: 27, of: 45, pass: true });
  });
});

describe("backup", () => {
  it("round-trips", () => {
    const s = emptyState();
    s.settings.examDate = "2027-02-16";
    expect(parseBackup(exportBackup(s))).toEqual(s);
  });
  it("never contains a key", () => {
    const s = emptyState() as unknown as Record<string, unknown>;
    s.apiKey = "sk-ant-secret";
    expect(exportBackup(s as never)).not.toContain("sk-ant-secret");
  });
  it("refuses damaged or foreign files", () => {
    for (const bad of ["", "{", "[]", "{}", '{"app":"b1-trainer","v":1}', '{"app":"other","v":1,"state":{}}'])
      expect(() => parseBackup(bad)).toThrow();
  });
});
