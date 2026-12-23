import { deviceLang } from "./lang";
import { emptyState } from "./state";
import type { State } from "./types";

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
