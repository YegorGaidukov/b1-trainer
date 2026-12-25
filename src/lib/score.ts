import type { Correction, CorrectionItem, Mark, MistakeCard } from "./types";

const VALUE: Record<Mark, number> = { A: 5, B: 3, C: 1, D: 0 };
export const WRITING_MAX = 45;

/** The rules of telc (Übungstest 1, pages 36 to 38): the whole email gets nothing only when it is off the topic. A single D costs the points of that criterion and no others. */
export const writingScore = (m: Correction["marks"], offTopic = false): number =>
  offTopic ? 0 : (VALUE[m.task] + VALUE[m.communication] + VALUE[m.accuracy]) * 3;

const isLetter = (c: string | undefined) => !!c && /[\p{L}\p{N}]/u.test(c);

function wholeWordHits(text: string, part: string): number[] {
  const hits: number[] = [];
  for (let i = text.indexOf(part); i !== -1; i = text.indexOf(part, i + 1))
    if (!isLetter(text[i - 1]) && !isLetter(text[i + part.length])) hits.push(i);
  return hits;
}

/** A correction becomes a card only if its gap can be placed without doubt. */
export function mistakeCards(prefix: string, items: CorrectionItem[]): MistakeCard[] {
  return items.flatMap((c, i) => {
    const answer = c.answer.trim();
    const hits = answer ? wholeWordHits(c.sentence, answer) : [];
    if (hits.length !== 1 || answer.length === c.sentence.trim().length) return [];
    return [{ id: `m:${prefix}:${i}`, before: c.sentence.slice(0, hits[0]), answer, after: c.sentence.slice(hits[0] + answer.length), reason: c.reason, topic: c.topic }];
  });
}

export interface Estimate { points: number; of: number; pass: boolean }

/** Mean of the last three first drafts. Needs three texts and 100 answered exercises to say anything. */
export function estimate(scores: number[], exercisesDone: number): Estimate | null {
  if (scores.length < 3 || exercisesDone < 100) return null;
  const last = scores.slice(-3);
  const points = Math.round(last.reduce((a, b) => a + b, 0) / last.length);
  return { points, of: WRITING_MAX, pass: points >= WRITING_MAX * 0.6 };
}
