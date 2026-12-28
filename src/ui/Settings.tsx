import { useState } from "preact/hooks";
import { exerciseById, isUse, wordOf } from "../content";
import { formOf } from "../content/forms";
import { allowBadge, badgeOn, canBadge } from "../lib/badge";
import { testKey } from "../lib/claude";
import { dayKey } from "../lib/dates";
import { isForm, TENSE_NAME } from "../lib/forms";
import { getLang, LANGS, LOCALE } from "../lib/lang";
import { exportBackup, parseBackup } from "../lib/state";
import type { State } from "../lib/types";
import { thisMonth } from "../lib/usage";
import { t } from "../text";
import { moves } from "./Mephi";
import { Button, Hear, Session } from "./parts";
import { parseRepo, UploadError } from "../lib/upload";
import { connectUpload, disconnectUpload, getLive, go, replaceState, setKey, update, uploadNow, useLive } from "./store";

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

const NAMES = { en: "English", ru: "Русский" };
export const Language = () => (
  <fieldset><legend>{t().language}</legend><div class="choice">{LANGS.map((l) => <label key={l}><input type="radio" name="lang" checked={getLang() === l} onChange={() => update((s) => { s.settings.lang = l; })} /><span lang={l}>{NAMES[l]}</span></label>)}</div></fieldset>
);

const dollars = (n: number) => `$${n.toFixed(2)}`;
/** What Claude has cost this month, as a part of the amount the learner has set. */
function Usage() {
  const { state: s } = useLive(), x = t().set, u = thisMonth(s);
  const limit = Number.isInteger(u.limit) ? `$${u.limit}` : dollars(u.limit);
  return <div class="usage">
    <p>{x.month(dollars(u.sum), limit)}{u.over && ` ${x.over}`}</p>
    <div class="usage-bar" aria-hidden="true">{u.bar.map((part, i) => <span key={i} class={part > 0 ? "some" : ""} style={{ width: `${part}%` }} />)}</div>
    <dl><dt>{x.emails}</dt><dd>{dollars(u.emails)}</dd><dt>{x.questions}</dt><dd>{dollars(u.questions)}</dd></dl>
    <p class="small">{x.total(dollars(s.spent))}</p>
    <label>{x.limit}<input type="number" inputmode="decimal" min="1" step="any" value={u.limit} onChange={(e) => { const n = e.currentTarget.valueAsNumber; if (n > 0) update((d) => { d.settings.limit = n; }); else e.currentTarget.value = String(u.limit); }} /></label>
    <p class="small">{x.limitHow}</p>
  </div>;
}

/** Where the learning log goes, for learners who want it to be looked at. */
function LearningData() {
  const { upload: u, uploading } = useLive(), x = t().set.data;
  const [repo, setRepo] = useState(""), [token, setToken] = useState("");
  const [note, setNote] = useState(""), [busy, setBusy] = useState(false);
  const connect = async () => {
    const name = parseRepo(repo);
    if (!name) return setNote(x.why.repo);
    setBusy(true); setNote(x.checking);
    try { await connectUpload(name, token.trim()); setRepo(""); setToken(""); setNote(x.works); }
    catch (e) { setNote(x.why[e instanceof UploadError ? e.why : "other"]); }
    setBusy(false);
  };
  return <section><h2>{x.title}</h2>
    {u ? <>
      <p>{x.to(u.repo)} {u.last && x.last(new Date(u.last).toLocaleString(LOCALE[getLang()], { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }))}</p>
      {u.failed && !uploading && <p>{x.why[u.failed.why]}</p>}
      <Button quiet disabled={uploading} onClick={() => { setNote(""); void uploadNow(); }}>{uploading ? x.busy : x.now}</Button>
      <Button quiet onClick={async () => { await disconnectUpload(); setNote(x.stopped); }}>{x.stop}</Button>
    </> : <>
      <p>{x.about}</p>
      <p class="small"><a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noreferrer">{x.create}</a>. {x.how}</p>
      <form onSubmit={(e) => { e.preventDefault(); void connect(); }}>
        <label>{x.repo}<input placeholder={x.repoHint} autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck={false} value={repo} onInput={(e) => setRepo(e.currentTarget.value)} /></label>
        <label>{x.token}<input type="password" placeholder="github_pat_..." autocomplete="off" value={token} onInput={(e) => setToken(e.currentTarget.value)} /></label>
        <Button type="submit" disabled={busy || !repo.trim() || !token.trim()}>{x.connect}</Button></form>
    </>}
    {note && <p role="status">{note}</p>}
  </section>;
}

/** The questions left in Wörter as a number on the app icon. In a browser there is no icon, so there is nothing to set. */
function Badge() {
  const { state: s } = useLive(), x = t().set;
  const [refused, setRefused] = useState(false);
  if (!canBadge()) return null;
  const change = async (box: HTMLInputElement) => {
    const wanted = box.checked, on = wanted && await allowBadge();
    update((d) => { d.settings.badge = on; });
    setRefused(wanted && !on);
    box.checked = on;
  };
  return <section><h2>{x.badge}</h2><label class="tick"><input type="checkbox" checked={badgeOn(s)} onChange={(e) => void change(e.currentTarget)} />{x.badgeShow}</label><p class="small">{x.badgeHow}</p>{refused && <p role="status">{x.badgeRefused}</p>}</section>;
}

