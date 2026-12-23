import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { say, stopSaying, type Sound } from "../src/lib/speech";

type Said = { text: string; voice?: { name: string }; onstart?: () => void; onend?: () => void; onerror?: () => void };
const anna = { name: "Anna", lang: "de-DE" }, eddy = { name: "Eddy", lang: "de-DE" }, daniel = { name: "Daniel", lang: "en-GB" };
let spoken: Said[], log: Sound[], synth: { speaking: boolean; pending: boolean; paused: boolean; cancel: ReturnType<typeof vi.fn>; resume: ReturnType<typeof vi.fn>; speak: (u: Said) => void; getVoices: () => object[] };
const tell = (s: Sound) => { log.push(s); };

beforeEach(() => {
  vi.useFakeTimers();
  spoken = []; log = [];
  synth = { speaking: false, pending: false, paused: false, cancel: vi.fn(() => { synth.speaking = false; }), resume: vi.fn(), speak: (u) => { spoken.push(u); }, getVoices: () => [daniel, eddy, anna] };
  vi.stubGlobal("speechSynthesis", synth);
  vi.stubGlobal("SpeechSynthesisUtterance", class { constructor(public text: string) {} });
});
afterEach(() => { stopSaying(); vi.unstubAllGlobals(); vi.useRealTimers(); });
const start = (u: Said) => { synth.speaking = true; u.onstart?.(); };
const finish = (u: Said) => { synth.speaking = false; u.onend?.(); };

describe("reading aloud", () => {
  it("speaks at once, inside the tap, and does not cancel when nothing is playing", () => {
    say("Guten Tag", tell);
    expect(spoken.map((u) => u.text)).toEqual(["Guten Tag"]);
    expect(spoken[0].voice?.name).toBe("Anna");
    expect(synth.cancel).not.toHaveBeenCalled();
    start(spoken[0]); finish(spoken[0]);
    expect(log).toEqual(["on", "off"]);
  });
  it("waits a moment after stopping an older text", () => {
    const older: Sound[] = [];
    say("eins", (s) => { older.push(s); }); start(spoken[0]);
    say("zwei", tell);
    expect(synth.cancel).toHaveBeenCalledOnce(); expect(older).toEqual(["on", "off"]); expect(spoken).toHaveLength(1);
    vi.advanceTimersByTime(250);
    expect(spoken[1].text).toBe("zwei");
    spoken[0].onerror?.(); // the late report of the stopped text changes nothing
    expect(log).toEqual(["on"]);
  });
  it("tries without a voice when the chosen one stays silent, then says that it failed", () => {
    say("Hallo", tell);
    vi.advanceTimersByTime(2600);
    expect(spoken).toHaveLength(2); expect(spoken[1].voice).toBeUndefined(); expect(log).toEqual(["on"]);
    vi.advanceTimersByTime(2600);
    expect(log).toEqual(["on", "failed"]);
  });
  it("notices the end when the browser reports nothing", () => {
    say("Hallo", tell);
    synth.speaking = true; vi.advanceTimersByTime(5000); expect(log).toEqual(["on"]);
    synth.speaking = false; vi.advanceTimersByTime(300); expect(log).toEqual(["on", "off"]);
    expect(spoken).toHaveLength(1);
  });
  it("stops when asked", () => { say("Hallo", tell); start(spoken[0]); stopSaying(); expect(log).toEqual(["on", "off"]); expect(synth.cancel).toHaveBeenCalled(); });
  it("says that it failed when the browser cannot speak", () => { vi.stubGlobal("speechSynthesis", undefined); say("Hallo", tell); expect(log).toEqual(["failed"]); });
});
