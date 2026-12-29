import { useMemo, useState } from "preact/hooks";
import { CARD_ORDER, isUse, USES, WORDS } from "../content";
import { checkAnswer, gradeOf, type Verdict } from "../lib/answer";
import { wordAsk } from "../lib/examples";
import { hookOf } from "../lib/hooks";
import { cardWord } from "../lib/marks";
import { checkMeaning } from "../lib/meaning";
import { moreWords, repeatOf, stageOf, useStageOf, wordQueue, type Stage } from "../lib/plan";
import { answered, isFirst, keepRound, startRound } from "../lib/round";
import { checkForm, checkWord, formsOf, isIrregular, meanings, personOf, verbOf } from "../lib/practice";
import { newCard, review } from "../lib/srs";
import { openWords } from "../lib/today";
import { canType, fieldsOf } from "../lib/typing";
import type { Given } from "../lib/journal";
import type { Grade, MistakeCard } from "../lib/types";
import { whole } from "./lines";
import { announce, ArticleRule, Articles, Button, Check, FitWord, Gap, Gaps, Hear, Option, Options, Outcome, Report, Session, Swap, TypeIt, useAnswer } from "./parts";
import { getLang, tr } from "../lib/lang";
import { t } from "../text";
import { Practice } from "./Practice";
import { HookCard } from "./Hook";
import { getLive, go, log, note, update, useLive } from "./store";

/** Today's plan first. After that there is always another round. */
const nextRound = () => {
  const { state: s, today } = getLive(), now = new Date(), plan = wordQueue(s, CARD_ORDER, now);
  return startRound(plan.length ? plan : moreWords(s, CARD_ORDER, now), today, !plan.length);
};

export function Words() {
  const [round, setRound] = useState(() => openWords(getLive().state, getLive().today) ?? nextRound());
  const { queue, at, right } = round;
  const total = useMemo(() => new Set(queue.map((q) => q.id)).size, [queue]);
  const item = queue[at];

  const again = item ? null : nextRound();
  if (!item) return (
    <Session title={t().words.title} onClose={() => go("today")}>
      <section class="card topic end"><FitWord as="h2" text={queue.length ? "Geschafft" : "Alles klar"} />
        <p class="lead">{queue.length ? t().words.end(right, total) : t().words.none}</p></section>
      <div class="foot">{again?.queue.length ? <>
        <Button quiet onClick={() => go("today")}>{t().today.title}</Button>
        <Button forward onClick={() => { setRound(again); window.scrollTo(0, 0); }}>{t().words.more}</Button>
      </> : <Button onClick={() => go("today")}>{t().backToToday}</Button>}</div>
    </Session>
  );

  const first = isFirst(round);
  const done = (grade: Grade, given: Given) => {
    note({ k: "word", card: item.id, stage: w ? stage : "mistake", grade, fresh: item.isNew, first, ...given });
    const next = answered(round, grade);
    update((s) => {
      keepRound(s, "words", next);
      if (!first) return;
      const now = new Date();
      s.cards[item.id] = review(s.cards[item.id] ?? newCard(now), grade, now, s.settings.examDate);
      log(s, { words: 1, newWords: item.isNew ? 1 : 0 });
    });
    setRound(next);
    window.scrollTo(0, 0);
  };
  // No key: the card stays on the screen and only what is on it changes.
  const w = cardWord(getLive().state, item.id), reps = getLive().state.cards[item.id]?.reps ?? 0;
  // A repeat asks the same form or translation again. Its first answer has already been counted.
  const stage = w && isUse(item.id) ? useStageOf(first ? reps : reps - 1, isIrregular(w)) : first ? stageOf(reps) : repeatOf(reps);
  return <Card id={at} item={item.id} stage={stage} progress={[at, queue.length]} onDone={done} />;
}

/** `plain`: without "Too easy", because the answer does not show enough for that. `fits`: the learner says that an answer is right after all. `hinted`: the hint was opened. */
export function Buttons({ verdict, plain, next = t().words.next, fits, hinted, onDone }: { verdict: Verdict; plain?: boolean; hinted?: boolean; next?: string; fits?: () => void; onDone: (g: Grade) => void }) {
  return <div class="foot">{fits && <Button quiet onClick={fits}>{t().words.fits}</Button>}{verdict.ok && !verdict.note && !plain && !hinted && <Button quiet onClick={() => onDone("easy")}>{t().words.easy}</Button>}<Button forward focused onClick={() => onDone(gradeOf(verdict, hinted))}>{next}</Button></div>;
}

