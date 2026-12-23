import type { Word } from "../content";
import type { Both } from "./lang";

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
export const ENDINGS: { fits: RegExp; gender: "der" | "die" | "das"; text: Both }[] = [
  { fits: /.ung$/, gender: "die", text: { en: "The ending *-ung* is always *die*.", ru: "Окончание *-ung* всегда даёт *die*." } },
  { fits: /.[hk]eit$/, gender: "die", text: { en: "The endings *-heit* and *-keit* are always *die*.", ru: "Окончания *-heit* и *-keit* всегда дают *die*." } },
  { fits: /.schaft$/, gender: "die", text: { en: "The ending *-schaft* is always *die*.", ru: "Окончание *-schaft* всегда даёт *die*." } },
  { fits: /.tion$/, gender: "die", text: { en: "The ending *-tion* is always *die*.", ru: "Окончание *-tion* всегда даёт *die*." } },
  { fits: /.tät$/, gender: "die", text: { en: "The ending *-tät* is always *die*.", ru: "Окончание *-tät* всегда даёт *die*." } },
  { fits: /.kunft$/, gender: "die", text: { en: "The ending *-kunft* is always *die*.", ru: "Окончание *-kunft* всегда даёт *die*." } },
  { fits: /.ie$/, gender: "die", text: { en: "The ending *-ie* is nearly always *die*.", ru: "Окончание *-ie* почти всегда даёт *die*." } },
  { fits: /.nis$/, gender: "das", text: { en: "The ending *-nis* is mostly *das*. One exception: *die Erlaubnis*.", ru: "Окончание *-nis* обычно даёт *das*. Исключение: *die Erlaubnis*." } },
  { fits: /.ment$/, gender: "das", text: { en: "The ending *-ment* is mostly *das*. One exception: *der Moment*.", ru: "Окончание *-ment* обычно даёт *das*. Исключение: *der Moment*." } },
  { fits: /.ium$/, gender: "das", text: { en: "The ending *-ium* is always *das*.", ru: "Окончание *-ium* всегда даёт *das*." } },
  { fits: /.e$/, gender: "die", text: { en: "The ending *-e* is mostly *die*. Words for men are not: *der Kollege*.", ru: "Окончание *-e* обычно даёт *die*. Кроме слов для мужчин: *der Kollege*." } },
  { fits: /^Ge/, gender: "das", text: { en: "Nouns starting with *Ge-* are often *das*. Two exceptions: *der Geschmack*, *die Gebühr*.", ru: "Существительные, которые начинаются с *Ge-*, часто имеют артикль *das*. Два исключения: *der Geschmack*, *die Gebühr*." } },
];

/** Why a noun has its article, or null if there is nothing to go by. German is between stars. */
export function articleRule({ gender, bare, de }: Pick<Word, "gender" | "bare" | "de">): Both | null {
  if (!gender) return null;
  if (LAST_PART[bare]) return { en: `The last part decides: *${LAST_PART[bare]}*, so *${de}*.`, ru: `Решает последняя часть слова: *${LAST_PART[bare]}*, поэтому *${de}*.` };
  if (PLURAL.includes(bare)) return { en: "This word is plural, and the plural is always *die*.", ru: "Это слово стоит во множественном числе, а там артикль всегда *die*." };
  if (PEOPLE[bare]) return { en: `A man is *der*, a woman is *die*: *die ${PEOPLE[bare]}*.`, ru: `Мужчина — *der*, женщина — *die*: *die ${PEOPLE[bare]}*.` };
  if (bare === "Verwandte") return { en: "A man is *der Verwandte*, a woman is *die Verwandte*.", ru: "Мужчина — *der Verwandte*, женщина — *die Verwandte*." };
  if (FROM_VERB[bare]) return { en: `It comes from *${FROM_VERB[bare]}* and has no ending of its own. Such nouns are mostly *der*.`, ru: `Слово образовано от *${FROM_VERB[bare]}* без своего окончания. У таких слов обычно артикль *der*.` };
  return ENDINGS.find((r) => r.gender === gender && r.fits.test(bare))?.text ?? null;
}
