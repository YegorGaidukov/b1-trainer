import { Fragment } from "preact";
import { useEffect, useLayoutEffect, useRef, useState } from "preact/hooks";
import { ask, firstMessage, MORE, parseAnswer, SIMPLER, type History, type Selected } from "../lib/sidekick";
import { originOf } from "../lib/origin";
import { spend } from "../lib/usage";
import { t } from "../text";
import { isTouch, Keyboard, LineField, useLine } from "./Keyboard";
import { getLang } from "../lib/lang";
import { whole } from "./lines";
import { Mascot } from "./Mephi";
import { Arrow, Button, Close, Marked } from "./parts";
import { askAbout, getLive, go, note, update, useLive } from "./store";

const Answer = ({ text }: { text: string }) => <>{parseAnswer(text).map((b, i) => "de" in b
  ? <p class="example" key={i}><span lang="de">{whole(b.de).split("*").map((x, k) => (k % 2 ? <b key={k}>{x}</b> : <Fragment key={k}>{x}</Fragment>))}</span><span class="small">{whole(b.meaning)}</span></p>
  : <p key={i}><Marked text={b.text} /></p>)}</>;

interface Turn { said: string | null; send: string; answer: string; state: "busy" | "done" | "failed"; problem?: string }

function Panel({ about }: { about: Selected }) {
  const x = t().ask, { apiKey } = useLive();
  const box = useRef<HTMLDialogElement>(null), body = useRef<HTMLDivElement>(null);
  const history = useRef<History>([]), stop = useRef<AbortController | null>(null), follow = useRef(true);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [text, setText] = useState("");
  const last = turns.at(-1), busy = last?.state === "busy";

  /** `said` is null for the opening question, which is put together here, because the origin of the word has to be looked up first. */
  const send = async (said: string | null, message: string, again = false) => {
    follow.current = true;
    if (!again) {
      const by = said === null ? "open" : message === MORE ? "more" : message === SIMPLER ? "simpler" : "typed";
      note({ k: "ask", by, text: about.text, line: about.line, screen: getLive().screen, question: by === "typed" ? message : undefined });
    }
    const mine = (stop.current = new AbortController());
    const change = (patch: Partial<Turn>) => { if (!mine.signal.aborted) setTurns((all) => [...all.slice(0, -1), { ...all.at(-1)!, ...patch }]); };
    setTurns((all) => [...(again ? all.slice(0, -1) : all), { said, send: message, answer: "", state: "busy" }]);
    try {
      const question = said === null ? firstMessage(about, await originOf(about.text, mine.signal)) : message;
      const r = await ask(history.current, question, getLive().apiKey, (answer) => change({ answer }), mine.signal);
      history.current = r.history;
      update((s) => spend(s, "questions", r.cost));
      change({ answer: r.text, state: "done" });
    } catch (e) {
      change({ answer: "", state: "failed", problem: (e as Error).message });
    }
  };
  const question = () => { const q = text.trim(); if (!q || busy) return; setText(""); setTyping(false); void send(q, q); };
  // On a phone the keyboard of the app comes with a tap on the field, in place of the two buttons.
  const [typing, setTyping] = useState(false), touch = isTouch();
  const line = useLine(text, setText, question, { on: touch && typing, free: true, panel: true });

  // Opening a dialog focuses its first button, which the iPhone then outlines. So the panel itself gets the focus.
  useLayoutEffect(() => { box.current!.showModal(); box.current!.focus(); }, []);
  useEffect(() => {
    if (apiKey) void send(null, "");
    return () => stop.current?.abort();
  }, []);

  // Scroll along until the new question is at the top, so the answer is read from its beginning. A learner who scrolls is left alone.
  useEffect(() => { if (follow.current && turns.length > 1) body.current!.scrollTop = (body.current!.lastElementChild as HTMLElement).offsetTop; }, [turns]);

  // Keep the field above the keyboard of the phone, which covers the page without making it smaller.
  useEffect(() => {
    const v = window.visualViewport;
    if (!v) return;
    const fit = () => {
      box.current?.style.setProperty("--lift", `${Math.max(0, window.innerHeight - v.offsetTop - v.height)}px`);
      box.current?.style.setProperty("--seen", `${v.height}px`);
    };
    fit();
    v.addEventListener("resize", fit); v.addEventListener("scroll", fit);
    return () => { v.removeEventListener("resize", fit); v.removeEventListener("scroll", fit); };
  }, []);

  const close = () => askAbout(null);
  return (
    <dialog class="card sheet ask-sheet" tabIndex={-1} ref={box} aria-label={x.open} onCancel={(e) => { e.preventDefault(); close(); }} onClose={close} onClick={(e) => { if (e.target === e.currentTarget && e.clientY < e.currentTarget.getBoundingClientRect().top) close(); }}>
      <header><Mascot reading={!!last?.answer} busy={busy} /><p class="quote">{about.text}</p><Close onClick={close} /></header>
      {!apiKey ? <div class="turns"><p>{x.noKey}</p><Button onClick={() => { close(); go("settings"); }}>{x.toSettings}</Button></div> : <>
        <div class="turns" ref={body} aria-live="polite" aria-busy={busy} onTouchMove={() => { follow.current = false; }} onWheel={() => { follow.current = false; }}>{turns.map((turn, i) => <div class="turn" key={i}>
          {turn.said && <p class="said">{turn.said}</p>}
          {turn.answer ? <Answer text={turn.answer} /> : turn.state === "busy" && <p class="hint">{x.thinking}</p>}
          {turn.state === "failed" && <><p>{turn.problem}</p><button type="button" class="link" onClick={() => void send(turn.said, turn.send, true)}>{x.again}</button></>}
        </div>)}</div>
        {!typing && <div class="ask-more">
          <Button quiet disabled={last?.state !== "done"} onClick={() => void send(x.more, MORE)}>{x.more}</Button>
          <Button quiet disabled={last?.state !== "done"} onClick={() => void send(x.simpler, SIMPLER)}>{x.simpler}</Button>
        </div>}
        <form onSubmit={(e) => { e.preventDefault(); question(); }}>
          {touch ? <LineField text={text} at={typing ? line.at : null} label={x.question} hint={x.question} lang={getLang()} onPlace={(n) => { line.place(n); setTyping(true); }} />
            : <input class="field" aria-label={x.question} placeholder={x.question} autocomplete="off" enterkeyhint="send" value={text} onInput={(e) => setText(e.currentTarget.value)} />}
          <button type="submit" class="btn" aria-label={x.send} disabled={last?.state !== "done" || !text.trim()}><Arrow /></button>
        </form>
        {typing && <div class="board"><Keyboard onKey={line.press} signs russian /></div>}
      </>}
    </dialog>
  );
}

/** The panel in which Mephi explains words. They are chosen in Touch.tsx. */
export function Sidekick() {
  const { asking } = useLive();
  return asking && <Panel about={asking} />;
}
