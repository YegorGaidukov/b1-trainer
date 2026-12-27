import type { Word } from "../content";
import { t } from "../text";
import { LANGUAGE, PlainError } from "./claude";
import { TENSE_NAME, type Person, type Tense, type Verb } from "./forms";
import { getLang, type Lang } from "./lang";
import { personOf, verbOf } from "./practice";
import { parseAnswer, tell } from "./sidekick";

/** A sentence cut at its gaps: text, gap, text, and once more gap, text where the form has two words ("Du *hast* den Bus *genommen*."). */
export interface Example { parts: string[]; meaning: string }

/** So many sentences to type. Two more are ordered, in case some cannot be used. With fewer than FEWEST it counts as failed. */
export const EXAMPLES = 10;
const ORDERED = EXAMPLES + 2, FEWEST = 5;

/** What Claude is asked for: sentences with exactly this form. `plural`: half of them have this form instead. `person`: the form belongs to it, so it has to be in the sentence too. */
export interface Ask { system: string; order: string; form: string; plural?: string; person?: Person }

const TASK = `Write ${ORDERED} German sentences:
- Each has 8 to 14 words and sounds like something people really say. It tells a little more than the bare fact: a reason, a condition, a contrast, a detail or a small surprise. Use a second clause in about half of them, for example with weil, obwohl, wenn, dass, damit, aber or a relative clause.
- The grammar and most words are of level A2 to B1. In about half of the sentences there is one useful word of level B1 to B2 that the learner may not know yet and can understand from the rest and the translation. Never more than one in a sentence, and nothing rare or old.
- Natural German comes first. Use the form only in combinations that native speakers really use, and check that the sentence makes sense as a whole. If a second clause sounds forced, leave it out.
- Each is about a different situation. Vary the word order: statements, questions, and sentences that start with a time or a place.
- The form is used exactly as given, once in the sentence. Only its first letter becomes a capital where the sentence starts with it.`;
const writeAs = (lang: Lang, examples: string[]) => `Write each sentence on its own line like this, with > at the start and a natural translation in ${LANGUAGE[lang]}, and write nothing else:
${examples.map((e) => `> ${e} | translation`).join("\n")}`;
const START = "You write practice sentences for an app for the exam telc Deutsch B1. The learner is an adult between A2 and B1.";

export const examplesFor = (lang: Lang) => `${START} They got one verb form wrong and will now type exactly this form into every sentence.

${TASK}
- The subject is the given person. For "er" it can be er, sie, es, or one person or thing.
- The verb has the given meaning and is the main verb of its sentence. Do not use it with a separable prefix, and do not use haben, sein or werden as the helping verb of another verb. Modal verbs have their infinitive.
- Put stars around the form. If it has two words, put stars around each and keep their order, so the form then stands in a main clause or a question, never in a clause with the verb at the end. Another clause may follow.

${writeAs(lang, ["Warum *nimmst* du immer den Bus, obwohl die Haltestelle so weit weg ist?", "Gestern *hast* du aus Versehen den falschen Schlüssel *genommen*."])}`;

export const wordExamplesFor = (lang: Lang) => `${START} They got one word wrong and will now type exactly the given form of it into every sentence.

${TASK}
- The word has the given meaning. The model sentence shows how it is used. Do not repeat the model sentence.
- A noun comes with its article. The article must stay exactly as given and directly before the noun. So the noun is the subject, or with die and das also the object without a preposition that needs another case. Never change der to den or dem.
- If a plural is given, the sentences take turns: the first has the form, the second has the plural instead, and so on. The plural has its article die and stays exactly as given too, so it is the subject or the object, never after a preposition that needs den. The rest of the German sentence makes clear whether it is one or several, for example by the verb. The translation shows it too where that sounds natural, but is never bent for it.
- An infinitive stands at the end after a modal verb, würde or werden, never with zu.
- If a subject is given, it is the subject of every sentence. For "er" it can be er, sie, es, or one person or thing.
- A verb with sich or with a preposition has them in every sentence, outside the stars unless they are part of the form.
- Put stars around the form. If other words stand between its parts, put stars around each part and keep their order. Never put stars around anything that is not part of the form.

${writeAs(lang, ["Leider ist *die Wohnung* zu klein, seit unser zweites Kind da ist.", "Kannst du mir am Samstag *helfen*, das schwere Regal aufzubauen?", "Gestern *hat* er mich mitten in der Nacht *angerufen*, weil er sich ausgesperrt hatte."])}`;

