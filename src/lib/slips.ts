import { VERBS } from "../content/forms";
import { formsIn, pastOf, PERSONS, type Forms, type Person } from "./forms";

/**
 * What went wrong with a verb, so that the answer to a mistake is about this mistake.
 * `person`: the form of another person. `want` is missing when more was wrong than that.
 * `order`: the right words in the wrong order.
 */
export type Slip = { kind: "order" } | { kind: "person"; said: string; saidFor: string; want?: string; wantFor: string };

const WHO: Record<Person, string> = { ich: "ich", du: "du", er: "er, sie, es", wir: "wir, sie, Sie", ihr: "ihr" };
const who = (persons: Iterable<Person>) => { const has = new Set(persons); return PERSONS.filter((p) => has.has(p)).map((p) => WHO[p]).join(", "); };

/** The forms of the Konjunktiv II that are taught, with ich. */
const WISH: Record<string, string> = { sein: "wäre", haben: "hätte", werden: "würde", können: "könnte", müssen: "müsste", dürfen: "dürfte", mögen: "möchte" };
/** Which verb a form belongs to, and to which persons. */
const FORMS = new Map<string, Map<string, Set<Person>>>();
const add = (verb: string, forms: Forms) => {
  for (const p of PERSONS) {
    const verbs = FORMS.get(forms[p]) ?? new Map<string, Set<Person>>();
    verbs.set(verb, (verbs.get(verb) ?? new Set()).add(p));
    FORMS.set(forms[p], verbs);
  }
};
for (const v of VERBS) { add(v.de, v.present); add(v.de, formsIn(v, "past")); if (WISH[v.de]) add(v.de, pastOf(WISH[v.de])); }
const INFINITIVES = new Set(VERBS.map((v) => v.de));

/** "ankommt" and "bekommt" have the persons of "kommt". */
const PREFIX = /^(zurück|ab|an|auf|aus|be|ein|er|her|hin|los|mit|nach|um|ver|vor|weg|zu)(?=\p{L}{3})/u;
function look(word: string): Map<string, Set<Person>> | undefined {
  const m = PREFIX.exec(word);
  const known = FORMS.get(word), inner = m && !known ? FORMS.get(word.slice(m[0].length)) : undefined;
  return known ?? (inner && new Map([...inner].map(([verb, persons]) => [m![0] + verb, persons])));
}

const split = (text: string) => text.toLocaleLowerCase("de").replace(/[.,!?…]/g, " ").trim().split(/\s+/);

/** `person`: who it is about, in Zeiten. There the verb with the ending always comes first. */
export function slipOf(said: string, answers: string[], person?: Person): Slip | null {
  const given = split(said);
  let half: Slip | null = null;
  for (const answer of answers) {
    const want = split(answer);
    if (given.join(" ") === want.join(" ")) return null;
    if (given.length > 1 && ([...given].sort().join(" ") === [...want].sort().join(" ") || (given.length === 2 && given[1] + given[0] === answer.toLocaleLowerCase("de")))) return { kind: "order" };
    if (!person && given.length !== want.length) continue;
    for (const i of person ? [0] : want.keys()) {
      // In "kommen kann" the first word is an infinitive and has no person.
      if (!person && want.length > 1 && INFINITIVES.has(want[i])) continue;
      const a = look(given[i]), b = look(want[i]);
      if (!a || !b || given[i] === want[i]) continue;
      const persons = (m: Map<string, Set<Person>>) => new Set([...m.values()].flatMap((x) => [...x]));
      const mine = persons(a), right = person ? new Set([person]) : persons(b);
      if ([...mine].some((p) => right.has(p))) continue;
      const base = { kind: "person", said: given[i], saidFor: who(mine), wantFor: who(right) } as const;
      const rest = given.length === want.length && given.every((g, k) => k === i || g === want[k]);
      if (rest && [...a.keys()].some((verb) => b.has(verb))) return { ...base, want: want[i] };
      half ??= base;
    }
  }
  return half;
}
