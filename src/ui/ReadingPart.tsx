import { useRef, useState } from "preact/hooks";
import { SETS } from "../content/reading";
import { tr } from "../lib/lang";
import { goalOf, itemsOf, partKey, PARTS, type PartRef, type ReadingNo } from "../lib/reading";
import { t } from "../text";
import { useAttempt } from "./attempt";
import { whole } from "./lines";
import { Button, Check, Finish, FitWord, Marked, Report, Session } from "./parts";
import { getLive, go, useLive } from "./store";

/** What the exam sheet says. Always in German, because that is how the learner will meet it. */
const TASK: Record<ReadingNo, string> = {
  1: "Finden Sie für jeden Text die passende Überschrift. Sie können jede Überschrift nur einmal benutzen.",
  2: "Lesen Sie den Text und die Aufgaben 6 bis 10. Welche Lösung (a, b oder c) ist jeweils richtig?",
  3: "Finden Sie für jede Situation die passende Anzeige. Sie können jede Anzeige nur einmal benutzen. Wenn Sie keine Anzeige finden, markieren Sie ein x.",
};

/** 12.5 is written with a comma in Russian. */
export const pointsText = (n: number) => n.toLocaleString(getLive().state.settings.lang === "ru" ? "ru" : "en");

/** The key starts the screen afresh when another part is opened while the last one is still sliding away. */
export function ReadingPart() {
  const ref = useLive().part as PartRef<ReadingNo>;
  return <Part key={partKey(ref)} of={ref} />;
}

