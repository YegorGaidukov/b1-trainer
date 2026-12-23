import preact from "@preact/preset-vite";
import { defineConfig } from "vitest/config";
import { VitePWA } from "vite-plugin-pwa";

const CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; connect-src 'self' https://api.anthropic.com; object-src 'none'; base-uri 'none'; form-action 'none'";

export default defineConfig({
  base: "./",
  test: { css: true }, // lets the design test read the styles
  plugins: [
    preact(),
    { name: "csp", apply: "build", transformIndexHtml: () => [{ tag: "meta", attrs: { "http-equiv": "Content-Security-Policy", content: CSP }, injectTo: "head-prepend" }] },
    VitePWA({
      registerType: "prompt", injectRegister: null,
      workbox: { globPatterns: ["**/*.{js,css,html,svg,png,woff2}"], cleanupOutdatedCaches: true, globIgnores: ["sw-takeover.js"], importScripts: ["sw-takeover.js"] },
      manifest: {
        name: "B1 Trainer", short_name: "B1", description: "Daily practice for the German B1 exam", lang: "en",
        display: "standalone", start_url: "./", scope: "./", background_color: "#e9e9e7", theme_color: "#e9e9e7",
        icons: [{ src: "icon-192.png", sizes: "192x192", type: "image/png" }, { src: "icon-512.png", sizes: "512x512", type: "image/png" }, { src: "icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" }],
      },
    }),
  ],
});