const tell = (v: Verdict, answer: string) => announce(`${v.ok ? t().right : t().notYet}. ${answer}`);

function Card({ id, item, stage, progress, onDone }: { id: number; item: string; stage: Stage; progress: [number, number]; onDone: (g: Grade, given: Given) => void }) {
  const w = cardWord(getLive().state, item);
  const { text, verdict, given, setText, settle } = useAnswer(id), { apiKey } = useLive();
  const options = useMemo(() => (w && stage === "choose" ? meanings(w, WORDS) : []), [id]);
  // The hint is spent with the first look, also when it is closed again. Both are over with the next question.
  const [peek, setPeek] = useState({ id, open: false }), hinted = peek.id === id, [writing, setWriting] = useState<number | null>(null);
  if (!w) return <MistakeGap id={id} card={getLive().state.mistakes[item]} progress={progress} onDone={onDone} />;

  // The sentence or form with the gap to fill. Choosing and typing have none.
  const own = { before: w.before, gap: w.gap, after: w.after, meaning: w.sentenceMeaning };
  const form = (gap: string) => ({ before: `${personOf(w)} `, gap, after: "", meaning: null });
  const asked = stage === "sentence" ? own : stage === "use" ? USES.get(w.id)! : stage === "perfect" ? form(formsOf(w).perfect) : stage === "past" ? form(formsOf(w).past) : null;
  // "hat" and the rest, "beworben" or "sich beworben": a gap and a field for each.
  const [helper, participle] = fieldsOf(formsOf(w).perfect ?? "", true);
  const example = stage === "use" ? USES.get(w.id)! : own;

  const answer = (v: Verdict, said?: string, skipped?: boolean) => { settle(v, said, skipped); tell(v, `${w.de}, ${tr(w.meaning)}`); };
  const check = () => { if (text.trim() && !verdict) answer(stage === "translate" ? checkMeaning(w, text, WORDS) : asked ? stage === "use" || stage === "sentence" ? checkAnswer(text, [asked.gap]) : checkForm(w, asked.gap, text) : checkWord(w, text)); };
  const big = <div lang="de"><FitWord as="h2" text={w.gender ? w.bare : w.de} /></div>;
  // Only the German word is shown, and what it means is asked.
  const german = stage === "choose" || stage === "translate";
  // The second card of a verb asks for its forms, and a hook leads only to the word.
  const written = stage === "type" || stage === "sentence", hook = written ? hookOf(getLive().state, w.id) : null;
  const toggle = () => { const open = !hinted || !peek.open; setPeek({ id, open }); if (open) announce(hook!.text.replaceAll("*", "")); };
  const finish = (g: Grade) => onDone(g, hinted ? { ...given!, hint: true } : given!);
  const hint = german ? t().whatMeans : stage === "sentence" ? tr(w.sentenceMeaning)
    : stage === "use" ? <><b lang="de">{verbOf(w)}</b><br />{tr(example.meaning)}</>
    : asked ? <><b lang="de">{verbOf(w)}</b><br /><span lang="de">{stage === "perfect" ? "Perfekt" : "Präteritum"}</span></>
    : null;
  const about = (
    <div class="about">
      <p class="meaning">{asked && <><span lang="de">{w.de}</span><br /></>}{tr(w.meaning)}</p>
      {w.extra && <p class="forms">{w.kind === "noun" && `${t().words.plural} `}<span lang="de">{w.extra}</span></p>}
      <ArticleRule word={w} />
      {!asked?.meaning && <p class="sentence" lang="de">{whole(example.before)}<b>{example.gap}</b>{whole(example.after)}</p>}
      <p class="small">{whole(tr(example.meaning))}</p>
      <p class="tools"><Hear text={`${w.de}. ${example.before}${example.gap}${example.after}`} />{!item.startsWith("o:") && <Report id={item} />}</p>
    </div>
  );
  // Only after German was typed. A chosen meaning is mostly a guess about a new word, and typing the German form does not help to understand it.
  const practise = verdict && !verdict.ok && !german && apiKey;
  // A good translation can be missing in the list. That must not cost the learner anything.
  const fits = stage === "translate" && verdict && !verdict.ok && !given!.skipped ? () => onDone("good", { ...given!, ok: true, own: true }) : undefined;
  return (
    <Session title={t().words.title} done={progress[0]} total={progress[1]} onClose={() => go("today")}>
      <section class={`card word-card ${verdict ? w.gender ?? "plain" : ""}`}>
        <div key={id} class="appear">
          <Swap on={!!verdict} front={<p class="hint">{hint}</p>} back={verdict?.ok && <p class="result">{verdict.note ? t().words.note[verdict.note] : hinted ? t().words.hinted : t().right} <Check size={28} /></p>} />
          <div>
            {w.gender && <Articles it={verdict && w.gender} />}
            {german ? big
              : stage === "type" ? <Swap on={!!verdict} front={<div class="prompt"><FitWord as="h2" text={tr(w.meaning)} /></div>} back={big} />
              : stage === "perfect" ? <Gaps parts={[asked!.before, helper, " ", participle, ""]} ok={verdict?.ok} />
              : <Gap before={asked!.before} after={asked!.after} answer={asked!.gap} ok={verdict?.ok} />}
          </div>
        </div>
      </section>
      <div key={`${id}${!!verdict}`} class="below appear">{verdict ? <>
        <HookCard id={w.id} none={isUse(item)} edit={written && !verdict.ok && getLang() === "ru"} writing={writing === id} onWriting={(on) => setWriting(on ? id : null)} above={!verdict.ok && <p class="card black tuck">{verdict.note ? t().words.note[verdict.note] : `${t().notYet}.`}{stage !== "choose" && text.trim() && <> {t().youWrote} <q lang={german ? undefined : "de"}>{text}</q></>}</p>} />
        {practise ? <Practice card={item} ask={wordAsk(w, asked, stage === "perfect" || stage === "past")} paused={writing === id} onDone={() => finish("again")}>{about}</Practice>
          : <>{about}<Buttons verdict={verdict} plain={german && w.kind === "noun"} fits={fits} hinted={hinted} onDone={finish} /></>}
      </> : stage === "choose" ? <Options>{options.map((o) => <Option key={o} text={o} onClick={() => answer({ ok: o === tr(w.meaning), note: null }, o)} />)}</Options>
        : <TypeIt text={text} setText={setText} check={check} two={stage === "perfect"} translation={stage === "translate"} hint={hook ? { text: hook.text, open: hinted && peek.open, onToggle: toggle } : undefined} skip={() => answer({ ok: false, note: null }, undefined, true)} />}</div>
    </Session>
  );
}

