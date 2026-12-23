import { emptyDay } from "../lib/state";
import { t } from "../text";
import { Arrow, Button, Session } from "./parts";
import { go, log, update, useLive } from "./store";

export function ExamPractice() {
  const { state, today } = useLive(), x = t().exam;
  const done = (state.days[today] ?? emptyDay()).exam > 0;
  return (
    <Session title={x.title} onClose={() => go("today")}>
      <article class="read">
        <h2>{x.heading}</h2>
        <p class="lead">{x.intro}</p>
        <ul class="card stone links">{Object.values(x.links).map((l) => <li key={l.href}><a href={l.href} target="_blank" rel="noreferrer"><span>{l.name} <Arrow size={26} /></span><span>{l.text}</span></a></li>)}</ul>
        <h3>{x.how}</h3>
        <ul class="rules">{x.rules.map((r) => <li key={r}>{r}</li>)}</ul>
      </article>
      <div class="foot"><Button disabled={done} onClick={() => { update((s) => log(s, { exam: 1 })); go("today"); }}>{done ? t().doneToday : x.done}</Button></div>
    </Session>
  );
}
