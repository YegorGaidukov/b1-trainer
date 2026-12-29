import type { ComponentChildren, ComponentProps } from "preact";
import { useContext, useLayoutEffect, useRef, useState } from "preact/hooks";
import type { Verdict } from "../lib/answer";
import { secondsSince, type Given } from "../lib/journal";
import { chime } from "../lib/chime";
import { fieldsOf } from "../lib/typing";
import { say, stopSaying, type Sound } from "../lib/speech";
import type { Word } from "../content";
import { articleRule } from "../lib/article";
import { getLang, tr } from "../lib/lang";
import { LINE } from "../lib/hooks";
import type { Slip } from "../lib/slips";
import { t } from "../text";
import { isTouch, Keyboard, LineField, LineText, placeAt, useLine } from "./Keyboard";
import { tied, whole } from "./lines";
import { MephiButton } from "./Mephi";
import { ScreenName, update, useLive, type Screen } from "./store";

/** A big word. Its size comes from the styles and gets smaller only when its longest part would not fit on one line. */
export function FitWord({ text, as: Tag = "span" }: { text: string; as?: "span" | "h1" | "h2" }) {
  const box = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const el = box.current!, inner = el.firstElementChild as HTMLElement;
    let alive = true;
    const fit = () => {
      if (!alive || !el.clientWidth) return;
      inner.style.fontSize = "100px"; inner.style.width = "min-content";
      const longest = inner.getBoundingClientRect().width;
      inner.style.width = "";
      inner.style.fontSize = `${Math.min(parseFloat(getComputedStyle(el).fontSize), ((el.clientWidth - 2) / longest) * 100)}px`;
    };
    fit();
    void document.fonts.load('500 40px "Inter Tight Variable"').then(fit);
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => { alive = false; ro.disconnect(); };
  }, [text]);
  return <Tag class={text.length > 16 ? "fit long" : "fit"} ref={box as never}><span>{text}</span></Tag>;
}

const Icon = ({ d, size = 24 }: { d: string; size?: number }) => <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d={d} /></svg>;
export const Arrow = ({ size }: { size?: number }) => <Icon size={size} d="M5 5l14 14M19 7v12H7" />;
export const Check = ({ size }: { size?: number }) => <Icon size={size} d="M4 13l5 5L20 6" />;
export const Close = ({ onClick }: { onClick: () => void }) => <button type="button" class="close" aria-label={t().close} onClick={onClick}><Icon size={26} d="M5 5l14 14M19 5L5 19" /></button>;
export const Minutes = ({ n }: { n: number }) => <span class="min">{n}<small> {t().min}</small></span>;

/** German stands between stars, and in Theorie now and then a Russian word. */
export const Marked = ({ text }: { text: string }) => <>{whole(text).split("*").map((x, i) => (i % 2 ? <b key={i} lang={/[а-яё]/i.test(x) ? undefined : "de"}>{x}</b> : x))}</>;

/** Two contents in one place. The space fits both, so nothing around them moves when one fades into the other. */
export const Swap = ({ on, front, back }: { on: boolean; front: ComponentChildren; back: ComponentChildren }) => (
  <div class="swap"><div class={on ? "off" : ""}>{front}</div><div class={on ? "" : "off"}>{back}</div></div>
);

/** der, die and das, each in its colour. Once `it` is known, that one stays and its colour fills the card. This is what explains the colours. */
export const Articles = ({ it }: { it?: string | null }) => (
  <p class={`articles${it ? " known" : ""}`} lang="de">{["der", "die", "das"].map((a) => <span key={a} class={a === it ? `${a} it` : a} aria-hidden={a !== it}>{a}</span>)}</p>
);

/** Why the noun has its article, if there is a rule. An article on its own has its colour. */
export const ArticleRule = ({ word }: { word: Word }) => {
  const rule = articleRule(word);
  return rule ? <p class="article-rule">{whole(tr(rule)).split("*").map((x, i) => (i % 2 ? <b key={i} lang="de" class={/^(der|die|das)$/.test(x) ? x : undefined}>{x}</b> : x))}</p> : null;
};

/** The sentence of an exercise. The answers fade into the gaps, and the lines are already long enough for them. `parts`: text, gap, text, and so on. */
export const Gaps = ({ parts, ok }: { parts: string[]; ok?: boolean }) => (
  <Swap on={ok !== undefined}
    front={<h2 class="gap" lang="de">{tied(parts.map((x, i) => (i % 2 ? <span key={i} class="blank" role="img" aria-label={t().gap} /> : x)))}</h2>}
    back={<h2 class="gap" lang="de">{tied(parts.map((x, i) => (i % 2 ? <b key={i} class={ok === false ? "fixed" : ""}>{x}</b> : x)))}</h2>} />
);
export const Gap = ({ before, after, answer, ok }: { before: string; after: string; answer: string; ok?: boolean }) => <Gaps parts={[before, answer, after]} ok={ok} />;