function MistakeGap({ id, card: c, progress, onDone }: { id: number; card: MistakeCard; progress: [number, number]; onDone: (g: Grade, given: Given) => void }) {
  const { text, verdict, given, setText, settle } = useAnswer(id);
  const answer = (v: Verdict, skipped?: boolean) => { settle(v, undefined, skipped); tell(v, c.answer); };
  const check = () => { if (text.trim() && !verdict) answer(checkAnswer(text, [c.answer])); };
  return (
    <Session title={t().words.fromText} done={progress[0]} total={progress[1]} onClose={() => go("today")}>
      <section key={id} class="ask appear">
        <Gap before={c.before} after={c.after} answer={c.answer} ok={verdict?.ok} />
        <p class={`hint ${verdict ? "off" : ""}`}>{t().words.fromTextAsk}</p>
      </section>
      <div key={`${id}${!!verdict}`} class="below appear">{verdict
        ? <><Outcome ok={verdict.ok} note={verdict.note ? t().words.note[verdict.note] : undefined} wrote={text.trim()} answer={c.answer} why={c.reason} /><Buttons verdict={verdict} onDone={(g) => onDone(g, given!)} /></>
        : <TypeIt text={text} setText={setText} check={check} skip={() => answer({ ok: false, note: null }, true)} signs phone={!canType(c.answer)} />}</div>
    </Session>
  );
}
