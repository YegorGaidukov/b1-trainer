/** Where a word comes from, looked up in the German Wiktionary. Mephi gets it as additional material. Only the word itself is sent there. */

const SITE = "https://de.wiktionary.org/w/api.php";
/** Nobody waits longer than this for an origin. Without one Mephi answers from what he knows. */
const PATIENCE = 1200;
const LONGEST = 700;

export interface Origin { word: string; text: string }

/** The single word that was selected, without its article, or null for a phrase, a letter or another alphabet. */
export function wordOf(selected: string): string | null {
  const word = selected.trim().replace(/^(der|die|das) (?=\p{Lu})/iu, "");
  return /^(?=..)[a-zäöüß]+(-[a-zäöüß]+)*$/i.test(word) ? word : null;
}

/** What an entry says about the origin of the German word, and for a form like "ging" its base form. */
export function readEntry(extract: string): { origin: string | null; base: string | null } {
  const german = extract.split(/^(?=== [^=])/m).find((x) => /^== .*\(Deutsch\) ==/.test(x)) ?? "";
  // A word can also be a surname, which is never what the learner asks about.
  const parts = german.split(/^(?==== [^=])/m).slice(1).filter((x) => !/^=== .*name/i.test(x));
  const origins = parts.flatMap((x) => x.match(/^Herkunft:\n([\s\S]*?)(?=\n\p{Lu}[^\n]*:\n|\n\s*\n|\n=|$(?![\s\S]))/mu)?.[1] ?? []);
  const origin = [...new Set(origins)].join("\n").replace(/ → \p{Ll}+/gu, "").replace(/\[Quellen fehlen\]/g, "").trim();
  return { origin: origin.slice(0, LONGEST) || null, base: german.match(/ des (?:Verbs|Substantivs|Adjektivs) (\p{L}+)/u)?.[1] ?? null };
}

async function entry(word: string, signal: AbortSignal) {
  const ask = new URLSearchParams({ action: "query", prop: "extracts", explaintext: "1", redirects: "1", format: "json", formatversion: "2", origin: "*", titles: word });
  const r = await fetch(`${SITE}?${ask}`, { signal, credentials: "omit", referrerPolicy: "no-referrer" });
  if (!r.ok) throw new Error(String(r.status));
  return readEntry((await r.json()).query?.pages?.[0]?.extract ?? "");
}

/** The origin of a selected word, or null if there is none, it is no single word or the answer takes too long. Never fails. */
export async function originOf(selected: string, stop: AbortSignal): Promise<Origin | null> {
  const word = wordOf(selected);
  if (!word) return null;
  const signal = AbortSignal.any([stop, AbortSignal.timeout(PATIENCE)]), small = word[0].toLowerCase() + word.slice(1);
  try {
    // At the beginning of a sentence every word has a capital letter.
    for (const w of new Set([word, small])) {
      const found = await entry(w, signal);
      if (found.origin) return { word: w, text: found.origin };
      if (!found.base || found.base === w) continue;
      const { origin } = await entry(found.base, signal);
      return origin ? { word: found.base, text: origin } : null;
    }
  } catch { /* No connection, too slow or refused: Mephi does without. */ }
  return null;
}