/** What was answered to the exercise `id`. It is empty again as soon as the id changes, so the screen itself can stay. */
export function useAnswer(id: string | number) {
  const [last, set] = useState<{ id: string | number; text: string; verdict: Verdict | null; given: Given | null }>({ id, text: "", verdict: null, given: null });
  const now = last.id === id ? last : { id, text: "", verdict: null, given: null };
  const seconds = useSeconds(id);
  return {
    /** The same for the learning log. */
    given: now.given,
    text: now.text, verdict: now.verdict,
    setText: (text: string) => set({ ...now, text }),
    settle: (verdict: Verdict, text = now.text, skipped = false): Given => {
      const given = now.given ?? { said: text.trim(), ...verdict, skipped, s: seconds() };
      if (!now.verdict) { set({ id, text, verdict, given }); if (!skipped) chime(verdict.ok); }
      return given;
    },
  };
}
/** Seconds since the question with this id appeared. */
export function useSeconds(id: string | number) {
  const start = useRef({ id, at: Date.now() });
  if (start.current.id !== id) start.current = { id, at: Date.now() };
  return () => secondsSince(start.current.at);
}

/** For VoiceOver: one region that is always there (in App) and whose text changes. */
export const announce = (text: string) => { const el = document.getElementById("announce"); if (el) el.textContent = text; };

/** What has just appeared under the finger ignores it for a moment. Otherwise the second half of a double tap answers the next question, or skips the explanation of this one. */
const SETTLE = 350;
function useSettled() {
  const born = useRef(performance.now());
  return () => performance.now() - born.current > SETTLE;
}

/** `focused`: Enter goes on. Only with a real keyboard, because on a phone it would do nothing but draw a frame. */
export function Button({ quiet, forward, focused, children, onClick, ...p }: Omit<ComponentProps<"button">, "onClick"> & { quiet?: boolean; forward?: boolean; focused?: boolean; onClick?: () => void }) {
  const settled = useSettled(), ref = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => { if (focused && matchMedia("(pointer: fine)").matches) ref.current!.focus({ preventScroll: true }); }, []);
  return <button type="button" {...p} ref={ref} onClick={() => { if (settled()) onClick?.(); }} class={quiet ? "btn quiet" : forward ? "btn go" : "btn"}>{children}{forward && <Arrow />}</button>;
}

/** Ends a part of the exam. While something is open it asks once more, because the end shows every answer. `onStay` goes to what is open. */
export function Finish({ open, onFinish, onStay }: { open: number; onFinish: () => void; onStay: () => void }) {
  // How many were open when it asked. Another answer takes the question back.
  const [asked, ask] = useState(0), x = t().reading;
  if (!open) return <Button key="done" onClick={onFinish}>{x.finish(0)}</Button>;
  if (asked !== open) return <Button key="ask" quiet onClick={() => ask(open)}>{x.finish(open)}</Button>;
  return <div class="sure"><Button key="sure" quiet onClick={onFinish}>{x.finishAnyway}</Button><Button key="stay" onClick={() => { ask(0); onStay(); }}>{x.answerOpen(open)}</Button></div>;
}

/** The hint for an answer: the button beside the line, and the card that slides out from behind the typing card and back. `text`: the counterpart stands between stars. */
export interface Hint { text: string; open: boolean; onToggle: () => void }
const PUZZLE = "M12 2L15.6 5.6C18 -0.7 24.7 6 18.4 8.4L22 12L18.4 15.6C16 9.3 9.3 16 15.6 18.4L12 22L8.4 18.4C6 24.7 -0.7 18 5.6 15.6L2 12L5.6 8.4C8 14.7 14.7 8 8.4 5.6L12 2Z";
/** Keeps the focus in the field, so that typing goes on after a look at the hint. */
const HintKey = ({ hint }: { hint: Hint }) => <button type="button" class="hint-key" aria-label={t().words.hint} aria-expanded={hint.open} onPointerDown={(e) => e.preventDefault()} onClick={hint.onToggle}>
  <svg viewBox="0 0 24 24" width={24} height={24} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={PUZZLE} /></svg></button>;
