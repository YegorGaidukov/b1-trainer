import { useEffect, useMemo, useState } from "preact/hooks";
import { LEARNING_ORDER, WORDS, wordById, type Word } from "../content";
import { checkAnswer, type Verdict } from "../lib/answer";
import { stageOf, wordQueue, type Stage } from "../lib/plan";
import { acceptedForms, meanings } from "../lib/practice";
import { newCard, review } from "../lib/srs";
import type { Grade, MistakeCard } from "../lib/types";
import { announce, AnswerField, Button, Check, FitWord, Hear, Option, Options, Outcome, Report, Session } from "./parts";
import { getLive, go, log, update } from "./store";

const NOTE = { article: "Look at the article.", capital: "Right. Nouns start with a capital letter.", umlaut: "Right. Mind the ä, ö, ü or ß.", close: "Almost. Compare the spelling." };

export function Words() {
  const [queue, setQueue] = useState(() => wordQueue(getLive().state, LEARNING_ORDER, new Date()));
  const [at, setAt] = useState(0);
  const [right, setRight] = useState(0);
  const total = useMemo(() => new Set(queue.map((q) => q.id)).size, [queue]);
  const item = queue[at];

  if (!item) return (
    <Session title="Words" onClose={() => go("today")}>
      <section class="card lilac end"><FitWord as="h2" text={queue.length ? "Geschafft" : "Alles klar"} />
        <p class="lead">{queue.length ? `${right} of ${total} right the first time. The others come back tomorrow.` : "No words are due right now. New ones come tomorrow."}</p></section>
      <div class="foot"><Button onClick={() => go("today")}>Back to today</Button></div>
    </Session>
  );

  const first = queue.findIndex((q) => q.id === item.id) === at;
  const done = (grade: Grade) => {
    // Only the first answer of a session counts for the plan. Repeats are practice.
    if (first) update((s) => {
      const now = new Date();
      s.cards[item.id] = review(s.cards[item.id] ?? newCard(now), grade, now, s.settings.examDate);
      log(s, { words: 1, newWords: item.isNew ? 1 : 0 });
    });
    // At most three tries a day. After that the word waits for tomorrow.
    if (grade === "again" && queue.filter((q) => q.id === item.id).length < 3) setQueue((q) => [...q, { id: item.id, isNew: false }]);
    if (grade !== "again" && first) setRight((n) => n + 1);
    setAt((n) => n + 1);
    window.scrollTo(0, 0);
  };
  const word = wordById.get(item.id);
  return word
    ? <Card key={at} word={word} stage={first ? stageOf(getLive().state.cards[item.id]?.reps ?? 0) : "type"} progress={[at, queue.length]} onDone={done} />
    : <MistakeGap key={at} card={getLive().state.mistakes[item.id]} progress={[at, queue.length]} onDone={done} />;
}

const gradeOf = (v: Verdict): Grade => (!v.ok ? "again" : v.note ? "hard" : "good");
function Buttons({ verdict, onDone }: { verdict: Verdict; onDone: (g: Grade) => void }) {
  return <div class="foot">{verdict.ok && !verdict.note && <Button quiet onClick={() => onDone("easy")}>Too easy</Button>}<Button forward autofocus onClick={() => onDone(gradeOf(verdict))}>Next word</Button></div>;
}

const tell = (v: Verdict, answer: string) => announce(`${v.ok ? "Right" : "Not yet"}. ${answer}`);

