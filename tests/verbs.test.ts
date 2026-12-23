import { describe, expect, it } from "vitest";
import { CARD_ORDER, isUse, LEARNING_ORDER, USES, WORDS, wordOf } from "../src/content";
import { moreWords, useStageOf, wordQueue } from "../src/lib/plan";
import { checkForm, checkWord, formsOf, isIrregular, verbOf } from "../src/lib/practice";
import { newCard, review } from "../src/lib/srs";
import { emptyDay, emptyState } from "../src/lib/state";
import { dayKey } from "../src/lib/dates";
import type { State } from "../src/lib/types";

const w = (de: string) => wordOf(`w:${de}`)!;
const verbs = WORDS.filter((x) => x.kind === "verb");

describe("verbs", () => {
  it("each have one sentence that shows their use, and it is a new one", () => {
    expect([...USES.keys()].sort()).toEqual(verbs.map((v) => v.id).sort());
    for (const v of verbs) { const u = USES.get(v.id)!; expect(u.before + u.gap + u.after, v.de).not.toBe(v.before + v.gap + v.after); }
  });
  it("do not show the preposition that is asked", () => {
    expect(verbOf(w("sich bewerben um"))).toBe("sich bewerben");
    expect(verbOf(w("warten auf"))).toBe("warten");
    expect(verbOf(w("sich fühlen"))).toBe("sich fühlen");
  });
  it("have a past and a Perfekt", () => {
    for (const v of verbs) { const f = formsOf(v); expect(f.perfect, v.de).toMatch(/^(hat|ist) (sich )?\p{Ll}+$/u); expect(f.past, v.de).toMatch(/^\p{Ll}+( \p{Ll}+){0,2}$/u); }
  });
  it("know which past forms are irregular", () => {
    for (const de of ["vorschlagen", "sich bewerben um", "denken an", "mitbringen", "nennen", "wehtun", "vorhaben"]) expect(isIrregular(w(de)), de).toBe(true);
    for (const de of ["abholen", "warten auf", "sich kümmern um", "regnen", "sich ärgern über", "verbessern", "reservieren", "kennenlernen", "sich anmelden für"]) expect(isIrregular(w(de)), de).toBe(false);
  });
  it("are asked in a sentence, then in the Perfekt, then in the Präteritum if it is irregular", () => {
    expect([0, 1, 2, 3].map((n) => useStageOf(n, true))).toEqual(["use", "perfect", "past", "use"]);
    expect([0, 1, 2, 3].map((n) => useStageOf(n, false))).toEqual(["use", "perfect", "use", "use"]);
  });
  it("count without sich or the preposition, but come back sooner", () => {
    expect(checkWord(w("sich bewerben um"), "sich bewerben um")).toEqual({ ok: true, note: null });
    expect(checkWord(w("sich bewerben um"), "bewerben")).toEqual({ ok: true, note: "whole" });
    expect(checkWord(w("die Miete"), "Miete")).toEqual({ ok: false, note: "article" });
  });
  it("need haben or sein and sich in the Perfekt, and allow the person", () => {
    const v = w("sich bewerben um"), { perfect } = formsOf(v);
    expect(checkForm(v, perfect, "hat sich beworben").ok).toBe(true);
    expect(checkForm(v, perfect, "Er hat sich beworben").ok).toBe(true);
    expect(checkForm(v, perfect, "hat beworben").ok).toBe(false);
    expect(checkForm(w("umziehen"), "ist umgezogen", "hat umgezogen").ok).toBe(false);
  });
});

describe("order of cards", () => {
  it("has every word once and every use after its verb", () => {
    expect(new Set(CARD_ORDER).size).toBe(WORDS.length + verbs.length);
    expect(CARD_ORDER.length).toBe(WORDS.length + verbs.length);
    for (const id of CARD_ORDER.filter(isUse)) expect(CARD_ORDER.indexOf(id), id).toBeGreaterThan(CARD_ORDER.indexOf(wordOf(id)!.id));
  });
  it("is mostly verbs until there are none left", () => {
    for (let i = 0; i < 280; i += 20) expect(LEARNING_ORDER.slice(i, i + 20).filter((id) => wordOf(id)!.kind === "verb").length, `words from ${i}`).toBeGreaterThanOrEqual(10);
  });
  it("asks the use of verbs learned before there were such cards", () => {
    const s = emptyState(), now = new Date("2027-01-04T10:00:00");
    for (const v of verbs.slice(0, 5)) s.cards[v.id] = review(newCard(now), "easy", now);
    const ids = wordQueue(s, CARD_ORDER, now).map((q) => q.id);
    for (const id of ids.filter(isUse)) { const own = wordOf(id)!.id; expect(own in s.cards || ids.indexOf(own) < ids.indexOf(id), id).toBe(true); }
  });
});

describe("more words", () => {
  const now = new Date("2027-01-04T10:00:00");
  const answer = (s: State, q: { id: string; isNew: boolean }[]) => { for (const x of q) { s.cards[x.id] = review(s.cards[x.id] ?? newCard(now), "good", now); const d = (s.days[dayKey(now)] ??= emptyDay()); d.words++; if (x.isNew) d.newWords++; } };
  it("go on after the plan until every word has been seen", () => {
    const s = emptyState();
    answer(s, wordQueue(s, CARD_ORDER, now));
    expect(wordQueue(s, CARD_ORDER, now)).toEqual([]);
    for (let q = moreWords(s, CARD_ORDER, now), n = 0; q.length; q = moreWords(s, CARD_ORDER, now)) { answer(s, q); expect(++n).toBeLessThan(100); }
    expect(Object.keys(s.cards).length).toBe(CARD_ORDER.length);
  });
  it("also come in the last week before the exam", () => {
    const s = emptyState(); s.settings.examDate = "2027-01-06";
    expect(wordQueue(s, CARD_ORDER, now)).toEqual([]);
    expect(moreWords(s, CARD_ORDER, now).length).toBe(20);
  });
  it("start with the rest of the pile, and end with the shakiest words", () => {
    const s = emptyState(), day = 86_400_000;
    const card = (due: number, stability: number) => ({ ...newCard(now), due, stability, difficulty: 5, reps: 1, state: 2, last: now.getTime() - 3 * day });
    CARD_ORDER.forEach((id, i) => { s.cards[id] = card(now.getTime() + day, 1000 - i); });
    expect(moreWords(s, CARD_ORDER, now)[0].id).toBe(CARD_ORDER.at(-1));
    s.cards[CARD_ORDER[3]].due = now.getTime() - 1;
    expect(moreWords(s, CARD_ORDER, now).map((q) => q.id)).toEqual([CARD_ORDER[3]]);
  });
});