/** A long one of the learner is smaller, so that it covers nothing of the question when it comes out as a hint. */
export const HookText = ({ text }: { text: string }) => <p class={text.replaceAll("*", "").length > LINE ? "hook-text long" : "hook-text"}><Marked text={text} /></p>;
const Peek = ({ hint, down, children }: { hint?: Hint; /** The card comes out below, where there is no keyboard. */ down?: boolean; children: ComponentChildren }) => (
  hint ? <div class={`peek${down ? " down" : ""}${hint.open ? " open" : ""}`}>{children}<div class="card hook" aria-hidden={!hint.open}><HookText text={hint.text} /></div></div> : <>{children}</>
);

/** An answer to type, with its two buttons. On a phone it comes with the keyboard of the app, and all of it stays at the bottom. `nudge`: what to change before the answer counts. `signs`: with digits and signs. `phone`: the answer needs characters that only the keyboard of the phone has. `two`: a field for each of two words, for answers that always have two, so that it gives nothing away. `translation`: the answer is in Russian or English. `hint`: only with one field. */
export function TypeIt({ text, setText, check, skip, nudge, translation, label = translation ? t().answerTranslated : t().answerInGerman, signs, phone, two, hint }: { text: string; setText: (t: string) => void; check: () => void; skip: () => void; nudge?: string | false; label?: string; signs?: boolean; phone?: boolean; two?: boolean; translation?: boolean; hint?: Hint }) {
  const own = isTouch() && !phone;
  const line = <p class="nudge" role="status">{nudge}</p>;
  const foot = <div class="foot"><Button quiet onClick={skip}>{t().dontKnow}</Button><Button disabled={emptyField(text, two) >= 0} onClick={check}>{t().check}</Button></div>;
  return own ? <>{line}<div class="dock typing"><Peek hint={hint}><TypedLine value={text} onInput={setText} onEnter={check} label={label} signs={signs} two={two} translation={translation} hint={hint} /></Peek>{foot}</div></>
    : <><Peek hint={hint} down><AnswerField value={text} onInput={setText} onEnter={check} label={label} two={two} translation={translation} hint={hint} /></Peek>{line}{foot}</>;
}
/** The first field without a word, or -1. */
const emptyField = (text: string, two?: boolean) => fieldsOf(text, two).findIndex((x) => !x.trim());
const nameOf = (label: string, i: number, two?: boolean) => (two ? `${label}, ${t().of(i + 1, 2)}` : label);
const rowOf = (two?: boolean, hint?: Hint) => (two ? "fields two" : hint ? "fields hinted" : "fields");
function TypedLine({ value, onInput, onEnter, label, signs, two, translation, hint }: { value: string; onInput: (v: string) => void; onEnter: () => void; label: string; signs?: boolean; two?: boolean; translation?: boolean; hint?: Hint }) {
  const enter = () => { const open = emptyField(value, two); if (two && open >= 0) place(0, open); else onEnter(); };
  const { at, field, press, place } = useLine(value, onInput, enter, { two });
  return <div class="card answer board"><div class={rowOf(two, hint)}>{fieldsOf(value, two).map((x, i) => <LineField key={i} text={x} at={i === field ? at : null} label={nameOf(label, i, two)} lang={translation ? getLang() : "de"} onPlace={(n) => place(n, i)} />)}{hint && <HintKey hint={hint} />}</div><Keyboard onKey={press} signs={signs} russian={translation} /></div>;
}
/** Scrolls so that the cursor of a field is between the title and the panel with the keys. */
export function keepInSight(field: Element, panel: Element) {
  const caret = field.querySelector(".caret")?.getBoundingClientRect();
  if (!caret) return;
  const bottom = panel.getBoundingClientRect().top - 40, top = field.closest("main")!.querySelector(".bar")!.getBoundingClientRect().bottom + 12;
  if (caret.bottom > bottom) scrollBy(0, caret.bottom - bottom); else if (caret.top < top) scrollBy(0, caret.top - top);
}
/** A longer text on a phone. The keyboard comes with a tap on the text and lies over the button of the screen until "Done". */
function TypedText({ value, onInput, label, rows }: { value: string; onInput: (v: string) => void; label: string; rows: number }) {
  const [open, setOpen] = useState(false), box = useRef<HTMLDivElement>(null), panel = useRef<HTMLDivElement>(null);
  const { at, press, place } = useLine(value, onInput, () => press("\n"), { on: open, free: true });
  // The cursor stays between the title and the keys.
  useLayoutEffect(() => { if (open) keepInSight(box.current!, panel.current!); }, [open, at, value]);
  return <>
    <div class="card answer long"><div class="field text-field own" ref={box} role="textbox" aria-multiline="true" aria-label={label} lang="de" style={{ "--rows": rows }}
      onClick={(e) => { place(placeAt(e.currentTarget, e.clientX, e.clientY)); setOpen(true); }}><span class="hidden">{value}</span><LineText text={value} at={open || !value ? at : null} /></div></div>
    {open && <div class="over-text" ref={panel}><div class="card board"><Keyboard onKey={press} signs line /></div><div class="foot"><Button onClick={() => setOpen(false)}>{t().keys.done}</Button></div></div>}
  </>;
}

