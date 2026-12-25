import { describe, expect, it } from "vitest";
import { TOPICS } from "../src/content";
import { slipOf } from "../src/lib/slips";

describe("what was wrong with a verb", () => {
  it("is the person", () => {
    expect(slipOf("bist", ["ist", "war"])).toEqual({ kind: "person", said: "bist", saidFor: "du", want: "ist", wantFor: "er, sie, es" });
    expect(slipOf("hilft", ["hilfst"])).toMatchObject({ saidFor: "er, sie, es", want: "hilfst", wantFor: "du" });
    expect(slipOf("dürfen", ["darf"])).toMatchObject({ saidFor: "wir, sie, Sie", wantFor: "ich, er, sie, es" });
    expect(slipOf("komme an", ["kommt an"])).toMatchObject({ said: "komme", want: "kommt" });
    expect(slipOf("ankomme", ["ankommt"])).toMatchObject({ saidFor: "ich", want: "ankommt" });
    expect(slipOf("Könntest", ["Könntet"])).toMatchObject({ saidFor: "du", wantFor: "ihr" });
    expect(slipOf("arbeiten musst", ["arbeiten muss"])).toMatchObject({ said: "musst", want: "muss" });
  });
  it("is the person and something else", () => {
    const slip = slipOf("gekommen hast", ["ankommt", "angekommen ist"]);
    expect(slip).toEqual({ kind: "person", said: "hast", saidFor: "du", wantFor: "er, sie, es" });
  });
  it("is about the person who was asked in Zeiten, also when a word is missing", () => {
    expect(slipOf("sind gewesen", ["ist gewesen"], "er")).toMatchObject({ said: "sind", want: "ist", wantFor: "er, sie, es" });
    expect(slipOf("sind", ["ist gewesen"], "er")).toEqual({ kind: "person", said: "sind", saidFor: "wir, sie, Sie", wantFor: "er, sie, es" });
    expect(slipOf("wird gehen", ["werden gehen"], "wir")).toMatchObject({ want: "werden", wantFor: "wir, sie, Sie" });
  });
  it("is the order", () => {
    for (const [said, want] of [["hat geöffnet", "geöffnet hat"], ["fährt ab", "abfährt"], ["ich putze mir", "putze ich mir"], ["kann kommen", "kommen kann"]]) expect(slipOf(said, [want]), said).toEqual({ kind: "order" });
  });
  it("is left open where the app cannot tell", () => {
    for (const [said, want] of [["becomst", "wirst"], ["gewesen hat", "gewesen ist"], ["den", "dem"], ["konnte", "könnte"], ["kommt kann", "kommen kann"], ["", "ist"], ["ist", "ist"]]) expect(slipOf(said, [want]), said).toBeNull();
  });
  it("is never the person where the answer is not a verb", () => {
    for (const t of TOPICS.filter((t) => ["connectors", "cases", "verb-prepositions", "adjectives", "relative"].includes(t.id))) for (const e of t.exercises)
      for (const said of e.options.slice(1)) expect(slipOf(said, e.answers)?.kind, `${e.id} ${said}`).not.toBe("person");
  });
});
