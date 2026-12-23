import { useMemo, useState } from "preact/hooks";
import { TOPICS, type Exercise, type GrammarTopic } from "../content";
import { checkAnswer, type Verdict } from "../lib/answer";
import { grammarSession, mastery, nextTopic, shuffle } from "../lib/practice";
import { announce, AnswerField, Button, FitWord, Gap, Option, Options, Outcome, Report, Session, useAnswer } from "./parts";
import { getLive, go, log, update, useLive } from "./store";

const NOTE = { article: "Look at the article.", capital: "Right. Mind the capital letter.", umlaut: "Right. Mind the ä, ö, ü or ß.", close: "Almost. Compare the spelling." };

export function record(e: Exercise, ok: boolean) {
  update((s) => {
    const r = (s.exercises[e.id] ??= { right: 0, wrong: 0, last: 0 });
    r[ok ? "right" : "wrong"]++; r.last = Date.now();
  });
}

export function Rules({ topic }: { topic: GrammarTopic }) {
  return <>
    <ul class="rules">{topic.rules.map((r) => <li key={r}>{r}</li>)}</ul>
    {topic.examples.map((x) => <p class="example" key={x.de}><span lang="de">{x.de}</span><span class="small">{x.en}</span></p>)}
  </>;
}

/** A session that was left halfway, so that a swipe by accident loses nothing. Kept until the app is closed or the day ends. */
let paused: { topic: GrammarTopic; list: Exercise[]; at: number; score: number; day: string } | null = null;

export function Grammar() {
  const { state, today } = useLive();
  if (paused?.day !== today) paused = null;
  const [topic, setTopic] = useState(() => paused?.topic ?? nextTopic(getLive().state, TOPICS));
  const [list, setList] = useState<Exercise[] | null>(null);
  const [at, setAt] = useState(0);
  const [score, setScore] = useState(0);

  const left = paused?.topic === topic && paused.at > 0 ? paused : null;
  if (!list) return (
    <Session title="Grammar" onClose={() => go("today")}>
      <article class="read">
        <div class="card lilac"><h2>{topic.title}</h2><p class="lead">{topic.purpose}</p></div>
        <Rules topic={topic} />
        <details><summary>Choose another topic</summary>
          <ul class="list">{TOPICS.map((t) => <li key={t.id}><button type="button" aria-current={t === topic} onClick={() => { setTopic(t); window.scrollTo(0, 0); }}><span>{t.title}</span><span class="small">{Math.round(mastery(state, t) * t.exercises.length)} of {t.exercises.length} right</span></button></li>)}</ul>
        </details>
      </article>
      <div class="foot"><Button forward onClick={() => { if (!left) paused = { topic, list: grammarSession(getLive().state, topic, TOPICS), at: 0, score: 0, day: today }; setList(paused!.list); setAt(paused!.at); setScore(paused!.score); window.scrollTo(0, 0); }}>{left ? `Continue with exercise ${left.at + 1}` : "Start 20 exercises"}</Button></div>
    </Session>
  );

  const e = list[at];
  if (!e) return (
    <Session title="Grammar" onClose={() => go("today")}>
      <section class="card lilac end"><FitWord as="h2" text={score >= list.length * 0.8 ? "Sehr gut" : "Weiter so"} />
        <p class="lead">{score} of {list.length} right. {score >= list.length * 0.8 ? "Next time you get a new topic." : "This topic comes back next time, with the ones you missed first."}</p></section>
      <div class="foot"><Button onClick={() => go("today")}>Back to today</Button></div>
    </Session>
  );
  const answered = (ok: boolean) => {
    const total = score + (ok ? 1 : 0), last = at === list.length - 1;
    record(e, ok);
    update((s) => { log(s, { grammar: 1 }); if (last && total >= list.length * 0.8) s.topicsDone[topic.id] = Date.now(); });
    paused = last ? null : { topic, list, at: at + 1, score: total, day: today };
  };
  const next = (ok: boolean) => { setScore(score + (ok ? 1 : 0)); setAt(at + 1); window.scrollTo(0, 0); };
  return (
    <Session title={topic.title} done={at} total={list.length} onClose={() => go("today")}>
      <Question e={e} onAnswer={answered} onNext={next} rules={TOPICS.find((t) => t.id === e.topic)!} />
    </Session>
  );
}

export function Question({ e, onAnswer, onNext, rules }: { e: Exercise; onAnswer: (ok: boolean) => void; onNext: (ok: boolean) => void; rules?: GrammarTopic }) {
  const { text, verdict, setText, settle } = useAnswer(e.id);
  const options = useMemo(() => shuffle(e.options), [e]);
  const answer = (v: Verdict, said?: string) => { if (verdict) return; settle(v, said); onAnswer(v.ok); announce(`${v.ok ? "Right" : "Not yet"}. ${e.answers[0]}. ${e.why}`); };
  const check = () => { if (text.trim()) answer(checkAnswer(text, e.answers)); };
  return <>
    <section key={e.id} class="ask appear">
      <Gap before={e.before} after={e.after} answer={verdict?.ok && e.kind === "type" && !verdict.note ? text.trim() : e.answers[0]} ok={verdict?.ok} />
      {e.hint && <p class={`hint ${verdict ? "off" : ""}`} lang="de">{e.hint}</p>}
    </section>
    <div key={`${e.id}${!!verdict}`} class="below appear">
      {verdict ? <>
        <Outcome ok={verdict.ok} note={verdict.note ? NOTE[verdict.note] : undefined} wrote={text.trim()} answer={e.answers[0]} why={e.why} />
        <div class="aside">
          {!verdict.ok && rules && <details><summary>See the rules again</summary><Rules topic={rules} /></details>}
          <p class="tools"><Report id={e.id} /></p>
        </div>
      </> : e.kind === "choose"
        ? <Options>{options.map((o) => <Option key={o} lang="de" text={o} onClick={() => answer({ ok: o === e.answers[0], note: null }, o)} />)}</Options>
        : <AnswerField value={text} onInput={setText} onEnter={check} label="The missing word" />}
      {(verdict || e.kind === "type") && <div class="foot">{verdict
        ? <Button forward autofocus onClick={() => onNext(verdict.ok)}>Next</Button>
        : <><Button quiet onClick={() => answer({ ok: false, note: null })}>I don’t know</Button><Button disabled={!text.trim()} onClick={check}>Check</Button></>}</div>}
    </div>
  </>;
}
