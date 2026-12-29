import { afterEach, describe, expect, it, vi } from "vitest";
import { CARD_ORDER, WORDS } from "../src/content";
import { addDays, dayKey, startOf } from "../src/lib/dates";
import { candidates, explainWords, toExplained } from "../src/lib/dictionary";
import { addMark, cardWord, explain, markedNew, markedWords, placeIn, removeWord, sentences, statusOf, unmark, type Explained } from "../src/lib/marks";
import { edge, LOOK, outline } from "../src/lib/mephi";
import { moreWords, wordQueue } from "../src/lib/plan";
import { meanings } from "../src/lib/practice";
import { newCard, review } from "../src/lib/srs";
import { emptyDay, emptyState, exportBackup, parseBackup } from "../src/lib/state";
import type { State } from "../src/lib/types";

const now = new Date("2027-01-10T18:00:00"), next = new Date("2027-01-11T08:00:00");
const ad = "Sie fahren weg, Ihr Tier bleibt in seiner gewohnten Umgebung.";
const at = (sentence: string, text: string, from = "story:kaese") => ({ sentence, text, start: sentence.indexOf(text), from });
const both = (en: string) => ({ en, ru: "слово" });
const umgebung: Explained = { lemma: "die Umgebung", meaning: both("surroundings"), same: null, card: { kind: "noun", extra: "die Umgebungen", before: "Ihr Tier bleibt in seiner ", gap: "Umgebung", after: ".", sentenceMeaning: both("Your pet stays in its place.") } };
const marked = (text = "Umgebung", from?: string): [State, string] => { const s = emptyState(); addMark(s, at(ad, text, from), now); return [s, markedWords(s)[0].id]; };
afterEach(() => vi.unstubAllGlobals());

describe("finding a mark again", () => {
  it("splits a text into sentences, but not after short forms and dates", () => {
    expect(sentences("Am 3. Mai kommt Dr. Klein. Er bleibt z. B. bis abends! „Gut“, sagt sie. 12 Euro kostet es.").map((s) => s.text))
      .toEqual(["Am 3. Mai kommt Dr. Klein.", "Er bleibt z. B. bis abends!", "„Gut“, sagt sie.", "12 Euro kostet es."]);
  });
  it("knows where each sentence starts, and leaves out dots for an open end", () => {
    const text = " 11 Uhr passt.  Er kommt … ";
    for (const s of sentences(text)) expect(text.slice(s.start, s.start + s.text.length)).toBe(s.text);
    expect(sentences(" Er kommt …")).toEqual([{ text: "Er kommt", start: 1 }]);
  });
  it("finds a word marked before the gap of its sentence was filled", () => {
    const p = { ...at("Ich gehe raus, ___ es heute regnet.", "regnet"), word: "x" };
    const full = "Ich gehe raus, obwohl es heute regnet.";
    expect(full.slice(placeIn(full, p)!)).toBe("regnet.");
    expect(placeIn("Ich gehe raus, obwohl er kommt.", p)).toBeNull();
  });
});

describe("marking", () => {
  it("removes the word with its last highlight", () => {
    const [s] = marked();
    unmark(s, s.marked!.places[0]);
    expect(s.marked).toEqual({ words: {}, places: [] });
  });
  it("keeps a word that has been trained since", () => {
    const [s, id] = marked();
    explain(s, id, umgebung, now);
    s.cards[id] = review(newCard(next), "good", next);
    unmark(s, s.marked!.places[0]);
    expect(markedWords(s)).toHaveLength(1); expect(s.marked!.places).toEqual([]);
    removeWord(s, id);
    expect(markedWords(s)).toEqual([]); expect(s.cards[id]).toBeUndefined();
  });
  it("makes one entry of two places with the same meaning, and two of two meanings", () => {
    const s = emptyState(), guests = { lemma: "die Gesellschaft", meaning: both("company, guests") };
    addMark(s, { ...at("Abends ist Gesellschaft.", "Gesellschaft"), ...guests }, now);
    addMark(s, { ...at("Die Gesellschaft geht.", "Gesellschaft"), ...guests }, new Date(+now + 5));
    addMark(s, { ...at("Die Gesellschaft ändert sich.", "Gesellschaft"), lemma: "die Gesellschaft", meaning: both("society") }, new Date(+now + 9));
    expect(markedWords(s)).toHaveLength(2); expect(s.marked!.places).toHaveLength(3);
  });
  it("waits for the end of an exam part", () => {
    const [s, id] = marked("Umgebung", "part:1.3"), w = s.marked!.words[id];
    expect(statusOf(s, w)).toBe("finish");
    s.readingParts = { "1.3": { given: {}, seconds: 1, done: true, results: [] } };
    expect(statusOf(s, w)).toBe("waiting");
    explain(s, id, umgebung, now); expect(statusOf(s, w)).toBe("card");
    w.card = null; expect(statusOf(s, w)).toBe("list");
  });
  it("is part of a saved copy, and a copy from before still loads", () => {
    const [s, id] = marked(); explain(s, id, umgebung, now); s.settings.mephi = false;
    expect(parseBackup(exportBackup(s))).toEqual(s);
    expect(parseBackup(exportBackup(emptyState())).marked).toBeUndefined();
  });
});

