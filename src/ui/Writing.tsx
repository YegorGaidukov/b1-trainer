import { useEffect, useMemo, useState } from "preact/hooks";
import { WORDS, wordById } from "../content";
import { TASKS, type WritingTask } from "../content/writing";
import { forClaudeApp } from "../lib/claude";
import { usesWord, wordsForTask } from "../lib/practice";
import { writingScore, WRITING_MAX } from "../lib/score";
import type { Correction, State, TextEntry, Version } from "../lib/types";
import { announce, AnswerField, Button, Check, FitWord, Session } from "./parts";
import { archive, correct, getLive, go, log, update, useLive } from "./store";

const LIMIT = 30 * 60_000;
export const countWords = (t: string) => t.trim().split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

/** An unfinished text first, then a new task, then the one written longest ago. */
export function currentTask(s: State): string {
  const open = TASKS.find((t) => { const e = s.texts[t.id]; return e && (e.draft || e.startedAt || e.versions.length === 1); });
  const fresh = TASKS.find((t) => !s.texts[t.id]?.versions.length);
  const last = (id: string) => s.texts[id]?.versions.at(-1)?.at ?? 0;
  return (open ?? fresh ?? [...TASKS].sort((a, b) => last(a.id) - last(b.id))[0]).id;
}

const entryOf = (s: State, id: string): TextEntry => (s.texts[id] ??= { taskId: id, draft: "", startedAt: null, versions: [], waiting: false });

export function Writing() {
  const { state } = useLive();
  const [id, setId] = useState(() => currentTask(getLive().state));
  const task = TASKS.find((t) => t.id === id)!;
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
    <Session title="Writing" onClose={() => go("today")}>
      <article class="read">
        <h2 lang="de">{task.title}</h2>
        <p lang="de">{task.situation}</p>
        <Brief task={task} />
        <Recent ids={picked} />
        <p class="small">Write about 100 to 150 words without a dictionary. Use invented names and addresses, because your text is sent to Claude to be corrected.</p>
        <details><summary>Choose another task</summary>
          <ul class="list">{TASKS.map((t) => <li key={t.id}><button type="button" aria-current={t.id === id} onClick={() => { const e = state.texts[t.id]; setId(t.id); setEditing(!!(e && (e.draft || e.startedAt))); top(); }}><span lang="de">{t.title}</span><span class="small">{state.texts[t.id]?.versions.length ? "Written" : t.register === "informal" ? "To a friend" : "Formal"}</span></button></li>)}</ul>
        </details>
      </article>
      <div class="foot"><Button quiet onClick={() => begin(false)}>No timer</Button><Button forward onClick={() => begin(true)}>Start, 30 min</Button></div>
    </Session>
  );
}

const Brief = ({ task }: { task: WritingTask }) => <>
  <blockquote class="card pink message" lang="de">{task.incoming}</blockquote>
  <ol class="points" lang="de">{task.points.map((p) => <li key={p}>{p}</li>)}</ol>
</>;

/** Words from the last days to use in the email. A word is ticked once it is in the text. */
function Recent({ ids, text }: { ids: string[]; text?: string }) {
  const words = ids.flatMap((id) => wordById.get(id) ?? []);
  if (!words.length) return null;
  return <section class="recent"><h3>Try to use these new words</h3>
    <ul>{words.map((w) => { const used = !!text && usesWord(w, text); return <li key={w.id} class={used ? "used" : ""}><b lang="de">{w.de}</b><span class="small">{used ? <>used <Check size={20} /></> : w.en}</span></li>; })}</ul></section>;
}

function Editor({ task, entry, onSend }: { task: WritingTask; entry: TextEntry; onSend: () => void }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 5000); return () => clearInterval(t); }, []);
  const left = entry.startedAt ? Math.ceil((entry.startedAt + LIMIT - now) / 60_000) : null;
  const words = countWords(entry.draft);
  const previous = entry.versions.at(-1)?.correction;
  return (
    <Session title={previous || entry.versions.length ? "Write it again" : "Writing"} onClose={() => go("today")}>
      <article class="read">
        <p class="status"><span>{words} words</span>{left !== null && <span>{left > 0 ? `${left} min left` : "Time is up. Finish your sentence."}</span>}</p>
        {previous && <details open><summary>What to change</summary><Corrections c={previous} hideAnswers /></details>}
        <ol class="points tight" lang="de">{task.points.map((p) => <li key={p}>{p}</li>)}</ol>
        <Recent ids={entry.words ?? []} text={entry.draft} />
        <details><summary>Read the message again</summary><blockquote class="message" lang="de">{task.incoming}</blockquote></details>
        <AnswerField long label="Your email in German" value={entry.draft} onInput={(v) => update((s) => { s.texts[task.id].draft = v; })} />
      </article>
      <div class="foot"><Button disabled={words < 20} onClick={onSend}>Send for correction</Button></div>
    </Session>
  );
}

