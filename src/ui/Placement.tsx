import { useMemo, useState } from "preact/hooks";
import { TOPICS, WORDS } from "../content";
import { meanings, shuffle } from "../lib/practice";
import { newCard, review } from "../lib/srs";
import { Question, record } from "./Grammar";
import { Articles, Button, FitWord, Option, Options, Session, useSeconds } from "./parts";
import { tr } from "../lib/lang";
import { t } from "../text";
import { go, note, update } from "./store";

export function Placement() {
  const [step, setStep] = useState(-1);
  const [wrong, setWrong] = useState<Record<string, number>>({});
  const [known, setKnown] = useState(0);
  const items = useMemo(() => shuffle(TOPICS.flatMap((t) => [shuffle(t.exercises.filter((e) => e.kind === "choose"))[0], shuffle(t.exercises.filter((e) => e.kind === "type"))[0]])), []);
  const words = useMemo(() => shuffle(WORDS).slice(0, 30).map((w) => ({ w, options: meanings(w, WORDS) })), []);
  const total = items.length + words.length;
  const seconds = useSeconds(step);
  const leave = () => { update((s) => { if (s.placement === "todo") s.placement = "skipped"; }); go("today"); };

  if (step < 0) return (
    <Session title={t().placement.title} onClose={leave}>
      <section class="card topic end"><FitWord as="h2" text="Wo stehst du?" /><div><p class="lead">{t().placement.intro}</p><p>{t().placement.honest}</p></div></section>
      <div class="foot"><Button quiet onClick={leave}>{t().placement.skip}</Button><Button forward onClick={() => setStep(0)}>{t().placement.start}</Button></div>
    </Session>
  );
  if (step >= total) {
    const weakest = TOPICS.filter((t) => wrong[t.id]).sort((a, b) => wrong[b.id] - wrong[a.id]);
    return (
      <Session title={t().placement.title} onClose={() => go("today")}>
        <section class="card topic end"><FitWord as="h2" text="Los geht’s" /><div><p class="lead">{t().placement.result(known, items.length - Object.values(wrong).reduce((a, b) => a + b, 0))}</p>
          {weakest.length > 0 && <><p>{t().placement.startWith}</p><ul class="rules">{weakest.slice(0, 3).map((x) => <li key={x.id}>{tr(x.title)}</li>)}</ul></>}</div></section>
        <div class="foot"><Button onClick={() => go("today")}>{t().placement.go}</Button></div>
      </Session>
    );
  }
  const advance = (w = wrong) => {
    if (step === total - 1) update((s) => { s.placement = "done"; s.topicOrder = [...TOPICS].sort((a, b) => (w[b.id] ?? 0) - (w[a.id] ?? 0)).map((t) => t.id); });
    setStep(step + 1); window.scrollTo(0, 0);
  };
  const e = items[step];
  if (e) return (
    <Session title={t().placement.title} done={step} total={total} stay onClose={leave}>
      <Question e={e} onAnswer={(given) => { record(e, given, true); if (!given.ok) setWrong({ ...wrong, [e.topic]: (wrong[e.topic] ?? 0) + 1 }); }} onNext={() => advance()} />
    </Session>
  );
  const { w, options } = words[step - items.length];
  const pick = (ok: boolean, said = "") => {
    note({ k: "word", card: w.id, stage: "choose", grade: ok ? "easy" : "again", fresh: true, first: true, test: true, said, ok, note: null, skipped: !said, s: seconds() });
    if (ok) { setKnown(known + 1); update((s) => { const now = new Date(); s.cards[w.id] ??= review(newCard(now), "easy", now, s.settings.examDate); }); }
    advance();
  };
  return (
    <Session title={t().placement.title} done={step} total={total} stay onClose={leave}>
      <section class="card word-card"><div key={w.id} class="appear">
        <p class="hint">{t().whatMeans}</p>
        <div>{w.gender && <Articles />}<div lang="de"><FitWord as="h2" text={w.gender ? w.bare : w.de} /></div></div>
      </div></section>
      <div key={w.id} class="below appear"><Options>{options.map((o) => <Option key={o} text={o} onClick={() => pick(o === tr(w.meaning), o)} />)}<button type="button" class="unsure" onClick={() => pick(false)}>{t().dontKnow}</button></Options></div>
    </Session>
  );
}
