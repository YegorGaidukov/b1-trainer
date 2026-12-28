import { wordsToday } from "./today";
import type { State } from "./types";

/** iOS has both only in an app on the home screen, and shows the number only if the learner allows notifications. No notification is ever sent. */
export const canBadge = () => "setAppBadge" in navigator && "Notification" in globalThis;
/** The setting is part of a saved copy, the permission belongs to the phone. It takes both. */
export const badgeOn = (s: State) => !!s.settings.badge && canBadge() && Notification.permission === "granted";
/** Has to be called from a tap, otherwise iOS does not ask. */
export const allowBadge = async () => (await Notification.requestPermission()) === "granted";

let shown: number | null = null;
/** The questions left in Wörter as a number on the app icon. 0 takes it away. It stays as it is while the app is closed. */
export function showBadge(s: State, now = new Date()) {
  const on = badgeOn(s);
  if (!on && !shown) return;
  const n = on ? wordsToday(s, now).queue.length : 0;
  if (n === shown) return;
  shown = n;
  navigator.setAppBadge(n).catch(() => { shown = null; });
}
