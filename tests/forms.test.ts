import { describe, expect, it } from "vitest";
import { CARD_ORDER, WORDS } from "../src/content";
import { FORM_ORDER, formOf, parseVerbs, VERBS } from "../src/content/forms";
import { cardId, checkVerbForm, FORMS_A_DAY, formQueue, formsIn, isForm, isHalf, moreForms, NEW_FORMS, PERSONS, personOfCard, sentenceOf, takeTurn, TENSES, tensesOf, turnOf, withLooks, type Tense, type Verb } from "../src/lib/forms";
import { moreWords, wordQueue } from "../src/lib/plan";
import { formsOf } from "../src/lib/practice";
import { newCard, review } from "../src/lib/srs";
import { emptyState, exportBackup, parseBackup } from "../src/lib/state";
import type { Grade, State } from "../src/lib/types";

const v = (de: string) => VERBS.find((x) => x.de === de)!;
const all = (de: string, tense: Tense) => PERSONS.map((p) => formsIn(v(de), tense)[p]).join(", ");

describe("verb forms", () => {
  it("are right in every tense", () => {
    expect(all("sein", "present")).toBe("bin, bist, ist, sind, seid");
    expect(all("sein", "past")).toBe("war, warst, war, waren, wart");
    expect(all("haben", "past")).toBe("hatte, hattest, hatte, hatten, hattet");
    expect(all("werden", "past")).toBe("wurde, wurdest, wurde, wurden, wurdet");
    expect(all("müssen", "past")).toBe("musste, musstest, musste, mussten, musstet");
    expect(all("arbeiten", "past")).toBe("arbeitete, arbeitetest, arbeitete, arbeiteten, arbeitetet");
    expect(all("gehen", "past")).toBe("ging, gingst, ging, gingen, gingt");
    expect(all("finden", "past")).toBe("fand, fandest, fand, fanden, fandet");
    expect(all("essen", "past")).toBe("aß, aßt, aß, aßen, aßt");
    expect(all("lesen", "past")).toBe("las, last, las, lasen, last");
    expect(all("gehen", "perfect")).toBe("bin gegangen, bist gegangen, ist gegangen, sind gegangen, seid gegangen");
    expect(all("sehen", "perfect")).toBe("habe gesehen, hast gesehen, hat gesehen, haben gesehen, habt gesehen");
    expect(all("fahren", "before")).toBe("war gefahren, warst gefahren, war gefahren, waren gefahren, wart gefahren");
    expect(all("essen", "before")).toBe("hatte gegessen, hattest gegessen, hatte gegessen, hatten gegessen, hattet gegessen");
    expect(all("werden", "future")).toBe("werde werden, wirst werden, wird werden, werden werden, werdet werden");
  });
  it("have a Präsens that fits the infinitive", () => {
    for (const x of VERBS.filter((x) => x.de !== "sein")) {
      const { ich, du, er, wir, ihr } = x.present, stem = x.de.replace(/e?n$/, "");
      expect(wir, x.de).toBe(x.de);
      expect(ihr, x.de).toBe(/[td]$/.test(stem) && x.aux.length ? `${stem}et` : x.de === "wissen" ? "wisst" : `${stem}t`);
      expect(du, x.de).toMatch(/t$/);
      if (x.aux.length && x.de !== "wissen") { expect(ich, x.de).toBe(`${stem}e`); if (x.de !== "werden") expect(er, x.de).toMatch(/t$/); }
      else expect(er, x.de).toBe(ich);
    }
  });
  it("agree with the word list where a verb is in both", () => {
    let both = 0;
    for (const x of VERBS) for (const w of WORDS.filter((w) => w.kind === "verb" && w.de.split(" ")[0] === x.de)) {
      const f = formsOf(w); both++;
      expect(f.past, w.de).toBe(formsIn(x, "past").er);
      expect(f.perfect, w.de).toBe(formsIn(x, "perfect").er);
    }
    expect(both).toBeGreaterThan(2);
  });
  it("are each there once", () => { expect(new Set(VERBS.map((x) => x.de)).size).toBe(VERBS.length); });
  it("refuse a line that is not complete", () => {
    expect(() => parseVerbs("gehen | gehe gehst geht gehen | ging | ist gegangen | to go", "gehen | идти")).toThrow("5 forms");
    expect(() => parseVerbs("gehen | gehe gehst geht gehen geht | ging | gegangen | to go", "gehen | идти")).toThrow("Perfekt");
    expect(() => parseVerbs("gehen | gehe gehst geht gehen geht | ging | ist gegangen | to go | gestern zum Arzt", "")).toThrow("no Russian");
    expect(() => parseVerbs("gehen | gehe gehst geht gehen geht | ging | ist gegangen | to go", "gehen | идти")).toThrow("sentence");
  });
});

