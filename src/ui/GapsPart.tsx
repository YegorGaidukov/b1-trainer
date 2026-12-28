import type { ComponentChildren } from "preact";
import { useRef, useState } from "preact/hooks";
import { GAP_SETS, LETTERS } from "../content/gaps";
import { tr } from "../lib/lang";
import { sentences } from "../lib/marks";
import { goalOf, partKey, PARTS, type GapNo, type PartRef } from "../lib/reading";
import { t } from "../text";
import { useAttempt } from "./attempt";
import { tied, whole } from "./lines";
import { Button, Check, Finish, FitWord, Marked, Report, Session } from "./parts";
import { pointsText } from "./ReadingPart";
import { go, useLive } from "./store";

/** What the exam sheet says. Always in German, because that is how the learner will meet it. */
const TASK: Record<GapNo, string> = {
  s1: "Lesen Sie den Text und schließen Sie die Lücken 21 bis 30. Welche Lösung (a, b oder c) ist jeweils richtig?",
  s2: "Lesen Sie den Text und schließen Sie die Lücken 31 bis 40. Benutzen Sie die Wörter a bis o. Jedes Wort passt nur einmal.",
};
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The key starts the screen afresh when another part is opened while the last one is still sliding away. */
export function GapsPart() {
  const ref = useLive().part as PartRef<GapNo>;
  return <Part key={partKey(ref)} of={ref} />;
}

