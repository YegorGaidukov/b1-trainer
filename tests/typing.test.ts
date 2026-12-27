import { describe, expect, it } from "vitest";
import { TOPICS, USES, WORDS } from "../src/content";
import { canType, edit, editIn, fieldsOf, type Line, type Place } from "../src/lib/typing";

const type = (keys: string[], from: Line = { text: "", at: 0 }) => keys.reduce((line, key) => edit(line, key), from);

describe("the keyboard of the app", () => {
  it("types and deletes at the cursor", () => {
    expect(type([..."hat"])).toEqual({ text: "hat", at: 3 });
    expect(type(["a"], { text: "ht", at: 1 })).toEqual({ text: "hat", at: 2 });
    expect(type(["back", "back"], { text: "hat", at: 2 })).toEqual({ text: "t", at: 0 });
    expect(type(["back"], { text: "hat", at: 0 })).toEqual({ text: "hat", at: 0 });
  });
  it("takes no space at the start and no second one", () => {
    expect(type([" ", ..."hat", " ", " ", "x"]).text).toBe("hat x");
  });
  it("has a field for each of two words", () => {
    const both = (keys: string[], from: Place = { text: "", field: 0, at: 0 }) => keys.reduce((now, key) => editIn(now, key, true), from);
    expect(both([..."hat gehabt"])).toEqual({ text: "hat gehabt", field: 1, at: 6 });
    expect(both([" ", ..."hat", " ", " ", "g"])).toEqual({ text: "hat g", field: 1, at: 1 });
    // Delete goes back to the first word once the second is empty, and takes nothing from it on the way.
    expect(both(["back"], { text: "hat g", field: 1, at: 1 })).toEqual({ text: "hat ", field: 1, at: 0 });
    expect(both(["back"], { text: "hat ", field: 1, at: 0 })).toEqual({ text: "hat ", field: 0, at: 3 });
    // The second word may come first.
    expect(both([..."da"], { text: "", field: 1, at: 0 })).toEqual({ text: " da", field: 1, at: 2 });
    expect(fieldsOf(" da", true)).toEqual(["", "da"]);
    expect(fieldsOf("hat sich beworben", true)).toEqual(["hat", "sich beworben"]);
    expect(fieldsOf("hat gehabt")).toEqual(["hat gehabt"]);
  });
  it("keeps ß small", () => { expect(type(["ß".toLocaleUpperCase("de")]).text).toBe("ß"); });
  it("has every letter that an answer of the app needs", () => {
    const all = [...WORDS.flatMap((w) => [w.de, w.gap]), ...[...USES.values()].map((u) => u.gap), ...TOPICS.flatMap((t) => t.exercises.filter((e) => e.kind === "type").flatMap((e) => e.answers))];
    expect(all.filter((a) => !canType(a))).toEqual([]);
  });
  it("lets a longer text have every space and new lines", () => {
    expect([..."Hallo", "\n", " ", " "].reduce((line, key) => edit(line, key, true), { text: "", at: 0 }).text).toBe("Hallo\n  ");
  });
  it("has the signs of answers from emails, and leaves the rest to the keyboard of the phone", () => {
    expect(["am 5. Mai", "geht’s", "E-Mail", "gern, aber", "20 €"].filter((a) => !canType(a))).toEqual([]);
    expect(["café", "„gern“", "50 $"].filter(canType)).toEqual([]);
  });
});
