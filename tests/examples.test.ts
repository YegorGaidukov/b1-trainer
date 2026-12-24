import { afterEach, describe, expect, it, vi } from "vitest";
import { VERBS } from "../src/content/forms";
import { examplesFor, EXAMPLES, orderFor, readExamples, writeExamples, type Example } from "../src/lib/examples";
import { formsIn } from "../src/lib/forms";

const nehmen = VERBS.find((v) => v.de === "nehmen")!;
const line = (i: number) => `> Du *nimmst* heute Bus ${i}. | You are taking bus ${i} today.`;
const lines = (n: number) => Array.from({ length: n }, (_, i) => line(i)).join("\n");

const stream = (texts: string[], stop = "end_turn") => {
  const events = [
    { type: "message_start", message: { id: "m", type: "message", role: "assistant", model: "claude-sonnet-5-6", content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 600, output_tokens: 1 } } },
    { type: "content_block_start", index: 0, content_block: { type: "text", text: "" } },
    ...texts.map((text) => ({ type: "content_block_delta", index: 0, delta: { type: "text_delta", text } })),
    { type: "content_block_stop", index: 0 },
    { type: "message_delta", delta: { stop_reason: stop, stop_sequence: null }, usage: { output_tokens: 500 } },
    { type: "message_stop" },
  ];
  return new Response(events.map((e) => `event: ${e.type}\ndata: ${JSON.stringify(e)}\n\n`).join(""), { headers: { "content-type": "text/event-stream" } });
};
const never = new AbortController().signal;
afterEach(() => vi.unstubAllGlobals());

describe("sentences to practise a verb form", () => {
  it("are ordered with the form, and translated into the language of the app", () => {
    const order = orderFor(nehmen, "perfect", "er", formsIn(nehmen, "perfect").er);
    for (const part of ["nehmen", "Perfekt", "er", "hat genommen"]) expect(order).toContain(part);
    expect(examplesFor("ru")).toContain("simple Russian"); expect(examplesFor("en")).toContain("simple English");
  });
  it("are cut at their gaps", () => {
    expect(readExamples("> *Nimmst* du Milch? | Do you take milk?", "du", "nimmst")).toEqual([{ parts: ["", "Nimmst", " du Milch?"], meaning: "Do you take milk?" }]);
    expect(readExamples("> Gestern *hast* du den Bus *genommen*. | Yesterday you took the bus.", "du", "hast genommen")[0].parts).toEqual(["Gestern ", "hast", " du den Bus ", "genommen", "."]);
  });
  it("are left out when the form, the person, the gap or the translation is wrong, or when they come twice", () => {
    const bad = ["> Du *nahmst* den Bus. | x", "> Er *nimmst* den Bus. | x", "> Du nimmst den Bus. | x", "> Du *nimmst den Bus. | x", "> Du *nimmst* den Bus.", "Here are the sentences:"];
    expect(readExamples([...bad, line(1), line(1)].join("\n"), "du", "nimmst")).toHaveLength(1);
    expect(readExamples("> Weil du den Bus *genommen* *hast*. | x", "du", "hast genommen")).toEqual([]);
  });
  it("can have a person or a thing for er", () => { expect(readExamples("> Meine Mutter *nimmt* den Zug. | x", "er", "nimmt")).toHaveLength(1); });
  it("come one by one, only finished ones, and never more than ten", async () => {
    vi.stubGlobal("fetch", async () => stream([`${line(0)}\n> Du *nimm`, `st* heute`, ` Bus 1. | You are taking bus 1 today.\n`, `${lines(12)}`]));
    const seen: Example[][] = [];
    const r = await writeExamples(nehmen, "present", "du", "nimmst", "key", (e) => seen.push(e), never);
    expect(seen.map((e) => e.length).slice(0, 3)).toEqual([1, 1, 2]);
    expect(r.examples).toHaveLength(EXAMPLES);
    expect(r.cost).toBeCloseTo(600 * 2e-6 + 500 * 10e-6);
  });
  it("fail with a plain message when too few can be used or there is no key", async () => {
    vi.stubGlobal("fetch", async () => stream([lines(3)]));
    for (const key of ["key", ""]) await expect(writeExamples(nehmen, "present", "du", "nimmst", key, () => {}, never)).rejects.toThrow(/Try again|Settings/);
  });
});
