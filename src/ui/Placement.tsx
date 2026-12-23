import { useMemo, useState } from "preact/hooks";
import { TOPICS, WORDS } from "../content";
import { meanings, shuffle } from "../lib/practice";
import { newCard, review } from "../lib/srs";
import { Question, record } from "./Grammar";
import { Button, FitWord, Session } from "./parts";
import { go, update } from "./store";

export function Placement() {
  const [step, setStep] = useState(-1);
  const [wrong, setWrong] = useState<Record<string, number>>({});
  const [known, setKnown] = useState(0);
  const items = useMemo(() => shuffle(TOPICS.flatMap((t) => [shuffle(t.exercises.filter((e) => e.kind === "choose"))[0], shuffle(t.exercises.filter((e) => e.kind === "type"))[0]])), []);
  const words = useMemo(() => shuffle(WORDS).slice(0, 30).map((w) => ({ w, options: meanings(w, WORDS) })), []);
  const total = items.length + words.length;
  const leave = () => { update((s) => { if (s.placement === "todo") s.placement = "skipped"; }); go("today"); };

  if (step < 0) return (
    <Session title="Starting test" onClose={leave}>
      <section class="end"><FitWord as="h2" text="Wo stehst du?" /><p class="lead">16 grammar questions and 30 words, about 15 minutes. The app then starts with the topics you need most and leaves out words you already know.</p><p>Guessing hides what you need to learn, so say when you don’t know.</p></section>
      <div class="foot"><Button quiet onClick={leave}>Skip it</Button><Button onClick={() => setStep(0)}>Start the test</Button></div>
    </Session>
  );
  if (step >= total) {
    const weakest = TOPICS.filter((t) => wrong[t.id]).sort((a, b) => wrong[b.id] - wrong[a.id]);
    return (
      <Session title="Starting test" onClose={() => go("today")}>
        <section class="end"><FitWord as="h2" text="Los geht’s" /><p class="lead">You knew {known} of 30 words and got {items.length - Object.values(wrong).reduce((a, b) => a + b, 0)} of 16 grammar questions right.</p>
          {weakest.length > 0 && <><p>You start with:</p><ul class="rules">{weakest.slice(0, 3).map((t) => <li key={t.id}>{t.title}</li>)}</ul></>}</section>
        <div class="foot"><Button onClick={() => go("today")}>Go to today</Button></div>
      </Session>
    );
  }
  const advance = (w = wrong) => {
    if (step === total - 1) update((s) => { s.placement = "done"; s.topicOrder = [...TOPICS].sort((a, b) => (w[b.id] ?? 0) - (w[a.id] ?? 0)).map((t) => t.id); });
    setStep(step + 1); window.scrollTo(0, 0);
  };
  const e = items[step];
  if (e) return (
    <Session title="Starting test" done={step} total={total} onClose={leave}>
      <Question key={e.id} e={e} onAnswer={(ok) => { record(e, ok); if (!ok) setWrong({ ...wrong, [e.topic]: (wrong[e.topic] ?? 0) + 1 }); }} onNext={() => advance()} />
    </Session>
  );
  const { w, options } = words[step - items.length];
  const pick = (ok: boolean) => {
    if (ok) { setKnown(known + 1); update((s) => { const now = new Date(); s.cards[w.id] ??= review(newCard(now), "easy", now, s.settings.examDate); }); }
    advance();
  };
  return (
    <div class="flood yellow"><Session title="Starting test" done={step} total={total} onClose={leave}>
      <section class="ask"><div lang="de"><FitWord key={w.id} as="h2" text={w.gender ? w.bare : w.de} max={132} /></div><p class="small">What does it mean?</p></section>
      <div class="options">{options.map((o) => <button type="button" key={w.id + o} onClick={() => pick(o === w.en)}>{o}</button>)}<button type="button" key={`${w.id}?`} class="unsure" onClick={() => pick(false)}>I don’t know</button></div>
    </Session></div>
  );
}
