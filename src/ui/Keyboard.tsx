import { useEffect, useLayoutEffect, useRef, useState } from "preact/hooks";
import { getLang } from "../lib/lang";
import { editIn, fieldsOf, SIGNS, type Place } from "../lib/typing";
import { t } from "../text";

/*
 * The keyboard of the app, for everything that is typed while learning on a phone. The one of the iPhone cannot be used well here:
 * it covers the field and the buttons, brings a bar of its own that no website can remove, and suggests English words.
 * Settings and other forms keep it, because keys are pasted and dates are picked there.
 */

/** Rows of letters. `cols`: how many keys of the same width fill a row. */
const DE = { rows: ["äöüß", "qwertzuiop", "asdfghjkl", "yxcvbnm"], cols: [4, 10, 10, 10] };
const RU = { rows: ["1234567890", "йцукенгшщзхъ", "фывапролджэё", "ячсмитьбю"], cols: [10, 12, 12, 12] };
const SIGN = { rows: SIGNS, cols: [10, 6, 6, 7.5] };
/** A phone or tablet. A computer has keys of its own. */
export const isTouch = () => matchMedia("(pointer: coarse)").matches;

/** Text with a cursor, typed with `Keyboard` or with a keyboard that is connected to the phone. `free`: a longer text with any character. `panel`: the field is in a panel, so an open one does not stop it. `two`: two fields for two words. `max`: so many letters fit. */
export function useLine(text: string, onInput: (text: string) => void, onEnter: () => void, { on = true, free, panel, two, max = Infinity }: { on?: boolean; free?: boolean; panel?: boolean; two?: boolean; max?: number } = {}) {
  const size = (field: number) => [...fieldsOf(text, two)[field]].length;
  const [{ field, at }, move] = useState(() => ({ field: 0, at: size(0) }));
  // Two fingers can be faster than the next drawing, so what counts is always here.
  const now = useRef<Place>({ text, field, at });
  now.current = { text, field, at: Math.min(at, size(field)) };
  const press = (key: string) => {
    const next = editIn(now.current, key, two, free);
    if (key !== "back" && [...next.text].length > max) return;
    now.current = next;
    move({ field: next.field, at: next.at });
    if (next.text !== text) onInput(next.text);
  };
  const latest = useRef({ press, onEnter });
  latest.current = { press, onEnter };
  useEffect(() => {
    if (!on) return;
    const down = (e: KeyboardEvent) => {
      const el = e.target as Element;
      if (e.isComposing || e.metaKey || (e.ctrlKey && !e.altKey) || el.closest?.("input, textarea, select") || (!panel && document.querySelector("dialog[open]"))) return;
      if (e.key === "Enter") { if (e.repeat || el.closest?.("button, a, summary")) return; e.preventDefault(); return latest.current.onEnter(); }
      const key = e.key === "Backspace" ? "back" : (free ? [...e.key].length === 1 : /^[\p{L} '-]$/u.test(e.key)) ? e.key : "";
      if (key) { e.preventDefault(); latest.current.press(key); }
    };
    addEventListener("keydown", down);
    return () => removeEventListener("keydown", down);
  }, [on]);
  return { at: now.current.at, field, press, place: (at: number, field = 0) => { now.current = { ...now.current, field, at }; move({ field, at }); } };
}

/** The letters with the cursor between them. A tap puts the cursor beside the letter that was touched. */
export function LineText({ text, at }: { text: string; at: number | null }) {
  const letters = [...text], caret = <i key="caret" class="caret" />;
  return <span class="letters" aria-hidden="true">{letters.map((c, i) => <>{i === at && caret}<span key={i} data-letter>{c}</span></>)}{at === letters.length && caret}{/* gives an empty last line its height */}{"\u200b"}</span>;
}
/** Where the cursor goes for a tap: in the line that is nearest, before the first letter whose middle lies further right. */
export function placeAt(el: Element, x: number, y: number) {
  const all = [...el.querySelectorAll("[data-letter]")].map((c) => ({ line: c.textContent === "\n", r: c.getBoundingClientRect() }));
  if (!all.length || y > all.at(-1)!.r.bottom) return all.length;
  const off = (r: DOMRect) => Math.max(r.top - y, y - r.bottom, 0), least = Math.min(...all.map((c) => off(c.r))), top = all.find((c) => off(c.r) === least)!.r.top;
  const inLine = all.map((c, i) => ({ ...c, i })).filter((c) => Math.abs(c.r.top - top) < 4), next = inLine.find((c) => c.line || c.r.left + c.r.width / 2 > x);
  return next ? next.i : inLine.at(-1)!.i + 1;
}

/** The line above the keys. It moves along when the text is wider than the screen. `wrong`: black, like the gap it belongs to. */
export function LineField({ text, at, label, hint, lang = "de", wrong, onPlace }: { text: string; at: number | null; label: string; /** Stands there while it is empty and has no cursor. */ hint?: string; lang?: string; wrong?: boolean; onPlace: (at: number) => void }) {
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = box.current!, caret = el.querySelector<HTMLElement>(".caret");
    if (!caret) return;
    const x = caret.offsetLeft;
    if (x < el.scrollLeft + 24) el.scrollLeft = x - 24; else if (x > el.scrollLeft + el.clientWidth - 24) el.scrollLeft = x - el.clientWidth + 24;
  }, [text, at]);
  return <div class={`field line-field own${wrong ? " wrong" : ""}`} ref={box} role="textbox" aria-label={label} lang={lang} onPointerDown={(e) => onPlace(placeAt(e.currentTarget, e.clientX, e.clientY))}><span class="hidden">{text}</span>{hint && !text && at === null ? <span class="soft">{hint}</span> : <LineText text={text} at={at} />}</div>;
}

