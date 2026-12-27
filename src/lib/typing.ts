/** What stands in a field and where the cursor is, counted in letters. */
export interface Line { text: string; at: number }

/** The signs of the keyboard, beside the letters. Row by row. */
export const SIGNS = ["1234567890", ".,?!:;", "-()\"'/", "€%&@+="];

/** One key: a letter, a space, a new line or "back". `free`: a longer text, in which every space counts. */
export function edit({ text, at }: Line, key: string, free = false): Line {
  const letters = [...text], put = key === "SS" ? "ß" : key; // JavaScript writes a capital ß as SS
  if (key === "back") return at ? { text: [...letters.slice(0, at - 1), ...letters.slice(at)].join(""), at: at - 1 } : { text, at };
  // In a short answer a space at the start or a second one is always a slip of the finger.
  if (!free && put === " " && (!at || letters[at - 1] === " " || letters[at] === " ")) return { text, at };
  return { text: [...letters.slice(0, at), put, ...letters.slice(at)].join(""), at: at + 1 };
}

/** The same line with two fields. `text` holds both words with a space between them, `at` counts in the field. */
export interface Place extends Line { field: number }
/** What stands in each field. Everything after the first space belongs to the second one. */
export function fieldsOf(text: string, two = false): string[] {
  const gap = text.indexOf(" ");
  return !two ? [text] : gap < 0 ? [text, ""] : [text.slice(0, gap), text.slice(gap + 1)];
}
/** One key in one or two fields. A space after the first word goes on to the second, and deleting in an empty second field goes back. */
export function editIn(now: Place, key: string, two = false, free = false): Place {
  const texts = fieldsOf(now.text, two), { field, at } = now, to = (field: number) => ({ text: now.text, field, at: [...texts[field]].length });
  if (two && key === " " && !field) return at ? to(1) : now;
  if (key === "back" && !at && field) return to(0);
  const next = edit({ text: texts[field], at }, key, free);
  texts[field] = next.text;
  return { text: texts.join(" "), field, at: next.at };
}

const KEYS = new Set([...SIGNS.join(""), " ", "’"]);
/** Whether the keyboard of the app has every character of this answer. A curved apostrophe counts like a straight one, see checkAnswer. */
export const canType = (answer: string) => [...answer.normalize("NFC")].every((c) => /[a-zäöüß]/i.test(c) || KEYS.has(c));
