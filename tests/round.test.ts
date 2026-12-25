import { describe, expect, it } from "vitest";
import { withLooks } from "../src/lib/forms";
import { dayPlan } from "../src/lib/plan";
import { answered, askedIn, isFirst, keepRound, looked, openRound, startRound } from "../src/lib/round";
import { emptyDay, emptyState, exportBackup, parseBackup } from "../src/lib/state";
import type { DayLog, Grade } from "../src/lib/types";

const DAY = "2027-01-04", all = () => true;
const cards = (...ids: string[]) => ids.map((id) => ({ id, isNew: true }));
const ids = (r: { queue: { id: string }[] }) => r.queue.map((q) => q.id);

describe("a round of cards", () => {
  it("brings a missed card back at the end, three tries at most", () => {
    let r = startRound(cards("a", "b"), DAY, false);
    for (const grade of ["again", "good", "again", "again"] as Grade[]) r = answered(r, grade);
    expect(ids(r)).toEqual(["a", "b", "a", "a"]);
    expect([r.at, r.right]).toEqual([4, 1]);
  });
  it("counts only the first answer to a card", () => {
    let r = startRound(cards("a"), DAY, false);
    expect(isFirst(r)).toBe(true);
    r = answered(r, "again");
    expect(isFirst(r)).toBe(false);
    expect(answered(r, "good").right).toBe(0);
  });
  it("goes on where it was left, with the repeats", () => {
    const s = emptyState();
    keepRound(s, "words", answered(startRound(cards("a", "b", "c"), DAY, false), "again"));
    const r = openRound(parseBackup(exportBackup(s)), "words", DAY, all)!;
    expect(askedIn(r).map((q) => q.id)).toEqual(["b", "c", "a"]);
    expect(openRound(s, "tenses", DAY, all)).toBeNull();
  });
  it("is over the next day and once every card was asked", () => {
    const s = emptyState(), r = startRound(cards("a", "b"), DAY, false);
    keepRound(s, "words", answered(r, "good"));
    expect(openRound(s, "words", "2027-01-05", all)).toBeNull();
    keepRound(s, "words", answered(answered(r, "good"), "good"));
    expect(s.rounds).toEqual({});
  });
  it("leaves out a card that is gone, but keeps its place", () => {
    const s = emptyState();
    keepRound(s, "words", answered(startRound(cards("a", "b", "c"), DAY, false), "good"));
    const r = openRound(s, "words", DAY, (id) => id === "c")!;
    expect([ids(r), r.at]).toEqual([["a", "c"], 1]);
    expect(openRound(s, "words", DAY, () => false)).toBeNull();
  });
  it("does not count a form that is only shown", () => {
    const r = startRound(withLooks(cards("a", "b")), DAY, false);
    expect(askedIn(r)).toHaveLength(2);
    const next = looked(looked(r));
    expect([next.queue[next.at].id, isFirst(next)]).toEqual(["a", true]);
  });
});

describe("the time per day", () => {
  const plan = (minutes: 60 | 90 | 120, days: Record<string, Partial<DayLog>> = {}) => {
    const s = emptyState(); s.settings.minutes = minutes;
    for (const [k, d] of Object.entries(days)) s.days[k] = { ...emptyDay(), ...d };
    return dayPlan(s, "2027-01-10");
  };
  it("has room for everything with 90 minutes, and for more with 120", () => {
    expect(plan(90)).toEqual({ writing: true, parts: 1 });
    expect(plan(120)).toEqual({ writing: true, parts: 2 });
  });
  it("lets writing and reading take turns with 60", () => {
    const read = { writing: false, parts: 1 }, write = { writing: true, parts: 0 };
    expect(plan(60)).toEqual(read);
    expect(plan(60, { "2027-01-09": { reading: 1 } })).toEqual(write);
    expect(plan(60, { "2027-01-08": { reading: 1 }, "2027-01-09": { writing: 1 } })).toEqual(read);
  });
  it("does not skip one because a day was missed, and does not change during the day", () => {
    const write = { writing: true, parts: 0 };
    expect(plan(60, { "2027-01-05": { writing: 1 }, "2027-01-06": { listening: 1 }, "2027-01-08": { words: 9 } })).toEqual(write);
    expect(plan(60, { "2027-01-09": { exam: 1 }, "2027-01-10": { writing: 1 } })).toEqual(write);
  });
});

it("keeps a starting test and listening in a saved copy", () => {
  const s = emptyState();
  s.test = { items: ["e1"], words: ["w:a"], at: 1, wrong: { cases: 1 }, known: 0 };
  s.days[DAY] = { ...emptyDay(), listening: 1 };
  expect(parseBackup(exportBackup(s))).toEqual(s);
});
