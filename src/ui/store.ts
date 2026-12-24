import { useEffect, useState } from "preact/hooks";
import { TOPICS } from "../content";
import { TASKS } from "../content/writing";
import { correctText, toPlain } from "../lib/claude";
import { addDays, dayKey } from "../lib/dates";
import { toLine, type Entry } from "../lib/journal";
import { setLang } from "../lib/lang";
import { bringForward } from "../lib/practice";
import { mistakeCards } from "../lib/score";
import { newCard } from "../lib/srs";
import { emptyDay, emptyState, exportBackup } from "../lib/state";
import type { PartRef } from "../lib/reading";
import type { Selected } from "../lib/sidekick";
import { addToLog, deviceId, loadKey, loadLogs, loadState, loadUpload, markSent, pruneLogs, resetSent, saveKey, saveState, saveUpload, type UploadSettings } from "../lib/store";
import type { DayLog, State } from "../lib/types";
import { uploadAll, UploadError } from "../lib/upload";
import { spend } from "../lib/usage";

export type Screen = "today" | "settings" | "words" | "tenses" | "grammar" | "writing" | "exam" | "reading" | "part" | "stories" | "story" | "placement";
interface Live { ready: boolean; broken: boolean; state: State; apiKey: string; screen: Screen; story: string | null; part: PartRef | null; today: string; correcting: string | null; problem: string | null; saveFailed: boolean; asking: Selected | null; upload: UploadSettings | null; uploading: boolean }

let live: Live = { ready: false, broken: false, state: emptyState(), apiKey: "", screen: "today", story: null, part: null, today: dayKey(new Date()), correcting: null, problem: null, saveFailed: false, asking: null, upload: null, uploading: false };
const listeners = new Set<() => void>();
const set = (patch: Partial<Live>) => { live = { ...live, ...patch }; if (patch.state) setLang(patch.state.settings.lang ?? "en"); listeners.forEach((f) => f()); };

export const getLive = () => live;
export function useLive(): Live {
  const [, bump] = useState(0);
  useEffect(() => { const f = () => bump((n) => n + 1); listeners.add(f); f(); return () => void listeners.delete(f); }, []);
  return live;
}

let writing: Promise<void> = Promise.resolve();
const persist = () => {
  writing = writing.then(() => saveState(live.state)).then(
    () => { if (live.saveFailed) set({ saveFailed: false }); },
    () => set({ saveFailed: true }),
  );
  return writing;
};

/** Change the state in place inside `fn`. Every change is written at once. */
export function update(fn: (s: State) => void) {
  const next = structuredClone(live.state);
  fn(next);
  set({ state: next });
  void persist();
}
export const log = (s: State, part: Partial<DayLog>) => {
  const day = (s.days[dayKey(new Date())] ??= emptyDay());
  for (const [k, v] of Object.entries(part)) day[k as keyof DayLog] = (day[k as keyof DayLog] ?? 0) + v;
};
export const replaceState = (s: State) => { set({ state: s }); return persist(); };
export const go = (screen: Screen) => { set({ screen, problem: null, asking: null }); if (screen === "today") uploadSoon(); };
export const openStory = (id: string) => set({ screen: "story", story: id, asking: null });
export const openPart = (part: PartRef) => set({ screen: "part", part, asking: null });
/** Opens the panel that explains something on the screen, or closes it. */
export const askAbout = (asking: Selected | null) => set({ asking });
export const setKey = async (k: string) => { await saveKey(k); set({ apiKey: k.trim() }); };

export async function start() {
  for (let attempt = 0; ; attempt++) {
    try {
      const [state, apiKey, upload] = await Promise.all([loadState(), loadKey(), loadUpload()]);
      set({ ready: true, state, apiKey, upload });
      break;
    } catch {
      // Never continue with an empty state here: the next save would replace the real progress.
      if (attempt === 3) return set({ broken: true });
      await new Promise((ok) => setTimeout(ok, 400));
    }
  }
  const tick = () => { const t = dayKey(new Date()); if (t !== live.today) set({ today: t }); };
  setInterval(tick, 30_000);
  document.addEventListener("visibilitychange", () => { tick(); if (!document.hidden) { void sendWaiting(); uploadSoon(); } });
  window.addEventListener("online", () => { void sendWaiting(); uploadSoon(); });
  void sendWaiting();
  uploadSoon();
}

/** Adds a line to the learning log. Only for learners who upload it. An answer never waits for this, and never fails because of it. */
export const note = (e: Entry) => { if (live.upload) void addToLog(dayKey(new Date()), toLine(e)).catch(() => { /* one line less in the log */ }); };