/** A field for the keyboard of the phone or the computer, which may not correct anything: every answer has to be the learner's own. */
export function AnswerField({ rows = 14, ...p }: { value: string; onInput: (v: string) => void; onEnter?: () => void; label: string; long?: boolean; rows?: number; two?: boolean; translation?: boolean; hint?: Hint }) {
  return p.long && isTouch() ? <TypedText value={p.value} onInput={p.onInput} label={p.label} rows={rows} /> : <SystemField {...p} rows={rows} />;
}
function SystemField({ value, onInput, onEnter, label, long, rows, two, translation, hint }: { value: string; onInput: (v: string) => void; onEnter?: () => void; label: string; long?: boolean; rows: number; two?: boolean; translation?: boolean; hint?: Hint }) {
  // `ref` is the first field, `last` the one that was used last, where ä ö ü ß go.
  const ref = useRef<HTMLInputElement & HTMLTextAreaElement>(null), last = useRef(0), box = useRef<HTMLDivElement>(null);
  const texts = fieldsOf(value, two), fields = () => box.current!.querySelectorAll<HTMLInputElement>(".field");
  // Two words that come at once into the first field, pasted or spoken, fill both.
  const put = (i: number, text: string) => {
    const spill = two && !i && text.trimStart().includes(" ");
    onInput(spill ? [text.trim(), texts[1]].filter(Boolean).join(" ") : texts.map((x, k) => (k === i ? (two ? text.trimStart() : text) : x)).join(" "));
    if (spill) fields()[1].focus();
  };
  // This still belongs to the tap that brought the question, so the iPhone opens its keyboard. While the screen slides in, Stack does it at the end.
  useLayoutEffect(() => { if (!long && !ref.current!.closest(".over, .under")) ref.current!.focus({ preventScroll: true }); }, []);
  const add = (ch: string) => {
    const i = last.current, text = texts[i], el = fields()[i], a = el.selectionStart ?? text.length, b = el.selectionEnd ?? a;
    put(i, text.slice(0, a) + ch + text.slice(b));
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(a + 1, a + 1); });
  };
  const onKey = (e: KeyboardEvent, i: number) => {
    if (e.isComposing) return;
    const el = e.currentTarget as HTMLInputElement, to = (k: number) => { e.preventDefault(); fields()[k].focus(); };
    if (e.key === "Enter") { const open = emptyField(value, two); if (two && open >= 0) return to(open); e.preventDefault(); onEnter?.(); }
    // As on the keyboard of the app, see editIn.
    else if (two && e.key === " " && !i) { if (el.value) to(1); else e.preventDefault(); }
    else if (e.key === "Backspace" && i && !el.selectionEnd) to(0);
  };
  const plain = { lang: translation ? getLang() : "de", placeholder: " ", autocomplete: "off", autocorrect: "off", autocapitalize: "off", spellcheck: false } as const;
  return (
    <div class={`card answer${long ? " long" : two ? " split" : " topic"}`} ref={box}>
      {long ? <textarea {...plain} ref={ref} aria-label={label} value={value} class="field" rows={rows} onInput={(e) => onInput(e.currentTarget.value)} />
        : <div class={rowOf(two, hint)}>{texts.map((x, i) => <input key={i} {...plain} ref={i ? undefined : ref} aria-label={nameOf(label, i, two)} value={x} class="field" enterkeyhint="go" onFocus={() => { last.current = i; }} onInput={(e) => put(i, e.currentTarget.value)} onKeyDown={(e) => onKey(e, i)} />)}{hint && <HintKey hint={hint} />}</div>}
      {!translation && <div class="keys">
        {["ä", "ö", "ü", "ß"].map((c) => <button type="button" key={c} onPointerDown={(e) => e.preventDefault()} onClick={() => add(c)}>{c}</button>)}
      </div>}
    </div>
  );
}

