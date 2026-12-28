import { afterEach, describe, expect, it, vi } from "vitest";
import { CARD_ORDER } from "../src/content";
import { addDays, startOf } from "../src/lib/dates";
import { answered, keepRound, startRound } from "../src/lib/round";
import { emptyDay, emptyState, exportBackup, parseBackup } from "../src/lib/state";
import { daysInARow, wordsToday } from "../src/lib/today";

const DAY = "2027-01-10", now = new Date(startOf(DAY) + 15 * 3_600_000);

describe("days in a row", () => {
  it("count today only once something is done, and end at a day without anything", () => {
    const s = emptyState(), did = (back: number) => { s.days[addDays(DAY, -back)] = { ...emptyDay(), reading: 1 }; };
    expect(daysInARow(s, DAY)).toBe(0);
    did(1); did(2); did(4);
    expect(daysInARow(s, DAY)).toBe(2);
    s.days[DAY] = emptyDay();
    expect(daysInARow(s, DAY)).toBe(2);
    did(0);
    expect(daysInARow(s, DAY)).toBe(3);
    expect(daysInARow(s, addDays(DAY, 2))).toBe(0);
  });
});

describe("what is left in Wörter", () => {
  it("is the plan, then the rest of the round, and nothing more after an extra round", () => {
    const s = emptyState();
    expect(wordsToday(s, now)).toMatchObject({ round: null, queue: { length: 20 } });
    const round = startRound(CARD_ORDER.slice(0, 5).map((id) => ({ id, isNew: true })), DAY, false);
    keepRound(s, "words", answered(round, "good"));
    expect(wordsToday(s, now).queue).toHaveLength(4);
    s.days[DAY] = { ...emptyDay(), words: 20, newWords: 20 };
    keepRound(s, "words", { ...answered(round, "good"), extra: true });
    expect(wordsToday(s, now)).toEqual({ round: null, queue: [] });
  });
});

describe("the number on the app icon", () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });
  const phone = async (permission: string) => {
    const setAppBadge = vi.fn(async (_: number) => {});
    vi.stubGlobal("navigator", { setAppBadge }); vi.stubGlobal("Notification", { permission });
    return { setAppBadge, ...(await import("../src/lib/badge")) };
  };
  it("shows what is left, only when it changes, and goes away when it is turned off", async () => {
    const { setAppBadge, showBadge } = await phone("granted"), s = emptyState();
    showBadge(s, now);
    expect(setAppBadge).not.toHaveBeenCalled();
    s.settings.badge = true;
    showBadge(s, now); showBadge(s, now);
    s.days[DAY] = { ...emptyDay(), words: 3, newWords: 3 };
    showBadge(s, now);
    s.settings.badge = false;
    showBadge(s, now); showBadge(s, now);
    expect(setAppBadge.mock.calls).toEqual([[20], [17], [0]]);
  });
  it("needs the permission of the phone and an app on the home screen", async () => {
    const s = emptyState(); s.settings.badge = true;
    const { setAppBadge, badgeOn, showBadge } = await phone("denied");
    showBadge(s, now);
    expect([badgeOn(s), setAppBadge.mock.calls.length]).toEqual([false, 0]);
    vi.stubGlobal("navigator", {});
    expect(badgeOn(s)).toBe(false);
  });
  it("is a setting that a saved copy keeps", () => {
    const s = emptyState(); s.settings.badge = true;
    expect(parseBackup(exportBackup(s)).settings.badge).toBe(true);
  });
});
