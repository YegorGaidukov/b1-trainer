import { t } from "../text";
import { getLang, LOCALE } from "./lang";

export const dayKey = (d: Date): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const utc = (key: string) => {
  const [y, m, d] = key.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
};

export const daysBetween = (from: string, to: string): number => Math.round((utc(to) - utc(from)) / 86_400_000);

export const addDays = (key: string, n: number): string => new Date(utc(key) + n * 86_400_000).toISOString().slice(0, 10);

/** Midnight at the start of the given calendar day, local time. */
export const startOf = (key: string): number => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d).getTime();
};

export const niceDate = (key: string): string =>
  new Date(startOf(key)).toLocaleDateString(LOCALE[getLang()], t().date);
