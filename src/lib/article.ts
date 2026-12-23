import type { Word } from "../content";

/** Compounds: the last part gives the article. */
const LAST_PART: Record<string, string> = {
  Lebenslauf: "der Lauf", Feierabend: "der Abend", Flughafen: "der Hafen", Alltag: "der Tag",
  Fahrkarte: "die Karte", Speisekarte: "die Karte", Fremdsprache: "die Sprache", Hochzeit: "die Zeit", Unterschrift: "die Schrift", Zeitschrift: "die Schrift", Umwelt: "die Welt",
  Vorstellungsgespräch: "das Gespräch", Möbelstück: "das Stück", Erdgeschoss: "das Geschoss", Schaufenster: "das Fenster", Lebensmittel: "das Mittel", Trinkgeld: "das Geld",
};
const PEOPLE: Record<string, string> = { Kollege: "Kollegin", Kunde: "Kundin", Mieter: "Mieterin", Vermieter: "Vermieterin", Nachbar: "Nachbarin", Bürger: "Bürgerin" };
const FROM_VERB: Record<string, string> = { Umzug: "umziehen", Eintritt: "eintreten", Streit: "streiten", Unterricht: "unterrichten", Unterschied: "unterscheiden", Geschmack: "schmecken" };
const PLURAL = ["Nebenkosten", "Kenntnisse"];

/** The first one that fits is used. "always" may have no exception anywhere in the app, tests/article.test.ts checks that. */
export const ENDINGS: { fits: RegExp; gender: "der" | "die" | "das"; text: string }[] = [
  { fits: /.ung$/, gender: "die", text: "The ending *-ung* is always *die*." },
  { fits: /.[hk]eit$/, gender: "die", text: "The endings *-heit* and *-keit* are always *die*." },
  { fits: /.schaft$/, gender: "die", text: "The ending *-schaft* is always *die*." },
  { fits: /.tion$/, gender: "die", text: "The ending *-tion* is always *die*." },
  { fits: /.tät$/, gender: "die", text: "The ending *-tät* is always *die*." },
  { fits: /.kunft$/, gender: "die", text: "The ending *-kunft* is always *die*." },
  { fits: /.ie$/, gender: "die", text: "The ending *-ie* is nearly always *die*." },
  { fits: /.nis$/, gender: "das", text: "The ending *-nis* is mostly *das*. One exception: *die Erlaubnis*." },
  { fits: /.ment$/, gender: "das", text: "The ending *-ment* is mostly *das*. One exception: *der Moment*." },
  { fits: /.ium$/, gender: "das", text: "The ending *-ium* is always *das*." },
  { fits: /.e$/, gender: "die", text: "The ending *-e* is mostly *die*. Words for men are not: *der Kollege*." },
  { fits: /^Ge/, gender: "das", text: "Nouns starting with *Ge-* are often *das*. Two exceptions: *der Geschmack*, *die Gebühr*." },
];

/** Why a noun has its article, or null if there is nothing to go by. German is between stars. */
export function articleRule({ gender, bare, de }: Pick<Word, "gender" | "bare" | "de">): string | null {
  if (!gender) return null;
  if (LAST_PART[bare]) return `The last part decides: *${LAST_PART[bare]}*, so *${de}*.`;
  if (PLURAL.includes(bare)) return "This word is plural, and the plural is always *die*.";
  if (PEOPLE[bare]) return `A man is *der*, a woman is *die*: *die ${PEOPLE[bare]}*.`;
  if (bare === "Verwandte") return "A man is *der Verwandte*, a woman is *die Verwandte*.";
  if (FROM_VERB[bare]) return `It comes from *${FROM_VERB[bare]}* and has no ending of its own. Such nouns are mostly *der*.`;
  return ENDINGS.find((r) => r.gender === gender && r.fits.test(bare))?.text ?? null;
}
