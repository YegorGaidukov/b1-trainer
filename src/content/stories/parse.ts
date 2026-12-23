export interface Gloss { lemma: string; meaning: string }
/** `g` is the place of the word's gloss in `glosses`. Parts of one verb share a gloss. */
export interface Part { text: string; g: number | null }
export interface Sentence { de: string; en: string; parts: Part[]; glosses: Gloss[] }

const WORD = /[\p{L}\d]+(?:[’'-][\p{L}\d]+)*/gu;
const low = (s: string) => s.toLocaleLowerCase("de");
const entry = (line: string): [string, Gloss] => {
  const m = line.match(/^(.+?) = (.+?) \| (.+)$/);
  if (!m) throw new Error(`Cannot read this gloss: ${line}`);
  return [low(m[1].trim()), { lemma: m[2].trim(), meaning: m[3].trim() }];
};
export const parseCommon = (raw: string) => new Map(raw.split(/\r?\n/).filter((l) => l.trim() && !l.startsWith("#")).map(entry));

/**
 * A story is plain text. "P" starts a paragraph, "D " is a German sentence, "E " its translation, "G " one gloss:
 *   G form = dictionary form | meaning      every place in this sentence, and in later ones until it is explained anew
 *   G steht+auf = aufstehen | to get up     several words that belong together, this sentence only
 *   G die#2 = die | who                     only the second "die", this sentence only
 */
export function parseStory(raw: string, common: Map<string, Gloss>): { paragraphs: Sentence[][]; problems: string[] } {
  const paragraphs: Sentence[][] = [], problems: string[] = [], known = new Map(common);
  let de = "", en = "", own: [string, Gloss][] = [];
  const close = () => {
    if (!de) return;
    const where = `"${de.slice(0, 50)}"`;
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
    paragraphs.at(-1)!.push({ de, en, parts, glosses });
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
  return { paragraphs, problems };
}
