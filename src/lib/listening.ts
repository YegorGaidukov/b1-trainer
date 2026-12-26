import type { HeardNo } from "./reading";

/** What happens in a part of Hören, one after the other. `time`: whether a recording is heard for the first or the second time. */
export type Step = { kind: "read" | "mark" | "pause"; seconds: number; clip: number } | { kind: "play"; clip: number; time: 1 | 2 };

/** Pauses in seconds, measured in telc's own practice test. */
const READ: Record<HeardNo, number> = { h1: 30, h2: 60, h3: 12 };
export function stepsOf(part: HeardNo, clips: number): Step[] {
  const all = Array.from({ length: clips }, (_, clip) => clip), play = (clip: number, time: 1 | 2 = 1): Step => ({ kind: "play", clip, time });
  return [{ kind: "read", seconds: READ[part], clip: 0 }, ...all.flatMap((clip): Step[] =>
    part === "h1" ? [play(clip), { kind: "mark", seconds: 16, clip }]
      : part === "h2" ? [play(clip), { kind: "mark", seconds: 60, clip }, play(clip, 2), { kind: "mark", seconds: 60, clip }]
        : [play(clip), { kind: "pause", seconds: 5, clip }, play(clip, 2), { kind: "mark", seconds: 7, clip }])];
}
export const lengthOf = (steps: Step[], clips: { seconds: number }[]) => steps.reduce((sum, s) => sum + (s.kind === "play" ? clips[s.clip].seconds : s.seconds), 0);

/**
 * A pause is a silent recording. So the whole part is one row of recordings, which the iPhone plays on after one tap, also with the screen locked.
 * A timer between two recordings would not be allowed to start the second one.
 */
export function silence(seconds: number): Blob {
  const rate = 8000, n = Math.round(rate * seconds), b = new DataView(new ArrayBuffer(44 + n));
  const text = (at: number, s: string) => { for (let i = 0; i < s.length; i++) b.setUint8(at + i, s.charCodeAt(i)); };
  text(0, "RIFF"); b.setUint32(4, 36 + n, true); text(8, "WAVEfmt "); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true);
  b.setUint32(24, rate, true); b.setUint32(28, rate, true); b.setUint16(32, 1, true); b.setUint16(34, 8, true); text(36, "data"); b.setUint32(40, n, true);
  new Uint8Array(b.buffer, 44).fill(128);
  return new Blob([b], { type: "audio/wav" });
}

const SHELF = "b1-audio";
/** A recording, from the phone if it was loaded before. Its name changes with its text, so a kept one is never out of date. */
export async function recording(file: string): Promise<Blob> {
  const url = `${import.meta.env.BASE_URL}audio/${file}`, shelf = await globalThis.caches?.open(SHELF).catch(() => undefined);
  const kept = await shelf?.match(url);
  if (kept) return kept.blob();
  const got = await fetch(url);
  // Without the file some servers answer with a page.
  if (!got.ok || !/audio|octet/.test(got.headers.get("content-type") ?? "")) throw new Error(`No recording ${file}`);
  // A full phone must not keep the learner from listening.
  await shelf?.put(url, got.clone()).catch(() => { /* loaded again next time */ });
  return got.blob();
}
/** Removes recordings that the app no longer uses. */
export async function tidy(files: string[]) {
  const shelf = await globalThis.caches?.open(SHELF);
  for (const r of (await shelf?.keys()) ?? []) if (!files.some((f) => r.url.endsWith(`/${f}`))) await shelf!.delete(r);
}
