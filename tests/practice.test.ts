import "fake-indexeddb/auto";
import { describe, expect, it } from "vitest";
import { TOPICS, WORDS, wordById } from "../src/content";
import { acceptedForms, bringForward, grammarSession, meanings, nextTopic, OLDER, SESSION } from "../src/lib/practice";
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
    const ids = grammarSession(s, t, TOPICS).map((e) => e.id);
    expect(ids.length).toBe(SESSION);
    expect(new Set(ids).size).toBe(SESSION);
    expect(ids).toEqual(expect.arrayContaining(t.exercises.slice(15).map((e) => e.id)));
  });
  it("brings new sentences when a topic is repeated, and also the missed ones", () => {
    const s = emptyState(), t = TOPICS[0], first = grammarSession(s, t, TOPICS);
    first.forEach((e, i) => (s.exercises[e.id] = { right: i < 9 ? 1 : 0, wrong: i < 9 ? 0 : 1, last: 1 }));
    const second = grammarSession(s, t, TOPICS);
    expect(second.filter((e) => !first.includes(e))).toHaveLength(10);
    expect(second.filter((e) => first.indexOf(e) >= 9).length).toBeGreaterThanOrEqual(8);
  });
  it("mixes in topics that were practised before, but not those only seen in the starting test", () => {
    const s = emptyState(), [a, b, c] = TOPICS;
    for (const t of TOPICS) for (const e of t.exercises.slice(0, 2)) s.exercises[e.id] = { right: 0, wrong: 1, last: 1 };
    expect(grammarSession(s, b, TOPICS).every((e) => e.topic === b.id)).toBe(true);
    s.topicsDone[a.id] = 1;
    const list = grammarSession(s, c, TOPICS), older = list.filter((e) => e.topic !== c.id);
    expect(list).toHaveLength(SESSION);
    expect(new Set(list).size).toBe(SESSION);
    expect(older).toHaveLength(OLDER);
    expect(older.every((e) => e.topic === a.id)).toBe(true);
    expect(older).toEqual(expect.arrayContaining(a.exercises.slice(0, 2)));
    expect(list.slice(0, 4).every((e) => e.topic === c.id)).toBe(true);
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
  it("asks for a noun with its article the day after it was recognised, however easy that was", () => {
    const s = emptyState(), day1 = new Date("2027-01-04T21:00:00"), day2 = new Date("2027-01-05T07:00:00"), noun = "w:die Miete", verb = "w:kündigen";
    for (const id of [noun, verb]) s.cards[id] = review(newCard(day1), "easy", day1);
    const due = (now: Date) => wordQueue(s, [noun, verb], now).map((q) => q.id);
    expect(due(new Date("2027-01-04T22:00:00"))).toEqual([]);
    expect(due(day2)).toEqual([noun]);
    s.cards[noun] = review(s.cards[noun], "easy", day2);
    expect(due(new Date("2027-01-06T07:00:00"))).toEqual([]);
  });
  it("is due from midnight, not from the hour of the last review", () => {
    const c = review(newCard(new Date("2027-01-04T21:00:00")), "again", new Date("2027-01-04T21:00:00"));
    expect(c.due).toBe(new Date("2027-01-05T00:00:00").getTime());
  });
});
