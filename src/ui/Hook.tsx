import type { ComponentChildren } from "preact";
import { useLayoutEffect, useRef, useState } from "preact/hooks";
import { givenHook, hookOf, OWN_LENGTH, setHook } from "../lib/hooks";
import { t } from "../text";
import { isTouch, Keyboard, LineText, placeAt, useLine } from "./Keyboard";
import { Button, HookText, keepInSight, Marked } from "./parts";
import { getLive, note, update } from "./store";

const Pencil = () => <svg viewBox="0 0 24 24" width={24} height={24} fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M4.5 19.5l1-4.6L16.2 4.2l3.6 3.6L9.1 18.5z" /></svg>;

/** Cards that come out from under the word: the black one after a mistake, and the hook from under that. */
const Tucks = ({ above, children }: { above: ComponentChildren; children?: ComponentChildren }) => (
  above || children ? <div class="tucks">{above}{children && <section class="card hook tuck">{children}</section>}</div> : null
);

/** The hook of a word under its answer. `above`: the black card. `none`: this question has no hook. `edit`: with the pencil, after a word that could not be written. A word without a hook then shows how to add one. */
export function HookCard({ id, above, none, edit, writing, onWriting }: { id: string; above: ComponentChildren; none: boolean; edit: boolean; writing: boolean; onWriting: (on: boolean) => void }) {
  const hook = none ? null : hookOf(getLive().state, id), x = t().words;
  if (writing) return <HookField id={id} above={above} onClose={() => onWriting(false)} />;
  return <Tucks above={above}>{hook ? <>
    <div class="hook-line"><HookText text={hook.text} />{edit && <button type="button" class="pencil" aria-label={x.editHook} onClick={() => onWriting(true)}><Pencil /></button>}</div>
    {hook.note && <p class="small"><Marked text={hook.note} /></p>}
  </> : edit && <button type="button" class="add-hook" onClick={() => onWriting(true)}>{x.addHook}<Pencil /></button>}</Tucks>;
}

interface FieldProps { text: string; setText: (text: string) => void; /** The hook of the app, which comes back when nothing is written. */ hint: string; above: ComponentChildren; save: () => void; onClose: () => void }
/** The hook as a text field, in the same place. */
function HookField({ id, above, onClose }: { id: string; above: ComponentChildren; onClose: () => void }) {
  const { state } = getLive(), before = state.hooks?.[id] ?? "", [text, setText] = useState(before);
  const hint = givenHook(state, id)?.text.replaceAll("*", "") ?? "";
  const save = () => {
    if (text.trim() !== before) { update((s) => setHook(s, id, text)); note({ k: "hook", card: id, text: text.trim() }); }
    onClose();
  };
  const Field = isTouch() ? TypedHook : SystemHook;
  return <Field {...{ text, setText, hint, above, save, onClose }} />;
}
const Choice = ({ save, onClose }: FieldProps) => <><Button quiet onClick={onClose}>{t().words.cancel}</Button><Button onClick={save}>{t().words.saveHook}</Button></>;

/** On a phone. The keyboard lies over the buttons of the screen. It is not inside the stack of cards, because that lies under the word. */
function TypedHook(p: FieldProps) {
  const box = useRef<HTMLDivElement>(null), panel = useRef<HTMLDivElement>(null);
  const { at, press, place } = useLine(p.text, p.setText, p.save, { free: true, max: OWN_LENGTH });
  useLayoutEffect(() => keepInSight(box.current!, panel.current!), [at, p.text]);
  return <>
    <Tucks above={p.above}><div class="hook-text text-field own" ref={box} role="textbox" aria-label={t().words.ownHook} onClick={(e) => place(placeAt(e.currentTarget, e.clientX, e.clientY))}>
      <span class="hidden">{p.text}</span><LineText text={p.text} at={at} />{!p.text && <span class="soft">{p.hint}</span>}</div></Tucks>
    <div class="over-text" ref={panel}><div class="card board"><Keyboard onKey={press} signs russian /></div><div class="foot"><Choice {...p} /></div></div>
  </>;
}
function SystemHook(p: FieldProps) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => { const el = ref.current!; el.focus({ preventScroll: true }); el.setSelectionRange(p.text.length, p.text.length); }, []);
  return <Tucks above={p.above}>
    <textarea ref={ref} class="hook-text" rows={2} maxLength={OWN_LENGTH} aria-label={t().words.ownHook} placeholder={p.hint} value={p.text} onInput={(e) => p.setText(e.currentTarget.value)}
      onKeyDown={(e) => { if (e.isComposing) return; if (e.key === "Enter") { e.preventDefault(); p.save(); } else if (e.key === "Escape") p.onClose(); }} />
    <div class="hook-buttons"><Choice {...p} /></div>
  </Tucks>;
}
