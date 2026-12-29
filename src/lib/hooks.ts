import { HOOKS } from "../content";
import { getLang } from "./lang";
import type { State } from "./types";

/* Hooks to remember words by: a Russian sentence with a Russian word in it that leads to the German one. On the screen they are called «Подсказка». */

/** The longest one a learner can write: two lines on the iPhone 16. With three the hint would cover the question. */
export const OWN_LENGTH = 70;
/** So many letters fit on one line of the iPhone 16. The hooks of the app are never longer. */
export const LINE = 38;
/** `text`: the counterpart stands between stars. `note`: about a real relation. It may contain the German word, so it is shown only after the answer. `own`: written by the learner. */
export interface Hook { text: string; note?: string; own?: true }

/** The hook of the app, or the one Claude wrote for a marked word. */
export function givenHook(s: State, id: string): Hook | null {
  const made = s.marked?.words[id]?.card?.hook;
  return HOOKS.get(id) ?? (made ? { text: made } : null);
}
/** What is shown for a word. The learner's own hook comes first. There are none in English. */
export function hookOf(s: State, id: string): Hook | null {
  if (getLang() !== "ru") return null;
  const own = s.hooks?.[id];
  return own ? { text: own, own: true } : givenHook(s, id);
}
/** Saves the learner's own hook. An empty one brings the one of the app back. */
export function setHook(s: State, id: string, text: string) {
  const own = [...text.trim().replace(/\s+/g, " ")].slice(0, OWN_LENGTH).join("");
  if (own) (s.hooks ??= {})[id] = own; else delete s.hooks?.[id];
}

/** Whether a hook has a counterpart and gives nothing away: a German word would need Latin letters. */
export const isHook = (text: string) => /^[^*]*(\*[^*\s][^*]*\*[^*]*)+$/.test(text) && /[а-яё]/i.test(text) && !/[a-zäöüß]/i.test(text) && text.length <= OWN_LENGTH;