/** One part of a reading set as in the exam. Nothing is right or wrong before the end, and every answer can be changed until then. */
function Part({ of: ref }: { of: PartRef<ReadingNo> }) {
  const { part } = ref, key = partKey(ref), set = SETS.find((s) => s.id === ref.set)!;
  const items = itemsOf(set, part), { first, minutes, letters } = PARTS[part];
  const { mine, min, marks, open, result, keep, pick, finish, again: restart } = useAttempt(ref, items);
  const firstOpen = () => Math.max(0, items.findIndex((_, i) => !mine.given[i]));
  const [at, setAt] = useState(firstOpen), questions = useRef<HTMLDivElement>(null);
  const close = () => { keep(); go("reading"); };
  const show = (i: number) => { setAt(i); window.scrollTo(0, 0); };
  const again = () => { setAt(0); restart(); };

  const x = t().reading, title = `Teil ${part}`;
  const optionText = (item: number, letter: string | undefined) => !letter ? x.nothing
    : letter === "x" ? <>x, {x.noAd}</>
    : <>{letter}, <span lang="de">{part === 1 ? set.headings[letters.indexOf(letter)] : part === 2 ? set.article.questions[item].options[letters.indexOf(letter)] : set.ads[letters.indexOf(letter)].title}</span></>;

  const article = <div class="text" lang="de">{set.article.paragraphs.map((p) => <p key={p}>{whole(p)}</p>)}</div>;

  if (mine.done) {
    const { right, points, minutes: took } = result;
    return (
      <Session title={title} lang="de" sub={x.set(ref.set)} onClose={close}>
        <article class="read">
          <div class="card topic"><FitWord as="h2" text={x.points(pointsText(points))} /><p class="lead">{x.result(right, items.length, took)}</p>{points < goalOf(part) && <p>{whole(x.goal)}</p>}{!!mine.asked && <p>{x.asked(mine.asked)}</p>}</div>
          {part === 2 && <details><summary>{x.readAgain}</summary>{article}</details>}
          <div class="review">{items.map((item, i) => {
            const ok = mine.given[i] === item.answer, ad = part === 3 && item.answer !== "x" ? set.ads[letters.indexOf(item.answer)] : null;
            return <details key={i} open={!ok}>
              <summary><span>{x.item[part]} {first + i}</span><span class="verdict">{ok ? <>{t().right} <Check size={20} /></> : t().notYet}</span></summary>
              <p class={part === 1 ? "" : "lead"} lang="de">{whole(item.text + (part === 2 ? " …" : ""))}</p>
              {!ok && <p>{x.yours} {optionText(i, mine.given[i])}</p>}
              <p><b>{x.correct} {optionText(i, item.answer)}</b></p>
              {ad && <p class="small" lang="de">{whole(ad.text)}</p>}
              <p><Marked text={tr(item.why)} /></p>
              <Report id={`reading:${key}:${first + i}`} />
            </details>;
          })}</div>
        </article>
        <div class="foot"><Button quiet onClick={again}>{x.again}</Button><Button onClick={close}>{x.back}</Button></div>
      </Session>
    );
  }

  const time = x.time(min, minutes), count = marks > 0 && x.marked(marks);
  if (part === 2) return (
    <Session title={title} lang="de" sub={time} count={count} onClose={close}>
      <article class="read part">
        <p class="small" lang="de">{TASK[2]}</p>
        <div><h2 lang="de">{set.article.title}</h2><p class="lead" lang="de">{whole(set.article.sub)}</p></div>
        {article}
        <div class="card topic options questions" ref={questions}>{items.map((q, i) => <fieldset key={i} lang="de">
          <legend><span class="no">{first + i}</span> {whole(q.text)}</legend>
          <div class="pick">{set.article.questions[i].options.map((o, k) => <label key={o}>
            <input type="radio" name={`q${i}`} checked={mine.given[i] === letters[k]} onChange={() => pick(i, letters[k])} /><span class="letter-of">{letters[k]}</span><span>{o}</span>
          </label>)}</div>
        </fieldset>)}</div>
      </article>
      <div class="foot"><Finish open={open} onFinish={finish} onStay={() => questions.current!.children[firstOpen()].scrollIntoView({ block: "center" })} /></div>
    </Session>
  );

  const item = items[at], last = at === items.length - 1;
  const choices = part === 1 ? set.headings.map((h) => ({ title: h, text: "" })) : [...set.ads, { title: x.noAd, text: "" }];
  const pinned = part === 3 && <p class="lead" lang="de"><span class="no">{first + at}</span> {whole(item.text)}</p>;
  return (
    <Session title={title} lang="de" sub={time} count={count} pinned={pinned} onClose={close}>
      <article class="read part">
        <p class="small" lang="de">{TASK[part]}</p>
        {part === 1 && <div key={at} class="text appear" lang="de"><p><span class="no">{first + at}</span> {whole(item.text)}</p></div>}
        <div class="card topic options"><div class="pick" role="radiogroup" aria-label={`${x.item[part]} ${first + at}`}>{choices.map((c, k) => {
          const letter = letters[k], other = letter === "x" ? undefined : Object.keys(mine.given).find((n) => n !== String(at) && mine.given[n] === letter);
          return <label key={letter}>
            <input type="radio" name={`i${at}`} checked={mine.given[at] === letter} onChange={() => pick(at, letter)} />
            <span class="letter-of">{letter}</span>
            <span><span lang={letter === "x" ? undefined : "de"}>{c.title}</span>{c.text && <span class="ad" lang="de">{whole(c.text)}</span>}</span>
            {other !== undefined && <span class="used">{x.usedFor(first + Number(other))}</span>}
          </label>;
        })}</div></div>
      </article>
      <div class="foot steps">
        <div class="numbers">{items.map((_, i) => <button type="button" key={i} class={mine.given[i] ? "given" : ""} aria-current={i === at} aria-label={`${x.item[part]} ${first + i}${mine.given[i] ? `, ${x.answered}` : ""}`} onClick={() => show(i)}>{first + i}</button>)}</div>
        {last ? <Finish open={open} onFinish={finish} onStay={() => show(firstOpen())} /> : <Button forward onClick={() => show(at + 1)}>{x.next[part]}</Button>}
      </div>
    </Session>
  );
}
