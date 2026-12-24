import { useEffect, useRef, useState } from "preact/hooks";
import { SETS } from "../content/reading";
import { tr } from "../lib/lang";
import { emptyTry, GOAL, itemsOf, mark, PART_POINTS, partKey, PARTS, score, type PartNo, type PartRef } from "../lib/reading";
import { t } from "../text";
import { announce, Button, Check, FitWord, Marked, Report, Session } from "./parts";
import { explainMarked, getLive, go, log, note, update, useLive } from "./store";

/** What the exam sheet says. Always in German, because that is how the learner will meet it. */
const TASK: Record<PartNo, string> = {
  1: "Finden Sie für jeden Text die passende Überschrift. Sie können jede Überschrift nur einmal benutzen.",
  2: "Lesen Sie den Text und die Aufgaben 6 bis 10. Welche Lösung (a, b oder c) ist jeweils richtig?",
  3: "Finden Sie für jede Situation die passende Anzeige. Sie können jede Anzeige nur einmal benutzen. Wenn Sie keine Anzeige finden, markieren Sie ein x.",
};

/** 12.5 is written with a comma in Russian. */
export const pointsText = (n: number) => n.toLocaleString(getLive().state.settings.lang === "ru" ? "ru" : "en");

/** The key starts the screen afresh when another part is opened while the last one is still sliding away. */
export function ReadingPart() {
  const ref = useLive().part!;
  return <Part key={partKey(ref)} of={ref} />;
}

