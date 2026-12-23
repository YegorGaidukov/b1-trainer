import { useState } from "preact/hooks";
import { exerciseById, wordById } from "../content";
import { testKey } from "../lib/claude";
import { dayKey } from "../lib/dates";
import { exportBackup, parseBackup } from "../lib/state";
import type { State } from "../lib/types";
import { Button, say, Session } from "./parts";
import { getLive, go, replaceState, setKey, update, useLive } from "./store";

async function saveCopy(): Promise<boolean> {
  const file = new File([exportBackup(getLive().state)], `b1-trainer-${dayKey(new Date())}.json`, { type: "application/json" });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); } catch { return false; }
  } else {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(file); a.download = file.name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
  }
  update((s) => { s.lastBackup = Date.now(); });
  return true;
}

export function Settings() {
  const { state: s, apiKey } = useLive();
  const [key, setKeyText] = useState("");
  const [keyNote, setKeyNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [incoming, setIncoming] = useState<State | null>(null);
  const [copyNote, setCopyNote] = useState("");
  const set = (patch: Partial<State["settings"]>) => update((d) => { Object.assign(d.settings, patch); });

  const addKey = async () => {
    setBusy(true); setKeyNote("Checking the key with Claude.");
    try { await testKey(key.trim()); await setKey(key); setKeyText(""); setKeyNote("The key works and is saved on this iPhone."); }
    catch (e) { setKeyNote((e as Error).message.replace(/ Your text is saved( and will be corrected when you are online)?\./, "")); }
    setBusy(false);
  };
  const read = async (f: File | undefined) => {
    if (!f) return;
    try { setIncoming(parseBackup(await f.text())); setCopyNote(""); } catch { setIncoming(null); setCopyNote("This file is not a copy from this app, or it is damaged. Your progress has not changed."); }
  };

  return (
    <Session title="Settings" onClose={() => go("today")}>
      <article class="read settings">
        <section><h2>Exam</h2>
          <label>Exam date<input type="date" value={s.settings.examDate ?? ""} onChange={(e) => set({ examDate: e.currentTarget.value || null })} /></label>
          <label>Where<input value={s.settings.place} autocomplete="off" onChange={(e) => set({ place: e.currentTarget.value.trim() })} /></label>
          <label>Last day to register<input type="date" value={s.settings.registerBy ?? ""} onChange={(e) => set({ registerBy: e.currentTarget.value || null })} /></label>
          <label class="tick"><input type="checkbox" checked={s.settings.registered} onChange={(e) => set({ registered: e.currentTarget.checked })} />I have registered</label>
          <fieldset><legend>Time per day</legend><div class="choice">{([60, 90, 120] as const).map((m) => <label key={m}><input type="radio" name="m" checked={s.settings.minutes === m} onChange={() => set({ minutes: m })} /><span>{m} min</span></label>)}</div></fieldset>
        </section>
        <section><h2>Corrections by Claude</h2>
          <p>{apiKey ? `A key ending in ${apiKey.slice(-4)} is saved. Spent so far: about $${s.spent.toFixed(2)}.` : "Your emails are corrected with your own Claude API key. Create a separate key with a monthly limit in the Claude Console and paste it here. It stays on this iPhone and is never part of a saved copy."}</p>
          {apiKey ? <Button quiet onClick={async () => { await setKey(""); setKeyNote("The key is removed."); }}>Remove the key</Button>
            : <form onSubmit={(e) => { e.preventDefault(); void addKey(); }}><label>API key<input type="password" autocomplete="off" value={key} onInput={(e) => setKeyText(e.currentTarget.value)} /></label><Button type="submit" disabled={busy || !key.trim()}>Check and save the key</Button></form>}
          {keyNote && <p role="status">{keyNote}</p>}
        </section>
        <section><h2>Save a copy</h2>
          <p>{s.lastBackup ? `Last copy: ${new Date(s.lastBackup).toLocaleDateString("en-GB", { day: "numeric", month: "long" })}.` : "No copy saved yet."} Your progress lives only on this iPhone, so save a copy to Files once a week.</p>
          <Button onClick={() => void saveCopy()}>Save a copy</Button>
          <label class="file">Load a saved copy<input type="file" accept="application/json,.json" onChange={(e) => { void read(e.currentTarget.files?.[0]); e.currentTarget.value = ""; }} /></label>
          {copyNote && <p role="status">{copyNote}</p>}
          {incoming && <div class="note"><p>This copy has {Object.keys(incoming.cards).length} words and {Object.values(incoming.texts).filter((t) => t.versions.length).length} emails. It replaces everything on this iPhone.</p>
            <Button onClick={() => { void replaceState(incoming); setIncoming(null); setCopyNote("The copy is loaded."); }}>Replace my progress</Button><Button quiet onClick={() => setIncoming(null)}>Keep what I have</Button></div>}
        </section>
        <section><h2>German voice</h2><p>Listen once. If it sounds unclear, download a better German voice on your iPhone: Settings, Accessibility, Read &amp; Speak, Voices.</p>
          <Button quiet onClick={() => say("Guten Tag. Ich habe mich für die Prüfung angemeldet und freue mich auf den Kurs.")}>Play a sample</Button></section>
        <section><h2>Starting test</h2><Button quiet onClick={() => go("placement")}>{s.placement === "done" ? "Take it again" : "Take the starting test"}</Button></section>
        {s.reports.length > 0 && <section><h2>Reported mistakes</h2><ul class="rules">{s.reports.map((r) => { const e = exerciseById.get(r.id); return <li key={r.at} lang="de">{e ? `${e.before}…${e.after}` : wordById.get(r.id)?.de ?? r.id}</li>; })}</ul>
          <Button quiet onClick={() => void navigator.clipboard.writeText(s.reports.map((r) => r.id).join("\n"))}>Copy the list</Button></section>}
      </article>
    </Session>
  );
}
