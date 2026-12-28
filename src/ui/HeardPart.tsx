import { useEffect, useRef } from "preact/hooks";
import { LISTENING_SETS, type Clip } from "../content/listening";
import { tr } from "../lib/lang";
import { recording, stepsOf, tidy } from "../lib/listening";
import { goalOf, HEARD_NOS, partKey, PARTS, type HeardNo, type PartRef } from "../lib/reading";
import { t } from "../text";
import { useAttempt } from "./attempt";
import { whole } from "./lines";
import { Button, Check, Finish, FitWord, Marked, Report, Session, Swap } from "./parts";
import { useClips, useReplay, useSteps } from "./player";
import { pointsText } from "./ReadingPart";
import { go, useLive } from "./store";

/** What the exam sheet says. Always in German, because that is how the learner will meet it. */
const TASK: Record<HeardNo, string> = {
  h1: "Sie hören fünf Personen zu einer Frage. Sie hören jede Person nur einmal. Sind die Aussagen 41 bis 45 richtig oder falsch?",
  h2: "Sie hören ein Gespräch. Sie hören es zweimal. Sind die Aussagen 46 bis 55 richtig oder falsch?",
  h3: "Sie hören fünf kurze Texte. Sie hören jeden Text zweimal. Sind die Aussagen 56 bis 60 richtig oder falsch?",
};
const SAYS = { "+": "richtig", "-": "falsch" } as const;
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Loads the rest of the set as well, so that it can be done without the internet later. */
const loadSet = async (id: string) => {
  const files = (sets: typeof LISTENING_SETS) => sets.flatMap((s) => HEARD_NOS.flatMap((p) => s[p].clips.map((c) => c.file)));
  for (const file of files(LISTENING_SETS.filter((s) => s.id === id))) await recording(file);
  await tidy(files(LISTENING_SETS));
};

/** The key starts the screen afresh when another part is opened while the last one is still sliding away. */
export function HeardPart() {
  const ref = useLive().part as PartRef<HeardNo>;
  return <Part key={partKey(ref)} of={ref} />;
}