/** Reads German aloud. While it speaks the button stops it, so a learner who hears nothing knows that it is the phone. */
export function Hear({ text, label, quiet }: { text: string; label?: string; quiet?: boolean }) {
  const [sound, setSound] = useState<Sound>("off");
  const on = sound === "on";
  return <>
    <button type="button" class={quiet ? "btn quiet" : "link"} onClick={() => (on ? stopSaying() : say(text, setSound))}><Swap on={on} front={label ?? t().listen} back={t().stop} /></button>
    {sound === "failed" && <span class="small" role="status">{t().noSound}</span>}
  </>;
}

export function Report({ id }: { id: string }) {
  const [sent, setSent] = useState(false);
  return sent ? <span class="small">{t().reported}</span>
    : <button type="button" class="link" onClick={() => { update((s) => { s.reports.push({ id, at: Date.now() }); }); setSent(true); }}>{t().report}</button>;
}

/** The answers to choose from, together in one card. */
export const Options = ({ children }: { children: ComponentChildren }) => <div class="card topic options">{children}</div>;
export function Option({ text, lang, unsure, onClick }: { text: string; lang?: string; unsure?: boolean; onClick: () => void }) {
  const settled = useSettled();
  return <button type="button" lang={lang} class={unsure ? "unsure" : undefined} onClick={() => { if (settled()) onClick(); }}>{text}{!unsure && <Arrow size={26} />}</button>;
}

/** What exactly was wrong, where the app can tell. */
export const SlipText = ({ slip }: { slip: Slip }) => {
  const x = t().slip;
  return <Marked text={slip.kind === "order" ? x.order : slip.want ? x.person(slip.said, slip.saidFor, slip.want, slip.wantFor) : x.look(slip.said, slip.saidFor, slip.wantFor)} />;
};

/** What came of an answer: the colour of the topic when it was right, black with the right answer when it was not. */
export const Outcome = ({ ok, note, wrote, answer, why, slip }: { ok: boolean; note?: string; wrote: string; answer: string; why: string; /** Stands before the reason, because it is about this answer. */ slip?: ComponentChildren }) => (
  <section class={`card why ${ok ? "topic" : "black"}`}>
    <p class="result"><span>{ok ? note ?? t().right : <>{t().notYet}.{wrote && <> {t().youWrote} <q lang="de">{wrote}</q></>}</>}</span>{ok && <Check size={28} />}</p>
    {!ok && <p class="right-answer" lang="de">{answer}</p>}
    {slip && <p>{slip}</p>}
    <p>{whole(why)}</p>
  </section>
);

/** Where there is something to learn. Mephi is there, and words can be marked. Not in the starting test, and not where only settings and dates stand. */
const LEARNING: Screen[] = ["words", "tenses", "grammar", "writing", "exam", "gaps", "heard", "reading", "part", "stories", "story", "mine", "theory", "rule"];
/** Here German is only forms, or the list of marked words itself. Mephi can still be asked. */
const NO_MARKS: Screen[] = ["tenses", "mine"];
/** Screens whose colour is not that of Wörter. */
const TOPIC: Partial<Record<Screen, string>> = { tenses: "tenses", grammar: "grammar", writing: "writing", reading: "reading", part: "reading", exam: "exam", gaps: "exam", heard: "exam", theory: "grammar", rule: "grammar" };

/** `pinned` stays under the title while the rest scrolls. `count` stands small beside a short title, so that nothing moves when it comes. */
export function Session({ title, lang, sub, count, done, total, pinned, onClose, children }: { title: string; lang?: string; sub?: string; count?: ComponentChildren; done?: number; total?: number; pinned?: ComponentChildren; onClose: () => void; children: ComponentChildren }) {
  const line = total ? t().of((done ?? 0) + 1, total) : sub;
  const screen = useContext(ScreenName) as Screen, learn = LEARNING.includes(screen), awake = useLive().awake && learn;
  // While Mephi is on, what to do stands in place of the second line, or of the title where there is none.
  const orHint = (text: string) => (learn ? <span class="swap"><span class={awake ? "off" : ""}>{text}</span><span class={awake ? "tap-hint" : "off tap-hint"} lang={getLang()}>{t().ask.tap}</span></span> : text);
  return (
    <main class={`session${learn ? " learn" : ""}${NO_MARKS.includes(screen) ? " plain-text" : ""}`} data-topic={TOPIC[screen]}>
      <header class="head bar">
        <div><h1 lang={lang}>{line ? title : orHint(title)}{count && <span class="count" lang={getLang()}>{count}</span>}</h1>{line && <p class="sub">{orHint(line)}</p>}</div>
        {learn && <MephiButton />}
        <Close onClick={onClose} />
        {pinned && <div class="pinned">{pinned}</div>}
      </header>
      {children}
    </main>
  );
}
