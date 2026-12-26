/** What stands in a field and where the cursor is, counted in letters. */
export interface Line { text: string; at: number }

/** One key: a letter, a space or "back". */
export function edit({ text, at }: Line, key: string): Line {
  const letters = [...text], put = key === "SS" ? "ß" : key; // JavaScript writes a capital ß as SS
  if (key === "back") return at ? { text: [...letters.slice(0, at - 1), ...letters.slice(at)].join(""), at: at - 1 } : { text, at };
  // A space at the start or a second one is always a slip of the finger.
  if (put === " " && (!at || letters[at - 1] === " " || letters[at] === " ")) return { text, at };
  return { text: [...letters.slice(0, at), put, ...letters.slice(at)].join(""), at: at + 1 };
}

/** Whether the keyboard of the app has every character of this answer. A point at the end is not asked for, see checkAnswer. */
export const canType = (answer: string) => /^[a-zäöüß ]*$/i.test(answer.normalize("NFC").trim().replace(/[.!?,;]+$/, ""));
