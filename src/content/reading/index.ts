import type { Both } from "../../lib/lang";
import { set1 } from "./1";
import { set2 } from "./2";
import { set3 } from "./3";
import { set4 } from "./4";
import { set5 } from "./5";
import { set6 } from "./6";

/**
 * Reading in the format of telc Deutsch B1. Everything is written for this app, nothing is taken from telc.
 * Answers are letters. In `why`, German stands between stars. The order in the arrays is the order on the screen.
 */
export interface Item { text: string; answer: string; why: Both }
export interface ReadingSet {
  id: string;
  /** Ten headings, a to j. Five fit, five are on the same topics but say something the texts do not. */
  headings: string[];
  texts: Item[];
  /** One text of 300 to 400 words. `text` of a question is the beginning of a sentence that a, b or c completes. */
  article: { title: string; sub: string; paragraphs: string[]; questions: (Item & { options: [string, string, string] })[] };
  /** Ten situations and twelve adverts, a to l. One to three situations have no advert, their answer is x. The exam does not say how many. */
  situations: Item[];
  ads: { title: string; text: string }[];
}

export const SETS: ReadingSet[] = [set1, set2, set3, set4, set5, set6];
