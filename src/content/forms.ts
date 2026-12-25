import type { Both } from "../lib/lang";
import { formOrder, PERSONS, type Forms, type Tense, type Verb } from "../lib/forms";
import raw from "./forms.txt?raw";
import rawRu from "./forms.ru.txt?raw";

const lines = (text: string) => text.split(/\r?\n/).filter((l) => l.trim() && !l.startsWith("#")).map((l) => l.split("|").map((c) => c.trim()));
const fail = (what: string, de: string): never => { throw new Error(`${what}: ${de}`); };

export function parseVerbs(text: string, ruText: string): Verb[] {
  const russian = new Map(lines(ruText).map(([de, ru]) => [de, ru]));
  const out = lines(text).map(([name, present, past, perfect, en, sentence]): Verb => {
    const de = name.replace(/^\+ /, ""), forms = present?.split(" ") ?? [];
    const said = /^(gestern|früher) (.+)$/.exec(sentence ?? "");
    if (!en || forms.length !== PERSONS.length) fail("verb needs 5 cells and 5 forms", name);
    const m = /^(?:(hat|ist)(?: \/ (hat|ist))? (\p{Ll}+)|-)$/u.exec(perfect) ?? fail("Perfekt not understood", name);
    if (!said) return fail("verb needs a sentence with gestern or früher", name);
    const meaning: Both = { en, ru: russian.get(de) || fail("no Russian for", de) };
    return {
      de, past, meaning, when: said[1], rest: said[2], all: name !== de, participle: m[3] ?? "", aux: [m[1], m[2]].filter(Boolean) as Verb["aux"],
      present: Object.fromEntries(PERSONS.map((p, i) => [p, forms[i]])) as Forms,
    };
  });
  if (russian.size !== out.length) fail("Russian for verbs that are not in the list", `${russian.size}, not ${out.length}`);
  return out;
}

export const VERBS = parseVerbs(raw, rawRu);
/** Ids of all cards in the order in which new ones are introduced. */
export const FORM_ORDER = formOrder(VERBS);
const byName = new Map(VERBS.map((v) => [v.de, v]));
/** The verb and tense of a card. */
export const formOf = (id: string) => { const [, de, tense] = id.split(":"); return { verb: byName.get(de)!, tense: tense as Tense }; };
