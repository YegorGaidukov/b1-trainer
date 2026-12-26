import { useMemo, useState } from "preact/hooks";
import { FORM_ORDER, formOf } from "../content/forms";
import type { Verdict } from "../lib/answer";
import { verbAsk } from "../lib/examples";
import { checkVerbForm, formQueue, formsIn, gapsOnly, isHalf, moreForms, personOfCard, sentenceOf, takeTurn, TENSE_NAME, turnOf, withLooks, type Person } from "../lib/forms";
import type { Given } from "../lib/journal";
import { tr } from "../lib/lang";
import { answered, isFirst, keepRound, looked, openRound, startRound } from "../lib/round";
import { slipOf } from "../lib/slips";
import { newCard, review } from "../lib/srs";
import type { Grade, Round, State } from "../lib/types";
import { t } from "../text";
import { Practice } from "./Practice";
import { announce, Button, Check, FitWord, Gaps, Hear, Report, Session, SlipText, Swap, TypeIt, useAnswer } from "./parts";
import { getLive, go, note, update, useLive } from "./store";
import { Buttons } from "./Words";

const FORMS = new Set(FORM_ORDER);
/** The round that was left halfway today. */
export const openForms = (s: State, today: string) => openRound(s, "tenses", today, (id) => FORMS.has(id));
/** Today's drill first. After that there is always another round. */
const nextRound = () => {
  const { state: s, today } = getLive(), now = new Date(), plan = formQueue(s, FORM_ORDER, now);
  return startRound(withLooks(plan.length ? plan : moreForms(s, FORM_ORDER, now)), today, !plan.length);
};

export function Tenses() {
  const [round, setRound] = useState(() => openForms(getLive().state, getLive().today) ?? nextRound());
  const { queue, at, right } = round;
  const total = useMemo(() => new Set(queue.map((q) => q.id)).size, [queue]);
  const item = queue[at], x = t().tenses;

  const again = item ? null : nextRound();
  if (!item) return (
    <Session title={x.title} onClose={() => go("today")}>
      <section class="card topic end"><FitWord as="h2" text={queue.length ? "Geschafft" : "Alles klar"} />
        <p class="lead">{queue.length ? x.end(right, total) : x.none}</p></section>
      <div class="foot">{again?.queue.length ? <>
        <Button quiet onClick={() => go("today")}>{t().today.title}</Button>
        <Button forward onClick={() => { setRound(again); window.scrollTo(0, 0); }}>{t().words.more}</Button>
      </> : <Button onClick={() => go("today")}>{t().backToToday}</Button>}</div>
    </Session>
  );

  const first = isFirst(round);
  const { verb, tense } = formOf(item.id), person = personOfCard(verb, tense, turnOf(getLive().state, item.id));
  const onward = (next: Round) => { setRound(next); window.scrollTo(0, 0); };
  const done = (grade: Grade, given: Given) => {
    note({ k: "form", card: item.id, person, grade, fresh: item.isNew, first, ...given });
    const next = answered(round, grade);
    update((s) => {
      keepRound(s, "tenses", next);
      if (!first) return;
      const now = new Date();
      takeTurn(s, item.id, given.ok);
      s.cards[item.id] = review(s.cards[item.id] ?? newCard(now), grade, now, s.settings.examDate);
    });
    onward(next);
  };
  return <Card id={at} item={item.id} look={item.look} onLooked={() => onward(looked(round))} person={person} progress={[at, queue.length]} onDone={done} />;
}

/** `look`: the form is new and only shown. It is asked a little later. */
function Card({ id, item, look, person, progress, onLooked, onDone }: { id: number; item: string; look?: boolean; person: Person; progress: [number, number]; onLooked: () => void; onDone: (g: Grade, given: Given) => void }) {
  const { verb, tense } = formOf(item), x = t().tenses;
  const forms = formsIn(verb, tense), form = forms[person], parts = sentenceOf(verb, tense, person), sentence = parts.join("");
  const { text, verdict, given, setText, settle } = useAnswer(id), { apiKey } = useLive();
  // The question that was answered with one word for two gaps. The next answer counts.
  const [half, setHalf] = useState(-1);
  const slip = verdict && !verdict.ok && !given?.skipped ? slipOf(gapsOnly(verb, tense, person, text), [form], person) : null;
  const answer = (v: Verdict, skipped?: boolean) => { settle(v, undefined, skipped); announce(`${v.ok ? t().right : t().notYet}. ${sentence}`); };
  const check = () => {
    if (!text.trim() || verdict) return;
    if (half !== id && isHalf(verb, tense, person, text)) return setHalf(id);
    const v = checkVerbForm(verb, tense, person, text);
    answer({ ...v, slip: v.ok ? undefined : slipOf(gapsOnly(verb, tense, person, text), [form], person)?.kind });
  };
  const rows = [["ich", forms.ich], ["du", forms.du], ["er, sie, es", forms.er], ["wir", forms.wir], ["ihr", forms.ihr], ["sie, Sie", forms.wir]];
  const remark = verdict?.note && t().grammar.note[verdict.note], shown = look || !!verdict;
  const hint = <p class="hint"><b lang="de">{verb.de}</b>: {tr(verb.meaning)}<br /><b lang="de">{TENSE_NAME[tense]}</b>{!look && parts.length > 3 && `, ${x.two}`}</p>;
  const about = shown && (
    <div class="about">
      <p class="meaning"><span lang="de">{verb.de}, {TENSE_NAME[tense]}</span></p>
      <dl class={`persons${form.includes(" ") ? "" : " short"}`} lang="de">{rows.map(([who, f]) => <div key={who} class={who.split(", ")[0] === person ? "it" : undefined}><dt>{who}</dt><dd>{f}</dd></div>)}</dl>
      <p>{x.about[tense]}</p>
      <p class="tools"><Hear text={sentence} /><Report id={item} /></p>
    </div>
  );
  return (
    <Session title={x.title} done={progress[0]} total={progress[1]} onClose={() => go("today")}>
      <section class={`card word-card ${shown ? "plain" : ""}`}>
        <div key={id} class="appear">
          {look ? <p class="hint">{x.isNew}</p>
            : <Swap on={!!verdict} front={hint} back={verdict?.ok && <p class="result">{remark || t().right} <Check size={28} /></p>} />}
          <Gaps parts={parts} ok={look || verdict?.ok} />
        </div>
      </section>
      <div key={`${id}${!!verdict}`} class="below appear">{look ? <>{about}<div class="foot"><Button forward focused onClick={onLooked}>{t().next}</Button></div></>
        : verdict ? <>
          {!verdict.ok && <div class="card black tuck"><p>{remark || `${t().notYet}.`}{text.trim() && <> {t().youWrote} <q lang="de">{text}</q></>}</p>{slip && <p><SlipText slip={slip} /></p>}</div>}
          {!verdict.ok && apiKey ? <Practice card={item} ask={verbAsk(verb, tense, person, form)} onDone={() => onDone("again", given!)}>{about}</Practice>
            : <>{about}<Buttons verdict={verdict} next={t().next} onDone={(g) => onDone(g, given!)} /></>}
        </> : <TypeIt text={text} setText={setText} check={check} nudge={half === id && x.half} skip={() => answer({ ok: false, note: null }, true)} />}</div>
    </Session>
  );
}
