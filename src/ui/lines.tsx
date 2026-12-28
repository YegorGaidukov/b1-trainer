import type { ComponentChild } from "preact";

/*
 * Where a line may not end. Browsers only know the simplest rules, so what belongs together is tied here.
 */

/** With a small letter after it, or a sign: 17 Uhr, 25 Euro, 90 минут. */
const UNITS = "Uhr|Euro|Prozent|Minuten|Punkte|min|minutes|points|минут\\p{L}*|балл\\p{L}*|процент\\p{L}*";
const UNIT = new RegExp(`(\\d) (?=(?:${UNITS})(?!\\p{L})|[€%])`, "gu");

/** A text whose lines never start with a dash or with dots that belong to the word before, and never end between the hyphen and the letters of an ending such as -en, in «по-русски», between a number and its unit or after "Dr.". In stories it gets the text between two words, so that may also start or end with such a space. */
export const whole = (text: string) => text
  .replace(/(^|[\s(*])-(?=\p{L})/gu, "$1-\u2060").replace(/([Пп]о)-(?=русски|немецки)/g, "$1-\u2060")
  .replace(/ (?=[–—](?:\s|$))/g, "\u00a0").replace(/(^|[^\s.!?…]) (?=…|\.\.\.)/g, "$1\u00a0")
  .replace(UNIT, "$1\u00a0").replace(/(^|[^\p{L}])(Dr|Prof|St|Nr)\. (?=[\p{Lu}\d]|$)/gu, "$1$2.\u00a0");

/** A sentence with gaps in it: strings are its text, everything else is a gap. A gap is a box, and a line may end before and after a box, even if a comma follows. So what touches a gap is tied to it. */
export const tied = (line: ComponentChild[]): ComponentChild[] => line.map((x, i) => {
  const before = line[i - 1], after = line[i + 1];
  if (typeof x === "string") {
    const rest = i > 0 ? x.replace(/^\S+/, "") : x;
    return whole(i < line.length - 1 ? rest.replace(/\S+$/, "") : rest);
  }
  // Text without a space between two gaps goes to the first one.
  const start = typeof before === "string" ? /\S*$/.exec(i > 1 ? before.replace(/^\S+/, "") : before)![0] : "", end = typeof after === "string" ? /^\S*/.exec(after)![0] : "";
  return start || end ? <span key={`tied${i}`} class="tied">{start}{x}{end}</span> : x;
});
