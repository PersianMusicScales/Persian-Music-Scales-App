/* Persian Music Scales PWA service worker — iOS playback + on-demand example audio v5.5 */
"use strict";

const CACHE_VERSION = "v59-isfahan-captured-assets";
const CACHE_NAME = `persian-music-scales-${CACHE_VERSION}`;

/* These files are required for the main application and analyzer shell. */
const CORE_FILES = [
  "./",
  "./index.html",
  "./manifest.json",
  "./csss/indexstyle.css",
  "./csss/isfahan-blue.css",
  "./assets/theme/isfahan-bud-right-v2.svg",
  "./assets/theme/isfahan-bud-v2.svg",
  "./assets/theme/isfahan-crown-wide-v2.svg",
  "./assets/theme/isfahan-crown-v2.svg",
  "./assets/theme/isfahan-footer-v2.svg",
  "./assets/theme/isfahan-footer-wide-v2.svg",
  "./assets/theme/isfahan-katibeh-fine.svg",
  "./assets/theme/isfahan-katibeh-mobile-fine.svg",
  "./assets/theme/isfahan-katibeh-wing-fine.svg",
  "./assets/theme/isfahan-arabesque-fine.svg",
  "./assets/theme/isfahan-paper.webp",
  "./assets/images/diatonic-circle.png",
  "./assets/images/persian-scale.png",
  "./assets/images/example.png",
  "./assets/images/example-fa.png",
  "./assets/images/persian-scale-fa.png",
  "./assets/images/diatonic-circle-fa.png",
  "./assets/images/example-fr.png",
  "./assets/images/persian-scale-fr.png",
  "./assets/images/diatonic-circle-fr.png",
  "./assets/theme/isfahan-spray-right-v2.svg",
  "./assets/theme/isfahan-spray-v2.svg",
  "./csss/bottom-nav.css",
  "./csss/scales-header.css",
  "./csss/audio-analyzer.css",
  "./src/modal-roles.js",
  "./src/key-signature.js",
  "./assets/notation/koron.svg",
  "./assets/notation/sori.svg",
  "./src/index.js",
  "./src/scale-piano.js",
  "./csss/scale-keyboard.css",
  "./reference/i18n.js",
  "./assets/icons/icon-192x192.png",
  "./src/audio-analyzer.js",
  "./src/audio-analyzer.worker.js",
  "./src/v4-panel.js",
  "./src/v4-evidence.js",
  "./src/v4-recognition.worker.js",
  "./data/v4-forest.json",
  "./src/v4-recognition.r1.worker.js",
  "./src/v4-evidence.r1.js",
  "./data/v4-forest.r1.json",
  "./htmls/offline.html",
];

/* Optional pages/assets should not make installation fail if one is renamed. */
const OPTIONAL_FILES = [
  "./htmls/tuner.html",
  "./htmls/guide.html",
  "./htmls/about.html",
  "./csss/tunerstyle.css",
  "./csss/guidestyle.css",
  "./csss/aboutstyle.css",
  "./src/tuner.js",
  "./src/app.js",
  "./src/notes.js",
  "./src/meter.js",
  "./src/frequency-bars.js",
  "./reference/index.html",
  "./reference/reference.css",
  "./reference/shur.html",
  "./reference/nava.html",
  "./reference/segah.html",
  "./reference/homayoun.html",
  "./reference/esfahan.html",
  "./reference/chahargah.html",
  "./reference/mahur-rast-panjgah.html",
  "./reference/mahur.html",
  "./reference/rast-panjgah.html",
  "./reference/dastgah-and-avaz.html",
  "./reference/microtones-koron-sori.html",
  "./reference/methodology.html",
  "./reference/audio-analysis.html",
  "./reference/glossary.html",
  "./reference/dataset.html",
  "./reference/sources.html",
  "./reference/privacy.html",
  "./data/persian-scales.json",
  "https://cdn.jsdelivr.net/npm/sweetalert2@9.17.4",
  "https://cdn.jsdelivr.net/npm/aubiojs@0.1.1/build/aubio.min.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      await cache.addAll(CORE_FILES);
      await Promise.allSettled(
        OPTIONAL_FILES.map(async (url) => {
          try {
            await cache.add(url);
          } catch (error) {
            console.warn("[Service Worker] Optional asset was not cached:", url, error);
          }
        })
      );
      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names
          .filter((name) => name.startsWith("persian-music-scales-") && name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      );
      await self.clients.claim();
    })()
  );
});

/* The example MP3 is intentionally not pre-cached because it is relatively
   large. The normal cache-first path stores it after the user selects it once. */
self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.protocol === "blob:" || url.protocol === "data:") return;
  // Scope caching to the app and its explicitly used script CDN.
  if (url.origin !== self.location.origin && !OPTIONAL_FILES.includes(url.href)) return;

  if (request.mode === "navigate") {
    event.respondWith(networkFirstNavigation(request));
    return;
  }

  if (["script", "style", "worker"].includes(request.destination)) {
    event.respondWith(networkFirstAsset(request));
    return;
  }

  event.respondWith(cacheFirst(request));
});

async function networkFirstNavigation(request) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const response = await fetch(request);
    if (response.ok) await cache.put(request, response.clone());
    return response;
  } catch (error) {
    return (
      (await cache.match(request, { ignoreSearch: true })) ||
      (await cache.match("./htmls/offline.html")) ||
      new Response("Offline", { status: 503, headers: { "Content-Type": "text/plain" } })
    );
  }
}


async function networkFirstAsset(request) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const response = await fetch(request, { cache: "no-cache" });
    if (response.ok) await cache.put(request, response.clone());
    return response;
  } catch (error) {
    return (await cache.match(request, { ignoreSearch: true })) || new Response("Offline", { status: 503 });
  }
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request, { ignoreSearch: true });
  const networkPromise = fetch(request)
    .then(async (response) => {
      if (response.ok) await cache.put(request, response.clone());
      return response;
    })
    .catch(() => null);
  return cached || (await networkPromise) || new Response("Offline", { status: 503 });
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request, { ignoreSearch: true });
  if (cached) return cached;

  try {
    const response = await fetch(request);
    if (response.ok && response.type !== "opaque") await cache.put(request, response.clone());
    return response;
  } catch (error) {
    return new Response("Offline", { status: 503 });
  }
}
