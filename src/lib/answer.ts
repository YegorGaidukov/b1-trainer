import type { Grade } from "./types";
export type AnswerNote = null | "article" | "capital" | "umlaut" | "close" | "whole";
export interface Verdict { ok: boolean; note: AnswerNote; /** Only for the learning log. */ slip?: "person" | "order" }

const clean = (s: string) =>
  s.normalize("NFC").replace(/[\u2018\u2019\u02BC\u0060\u00B4]/g, "'").replace(/\s+/g, " ").trim().replace(/[.!?,;]+$/, "").trim();
const lower = (s: string) => s.toLocaleLowerCase("de");
const ascii = (s: string) => s.replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss");
const splitArticle = (s: string): [string | null, string] => {
  const m = /^(der|die|das) (.+)$/i.exec(s);
  return m ? [lower(m[1]), m[2]] : [null, s];
};

function distance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++)
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}

/** Capitals matter only where German demands them: when the expected word has one. */
const capitalsOk = (given: string, want: string) => {
  const g = given.split(" "), w = want.split(" ");
  return w.every((word, i) => word === lower(word) || g[i] === word);
};

function one(given: string, want: string): Verdict {
  const g = lower(given), w = lower(want);
  if (g === w) return { ok: true, note: capitalsOk(given, want) ? null : "capital" };
  if (g === ascii(w)) return { ok: true, note: "umlaut" };
  const [ga, gw] = splitArticle(given), [wa, ww] = splitArticle(want);
  if (wa && ga !== wa && (lower(gw) === lower(ww) || lower(gw) === ascii(lower(ww)))) return { ok: false, note: "article" };
  if (lower(ww).length >= 6 && distance(g, w) === 1) return { ok: false, note: "close" };
  return { ok: false, note: null };
}

/** Letter for letter, with the right capitals. For typing a form that is shown, where checkAnswer would let small mistakes through. `noUmlauts`: ae also counts for ä, for a keyboard without it. */
export function sameSpelling(given: string, want: string, noUmlauts = false): boolean {
  const g = clean(given), w = clean(want);
  return g === w || (noUmlauts && g === ascii(w).replace(/Ä/g, "Ae").replace(/Ö/g, "Oe").replace(/Ü/g, "Ue"));
}

export function checkAnswer(given: string, expected: string[]): Verdict {
  const g = clean(given);
  if (!g) return { ok: false, note: null };
  const all = expected.map((e) => one(g, clean(e)));
  return all.find((v) => v.ok && !v.note) ?? all.find((v) => v.ok) ?? all.find((v) => v.note) ?? { ok: false, note: null };
}

/** `hinted`: right with a hint is hard, so the word comes back sooner. */
export const gradeOf = (v: Verdict, hinted = false): Grade => (!v.ok ? "again" : v.note || hinted ? "hard" : "good");