/** The signs on the keys. The line looks as thick as the letters beside them, and every corner is round. */
const Sign = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" width={26} height={26} fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={d} /></svg>;
const SHIFT = "M11.2 4.5a1.1 1.1 0 0 1 1.6 0l6 6.3c.6.6.2 1.6-.7 1.6h-2.5v5.4a1.5 1.5 0 0 1-1.5 1.5H9.9a1.5 1.5 0 0 1-1.5-1.5v-5.4H5.9c-.9 0-1.3-1-.7-1.6z";
const BACK = "M9.3 5.5H18.5a2.5 2.5 0 0 1 2.5 2.5v8a2.5 2.5 0 0 1-2.5 2.5H9.3a2.5 2.5 0 0 1-1.9-.9L3.3 12.9a1.4 1.4 0 0 1 0-1.8l4.1-4.7a2.5 2.5 0 0 1 1.9-.9zM11.7 9.4l5.2 5.2M16.9 9.4l-5.2 5.2";
const ENTER = "M20 6v4.5a3 3 0 0 1-3 3H4.5M8.7 9.3l-4.2 4.2 4.2 4.2";

/** A key counts when the finger comes down, not when it leaves, so that fast typing loses no letter. `signs`: also digits and signs. `line`: also a key for a new line. `russian`: also Russian letters, first of all when the app speaks Russian. */
export function Keyboard({ onKey, signs, line, russian }: { onKey: (key: string) => void; signs?: boolean; line?: boolean; russian?: boolean }) {
  const [upper, setUpper] = useState(false), [ru, setRu] = useState(!!russian && getLang() === "ru"), [sign, setSign] = useState(false), x = t().keys;
  const send = useRef(onKey), pressed = useRef(false), timer = useRef(0);
  send.current = onKey;
  const stop = () => clearTimeout(timer.current);
  useEffect(() => stop, []);
  const act = (key: string) => {
    if (key === "shift") return setUpper((on) => !on);
    if (key === "signs") return setSign((on) => !on);
    if (key === "lang") { setRu((on) => !on); return setSign(false); }
    send.current(upper && !sign && [...key].length === 1 ? key.toLocaleUpperCase("de") : key);
    if (key !== "back") setUpper(false);
    if (key === " ") setSign(false);
  };
  const again = () => { send.current("back"); timer.current = window.setTimeout(again, 80); };
  const on = (key: string) => ({
    type: "button" as const, tabIndex: -1, "data-key": key,
    onPointerDown: (e: PointerEvent) => { if (e.button) return; e.preventDefault(); pressed.current = true; act(key); if (key === "back") { stop(); timer.current = window.setTimeout(again, 420); } },
    onPointerUp: stop, onPointerCancel: () => { stop(); pressed.current = false; }, onPointerLeave: stop,
    // VoiceOver and other helpers may press a key without touching the screen.
    onClick: () => { if (!pressed.current) act(key); pressed.current = false; },
  });
  const { rows, cols } = sign ? SIGN : ru ? RU : DE;
  return (
    <div class="keys all" lang={ru ? "ru" : "de"}>{rows.map((row, i) => <div key={row} style={{ "--cols": cols[i] }}>
      {i === 3 && !sign && <button {...on("shift")} class="side" aria-label={x.shift} aria-pressed={upper}><span><Sign d={SHIFT} /></span></button>}
      {/* There is no capital ß in use, so it stays small. */}
      {[...row].map((c) => <button key={c} {...on(c)}><span>{upper && c !== "ß" ? c.toLocaleUpperCase("de") : c}</span></button>)}
      {i === 3 && <button {...on("back")} class="side" aria-label={x.back}><span><Sign d={BACK} /></span></button>}
    </div>)}
      <div class="last">
        {signs && <button {...on("signs")} class="side" aria-label={sign ? x.letters : x.signs}><span>{sign ? "abc" : "123"}</span></button>}
        {russian && <button {...on("lang")} class="side" aria-label={ru ? x.german : x.russian}><span>{ru ? "DE" : "RU"}</span></button>}
        {signs && <button {...on(",")}><span>,</span></button>}
        <button {...on(" ")} class="space" aria-label={x.space}><span /></button>
        {signs && <button {...on(".")}><span>.</span></button>}
        {line && <button {...on("\n")} class="side" aria-label={x.line}><span><Sign d={ENTER} /></span></button>}
      </div>
    </div>
  );
}
