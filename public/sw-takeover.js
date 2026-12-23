// Part of the service worker, see vite.config.ts. The app asks a new version to take over when it goes to the background.
// But a page that is closing or being replaced looks hidden too, so the request can arrive while the next launch is loading.
// Taking over then deletes the scripts that launch needs, and the page stays white. So look again a moment later, and only
// take over from a page that is still open, still hidden and the only one. Otherwise wait: the app asks again next time,
// and once every page is closed the browser switches by itself.
self.addEventListener("message", (event) => {
  if (event.data?.type !== "SKIP_WAITING") return;
  event.stopImmediatePropagation(); // Workbox's own listener comes next and would take over at once.
  event.waitUntil((async () => {
    await new Promise((ok) => setTimeout(ok, 500));
    const pages = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    if (pages.length === 1 && pages[0].id === event.source?.id && pages[0].visibilityState === "hidden") await self.skipWaiting();
  })());
});
