import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { loadUpload } from "../src/lib/store";
import { connectUpload, disconnectUpload, getLive, note, update, uploadNow } from "../src/ui/store";

/** GitHub that takes everything. `gate` holds back the next file until it is opened. */
let puts: string[], gate: Promise<void> | null, reached: () => void;
beforeEach(() => {
  puts = []; gate = null;
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    if (init.method !== "PUT") return new Response(JSON.stringify({ private: true }));
    puts.push(url.split("/contents/")[1]);
    if (gate) { reached(); await gate; }
    return new Response(JSON.stringify({ content: { sha: String(puts.length) } }));
  });
});
afterEach(() => vi.unstubAllGlobals());

/** Starts an upload of a day of the log and the progress, and stops it at the first of the two files. */
async function halfway() {
  await connectUpload("me/data", "secret");
  note({ k: "exam", part: "Lesen", points: 1, of: 2 }); update((s) => { s.spent++; });
  await new Promise((ok) => setTimeout(ok, 20));
  puts.length = 0;
  let open = () => {};
  gate = new Promise((ok) => { open = ok; });
  const there = new Promise<void>((ok) => { reached = ok; });
  const running = uploadNow();
  await there;
  return { open, running };
}

describe("removing the token during an upload", () => {
  it("sends nothing after it", async () => {
    const { open, running } = await halfway();
    await disconnectUpload(); open(); await running;
    expect(puts).toHaveLength(1); expect(puts[0]).toMatch(/^log\//);
    expect(getLive()).toMatchObject({ upload: null, uploading: false });
  });
  it("does not keep the token, whenever the upload ends", async () => {
    for (const steps of [0, 1, 2, 4, 8, 16, 32]) {
      const { open, running } = await halfway();
      open();
      for (let i = 0; i < steps; i++) await new Promise((ok) => setTimeout(ok, 0));
      await Promise.all([disconnectUpload(), running]);
      await new Promise((ok) => setTimeout(ok, 10));
      expect(await loadUpload(), `after ${steps} steps`).toBeNull(); expect(getLive().upload).toBeNull();
    }
  });
});