function Card({ word: w, stage, progress, onDone }: { word: Word; stage: Stage; progress: [number, number]; onDone: (g: Grade) => void }) {
  const [text, setText] = useState("");
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  useEffect(() => { if (verdict) tell(verdict, `${w.de}, ${w.en}`); }, [verdict]);
  const options = useMemo(() => (stage === "choose" ? meanings(w, WORDS) : []), [w, stage]);
  const check = () => { if (text.trim() && !verdict) setVerdict(checkAnswer(text, stage === "sentence" ? [w.gap] : acceptedForms(w))); };

  if (verdict) {
    const said = verdict.note ? NOTE[verdict.note] : verdict.ok ? "Right" : "Not yet.";
    return (
      <Session title="Words" done={progress[0]} total={progress[1]} onClose={() => go("today")}>
        <section class="reveal">
          {!verdict.ok && <p class="card black tuck">{said}{stage !== "choose" && text.trim() && <> You wrote: <q lang="de">{text}</q></>}</p>}
          <div class={`card word-card ${w.gender ?? "plain"}`}>
            {verdict.ok && <p class="result">{said} <Check size={28} /></p>}
            <div lang="de">{w.gender && <span class="article">{w.gender}</span>}<FitWord as="h2" text={w.gender ? w.bare : w.de} /></div>
          </div>
          <div class="about">
            <p class="meaning">{w.en}</p>
            {w.extra && <p class="forms">{w.kind === "noun" && "Plural: "}<span lang="de">{w.extra}</span></p>}
            <p class="sentence" lang="de">{w.before}<b>{w.gap}</b>{w.after}</p>
            <p class="small">{w.sentenceEn}</p>
            <p class="tools"><Hear text={`${w.de}. ${w.before}${w.gap}${w.after}`} /><Report id={w.id} /></p>
          </div>
        </section>
        <Buttons verdict={verdict} onDone={onDone} />
      </Session>
    );
  }
  return (
    <Session title="Words" done={progress[0]} total={progress[1]} onClose={() => go("today")}>
      {stage === "choose" ? <>
        <section class="ask"><div lang="de"><FitWord as="h2" text={w.gender ? w.bare : w.de} /></div><p class="hint">What does it mean?</p></section>
        <Options>{options.map((o) => <Option key={o} text={o} onClick={() => { setText(o); setVerdict({ ok: o === w.en, note: null }); }} />)}</Options>
      </> : <>
        <section class="ask">{stage === "type"
          ? <><h2 class="english">{w.en}</h2><p class="hint">{w.kind === "noun" ? "Type the German word with der, die or das." : "Type the German word."}</p></>
          : <><h2 class="gap" lang="de">{w.before}<span class="blank" role="img" aria-label="gap" />{w.after}</h2><p class="hint">{w.sentenceEn}</p></>}</section>
        <AnswerField value={text} onInput={setText} onEnter={check} label="Your answer in German" />
        <div class="foot">
          <Button quiet onClick={() => setVerdict({ ok: false, note: null })}>I don’t know</Button>
          <Button disabled={!text.trim()} onClick={check}>Check</Button>
        </div>
      </>}
    </Session>
  );
}

function MistakeGap({ card: c, progress, onDone }: { card: MistakeCard; progress: [number, number]; onDone: (g: Grade) => void }) {
  const [text, setText] = useState("");
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  useEffect(() => { if (verdict) tell(verdict, c.answer); }, [verdict]);
  const check = () => { if (text.trim() && !verdict) setVerdict(checkAnswer(text, [c.answer])); };
  return (
    <Session title="From your text" done={progress[0]} total={progress[1]} onClose={() => go("today")}>
      <section class="ask">
        <h2 class="gap" lang="de">{c.before}{verdict ? <b class={verdict.ok ? "" : "fixed"}>{c.answer}</b> : <span class="blank" role="img" aria-label="gap" />}{c.after}</h2>
        {!verdict && <p class="hint">You got this wrong in an email. What belongs in the gap?</p>}
      </section>
      {verdict ? <><Outcome ok={verdict.ok} note={verdict.note ? NOTE[verdict.note] : undefined} wrote={text.trim()} answer={c.answer} why={c.reason} /><Buttons verdict={verdict} onDone={onDone} /></> : <>
        <AnswerField value={text} onInput={setText} onEnter={check} label="Your answer in German" />
        <div class="foot"><Button quiet onClick={() => setVerdict({ ok: false, note: null })}>I don’t know</Button><Button disabled={!text.trim()} onClick={check}>Check</Button></div>
      </>}
    </Session>
  );
}
