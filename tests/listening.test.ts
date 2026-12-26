import { describe, expect, it } from "vitest";
import { LISTENING_SETS } from "../src/content/listening";
import { lengthOf, silence, stepsOf } from "../src/lib/listening";
import { hearNext } from "../src/lib/plan";
import { HEARD_NOS, nextPart, PARTS, score } from "../src/lib/reading";
import { emptyDay, emptyState } from "../src/lib/state";

const recordings = Object.keys(import.meta.glob("../public/audio/*.mp3")).map((f) => f.split("/").at(-1)!);
const hashOf = async (text: string) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)))].map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 8);
const count = (text: string) => text.split(/\s+/).filter(Boolean).length;
const said = (c: { lines: { text: string }[] }) => count(c.lines.map((l) => l.text).join(" "));

describe.each(LISTENING_SETS)("Hören $id", (set) => {
  it("has the numbers of telc Deutsch B1", () => {
    expect(HEARD_NOS.map((p) => set[p].items.length)).toEqual([5, 10, 5]);
    expect(HEARD_NOS.map((p) => set[p].clips.length)).toEqual([5, 1, 5]);
    for (const p of HEARD_NOS) expect(score(set[p].items, Object.fromEntries(set[p].items.map((x, i) => [i, x.answer])), p).points).toBe(25);
    for (const c of set.h1.clips) { expect(said(c)).toBeGreaterThanOrEqual(50); expect(said(c)).toBeLessThanOrEqual(80); }
    for (const c of set.h3.clips) { expect(said(c)).toBeGreaterThanOrEqual(55); expect(said(c)).toBeLessThanOrEqual(85); }
    expect(said(set.h2.clips[0])).toBeGreaterThanOrEqual(380); expect(said(set.h2.clips[0])).toBeLessThanOrEqual(500);
  });
  it("cannot be passed by always marking the same", () => {
    for (const p of HEARD_NOS) { const right = set[p].items.filter((x) => x.answer === "+").length / set[p].items.length; expect(right, p).toBeGreaterThanOrEqual(0.4); expect(right, p).toBeLessThanOrEqual(0.6); }
  });
  it("asks about a conversation in its order, and knows the line for every sentence", () => {
    const lines = set.h2.items.map((x) => x.line!);
    expect(lines).toEqual([...lines].sort((a, b) => a - b));
    for (const l of lines) { expect(l).toBeGreaterThan(0); expect(l).toBeLessThan(set.h2.clips[0].lines.length); }
    expect(new Set(set.h2.clips[0].lines.map((l) => l.name)).size).toBe(2); expect(set.h2.clips[0].lines.every((l) => l.name)).toBe(true);
  });
  it("explains every answer in both languages, with words that are really said", () => {
    for (const p of HEARD_NOS) for (const x of set[p].items) {
      expect(x.why.ru).toMatch(/[а-яё]/i);
      expect(`${x.why.en}${x.why.ru}`).not.toMatch(/·|[a-zäöüß][а-яё]|[а-яё][a-zäöüß]/i);
      for (const why of [x.why.en, x.why.ru]) expect(why.split("*").length % 2, why).toBe(1);
      const quotes = x.why.en.split("*").filter((_, i) => i % 2), all = `${x.says} ${set[p].clips[x.clip].lines.map((l) => l.text).join(" ")}`.toLowerCase();
      for (const q of quotes) expect(all, q).toContain(q.toLowerCase());
    }
  });
  it("has a recording made from exactly this text", async () => {
    for (const c of HEARD_NOS.flatMap((p) => set[p].clips)) {
      const hash = await hashOf(c.lines.map((l) => `${l.who}: ${l.text}`).join("\n"));
      expect(c.file).toContain(`-${hash}.mp3`); expect(recordings).toContain(c.file);
      expect(c.at).toHaveLength(c.lines.length); expect(c.at.at(-1)!).toBeLessThan(c.seconds);
      // telc's own speakers are between 110 and 170 words a minute.
      const pace = (said(c) / c.seconds) * 60; expect(pace, c.file).toBeGreaterThan(105); expect(pace, c.file).toBeLessThan(185);
    }
  });
  it("takes about as long as the screen says", () => { for (const p of HEARD_NOS) expect(Math.abs(lengthOf(stepsOf(p, set[p].clips.length), set[p].clips) / 60 - PARTS[p].minutes), p).toBeLessThanOrEqual(1.5); });
});

it("has no recording that nothing uses", () => {
  const used = LISTENING_SETS.flatMap((s) => HEARD_NOS.flatMap((p) => s[p].clips.map((c) => c.file)));
  expect(recordings.sort()).toEqual(used.sort());
});
it("plays part 1 once and the others twice, with the pauses of the exam", () => {
  const plays = (p: "h1" | "h2" | "h3", n: number) => stepsOf(p, n).filter((s) => s.kind === "play").map((s) => s.clip);
  expect(plays("h1", 5)).toEqual([0, 1, 2, 3, 4]); expect(plays("h2", 1)).toEqual([0, 0]); expect(plays("h3", 5)).toEqual([0, 0, 1, 1, 2, 2, 3, 3, 4, 4]);
  expect([stepsOf("h1", 5)[0], stepsOf("h2", 1)[0]]).toEqual([{ kind: "read", seconds: 30, clip: 0 }, { kind: "read", seconds: 60, clip: 0 }]);
});
it("makes a pause as a sound file of the right length", async () => {
  const b = new DataView(await silence(2).arrayBuffer());
  expect(b.byteLength).toBe(44 + 16000); expect(b.getUint32(40, true)).toBe(16000); expect(b.getUint8(44)).toBe(128);
});
it("takes turns with Sprachbausteine", () => {
  const s = emptyState(), on = (day: string, x: object) => { s.days[day] = { ...emptyDay(), ...x }; };
  expect(hearNext(s, "2027-01-10")).toBe(true);
  on("2027-01-09", { listening: 1 }); expect(hearNext(s, "2027-01-10")).toBe(false);
  on("2027-01-10", { exam: 1 }); expect(hearNext(s, "2027-01-10")).toBe(true);
  expect(hearNext(s, "2027-01-11")).toBe(true);
  expect(nextPart(s, LISTENING_SETS, HEARD_NOS)).toEqual({ set: "1", part: "h1" });
});
