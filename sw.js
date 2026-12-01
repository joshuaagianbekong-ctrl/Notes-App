
// Change this name (v3 -> v4) every time you update the app files
const CACHE = "notes-v3";

const FILES = [
  "./",
  "./index.html",
  "./manifest.json",
  "./react.development.js",
  "./react-dom.development.js",
  "./babel.min.js",
  "./icon-192.png",
  "./icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then(async (cache) => {
      for (const url of FILES) {
        const res = await fetch(url);

        const clean = res.redirected
          ? new Response(await res.blob(), {
              status: 200,
              headers: res.headers
            })
          : res;

        await cache.put(url, clean);
      }
    })
  );

  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== CACHE)
          .map((k) => caches.delete(k))
      )
    )
  );

  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request).catch(() => caches.match("./index.html"))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then(
      (cached) => cached || fetch(event.request)
    )
  );
});