describe("training marked words", () => {
  const ready = () => { const [s, id] = marked(); explain(s, id, umgebung, now); return [s, id] as const; };
  it("starts the next day, before the other new words", () => {
    const [s, id] = ready();
    expect(wordQueue(s, CARD_ORDER, now).map((q) => q.id)).not.toContain(id);
    expect(wordQueue(s, CARD_ORDER, next)[0]).toEqual({ id, isNew: true });
    expect(cardWord(s, id)).toMatchObject({ de: "die Umgebung", gender: "die", bare: "Umgebung", kind: "noun", gap: "Umgebung" });
  });
  it("finds a place for up to five on a day full of repeats, but not in the last days before the exam", () => {
    const [s] = ready();
    for (let i = 0; i < 8; i++) { const t = new Date(+now + i + 1); addMark(s, at(`Wort${i} hier.`, `Wort${i}`), t); explain(s, markedWords(s).at(-1)!.id, { ...umgebung, lemma: `das Wort${i}` }, t); }
    s.days[dayKey(next)] = { ...emptyDay(), words: 90 };
    const fresh = () => wordQueue(s, CARD_ORDER, next).filter((q) => q.isNew).length;
    expect(fresh()).toBe(5);
    const first = wordQueue(s, CARD_ORDER, next)[0].id;
    s.cards[first] = review(newCard(next), "good", next);
    expect(fresh()).toBe(4);
    s.settings.examDate = "2027-01-15";
    expect(fresh()).toBe(0); expect(moreWords(s, CARD_ORDER, next)[0].id).toBe(markedNew(s, next)[0]);
  });
  it("uses the app's own card for the same meaning, and puts its date back when the mark goes", () => {
    const [s, id] = marked(), app = WORDS[40].id, late = startOf(addDays(dayKey(now), 20));
    s.cards[app] = { ...newCard(now), reps: 3, last: +now - 9e8, due: late };
    explain(s, id, { ...umgebung, same: app }, now);
    expect(s.cards[app].due).toBe(startOf(dayKey(next))); expect(statusOf(s, s.marked!.words[id])).toBe("card");
    unmark(s, s.marked!.places[0]);
    expect(s.cards[app].due).toBe(late);
  });
  it("moves an unseen card of the app to the front, once", () => {
    const [s, id] = marked(), app = CARD_ORDER.filter((c) => c.startsWith("w:"))[300];
    explain(s, id, { ...umgebung, same: app }, now);
    const q = wordQueue(s, CARD_ORDER, next).map((x) => x.id);
    expect(q[0]).toBe(app); expect(q.filter((x) => x === app)).toHaveLength(1); expect(q).not.toContain(id);
  });
  it("never offers another meaning of the same word as a wrong answer", () => {
    const own = { ...WORDS.find((w) => w.kind === "noun")!, id: "o:1", meaning: both("something else") }, twins = WORDS.filter((w) => w.kind === "noun").slice(0, 4);
    expect(meanings(own, twins)).not.toContain(twins[0].meaning.en);
  });
});

