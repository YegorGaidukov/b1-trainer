import "fake-indexeddb/auto";
import { describe, expect, it } from "vitest";
import { TOPICS, WORDS, wordById } from "../src/content";
import { acceptedForms, bringForward, grammarSession, meanings, nextTopic, SESSION } from "../src/lib/practice";
import { emptyDay, emptyState, exportBackup } from "../src/lib/state";
import { loadKey, loadState, saveKey, saveState } from "../src/lib/store";
import { dayKey } from "../src/lib/dates";
import { wordQueue } from "../src/lib/plan";
import { newCard, review } from "../src/lib/srs";
import type { Correction, State } from "../src/lib/types";

const fix = (topic: Correction["corrections"][number]["topic"]) => ({ original: "a", sentence: "b c", answer: "b", reason: "r", topic });
const correction = (...topics: Parameters<typeof fix>[0][]): Correction => ({ marks: { task: "A", communication: "A", accuracy: "B" }, points: [], corrections: topics.map(fix), top: [], corrected: "" });

describe("grammar practice", () => {
  it("follows the starting test's order, then goes back to the weakest topic", () => {
    const s = emptyState();
    expect(nextTopic(s, TOPICS).id).toBe("word-order");
    s.topicOrder = ["cases", "perfect"];
    expect(nextTopic(s, TOPICS).id).toBe("cases");
    TOPICS.forEach((t, i) => { s.topicsDone[t.id] = i + 1; if (t.id !== "relative") for (const e of t.exercises) s.exercises[e.id] = { right: 2, wrong: 0, last: 1 }; });
    expect(nextTopic(s, TOPICS).id).toBe("relative");
  });
  it("asks 20 different exercises and starts with the ones not yet known", () => {
    const s = emptyState(), t = TOPICS[0];
    t.exercises.slice(0, 15).forEach((e) => (s.exercises[e.id] = { right: 1, wrong: 0, last: 1 }));
    const list = grammarSession(s, t, TOPICS);
    expect(list.length).toBe(SESSION);
    expect(new Set(list.map((e) => e.id)).size).toBe(SESSION);
    expect(new Set(list.slice(0, 5).map((e) => e.id))).toEqual(new Set(t.exercises.slice(15).map((e) => e.id)));
  });
  it("brings back the topic with most mistakes in a text and ignores topics without exercises", () => {
    const s = emptyState();
    s.topicsDone.cases = 5;
    expect(bringForward(s, correction("spelling", "spelling", "cases"), TOPICS)).toBe("cases");
    expect(nextTopic(s, TOPICS).id).toBe("cases");
    expect(bringForward(s, correction("spelling"), TOPICS)).toBeNull();
  });
});

describe("words", () => {
  it("accepts verbs without sich or the preposition, but nouns only with their article", () => {
    const by = (de: string) => acceptedForms(wordById.get(`w:${de}`)!);
    expect(by("sich bewerben um")).toEqual(["sich bewerben um", "sich bewerben", "bewerben"]);
    expect(by("stolz auf")).toEqual(["stolz auf", "stolz"]);
    expect(by("die Bewerbung")).toEqual(["die Bewerbung"]);
  });
  it("offers four different meanings including the right one", () => {
    for (const w of WORDS) { const m = meanings(w, WORDS); expect(new Set(m).size).toBe(4); expect(m).toContain(w.meaning.en); }
  });
});

describe("saving on the phone", () => {
  it("gives an empty start, then what was saved, with the key kept apart", async () => {
    const s = emptyState(); s.settings.lang = "en";
    expect(await loadState()).toEqual(s);
    s.settings.place = "Testort"; s.texts.a = { taskId: "a", draft: "Hallo", startedAt: 1, versions: [], waiting: false };
    await saveState(s); await saveKey("  not-a-real-key ");
    expect(await loadState()).toEqual(s);
    expect(await loadKey()).toBe("not-a-real-key");
    expect(exportBackup(await loadState())).not.toContain("not-a-real-key");
    await saveKey(""); expect(await loadKey()).toBe("");
  });
});

describe("a day's words", () => {
  const ids = WORDS.map((w) => w.id);
  const answer = (s: State, now: Date) => { const q = wordQueue(s, ids, now); for (const x of q) { s.cards[x.id] = review(s.cards[x.id] ?? newCard(now), "good", now); const d = (s.days[dayKey(now)] ??= emptyDay()); d.words++; if (x.isNew) d.newWords++; } return q.length; };
  it("is finished after one session and comes back the next morning", () => {
    const s = emptyState(), evening = new Date("2027-01-04T21:00:00");
    expect(answer(s, evening)).toBe(20);
    expect(wordQueue(s, ids, new Date("2027-01-04T22:30:00"))).toEqual([]);
    for (const c of Object.values(s.cards)) c.due = Math.min(c.due, new Date("2027-01-05T00:00:00").getTime());
    expect(wordQueue(s, ids, new Date("2027-01-05T07:00:00")).length).toBeGreaterThanOrEqual(20);
  });
  it("does not make the learner clear the whole pile after missed days", () => {
    const s = emptyState(), now = new Date("2027-01-10T09:00:00");
    ids.slice(0, 150).forEach((id) => (s.cards[id] = { ...newCard(now), due: now.getTime() - 1000, reps: 1, stability: 3, difficulty: 5, state: 2, last: now.getTime() - 5 * 86_400_000 }));
    expect(answer(s, now)).toBe(60);
    expect(wordQueue(s, ids, now)).toEqual([]);
  });
  it("is due from midnight, not from the hour of the last review", () => {
    const c = review(newCard(new Date("2027-01-04T21:00:00")), "again", new Date("2027-01-04T21:00:00"));
    expect(c.due).toBe(new Date("2027-01-05T00:00:00").getTime());
  });
});
