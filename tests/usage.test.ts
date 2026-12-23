import { describe, expect, it } from "vitest";
import { emptyState, exportBackup, parseBackup } from "../src/lib/state";
import { LIMIT, spend, thisMonth } from "../src/lib/usage";

const december = new Date(2026, 11, 31, 23, 59), january = new Date(2027, 0, 1, 0, 1);

describe("usage", () => {
  it("counts each month on its own and keeps the total", () => {
    const s = emptyState();
    spend(s, "emails", 0.5, december); spend(s, "questions", 0.25, december); spend(s, "questions", 0.1, january);
    expect(thisMonth(s, december)).toMatchObject({ emails: 0.5, questions: 0.25, sum: 0.75, limit: LIMIT, over: false, bar: [10, 5] });
    expect(thisMonth(s, january).sum).toBeCloseTo(0.1);
    expect(s.spent).toBeCloseTo(0.85);
  });
  it("starts at nothing for progress from before there was a bar", () => {
    const s = emptyState(); s.spent = 3;
    expect(thisMonth(s)).toMatchObject({ sum: 0, over: false, bar: [0, 0] });
  });
  it("fills the bar and no more when the limit is passed", () => {
    const s = emptyState(); s.settings.limit = 1;
    spend(s, "emails", 3, december); spend(s, "questions", 1, december);
    expect(thisMonth(s, december)).toMatchObject({ over: true, bar: [75, 25] });
  });
  it("is kept in a saved copy, and copies from before it still load", () => {
    const s = emptyState();
    expect(parseBackup(exportBackup(s)).usage).toBeUndefined();
    s.settings.limit = 8; spend(s, "questions", 0.2, december);
    const copy = parseBackup(exportBackup(s));
    expect(copy.usage).toEqual({ "2026-12": { emails: 0, questions: 0.2 } }); expect(copy.settings.limit).toBe(8);
  });
});
