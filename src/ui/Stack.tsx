import type { FunctionComponent } from "preact";
import { useEffect, useLayoutEffect, useRef, useState } from "preact/hooks";
import { ScreenName } from "./store";
import { direction, goesBack, speedOf } from "../lib/swipe";

/** `out` starts where the finger let go, so `x` is how far the upper screen has already moved. */
interface Move { under: string; over: string; kind: "in" | "out" | "drag" | "stay"; x: number }
type Screens = Record<string, FunctionComponent>;

const TIME = 340, EASE = "cubic-bezier(0.32, 0.72, 0, 1)", BEHIND = -0.25, DIM = 0.14;
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Shows one screen. While the screen changes, or is being swiped away, there are two: the one below and the one that moves over it.
 * At rest a screen is a normal page and the window scrolls. In motion both are fixed and keep their place in a box of their own.
 */
export function Stack({ screen, screens, parent }: { screen: string; screens: Screens; parent: (screen: string) => string | null }) {
  const [, redraw] = useState(0);
  const last = useRef(screen), move = useRef<Move | null>(null), places = useRef<Record<string, number>>({}), land = useRef<number | null>(null);
  const box = useRef<HTMLDivElement>(null), running = useRef<Animation[]>([]);
  const layer = (kind: "under" | "over") => box.current!.querySelector<HTMLElement>(`:scope > .${kind}`)!;

  if (last.current !== screen) {
    let depth = 0, was = 0;
    for (let s = parent(screen); s; s = parent(s)) depth++;
    for (let s = parent(last.current); s; s = parent(s)) was++;
    const back = depth < was, dragged = move.current?.x ?? 0;
    if (!move.current) places.current[last.current] = window.scrollY;
    land.current = back ? places.current[screen] ?? 0 : 0;
    move.current = still() ? null : { under: back ? screen : last.current, over: back ? last.current : screen, kind: back ? "out" : "in", x: dragged };
    last.current = screen;
  }
  const m = move.current;

  const place = (x: number) => {
    const over = layer("over"), under = layer("under"), part = x / over.clientWidth;
    over.style.transform = `translateX(${x}px)`;
    under.style.transform = `translateX(${BEHIND * 100 * (1 - part)}%)`;
    under.querySelector<HTMLElement>(":scope > .dim")!.style.opacity = String(DIM * (1 - part));
  };
  const end = () => {
    const m = move.current;
    if (!m) return;
    // A story may have gone to its own place meanwhile, so ask the screen that stays.
    land.current = layer(m.kind === "out" ? "under" : "over").querySelector(":scope > .scroll")!.scrollTop;
    move.current = null;
    redraw((n) => n + 1);
  };

  useLayoutEffect(() => {
    running.current.forEach((a) => a.cancel());
    running.current = [];
    if (!m) {
      box.current!.querySelectorAll<HTMLElement>(":scope > .layer").forEach((el) => { el.style.transform = ""; });
      if (land.current !== null) window.scrollTo(0, land.current);
      // A field to type in is ready once its screen has arrived.
      if (land.current !== null) box.current!.querySelector<HTMLElement>(".answer input.field")?.focus({ preventScroll: true });
      land.current = null;
      return;
    }
    const over = layer("over"), under = layer("under"), width = over.clientWidth;
    if (m.kind !== "stay") {
      under.querySelector(":scope > .scroll")!.scrollTop = places.current[m.under] ?? 0;
      if (m.kind !== "in") over.querySelector(":scope > .scroll")!.scrollTop = places.current[m.over] ?? 0;
    }
    if (m.kind === "drag") return place(m.x);
    const from = m.kind === "in" ? width : m.x, to = m.kind === "out" ? width : 0;
    place(to);
    const part = (x: number) => 1 - x / width;
    const timing = { duration: still() ? 1 : TIME * (0.45 + 0.55 * (Math.abs(to - from) / width)), easing: EASE };
    running.current = [
      over.animate({ transform: [`translateX(${from}px)`, `translateX(${to}px)`] }, timing),
      under.animate({ transform: [from, to].map((x) => `translateX(${BEHIND * 100 * part(x)}%)`) }, timing),
      under.querySelector(":scope > .dim")!.animate({ opacity: [from, to].map((x) => DIM * part(x)) }, timing),
    ];
    running.current[0].onfinish = end;
  }, [m, screen]);

  // Swiping to the right anywhere does what the close button does.
  useEffect(() => {
    const el = box.current!;
    let start: { x: number; y: number; id: number } | null = null, points: { x: number; t: number }[] = [];
    const drag = () => (move.current?.kind === "drag" ? move.current : null);
    const finger = (e: TouchEvent) => [...e.changedTouches].find((t) => t.identifier === start?.id);
    const settle = (back: boolean) => {
      const d = drag();
      start = null;
      if (!d) return;
      if (back) layer("over").querySelector<HTMLElement>(".close")!.click();
      // Slide back. A screen that closes changes this to "out" when it is drawn, a moment later, and starts from the same place.
      move.current = { ...d, kind: "stay" };
      redraw((n) => n + 1);
    };
    const down = (e: TouchEvent) => {
      if (e.touches.length > 1) return settle(false);
      const on = e.target as HTMLElement, t = e.changedTouches[0];
      if (move.current || !parent(last.current) || !el.querySelector(".close") || on.closest("input, textarea, select") || !getSelection()?.isCollapsed) return;
      start = { x: t.clientX, y: t.clientY, id: t.identifier };
      points = [];
      // If the screen changes and the element under the finger goes away, only that element hears the end of the touch.
      on.addEventListener("touchend", up, { once: true });
      on.addEventListener("touchcancel", up, { once: true });
    };
    const moved = (e: TouchEvent) => {
      const t = finger(e), s = start;
      if (!t || !s) return;
      if (!drag()) {
        const way = direction(t.clientX - s.x, t.clientY - s.y);
        if (way === "other") start = null;
        if (way !== "back") return;
        (document.activeElement as HTMLElement | null)?.blur();
        places.current[last.current] = window.scrollY;
        s.x = t.clientX;
        move.current = { under: parent(last.current)!, over: last.current, kind: "drag", x: 0 };
        redraw((n) => n + 1);
      }
      if (e.cancelable) e.preventDefault();
      const x = Math.max(0, t.clientX - s.x), d = drag()!;
      points.push({ x, t: e.timeStamp });
      d.x = x;
      if (el.querySelector(":scope > .over")) place(x);
    };
    const up = (e: TouchEvent) => {
      if (!finger(e)) return;
      const d = drag();
      if (d && e.cancelable) e.preventDefault(); // no tap on what is under the finger
      settle(!!d && e.type === "touchend" && goesBack(d.x, el.clientWidth, speedOf(points, e.timeStamp)));
    };
    const open = { passive: false } as const;
    el.addEventListener("touchstart", down, { passive: true });
    el.addEventListener("touchmove", moved, open);
    el.addEventListener("touchend", up, open);
    el.addEventListener("touchcancel", up, open);
    return () => { el.removeEventListener("touchstart", down); el.removeEventListener("touchmove", moved); el.removeEventListener("touchend", up); el.removeEventListener("touchcancel", up); };
  }, []);

  return <div class="layers" ref={box}>{(m ? [m.under, m.over] : [screen]).map((name) => {
    const Screen = screens[name], below = m?.under === name;
    return <div key={name} class={`layer ${m ? (below ? "under" : "over") : ""}`} inert={below}><div class="scroll"><ScreenName.Provider value={name}><Screen /></ScreenName.Provider></div>{below && <div class="dim" />}</div>;
  })}</div>;
}