export function Settings() {
  const { state: s, apiKey, upload } = useLive(), x = t().set;
  const [key, setKeyText] = useState("");
  const [keyNote, setKeyNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [incoming, setIncoming] = useState<State | null>(null);
  const [copyNote, setCopyNote] = useState("");
  const set = (patch: Partial<State["settings"]>) => update((d) => { Object.assign(d.settings, patch); });

  const addKey = async () => {
    setBusy(true); setKeyNote(x.checking);
    try { await testKey(key.trim()); await setKey(key); setKeyText(""); setKeyNote(x.keyWorks); }
    catch (e) { setKeyNote((e as Error).message); }
    setBusy(false);
  };
  const read = async (f: File | undefined) => {
    if (!f) return;
    try { const copy = parseBackup(await f.text());
      copy.settings.lang ??= getLang(); // a copy from before there was a choice
      setIncoming(copy); setCopyNote("");
    } catch { setIncoming(null); setCopyNote(x.badCopy); }
  };

  return (
    <Session title={t().settings} onClose={() => go("today")}>
      <article class="read settings">
        <section><Language /></section>
        <section><h2>{x.exam}</h2>
          <label>{t().examDate}<input type="date" class={s.settings.examDate ? "" : "no-date"} placeholder={t().pickDate} value={s.settings.examDate ?? ""} onChange={(e) => set({ examDate: e.currentTarget.value || null })} /></label>
          <label>{t().place}<input placeholder={t().placeHint} value={s.settings.place} autocomplete="off" onChange={(e) => set({ place: e.currentTarget.value.trim() })} /></label>
          <label>{t().registerBy}<input type="date" class={s.settings.registerBy ? "" : "no-date"} placeholder={t().pickDate} value={s.settings.registerBy ?? ""} onChange={(e) => set({ registerBy: e.currentTarget.value || null })} /></label>
          <label class="tick"><input type="checkbox" checked={s.settings.registered} onChange={(e) => set({ registered: e.currentTarget.checked })} />{x.registered}</label>
          <fieldset><legend>{t().timePerDay}</legend><div class="choice">{([60, 90, 120] as const).map((m) => <label key={m}><input type="radio" name="m" checked={s.settings.minutes === m} onChange={() => set({ minutes: m })} /><span>{m} {t().min}</span></label>)}</div></fieldset>
        </section>
        <section><h2>{x.corrections}</h2>
          <p>{apiKey ? x.keySaved(apiKey.slice(-4)) : x.keyNone}</p>
          {(apiKey || s.spent > 0) && <Usage />}
          {apiKey ? <Button quiet onClick={async () => { await setKey(""); setKeyNote(x.keyRemoved); }}>{x.removeKey}</Button>
            : <form onSubmit={(e) => { e.preventDefault(); void addKey(); }}><label>{x.key}<input type="password" placeholder="sk-ant-..." autocomplete="off" value={key} onInput={(e) => setKeyText(e.currentTarget.value)} /></label><Button type="submit" disabled={busy || !key.trim()}>{x.checkKey}</Button></form>}
          {keyNote && <p role="status">{keyNote}</p>}
        </section>
        <LearningData />
        <section><h2>{x.copy}</h2>
          <p>{s.lastBackup ? x.lastCopy(new Date(s.lastBackup).toLocaleDateString(LOCALE[getLang()], { day: "numeric", month: "long" })) : x.noCopy} {upload ? x.copyToo : x.copyWhy}</p>
          <Button onClick={() => void saveCopy()}>{t().today.saveCopy}</Button>
          <label class="file">{x.load}<input type="file" accept="application/json,.json" onChange={(e) => { void read(e.currentTarget.files?.[0]); e.currentTarget.value = ""; }} /></label>
          {copyNote && <p role="status">{copyNote}</p>}
          {incoming && <div class="note"><p>{x.incoming(Object.keys(incoming.cards).filter((id) => !isUse(id) && !isForm(id)).length, Object.values(incoming.texts).filter((e) => e.versions.length).length)}</p>
            <Button onClick={() => { void replaceState(incoming); setIncoming(null); setCopyNote(t().set.loaded); }}>{x.replace}</Button><Button quiet onClick={() => setIncoming(null)}>{x.keep}</Button></div>}
        </section>
        <section><h2>{x.voice}</h2><p>{x.voiceHow}</p>
          <Hear quiet label={x.sample} text="Guten Tag. Ich habe mich für die Prüfung angemeldet und freue mich auf den Kurs." /></section>
        <section><h2>{x.mephi}</h2><label class="tick"><input type="checkbox" checked={moves(s.settings.mephi)} onChange={(e) => set({ mephi: e.currentTarget.checked })} />{x.mephiMoves}</label><p class="small">{x.mephiHow}</p></section>
        <Badge />
        <section><h2>{x.placement}</h2><Button quiet onClick={() => go("placement")}>{s.placement === "done" ? x.placementAgain : x.placementTake}</Button></section>
        {s.reports.length > 0 && <section><h2>{x.reports}</h2><ul class="rules">{s.reports.map((r) => { const e = exerciseById.get(r.id); return <li key={r.at} lang="de">{e ? `${e.before}…${e.after}` : isForm(r.id) ? `${formOf(r.id).verb?.de ?? r.id}, ${TENSE_NAME[formOf(r.id).tense]}` : wordOf(r.id)?.de ?? r.id}</li>; })}</ul>
          <Button quiet onClick={() => void navigator.clipboard.writeText(s.reports.map((r) => r.id).join("\n"))}>{x.copyList}</Button></section>}
      </article>
    </Session>
  );
}