/** One part of Hören as in the exam: the recordings run by themselves, with the pauses of the exam, while the sentences are marked. */
function Part({ of: ref }: { of: PartRef<HeardNo> }) {
  const { part } = ref, set = LISTENING_SETS.find((s) => s.id === ref.set)!, { about, items, clips } = set[part], { first, minutes } = PARTS[part];
  const { mine, min, marks, open, result, keep, pick, finish, again: restart } = useAttempt(ref, items);
  const { urls, failed, retry } = useClips(clips), run = useSteps(stepsOf(part, clips.length), urls), replay = useReplay(urls);
  const claims = useRef<HTMLDivElement>(null), { step } = run;
  /** Which sentence is being spoken about. A conversation has ten at once. */
  const now = part !== "h2" && step && step.kind !== "read" ? step.clip : -1;
  const show = (i: number) => claims.current?.children[i]?.scrollIntoView({ block: "center", behavior: calm() ? "auto" : "smooth" });
  useEffect(() => { if (urls) loadSet(ref.set).catch(() => { /* loaded when that part is opened */ }); }, [urls]);
  useEffect(() => { if (now >= 0) show(now); }, [now]);
  const close = () => { keep(); go("exam"); };

  const x = t().heard, r = t().reading, title = `Teil ${part[1]}`;
  const again = (id: string, label: string, clip: number, from?: number, to?: number) => <button type="button" class="link" disabled={!urls} onClick={() => (replay.on === id ? replay.stop() : replay.play(id, clip, from, to))}><Swap on={replay.on === id} front={label} back={t().stop} /></button>;
  const said = (lines: Clip["lines"]) => <div class="text" lang="de">{lines.map((l, i) => <p key={i}>{l.name && <b>{l.name}: </b>}{whole(l.text)}</p>)}</div>;

  if (mine.done) return (
    <Session title={title} lang="de" sub={r.set(ref.set)} onClose={close}>
      <article class="read">
        <div class="card topic"><FitWord as="h2" text={r.points(pointsText(result.points))} /><p class="lead">{r.result(result.right, items.length, result.minutes)}</p>{result.points < goalOf(part) && <p>{whole(r.goal)}</p>}{!!mine.asked && <p>{r.asked(mine.asked)}</p>}</div>
        {failed && <div><p>{x.failed}</p><button type="button" class="link" onClick={retry}>{x.retry}</button></div>}
        {part === "h2" && <details><summary>{x.whole}</summary><p>{again("all", t().listen, 0)}</p>{said(clips[0].lines)}</details>}
        <div class="review">{items.map((item, i) => {
          const ok = mine.given[i] === item.answer, given = mine.given[i] as keyof typeof SAYS | undefined, clip = clips[item.clip], at = item.line;
          return <details key={i} open={!ok}>
            <summary><span>{x.item} {first + i}</span><span class="verdict">{ok ? <>{t().right} <Check size={20} /></> : t().notYet}</span></summary>
            <p class="lead" lang="de">{whole(item.says)}</p>
            {!ok && <p>{r.yours} {given ? <span lang="de">{SAYS[given]}</span> : r.nothing}</p>}
            <p><b>{r.correct} <span lang="de">{SAYS[item.answer]}</span></b></p>
            <p><Marked text={tr(item.why)} /></p>
            {/* In a conversation: the line that decides it, with the one before. */}
            {said(at === undefined ? clip.lines : clip.lines.slice(at - 1, at + 1))}
            <p>{at === undefined ? again(String(i), t().listen, item.clip) : again(String(i), x.place, 0, clip.at[at - 1], clip.at[at + 1])}</p>
            <Report id={`reading:${partKey(ref)}:${first + i}`} />
          </details>;
        })}</div>
      </article>
      <div class="foot"><Button quiet onClick={() => { replay.stop(); run.reset(); restart(); }}>{r.again}</Button><Button onClick={close}>{t().gaps.back}</Button></div>
    </Session>
  );

  const line = failed ? x.failed : !urls ? x.loading : run.at < 0 ? x.before[part] : run.over ? x.over
    : step!.kind === "play" ? (part === "h2" ? x.time[step!.time] : x.number(first + step!.clip, part === "h3" ? step!.time : undefined)) : x.now[step!.kind];
  return (
    <Session title={title} lang="de" sub={r.time(min, minutes)} count={marks > 0 && r.marked(marks)} onClose={close}>
      <article class="read part">
        <p class="small" lang="de">{TASK[part]}</p>
        {about && <h2 class={part === "h2" ? "scene" : ""} lang="de">{about}</h2>}
        <div class="claims" ref={claims}>{items.map((item, i) => (
          <div key={i} role="radiogroup" aria-labelledby={`says${i}`}>
            <p id={`says${i}`} class="lead" lang="de"><span class={`slot${mine.given[i] ? " given" : ""}`} aria-current={i === now}>{first + i}</span> {whole(item.says)}</p>
            <div class="choice" lang="de">{(["+", "-"] as const).map((a) => <label key={a}><input type="radio" name={`says${i}`} checked={mine.given[i] === a} onChange={() => pick(i, a)} /><span>{SAYS[a]}</span></label>)}</div>
          </div>
        ))}</div>
      </article>
      <div class="dock">
        <div class="card topic playing"><p class="lead">{line}</p>{step && step.kind !== "play" && <span class="min">{run.left}<small> {x.seconds}</small></span>}</div>
        <div class="foot">{failed ? <Button onClick={retry}>{x.retry}</Button>
          : run.at < 0 ? <Button key="start" forward disabled={!urls} onClick={run.start}>{x.start}</Button>
          : <>{!run.over && <Button key="pause" quiet onClick={run.stopped ? run.goOn : run.pause}>{run.stopped ? x.goOn : x.pause}</Button>}<Finish open={open} onFinish={() => { run.reset(); finish(); }} onStay={() => show(items.findIndex((_, i) => !mine.given[i]))} /></>}</div>
      </div>
    </Session>
  );
}
