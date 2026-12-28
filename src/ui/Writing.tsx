import { useEffect, useMemo, useState } from "preact/hooks";
import { WORDS, wordById } from "../content";
import { TASKS, type WritingTask } from "../content/writing";
import { forClaudeApp } from "../lib/claude";
import { tr } from "../lib/lang";
import { usesWord, wordsForTask } from "../lib/practice";
import { writingScore, WRITING_MAX } from "../lib/score";
import type { Correction, State, TextEntry, Version } from "../lib/types";
import { t } from "../text";
import { whole } from "./lines";
import { announce, AnswerField, Button, Check, FitWord, Session } from "./parts";
import { archive, correct, getLive, go, log, update, useLive } from "./store";

const LIMIT = 30 * 60_000;
export const countWords = (t: string) => t.trim().split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

/** An unfinished text first, then a new task, then the one written longest ago. */
export function currentTask(s: State): string {
  const open = TASKS.find((k) => { const e = s.texts[k.id]; return e && (e.draft || e.startedAt || e.versions.length === 1); });
  const fresh = TASKS.find((k) => !s.texts[k.id]?.versions.length);
  const last = (id: string) => s.texts[id]?.versions.at(-1)?.at ?? 0;
  return (open ?? fresh ?? [...TASKS].sort((a, b) => last(a.id) - last(b.id))[0]).id;
}

const entryOf = (s: State, id: string): TextEntry => (s.texts[id] ??= { taskId: id, draft: "", startedAt: null, versions: [], waiting: false });

export function Writing() {
  const { state } = useLive(), x = t().writing;
  const [id, setId] = useState(() => currentTask(getLive().state));
  const task = TASKS.find((k) => k.id === id)!;
  const entry = state.texts[id];
  const [editing, setEditing] = useState(() => !!(entry && (entry.draft || entry.startedAt)));
  const picked = useMemo(() => wordsForTask(getLive().state, task, WORDS), [id]);
  const top = () => window.scrollTo(0, 0);

  const begin = (timer: boolean, draft = "") => { update((s) => { const e = entryOf(s, id); e.draft = draft; e.startedAt = timer ? Date.now() : null; e.words ??= picked; }); setEditing(true); top(); };
  const send = () => {
    update((s) => { const e = entryOf(s, id); e.versions.push({ text: e.draft.trim(), at: Date.now(), correction: null }); e.draft = ""; e.startedAt = null; e.waiting = true; log(s, { writing: 1 }); });
    setEditing(false); top(); void correct(id);
  };

  if (editing && entry) return <Editor task={task} entry={entry} onSend={send} />;
  if (entry?.versions.length) return <Result task={task} entry={entry} onRewrite={() => begin(false, entry.versions.at(-1)!.text)}
    onAgain={() => { archive(id); top(); }} />;
  return (
    <Session title={x.title} onClose={() => go("today")}>
      <article class="read">
        <h2 lang="de">{task.title}</h2>
        <p lang="de">{whole(task.situation)}</p>
        <Brief task={task} />
        <Recent ids={picked} />
        <p class="small">{x.how}</p>
        <details><summary>{x.other}</summary>
          <ul class="list">{TASKS.map((k) => <li key={k.id}><button type="button" aria-current={k.id === id} onClick={() => { const e = state.texts[k.id]; setId(k.id); setEditing(!!(e && (e.draft || e.startedAt))); top(); }}><span lang="de">{k.title}</span><span class="small">{state.texts[k.id]?.versions.length ? x.written : k.register === "informal" ? x.friend : x.formal}</span></button></li>)}</ul>
        </details>
      </article>
      <div class="foot"><Button quiet onClick={() => begin(false)}>{x.noTimer}</Button><Button forward onClick={() => begin(true)}>{x.start}</Button></div>
    </Session>
  );
}

const Brief = ({ task }: { task: WritingTask }) => <>
  <blockquote class="card message" lang="de">{whole(task.incoming)}</blockquote>
  <ol class="points" lang="de">{task.points.map((p) => <li key={p}>{p}</li>)}</ol>
</>;

/** Words from the last days to use in the email. A word is ticked once it is in the text. */
function Recent({ ids, text }: { ids: string[]; text?: string }) {
  const words = ids.flatMap((id) => wordById.get(id) ?? []);
  if (!words.length) return null;
  return <section class="recent"><h3>{t().writing.newWords}</h3>
    <ul>{words.map((w) => { const used = !!text && usesWord(w, text); return <li key={w.id} class={used ? "used" : ""}><b lang="de">{w.de}</b><span class="small">{used ? <>{t().writing.used} <Check size={20} /></> : tr(w.meaning)}</span></li>; })}</ul></section>;
}

