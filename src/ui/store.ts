import { createContext } from "preact";
import { useEffect, useState } from "preact/hooks";
import { TOPICS } from "../content";
import type { Gloss } from "../content/stories/parse";
import { TASKS } from "../content/writing";
import { showBadge } from "../lib/badge";
import { correctText, toPlain } from "../lib/claude";
import { BATCH, explainWords } from "../lib/dictionary";
import { explain, markedWords, statusOf } from "../lib/marks";
import { addDays, dayKey } from "../lib/dates";
import { toLine, type Entry } from "../lib/journal";
import { setLang } from "../lib/lang";
import { bringForward } from "../lib/practice";
import { mistakeCards } from "../lib/score";
import { newCard } from "../lib/srs";
import { emptyDay, emptyState, exportBackup } from "../lib/state";
import { emptyTry, kindOf, partKey, type PartRef } from "../lib/reading";
import type { Selected } from "../lib/sidekick";
import { addToLog, deviceId, loadKey, loadLogs, loadState, loadUpload, markSent, pruneLogs, resetSent, saveKey, saveState, saveUpload, type UploadSettings } from "../lib/store";
import type { DayLog, State } from "../lib/types";
import { uploadAll, UploadError } from "../lib/upload";
import { spend } from "../lib/usage";
import { t } from "../text";

export type Screen = "today" | "settings" | "words" | "tenses" | "grammar" | "writing" | "exam" | "gaps" | "heard" | "reading" | "part" | "stories" | "story" | "mine" | "theory" | "rule" | "placement";
/** The screen something is drawn in. While one pushes another, that is not always the current one. */
export const ScreenName = createContext<string>("today");
/** Which page of it, for screens with several pages next to each other. */
export const PageId = createContext<string | undefined>(undefined);
interface Live { ready: boolean; broken: boolean; state: State; apiKey: string; screen: Screen; story: string | null; rule: string | null; part: PartRef | null; today: string; correcting: string | null; problem: string | null; saveFailed: boolean; asking: Selected | null; awake: boolean; explaining: boolean; mineProblem: string | null; upload: UploadSettings | null; uploading: boolean }

let live: Live = { ready: false, broken: false, state: emptyState(), apiKey: "", screen: "today", story: null, rule: null, part: null, today: dayKey(new Date()), correcting: null, problem: null, saveFailed: false, asking: null, awake: false, explaining: false, mineProblem: null, upload: null, uploading: false };
const listeners = new Set<() => void>();
const set = (patch: Partial<Live>) => { live = { ...live, ...patch }; if (patch.state) setLang(patch.state.settings.lang ?? "en"); if (live.ready && (patch.state || patch.today)) showBadge(live.state); listeners.forEach((f) => f()); };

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
/** What ends when a screen is left. */
const LEFT = { asking: null, awake: false };
export const go = (screen: Screen) => { set({ screen, ...LEFT, problem: null }); void explainMarked(); if (screen === "today") uploadSoon(); };
export const openStory = (id: string) => { set({ screen: "story", story: id, ...LEFT }); void explainMarked(); };
/** Opens a page of Theorie. */
export const openRule = (id: string) => { set({ screen: "rule", rule: id, ...LEFT }); void explainMarked(); };
/** The screens on which a part of the exam is done. */
const PART_SCREEN = { reading: "part", gaps: "gaps", listening: "heard" } as const;
export const openPart = (part: PartRef) => { set({ screen: PART_SCREEN[kindOf(part.part)], part, ...LEFT }); void explainMarked(); };
const isPart = (screen: Screen) => (Object.values(PART_SCREEN) as Screen[]).includes(screen);
/** What an open story knows about its words: the meaning of the one in an element, and the one whose panel is open. */
export const inStory: { gloss: ((el: Element) => Gloss | null) | null; asking: (() => Selected | null) | null } = { gloss: null, asking: null };
/** Switches Mephi on, so that the next tap asks him, or off again. */
export const wake = (awake: boolean) => set({ awake });
/** Opens the panel that explains something on the screen, or closes it. While the clock of an exam part runs, the questions are counted. */
export function askAbout(asking: Selected | null) {
  const { screen, part, state } = live, key = asking && isPart(screen) && part ? partKey(part) : null;
  if (key && !state.readingParts?.[key]?.done) update((s) => { const x = ((s.readingParts ??= {})[key] ??= emptyTry()); x.asked = (x.asked ?? 0) + 1; });
  set({ asking, awake: false });
}
export const setKey = async (k: string) => { await saveKey(k); set({ apiKey: k.trim() }); void explainMarked(); };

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
  const tick = () => { const today = dayKey(new Date()); if (today !== live.today) set({ today }); };
  setInterval(tick, 30_000);
  document.addEventListener("visibilitychange", () => { tick(); showBadge(live.state); if (!document.hidden) { void sendWaiting(); void explainMarked(); uploadSoon(); } });
  window.addEventListener("online", () => { void sendWaiting(); void explainMarked(); uploadSoon(); });
  void sendWaiting();
  void explainMarked();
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

/** Where the learner is now, the way a mark notes it. */
export const fromHere = () => (isPart(live.screen) && live.part ? `part:${partKey(live.part)}` : live.screen === "story" ? `story:${live.story}` : live.screen);
/** Lets Claude explain the marked words that wait for it. Those on the open screen wait until it is left, unless `here` is set, because the learner may still change them. */
export async function explainMarked(here = false): Promise<void> {
  if (live.explaining || !live.apiKey || !navigator.onLine) return;
  const words = markedWords(live.state).filter((w) => statusOf(live.state, w) === "waiting" && (here || w.from !== fromHere())).slice(0, BATCH);
  if (!words.length) return set({ mineProblem: null });
  set({ explaining: true, mineProblem: null });
  let problem: string | null = null, more = false;
  try {
    const { found, cost } = await explainWords(live.state, words, live.apiKey);
    update((s) => { spend(s, "questions", cost); const now = new Date(); for (const [id, x] of found) explain(s, id, x, now); });
    more = found.size === words.length;
    if (!more) problem = t().mine.failed;
  } catch (e) { problem = toPlain(e, false).message; }
  set({ explaining: false, mineProblem: problem });
  if (more) await explainMarked(here);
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
