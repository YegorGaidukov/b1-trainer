import { render } from "preact";
import { z } from "zod";
import { registerSW } from "virtual:pwa-register";
import "@fontsource-variable/inter-tight/wght.css";
import "./style.css";
import { App } from "./ui/App";
import { getLive, start } from "./ui/store";

z.config({ jitless: true });
// A new version waits until the app is in the background on the Today screen, so it never interrupts an exercise.
// The new version can still decline, see public/sw-takeover.js, so ask every time.
const activate = registerSW({
  immediate: true,
  // The iPhone often brings the app back from memory without loading it. The browser only looks for a new version when it loads.
  onRegisteredSW: (_, registration) => {
    document.addEventListener("visibilitychange", () => { if (!document.hidden) registration?.update().catch(() => { /* offline: next time */ }); });
  },
  onNeedRefresh: () => {
    const swap = () => { if (document.hidden && getLive().screen === "today" && !getLive().correcting) void activate(true); };
    document.addEventListener("visibilitychange", swap);
  },
});
void navigator.storage?.persist?.();
void start();
render(<App />, document.getElementById("app")!);
