import { useMemo, useRef, useState } from "preact/hooks";
import { exerciseById, TOPICS, wordById, WORDS } from "../content";
import { meanings, shuffle } from "../lib/practice";
import { newCard, review } from "../lib/srs";
import { Question, record } from "./Grammar";
import { Articles, Button, FitWord, Option, Options, Session, useSeconds } from "./parts";
import { tr } from "../lib/lang";
import { t } from "../text";
import type { StartingTest } from "../lib/types";
import { getLive, go, note, update } from "./store";

const newTest = (): StartingTest => ({
  items: shuffle(TOPICS.flatMap((t) => [shuffle(t.exercises.filter((e) => e.kind === "choose"))[0], shuffle(t.exercises.filter((e) => e.kind === "type"))[0]])).map((e) => e.id),
  words: shuffle(WORDS).slice(0, 30).map((w) => w.id), at: 0, wrong: {}, known: 0,
});
/** A test that was left halfway, unless a new version of the app no longer has all its questions. */
const saved = () => { const x = getLive().state.test; return x?.items.every((id) => exerciseById.has(id)) && x.words.every((id) => wordById.has(id)) ? x : null; };

/** Every answer is saved at once, so closing the test or the app loses nothing. */
export function Placement() {
  const [test, setTest] = useState<StartingTest | null>(null);
  // After an answer in grammar the screen still shows the question, but the test is already one further.
  const further = useRef<StartingTest | null>(null);
  const step = test?.at ?? -1, seconds = useSeconds(step);
  const wordId = test?.words[step - test.items.length], w = wordId ? wordById.get(wordId)! : null, options = useMemo(() => (w ? meanings(w, WORDS) : []), [w]);
  const close = () => go("today");
  if (!test) {
    const left = saved(), skip = () => { update((s) => { delete s.test; if (s.placement === "todo") s.placement = "skipped"; }); close(); };
    return (
      <Session title={t().placement.title} onClose={close}>
        <section class="card topic end"><FitWord as="h2" text="Wo stehst du?" /><div><p class="lead">{t().placement.intro}</p><p>{t().placement.honest}</p></div></section>
        <div class="foot"><Button quiet onClick={skip}>{t().placement.skip}</Button><Button forward onClick={() => { setTest(left ?? newTest()); window.scrollTo(0, 0); }}>{left ? t().reading.goOnPart : t().placement.start}</Button></div>
    </Session>
    );
  }
  const { items, wrong, known } = test, total = items.length + test.words.length;
  if (step >= total) {
    const weakest = TOPICS.filter((t) => wrong[t.id]).sort((a, b) => wrong[b.id] - wrong[a.id]);
    return (
      <Session title={t().placement.title} onClose={close}>
        <section class="card topic end"><FitWord as="h2" text="Los geht’s" /><div><p class="lead">{t().placement.result(known, items.length - Object.values(wrong).reduce((a, b) => a + b, 0))}</p>
          {weakest.length > 0 && <><p>{t().placement.startWith}</p><ul class="rules">{weakest.slice(0, 3).map((x) => <li key={x.id}>{tr(x.title)}</li>)}</ul></>}</div></section>
        <div class="foot"><Button onClick={close}>{t().placement.go}</Button></div>
      </Session>
    );
  }
  const save = (part: Partial<StartingTest>) => {
    const now = { ...test, ...part, at: step + 1 };
    further.current = now;
    update((s) => {
      if (now.at < total) { s.test = now; return; }
      delete s.test;
      s.placement = "done"; s.topicOrder = [...TOPICS].sort((a, b) => (now.wrong[b.id] ?? 0) - (now.wrong[a.id] ?? 0)).map((t) => t.id);
    });
  };
  const advance = () => { setTest(further.current); window.scrollTo(0, 0); };
  const e = exerciseById.get(items[step]);
  if (e) return (
    <Session title={t().placement.title} done={step} total={total} onClose={close}>
      <Question e={e} onAnswer={(given) => { record(e, given, true); save(given.ok ? {} : { wrong: { ...wrong, [e.topic]: (wrong[e.topic] ?? 0) + 1 } }); }} onNext={advance} />
    </Session>
  );
  if (!w) return null;
  const pick = (ok: boolean, said = "") => {
    note({ k: "word", card: w.id, stage: "choose", grade: ok ? "easy" : "again", fresh: true, first: true, test: true, said, ok, note: null, skipped: !said, s: seconds() });
    if (ok) update((s) => { const now = new Date(); s.cards[w.id] ??= review(newCard(now), "easy", now, s.settings.examDate); });
    save(ok ? { known: known + 1 } : {});
    advance();
  };
  return (
    <Session title={t().placement.title} done={step} total={total} onClose={close}>
      <section class="card word-card"><div key={w.id} class="appear">
        <p class="hint">{t().whatMeans}</p>
        <div>{w.gender && <Articles />}<div lang="de"><FitWord as="h2" text={w.gender ? w.bare : w.de} /></div></div>
      </div></section>
      <div key={w.id} class="below appear"><Options>{options.map((o) => <Option key={o} text={o} onClick={() => pick(o === tr(w.meaning), o)} />)}<Option unsure text={t().dontKnow} onClick={() => pick(false)} /></Options></div>
    </Session>
  );
}
