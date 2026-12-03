/*
  Leonardo Graphics & Artworks — service worker
  Bump CACHE_NAME whenever the site is updated so old assets are replaced.
*/
const CACHE_NAME = "leonardo-pwa-v7";
const OFFLINE_PAGE = "./index.html";

const CORE_ASSETS = [
  "./",
  "./index.html",
  "./story.html",
  "./studio.html",
  "./manifest.webmanifest",
  "./css/template.css",
  "./js/main.js",
  "./js/pwa.js",
  "./js/slideshow-colors.js",
  "./js/stories.js",
  "./js/article.js",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png",
  "./assets/icons/maskable-192.png",
  "./assets/icons/maskable-512.png",
  "./assets/icons/apple-touch-icon.png",
  "./assets/icons/favicon-32.png",
  "./assets/images/mark.webp",
  "./assets/images/editor.webp",
  "./assets/images/my-banner.png",
  "./assets/images/Banners/rain_fire.webp",
  "./assets/images/Banners/selan_bank.webp",
  "./assets/images/Logo/logo_1.webp",
  "./assets/images/Logo/logo_2.webp",
  "./assets/images/Logo/logo_3.webp",
  "./assets/images/Logo/logo_4.webp",
  "./assets/images/Logo/logo_5.webp",
  "./assets/images/Visiting Card/cr.webp",
  "./assets/images/Visiting Card/mkf.webp",
  "./assets/images/Visiting Card/tripura.webp",
  "./assets/images/Wedding Cards/wedding cards.webp",
  "./assets/images/Wedding Cards/wedding.webp",
  "./assets/images/Wedding Cards/weddingcard1.webp",
  "./assets/images/Social Posts/_blue_biz_potsts/NEW POST.webp",
  "./assets/images/Social Posts/_class_posts/POST_3.webp",
  "./assets/images/Social Posts/_greeting_posts/wish (1).webp",
  "./assets/images/Social Posts/_karate_posts/POST.webp",
  "./assets/images/Product Labels/_kadurasa_Treackle/label.webp"
];

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await Promise.allSettled(
      CORE_ASSETS.map(asset =>
        cache
          .add(new Request(asset, { cache: "reload" }))
          .catch(error => console.warn("[SW] Could not cache", asset, error))
      )
    );
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
    );
    await self.clients.claim();
  })());
});

// Same-origin assets are stored without query strings so versioned URLs
// (template.css?v=2) still match the precached copy when offline.
function cacheKey(request) {
  const url = new URL(request.url);
  return url.origin + url.pathname;
}

function storeResponse(request, response) {
  if (!response) return Promise.resolve();
  if (!response.ok && response.type !== "opaque") return Promise.resolve();
  const copy = response.clone();
  return caches
    .open(CACHE_NAME)
    .then(cache => cache.put(cacheKey(request), copy))
    .catch(() => {});
}

async function cachedPage(request) {
  const cache = await caches.open(CACHE_NAME);
  return (
    (await cache.match(cacheKey(request))) ||
    (await cache.match(new URL(OFFLINE_PAGE, self.registration.scope).href)) ||
    new Response(
      "<!doctype html><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>Offline — Leonardo</title><body style=\"margin:0;min-height:100vh;display:grid;place-items:center;background:#f6f2ec;color:#24211f;font-family:system-ui,sans-serif;text-align:center;padding:24px\"><main><h1>You are offline.</h1><p>Reconnect to load the Leonardo portfolio.</p></main></body>",
      { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } }
    )
  );
}

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  const sameOrigin = url.origin === self.location.origin;
  const isFont =
    url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com";
  if (!sameOrigin && !isFont) return;

  // Pages: always try the network first, fall back to the cached page.
  if (request.mode === "navigate") {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        storeResponse(request, response);
        return response;
      } catch {
        return cachedPage(request);
      }
    })());
    return;
  }

  // Styles, scripts and the manifest: network first so updates show up
  // immediately, with the cached copy as the offline fallback.
  if (sameOrigin && /\.(?:css|js|webmanifest)$/i.test(url.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const key = cacheKey(request);
      try {
        const response = await fetch(request);
        if (response && response.ok) cache.put(key, response.clone());
        return response;
      } catch {
        return (
          (await cache.match(key)) ||
          new Response("", { status: 504, statusText: "Offline" })
        );
      }
    })());
    return;
  }

  // Static assets: serve from cache and refresh CSS/JS in the background.
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const key = sameOrigin ? cacheKey(request) : request.url;
    const cached = await cache.match(key);

    if (cached) {
      return cached;
    }

    try {
      const response = await fetch(request);
      if (response && (response.ok || response.type === "opaque")) {
        cache.put(key, response.clone());
      }
      return response;
    } catch {
      return new Response("", { status: 504, statusText: "Offline" });
    }
  })());
});