export const verbAsk = (verb: Verb, tense: Tense, person: Person, form: string): Ask => ({
  system: examplesFor(getLang()), form, person,
  order: `Verb: ${verb.de} (${verb.meaning.en})\nTense: ${TENSE_NAME[tense]}\nPerson: ${person}\nForm: ${form}`,
});

/** What is typed after a mistake with a word: a noun always with its article, because that is what gets lost. Otherwise the form that was asked, or the word itself. `asked`: the gap that was missed. */
export function formToType(w: Word, asked: { before: string; gap: string } | null): string {
  if (w.kind === "noun") return w.de;
  if (!asked) return w.kind === "verb" ? verbOf(w).replace("sich ", "") : w.de;
  // At the start of its sentence it has a capital that does not belong to it.
  return asked.before.trim() ? asked.gap : asked.gap.charAt(0).toLocaleLowerCase("de") + asked.gap.slice(1);
}
/** The plural of a noun, which is typed as well. Not for a noun without one, or one that is always plural. For a marked word it comes from Claude, so it is checked. */
const pluralOf = (w: Word) => (w.kind === "noun" && /^die \S/.test(w.extra) && w.extra !== w.de ? w.extra : undefined);
/** `alone`: the form was asked with er or es and not in a sentence. */
export function wordAsk(w: Word, asked: { before: string; gap: string; after: string } | null, alone: boolean): Ask {
  const form = formToType(w, asked), plural = pluralOf(w), model = asked && !alone ? asked : w;
  return { system: wordExamplesFor(getLang()), form, plural, order: `Word: ${w.de} (${w.meaning.en})\nForm: ${form}${plural ? `\nPlural: ${plural}` : ""}${alone ? `\nSubject: ${personOf(w)}` : ""}\nModel sentence: ${model.before}${model.gap}${model.after}` };
}

const lower = (s: string) => s.toLocaleLowerCase("de");
/** The sentences that can be used: with exactly this form in the gaps, and beside it the right person, if it needs one. With a plural, not more than half of them have the same form. */
export function readExamples(answer: string, { form, plural, person }: Pick<Ask, "form" | "plural" | "person">): Example[] {
  const seen = new Set<string>(), left = new Map((plural ? [form, plural] : [form]).map((f, _, all) => [lower(f), EXAMPLES / all.length]));
  // Now and then Claude forgets the > at the start of the lines.
  return parseAnswer(answer.replace(/^(?=[^>\n]*\*[^\n]*\|)/gm, "> ")).flatMap((b): Example[] => {
    if (!("de" in b) || !b.meaning || seen.has(b.de)) return [];
    const parts = b.de.split("*"), typed = lower(parts.filter((_, i) => i % 2).join(" ")), rest = parts.filter((_, i) => i % 2 === 0);
    const words = lower(rest.join(" ")).split(/[^\p{L}]+/u);
    if (parts.length % 2 === 0 || !left.get(typed)) return [];
    if (person && person !== "er" && !words.includes(person)) return [];
    seen.add(b.de);
    left.set(typed, left.get(typed)! - 1);
    return [{ parts, meaning: b.meaning }];
  });
}

/** Lets Claude write the sentences. `onExamples` gets those that are finished so far, so that the learner can start at once. */
export async function writeExamples(ask: Ask, key: string, onExamples: (soFar: Example[]) => void, signal: AbortSignal): Promise<{ examples: Example[]; cost: number }> {
  const { text, cost } = await tell(ask.system, [{ role: "user", content: ask.order }], key,
    (soFar) => onExamples(readExamples(soFar.slice(0, soFar.lastIndexOf("\n") + 1), ask)), signal);
  const examples = readExamples(text, ask);
  if (examples.length < FEWEST) throw new PlainError(t().ask.failed);
  return { examples, cost };
}