describe("what is asked", () => {
  it("leaves out the Perfekt of modal verbs", () => { expect(tensesOf(v("können"))).toEqual(["present", "past"]); expect(tensesOf(v("gehen"))).toEqual([...TENSES]); expect(tensesOf(v("geben"))).toEqual(["present", "perfect", "past"]); });
  it("goes through the persons", () => {
    expect(new Set([0, 1, 2, 3, 4].map((n) => personOfCard(v("gehen"), "present", n))).size).toBe(5);
    expect(new Set([0, 1, 2, 3, 4].map((n) => personOfCard(v("sein"), "past", n))).size).toBe(5);
  });
  it("asks du and ihr in the Präteritum only where people say it", () => {
    const asked = (de: string) => new Set([...Array(10).keys()].map((n) => personOfCard(v(de), "past", n)));
    expect(asked("gehen")).toEqual(new Set(["er", "wir", "ich"]));
    for (const de of ["haben", "können", "wissen"]) expect(asked(de).size, de).toBe(5);
  });
  it("checks answers", () => {
    const check = (de: string, tense: Tense, p: (typeof PERSONS)[number], text: string) => checkVerbForm(v(de), tense, p, text);
    expect(check("fahren", "present", "du", "fährst")).toEqual({ ok: true, note: null });
    expect(check("fahren", "present", "du", "Du fährst")).toEqual({ ok: true, note: null });
    expect(check("fahren", "present", "du", "faehrst")).toEqual({ ok: true, note: "umlaut" });
    expect(check("fahren", "present", "du", "fahrst").ok).toBe(false);
    expect(check("können", "past", "ich", "könnte").ok).toBe(false);
    expect(check("gehen", "perfect", "ich", "habe gegangen").ok).toBe(false);
    expect(check("gehen", "perfect", "ich", "gegangen").ok).toBe(false);
    expect(check("stehen", "perfect", "ich", "habe gestanden").ok).toBe(true);
    expect(check("stehen", "perfect", "ich", "bin gestanden").ok).toBe(true);
    expect(check("sein", "present", "ihr", "ihr seid").ok).toBe(true);
  });
});

describe("the sentence of a form", () => {
  const text = (de: string, tense: Tense, p: (typeof PERSONS)[number]) => sentenceOf(v(de), tense, p).join("");
  it("has one gap for each word", () => {
    expect(sentenceOf(v("sein"), "perfect", "er")).toEqual(["Er ", "ist", " gestern in Berlin ", "gewesen", "."]);
    expect(sentenceOf(v("sein"), "present", "du")).toEqual(["Du ", "bist", " in Berlin."]);
    expect(text("können", "past", "ich")).toBe("Ich konnte früher gut schwimmen.");
    expect(text("gehen", "before", "wir")).toBe("Wir waren vorher zum Arzt gegangen.");
    expect(text("gehen", "future", "ihr")).toBe("Ihr werdet morgen zum Arzt gehen.");
  });
  it("lets the learner type both words, or the whole sentence", () => {
    for (const said of ["ist gewesen", "Er ist gewesen", "ist, gewesen", "ist ... gewesen", "Er ist gestern in Berlin gewesen."]) {
      expect(checkVerbForm(v("sein"), "perfect", "er", said), said).toEqual({ ok: true, note: null });
      expect(isHalf(v("sein"), "perfect", "er", said), said).toBe(false);
    }
  });
  it("notices one word for two gaps", () => {
    for (const said of ["sind", "er ist", "gewesen"]) expect(isHalf(v("sein"), "perfect", "er", said), said).toBe(true);
    expect(isHalf(v("sein"), "present", "er", "ist")).toBe(false);
  });
});

