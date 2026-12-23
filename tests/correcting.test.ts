import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Correction } from "../src/lib/types";

const calls: { text: string; ok: () => void; fail: (e: unknown) => void }[] = [];
vi.mock("../src/lib/claude", async (real) => ({
  ...(await real<typeof import("../src/lib/claude")>()),
  correctText: (_t: unknown, text: string) => new Promise((ok, no) => calls.push({ text, ok: () => ok({ correction: good, cost: 0.05 }), fail: no })),
}));
import Anthropic from "@anthropic-ai/sdk";
import { toPlain } from "../src/lib/claude";
import { emptyState } from "../src/lib/state";
import { archive, correct, getLive, replaceState, sendWaiting, setKey, update } from "../src/ui/store";

const good: Correction = { marks: { task: "A", communication: "B", accuracy: "B" }, points: [], corrections: [], top: [], corrected: "x" };
const tick = () => new Promise((r) => setTimeout(r, 5));
const send = (id: string, text: string) => update((s) => { const e = (s.texts[id] ??= { taskId: id, draft: "", startedAt: null, versions: [], waiting: false }); e.versions.push({ text, at: Date.now() + Math.random(), correction: null }); e.waiting = true; });

beforeEach(async () => { calls.length = 0; vi.stubGlobal("navigator", { onLine: true }); await setKey("dummy"); await replaceState(emptyState()); });

describe("corrections", () => {
  it("finds the text again when it was archived meanwhile, and does not get stuck", async () => {
    send("besuch", "eins"); const p = correct("besuch"); await tick();
    archive("besuch"); calls[0].ok(); await p;
    expect(getLive().correcting).toBeNull();
    expect(getLive().state.spent).toBeCloseTo(0.05);
    expect(Object.values(getLive().state.texts)[0].versions[0].correction).toEqual(good);
  });
  it("survives a restored copy that does not hold the text", async () => {
    send("besuch", "eins"); const p = correct("besuch"); await tick();
    await replaceState(emptyState()); calls[0].ok(); await p;
    expect(getLive().correcting).toBeNull();
  });
  it("tries again later when the connection breaks, but not after a refused key", async () => {
    send("besuch", "eins"); let p = correct("besuch"); await tick();
    calls[0].fail(toPlain(new Anthropic.APIConnectionError({ message: "lost" }))); await p;
    expect(getLive().state.texts.besuch.waiting).toBe(true);
    p = sendWaiting(); await tick(); expect(calls.length).toBe(2);
    calls[1].fail(new Error("odd")); await p;
    expect(getLive().state.texts.besuch.waiting).toBe(false);
  });
  it("corrects every waiting version and text, one after the other", async () => {
    send("besuch", "eins"); send("besuch", "zwei"); send("kurs", "drei");
    void sendWaiting();
    for (const t of ["eins", "zwei", "drei"]) { await tick(); expect(calls.at(-1)!.text).toBe(t); calls.at(-1)!.ok(); }
    await tick();
    expect(calls.length).toBe(3);
    expect(Object.values(getLive().state.texts).some((t) => t.waiting)).toBe(false);
  });
});