describe("what Claude finds out", () => {
  const entry = { n: 1, lemma: "die Umgebung", kind: "noun" as const, forms: "die Umgebungen", meaning: both("surroundings"), also: { en: ["environment", " "], ru: ["окрестности"] }, same: null, trainable: true, example: "Das Tier bleibt in seiner Umgebung.", exampleMeaning: both("The animal stays in its place."), hook: "Вокруг дома одни *умники*." };
  const word = () => markedWords(marked()[0])[0];
  it("becomes a card with a gap", () => {
    expect(toExplained(word(), entry, [])!.card).toMatchObject({ before: "Das Tier bleibt in seiner ", gap: "Umgebung", after: "." });
  });
  it("keeps the other right answers for translating it", () => {
    expect(toExplained(word(), entry, [])!.card!.also).toEqual({ en: ["environment"], ru: ["окрестности"] });
  });
  it("keeps a hook only if it has a counterpart and does not give the word away", () => {
    const hook = (text: string) => toExplained(word(), { ...entry, hook: text }, [])!.card!.hook;
    expect(hook(" Вокруг дома одни *умники*. ")).toBe("Вокруг дома одни *умники*.");
    for (const bad of ["", "Вокруг дома одни умники.", "Вокруг: *Umgebung*."]) expect(hook(bad)).toBeUndefined();
  });
  it("falls back to the sentence from the text if the example lacks the word", () => {
    expect(toExplained(word(), { ...entry, example: "Die Umgebungen sind schön." }, [])!.card).toMatchObject({ after: ".", before: expect.stringContaining("gewohnten") });
  });
  it("makes no card from a small word, and none without a meaning", () => {
    expect(toExplained(word(), { ...entry, trainable: false }, [])!.card).toBeNull();
    expect(toExplained(word(), { ...entry, meaning: { en: "x", ru: "" } }, [])).toBeNull();
  });
  it("finds the app's own card for the same word and meaning by itself, but not for another meaning", () => {
    const app = WORDS.find((w) => w.kind === "noun")!, own = { ...entry, lemma: app.de };
    expect(toExplained(word(), { ...own, meaning: app.meaning }, [])!.same).toBe(app.id);
    expect(toExplained(word(), { ...own, meaning: both("something else") }, [])!.same).toBeNull();
  });
  it("is told which words of the sentence the app teaches", () => {
    const s = emptyState(); addMark(s, at("Ich habe meine Bewerbung geschickt.", "Bewerbung"), now);
    expect(candidates(s, markedWords(s)[0]).map((w) => w.de)).toContain("die Bewerbung");
  });
  it("is asked for in one request and counted", async () => {
    const [s] = marked(), sent: { model: string; messages: { content: string }[] }[] = [];
    vi.stubGlobal("fetch", async (_: unknown, init: RequestInit) => { sent.push(JSON.parse(init.body as string)); return Response.json({ id: "m", type: "message", role: "assistant", model: "claude-sonnet-5-6", content: [{ type: "text", text: JSON.stringify({ words: [entry] }) }], stop_reason: "end_turn", stop_sequence: null, usage: { input_tokens: 1000, output_tokens: 100 } }); });
    const { found, cost } = await explainWords(s, markedWords(s), "key");
    expect([...found.values()][0].lemma).toBe("die Umgebung"); expect(cost).toBeCloseTo(0.003);
    expect(sent).toHaveLength(1); expect(sent[0].messages[0].content).toContain(ad);
  });
});

describe("Mephi", () => {
  const spread = (r: number[]) => Math.max(...r) - Math.min(...r);
  it("is round while idle, has his own shape when on, and is never a perfect circle", () => {
    expect(spread(edge(0, 0, 0, 3))).toBeGreaterThan(4);
    expect(spread(edge(1, 0, 0, 3))).toBeGreaterThan(spread(edge(0, 0, 0, 3)));
  });
  it("stays inside his drawing in every pose", () => {
    for (let i = 0; i < 200; i++) for (const r of edge(i % 2, i * 0.31, i * 0.17, i * LOOK.flow)) { expect(r).toBeGreaterThan(90); expect(r).toBeLessThan(262); }
    expect(outline(0, 0, 0, 0)).not.toContain("NaN");
  });
});