/** One part of a reading set as in the exam. Nothing is right or wrong before the end, and every answer can be changed until then. */
function Part({ of: ref }: { of: PartRef }) {
  const { state } = useLive();
  const { part } = ref, key = partKey(ref), set = SETS.find((s) => s.id === ref.set)!;
  const items = itemsOf(set, part), { first, minutes, letters } = PARTS[part];
  const mine = state.readingParts?.[key] ?? emptyTry();
  const [at, setAt] = useState(() => { const open = items.findIndex((_, i) => !mine.given[i]); return Math.max(0, open); });

  // The clock stands still while the app is in the background, and what it shows survives closing the app.
  const seconds = useRef(mine.seconds), [min, setMin] = useState(Math.floor(mine.seconds / 60));
  const keep = () => update((s) => { const x = s.readingParts?.[key]; if (x && !x.done) x.seconds = seconds.current; });
  useEffect(() => {
    if (mine.done) return;
    const timer = setInterval(() => { if (!document.hidden) { seconds.current++; setMin(Math.floor(seconds.current / 60)); } }, 1000);
    const hide = () => { if (document.hidden) keep(); };
    document.addEventListener("visibilitychange", hide);
    return () => { clearInterval(timer); document.removeEventListener("visibilitychange", hide); };
  }, [mine.done]);

  const close = () => { keep(); go("reading"); };
  const pick = (item: number, letter: string) => update((s) => {
    const x = ((s.readingParts ??= {})[key] ??= emptyTry());
    x.given = mark(x.given, item, letter, part); x.seconds = seconds.current;
  });
  const show = (i: number) => { setAt(i); window.scrollTo(0, 0); };
  const finish = () => {
    const { right, points } = score(items, mine.given, part), s = seconds.current;
    note({ k: "reading", set: ref.set, part, points, of: PART_POINTS, s, items: items.map((x, i) => ({ n: first + i, said: mine.given[i] ?? "", answer: x.answer })) });
    update((d) => {
      const x = ((d.readingParts ??= {})[key] ??= emptyTry());
      x.done = true; x.seconds = s; x.results.push({ at: Date.now(), points, seconds: s });
      log(d, { reading: 1 });
    });
    announce(t().reading.result(right, items.length, Math.max(1, Math.round(s / 60))));
    window.scrollTo(0, 0);
    void explainMarked(true);
  };
  const again = () => { seconds.current = 0; setMin(0); setAt(0); update((s) => { const x = s.readingParts![key]; x.given = {}; x.seconds = 0; x.asked = 0; x.done = false; }); window.scrollTo(0, 0); };

  const x = t().reading, title = `Teil ${part}`;
  const optionText = (item: number, letter: string | undefined) => !letter ? x.nothing
    : letter === "x" ? <>x, {x.noAd}</>
    : <>{letter}, <span lang="de">{part === 1 ? set.headings[letters.indexOf(letter)] : part === 2 ? set.article.questions[item].options[letters.indexOf(letter)] : set.ads[letters.indexOf(letter)].title}</span></>;

  const article = <div class="text" lang="de">{set.article.paragraphs.map((p) => <p key={p}>{p}</p>)}</div>;

  if (mine.done) {
    const { right, points } = score(items, mine.given, part);
    return (
      <Session title={title} lang="de" sub={x.set(ref.set)} onClose={close}>
        <article class="read">
          <div class="card topic"><FitWord as="h2" text={x.points(pointsText(points))} /><p class="lead">{x.result(right, items.length, Math.max(1, Math.round(mine.seconds / 60)))}</p>{points < GOAL && <p>{x.goal}</p>}{!!mine.asked && <p>{x.asked(mine.asked)}</p>}</div>
          {part === 2 && <details><summary>{x.readAgain}</summary>{article}</details>}
          <div class="review">{items.map((item, i) => {
            const ok = mine.given[i] === item.answer, ad = part === 3 && item.answer !== "x" ? set.ads[letters.indexOf(item.answer)] : null;
            return <details key={i} open={!ok}>
              <summary><span>{x.item[part]} {first + i}</span><span class="verdict">{ok ? <>{t().right} <Check size={20} /></> : t().notYet}</span></summary>
              <p class={part === 1 ? "" : "lead"} lang="de">{item.text}{part === 2 && " …"}</p>
              {!ok && <p>{x.yours} {optionText(i, mine.given[i])}</p>}
              <p><b>{x.correct} {optionText(i, item.answer)}</b></p>
              {ad && <p class="small" lang="de">{ad.text}</p>}
              <p><Marked text={tr(item.why)} /></p>
              <Report id={`reading:${key}:${first + i}`} />
            </details>;
          })}</div>
        </article>
        <div class="foot"><Button quiet onClick={again}>{x.again}</Button><Button onClick={close}>{x.back}</Button></div>
      </Session>
    );
  }

  const marks = state.marked?.places.filter((p) => p.from === `part:${key}`).length ?? 0;
  const time = x.time(min, minutes), count = marks > 0 && x.marked(marks), open = items.filter((_, i) => !mine.given[i]).length;
  if (part === 2) return (
    <Session title={title} lang="de" sub={time} count={count} onClose={close}>
      <article class="read part">
        <p class="small" lang="de">{TASK[2]}</p>
        <div><h2 lang="de">{set.article.title}</h2><p class="lead" lang="de">{set.article.sub}</p></div>
        {article}
        <div class="card topic options questions">{items.map((q, i) => <fieldset key={i} lang="de">
          <legend><span class="no">{first + i}</span> {q.text}</legend>
          <div class="pick">{set.article.questions[i].options.map((o, k) => <label key={o}>
            <input type="radio" name={`q${i}`} checked={mine.given[i] === letters[k]} onChange={() => pick(i, letters[k])} /><span class="letter-of">{letters[k]}</span><span>{o}</span>
          </label>)}</div>
        </fieldset>)}</div>
      </article>
      <div class="foot"><Button onClick={finish}>{x.finish(open)}</Button></div>
    </Session>
  );

  const item = items[at], last = at === items.length - 1;
  const choices = part === 1 ? set.headings.map((h) => ({ title: h, text: "" })) : [...set.ads, { title: x.noAd, text: "" }];
  const pinned = part === 3 && <p class="lead" lang="de"><span class="no">{first + at}</span> {item.text}</p>;
  return (
    <Session title={title} lang="de" sub={time} count={count} pinned={pinned} onClose={close}>
      <article class="read part">
        <p class="small" lang="de">{TASK[part]}</p>
        {part === 1 && <div key={at} class="text appear" lang="de"><p><span class="no">{first + at}</span> {item.text}</p></div>}
        <div class="card topic options"><div class="pick" role="radiogroup" aria-label={`${x.item[part]} ${first + at}`}>{choices.map((c, k) => {
          const letter = letters[k], other = letter === "x" ? undefined : Object.keys(mine.given).find((n) => n !== String(at) && mine.given[n] === letter);
          return <label key={letter}>
            <input type="radio" name={`i${at}`} checked={mine.given[at] === letter} onChange={() => pick(at, letter)} />
            <span class="letter-of">{letter}</span>
            <span><span lang={letter === "x" ? undefined : "de"}>{c.title}</span>{c.text && <span class="ad" lang="de">{c.text}</span>}</span>
            {other !== undefined && <span class="used">{x.usedFor(first + Number(other))}</span>}
          </label>;
        })}</div></div>
      </article>
      <div class="foot steps">
        <div class="numbers">{items.map((_, i) => <button type="button" key={i} class={mine.given[i] ? "given" : ""} aria-current={i === at} aria-label={`${x.item[part]} ${first + i}${mine.given[i] ? `, ${x.answered}` : ""}`} onClick={() => show(i)}>{first + i}</button>)}</div>
        {last ? <Button onClick={finish}>{x.finish(open)}</Button> : <Button forward onClick={() => show(at + 1)}>{x.next[part]}</Button>}
      </div>
    </Session>
  );
}
