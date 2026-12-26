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

const KEYS = new Set([...SIGNS.join(""), " ", "’"]);
/** Whether the keyboard of the app has every character of this answer. A curved apostrophe counts like a straight one, see checkAnswer. */
export const canType = (answer: string) => [...answer.normalize("NFC")].every((c) => /[a-zäöüß]/i.test(c) || KEYS.has(c));
