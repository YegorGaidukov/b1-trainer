/** Learners meet about 20 new words a day, so 60 places are about three days. */
export const APART = 60;

export const parseGroups = (raw: string): string[][] =>
  raw.split(/\r?\n/).filter((l) => l.trim() && !l.startsWith("#")).map((l) => l.split(";").map((w) => w.trim()));

/** Mixes the themes evenly and keeps words from the same group at least `apart` places from each other. */
export function learningOrder(words: { de: string; theme: string }[], groups: string[][], apart = APART): string[] {
  const size = new Map<string, number>(), seen = new Map<string, number>();
  for (const w of words) size.set(w.theme, (size.get(w.theme) ?? 0) + 1);
  const mixed = words.map((w, i) => {
    const n = seen.get(w.theme) ?? 0;
    seen.set(w.theme, n + 1);
    return { de: w.de, i, at: (n + 0.5) / size.get(w.theme)! };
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
