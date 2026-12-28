import { SETS } from "../content/reading";
import { nextPart, partKey, PARTS, READING_NOS } from "../lib/reading";
import { t } from "../text";
import { emptied } from "./attempt";
import { whole } from "./lines";
import { Button, Session } from "./parts";
import { pointsText } from "./ReadingPart";
import { go, openPart, update, useLive } from "./store";

/** Reading as in the exam. The stories have their own screen, so that practice and pleasure do not get mixed up. */
export function Reading() {
  const { state } = useLive(), x = t().reading;
  const next = nextPart(state, SETS, READING_NOS), begun = state.readingParts?.[partKey(next)], p = PARTS[next.part];
  const goesOn = !!begun && !begun.done && Object.keys(begun.given).length > 0;
  // A part that comes round again starts empty. Its old results are kept.
  const start = () => { if (begun?.done) update((s) => { emptied(s.readingParts![partKey(next)]); }); openPart(next); };
  return (
    <Session title={x.title} onClose={() => go("today")}>
      <article class="read">
        <div class="card topic"><p>{x.where(next.set, next.part)}</p><h2>{x.parts[next.part]}</h2><p class="lead">{x.tasks[next.part]}</p><p>{x.worth(pointsText(p.each))}</p></div>
        <p class="small">{x.hold}</p>
        <details><summary>{x.howExam}</summary><ul class="rules">{x.rules.map((r) => <li key={r}>{whole(r)}</li>)}</ul><p class="small">{x.own}</p></details>
        <h3 class="all">{x.all}</h3>{SETS.map((set) => <div key={set.id} class="set"><h4>{x.set(set.id)}</h4><ul class="list">{READING_NOS.map((part) => {
          const y = state.readingParts?.[partKey({ set: set.id, part })], last = y?.results.at(-1);
          return <li key={part}><button type="button" onClick={() => openPart({ set: set.id, part })}><span>{x.parts[part]}</span>
            <span class="small">{y && !y.done && Object.keys(y.given).length ? x.startedPart : last ? x.points(pointsText(last.points)) : x.open}</span></button></li>;
        })}</ul></div>)}
      </article>
      <div class="foot"><Button forward onClick={start}>{goesOn ? x.goOnPart : x.startPart(p.minutes)}</Button></div>
    </Session>
  );
}
