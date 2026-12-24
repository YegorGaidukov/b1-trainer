import { useMemo, useState } from "preact/hooks";
import { TOPICS, type Exercise, type GrammarTopic } from "../content";
import { checkAnswer, type Verdict } from "../lib/answer";
import { grammarSession, mastery, nextTopic, shuffle } from "../lib/practice";
import { announce, AnswerField, Button, FitWord, Gap, Mascot, Option, Options, Outcome, Report, Session, useAnswer } from "./parts";
import { tr } from "../lib/lang";
import { t } from "../text";
import type { Given } from "../lib/journal";
import { getLive, go, log, note, update, useLive } from "./store";

/** `test`: answered in the starting test. */
export function record(e: Exercise, given: Given, test?: true) {
  note({ k: "grammar", id: e.id, topic: e.topic, test, ...given });
  update((s) => {
    const r = (s.exercises[e.id] ??= { right: 0, wrong: 0, last: 0 });
    r[given.ok ? "right" : "wrong"]++; r.last = Date.now();
  });
}

export function Rules({ topic }: { topic: GrammarTopic }) {
  return <>
    <ul class="rules">{topic.rules.map((r) => <li key={r.en}>{tr(r)}</li>)}</ul>
    {topic.examples.map((x) => <p class="example" key={x.de}><span lang="de">{x.de}</span><span class="small">{tr(x.meaning)}</span></p>)}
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
    <Session title={t().grammar.title} onClose={() => go("today")}>
      <article class="read">
        <div class="card lilac"><h2>{tr(topic.title)}</h2><p class="lead">{tr(topic.purpose)}</p></div>
        <Rules topic={topic} />
        <div class="ask-tip"><Mascot /><p class="small">{t().ask.tip}</p></div>
        <details><summary>{t().grammar.other}</summary>
          <ul class="list">{TOPICS.map((x) => <li key={x.id}><button type="button" aria-current={x === topic} onClick={() => { setTopic(x); window.scrollTo(0, 0); }}><span>{tr(x.title)}</span><span class="small">{t().grammar.mastery(Math.round(mastery(state, x) * x.exercises.length), x.exercises.length)}</span></button></li>)}</ul>
        </details>
      </article>
      <div class="foot"><Button forward onClick={() => { if (!left) paused = { topic, list: grammarSession(getLive().state, topic, TOPICS), at: 0, score: 0, day: today }; setList(paused!.list); setAt(paused!.at); setScore(paused!.score); window.scrollTo(0, 0); }}>{left ? t().grammar.goOn(left.at + 1) : t().grammar.start}</Button></div>
    </Session>
  );

  const e = list[at];
  if (!e) return (
    <Session title={t().grammar.title} onClose={() => go("today")}>
      <section class="card lilac end"><FitWord as="h2" text={score >= list.length * 0.8 ? "Sehr gut" : "Weiter so"} />
        <p class="lead">{t().grammar.end(score, list.length, score >= list.length * 0.8)}</p></section>
      <div class="foot"><Button onClick={() => go("today")}>{t().backToToday}</Button></div>
    </Session>
  );
  const answered = (given: Given) => {
    const total = score + (given.ok ? 1 : 0), last = at === list.length - 1;
    record(e, given);
    update((s) => { log(s, { grammar: 1 }); if (last && total >= list.length * 0.8) s.topicsDone[topic.id] = Date.now(); });
    paused = last ? null : { topic, list, at: at + 1, score: total, day: today };
  };
  const next = (ok: boolean) => { setScore(score + (ok ? 1 : 0)); setAt(at + 1); window.scrollTo(0, 0); };
  return (
    <Session title={tr(topic.title)} done={at} total={list.length} onClose={() => go("today")}>
      <Question e={e} onAnswer={answered} onNext={next} rules={TOPICS.find((t) => t.id === e.topic)!} />
    </Session>
  );
}

export function Question({ e, onAnswer, onNext, rules }: { e: Exercise; onAnswer: (given: Given) => void; onNext: (ok: boolean) => void; rules?: GrammarTopic }) {
  const { text, verdict, setText, settle } = useAnswer(e.id);
  const options = useMemo(() => shuffle(e.options), [e]);
  const answer = (v: Verdict, said?: string, skipped?: boolean) => { if (verdict) return; onAnswer(settle(v, said, skipped)); announce(`${v.ok ? t().right : t().notYet}. ${e.answers[0]}. ${tr(e.why)}`); };
  const check = () => { if (text.trim()) answer(checkAnswer(text, e.answers)); };
  return <>
    <section key={e.id} class="ask appear">
      <Gap before={e.before} after={e.after} answer={verdict?.ok && e.kind === "type" && !verdict.note ? text.trim() : e.answers[0]} ok={verdict?.ok} />
      {e.hint && <p class={`hint ${verdict ? "off" : ""}`} lang={/[а-яё]/i.test(tr(e.hint)) ? undefined : "de"}>{tr(e.hint)}</p>}
    </section>
    <div key={`${e.id}${!!verdict}`} class="below appear">
      {verdict ? <>
        <Outcome ok={verdict.ok} note={verdict.note ? t().grammar.note[verdict.note] : undefined} wrote={text.trim()} answer={e.answers[0]} why={tr(e.why)} />
        <div class="aside">
          {!verdict.ok && rules && <details><summary>{t().grammar.rules}</summary><Rules topic={rules} /></details>}
          <p class="tools"><Report id={e.id} /></p>
        </div>
      </> : e.kind === "choose"
        ? <Options>{options.map((o) => <Option key={o} lang="de" text={o} onClick={() => answer({ ok: o === e.answers[0], note: null }, o)} />)}</Options>
        : <AnswerField value={text} onInput={setText} onEnter={check} label={t().grammar.missing} />}
      {(verdict || e.kind === "type") && <div class="foot">{verdict
        ? <Button forward autofocus onClick={() => onNext(verdict.ok)}>{t().next}</Button>
        : <><Button quiet onClick={() => answer({ ok: false, note: null }, undefined, true)}>{t().dontKnow}</Button><Button disabled={!text.trim()} onClick={check}>{t().check}</Button></>}</div>}
    </div>
  </>;
}
