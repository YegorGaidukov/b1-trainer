import { t } from "../text";
import { LANGUAGE, PlainError } from "./claude";
import { TENSE_NAME, type Person, type Tense, type Verb } from "./forms";
import { getLang, type Lang } from "./lang";
import { parseAnswer, tell } from "./sidekick";

/** A sentence cut at its gaps: text, gap, text, and once more gap, text where the form has two words ("Du *hast* den Bus *genommen*."). */
export interface Example { parts: string[]; meaning: string }

/** So many sentences to type. Two more are ordered, in case some cannot be used. With fewer than FEWEST it counts as failed. */
export const EXAMPLES = 10;
const ORDERED = EXAMPLES + 2, FEWEST = 5;

export const examplesFor = (lang: Lang) => `You write practice sentences for an app for the exam telc Deutsch B1. The learner is an adult between A2 and B1. They got one verb form wrong and will now type exactly this form into every sentence.

Write ${ORDERED} German sentences:
- Each has 4 to 10 words, everyday topics and words of level A2 to B1, and sounds like something people really say.
- Each is about a different situation. Vary the word order: statements, questions, and sentences that start with a time or a place.
- The form is used exactly as given, once in the sentence. Only its first letter becomes a capital where the sentence starts with it.
- The subject is the given person. For "er" it can be er, sie, es, or one person or thing.
- The verb has the given meaning and is the main verb of its sentence. Do not use it with a separable prefix, and do not use haben, sein or werden as the helping verb of another verb. Modal verbs have their infinitive.
- Put stars around the form. If it has two words, put stars around each and keep their order, so write only main clauses and questions then, no clause with the verb at the end.

Write each sentence on its own line like this, with a natural translation in ${LANGUAGE[lang]}, and write nothing else:
> Du *nimmst* jeden Morgen den Bus. | translation
> Gestern *hast* du den Bus *genommen*. | translation`;

export const orderFor = (verb: Verb, tense: Tense, person: Person, form: string) =>
  `Verb: ${verb.de} (${verb.meaning.en})\nTense: ${TENSE_NAME[tense]}\nPerson: ${person}\nForm: ${form}`;

const lower = (s: string) => s.toLocaleLowerCase("de");
/** The sentences that can be used: with exactly this form in the gaps, and the right person beside it. */
export function readExamples(answer: string, person: Person, form: string): Example[] {
  const seen = new Set<string>();
  return parseAnswer(answer).flatMap((b): Example[] => {
    if (!("de" in b) || !b.meaning || seen.has(b.de)) return [];
    const parts = b.de.split("*"), gaps = parts.filter((_, i) => i % 2), rest = parts.filter((_, i) => i % 2 === 0);
    const words = lower(rest.join(" ")).split(/[^\p{L}]+/u);
    if (parts.length % 2 === 0 || lower(gaps.join(" ")) !== lower(form)) return [];
    if (person !== "er" && !words.includes(person)) return [];
    seen.add(b.de);
    return [{ parts, meaning: b.meaning }];
  }).slice(0, EXAMPLES);
}

/** Lets Claude write the sentences. `onExamples` gets those that are finished so far, so that the learner can start at once. */
export async function writeExamples(verb: Verb, tense: Tense, person: Person, form: string, key: string, onExamples: (soFar: Example[]) => void, signal: AbortSignal): Promise<{ examples: Example[]; cost: number }> {
  const { text, cost } = await tell(examplesFor(getLang()), [{ role: "user", content: orderFor(verb, tense, person, form) }], key,
    (soFar) => onExamples(readExamples(soFar.slice(0, soFar.lastIndexOf("\n") + 1), person, form)), signal);
  const examples = readExamples(text, person, form);
  if (examples.length < FEWEST) throw new PlainError(t().ask.failed);
  return { examples, cost };
}
