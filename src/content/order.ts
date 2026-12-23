/** Learners meet about 20 new words a day, so 60 places are about three days. */
export const APART = 60;

export const parseGroups = (raw: string): string[][] =>
  raw.split(/\r?\n/).filter((l) => l.trim() && !l.startsWith("#")).map((l) => l.split(";").map((w) => w.trim()));

/** New words are three verbs to one other word, for as long as there are verbs. */
const VERBS_PER_OTHER = 3;

/** How many words lie between a new verb and the first question about its use. */
const USE_AFTER = 8;
export function withUses(ids: string[], hasUse: (id: string) => boolean): string[] {
  const out: string[] = [];
  const use = (id: string | undefined) => { if (id && hasUse(id)) out.push(id.replace(/^w:/, "v:")); };
  ids.forEach((id, i) => { out.push(id); use(ids[i - USE_AFTER]); });
  ids.slice(Math.max(0, ids.length - USE_AFTER)).forEach(use);
  return out;
}

/** Mixes the themes evenly, puts verbs first and keeps words from the same group at least `apart` places from each other. */
export function learningOrder(words: { de: string; theme: string; verb?: boolean }[], groups: string[][], apart = APART): string[] {
  const size = new Map<string, number>(), seen = new Map<string, number>();
  // Verbs and other words are spread separately. The verbs end at `cut`; until then only the share `lead` of the others comes.
  const key = (w: { theme: string; verb?: boolean }) => `${w.verb ? "v" : "o"} ${w.theme}`;
  const verbs = words.filter((w) => w.verb).length, others = words.length - verbs;
  const lead = others ? Math.min(1, verbs / VERBS_PER_OTHER / others) : 0, cut = (verbs + lead * others) / words.length;
  for (const w of words) size.set(key(w), (size.get(key(w)) ?? 0) + 1);
  const mixed = words.map((w, i) => {
    const n = seen.get(key(w)) ?? 0;
    seen.set(key(w), n + 1);
    const p = (n + 0.5) / size.get(key(w))!;
    return { de: w.de, i, at: w.verb ? p * cut : p < lead ? (p / lead) * cut : cut + ((p - lead) / (1 - lead)) * (1 - cut) };
  }).sort((a, b) => a.at - b.at || a.i - b.i).map((w) => w.de);

  const blocked = new Map<string, number>(); // word: first place it may take
  const out: string[] = [];
  const pool = new Set(mixed);
  while (pool.size) {
    const free = (w: string) => (blocked.get(w) ?? 0) <= out.length;
    // A group that would run out of room goes first.
    const tight = groups.map((g) => g.filter((w) => pool.has(w))).filter((g) => g.length > 1 && pool.size <= (g.length - 1) * apart + groups.length)
      .sort((a, b) => b.length - a.length).map((g) => g.find(free)).find(Boolean);
    const next = tight ?? mixed.find((w) => pool.has(w) && free(w)) ?? mixed.find((w) => pool.has(w))!;
    pool.delete(next);
    for (const g of groups) if (g.includes(next)) for (const w of g) blocked.set(w, out.length + apart);
    out.push(next);
  }
  return out;
}
