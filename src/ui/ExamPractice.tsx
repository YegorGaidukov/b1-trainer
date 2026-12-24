import { useState } from "preact/hooks";
import { emptyDay } from "../lib/state";
import { t } from "../text";
import { Arrow, Button, Session } from "./parts";
import { go, log, note, update, useLive } from "./store";

/** The parts of the exam and their points. Other tests can have other points, so the learner can change them. */
const PARTS = { Lesen: 75, Sprachbausteine: 30, Hören: 75, Schreiben: 45, Sprechen: 75 };
type Part = keyof typeof PARTS;

/** Points of a practice test for the learning log. */
function Result() {
  const x = t().exam;
  const [part, setPart] = useState<Part>("Lesen"), [points, setPoints] = useState(""), [of, setOf] = useState(String(PARTS.Lesen)), [saved, setSaved] = useState(false);
  const p = Number(points), max = Number(of), ok = points.trim() !== "" && p >= 0 && max > 0 && p <= max;
  const save = () => { note({ k: "exam", part, points: p, of: max }); setPoints(""); setSaved(true); };
  return <form onSubmit={(e) => { e.preventDefault(); if (ok) save(); }}>
    <h3>{x.result}</h3><p>{x.resultHow}</p>
    <fieldset><legend>{x.part}</legend><div class="choice wrap" lang="de">{(Object.keys(PARTS) as Part[]).map((k) => <label key={k}><input type="radio" name="part" checked={part === k} onChange={() => { setPart(k); setOf(String(PARTS[k])); setSaved(false); }} /><span>{k}</span></label>)}</div></fieldset>
    <div class="pair">
      <label>{x.points}<input type="number" inputmode="decimal" min="0" step="any" placeholder="0" value={points} onInput={(e) => { setPoints(e.currentTarget.value); setSaved(false); }} /></label>
      <label>{x.of}<input type="number" inputmode="decimal" min="1" step="any" placeholder="0" value={of} onInput={(e) => setOf(e.currentTarget.value)} /></label>
    </div>
    <Button type="submit" quiet disabled={!ok}>{x.save}</Button>
    {saved && <p role="status">{x.saved}</p>}
  </form>;
}

export function ExamPractice() {
  const { state, today, upload } = useLive(), x = t().exam;
  const done = (state.days[today] ?? emptyDay()).exam > 0;
  return (
    <Session title={x.title} onClose={() => go("today")}>
      <article class="read">
        <h2>{x.heading}</h2>
        <p class="lead">{x.intro}</p>
        <ul class="card stone links">{Object.values(x.links).map((l) => <li key={l.href}><a href={l.href} target="_blank" rel="noreferrer"><span>{l.name} <Arrow size={26} /></span><span>{l.text}</span></a></li>)}</ul>
        {upload && <Result />}
        <h3>{x.how}</h3>
        <ul class="rules">{x.rules.map((r) => <li key={r}>{r}</li>)}</ul>
      </article>
      <div class="foot"><Button disabled={done} onClick={() => { update((s) => log(s, { exam: 1 })); go("today"); }}>{done ? t().doneToday : x.done}</Button></div>
    </Session>
  );
}
