import { Fragment } from "preact";
import { useEffect, useLayoutEffect, useRef, useState } from "preact/hooks";
import { ask, firstMessage, MORE, parseAnswer, SIMPLER, type History, type Selected } from "../lib/sidekick";
import { spend } from "../lib/usage";
import { t } from "../text";
import { Arrow, Button, Close, Mascot } from "./parts";
import { askAbout, getLive, go, note, update, useLive, type Screen } from "./store";

/** Where there is something to learn. Not in the starting test, and not where only settings and dates stand. */
const SCREENS: Screen[] = ["words", "tenses", "grammar", "writing", "exam", "reading", "story"];

/** The text of a part of the screen as the learner sees it: without buttons, closed parts and an answer that is still hidden. */
function textOf(node: Node): string {
  if (node instanceof Text) return node.data;
  if (!(node instanceof HTMLElement) || node.matches(".off, [aria-hidden=true], .foot, .tools, .link, .close, .keys, .sheet, details:not([open])")) return "";
  if (node.matches(".blank")) return "___";
  const inside = [...node.childNodes].map(textOf).join("");
  return getComputedStyle(node).display.startsWith("inline") ? inside : `\n${inside}\n`;
}
const tidy = (s: string) => s.replace(/[^\S\n]+/g, " ").replace(/\s*\n\s*/g, "\n").trim();
const elementAt = (n: Node) => (n instanceof HTMLElement ? n : n.parentElement!);

/** A selection with what stands around it. In a story that is the paragraph and its neighbours, elsewhere the whole screen. */
function around(range: Range, text: string): Selected {
  const from = elementAt(range.startContainer), main = from.closest("main")!;
  let line = from;
  while (line !== main && getComputedStyle(line).display.startsWith("inline")) line = line.parentElement!;
  const paragraph = from.closest(".text > p");
  const near = paragraph ? [main.querySelector("h1"), paragraph.previousElementSibling, paragraph, paragraph.nextElementSibling] : [main];
  return {
    text, line: tidy(textOf(line)) || text, screen: tidy(near.map((el) => (el ? textOf(el) : "")).join("\n")),
    open: !!main.querySelector(".options, .answer"),
  };
}

/** The button that comes up while something is selected. */
function AskBar() {
  const [on, setOn] = useState(false);
  const range = useRef<Range | null>(null), words = useRef(""), pressed = useRef(false);
  useEffect(() => {
    const look = () => {
      // The iPhone drops the selection when the button is touched, before the button hears of the tap.
      if (pressed.current) return;
      const s = getSelection(), r = s && s.rangeCount && !s.isCollapsed ? s.getRangeAt(0) : null;
      const main = r && s!.toString().trim() ? elementAt(r.commonAncestorContainer).closest("main.session") : null;
      range.current = main ? r!.cloneRange() : null;
      words.current = main ? s!.toString() : ""; // not from the range: that has the hidden answer of an exercise in it
      setOn(!!main);
    };
    const release = () => setTimeout(() => { if (pressed.current) { pressed.current = false; look(); } }, 400);
    document.addEventListener("selectionchange", look);
    document.addEventListener("pointerup", release);
    document.addEventListener("pointercancel", release);
    look();
    return () => { document.removeEventListener("selectionchange", look); document.removeEventListener("pointerup", release); document.removeEventListener("pointercancel", release); };
  }, []);
  const open = () => {
    pressed.current = false;
    const r = range.current;
    if (!r?.startContainer.isConnected) return setOn(false);
    askAbout(around(r, tidy(words.current)));
    getSelection()?.removeAllRanges();
  };
  return on ? <div class="ask-bar"><Button forward onPointerDown={() => { pressed.current = true; }} onClick={open}>{t().ask.open}</Button></div> : null;
}

/** German stands between stars. */
const Marked = ({ text }: { text: string }) => <>{text.split("*").map((x, i) => (i % 2 ? <b key={i} lang="de">{x}</b> : x))}</>;
const Answer = ({ text }: { text: string }) => <>{parseAnswer(text).map((b, i) => "de" in b
  ? <p class="example" key={i}><span lang="de">{b.de.split("*").map((x, k) => (k % 2 ? <b key={k}>{x}</b> : <Fragment key={k}>{x}</Fragment>))}</span><span class="small">{b.meaning}</span></p>
  : <p key={i}><Marked text={b.text} /></p>)}</>;

interface Turn { said: string | null; send: string; answer: string; state: "busy" | "done" | "failed"; problem?: string }

function Panel({ about }: { about: Selected }) {
  const x = t().ask, { apiKey } = useLive();
  const box = useRef<HTMLDialogElement>(null), body = useRef<HTMLDivElement>(null);
  const history = useRef<History>([]), stop = useRef<AbortController | null>(null), follow = useRef(true);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [text, setText] = useState("");
  const last = turns.at(-1), busy = last?.state === "busy";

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
      const r = await ask(history.current, message, getLive().apiKey, (answer) => change({ answer }), mine.signal);
      history.current = r.history;
      update((s) => spend(s, "questions", r.cost));
      change({ answer: r.text, state: "done" });
    } catch (e) {
      change({ answer: "", state: "failed", problem: (e as Error).message });
    }
  };
  const question = () => { const q = text.trim(); if (!q || busy) return; setText(""); void send(q, q); };

  // Opening a dialog focuses its first button, which the iPhone then outlines. So the panel itself gets the focus.
  useLayoutEffect(() => { box.current!.showModal(); box.current!.focus(); }, []);
  useEffect(() => {
    if (apiKey) void send(null, firstMessage(about));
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
        <div class="ask-more">
          <Button quiet disabled={last?.state !== "done"} onClick={() => void send(x.more, MORE)}>{x.more}</Button>
          <Button quiet disabled={last?.state !== "done"} onClick={() => void send(x.simpler, SIMPLER)}>{x.simpler}</Button>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); question(); }}>
          <input class="field" aria-label={x.question} placeholder={x.question} autocomplete="off" enterkeyhint="send" value={text} onInput={(e) => setText(e.currentTarget.value)} />
          <button type="submit" class="btn" aria-label={x.send} disabled={last?.state !== "done" || !text.trim()}><Arrow /></button>
        </form>
      </>}
    </dialog>
  );
}

/** Explains whatever is selected on the screen. */
export function Sidekick() {
  const { asking, screen } = useLive();
  return asking ? <Panel about={asking} /> : SCREENS.includes(screen) ? <AskBar key={screen} /> : null;
}
