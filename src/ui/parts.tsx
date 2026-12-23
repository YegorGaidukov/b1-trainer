import type { ComponentChildren, ComponentProps } from "preact";
import { useLayoutEffect, useRef, useState } from "preact/hooks";
import { update } from "./store";

/** Sets a word across the whole width by changing the width of its letters, and its size only when that is not enough. */
export function FitWord({ text, size = 84, max = 120, weight = 800, as: Tag = "span" }: { text: string; size?: number; max?: number; weight?: number; as?: "span" | "h1" | "h2" }) {
  const box = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const el = box.current!, inner = el.firstElementChild as HTMLElement;
    let alive = true;
    const measure = (wdth: number) => { inner.style.fontVariationSettings = `"wdth" ${wdth}`; return inner.getBoundingClientRect().width; };
    const fit = () => {
      if (!alive || !el.clientWidth) return;
      const W = el.clientWidth - 1;
      inner.style.fontSize = "100px";
      const steps = [62, 80, 100, 125].map((w) => [w, measure(w) / 100] as const);
      const narrow = steps[0][1] * size, wide = steps[3][1] * size;
      let wdth = 62, px = size;
      if (narrow >= W) px = (W / steps[0][1]);
      else if (wide <= W) { wdth = 125; px = Math.min(max, W / steps[3][1]); }
      else for (let i = 0; i < 3; i++) {
        const a = steps[i][1] * size, b = steps[i + 1][1] * size;
        if (W >= a && W <= b) wdth = steps[i][0] + ((W - a) / (b - a)) * (steps[i + 1][0] - steps[i][0]);
      }
      inner.style.fontSize = `${px}px`;
      const got = measure(wdth);
      if (got > W) inner.style.fontSize = `${(px * W) / got}px`;
    };
    fit();
    void document.fonts.load(`${weight} 40px "Archivo Variable"`).then(fit);
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => { alive = false; ro.disconnect(); };
  }, [text, size, max, weight]);
  return <Tag class="fit" ref={box as never}><span style={{ fontWeight: weight }}>{text}</span></Tag>;
}

/** For VoiceOver: one region that is always there (in App) and whose text changes. */
export const announce = (text: string) => { const el = document.getElementById("announce"); if (el) el.textContent = text; };

export const Button = ({ quiet, ...p }: ComponentProps<"button"> & { quiet?: boolean }) =>
  <button type="button" {...p} class={quiet ? "btn quiet" : "btn"} />;

/** A field the phone may not correct: every answer has to be the learner's own. */
export function AnswerField({ value, onInput, onEnter, label, long }: { value: string; onInput: (v: string) => void; onEnter?: () => void; label: string; long?: boolean }) {
  const ref = useRef<HTMLInputElement & HTMLTextAreaElement>(null);
  const add = (ch: string) => {
    const el = ref.current!, a = el.selectionStart ?? value.length, b = el.selectionEnd ?? a;
    onInput(value.slice(0, a) + ch + value.slice(b));
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(a + 1, a + 1); });
  };
  const plain = { ref, lang: "de", "aria-label": label, value, autocomplete: "off", autocorrect: "off", autocapitalize: "off", spellcheck: false } as const;
  return (
    <div class={long ? "answer long" : "answer"}>
      {long ? <textarea {...plain} class="field" rows={14} onInput={(e) => onInput(e.currentTarget.value)} />
        : <input {...plain} class="field" autofocus enterkeyhint="go" onInput={(e) => onInput(e.currentTarget.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); onEnter?.(); } }} />}
      <div class="keys">
        {["ä", "ö", "ü", "ß"].map((c) => <button type="button" key={c} onPointerDown={(e) => e.preventDefault()} onClick={() => add(c)}>{c}</button>)}
      </div>
    </div>
  );
}

let german: SpeechSynthesisVoice | undefined;
export function say(text: string) {
  const s = window.speechSynthesis;
  if (!s) return;
  german ??= s.getVoices().filter((v) => v.lang.startsWith("de")).sort((a, b) => Number(/premium|enhanced|anna|petra/i.test(b.name)) - Number(/premium|enhanced|anna|petra/i.test(a.name)))[0];
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "de-DE"; u.rate = 0.92; if (german) u.voice = german;
  s.cancel(); s.speak(u);
}
export const Hear = ({ text }: { text: string }) => ("speechSynthesis" in window ? <button type="button" class="link" onClick={() => say(text)}>Listen</button> : null);

export function Report({ id }: { id: string }) {
  const [sent, setSent] = useState(false);
  return sent ? <span class="small">Noted. It is in Settings.</span>
    : <button type="button" class="link" onClick={() => { update((s) => { s.reports.push({ id, at: Date.now() }); }); setSent(true); }}>Report a mistake</button>;
}

export function Session({ title, done, total, onClose, children }: { title: string; done?: number; total?: number; onClose: () => void; children: ComponentChildren }) {
  return (
    <main class="session">
      <header class="bar">
        <button type="button" class="close" aria-label="Close" onClick={onClose}><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="2.5" /></svg></button>
        <span class="bar-title">{title}</span>
        {total ? <span class="small count">{done} of {total}</span> : null}
        {total ? <div class="track" role="progressbar" aria-valuenow={done} aria-valuemin={0} aria-valuemax={total} aria-label={title}><i style={{ transform: `scaleX(${(done ?? 0) / total})` }} /></div> : null}
      </header>
      {children}
    </main>
  );
}