/** One part of Sprachbausteine: the text with numbered gaps, and below it, always in reach, the words for the gap that is open. */
function Part({ of: ref }: { of: PartRef<GapNo> }) {
  const { part } = ref, set = GAP_SETS.find((s) => s.id === ref.set)!, { items, paragraphs } = set[part], { first, minutes } = PARTS[part];
  const { mine, min, marks, open, result, keep, pick, finish, again: restart } = useAttempt(ref, items);
  const firstOpen = (from = 0) => items.map((_, i) => (from + i) % items.length).find((i) => !mine.given[i]);
  const [at, setAt] = useState(() => firstOpen() ?? 0);
  const text = useRef<HTMLDivElement>(null);
  const close = () => { keep(); go("exam"); };
  const again = () => { setAt(0); restart(); };

  const x = t().gaps, r = t().reading, title = `Teil ${part === "s1" ? 1 : 2}`;
  /** A word of the list, with a capital letter where the gap opens a sentence. */
  const wordFor = (i: number, letter: string | undefined) => {
    if (!letter) return "";
    const w = part === "s1" ? items[i].options[LETTERS.indexOf(letter)] : set.bank[LETTERS.indexOf(letter)];
    return part === "s2" && /^\p{Lu}/u.test(items[i].word) ? w[0].toLocaleUpperCase("de") + w.slice(1) : w;
  };
  const written = (gap: (i: number) => ComponentChildren) => paragraphs.map((p, n) => <p key={n}>{tied(p.map((y) => (typeof y === "number" ? gap(y) : y)))}</p>);
  const advert = part === "s2" && <p class="advert small" lang="de">{whole(set.advert)}</p>;

  if (mine.done) {
    const solved = (i: number) => <span key={i} class={`slot${mine.given[i] === items[i].answer ? " given" : " fixed"}`} data-word={items[i].word}>{items[i].word}</span>;
    return (
      <Session title={title} lang="de" sub={r.set(ref.set)} onClose={close}>
        <article class="read">
          <div class="card topic"><FitWord as="h2" text={x.points(pointsText(result.points))} /><p class="lead">{r.result(result.right, items.length, result.minutes)}</p>{result.points < goalOf(part) && <p>{whole(x.goal)}</p>}{!!mine.asked && <p>{r.asked(mine.asked)}</p>}</div>
          <details><summary>{x.whole}</summary>{advert}<div class="text gaps" lang="de">{written(solved)}</div></details>
          <div class="review">{items.map((item, i) => {
            const ok = mine.given[i] === item.answer;
            return <details key={i} open={!ok}>
              <summary><span>{x.gap} {first + i}</span><span class="verdict">{ok ? <>{t().right} <Check size={20} /></> : t().notYet}</span></summary>
              <p class="lead gaps" lang="de">{tied(sentenceOf(paragraphs, items, i).map((y) => (typeof y === "number" ? solved(y) : y)))}</p>
              {!ok && <p>{r.yours} {mine.given[i] ? <span lang="de">{wordFor(i, mine.given[i])}</span> : r.nothing}</p>}
              <p><b>{r.correct} <span lang="de">{item.word}</span></b></p>
              <p><Marked text={tr(item.why)} /></p>
              <Report id={`reading:${partKey(ref)}:${first + i}`} />
            </details>;
          })}</div>
        </article>
        <div class="foot"><Button quiet onClick={again}>{r.again}</Button><Button onClick={close}>{x.back}</Button></div>
      </Session>
    );
  }

  /** Brings a gap into the free space between the title and the words. */
  const show = (i: number) => {
    setAt(i);
    const main = text.current!.closest("main")!, box = (sel: string) => main.querySelector(sel)!.getBoundingClientRect();
    const slot = text.current!.querySelectorAll(".slot")[i].getBoundingClientRect();
    window.scrollBy({ top: (slot.top + slot.bottom - box(".head").bottom - box(".dock").top) / 2, behavior: calm() ? "auto" : "smooth" });
  };
  const choose = (letter: string) => {
    const fresh = !mine.given[at];
    pick(at, letter);
    // Only a new answer moves on. Who corrects one wants to see it in its sentence.
    const next = fresh ? items.map((_, i) => (at + 1 + i) % items.length).find((i) => i !== at && !mine.given[i]) : undefined;
    if (next !== undefined) show(next);
  };
  const choices = part === "s1" ? items[at].options : set.bank;
  return (
    <Session title={title} lang="de" sub={r.time(min, minutes)} count={marks > 0 && r.marked(marks)} onClose={close}>
      <article class="read part">
        <p class="small" lang="de">{TASK[part]}</p>
        {advert}
        <div class="text gaps" lang="de" ref={text}>{written((i) => {
          const word = wordFor(i, mine.given[i]);
          return <button key={i} type="button" class={`slot${word ? " given" : ""}`} data-word={word} aria-current={i === at} aria-label={`${x.gap} ${first + i}${word ? `, ${word}` : ""}`} onClick={() => show(i)}>{word || first + i}</button>;
        })}</div>
      </article>
      <div class="dock">
        <div class={`card topic options pick${part === "s2" ? " bank" : ""}`} role="radiogroup" aria-label={`${x.gap} ${first + at}`} lang="de">{choices.map((w, k) => {
          const letter = LETTERS[k], other = part === "s2" ? Object.keys(mine.given).find((n) => n !== String(at) && mine.given[n] === letter) : undefined;
          return <label key={`${at}${letter}`}>
            <input type="radio" name={`g${at}`} checked={mine.given[at] === letter} aria-label={other === undefined ? w : `${w}, ${r.usedFor(first + Number(other))}`} onChange={() => choose(letter)} />
            <span class="letter-of">{letter}</span><span class={other === undefined ? "" : "taken"}>{w}</span>
          </label>;
        })}</div>
        <div class="foot"><Finish open={open} onFinish={finish} onStay={() => show(firstOpen()!)} /></div>
      </div>
    </Session>
  );
}

/** The sentence with a gap in it, as pieces of text and gaps. Neighbouring gaps in the same sentence come along. */
function sentenceOf(paragraphs: (string | number)[][], items: { word: string }[], gap: number): (string | number)[] {
  const pieces = paragraphs.find((p) => p.includes(gap))!;
  let at = 0;
  const placed = pieces.map((y) => { const text = typeof y === "number" ? items[y].word : y, start = at; at += text.length; return { y, text, start }; });
  const whole = placed.map((p) => p.text).join(""), mine = placed.find((p) => p.y === gap)!.start;
  const s = sentences(whole).findLast((z) => z.start <= mine)!, end = s.start + s.text.length;
  return placed.filter((p) => p.start < end && p.start + p.text.length > s.start)
    .map((p) => (typeof p.y === "number" ? p.y : p.text.slice(Math.max(0, s.start - p.start), end - p.start)));
}
