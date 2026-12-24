import { deviceLang } from "./lang";
import { emptyState } from "./state";
import type { State } from "./types";
import type { Why } from "./upload";

const open = () => new Promise<IDBDatabase>((ok, no) => {
  const r = indexedDB.open("b1-trainer", 1);
  r.onupgradeneeded = () => r.result.createObjectStore("kv");
  r.onsuccess = () => ok(r.result);
  r.onerror = () => no(r.error);
});
let db: Promise<IDBDatabase> | null = null;
const conn = () => (db ??= open().then((d) => { d.onclose = () => (db = null); return d; }, (e) => { db = null; throw e; }));

/** iOS can drop the connection while the app is in the background, so a failed try gets one fresh connection. */
async function run<T>(mode: IDBTransactionMode, work: (store: IDBObjectStore) => IDBRequest): Promise<T> {
  const once = async () => {
    const d = await conn();
    return new Promise<T>((ok, no) => {
      const t = d.transaction("kv", mode);
      const r = work(t.objectStore("kv"));
      t.oncomplete = () => ok(r.result as T);
      t.onerror = () => no(t.error);
      t.onabort = () => no(t.error);
    });
  };
  try { return await once(); } catch { db = null; return once(); }
}
const get = <T>(key: string) => run<T | undefined>("readonly", (s) => s.get(key));
const put = (key: string, value: unknown) => run<void>("readwrite", (s) => (value === null ? s.delete(key) : s.put(value, key)));

export const loadState = async (): Promise<State> => {
  const s = await get<State>("state");
  const base = emptyState();
  return s ? { ...base, ...s, settings: { ...base.settings, ...s.settings } } : { ...base, settings: { ...base.settings, lang: deviceLang() } };
};
export const saveState = (s: State) => put("state", s);
/** The key lives apart from the state, so no backup can contain it. */
export const loadKey = async () => (await get<string>("apiKey")) ?? "";
export const saveKey = (k: string) => put("apiKey", k.trim() || null);

/** The learning log and where it goes. Both live apart from the state: it is copied on every keystroke, and the token may not be in a backup. */
export interface LogDay { lines: string[]; sent: number }
export interface UploadSettings { repo: string; token: string; device: string; shas: Record<string, string>; last: number | null; failed: { since: number; why: Why } | null }
export const loadUpload = async () => (await get<UploadSettings>("upload")) ?? null;
export const saveUpload = (u: UploadSettings | null) => put("upload", u);
/** Part of the names of the log files, so that two devices do not overwrite each other's. */
export async function deviceId(): Promise<string> {
  const known = await get<string>("device");
  if (known) return known;
  const id = [...crypto.getRandomValues(new Uint8Array(3))].map((b) => b.toString(16).padStart(2, "0")).join("");
  await put("device", id);
  return id;
}

const allLogs = () => IDBKeyRange.bound("log:", "log;", false, true);
/** Changes days of the log inside one transaction, so that an answer and an upload cannot undo each other. `null` removes the day. */
const changeLog = (keys: IDBValidKey | IDBKeyRange, change: (day: string, log: LogDay) => LogDay | null) => run<void>("readwrite", (s) => {
  const r = s.openCursor(keys);
  r.onsuccess = () => {
    const c = r.result;
    if (!c) return;
    const next = change(String(c.key).slice(4), c.value);
    if (next) c.update(next); else c.delete();
    c.continue();
  };
  return r;
});
export const addToLog = (day: string, line: string) => run<void>("readwrite", (s) => {
  const r = s.get(`log:${day}`);
  r.onsuccess = () => { const old: LogDay = r.result ?? { lines: [], sent: 0 }; s.put({ ...old, lines: [...old.lines, line] }, `log:${day}`); };
  return r;
});
export async function loadLogs(): Promise<Record<string, LogDay>> {
  const [keys, days] = [await run<IDBValidKey[]>("readonly", (s) => s.getAllKeys(allLogs())), await run<LogDay[]>("readonly", (s) => s.getAll(allLogs()))];
  return Object.fromEntries(keys.map((k, i) => [String(k).slice(4), days[i]]));
}
export const markSent = (day: string, sent: number) => changeLog(`log:${day}`, (_, log) => ({ ...log, sent }));
/** For a new repository, which has none of the days yet. */
export const resetSent = () => changeLog(allLogs(), (_, log) => ({ ...log, sent: 0 }));
export const pruneLogs = (before: string) => changeLog(allLogs(), (day, log) => (day < before && log.sent >= log.lines.length ? null : log));
