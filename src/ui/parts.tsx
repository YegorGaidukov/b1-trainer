import type { ComponentChildren, ComponentProps } from "preact";
import { useLayoutEffect, useRef, useState } from "preact/hooks";
import type { Verdict } from "../lib/answer";
import { secondsSince, type Given } from "../lib/journal";
import { say, stopSaying, type Sound } from "../lib/speech";
import type { Word } from "../content";
import { articleRule } from "../lib/article";
import { tr } from "../lib/lang";
import { t } from "../text";
import { update } from "./store";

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
/** Mephi, the mascot. He glances up, and down at the answer once there is one. When he has nothing to do, his eyes wander a little. They are holes, so the surface shows through. */
export const Mascot = ({ reading, busy }: { reading?: boolean; busy?: boolean }) => (
  <svg class={`mascot${reading ? " reading" : ""}${busy ? "" : " idle"}`} viewBox="361 982 424 412" aria-hidden="true">
    <path d="M783.6,1158.9c-3.2-9-41.6-38.9-88.2-68.8-30.9-19.8-65.5-35.8-95.7-59.5-8.3-4.7-55.8-49-65.4-48.3-10.9.8-24.3,17.8-31.8,25.4-24.1,29.9-36.7,70.5-68.8,94.4-21.3,22.9-37.3,49.5-49.2,78.1-6.1,14.5-24.2,32.1-23,42.6s19.4,17.3,28.7,25.2c29.9,26.9,63.1,40.9,97.3,62.8,35.1,22.5,47.2,32.6,80,52.9,8.2,3.4,36,31.8,48.9,30,7.7-2.7,24.8-32.4,46.2-62.1,20.6-28.7,45.4-57.2,58.1-74.7,10.8-15.6,19.5-33.1,31.8-47.9,7.8-15,37.3-32.6,31.1-50.2ZM552.6,1214.5c-12.8,14.3-43.2,21.7-56.8,23.4-16.9,2.1-40.3-1.1-53.5-11.9-12-9.9-5-11.9,2.5-19.4,11.2-11.2,21.5-23.8,35.4-31.6,10.4-5.9,26.4-12.4,35.9-14.1s18.2.9,23.2,5.5c5,4.6,8.5,11.4,9.9,17.7,1,4.6,9.5,23.7,3.5,30.4ZM692.5,1180.4c-6.7,3.4-33.4,15-40,15-26-.1-79.1,10.8-57.1-18.3s24.2-33,38.9-43c16.7-8,34.5-17.6,46.6-8.1,8.3,5.5,12.6,5.3,17.9,15.1,12.6,19.9,15.4,25.5-6.2,39.2Z" />
    <g class="pupils"><circle cx="520" cy="1186" r="30" /><circle cx="672" cy="1145" r="29" /></g>
  </svg>
);
export const Minutes = ({ n }: { n: number }) => <span class="min">{n}<small> {t().min}</small></span>;

/** German stands between stars. */
export const Marked = ({ text }: { text: string }) => <>{text.split("*").map((x, i) => (i % 2 ? <b key={i} lang="de">{x}</b> : x))}</>;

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
  return rule ? <p class="article-rule">{tr(rule).split("*").map((x, i) => (i % 2 ? <b key={i} lang="de" class={/^(der|die|das)$/.test(x) ? x : undefined}>{x}</b> : x))}</p> : null;
};

/** The sentence of an exercise. The answer fades into the gap, and the lines are already long enough for it. */
export const Gap = ({ before, after, answer, ok }: { before: string; after: string; answer: string; ok?: boolean }) => (
  <Swap on={ok !== undefined}
    front={<h2 class="gap" lang="de">{before}<span class="blank" role="img" aria-label={t().gap} />{after}</h2>}
    back={<h2 class="gap" lang="de">{before}<b class={ok === false ? "fixed" : ""}>{answer}</b>{after}</h2>} />
);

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
      if (!now.verdict) set({ id, text, verdict, given });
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

export const Button = ({ quiet, forward, children, ...p }: ComponentProps<"button"> & { quiet?: boolean; forward?: boolean }) =>
  <button type="button" {...p} class={quiet ? "btn quiet" : forward ? "btn go" : "btn"}>{children}{forward && <Arrow />}</button>;

/** A field the phone may not correct: every answer has to be the learner's own. */
export function AnswerField({ value, onInput, onEnter, label, long }: { value: string; onInput: (v: string) => void; onEnter?: () => void; label: string; long?: boolean }) {
  const ref = useRef<HTMLInputElement & HTMLTextAreaElement>(null);
  const add = (ch: string) => {
    const el = ref.current!, a = el.selectionStart ?? value.length, b = el.selectionEnd ?? a;
    onInput(value.slice(0, a) + ch + value.slice(b));
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(a + 1, a + 1); });
  };
  const plain = { ref, lang: "de", "aria-label": label, placeholder: " ", value, autocomplete: "off", autocorrect: "off", autocapitalize: "off", spellcheck: false } as const;
  return (
    <div class={`card lilac answer${long ? " long" : ""}`}>
      {long ? <textarea {...plain} class="field" rows={14} onInput={(e) => onInput(e.currentTarget.value)} />
        : <input {...plain} class="field" autofocus enterkeyhint="go" onInput={(e) => onInput(e.currentTarget.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); onEnter?.(); } }} />}
      <div class="keys">
        {["ä", "ö", "ü", "ß"].map((c) => <button type="button" key={c} onPointerDown={(e) => e.preventDefault()} onClick={() => add(c)}>{c}</button>)}
      </div>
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
export const Options = ({ children }: { children: ComponentChildren }) => <div class="card lilac options">{children}</div>;
export const Option = ({ text, lang, onClick }: { text: string; lang?: string; onClick: () => void }) => <button type="button" lang={lang} onClick={onClick}>{text}<Arrow size={26} /></button>;

/** What came of an answer: lilac when it was right, black with the right answer when it was not. */
export const Outcome = ({ ok, note, wrote, answer, why }: { ok: boolean; note?: string; wrote: string; answer: string; why: string }) => (
  <section class={`card why ${ok ? "lilac" : "black"}`}>
    <p class="result"><span>{ok ? note ?? t().right : <>{t().notYet}.{wrote && <> {t().youWrote} <q lang="de">{wrote}</q></>}</>}</span>{ok && <Check size={28} />}</p>
    {!ok && <p class="right-answer" lang="de">{answer}</p>}
    <p>{why}</p>
  </section>
);

/** `pinned` stays under the title while the rest scrolls. `stay` turns off swiping back, for screens where leaving by accident would lose answers. */
export function Session({ title, lang, sub, done, total, stay, pinned, onClose, children }: { title: string; lang?: string; sub?: string; done?: number; total?: number; stay?: boolean; pinned?: ComponentChildren; onClose: () => void; children: ComponentChildren }) {
  const line = total ? t().of((done ?? 0) + 1, total) : sub;
  return (
    <main class="session" data-stay={stay || undefined}>
      <header class="head bar">
        <div><h1 lang={lang}>{title}</h1>{line && <p class="sub">{line}</p>}</div>
        <Close onClick={onClose} />
        {pinned && <div class="pinned">{pinned}</div>}
      </header>
      {children}
    </main>
  );
}
