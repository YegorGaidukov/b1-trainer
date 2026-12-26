import { useEffect, useLayoutEffect, useRef, useState } from "preact/hooks";
import { edit, type Line } from "../lib/typing";
import { t } from "../text";

/*
 * The keyboard of the app, for short German answers on a phone. The one of the iPhone cannot be used well here:
 * it covers the field and the buttons, brings a bar of its own that no website can remove, and suggests English words.
 * Only what is long, such as an email, or needs other characters is typed with it.
 */

const ROWS = ["qwertyuiopü", "asdfghjklöä", "zxcvbnmß"];
/** A phone or tablet. A computer has keys of its own. */
export const isTouch = () => matchMedia("(pointer: coarse)").matches;

/** A line of text with a cursor, typed with `Keyboard` or with a keyboard that is connected to the phone. */
export function useLine(text: string, onInput: (text: string) => void, onEnter: () => void, on = true) {
  const [at, setAt] = useState(text.length);
  // Two fingers can be faster than the next drawing, so what counts is always here.
  const now = useRef<Line>({ text, at });
  now.current = { text, at: Math.min(at, text.length) };
  const press = (key: string) => {
    const next = edit(now.current, key);
    now.current = next;
    setAt(next.at);
    if (next.text !== text) onInput(next.text);
  };
  const latest = useRef({ press, onEnter });
  latest.current = { press, onEnter };
  useEffect(() => {
    if (!on) return;
    const down = (e: KeyboardEvent) => {
      const el = e.target as Element;
      if (e.isComposing || e.metaKey || (e.ctrlKey && !e.altKey) || el.closest?.("input, textarea, select, dialog") || document.querySelector("dialog[open]")) return;
      if (e.key === "Enter") { if (e.repeat || el.closest?.("button, a, summary")) return; e.preventDefault(); return latest.current.onEnter(); }
      const key = e.key === "Backspace" ? "back" : /^[\p{L} '-]$/u.test(e.key) ? e.key : "";
      if (key) { e.preventDefault(); latest.current.press(key); }
    };
    addEventListener("keydown", down);
    return () => removeEventListener("keydown", down);
  }, [on]);
  return { at: now.current.at, press, place: (n: number) => { now.current.at = n; setAt(n); } };
}

/** The letters with the cursor between them. A tap puts the cursor beside the letter that was touched. */
export function LineText({ text, at }: { text: string; at: number | null }) {
  const letters = [...text], caret = <i key="caret" class="caret" />;
  return <span class="letters" aria-hidden="true">{letters.map((c, i) => <>{i === at && caret}<span key={i} data-letter>{c}</span></>)}{at === letters.length && caret}</span>;
}
/** Where the cursor goes for a tap at `x`. */
export const placeAt = (el: Element, x: number) => [...el.querySelectorAll("[data-letter]")].filter((c) => { const r = c.getBoundingClientRect(); return r.left + r.width / 2 < x; }).length;

/** The line above the keys. It moves along when the text is wider than the screen. */
export function LineField({ text, at, label, onPlace }: { text: string; at: number; label: string; onPlace: (at: number) => void }) {
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = box.current!, caret = el.querySelector<HTMLElement>(".caret")!, x = caret.offsetLeft;
    if (x < el.scrollLeft + 24) el.scrollLeft = x - 24; else if (x > el.scrollLeft + el.clientWidth - 24) el.scrollLeft = x - el.clientWidth + 24;
  }, [text, at]);
  return <div class="field line-field own" ref={box} role="textbox" aria-label={label} lang="de" onPointerDown={(e) => onPlace(placeAt(e.currentTarget, e.clientX))}><span class="hidden">{text}</span><LineText text={text} at={at} /></div>;
}

const Shift = () => <svg viewBox="0 0 24 24" width={24} height={24} fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M12 4l8 8h-4v7H8v-7H4z" /></svg>;
const Back = () => <svg viewBox="0 0 24 24" width={24} height={24} fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M8 5h13v14H8l-6-7zM11.5 9l6 6M17.5 9l-6 6" /></svg>;

/** A key counts when the finger comes down, not when it leaves, so that fast typing loses no letter. */
export function Keyboard({ onKey }: { onKey: (key: string) => void }) {
  const [upper, setUpper] = useState(false), x = t().keys;
  const send = useRef(onKey), pressed = useRef(false), timer = useRef(0);
  send.current = onKey;
  const stop = () => clearTimeout(timer.current);
  useEffect(() => stop, []);
  const act = (key: string) => {
    if (key === "shift") return setUpper((on) => !on);
    send.current(upper && key.length === 1 ? key.toLocaleUpperCase("de") : key);
    if (key !== "back") setUpper(false);
  };
  const again = () => { send.current("back"); timer.current = window.setTimeout(again, 80); };
  const on = (key: string) => ({
    type: "button" as const, tabIndex: -1,
    onPointerDown: (e: PointerEvent) => { if (e.button) return; e.preventDefault(); pressed.current = true; act(key); if (key === "back") { stop(); timer.current = window.setTimeout(again, 420); } },
    onPointerUp: stop, onPointerCancel: () => { stop(); pressed.current = false; }, onPointerLeave: stop,
    // VoiceOver and other helpers may press a key without touching the screen.
    onClick: () => { if (!pressed.current) act(key); pressed.current = false; },
  });
  return (
    <div class="keys all" lang="de">{ROWS.map((row, i) => <div key={row}>
      {i === 2 && <button {...on("shift")} class="wide" aria-label={x.shift} aria-pressed={upper}><Shift /></button>}
      {/* There is no capital ß in use, so it stays small. */}
      {[...row].map((c) => <button key={c} {...on(c)}>{upper && c !== "ß" ? c.toLocaleUpperCase("de") : c}</button>)}
      {i === 2 && <button {...on("back")} class="wide" aria-label={x.back}><Back /></button>}
    </div>)}
      <div><button {...on(" ")} class="space" aria-label={x.space}><span /></button></div>
    </div>
  );
}
