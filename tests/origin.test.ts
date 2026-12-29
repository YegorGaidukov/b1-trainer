import { afterEach, describe, expect, it, vi } from "vitest";
import { originOf, readEntry, wordOf } from "../src/lib/origin";
import { firstMessage } from "../src/lib/sidekick";

const never = new AbortController().signal;
const form = (w: string, of: string) => `== ${w} (Deutsch) ==\n=== Konjugierte Form ===\nGrammatische Merkmale:\n1. Person Singular Indikativ Präteritum Aktiv des ${of}\n`;
const PAGES: Record<string, string> = {
  Fenster: "\n== Fenster (Deutsch) ==\n\n\n=== Substantiv, n ===\n\nBedeutungen:\n[1] eine Öffnung\nHerkunft:\nFenster geht über venster → gmh auf das lateinische fenestra → la zurück.\nSinnverwandte Wörter:\n[1] Bullauge\n\n\n== Fenster (Englisch) ==\n=== Substantiv ===\nHerkunft:\nfalsch\n",
  ging: form("ging", "Verbs gehen"), gehen: "== gehen (Deutsch) ==\n=== Verb ===\nHerkunft:\nvon althochdeutsch gān. [Quellen fehlen]",
  Komm: "== Komm (Deutsch) ==\n=== Substantiv, m, f, Nachname ===\nHerkunft:\nein Familienname\n", komm: form("komm", "Verbs kommen"), kommen: "== kommen (Deutsch) ==\n=== Verb ===\nHerkunft:\nvon queman\nBeispiele:\n[1] Er kommt.",
  teuer: "== teuer (Deutsch) ==\n=== Adjektiv ===\nBedeutungen:\n[1] viel Geld kostend\n",
};
const wiktionary = () => {
  const asked: string[] = [];
  vi.stubGlobal("fetch", async (url: string) => { const w = new URL(url).searchParams.get("titles")!; asked.push(w); return new Response(JSON.stringify({ query: { pages: [{ title: w, extract: PAGES[w] }] } })); });
  return asked;
};
afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

describe("which words are looked up", () => {
  it("takes single words, also with their article", () => {
    expect(wordOf("Fenster")).toBe("Fenster"); expect(wordOf("die Verabredung")).toBe("Verabredung"); expect(wordOf("E-Mail")).toBe("E-Mail");
  });
  it("sends nothing for phrases, Russian and gaps", async () => {
    const asked = wiktionary();
    for (const x of ["weil ich muss", "gibt … auf", "окно", "___", "a", "12"]) expect(await originOf(x, never)).toBeNull();
    expect(asked).toEqual([]);
  });
});

describe("reading an entry", () => {
  it("takes the origin of the German word only, without codes of languages", () => {
    expect(readEntry(PAGES.Fenster).origin).toBe("Fenster geht über venster auf das lateinische fenestra zurück.");
  });
  it("leaves out surnames and entries that say nothing", () => {
    expect(readEntry(PAGES.Komm).origin).toBeNull(); expect(readEntry(PAGES.teuer).origin).toBeNull(); expect(readEntry("")).toEqual({ origin: null, base: null });
  });
});

describe("looking up", () => {
  it("goes from a form to its base form", async () => {
    const asked = wiktionary();
    expect(await originOf("ging", never)).toEqual({ word: "gehen", text: "von althochdeutsch gān." });
    expect(asked).toEqual(["ging", "gehen"]);
  });
  it("finds a word that has a capital letter only at the beginning of a sentence", async () => {
    wiktionary();
    expect(await originOf("Komm", never)).toEqual({ word: "kommen", text: "von queman" });
  });
  it("gives nothing when the site refuses, is not reached or takes too long", async () => {
    vi.stubGlobal("fetch", async () => new Response("You are making too many requests", { status: 429 }));
    expect(await originOf("Fenster", never)).toBeNull();
    vi.stubGlobal("fetch", async () => { throw new TypeError("offline"); });
    expect(await originOf("Fenster", never)).toBeNull();
    vi.stubGlobal("fetch", (_: string, { signal }: RequestInit) => new Promise((_ok, no) => signal!.addEventListener("abort", () => no(signal!.reason))));
    expect(await originOf("Fenster", never)).toBeNull();
  });
});

describe("what Mephi gets", () => {
  const about = { text: "ging", line: "Er ging.", screen: "Er ging.", open: false };
  it("contains the origin, and nothing about a dictionary without one", () => {
    expect(firstMessage(about, { word: "gehen", text: "von gān" })).toContain('<dictionary word="gehen">\nvon gān\n</dictionary>');
    expect(firstMessage(about)).not.toContain("dictionary"); expect(firstMessage(about, null)).toBe(firstMessage(about));
  });
});
