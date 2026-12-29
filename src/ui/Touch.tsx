import { useEffect } from "preact/hooks";
import { addMark, BLANK, placeIn, sentences, unmark } from "../lib/marks";
import type { Selected } from "../lib/sidekick";
import type { Place } from "../lib/types";
import { t } from "../text";
import { announce } from "./parts";
import { askAbout, fromHere, getLive, inStory, note, update, useLive } from "./store";

/*
 * Holding a German word marks it. While Mephi is switched on, a tap asks him about a word and dragging sideways about several.
 * Nothing in the texts has to be prepared for this: the word is found under the finger, and marks are painted over the text by the browser.
 */

const HOLD = 380, STILL = 10;
/** Where a hold does nothing: things to press, what is a card or a form already, the title, and the learner's own text. */
const NOT_HERE = "button, input, textarea, .own, .head > div:first-child, .fit, .articles, .persons, .hint, .meaning, .forms, .article-rule, .recent, .sheet, .hook, figure";
/** Numbers and letters of the exam sheet are not part of the text. */
const LABELS = ".no, .letter-of, .used";
const WORD = /[\p{L}\d]+(?:[’'-][\p{L}\d]+)*/gu;

interface Block { el: Element; text: string; nodes: { node: Text; start: number }[] }
/** A piece of a block's text. */
interface Hit { block: Block; start: number; end: number }

/** A gap to type into, in the sentences of Practice. */
const isGap = (el: Element) => el.matches(".typed");
const inGap = (el: Element) => (el instanceof HTMLInputElement ? el.value : el.textContent) || BLANK;

const inline = new WeakMap<Element, boolean>();
const isInline = (el: Element) => { let x = inline.get(el); if (x === undefined) inline.set(el, (x = getComputedStyle(el).display.startsWith("inline"))); return x; };
/** The paragraph a piece of text belongs to, or the German part of an English line. */
function blockOf(node: Node): Element {
  let el = node.parentElement!;
  while (!el.matches("[lang=de]") && isInline(el) && el.parentElement) el = el.parentElement;
  return el;
}
/** Text of a block with the place of every text node in it. `el` may hold other blocks, which are left out. Spaces that hold a line together, see lines.tsx, count as ordinary ones, because a mark is found again by its sentence. */
function readBlock(el: Element): Block {
  const block: Block = { el, text: "", nodes: [] };
  const walk = (parent: Node) => {
    for (const n of parent.childNodes) {
      if (n instanceof Text) { block.nodes.push({ node: n, start: block.text.length }); block.text += n.data.replace(/\u00a0/g, " "); }
      else if (n instanceof Element) {
        // A numbered gap counts as empty even with a word in it, so that a mark in its sentence is found again.
        if (n.matches(".blank, .slot")) block.text += BLANK;
        else if (isGap(n)) block.text += inGap(n);
        else if (n.localName === "br") block.text += "\n";
        else if (!n.matches(LABELS) && isInline(n)) walk(n);
      }
    }
  };
  walk(el);
  return block;
}
function rangeOf({ block, start, end }: Hit): Range {
  const at = (i: number, last: boolean) => block.nodes.findLast((n) => (last ? n.start < i : n.start <= i)) ?? block.nodes[0];
  const a = at(start, false), b = at(end, true), r = document.createRange();
  r.setStart(a.node, Math.min(start - a.start, a.node.length)); r.setEnd(b.node, Math.min(end - b.start, b.node.length));
  return r;
}
const textOfHit = (h: Hit) => h.block.text.slice(h.start, h.end);

/** The word at a point of the screen. Measured from the text itself, because the browser finds no position in text that cannot be selected. */
function wordAt(target: Element, x: number, y: number, only?: Block): Hit | null {
  const near = (r: DOMRect, dx = 3, dy = 5) => x >= r.left - dx && x <= r.right + dx && y >= r.top - dy && y <= r.bottom + dy;
  const range = document.createRange(), nodes = document.createTreeWalker(only?.el ?? target, NodeFilter.SHOW_TEXT);
  for (let n = nodes.nextNode() as Text | null; n; n = nodes.nextNode() as Text | null) {
    if (!n.data.trim() || n.parentElement!.closest(LABELS)) continue;
    range.selectNodeContents(n);
    if (![...range.getClientRects()].some((r) => near(r))) continue;
    for (const m of n.data.matchAll(WORD)) {
      range.setStart(n, m.index); range.setEnd(n, m.index + m[0].length);
      if (![...range.getClientRects()].some((r) => near(r))) continue;
      const block = only ?? readBlock(blockOf(n)), own = block.nodes.find((k) => k.node === n);
      if (own) return { block, start: own.start + m.index, end: own.start + m.index + m[0].length };
    }
  }
  return null;
}
/** From one word to another in the same block. */
const span = (a: Hit, b: Hit): Hit => ({ block: a.block, start: Math.min(a.start, b.start), end: Math.max(a.end, b.end) });

/** What is touched. An answer in Lesen has an invisible button over its text, so its label counts. */
const touched = (e: Event) => { const el = e.target as Element; return el.closest(".pick label") ?? el; };
const canMark = (el: Element) => !!el.closest("main.learn:not(.plain-text) [lang=de]") && !el.closest(NOT_HERE);
/** The sentence around a hit. What reaches into the next sentence is cut off. */
function inSentence(h: Hit) {
  const s = sentences(h.block.text).findLast((x) => x.start <= h.start);
  if (!s) return null;
  const start = h.start - s.start, text = s.text.slice(start, h.end - s.start).trim();
  return text && !text.includes(BLANK) ? { sentence: s.text, start, text } : null;
}
const marksAt = (h: Hit): Place[] => {
  const at = inSentence(h);
  return at ? (getLive().state.marked?.places ?? []).filter((p) => { const i = placeIn(at.sentence, p); return i !== null && i < at.start + at.text.length && i + p.text.length > at.start; }) : [];
};
const log = (on: boolean, word: string, sentence: string) => { note({ k: "mark", on, word, sentence, screen: fromHere() }); announce(on ? t().mine.marked(word) : t().mine.unmarked(word)); };
function removeMarks(places: Place[]) {
  update((s) => { for (const p of places) unmark(s, p); });
  for (const p of places) log(false, p.text, p.sentence);
}
function mark(h: Hit) {
  const at = inSentence(h);
  if (!at) return;
  const old = marksAt(h), el = rangeOf(h).startContainer.parentElement!;
  const words = at.text.match(WORD)!.length, gloss = words === 1 ? inStory.gloss?.(el) : null;
  update((s) => { for (const p of old) unmark(s, p); addMark(s, { ...at, from: fromHere(), lemma: gloss?.lemma, meaning: gloss?.meaning }, new Date()); });
  log(true, at.text, at.sentence);
}

/** The word an element of a story shows, for its panel. */
const hitOf = (el: Element): Hit => { const block = readBlock(blockOf(el.firstChild!)), own = block.nodes.find((n) => n.node === el.firstChild)!; return { block, start: own.start, end: own.start + own.node.length }; };
export const isMarked = (el: Element) => marksAt(hitOf(el)).length > 0;
export const toggleMark = (el: Element) => { const h = hitOf(el), old = marksAt(h); if (old.length) removeMarks(old); else mark(h); };

/* What Mephi gets to know. */

/** The text of a part of the screen as the learner sees it: without buttons, closed parts and an answer that is still hidden. */
function textOf(node: Node): string {
  if (node instanceof Text) return node.data;
  if (!(node instanceof HTMLElement) || node.matches(".off, [aria-hidden=true], .foot, .tools, .link, .close, .mephi, .keys, .sheet, details:not([open])")) return "";
  if (node.matches(".blank")) return BLANK;
  if (node.matches(".slot")) return node.dataset.word || BLANK;
  if (isGap(node)) return inGap(node);
  const inside = [...node.childNodes].map(textOf).join("");
  return getComputedStyle(node).display.startsWith("inline") ? inside : `\n${inside}\n`;
}
const tidy = (s: string) => s.replace(/[^\S\n]+/g, " ").replace(/\s*\n\s*/g, "\n").trim();

/** Words with what stands around them. In a story that is the paragraph and its neighbours, elsewhere the whole screen. */
function around(h: Hit): Selected {
  const from = h.block.el, main = from.closest("main")!, text = tidy(textOfHit(h));
  let line = from;
  while (line !== main && getComputedStyle(line).display.startsWith("inline")) line = line.parentElement!;
  const paragraph = from.closest(".text > p");
  const near = paragraph ? [main.querySelector("h1"), paragraph.previousElementSibling, paragraph, paragraph.nextElementSibling] : [main];
  return { text, line: tidy(textOf(line)) || text, screen: tidy(near.map((el) => (el ? textOf(el) : "")).join("\n")), open: !!main.querySelector(".options, .answer") };
}

/* Painting. A mark is a background of its paragraph, under the text. The Highlight API of the browser would be simpler, but Safari ignores it on text that cannot be selected (webkit.org/b/278455). */

let draft: Hit | null = null;
function paint() {
  const ranges: Range[] = [], places = getLive().state.marked?.places ?? [];
  if (places.length) {
    const seen = new Set<Element>();
    for (const root of document.querySelectorAll("main.learn:not(.plain-text) [lang=de]")) {
      if (root.closest(NOT_HERE)) continue;
      const nodes = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (let n = nodes.nextNode(); n; n = nodes.nextNode()) {
        const el = blockOf(n);
        if (seen.has(el)) continue;
        seen.add(el);
        const block = readBlock(el);
        for (const s of sentences(block.text)) for (const p of places) {
          const at = placeIn(s.text, p);
          if (at !== null) ranges.push(rangeOf({ block, start: s.start + at, end: s.start + at + p.text.length }));
        }
      }
    }
  }
  if (draft?.block.el.isConnected) ranges.push(rangeOf(draft));
  const boxes = new Map<HTMLElement, DOMRect[]>();
  for (const range of ranges) {
    let el = range.startContainer.parentElement!;
    while (isInline(el) && el.parentElement) el = el.parentElement;
    boxes.set(el, [...(boxes.get(el) ?? []), ...range.getClientRects()]);
  }
  for (const el of painted) if (!boxes.has(el)) { color(el, []); resized.unobserve(el); painted.delete(el); }
  for (const [el, rects] of boxes) { color(el, rects); if (!painted.has(el)) { painted.add(el); resized.observe(el); } }
}
const painted = new Set<HTMLElement>();
/** Lines break differently in another width, and a closed part has no lines at all. */
const resized = new ResizeObserver(() => paintSoon());
function color(el: HTMLElement, rects: DOMRect[]) {
  const at = el.getBoundingClientRect(), px = (n: number) => `${Math.round(n * 10) / 10}px`, x = at.left + el.clientLeft, y = at.top + el.clientTop;
  const list = (f: (r: DOMRect) => string) => rects.map(f).join(", ");
  Object.assign(el.style, {
    backgroundImage: list(() => "linear-gradient(var(--mark), var(--mark))"), backgroundRepeat: rects.length ? "no-repeat" : "",
    backgroundPosition: list((r) => `${px(r.left - x)} ${px(r.top - y)}`), backgroundSize: list((r) => `${px(r.width)} ${px(r.height)}`),
  });
}
let waiting = 0;
const paintSoon = () => { waiting ||= requestAnimationFrame(() => { waiting = 0; paint(); }); };

/** Listens to the whole app, before any button or answer does. Drawn once, in App. */
export function Touch() {
  const { state } = useLive();
  useEffect(paintSoon, [state.marked]);
  useEffect(() => {
    let timer = 0, start: { x: number; y: number; id: number } | null = null, first: Hit | null = null;
    // `mark` and `ask`: the finger is choosing words. `done`: what follows from this touch belongs to nobody.
    let mode: "none" | "mark" | "ask" | "done" = "none";
    const screen = (e: Event) => (e.target instanceof Element ? e.target.closest("main.learn") : null);
    const choosing = () => mode === "mark" || mode === "ask";

    const down = (e: PointerEvent) => {
      clearTimeout(timer); mode = "none"; first = null; start = null;
      const el = touched(e);
      if (!e.isPrimary || e.button !== 0 || !screen(e)) return;
      start = { x: e.clientX, y: e.clientY, id: e.pointerId };
      if (getLive().awake) return;
      timer = window.setTimeout(() => {
        if (!start || !el.isConnected) return;
        const hit = wordAt(el, start.x, start.y);
        if (!hit || !canMark(rangeOf(hit).startContainer.parentElement!)) return;
        const old = marksAt(hit);
        if (old.length) { mode = "done"; return removeMarks(old); }
        mode = "mark"; first = draft = hit; paintSoon();
      }, HOLD);
    };
    const move = (e: PointerEvent) => {
      if (!start || e.pointerId !== start.id) return;
      const dx = Math.abs(e.clientX - start.x), dy = Math.abs(e.clientY - start.y);
      if (mode === "none" && Math.hypot(dx, dy) > STILL) {
        clearTimeout(timer);
        const el = touched(e);
        if (getLive().awake && dx > dy && !el.closest("input, textarea, .field, .keys, .typed, .mephi, .close")) {
          first = wordAt(el, start.x, start.y);
          if (first) mode = "ask";
        }
        if (mode === "none") { start = null; return; }
      }
      if (!choosing() || !first) return;
      const now = wordAt(first.block.el, e.clientX, e.clientY, first.block);
      if (now) { draft = span(first, now); paintSoon(); }
    };
    const up = () => {
      clearTimeout(timer); start = null;
      const chosen = draft, was = mode;
      draft = null; first = null;
      if (choosing()) mode = "done";
      if (!chosen) return;
      if (was === "mark") mark(chosen); else if (was === "ask") askAbout(around(chosen));
      paintSoon();
    };
    // The page must not scroll while words are chosen, and must not be swiped away while Mephi listens.
    const touchMove = (e: TouchEvent) => {
      if (choosing()) { if (e.cancelable) e.preventDefault(); e.stopPropagation(); }
      else if (getLive().awake && screen(e)) e.stopPropagation();
    };
    const click = (e: MouseEvent) => {
      const stop = () => { e.preventDefault(); e.stopPropagation(); };
      if (e.detail && (mode === "done" || choosing())) { mode = "none"; return stop(); }
      const el = touched(e);
      if (!getLive().awake || !e.detail || !screen(e) || el.closest(".mephi, .close, .field, .keys, .hint-key, .typed, .over-text, input, textarea")) return;
      stop();
      const hit = wordAt(el, e.clientX, e.clientY);
      if (hit) askAbout(around(hit));
    };
    // On a computer a long press or a right click would open a menu.
    const menu = (e: Event) => { if (choosing() || mode === "done") e.preventDefault(); };
    const seen = new MutationObserver(paintSoon);
    seen.observe(document.getElementById("app")!, { childList: true, characterData: true, subtree: true });
    document.addEventListener("pointerdown", down, true); document.addEventListener("pointermove", move, true);
    document.addEventListener("pointerup", up, true); document.addEventListener("pointercancel", up, true);
    document.addEventListener("touchmove", touchMove, { capture: true, passive: false });
    document.addEventListener("click", click, true); document.addEventListener("contextmenu", menu, true);
    return () => {
      clearTimeout(timer); seen.disconnect();
      document.removeEventListener("pointerdown", down, true); document.removeEventListener("pointermove", move, true);
      document.removeEventListener("pointerup", up, true); document.removeEventListener("pointercancel", up, true);
      document.removeEventListener("touchmove", touchMove, true);
      document.removeEventListener("click", click, true); document.removeEventListener("contextmenu", menu, true);
    };
  }, []);
  return null;
}
