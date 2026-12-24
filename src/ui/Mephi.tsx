import { useLayoutEffect, useRef } from "preact/hooks";
import { LOOK, outline, PUPILS } from "../lib/mephi";
import { t } from "../text";
import { askAbout, inStory, useLive, wake } from "./store";

const calm = typeof matchMedia === "undefined" ? null : matchMedia("(prefers-reduced-motion: reduce)");
/** The choice in Settings. Until there is one, the phone decides. */
export const moves = (chosen: boolean | undefined) => chosen ?? !calm?.matches;

/** One clock for every Mephi on the screen. It draws about 30 times a second and stops when there is none. The browser stops it in the background. */
const drawn = new Set<(now: number, step: number) => void>();
let frame = 0, last = 0, spin = 0, phase = 3.2;
const FRAME = 1000 / 30;
function tick(now: number) {
  frame = requestAnimationFrame(tick);
  if (now - last < FRAME - 3) return;
  const seconds = Math.min(0.1, (now - last) / 1000), step = (LOOK.turn * Math.PI / 180) * seconds;
  last = now; spin += step; phase += LOOK.flow * seconds;
  drawn.forEach((draw) => draw(now, step));
}
function join(draw: (now: number, step: number) => void) {
  drawn.add(draw);
  if (drawn.size === 1) { last = performance.now(); frame = requestAnimationFrame(tick); }
  return () => { drawn.delete(draw); if (!drawn.size) cancelAnimationFrame(frame); };
}

/**
 * Mephi, the mascot. Idle he is round, `on` gives him his own shape. His eyes glance aside now and then, look down at an answer (`reading`) and rest while he thinks (`busy`).
 * They are holes, so the surface shows through.
 */
export function Mascot({ on = true, reading, busy, size = 60 }: { on?: boolean; reading?: boolean; busy?: boolean; size?: number }) {
  const moving = moves(useLive().state.settings.mephi);
  const path = useRef<SVGPathElement>(null), me = useRef({ on: on ? 1 : 0, from: 0, since: -1e9, pose: 0, goal: on });
  useLayoutEffect(() => {
    const m = me.current;
    if (m.goal !== on) {
      // From the circle he always opens the way he was drawn, and turns on from there.
      if (on && m.on < 0.02) m.pose = 0;
      Object.assign(m, { goal: on, from: m.on, since: performance.now() });
    }
    const draw = (now: number, step: number) => {
      const part = moving ? Math.min(1, Math.max(0, (now - m.since) / LOOK.change)) : 1;
      m.on = m.from + ((on ? 1 : 0) - m.from) * (1 - (1 - part) ** 3);
      m.pose += step;
      path.current!.setAttribute("d", outline(m.on, spin, m.pose, phase));
    };
    draw(performance.now(), 0);
    return moving ? join(draw) : undefined;
  }, [on, moving]);
  return (
    <svg class={`mascot${reading ? " reading" : ""}${busy ? "" : " idle"}${moving ? " moves" : ""}`} viewBox="-215 -215 430 430" width={size} height={size} aria-hidden="true">
      <path ref={path} fill-rule="evenodd" />
      <g class="pupils">{PUPILS.map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} />)}</g>
    </svg>
  );
}

/** Beside the close button of every learning screen. Switched on, he takes the next tap, see Touch.tsx. */
export function MephiButton() {
  const { awake } = useLive();
  return <button type="button" class="mephi" aria-label={t().ask.open} aria-pressed={awake} onClick={() => { const about = awake ? null : inStory.asking?.(); if (about) askAbout(about); else wake(!awake); }}><Mascot on={awake} size={40} /></button>;
}
