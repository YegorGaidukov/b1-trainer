/** `on` while German is being read aloud, `failed` when the phone did not even start. A phone in silent mode looks like `on`: no app can see that. */
export type Sound = "off" | "on" | "failed";

const LOOK = 200, PATIENCE = 2000;
// The utterance is kept here, because Safari forgets one that nothing refers to and then never reports its end.
let playing: { utterance?: SpeechSynthesisUtterance; end: (s: Sound) => void } | null = null;

/** In silent mode an iPhone may mute what counts as a small sound of a page. This asks to be treated like music, where the browser allows it. */
const session = (type: "playback" | "auto") => {
  const s = (globalThis.navigator as { audioSession?: { type: string } } | undefined)?.audioSession;
  try { if (s) s.type = type; } catch { /* only a wish */ }
};

/** Looked up every time: voices arrive late, and a voice may be removed in the settings of the phone. */
const bestVoice = (all: SpeechSynthesisVoice[]) => {
  const good = (v: SpeechSynthesisVoice) => Number(/premium|enhanced|anna|petra/i.test(v.name));
  return all.filter((v) => v.lang.startsWith("de")).sort((a, b) => good(b) - good(a))[0];
};

export function stopSaying() {
  playing?.end("off");
  globalThis.speechSynthesis?.cancel();
}

/** Reads German aloud and tells how it goes. Call it directly from a tap, or the iPhone stays silent. */
export function say(text: string, tell: (s: Sound) => void = () => {}) {
  const s = globalThis.speechSynthesis;
  if (!s) return tell("failed");
  // Safari can lose a text that comes right after cancel, so cancel only when there is something to stop, and then wait a moment.
  const busy = s.speaking || s.pending;
  playing?.end("off");
  if (busy) s.cancel();

  let watch: ReturnType<typeof setInterval> | undefined;
  const me: NonNullable<typeof playing> = {
    end: (x) => {
      if (playing !== me) return;
      playing = null;
      clearInterval(watch);
      session("auto");
      tell(x);
    },
  };
  playing = me;
  session("playback");
  tell("on");

  const speak = (voice?: SpeechSynthesisVoice) => {
    if (playing !== me) return;
    const u = new SpeechSynthesisUtterance(text), since = Date.now();
    let started = false;
    const mine = () => playing === me && me.utterance === u;
    const fail = () => {
      if (!mine()) return;
      clearInterval(watch);
      s.cancel();
      // Perhaps only this voice is broken. Without one the phone takes its own for German.
      if (voice) { me.utterance = undefined; setTimeout(speak, LOOK); } else me.end("failed");
    };
    u.lang = "de-DE"; u.rate = 0.92; if (voice) u.voice = voice;
    u.onstart = () => { started = true; };
    u.onend = () => { if (mine()) me.end("off"); };
    u.onerror = () => { if (started) { if (mine()) me.end("off"); } else fail(); };
    me.utterance = u;
    // Safari sometimes reports neither start nor end, so look as well.
    watch = setInterval(() => {
      if (s.speaking) started = true;
      else if (started && !s.pending) me.end("off");
      else if (!started && Date.now() - since > PATIENCE) fail();
    }, LOOK);
    s.speak(u);
    if (s.paused) s.resume();
  };
  const voice = bestVoice(s.getVoices());
  if (busy) setTimeout(() => speak(voice), LOOK); else speak(voice);
}
