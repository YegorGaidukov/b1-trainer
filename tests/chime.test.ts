import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RIGHT, WRONG } from "../src/lib/chime";

let state: string, made: number, started: number[], resume: () => Promise<void>;
const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} });
const connect = (to: unknown) => to;
class Context {
  currentTime = 2; destination = {};
  constructor() { made++; }
  get state() { return state; }
  resume() { return resume(); }
  createGain() { return { gain: param(), connect }; }
  createBiquadFilter() { return { type: "", frequency: param(), connect }; }
  createOscillator() { return { frequency: param(), connect, start: (at: number) => { started.push(at); }, stop() {} }; }
}
const fresh = async () => { vi.resetModules(); return (await import("../src/lib/chime")).chime; };
// Every note is made of two tones.
const right = RIGHT.length * 2, wrong = WRONG.length * 2;

beforeEach(() => { state = "running"; made = 0; started = []; resume = async () => {}; vi.stubGlobal("AudioContext", Context); });
afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

describe("the sound of an answer", () => {
  it("plays at once, sounds different for a mistake, and uses the same context again", async () => {
    vi.useFakeTimers();
    const chime = await fresh();
    chime(true); expect(started).toHaveLength(right); expect(Math.min(...started)).toBe(2);
    vi.advanceTimersByTime(1000); started = [];
    chime(false); expect(started).toHaveLength(wrong); expect(wrong).not.toBe(right); expect(made).toBe(1);
  });
  it("plays once for an answer that is checked twice in the same moment", async () => {
    const chime = await fresh();
    chime(true); chime(true); expect(started).toHaveLength(right);
  });
  it("wakes a context that sleeps", async () => {
    const chime = await fresh(); state = "suspended";
    chime(true); expect(started).toHaveLength(0);
    await Promise.resolve(); await Promise.resolve();
    expect(started).toHaveLength(right);
  });
  it("stays silent when waking takes so long that the next question is there", async () => {
    vi.useFakeTimers();
    const chime = await fresh(); state = "suspended";
    resume = () => new Promise((done) => setTimeout(done, 3000));
    chime(true); await vi.advanceTimersByTimeAsync(3000);
    expect(started).toHaveLength(0);
  });
  it("never throws where there is no sound", async () => {
    const chime = await fresh();
    vi.stubGlobal("AudioContext", undefined); expect(() => chime(true)).not.toThrow();
    vi.stubGlobal("AudioContext", class { constructor() { throw new Error("none"); } }); expect(() => chime(false)).not.toThrow();
  });
});
