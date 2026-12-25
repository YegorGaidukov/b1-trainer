import { useState } from "preact/hooks";
import { GAP_SETS } from "../content/gaps";
import { GAP_NOS, nextPart, partKey, PARTS } from "../lib/reading";
import { emptyDay } from "../lib/state";
import { t } from "../text";
import { emptied } from "./attempt";
import { Arrow, Button, Session } from "./parts";
import { pointsText } from "./ReadingPart";
import { go, log, note, openPart, update, useLive } from "./store";

/** The parts of the exam and their points. Other tests can have other points, so the learner can change them. */
const POINTS = { Lesen: 75, Sprachbausteine: 30, Hören: 75, Schreiben: 45, Sprechen: 75 };
type Part = keyof typeof POINTS;

/** Points of a practice test for the learning log. */
function Result() {
  const x = t().exam;
  const [part, setPart] = useState<Part>("Lesen"), [points, setPoints] = useState(""), [of, setOf] = useState(String(POINTS.Lesen)), [saved, setSaved] = useState(false);
  const p = Number(points), max = Number(of), ok = points.trim() !== "" && p >= 0 && max > 0 && p <= max;
  const save = () => { note({ k: "exam", part, points: p, of: max }); setPoints(""); setSaved(true); };
  return <form onSubmit={(e) => { e.preventDefault(); if (ok) save(); }}>
    <h3>{x.result}</h3><p>{x.resultHow}</p>
    <fieldset><legend>{x.part}</legend><div class="choice wrap" lang="de">{(Object.keys(POINTS) as Part[]).map((k) => <label key={k}><input type="radio" name="part" checked={part === k} onChange={() => { setPart(k); setOf(String(POINTS[k])); setSaved(false); }} /><span>{k}</span></label>)}</div></fieldset>
    <div class="pair">
      <label>{x.points}<input type="number" inputmode="decimal" min="0" step="any" placeholder="0" value={points} onInput={(e) => { setPoints(e.currentTarget.value); setSaved(false); }} /></label>
      <label>{x.of}<input type="number" inputmode="decimal" min="1" step="any" placeholder="0" value={of} onInput={(e) => setOf(e.currentTarget.value)} /></label>
    </div>
    <Button type="submit" quiet disabled={!ok}>{x.save}</Button>
    {saved && <p role="status">{x.saved}</p>}
  </form>;
}

/** Sprachbausteine as in the exam. Listening is not in the app yet, so there are links for it. */
export function ExamPractice() {
  const { state, today, upload } = useLive(), x = t().exam, g = t().gaps, r = t().reading;
  const practised = (state.days[today] ?? emptyDay()).exam > 0;
  const next = nextPart(state, GAP_SETS, GAP_NOS), begun = state.readingParts?.[partKey(next)], p = PARTS[next.part];
  const goesOn = !!begun && !begun.done && Object.keys(begun.given).length > 0;
  const start = () => { if (begun?.done) update((s) => emptied(s.readingParts![partKey(next)])); openPart(next); };
  return (
    <Session title={x.title} onClose={() => go("today")}>
      <article class="read">
        <div class="card topic"><p>{g.where(next.set, next.part)}</p><h2>{g.parts[next.part]}</h2><p class="lead">{g.tasks[next.part]}</p><p>{g.worth(pointsText(p.each))}</p></div>
        <p class="small">{r.hold}</p>
        <details><summary>{g.howExam}</summary><ul class="rules">{g.rules.map((y) => <li key={y}>{y}</li>)}</ul><p class="small">{g.own}</p></details>
        <h3 class="all">{r.all}</h3>{GAP_SETS.map((set) => <div key={set.id} class="set"><h4>{r.set(set.id)}</h4><ul class="list">{GAP_NOS.map((part) => {
          const y = state.readingParts?.[partKey({ set: set.id, part })], last = y?.results.at(-1);
          return <li key={part}><button type="button" onClick={() => openPart({ set: set.id, part })}><span>{g.parts[part]}</span>
            <span class="small">{y && !y.done && Object.keys(y.given).length ? r.startedPart : last ? g.points(pointsText(last.points)) : r.open}</span></button></li>;
        })}</ul></div>)}
        <h3>{x.listening}</h3><p>{x.listeningHow}</p>
        <ul class="links">{Object.values(x.links).map((l) => <li key={l.href}><a href={l.href} target="_blank" rel="noreferrer"><span>{l.name} <Arrow size={26} /></span><span>{l.text}</span></a></li>)}</ul>
        <Button quiet disabled={practised} onClick={() => { update((s) => log(s, { exam: 1 })); go("today"); }}>{practised ? t().doneToday : x.done}</Button>
        {upload && <Result />}
        <h3>{x.how}</h3>
        <ul class="rules">{x.rules.map((y) => <li key={y}>{y}</li>)}</ul>
      </article>
      <div class="foot"><Button forward onClick={start}>{goesOn ? r.goOnPart : r.startPart(p.minutes)}</Button></div>
    </Session>
  );
}
