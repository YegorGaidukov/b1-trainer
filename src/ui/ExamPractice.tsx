import { useState } from "preact/hooks";
import { GAP_SETS } from "../content/gaps";
import { LISTENING_SETS } from "../content/listening";
import { hearNext } from "../lib/plan";
import { GAP_NOS, HEARD_NOS, kindOf, nextPart, partKey, PARTS, type GapNo, type HeardNo, type PartRef } from "../lib/reading";
import { t } from "../text";
import { emptied } from "./attempt";
import { whole } from "./lines";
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

/** What the screens say about a part. */
function of(part: GapNo | HeardNo) {
  const g = t().gaps, h = t().heard, r = t().reading, each = pointsText(PARTS[part].each);
  return kindOf(part) === "gaps"
    ? { where: (set: string, p: string) => g.where(set, p as GapNo), name: g.parts[part as GapNo], task: g.tasks[part as GapNo], worth: g.worth(each), points: g.points }
    : { where: h.where, name: h.parts[part as HeardNo], task: h.tasks[part as HeardNo], worth: r.worth(each), points: r.points };
}

/** The parts of one set, each with its last result. */
function Parts({ set, parts }: { set: string; parts: readonly (GapNo | HeardNo)[] }) {
  const { state } = useLive(), r = t().reading;
  return <div class="set"><h4>{r.set(set)}</h4><ul class="list">{parts.map((part) => {
    const y = state.readingParts?.[partKey({ set, part })], last = y?.results.at(-1);
    return <li key={part}><button type="button" onClick={() => openPart({ set, part })}><span>{of(part).name}</span>
      <span class="small">{y && !y.done && Object.keys(y.given).length ? r.startedPart : last ? of(part).points(pointsText(last.points)) : r.open}</span></button></li>;
  })}</ul></div>;
}

/** Hören and Sprachbausteine as in the exam. What comes next is on the card, and everything is in the lists below. */
export function ExamPractice() {
  const { state, today, upload } = useLive(), x = t().exam, g = t().gaps, h = t().heard, r = t().reading;
  const listened = !!state.days[today]?.listening;
  const next: PartRef<GapNo | HeardNo> = hearNext(state, today) ? nextPart(state, LISTENING_SETS, HEARD_NOS) : nextPart(state, GAP_SETS, GAP_NOS), begun = state.readingParts?.[partKey(next)], p = PARTS[next.part];
  const goesOn = !!begun && !begun.done && Object.keys(begun.given).length > 0;
  const start = () => { if (begun?.done) update((s) => emptied(s.readingParts![partKey(next)])); openPart(next); };
  return (
    <Session title={x.title} onClose={() => go("today")}>
      <article class="read">
        <div class="card topic"><p>{of(next.part).where(next.set, next.part)}</p><h2>{of(next.part).name}</h2><p class="lead">{of(next.part).task}</p><p>{of(next.part).worth}</p></div>
        <p class="small">{r.hold}</p>
        {[h, g].map((y) => <details key={y.howExam}><summary>{y.howExam}</summary><ul class="rules">{y.rules.map((z) => <li key={z}>{whole(z)}</li>)}</ul><p class="small">{y.own}</p></details>)}
        <h3 class="all" lang="de">Hören</h3>{LISTENING_SETS.map((set) => <Parts key={set.id} set={set.id} parts={HEARD_NOS} />)}
        <h3 class="all" lang="de">Sprachbausteine</h3>{GAP_SETS.map((set) => <Parts key={set.id} set={set.id} parts={GAP_NOS} />)}
        <h3>{x.listening}</h3><p>{whole(x.listeningHow)}</p>
        <ul class="links">{Object.values(x.links).map((l) => <li key={l.href}><a href={l.href} target="_blank" rel="noreferrer"><span>{l.name} <Arrow size={26} /></span><span>{whole(l.text)}</span></a></li>)}</ul>
        <Button quiet disabled={listened} onClick={() => { update((s) => log(s, { listening: 1 })); go("today"); }}>{listened ? t().doneToday : x.done}</Button>
        {upload && <Result />}
        <h3>{x.how}</h3>
        <ul class="rules">{x.rules.map((y) => <li key={y}>{whole(y)}</li>)}</ul>
      </article>
      <div class="foot"><Button forward onClick={start}>{goesOn ? r.goOnPart : r.startPart(p.minutes)}</Button></div>
    </Session>
  );
}
