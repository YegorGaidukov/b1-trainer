import type { Both } from "../../lib/lang";
import { set1 } from "./1";
import { set2 } from "./2";
import { set3 } from "./3";
import { set4 } from "./4";
import { set5 } from "./5";
import { set6 } from "./6";

/**
 * Sprachbausteine in the format of telc Deutsch B1. Everything is written for this app, nothing is taken from telc.
 * The files hold two texts with their gaps in braces, and one reason for every gap. In `why`, German stands between stars.
 * `letter`: a letter to a friend. Each gap is {right|wrong|wrong}.
 * `reply`: an answer to an advert. Each gap is {right}, and `extra` holds five words that fit nowhere.
 */
export interface GapSource { id: string; letter: string; letterWhy: Both[]; advert: string; reply: string; replyWhy: Both[]; extra: string[] }

export interface GapItem { answer: string; word: string; why: Both; /** What a, b and c say. Only in the letter: the reply has one list for all gaps. */ options: string[] }
/** A paragraph is made of pieces of text and the places of gaps, counted from 0. */
export interface GapText { paragraphs: (string | number)[][]; items: GapItem[] }
export interface GapSet { id: string; advert: string; bank: string[]; s1: GapText; s2: GapText }

export const LETTERS = "abcdefghijklmno";
/** telc prints the choices in alphabetical order, so the order says nothing about the answer. */
const sorted = (words: string[]) => [...words].sort((a, b) => a.localeCompare(b, "de"));
const lower = (w: string) => w.toLocaleLowerCase("de");

function read(text: string, why: Both[], bank?: string[]): GapText {
  const items: GapItem[] = [];
  const paragraphs = text.trim().split("\n").filter(Boolean).map((line) => line.split(/[{}]/).map((piece, i) => {
    if (i % 2 === 0) return piece;
    const [word, ...wrong] = piece.split("|"), options = sorted([word, ...wrong]);
    items.push({ word, options: bank ? [] : options, answer: LETTERS[bank ? bank.indexOf(lower(word)) : options.indexOf(word)], why: why[items.length] });
    return items.length - 1;
  }).filter((piece) => piece !== ""));
  return { paragraphs, items };
}

export function build(s: GapSource): GapSet {
  const right = [...s.reply.matchAll(/\{(.+?)\}/g)].map((m) => lower(m[1])), bank = sorted([...right, ...s.extra]);
  return { id: s.id, advert: s.advert, bank, s1: read(s.letter, s.letterWhy), s2: read(s.reply, s.replyWhy, bank) };
}

export const GAP_SETS: GapSet[] = [set1, set2, set3, set4, set5, set6].map(build);
