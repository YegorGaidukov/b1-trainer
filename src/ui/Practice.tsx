import type { ComponentChildren } from "preact";
import { useEffect, useRef, useState } from "preact/hooks";
import { checkAnswer } from "../lib/answer";
import { EXAMPLES, writeExamples, type Example } from "../lib/examples";
import type { Person, Tense, Verb } from "../lib/forms";
import { spend } from "../lib/usage";
import { t } from "../text";
import { announce, Button, Check, Swap } from "./parts";
import { getLive, note, update } from "./store";

/** One gap. `slips`: what was typed instead. After a mistake the gap is black until the right form stands in it. */
interface Typed { text: string; ok: boolean; wrong: boolean; slips: string[] }
const EMPTY: Typed = { text: "", ok: false, wrong: false, slips: [] };

/** After a mistake: ten sentences of Claude in which the same form has to be typed. They count for nothing, so they can be skipped at any time. `children` stand below them. */
export function Practice({ card, verb, tense, person, form, onDone, children }: { card: string; verb: Verb; tense: Tense; person: Person; form: string; onDone: () => void; children: ComponentChildren }) {
  const x = t().tenses;
  const [examples, setExamples] = useState<Example[]>([]);
  const [state, setState] = useState<"busy" | "ready" | "failed">("busy");
  const [problem, setProblem] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [typed, setTyped] = useState<Record<string, Typed>>({});
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const stop = new AbortController();
    setState("busy"); setExamples([]); setTyped({});
    writeExamples(verb, tense, person, form, getLive().apiKey, (e) => { if (!stop.signal.aborted) setExamples(e); }, stop.signal).then(
      ({ examples, cost }) => { update((s) => spend(s, "questions", cost)); if (!stop.signal.aborted) { setExamples(examples); setState("ready"); } },
      (e: Error) => { if (!stop.signal.aborted) { setExamples([]); setProblem(e.message); setState("failed"); } },
    );
    return () => stop.abort();
  }, [attempt]);

  const at = (i: number, k: number) => typed[`${i}.${k}`] ?? EMPTY;
  const gapsOf = (e: Example, i: number) => e.parts.flatMap((_, k) => (k % 2 ? [at(i, k)] : []));
  const filled = (e: Example, i: number) => gapsOf(e, i).every((g) => g.ok);
  const count = examples.filter(filled).length, total = state === "ready" ? examples.length : EXAMPLES;
  const finished = state === "failed" || (state === "ready" && count === total);

  const change = (i: number, k: number, to: (now: Typed) => Typed) => setTyped((all) => ({ ...all, [`${i}.${k}`]: to(all[`${i}.${k}`] ?? EMPTY) }));
  /** Returns whether the gap is right now. */
  const check = (i: number, k: number, text: string): boolean => {
    const want = examples[i].parts[k];
    if (!text.trim() || at(i, k).ok) return at(i, k).ok;
    const ok = checkAnswer(text, [want]).ok;
    change(i, k, (g) => (g.ok ? g : ok ? { ...g, text: want, ok, wrong: false } : { text: "", ok, wrong: true, slips: [...g.slips, text.trim()] }));
    announce(ok ? t().right : x.typeAgain(want));
    return ok;
  };
  const next = (el: HTMLInputElement) => {
    const all = [...list.current!.querySelectorAll("input")], here = all.indexOf(el);
    const to = [...all.slice(here + 1), ...all.slice(0, here)].find((g) => !g.readOnly);
    if (to) to.focus(); else el.blur();
  };
  const leave = () => {
    const all = examples.flatMap(gapsOf);
    if (all.some((g) => g.ok || g.slips.length)) note({ k: "practice", card, person, typed: count, of: total, slips: all.flatMap((g) => g.slips) });
    onDone();
  };

  return <>
    <section class="practice">
      <h2><span>{x.practice(total)}</span>{state !== "failed" && <span class="count">{t().of(count, total)}</span>}</h2>
      <ol ref={list}>{examples.map((e, i) => {
        const wrong = e.parts.find((_, k) => k % 2 && at(i, k).wrong);
        return (
          <li key={e.parts.join("")} class="appear">
            <div>
              <p class="line" lang="de">{e.parts.map((part, k) => {
                if (k % 2 === 0) return part;
                const g = at(i, k);
                return <span key={k} class={g.wrong ? "type-in wrong" : "type-in"}><input class="typed" style={{ width: `calc(${part.length}ch + 0.8em)` }} aria-label={x.gapOf(i + 1)}
                  value={g.text} readOnly={g.ok} autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck={false} enterkeyhint="next"
                  onInput={(ev) => { const text = ev.currentTarget.value; change(i, k, (now) => (now.ok ? now : { ...now, text })); }}
                  onBlur={(ev) => check(i, k, ev.currentTarget.value)}
                  onKeyDown={(ev) => { if (ev.key === "Enter" && !ev.isComposing) { ev.preventDefault(); if (check(i, k, ev.currentTarget.value)) next(ev.currentTarget); } }} /></span>;
              })}</p>
              <Swap on={!!wrong} front={<p class="small">{e.meaning}</p>} back={<p class="small again">{wrong && x.typeAgain(wrong)}</p>} />
            </div>
            <span class="mark">{filled(e, i) && <Check />}</span>
          </li>
        );
      })}</ol>
      {state === "busy" && <p class="hint" role="status">{x.writing}</p>}
      {state === "failed" && <><p role="status">{problem}</p><button type="button" class="link" onClick={() => setAttempt((n) => n + 1)}>{t().ask.again}</button></>}
    </section>
    {/* Below the sentences, so it waits until they are all there and does not get pushed down. */}
    {state !== "busy" && children}
    <div class="foot">{!finished && <Button quiet onClick={leave}>{x.skip}</Button>}<Button forward disabled={!finished} onClick={leave}>{t().next}</Button></div>
  </>;
}
