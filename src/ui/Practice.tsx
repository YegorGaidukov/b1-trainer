import type { ComponentChildren } from "preact";
import { useEffect, useLayoutEffect, useRef, useState } from "preact/hooks";
import { sameSpelling } from "../lib/answer";
import { chime } from "../lib/chime";
import { EXAMPLES, writeExamples, type Ask, type Example } from "../lib/examples";
import { spend } from "../lib/usage";
import { t } from "../text";
import { isTouch, Keyboard, LineField, LineText, placeAt, useLine } from "./Keyboard";
import { tied, whole } from "./lines";
import { announce, Button, Check, Swap } from "./parts";
import { getLive, note, update } from "./store";

/** One gap. `slips`: what was typed instead. After a mistake the gap is black until the right form stands in it. */
interface Typed { text: string; ok: boolean; wrong: boolean; slips: string[] }
const EMPTY: Typed = { text: "", ok: false, wrong: false, slips: [] };

/** After a mistake: ten sentences of Claude in which the same form has to be typed, or a noun in the singular and the plural. For verb forms and for words. They count for nothing, so they can be skipped at any time. `children` stand below them. `paused`: something else is being typed, so a connected keyboard does not write here. */
export function Practice({ card, ask, paused, onDone, children }: { card: string; ask: Ask; paused?: boolean; onDone: () => void; children: ComponentChildren }) {
  const x = t().tenses;
  const [examples, setExamples] = useState<Example[]>([]);
  const [state, setState] = useState<"busy" | "ready" | "failed">("busy");
  const [problem, setProblem] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [typed, setTyped] = useState<Record<string, Typed>>({});
  const list = useRef<HTMLOListElement>(null);
  // On a phone: the gap that the keyboard of the app types into.
  const [active, setActive] = useState<{ i: number; k: number } | null>(null), touch = isTouch();

  useEffect(() => {
    const stop = new AbortController();
    setState("busy"); setExamples([]); setTyped({});
    writeExamples(ask, getLive().apiKey, (e) => { if (!stop.signal.aborted) setExamples(e); }, stop.signal).then(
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
    const ok = sameSpelling(text, want, !touch);
    change(i, k, (g) => (g.ok ? g : ok ? { ...g, text: want, ok, wrong: false } : { text: "", ok, wrong: true, slips: [...g.slips, text.trim()] }));
    announce(ok ? t().right : x.typeAgain(want));
    chime(ok);
    return ok;
  };
  const line = useLine(active ? at(active.i, active.k).text : "", (text) => active && change(active.i, active.k, (now) => (now.ok ? now : { ...now, text })), () => enter(), { on: !!active && !paused });
  const open = (gap: { i: number; k: number } | null, place = 0) => {
    if (active && (active.i !== gap?.i || active.k !== gap.k)) check(active.i, active.k, at(active.i, active.k).text);
    setActive(gap); line.place(place);
  };
  /** Checks the gap. When it is right, the next empty one is ready. */
  const enter = () => {
    if (!active || !check(active.i, active.k, at(active.i, active.k).text)) return line.place(0);
    const all = examples.flatMap((e, i) => e.parts.flatMap((_, k) => (k % 2 ? [{ i, k }] : []))), here = all.findIndex((g) => g.i === active.i && g.k === active.k);
    setActive([...all.slice(here + 1), ...all.slice(0, here)].find((g) => !at(g.i, g.k).ok) ?? null); line.place(0);
  };
  // The sentence goes to the middle of what is free between the title and the keyboard. If it is higher than that, the gap does.
  useLayoutEffect(() => {
    const gap = list.current?.querySelector("[aria-current=true]");
    if (!gap) return;
    const main = gap.closest("main")!, top = main.querySelector(".bar")!.getBoundingClientRect().bottom, bottom = main.querySelector(".dock")!.getBoundingClientRect().top;
    const line = gap.closest("li")!.getBoundingClientRect(), it = line.height > bottom - top ? gap.getBoundingClientRect() : line;
    scrollBy({ top: (it.top + it.bottom - top - bottom) / 2, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [active]);
  /** The line above the keys, as for every short answer: a field for each gap of the sentence, as wide as its gap. */
  const fields = ({ i, k: now }: { i: number; k: number }) => {
    const gaps = examples[i].parts.flatMap((part, k) => (k % 2 ? [{ part, k, g: at(i, k) }] : []));
    return <div class="fields" style={{ gridTemplateColumns: gaps.map(({ part }) => `minmax(0, ${part.length + 3}fr)`).join(" ") }}>{gaps.map(({ k, g }, n) =>
      <LineField key={k} text={g.text} at={k === now ? line.at : null} wrong={g.wrong} label={gaps.length > 1 ? `${x.gapOf(i + 1)}, ${t().of(n + 1, gaps.length)}` : x.gapOf(i + 1)} onPlace={(to) => { if (!g.ok) open({ i, k }, to); }} />)}</div>;
  };
  const next = (el: HTMLInputElement) => {
    const all = [...list.current!.querySelectorAll("input")], here = all.indexOf(el);
    const to = [...all.slice(here + 1), ...all.slice(0, here)].find((g) => !g.readOnly);
    if (to) to.focus(); else el.blur();
  };
  const leave = () => {
    const all = examples.flatMap(gapsOf);
    if (all.some((g) => g.ok || g.slips.length)) note({ k: "practice", card, person: ask.person, form: [ask.form, ask.plural].filter(Boolean).join(", "), typed: count, of: total, slips: all.flatMap((g) => g.slips) });
    onDone();
  };

  return <>
    <section class="practice" onClick={(e) => { if (active && !(e.target as Element).closest(".typed")) open(null); }}>
      <h2><span>{x.practice(total)}</span>{state !== "failed" && <span class="count">{t().of(count, total)}</span>}</h2>
      {/* The singular stands on the card above. Nothing is asked that was not shown. */}
      {ask.plural && <p class="forms">{t().words.plural} <span lang="de">{ask.plural}</span></p>}
      <ol ref={list}>{examples.map((e, i) => {
        const wrong = e.parts.find((_, k) => k % 2 && at(i, k).wrong);
        return (
          <li key={e.parts.join("")} class="appear">
            <div>
              <p class="line" lang="de">{tied(e.parts.map((part, k) => {
                if (k % 2 === 0) return part;
                const g = at(i, k), here = active?.i === i && active.k === k, look = g.wrong ? "type-in wrong" : "type-in";
                // As wide as the form, and wider when more is typed, so that it never runs over what stands behind the gap.
                const wide = (letters: number) => `min(100%, calc(${letters}ch + 0.8em))`;
                if (touch) return <span key={k} class={look} style={{ minWidth: wide(part.length) }}><button type="button" class="typed" aria-label={`${x.gapOf(i + 1)} ${g.text}`} aria-current={here} disabled={g.ok}
                  onClick={(ev) => open({ i, k }, ev.detail ? placeAt(ev.currentTarget, ev.clientX, ev.clientY) : g.text.length)}><LineText text={g.text} at={here ? line.at : null} /></button></span>;
                return <span key={k} class={look} style={{ width: wide(Math.max(part.length, g.text.length)) }}><input class="typed" aria-label={x.gapOf(i + 1)}
                  value={g.text} readOnly={g.ok} autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck={false} enterkeyhint="next"
                  onInput={(ev) => { const text = ev.currentTarget.value; change(i, k, (now) => (now.ok ? now : { ...now, text })); }}
                  onBlur={(ev) => check(i, k, ev.currentTarget.value)}
                  onKeyDown={(ev) => { if (ev.key === "Enter" && !ev.isComposing) { ev.preventDefault(); if (check(i, k, ev.currentTarget.value)) next(ev.currentTarget); } }} /></span>;
              }))}</p>
              <Swap on={!!wrong} front={<p class="small">{whole(e.meaning)}</p>} back={<p class="small again">{wrong && x.typeAgain(wrong)}</p>} />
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
    <div class="dock">
      {active && <div class="card board">{fields(active)}<Keyboard onKey={line.press} /></div>}
      <div class="foot">{!finished && <Button quiet onClick={leave}>{x.skip}</Button>}{active ? <Button key="check" disabled={!at(active.i, active.k).text.trim()} onClick={enter}>{t().check}</Button> : <Button key="next" forward disabled={!finished} onClick={leave}>{t().next}</Button>}</div>
    </div>
  </>;
}
