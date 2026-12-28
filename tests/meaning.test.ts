import { describe, expect, it } from "vitest";
import { parseAnswers, WORDS, wordById, type Word } from "../src/content";
import { LANGS } from "../src/lib/lang";
import { checkMeaning, singleMeanings } from "../src/lib/meaning";

const word = (de: string): Word => wordById.get(`w:${de}`)!;
const ok = (de: string, given: string) => checkMeaning(word(de), given, WORDS).ok;
const all = (de: string, right: string[], wrong: string[] = []) => {
  for (const x of right) expect(ok(de, x), `${de}: ${x}`).toBe(true);
  for (const x of wrong) expect(ok(de, x), `${de}: ${x}`).toBe(false);
};

describe("a translated word", () => {
  it("may be in Russian or in English, whatever the app speaks", () => all("die Bewerbung", ["заявка на работу", "application"], ["", " ", "die Bewerbung", "работа"]));
  it("counts with one of several meanings, or with all of them", () => all("der Schalter", ["counter", "switch", "counter, switch", "выключатель", "окошко"]));
  it("counts with or without what stands in brackets", () => all("die Schicht", ["смена", "смена на работе", "смена (на работе)"]));
  it("does not depend on articles, to, capitals, ё or a full stop", () => {
    all("reparieren", ["to repair", "repair", "To repair."]);
    all("die Rechnung", ["the bill", "a bill", "счет", "Счёт"]);
    all("sich vorstellen", ["introduce yourself", "introduce oneself"]);
  });
  it("counts with another word for the same thing, and in both aspects", () => {
    all("vergessen", ["забыть", "забывать"]);
    all("die Bewerbung", ["заявление"]);
    all("der Aufzug", ["elevator", "lift"]);
  });
  it("counts without its preposition, unless that makes it another word", () => {
    all("warten auf", ["wait for", "wait"]);
    all("abhängen von", ["зависеть от", "зависеть"]);
  });
  it("counts with another ending of the adjective", () => all("zuverlässig", ["надежный", "надёжная", "надёжное"]));
  it("may have a small typing mistake", () => {
    all("das Vorstellungsgespräch", ["собеседоване", "собеседвоание", "job intervew"]);
    all("die Umwelt", ["окружающая среда", "окружаюшая среда", "enviroment"]);
  });
  it("is wrong if the typing mistake makes it the meaning of another word", () => {
    all("anmachen", ["включать", "switch on"], ["выключать", "switch off"]);
    all("verschreiben", ["prescribe"], ["describe", "описывать"]);
    all("einziehen", ["въезжать"], ["съезжать"]);
    all("pünktlich", ["вовремя"], ["во время"]);
  });
  it("is wrong if the mistake is in a short word, at the start, or makes a verb reflexive", () => {
    all("die Miete", ["rent"], ["rest", "tent", "rend"]);
    all("einstellen", ["hire"], ["fire"]);
    all("überraschen", ["удивлять"], ["удивляться"]);
  });
});

describe("the list of answers", () => {
  it("has a line for every word and for no other", () => {
    for (const w of WORDS) expect(w.also, w.de).toBeDefined();
    expect(() => parseAnswers("das Haus | home", )).toThrow("answers need 3 cells");
  });
  it("has each language in its own column and nothing twice", () => {
    for (const w of WORDS) for (const lang of LANGS) {
      const list = w.also![lang];
      expect(new Set(list).size, `${w.de} ${lang}`).toBe(list.length);
      for (const x of list) expect(x, w.de).toMatch(lang === "ru" ? /^[а-яёА-ЯЁ/ -]+$/ : /^[a-z' -]+$/i);
    }
  });
  it("accepts every meaning of the app and every answer of the list", () => {
    for (const w of WORDS) for (const lang of LANGS) for (const x of [w.meaning[lang], ...singleMeanings(w.meaning[lang]), ...w.also![lang]]) expect(checkMeaning(w, x, WORDS).ok, `${w.de}: ${x}`).toBe(true);
  });
});
