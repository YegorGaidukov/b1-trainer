import { useEffect, useRef, useState } from "preact/hooks";
import { emptyTry, kindOf, mark, partKey, PARTS, score, type PartRef } from "../lib/reading";
import type { ReadingTry } from "../lib/types";
import { t } from "../text";
import { announce } from "./parts";
import { explainMarked, log, note, update, useLive } from "./store";

/** One part of the exam as it is being done: the answers so far, the clock, and what happens at the end. Nothing is right or wrong before that, and every answer can be changed. */
export function useAttempt(ref: PartRef, items: { answer: string }[]) {
  const { state } = useLive(), { part } = ref, key = partKey(ref);
  const mine: ReadingTry = state.readingParts?.[key] ?? emptyTry();

  // The clock stands still while the app is in the background, and what it shows survives closing the app.
  const seconds = useRef(mine.seconds), [min, setMin] = useState(Math.floor(mine.seconds / 60));
  const keep = () => update((s) => { const x = s.readingParts?.[key]; if (x && !x.done) x.seconds = seconds.current; });
  useEffect(() => {
    if (mine.done) return;
    const timer = setInterval(() => { if (!document.hidden) { seconds.current++; setMin(Math.floor(seconds.current / 60)); } }, 1000);
    const hide = () => { if (document.hidden) keep(); };
    document.addEventListener("visibilitychange", hide);
    return () => { clearInterval(timer); document.removeEventListener("visibilitychange", hide); };
  }, [mine.done]);

  const minutes = (s: number) => Math.max(1, Math.round(s / 60)), { first, points: of } = PARTS[part];
  return {
    mine, min, keep, open: items.filter((_, i) => !mine.given[i]).length,
    marks: state.marked?.places.filter((p) => p.from === `part:${key}`).length ?? 0,
    result: { ...score(items, mine.given, part), minutes: minutes(mine.seconds) },
    pick: (item: number, letter: string) => update((s) => {
      const x = ((s.readingParts ??= {})[key] ??= emptyTry());
      x.given = mark(x.given, item, letter, part); x.seconds = seconds.current;
    }),
    finish: () => {
      const { right, points } = score(items, mine.given, part), s = seconds.current;
      note({ k: kindOf(part), set: ref.set, part, points, of, s, items: items.map((x, i) => ({ n: first + i, said: mine.given[i] ?? "", answer: x.answer })) });
      update((d) => {
        const x = ((d.readingParts ??= {})[key] ??= emptyTry());
        x.done = true; x.seconds = s; x.results.push({ at: Date.now(), points, seconds: s });
        // Looking at the answers of an empty part is not practice.
        if (Object.keys(mine.given).length) log(d, { [{ reading: "reading", gaps: "exam", listening: "listening" }[kindOf(part)]]: 1 });
      });
      announce(t().reading.result(right, items.length, minutes(s)));
      window.scrollTo(0, 0);
      void explainMarked(true);
    },
    again: () => { seconds.current = 0; setMin(0); update((s) => emptied(s.readingParts![key])); window.scrollTo(0, 0); },
  };
}

/** For doing a part once more. Its old results are kept. */
export const emptied = (x: ReadingTry) => { x.given = {}; x.seconds = 0; x.asked = 0; x.done = false; };
