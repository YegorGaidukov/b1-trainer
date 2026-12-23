import Anthropic from "@anthropic-ai/sdk";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ask, echo, firstMessage, parseAnswer, sidekickFor, type Selected } from "../src/lib/sidekick";

const rule: Selected = { text: "weil ich arbeiten muss", line: "With two verbs, the one that changes goes last.", screen: "Verb at the end\nWith two verbs, the one that changes goes last.", open: false };

/** An answer as the API streams it. */
const stream = (texts: string[], stop = "end_turn") => {
  const events = [
    { type: "message_start", message: { id: "m", type: "message", role: "assistant", model: "claude-opus-5-6", content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 1000, output_tokens: 1 } } },
    { type: "content_block_start", index: 0, content_block: { type: "thinking", thinking: "", signature: "" } },
    { type: "content_block_delta", index: 0, delta: { type: "signature_delta", signature: "sig" } },
    { type: "content_block_stop", index: 0 },
    { type: "content_block_start", index: 1, content_block: { type: "text", text: "" } },
    ...texts.map((text) => ({ type: "content_block_delta", index: 1, delta: { type: "text_delta", text } })),
    { type: "content_block_stop", index: 1 },
    { type: "message_delta", delta: { stop_reason: stop, stop_sequence: null }, usage: { output_tokens: 200 } },
    { type: "message_stop" },
  ];
  return new Response(events.map((e) => `event: ${e.type}\ndata: ${JSON.stringify(e)}\n\n`).join(""), { headers: { "content-type": "text/event-stream" } });
};
const answering = (...answers: (() => Response)[]) => {
  const sent: { model: string; messages: Anthropic.Beta.BetaMessageParam[] }[] = [];
  vi.stubGlobal("fetch", async (_: unknown, init: RequestInit) => { sent.push(JSON.parse(init.body as string)); return answers[sent.length - 1](); });
  return sent;
};
const never = new AbortController().signal;
afterEach(() => vi.unstubAllGlobals());

describe("what Claude is asked", () => {
  it("contains the selection, its line and the screen", () => {
    const m = firstMessage(rule);
    for (const part of [rule.text, rule.line, rule.screen]) expect(m).toContain(part);
  });
  it("says when an exercise is not answered yet, and only then", () => {
    expect(firstMessage({ ...rule, open: true })).toContain("not answered");
    expect(firstMessage(rule)).not.toContain("not answered");
  });
  it("is explained in the language of the app", () => {
    expect(sidekickFor("ru")).toContain("simple Russian"); expect(sidekickFor("ru")).not.toContain("simple English");
    expect(sidekickFor("en")).toContain("simple English");
  });
});

describe("asking", () => {
  it("shows the text as it comes and counts the cost", async () => {
    const sent = answering(() => stream(["Because ", "of *weil*."]));
    const seen: string[] = [];
    const r = await ask([], firstMessage(rule), "key", (s) => seen.push(s), never);
    expect(seen).toEqual(["Because ", "Because of *weil*."]);
    expect(r.text).toBe("Because of *weil*.");
    expect(r.cost).toBeCloseTo(1000 * 2e-6 + 200 * 10e-6);
    expect(sent[0].model).toBe("claude-sonnet-5-6");
  });
  it("sends a second question with the whole conversation, thinking included", async () => {
    const sent = answering(() => stream(["One."]), () => stream(["Two."]));
    const first = await ask([], "a", "key", () => {}, never);
    await ask(first.history, "b", "key", () => {}, never);
    expect(sent[1].messages.map((m) => m.role)).toEqual(["user", "assistant", "user"]);
    expect(sent[1].messages[1].content).toMatchObject([{ type: "thinking", signature: "sig" }, { type: "text", text: "One." }]);
  });
  it("explains a refusal, an empty answer and a missing key without talking about a saved text", async () => {
    answering(() => stream(["x"], "refusal"), () => stream([]));
    for (const key of ["key", "key", ""]) {
      const e = await ask([], "a", key, () => {}, never).then(() => null, (e: Error) => e);
      expect(e?.message).toBeTruthy(); expect(e?.message).not.toMatch(/saved|correct/i);
    }
  });
  it("leaves out thinking from before a change of model, and keeps the place of the change", () => {
    const content = [{ type: "thinking" }, { type: "text", text: "a" }, { type: "fallback" }, { type: "thinking" }, { type: "text", text: "b" }] as Anthropic.Beta.BetaContentBlock[];
    expect(echo(content).map((b) => b.type)).toEqual(["text", "fallback", "thinking", "text"]);
    expect(echo(content.slice(3))).toEqual(content.slice(3));
  });
});

describe("reading the answer", () => {
  it("separates explanations and examples", () => {
    expect(parseAnswer("After *weil* the verb is last.\n\n> Ich gehe, weil ich *muss*. | I go because I have to.")).toEqual([
      { text: "After *weil* the verb is last." }, { de: "Ich gehe, weil ich *muss*.", meaning: "I go because I have to." }]);
  });
  it("copes with an answer that is still coming and with stray Markdown", () => {
    expect(parseAnswer("> Ich gehe")).toEqual([{ de: "Ich gehe", meaning: "" }]);
    expect(parseAnswer("## Rule\nUse **weil**.\n>")).toEqual([{ text: "Rule" }, { text: "Use *weil*." }]);
  });
});