const PAUSE = 5 * 60_000;
let lastTry = 0, timer = 0, stop = new AbortController();
let saving: Promise<void> = Promise.resolve();
/** Saves what is true when its turn comes, so that a slow save cannot bring back a token that was removed. */
const keepUpload = () => (saving = saving.catch(() => { /* reported to whoever asked for it */ }).then(() => saveUpload(live.upload)));
/** Uploads now, or once five minutes have passed since the last time. */
function uploadSoon() {
  clearTimeout(timer);
  if (!live.upload || !navigator.onLine) return;
  const wait = lastTry + PAUSE - Date.now();
  if (wait > 0) timer = window.setTimeout(uploadSoon, wait); else void uploadNow();
}
export async function uploadNow() {
  const u = live.upload;
  if (!u || live.uploading) return;
  lastTry = Date.now();
  set({ uploading: true });
  let next: UploadSettings;
  try {
    const shas = await uploadAll({ ...u, stop: stop.signal }, exportBackup(live.state), await loadLogs(), markSent);
    next = { ...u, shas, last: Date.now(), failed: null };
    await pruneLogs(addDays(dayKey(new Date()), -30));
  } catch (e) {
    next = { ...u, failed: { since: u.failed?.since ?? Date.now(), why: e instanceof UploadError ? e.why : "other" } };
  }
  // The learner may have removed the token meanwhile.
  const same = live.upload === u;
  set(same ? { uploading: false, upload: next } : { uploading: false });
  if (same) await keepUpload().catch(() => { /* the next upload finds out again what is there */ });
}
/** The first upload is the test of the token. It is only kept if that works. */
export async function connectUpload(repo: string, token: string) {
  const u: UploadSettings = { repo, token, device: await deviceId(), shas: {}, last: null, failed: null };
  await resetSent();
  const shas = await uploadAll(u, exportBackup(live.state), await loadLogs(), markSent);
  lastTry = Date.now();
  set({ upload: { ...u, shas, last: lastTry } });
  await keepUpload();
}
/** From here on nothing is recorded or sent, also not by an upload that is still running. */
export async function disconnectUpload() {
  stop.abort(); stop = new AbortController();
  set({ upload: null });
  await keepUpload();
}

export async function sendWaiting() {
  if (!navigator.onLine || !live.apiKey || live.correcting) return;
  const next = Object.entries(live.state.texts).find(([id, t]) => t.waiting && TASKS.some((k) => k.id === id));
  if (next) await correct(next[0]);
}

/** Keeps a finished text under another name, so the task can be written again. */
export function archive(taskId: string) {
  update((s) => { const old = s.texts[taskId]; if (!old?.versions.length) return; s.texts[`${taskId}#${old.versions[0].at}`] = { ...old, draft: "", startedAt: null, waiting: false }; delete s.texts[taskId]; });
}

/** Marks the oldest version of a text that has no correction yet, then whatever else is waiting. */
export async function correct(taskId: string): Promise<void> {
  const task = TASKS.find((t) => t.id === taskId);
  const version = live.state.texts[taskId]?.versions.find((v) => !v.correction);
  if (!task || !version || live.correcting) return;
  const { text, at } = version;
  // The text may be archived or replaced by a restored copy while Claude is reading, so look for it again.
  const find = (s: State) => {
    const entry = Object.values(s.texts).find((t) => t.taskId === taskId && t.versions.some((v) => v.at === at && v.text === text));
    return entry && { entry, index: entry.versions.findIndex((v) => v.at === at) };
  };
  set({ correcting: taskId, problem: null });
  let more = false;
  try {
    const { correction, cost } = await correctText(task, text, live.apiKey);
    update((s) => {
      spend(s, "emails", cost);
      const hit = find(s);
      if (!hit) return;
      hit.entry.versions[hit.index].correction = correction;
      hit.entry.waiting = s.texts[taskId] === hit.entry && hit.entry.versions.some((v) => !v.correction);
      if (hit.index > 0) return;
      bringForward(s, correction, TOPICS);
      const now = new Date();
      for (const c of mistakeCards(`${taskId}:${at}`, correction.corrections)) {
        s.mistakes[c.id] = c;
        s.cards[c.id] = { ...newCard(now), due: now.getTime() + 8 * 3_600_000 };
      }
    });
    more = true;
  } catch (e) {
    const p = toPlain(e);
    update((s) => { const hit = find(s); if (hit) hit.entry.waiting = p.connection && s.texts[taskId] === hit.entry; });
    set({ problem: p.message });
  } finally {
    set({ correcting: null });
  }
  if (more) await sendWaiting();
}