function Editor({ task, entry, onSend }: { task: WritingTask; entry: TextEntry; onSend: () => void }) {
  const x = t().writing;
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const timer = setInterval(() => setNow(Date.now()), 5000); return () => clearInterval(timer); }, []);
  const left = entry.startedAt ? Math.ceil((entry.startedAt + LIMIT - now) / 60_000) : null;
  const words = countWords(entry.draft);
  const previous = entry.versions.at(-1)?.correction;
  return (
    <Session title={previous || entry.versions.length ? x.again : x.title} onClose={() => go("today")}>
      <article class="read">
        <p class="status"><span>{x.words(words)}</span>{left !== null && <span>{left > 0 ? x.left(left) : x.timeUp}</span>}</p>
        {previous && <details open><summary>{x.change}</summary><Corrections c={previous} hideAnswers /></details>}
        <ol class="points tight" lang="de">{task.points.map((p) => <li key={p}>{p}</li>)}</ol>
        <Recent ids={entry.words ?? []} text={entry.draft} />
        <details><summary>{x.message}</summary><blockquote class="message" lang="de">{whole(task.incoming)}</blockquote></details>
        <AnswerField long label={x.yourEmail} value={entry.draft} onInput={(v) => update((s) => { s.texts[task.id].draft = v; })} />
      </article>
      <div class="foot"><Button disabled={words < 20} onClick={onSend}>{x.send}</Button></div>
    </Session>
  );
}

function Corrections({ c, hideAnswers }: { c: Correction; hideAnswers?: boolean }) {
  if (!c.corrections.length) return <p>{t().writing.noMistakes}</p>;
  return <ul class="fixes">{c.corrections.map((x, i) => {
    const at = x.sentence.indexOf(x.answer);
    return <li key={i}><p lang="de" class="own"><s>{x.original}</s></p>
      {!hideAnswers && <p lang="de">{at < 0 ? x.sentence : <>{x.sentence.slice(0, at)}<b>{x.answer}</b>{x.sentence.slice(at + x.answer.length)}</>}</p>}
      <p class="small">{x.reason}</p></li>;
  })}</ul>;
}

function Marks({ c, task }: { c: Correction; task: WritingTask }) {
  const score = writingScore(c.marks, c.offTopic), x = t().writing;
  return <>
    <div class="card topic"><FitWord as="h2" text={`${score} von ${WRITING_MAX}`} />
    <p class="lead">{c.offTopic ? x.offTask : score >= WRITING_MAX * 0.6 ? x.pass : x.fail}</p></div>
    <dl class="marks"><dt>{x.task}</dt><dd>{x.mark[c.marks.task]}</dd><dt>{x.style}</dt><dd>{x.mark[c.marks.communication]}</dd><dt>{x.accuracy}</dt><dd>{x.mark[c.marks.accuracy]}</dd></dl>
    {c.points.some((p) => !p.covered) && <><h3>{x.missing}</h3><ul class="rules">{c.points.map((p, i) => p.covered ? null : <li key={i}><span lang="de">{task.points[i]}</span> {p.comment}</li>)}</ul></>}
    {c.top.length > 0 && <><h3>{x.first}</h3><ol class="points">{c.top.map((line) => <li key={line}>{line}</li>)}</ol></>}
  </>;
}

function Result({ task, entry, onRewrite, onAgain }: { task: WritingTask; entry: TextEntry; onRewrite: () => void; onAgain: () => void }) {
  const { correcting, problem } = useLive(), x = t().writing;
  const [copied, setCopied] = useState<string | null>(null);
  const v: Version = entry.versions.at(-1)!;
  const c = v.correction, second = entry.versions.length > 1, before = entry.versions[0].correction;
  const busy = correcting === task.id;
  useEffect(() => { if (busy) announce(x.reading); else if (c) announce(x.ready); }, [busy, !!c]);
  const copy = async () => { try { await navigator.clipboard.writeText(forClaudeApp(task, v.text)); setCopied(x.copied); } catch { setCopied(x.copyFailed); } };
  return (
    <Session title={second ? x.second : x.correction} onClose={() => go("today")}>
      <article class="read">
        {c ? <>
          <Marks c={c} task={task} />
          {second && before && <p>{x.compare(writingScore(before.marks, before.offTopic), before.corrections.length, writingScore(c.marks, c.offTopic), c.corrections.length)}</p>}
          <h3>{c.corrections.length ? `${x.mistakes} (${c.corrections.length})` : x.mistakes}</h3><Corrections c={c} />
          {!second && c.corrections.length > 0 && <p class="small">{x.comeBack}</p>}
        </> : busy ? <div class="card topic"><FitWord as="h2" text="Moment" /><p class="lead">{x.readingMore}</p></div>
          : <>
            <h2>{x.notYet}</h2>
            <p>{problem ?? (entry.waiting ? x.waiting : x.saved)}</p>
            <Button disabled={!!correcting} onClick={() => void correct(task.id)}>{x.correctNow}</Button>
            <p>{x.noKey}</p>
            <Button quiet onClick={copy}>{x.copy}</Button>{copied && <p class="small" role="status">{copied}</p>}
          </>}
        <details><summary>{x.yourText}</summary><p class="letter own" lang="de">{v.text}</p></details>
        {second && c && <details><summary>{x.clean}</summary><p class="letter" lang="de">{c.corrected}</p></details>}
        {second ? <details open><summary>{x.model}</summary><p class="letter" lang="de">{whole(task.model)}</p></details>
          : <p class="small">{x.modelLater}</p>}
      </article>
      <div class="foot">{second ? <><Button quiet disabled={busy} onClick={onAgain}>{x.repeat}</Button><Button onClick={() => go("today")}>{t().backToToday}</Button></>
        : <Button disabled={busy} onClick={onRewrite}>{x.again}</Button>}</div>
    </Session>
  );
}
