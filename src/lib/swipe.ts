/** What a finger is doing: not clear yet, going back, or something else such as scrolling. */
export function direction(dx: number, dy: number): "wait" | "back" | "other" {
  if (Math.abs(dy) > 10 && Math.abs(dy) >= Math.abs(dx)) return "other";
  if (dx < -10) return "other";
  return dx > 10 && dx > 1.5 * Math.abs(dy) ? "back" : "wait";
}

/** After letting go: a flick decides by its direction, a slow drag by whether it passed the middle. `speed` is in px per ms. */
export const goesBack = (x: number, width: number, speed: number) => (Math.abs(speed) > 0.35 ? speed > 0 : x > width / 2);

/** The speed at the end of a movement, from its last tenth of a second. */
export function speedOf(points: { x: number; t: number }[], now: number): number {
  const recent = points.filter((p) => now - p.t <= 100);
  if (recent.length < 2) return 0;
  const a = recent[0], b = recent[recent.length - 1];
  return b.t > a.t ? (b.x - a.x) / (b.t - a.t) : 0;
}
