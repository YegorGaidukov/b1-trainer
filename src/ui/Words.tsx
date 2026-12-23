import { useMemo, useState } from "preact/hooks";
import { LEARNING_ORDER, WORDS, wordById } from "../content";
import { checkAnswer, type Verdict } from "../lib/answer";
import { stageOf, wordQueue, type Stage } from "../lib/plan";
import { acceptedForms, meanings } from "../lib/practice";
import { newCard, review } from "../lib/srs";
import type { Grade, MistakeCard } from "../lib/types";
import { announce, AnswerField, ArticleRule, Articles, Button, Check, FitWord, Gap, Hear, Option, Options, Outcome, Report, Session, Swap, useAnswer } from "./parts";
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
  // No key: the card stays on the screen and only what is on it changes.
  return <Card id={at} item={item.id} stage={first ? stageOf(getLive().state.cards[item.id]?.reps ?? 0) : "type"} progress={[at, queue.length]} onDone={done} />;
}

const gradeOf = (v: Verdict): Grade => (!v.ok ? "again" : v.note ? "hard" : "good");
function Buttons({ verdict, onDone }: { verdict: Verdict; onDone: (g: Grade) => void }) {
  return <div class="foot">{verdict.ok && !verdict.note && <Button quiet onClick={() => onDone("easy")}>Too easy</Button>}<Button forward autofocus onClick={() => onDone(gradeOf(verdict))}>Next word</Button></div>;
}

const tell = (v: Verdict, answer: string) => announce(`${v.ok ? "Right" : "Not yet"}. ${answer}`);

function Card({ id, item, stage, progress, onDone }: { id: number; item: string; stage: Stage; progress: [number, number]; onDone: (g: Grade) => void }) {
  const w = wordById.get(item);
  const { text, verdict, setText, settle } = useAnswer(id);
  const options = useMemo(() => (w && stage === "choose" ? meanings(w, WORDS) : []), [id]);
  if (!w) return <MistakeGap id={id} card={getLive().state.mistakes[item]} progress={progress} onDone={onDone} />;

  const answer = (v: Verdict, said?: string) => { settle(v, said); tell(v, `${w.de}, ${w.en}`); };
  const check = () => { if (text.trim() && !verdict) answer(checkAnswer(text, stage === "sentence" ? [w.gap] : acceptedForms(w))); };
  const big = <div lang="de"><FitWord as="h2" text={w.gender ? w.bare : w.de} /></div>;
  const hint = stage === "choose" ? "What does it mean?" : stage === "sentence" ? w.sentenceEn : w.kind === "noun" ? "Type the German word with der, die or das." : "Type the German word.";
  return (
    <Session title="Words" done={progress[0]} total={progress[1]} onClose={() => go("today")}>
      <section class={`card word-card ${verdict ? w.gender ?? "plain" : ""}`}>
        <div key={id} class="appear">
          <Swap on={!!verdict} front={<p class="hint">{hint}</p>} back={verdict?.ok && <p class="result">{verdict.note ? NOTE[verdict.note] : "Right"} <Check size={28} /></p>} />
          <div>
            {w.gender && <Articles it={verdict && w.gender} />}
            {stage === "choose" ? big
              : stage === "type" ? <Swap on={!!verdict} front={<h2 class="english">{w.en}</h2>} back={big} />
              : <Gap before={w.before} after={w.after} answer={w.gap} ok={verdict?.ok} />}
          </div>
        </div>
      </section>
      <div key={`${id}${!!verdict}`} class="below appear">{verdict ? <>
        {!verdict.ok && <p class="card black tuck">{verdict.note ? NOTE[verdict.note] : "Not yet."}{stage !== "choose" && text.trim() && <> You wrote: <q lang="de">{text}</q></>}</p>}
        <div class="about">
          <p class="meaning">{stage === "sentence" && <><span lang="de">{w.de}</span><br /></>}{w.en}</p>
          {w.extra && <p class="forms">{w.kind === "noun" && "Plural: "}<span lang="de">{w.extra}</span></p>}
          <ArticleRule word={w} />
          {stage !== "sentence" && <p class="sentence" lang="de">{w.before}<b>{w.gap}</b>{w.after}</p>}
          <p class="small">{w.sentenceEn}</p>
          <p class="tools"><Hear text={`${w.de}. ${w.before}${w.gap}${w.after}`} /><Report id={w.id} /></p>
        </div>
        <Buttons verdict={verdict} onDone={onDone} />
      </> : stage === "choose" ? <Options>{options.map((o) => <Option key={o} text={o} onClick={() => answer({ ok: o === w.en, note: null }, o)} />)}</Options>
        : <TypeIt text={text} setText={setText} check={check} skip={() => answer({ ok: false, note: null })} />}</div>
    </Session>
  );
}

const TypeIt = ({ text, setText, check, skip }: { text: string; setText: (t: string) => void; check: () => void; skip: () => void }) => <>
  <AnswerField value={text} onInput={setText} onEnter={check} label="Your answer in German" />
  <div class="foot"><Button quiet onClick={skip}>I don’t know</Button><Button disabled={!text.trim()} onClick={check}>Check</Button></div>
</>;

function MistakeGap({ id, card: c, progress, onDone }: { id: number; card: MistakeCard; progress: [number, number]; onDone: (g: Grade) => void }) {
  const { text, verdict, setText, settle } = useAnswer(id);
  const answer = (v: Verdict) => { settle(v); tell(v, c.answer); };
  const check = () => { if (text.trim() && !verdict) answer(checkAnswer(text, [c.answer])); };
  return (
    <Session title="From your text" done={progress[0]} total={progress[1]} onClose={() => go("today")}>
      <section key={id} class="ask appear">
        <Gap before={c.before} after={c.after} answer={c.answer} ok={verdict?.ok} />
        <p class={`hint ${verdict ? "off" : ""}`}>You got this wrong in an email. What belongs in the gap?</p>
      </section>
      <div key={`${id}${!!verdict}`} class="below appear">{verdict
        ? <><Outcome ok={verdict.ok} note={verdict.note ? NOTE[verdict.note] : undefined} wrote={text.trim()} answer={c.answer} why={c.reason} /><Buttons verdict={verdict} onDone={onDone} /></>
        : <TypeIt text={text} setText={setText} check={check} skip={() => answer({ ok: false, note: null })} />}</div>
    </Session>
  );
}
