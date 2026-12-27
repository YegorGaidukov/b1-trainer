/** One note of an electric piano. `low`: dull, as if a hand lay on the strings. */
interface Note { hz: number; at: number; loud: number; long: number; low?: number }
const chord = (at: number, loud: number, long: number, ...hz: number[]): Note[] => hz.map((h) => ({ hz: h, at, loud, long }));

// Made here and not recorded, so there is nothing to load and it works offline.
/** Two chords, the second one higher and longer. */
export const RIGHT = [...chord(0, 0.1, 0.35, 261.6, 392), ...chord(0.15, 0.08, 0.95, 329.6, 392, 493.9, 587.3)];
/** The same low note twice, short and dull. */
export const WRONG: Note[] = [{ hz: 207.7, at: 0, loud: 0.2, long: 0.14, low: 900 }, { hz: 207.7, at: 0.16, loud: 0.2, long: 0.24, low: 900 }];

/** Puts the notes into an audio context, starting `from` seconds on its clock. */
function ring(ctx: AudioContext, notes: Note[], from: number) {
  for (const { hz, at, loud, long, low } of notes) {
    const start = from + at, tone = ctx.createOscillator(), gain = ctx.createGain();
    // A second tone of the same pitch bends the first one, less and less. That makes the hard beginning and the soft end of an electric piano.
    const hammer = ctx.createOscillator(), bend = ctx.createGain();
    tone.frequency.value = hammer.frequency.value = hz;
    bend.gain.setValueAtTime(hz * 1.1, start);
    bend.gain.exponentialRampToValueAtTime(0.01, start + 0.35);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(loud, start + 0.005); // from zero, or it clicks
    gain.gain.exponentialRampToValueAtTime(0.0001, start + long);
    hammer.connect(bend).connect(tone.frequency);
    if (low) {
      const dull = ctx.createBiquadFilter();
      dull.type = "lowpass"; dull.frequency.value = low;
      tone.connect(dull).connect(gain);
    } else tone.connect(gain);
    gain.connect(ctx.destination);
    for (const o of [hammer, tone]) { o.start(start); o.stop(start + long); }
  }
}

let audio: AudioContext | null = null, last = -Infinity;

/** The sound of an answer. Call it directly from a tap or a key, or the iPhone stays silent. It must never get in the way of the answer, so without sound nothing happens. */
export function chime(ok: boolean) {
  const since = Date.now();
  // A gap in a practice sentence is checked by Enter and again when it loses the focus. That is one answer.
  if (!globalThis.AudioContext || since - last < 100) return;
  last = since;
  try {
    const ctx = (audio ??= new AudioContext()), play = () => ring(ctx, ok ? RIGHT : WRONG, ctx.currentTime);
    if (ctx.state === "running") return play();
    // A sound that comes long after its answer would belong to the next one.
    ctx.resume().then(() => { if (Date.now() - since < 500) play(); }, () => {});
  } catch { /* no sound on this device */ }
}

// After the app was in the background, the iPhone can leave the old context silent for good. The next answer gets a new one.
globalThis.document?.addEventListener("visibilitychange", () => {
  if (document.visibilityState !== "hidden" || !audio) return;
  audio.close().catch(() => {});
  audio = null;
});