describe("the daily drill", () => {
  const now = new Date("2027-01-04T10:00:00"), day = 86_400_000;
  const answer = (s: State, ids: string[], at: Date, grade: Grade = "good") => { for (const id of ids) s.cards[id] = review(s.cards[id] ?? newCard(at), grade, at, s.settings.examDate); };
  const ids = (q: { id: string }[]) => q.map((x) => x.id);

  it("has every form once, and the Präsens of a verb first", () => {
    const expected = VERBS.flatMap((x: Verb) => tensesOf(x).map((t) => cardId(x, t)));
    expect([...FORM_ORDER].sort()).toEqual(expected.sort());
    for (const id of FORM_ORDER) { const { verb } = formOf(id); expect(FORM_ORDER.indexOf(id)).toBeGreaterThanOrEqual(FORM_ORDER.indexOf(cardId(verb, "present"))); }
    expect(ids(formQueue(emptyState(), FORM_ORDER, now))).toContain("f:sein:perfect");
  });
  it("starts with new forms and is then done for the day, also when it was left halfway", () => {
    const s = emptyState(), q = ids(formQueue(s, FORM_ORDER, now));
    expect(q).toHaveLength(NEW_FORMS);
    answer(s, q.slice(0, 3), now);
    expect(ids(formQueue(s, FORM_ORDER, now))).toEqual(q.slice(3));
    answer(s, q.slice(3), now, "again");
    expect(formQueue(s, FORM_ORDER, now)).toEqual([]);
  });
  it("never asks more than its share, and brings mistakes back the next day", () => {
    const s = emptyState();
    for (let d = 0; d < 40; d++) {
      const at = new Date(now.getTime() + d * day), q = formQueue(s, FORM_ORDER, at);
      expect(q.length).toBeLessThanOrEqual(FORMS_A_DAY);
      if (d === 1) expect(q.filter((x) => !x.isNew)).toHaveLength(NEW_FORMS);
      answer(s, ids(q), at, d === 0 ? "again" : "good");
      expect(formQueue(s, FORM_ORDER, at)).toEqual([]);
    }
    expect(Object.keys(s.cards)).toHaveLength(FORM_ORDER.length);
  });
  it("shows every new form before it asks, with another one in between", () => {
    const old = { id: "old", isNew: false }, fresh = ["a", "b", "c"].map((id) => ({ id, isNew: true }));
    expect(withLooks([old, ...fresh]).map((x) => (x.look ? "look " : "") + x.id)).toEqual(["old", "look a", "look b", "a", "look c", "b", "c"]);
    expect(withLooks([fresh[0]]).map((x) => !!x.look)).toEqual([true, false]);
    expect(withLooks([old])).toEqual([old]);
  });
  it("asks the same person again until it was right", () => {
    const s = emptyState(), id = "f:werden:present", who = () => personOfCard(v("werden"), "present", turnOf(s, id));
    const say = (ok: boolean) => { takeTurn(s, id, ok); answer(s, [id], now, ok ? "good" : "again"); };
    expect(who()).toBe("du");
    say(false); expect(who()).toBe("du");
    say(true); expect(who()).toBe("er");
  });
  it("knows the turn of cards from before turns were kept", () => {
    const s = emptyState();
    answer(s, ["f:sein:perfect"], now, "again"); answer(s, ["f:sein:present"], now);
    expect([turnOf(s, "f:sein:perfect"), turnOf(s, "f:sein:present"), turnOf(s, "f:gehen:past")]).toEqual([0, 1, 0]);
  });
  it("brings nothing new in the last week before the exam", () => {
    const s = emptyState(); s.settings.examDate = "2027-01-08";
    expect(formQueue(s, FORM_ORDER, now)).toEqual([]);
    expect(moreForms(s, FORM_ORDER, now)).toHaveLength(FORMS_A_DAY);
  });
  it("stays apart from the words, and is kept in a saved copy", () => {
    const s = emptyState(); answer(s, FORM_ORDER.slice(0, 20), new Date(now.getTime() - 30 * day));
    s.cards["m:1"] = { ...newCard(now), due: 0 }; s.mistakes["m:1"] = { id: "m:1", before: "", answer: "a", after: "", reason: "", topic: "other" };
    expect(ids(wordQueue(s, CARD_ORDER, now)).filter(isForm)).toEqual([]);
    expect(ids(moreWords(s, CARD_ORDER, now)).filter(isForm)).toEqual([]);
    expect(ids(formQueue(s, FORM_ORDER, now)).every(isForm)).toBe(true);
    expect(ids(moreForms(s, FORM_ORDER, now)).every(isForm)).toBe(true);
    takeTurn(s, FORM_ORDER[0], true);
    expect(parseBackup(exportBackup(s))).toEqual(s);
  });
});
