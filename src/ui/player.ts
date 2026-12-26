import { useEffect, useRef, useState } from "preact/hooks";
import type { Clip } from "../content/listening";
import { recording, silence, type Step } from "../lib/listening";
import { stopSaying } from "../lib/speech";

/** One element for everything: the iPhone lets it go on by itself only after a tap has started this very element. */
let sound: HTMLAudioElement | null = null;
const player = () => (sound ??= new Audio());

/** The recordings of a part as addresses to play from. Null while they load. */
export function useClips(clips: Clip[]) {
  const [urls, setUrls] = useState<string[] | null>(null), [failed, setFailed] = useState(false), [attempt, again] = useState(0);
  useEffect(() => {
    let mine: string[] = [], alive = true;
    setFailed(false);
    Promise.all(clips.map((c) => recording(c.file))).then((all) => { if (alive) setUrls(mine = all.map((b) => URL.createObjectURL(b))); }, () => { if (alive) setFailed(true); });
    return () => { alive = false; sound?.pause(); mine.forEach((u) => URL.revokeObjectURL(u)); };
  }, [attempt]);
  return { urls, failed, retry: () => again((n) => n + 1) };
}

/** Plays the steps of a part in their order. `at` is -1 before the start and the number of steps after the end. `left`: seconds until a pause is over. */
export function useSteps(steps: Step[], urls: string[] | null) {
  const [at, setAt] = useState(-1), [left, setLeft] = useState(0), [stopped, setStopped] = useState(false), quiet = useRef("");
  const step = steps[at] as Step | undefined;
  const leave = () => { const a = player(); a.onended = a.ontimeupdate = a.onpause = a.onplay = null; a.pause(); URL.revokeObjectURL(quiet.current); };
  useEffect(() => leave, []);
  const play = (n: number) => {
    const s = steps[n], a = player();
    setAt(n);
    if (!s) return leave();
    URL.revokeObjectURL(quiet.current);
    a.src = s.kind === "play" ? urls![s.clip] : (quiet.current = URL.createObjectURL(silence(s.seconds)));
    setLeft(s.kind === "play" ? 0 : s.seconds);
    a.ontimeupdate = s.kind === "play" ? null : () => setLeft(Math.max(0, Math.ceil(s.seconds - a.currentTime)));
    a.onended = () => play(n + 1);
    // A phone call stops it as well. Then the button says "Continue".
    a.onpause = () => { if (!a.ended) setStopped(true); };
    a.onplay = () => setStopped(false);
    a.play().catch(() => setStopped(true));
  };
  return {
    at, step, left, stopped, over: at >= steps.length,
    start: () => { stopSaying(); play(0); },
    pause: () => player().pause(), goOn: () => void player().play().catch(() => setStopped(true)),
    reset: () => { leave(); setAt(-1); setStopped(false); },
  };
}

/** Plays a recording again, or a piece of it from one second to another. `on`: which one is playing. */
export function useReplay(urls: string[] | null) {
  const [on, setOn] = useState<string | null>(null);
  const stop = () => { const a = player(); a.onended = a.ontimeupdate = a.onpause = a.onplay = a.onloadedmetadata = null; a.pause(); setOn(null); };
  useEffect(() => () => { if (sound) stop(); }, []);
  return {
    on, stop,
    play: (id: string, clip: number, from = 0, to = Infinity) => {
      stopSaying(); stop();
      const a = player();
      a.src = urls![clip]; a.onended = stop;
      a.onloadedmetadata = () => { a.currentTime = from; };
      a.ontimeupdate = () => { if (a.currentTime >= to) stop(); };
      setOn(id);
      a.play().catch(stop);
    },
  };
}
