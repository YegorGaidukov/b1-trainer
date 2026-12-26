import { afterEach, describe, expect, it, vi } from "vitest";
import { VERBS } from "../src/content/forms";
import { examplesFor, EXAMPLES, formToType, readExamples, verbAsk, wordAsk, wordExamplesFor, writeExamples, type Example } from "../src/lib/examples";
import { USES, WORDS } from "../src/content";
import { formsIn } from "../src/lib/forms";
import { formsOf } from "../src/lib/practice";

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
    const order = verbAsk(nehmen, "perfect", "er", formsIn(nehmen, "perfect").er).order;
    for (const part of ["nehmen", "Perfekt", "er", "hat genommen"]) expect(order).toContain(part);
    for (const text of [examplesFor, wordExamplesFor]) { expect(text("ru")).toContain("simple Russian"); expect(text("en")).toContain("simple English"); }
  });
  it("are cut at their gaps", () => {
    expect(readExamples("> *Nimmst* du Milch? | Do you take milk?", { person: "du", form: "nimmst" })).toEqual([{ parts: ["", "Nimmst", " du Milch?"], meaning: "Do you take milk?" }]);
    expect(readExamples("> Gestern *hast* du den Bus *genommen*. | Yesterday you took the bus.", { person: "du", form: "hast genommen" })[0].parts).toEqual(["Gestern ", "hast", " du den Bus ", "genommen", "."]);
  });
  it("are left out when the form, the person, the gap or the translation is wrong, or when they come twice", () => {
    const bad = ["> Du *nahmst* den Bus. | x", "> Er *nimmst* den Bus. | x", "> Du nimmst den Bus. | x", "> Du *nimmst den Bus. | x", "> Du *nimmst* den Bus.", "Here are the sentences:"];
    expect(readExamples([...bad, line(1), line(1)].join("\n"), { person: "du", form: "nimmst" })).toHaveLength(1);
    expect(readExamples("> Weil du den Bus *genommen* *hast*. | x", { person: "du", form: "hast genommen" })).toEqual([]);
  });
  it("can have a person or a thing for er", () => { expect(readExamples("> Meine Mutter *nimmt* den Zug. | x", { person: "er", form: "nimmt" })).toHaveLength(1); });
  it("come one by one, only finished ones, and never more than ten", async () => {
    vi.stubGlobal("fetch", async () => stream([`${line(0)}\n> Du *nimm`, `st* heute`, ` Bus 1. | You are taking bus 1 today.\n`, `${lines(12)}`]));
    const seen: Example[][] = [];
    const r = await writeExamples(verbAsk(nehmen, "present", "du", "nimmst"), "key", (e) => seen.push(e), never);
    expect(seen.map((e) => e.length).slice(0, 3)).toEqual([1, 1, 2]);
    expect(r.examples).toHaveLength(EXAMPLES);
    expect(r.cost).toBeCloseTo(600 * 2e-6 + 500 * 10e-6);
  });
  it("fail with a plain message when too few can be used or there is no key", async () => {
    vi.stubGlobal("fetch", async () => stream([lines(3)]));
    for (const key of ["key", ""]) await expect(writeExamples(verbAsk(nehmen, "present", "du", "nimmst"), key, () => {}, never)).rejects.toThrow(/Try again|Settings/);
  });
});

describe("sentences to practise a word", () => {
  const word = (de: string) => WORDS.find((w) => w.de === de)!;
  it("ask for a noun with its article, whatever was asked", () => {
    const w = word("der Kollege");
    expect(formToType(w, null)).toBe("der Kollege"); expect(formToType(w, w)).toBe("der Kollege");
  });
  it("ask for the form that was missed, or for the word itself", () => {
    const w = word("sich bewerben um"), use = USES.get(w.id)!;
    expect(formToType(w, null)).toBe("bewerben"); expect(formToType(w, use)).toBe(use.gap);
    expect(formToType(word("zuständig für"), null)).toBe("zuständig für");
    expect(formToType(word("aufschreiben"), { before: "", gap: "Schreib" })).toBe("schreib");
  });
  it("are ordered with the word, its meaning and a sentence, and with er or es only for a form that stood alone", () => {
    const w = word("sich bewerben um"), gap = formsOf(w).perfect, alone = wordAsk(w, { before: "er ", gap, after: "" }, true), use = wordAsk(w, USES.get(w.id)!, false);
    for (const part of ["sich bewerben um", "Form: hat sich beworben", "Subject: er", w.before]) expect(alone.order).toContain(part);
    expect(use.order).not.toContain("Subject"); expect(use.order).toContain(USES.get(w.id)!.after);
  });
  it("can be used with any person, but only with this form in the gaps", () => {
    const lines = ["> *Die Miete* ist hoch. | x", "> Ich zahle *die Miete*. | x", "> Ich zahle die *Miete*. | x", "> *Der Miete* | x"];
    expect(readExamples(lines.join("\n"), { form: "die Miete" })).toHaveLength(2);
    expect(readExamples("> Er *hat sich* gestern *beworben*. | x", { form: "hat sich beworben" })).toHaveLength(1);
  });
});
