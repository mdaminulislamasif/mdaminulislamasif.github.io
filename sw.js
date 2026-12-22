/**
 * OMNIWORK ARENA — PRODUCTION PWA SERVICE WORKER (sw.js v7.0.0)
 * Strategy:
 *  - App Shell (HTML/CSS/JS): Stale-While-Revalidate (instant paint + background update)
 *  - Images & Icons: Cache-First (fast mobile repeat loads)
 *  - External APIs (GitHub, AI Cloud): Network-Only (never stale)
 */
const CACHE_NAME = "omniwork-arena-v41.0.0";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./themes.css",
  "./antigravity-motion.css",
  "./manifest.json",
  "./favicon.svg",
  "./algorithms.js",
  "./rules-guidelines.js",
  "./github-cloud-engine.js",
  "./app.js",
  "./owner-profit-hub.js",
  "./account-system.js",
  "./ui-bars-and-settings.js",
  "./fx-audio-and-permissions.js",
  "./bkash-and-activity.js",
  "./unified-hub.js",
  "./sql-mysql-engine.js",
  "./devsecops-tools.js",
  "./wireshark-pro-tools.js",
  "./forensics-hardening-tools.js",
  "./master-auth-and-functions.js",
  "./messaging-hub.js",
  "./github-ecosystem-booster.js",
  "./fiverr-catalog.js",
  "./easy-ux.js",
  "./pybot-hub.js",
  "./ai-shield.js",
  "./web-browser.js",
  "./auto-res.js",
  "./hermes-ai.js",
  "./creator-academy-hub.js",
  "./global-country-engine.js",
  "./owner-full-control.js",
  "./dns-center.js",
  "./all-hubs-master.js",
  "./gaming-arena-hud.js",
  "./sliding-activity-engine.js",
  "./pro-apps-suite.js",
  "./oauth-providers-engine.js",
  "./card-payment-gateway.js",
  "./documents-and-ux.js",
  "./i18n-language-fonts.js",
  "./hermes-ai-advanced.js",
  "./jarvis-power-book.js",
  "./master-libraries-hub.js",
  "./shopify-pro-engine.js",
  "./antigravity-motion.js",
  "./google-power-engine.js",
  "./youtube-database-hub.js",
  "./app-marketplace-ogb.js",
  "./about-manual-privacy.js",
  "./seller-buyer-finder.js",
  "./payment-account-system.js",
  "./engineering-suite-hub.js",
  "./social-media-power.js",
  "./user-profile-hub.js",
  "./device-mode-engine.js",
  "./assets/images/hero-arena-banner.jpg",
  "./assets/images/brand-emblem-pro.jpg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;

  // Cache-first for static images
  if (url.pathname.includes("/assets/images/")) {
    event.respondWith(
      caches.match(req).then((cached) =>
        cached ||
        fetch(req).then((res) => {
          if (res.ok) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, clone));
          }
          return res;
        })
      )
    );
    return;
  }

  // Network-First for App Shell (HTML/CSS/JS) so users ALWAYS get fresh live auth & bug fixes immediately!
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, clone));
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