function Corrections({ c, hideAnswers }: { c: Correction; hideAnswers?: boolean }) {
  if (!c.corrections.length) return <p>No mistakes found.</p>;
  return <ul class="fixes">{c.corrections.map((x, i) => {
    const at = x.sentence.indexOf(x.answer);
    return <li key={i}><p lang="de"><s>{x.original}</s></p>
      {!hideAnswers && <p lang="de">{at < 0 ? x.sentence : <>{x.sentence.slice(0, at)}<b>{x.answer}</b>{x.sentence.slice(at + x.answer.length)}</>}</p>}
      <p class="small">{x.reason}</p></li>;
  })}</ul>;
}

const MARK = { A: "very good", B: "good", C: "needs work", D: "no points" };
function Marks({ c, task }: { c: Correction; task: WritingTask }) {
  const score = writingScore(c.marks);
  return <>
    <div class="card lilac"><FitWord as="h2" text={`${score} von ${WRITING_MAX}`} />
    <p class="lead">{c.marks.task === "D" ? "The text does not answer the task, so in the exam it would get no points." : score >= WRITING_MAX * 0.6 ? "In the exam this would reach the 60 percent line of 27 points." : "In the exam this would stay under the 60 percent line of 27 points."}</p></div>
    <dl class="marks"><dt>Task</dt><dd>{MARK[c.marks.task]}</dd><dt>Style and links</dt><dd>{MARK[c.marks.communication]}</dd><dt>Accuracy</dt><dd>{MARK[c.marks.accuracy]}</dd></dl>
    {c.points.some((p) => !p.covered) && <><h3>Missing points</h3><ul class="rules">{c.points.map((p, i) => p.covered ? null : <li key={i}><span lang="de">{task.points[i]}</span> {p.comment}</li>)}</ul></>}
    {c.top.length > 0 && <><h3>Work on this first</h3><ol class="points">{c.top.map((t) => <li key={t}>{t}</li>)}</ol></>}
  </>;
}

function Result({ task, entry, onRewrite, onAgain }: { task: WritingTask; entry: TextEntry; onRewrite: () => void; onAgain: () => void }) {
  const { correcting, problem } = useLive();
  const [copied, setCopied] = useState<string | null>(null);
  const v: Version = entry.versions.at(-1)!;
  const c = v.correction, second = entry.versions.length > 1, before = entry.versions[0].correction;
  const busy = correcting === task.id;
  useEffect(() => { if (busy) announce("Claude is reading your text."); else if (c) announce("Your correction is ready."); }, [busy, !!c]);
  const copy = async () => { try { await navigator.clipboard.writeText(forClaudeApp(task, v.text)); setCopied("Copied. Paste it into a new chat in the Claude app."); } catch { setCopied("Copying did not work on this phone."); } };
  return (
    <Session title={second ? "Second version" : "Your correction"} onClose={() => go("today")}>
      <article class="read">
        {c ? <>
          <Marks c={c} task={task} />
          {second && before && <p>First version: {writingScore(before.marks)} points, {before.corrections.length} mistakes. Now: {writingScore(c.marks)} points, {c.corrections.length} mistakes.</p>}
          <h3>{c.corrections.length ? `Mistakes (${c.corrections.length})` : "Mistakes"}</h3><Corrections c={c} />
          {!second && c.corrections.length > 0 && <p class="small">These come back as gaps in your word practice.</p>}
        </> : busy ? <div class="card lilac"><FitWord as="h2" text="Moment" /><p class="lead">Claude is reading your text. This takes up to a minute. You can leave this screen.</p></div>
          : <>
            <h2>Not corrected yet</h2>
            <p>{problem ?? (entry.waiting ? "Your text is saved. It will be corrected when you are online." : "Your text is saved.")}</p>
            <Button disabled={!!correcting} onClick={() => void correct(task.id)}>Correct it now</Button>
            <p>No API key yet? Copy your text with the task and paste it into the Claude app.</p>
            <Button quiet onClick={copy}>Copy for the Claude app</Button>{copied && <p class="small" role="status">{copied}</p>}
          </>}
        <details><summary>Your text</summary><p class="letter" lang="de">{v.text}</p></details>
        {second && c && <details><summary>Your text without mistakes</summary><p class="letter" lang="de">{c.corrected}</p></details>}
        {second ? <details open><summary>One good answer</summary><p class="letter" lang="de">{task.model}</p></details>
          : <p class="small">You see a good answer after your second version.</p>}
      </article>
      <div class="foot">{second ? <><Button quiet disabled={busy} onClick={onAgain}>Do it again</Button><Button onClick={() => go("today")}>Back to today</Button></>
        : <Button disabled={busy} onClick={onRewrite}>Write it again</Button>}</div>
    </Session>
  );
}
