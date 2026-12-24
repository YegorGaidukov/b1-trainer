import { useMemo, useState } from "preact/hooks";
import { FORM_ORDER, formOf } from "../content/forms";
import type { Verdict } from "../lib/answer";
import { checkVerbForm, formQueue, formsIn, moreForms, personOfCard, TENSE_NAME, type Person } from "../lib/forms";
import type { Given } from "../lib/journal";
import { tr } from "../lib/lang";
import { newCard, review } from "../lib/srs";
import type { Grade } from "../lib/types";
import { t } from "../text";
import { Practice } from "./Practice";
import { announce, Button, Check, FitWord, Gap, Hear, Report, Session, Swap, useAnswer } from "./parts";
import { getLive, go, note, update, useLive } from "./store";
import { Buttons, TypeIt } from "./Words";

/** Today's drill first. After that there is always another round. */
const nextRound = () => {
  const s = getLive().state, now = new Date(), plan = formQueue(s, FORM_ORDER, now);
  return plan.length ? plan : moreForms(s, FORM_ORDER, now);
};

export function Tenses() {
  const [queue, setQueue] = useState(nextRound);
  const [at, setAt] = useState(0);
  const [right, setRight] = useState(0);
  const total = useMemo(() => new Set(queue.map((q) => q.id)).size, [queue]);
  const item = queue[at], x = t().tenses;

  const again = item ? [] : nextRound();
  if (!item) return (
    <Session title={x.title} onClose={() => go("today")}>
      <section class="card lilac end"><FitWord as="h2" text={queue.length ? "Geschafft" : "Alles klar"} />
        <p class="lead">{queue.length ? x.end(right, total) : x.none}</p></section>
      <div class="foot">{again.length > 0 ? <>
        <Button quiet onClick={() => go("today")}>{t().today.title}</Button>
        <Button forward onClick={() => { setQueue(again); setAt(0); setRight(0); window.scrollTo(0, 0); }}>{t().words.more}</Button>
      </> : <Button onClick={() => go("today")}>{t().backToToday}</Button>}</div>
    </Session>
  );

  const first = queue.findIndex((q) => q.id === item.id) === at;
  const reps = getLive().state.cards[item.id]?.reps ?? 0;
  // A repeat asks the same person again. Its first answer has already been counted.
  const { verb, tense } = formOf(item.id), person = personOfCard(verb, tense, first ? reps : reps - 1);
  const done = (grade: Grade, given: Given) => {
    note({ k: "form", card: item.id, person, grade, fresh: item.isNew, first, ...given });
    // Only the first answer of a session counts for the plan. Repeats are practice.
    if (first) update((s) => { const now = new Date(); s.cards[item.id] = review(s.cards[item.id] ?? newCard(now), grade, now, s.settings.examDate); });
    // At most three tries a day. After that the form waits for tomorrow.
    if (grade === "again" && queue.filter((q) => q.id === item.id).length < 3) setQueue((q) => [...q, { id: item.id, isNew: false }]);
    if (grade !== "again" && first) setRight((n) => n + 1);
    setAt((n) => n + 1);
    window.scrollTo(0, 0);
  };
  return <Card id={at} item={item.id} person={person} progress={[at, queue.length]} onDone={done} />;
}

function Card({ id, item, person, progress, onDone }: { id: number; item: string; person: Person; progress: [number, number]; onDone: (g: Grade, given: Given) => void }) {
  const { verb, tense } = formOf(item), x = t().tenses;
  const forms = formsIn(verb, tense), form = forms[person];
  const { text, verdict, given, setText, settle } = useAnswer(id), { apiKey } = useLive();
  const answer = (v: Verdict, skipped?: boolean) => { settle(v, undefined, skipped); announce(`${v.ok ? t().right : t().notYet}. ${person} ${form}`); };
  const check = () => { if (text.trim() && !verdict) answer(checkVerbForm(verb, tense, person, text)); };
  const rows = [["ich", forms.ich], ["du", forms.du], ["er, sie, es", forms.er], ["wir", forms.wir], ["ihr", forms.ihr], ["sie, Sie", forms.wir]];
  const remark = verdict?.note && t().grammar.note[verdict.note];
  const about = verdict && (
    <div class="about">
      <p class="meaning"><span lang="de">{verb.de}, {TENSE_NAME[tense]}</span></p>
      <dl class={`persons${form.includes(" ") ? "" : " short"}`} lang="de">{rows.map(([who, f]) => <div key={who} class={who.split(", ")[0] === person ? "it" : undefined}><dt>{who}</dt><dd>{f}</dd></div>)}</dl>
      <p>{x.about[tense]}</p>
      <p class="tools"><Hear text={`${person} ${form}`} /><Report id={item} /></p>
    </div>
  );
  return (
    <Session title={x.title} done={progress[0]} total={progress[1]} onClose={() => go("today")}>
      <section class={`card word-card ${verdict ? "plain" : ""}`}>
        <div key={id} class="appear">
          <Swap on={!!verdict} front={<p class="hint"><b lang="de">{verb.de}</b>: {tr(verb.meaning)}<br /><b lang="de">{TENSE_NAME[tense]}</b></p>}
            back={verdict?.ok && <p class="result">{remark || t().right} <Check size={28} /></p>} />
          <Gap before={`${person} `} after="" answer={form} ok={verdict?.ok} />
        </div>
      </section>
      <div key={`${id}${!!verdict}`} class="below appear">{verdict ? <>
        {!verdict.ok && <p class="card black tuck">{remark || `${t().notYet}.`}{text.trim() && <> {t().youWrote} <q lang="de">{text}</q></>}</p>}
        {!verdict.ok && apiKey ? <Practice card={item} verb={verb} tense={tense} person={person} form={form} onDone={() => onDone("again", given!)}>{about}</Practice>
          : <>{about}<Buttons verdict={verdict} next={t().next} onDone={(g) => onDone(g, given!)} /></>}
      </> : <TypeIt text={text} setText={setText} check={check} skip={() => answer({ ok: false, note: null }, true)} />}</div>
    </Session>
  );
}
