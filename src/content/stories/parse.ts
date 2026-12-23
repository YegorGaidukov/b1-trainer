import type { Both } from "../../lib/lang";

export interface Gloss { lemma: string; meaning: Both }
/** `g` is the place of the word's gloss in `glosses`. Parts of one verb share a gloss. */
export interface Part { text: string; g: number | null }
export interface Sentence { de: string; meaning: Both; parts: Part[]; glosses: Gloss[] }

const WORD = /[\p{L}\d]+(?:[’'-][\p{L}\d]+)*/gu;
const low = (s: string) => s.toLocaleLowerCase("de");
const entry = (line: string): [string, Gloss] => {
  const m = line.match(/^(.+?) = (.+?) \| (.+)$/);
  if (!m) throw new Error(`Cannot read this gloss: ${line}`);
  return [low(m[1].trim()), { lemma: m[2].trim(), meaning: { en: m[3].trim(), ru: "" } }];
};
const lines = (raw: string) => raw.split(/\r?\n/).filter((l) => l.trim() && !l.startsWith("#"));
const ruEntry = (line: string): [string, string] => { const [form, ...rest] = line.split(" = "); return [low(form.trim()), rest.join(" = ").trim()]; };
export function parseCommon(raw: string, ruRaw: string): Map<string, Gloss> {
  const ru = new Map(lines(ruRaw).map(ruEntry));
  return new Map(lines(raw).map(entry).map(([form, g]) => [form, { ...g, meaning: { ...g.meaning, ru: ru.get(form) ?? "" } }]));
}

/**
 * A story is plain text. "P" starts a paragraph, "D " is a German sentence, "E " its translation, "G " one gloss:
 *   G form = dictionary form | meaning      every place in this sentence, and in later ones until it is explained anew
 *   G steht+auf = aufstehen | to get up     several words that belong together, this sentence only
 *   G die#2 = die | who                     only the second "die", this sentence only
 *
 * The Russian file has, for every sentence and in the same order, "E " with the translation and "G form = meaning" for every gloss.
 */
export function parseStory(raw: string, ruRaw: string, common: Map<string, Gloss>): { paragraphs: Sentence[][]; problems: string[] } {
  const paragraphs: Sentence[][] = [], problems: string[] = [], known = new Map(common);
  const russian: { text: string; glosses: Map<string, string> }[] = [];
  for (const line of lines(ruRaw)) {
    if (line.startsWith("E ")) russian.push({ text: line.slice(2).trim(), glosses: new Map() });
    else if (line.startsWith("G ") && russian.length) { const [form, meaning] = ruEntry(line.slice(2)); russian.at(-1)!.glosses.set(form, meaning); }
    else problems.push(`Cannot read this Russian line: ${line}`);
  }
  let de = "", en = "", own: [string, Gloss][] = [];
  const close = () => {
    if (!de) return;
    const where = `"${de.slice(0, 50)}"`;
    const ru = russian.shift();
    if (!ru?.text) problems.push(`${where}: no Russian translation`);
    for (const [form, gloss] of own) {
      gloss.meaning.ru = ru?.glosses.get(form) ?? "";
      if (!gloss.meaning.ru) problems.push(`${where}: no Russian for "${form}"`);
      ru?.glosses.delete(form);
    }
    for (const form of ru?.glosses.keys() ?? []) problems.push(`${where}: Russian for "${form}", which is not explained there`);
    const words = [...de.matchAll(WORD)].map((m) => ({ at: m.index, text: m[0], g: null as number | null }));
    const glosses: Gloss[] = [];
    for (const [form, gloss] of own.filter(([f]) => /[+#]/.test(f))) {
      const g = glosses.push(gloss) - 1;
      for (const piece of form.split("+")) {
        const [text, nth] = piece.split("#");
        const hits = words.filter((w) => low(w.text) === text);
        const hit = nth ? hits[Number(nth) - 1] : hits.find((w) => w.g === null);
        if (!hit) problems.push(`${where}: "${piece}" from "${form}" is not there`);
        else if (hit.g !== null) problems.push(`${where}: "${piece}" is explained twice`);
        else hit.g = g;
      }
    }
    for (const [form, gloss] of own.filter(([f]) => !/[+#]/.test(f))) {
      if (!words.some((w) => low(w.text) === form)) problems.push(`${where}: "${form}" is not there`);
      known.set(form, gloss);
    }
    const seen = new Map<string, number>();
    for (const w of words) if (w.g === null) {
      const k = low(w.text), gloss = known.get(k);
      if (!gloss) { problems.push(`${where}: no meaning for "${w.text}"`); continue; }
      if (!seen.has(k)) seen.set(k, glosses.push(gloss) - 1);
      w.g = seen.get(k)!;
    }
    if (!en) problems.push(`${where}: no translation`);
    const parts: Part[] = []; let at = 0;
    for (const w of words) { if (w.at > at) parts.push({ text: de.slice(at, w.at), g: null }); parts.push({ text: w.text, g: w.g }); at = w.at + w.text.length; }
    if (at < de.length) parts.push({ text: de.slice(at), g: null });
    if (!paragraphs.length) paragraphs.push([]);
    paragraphs.at(-1)!.push({ de, meaning: { en, ru: ru?.text ?? "" }, parts, glosses });
    de = en = ""; own = [];
  };
  for (const line of raw.split(/\r?\n/)) {
    if (!line.trim() || line.startsWith("#")) continue;
    const rest = line.slice(2).trim();
    if (line.trim() === "P") { close(); paragraphs.push([]); }
    else if (line.startsWith("D ")) { close(); de = rest; }
    else if (line.startsWith("E ")) en = rest;
    else if (line.startsWith("G ")) own.push(entry(rest));
    else problems.push(`Cannot read this line: ${line}`);
  }
  close();
  if (russian.length) problems.push(`${russian.length} Russian sentences too many`);
  return { paragraphs, problems };
}
