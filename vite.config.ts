import { execSync } from "node:child_process";
import preact from "@preact/preset-vite";
import { defineConfig } from "vitest/config";
import { VitePWA } from "vite-plugin-pwa";

const CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; media-src 'self' blob:; connect-src 'self' https://api.anthropic.com https://api.github.com https://de.wiktionary.org; object-src 'none'; base-uri 'none'; form-action 'none'";

/** The learning log says which version a question was answered in, so that a review can compare before and after a change. */
const version = () => { try { return execSync("git rev-parse --short HEAD", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim(); } catch { return "unknown"; } };

export default defineConfig({
  define: { __VERSION__: JSON.stringify(version()) },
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
