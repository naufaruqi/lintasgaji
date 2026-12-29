const CACHE_NAME = "cek-gaji-v1";
const APP_SHELL_URL = new URL("./", self.location.href).href;
const MANIFEST_URL = new URL("./manifest.webmanifest", self.location.href).href;
const ICON_URL = new URL("./logo-kemenag.svg", self.location.href).href;
const PRECACHED_URLS = new Set([APP_SHELL_URL, MANIFEST_URL, ICON_URL]);

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll([...PRECACHED_URLS])),
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((cacheNames) =>
        Promise.all(
          cacheNames
            .filter(
              (cacheName) =>
                cacheName.startsWith("cek-gaji-") &&
                cacheName !== CACHE_NAME,
            )
            .map((cacheName) => caches.delete(cacheName)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const response = await fetch(request);
          if (response.ok) {
            const cache = await caches.open(CACHE_NAME);
            await cache.put(APP_SHELL_URL, response.clone());
          }
          return response;
        } catch (error) {
          const cachedPage =
            (await caches.match(request)) || (await caches.match(APP_SHELL_URL));
          if (cachedPage) return cachedPage;
          throw error;
        }
      })(),
    );
    return;
  }

  if (PRECACHED_URLS.has(request.url)) {
    event.respondWith(
      caches.match(request).then((cachedResponse) => {
        return cachedResponse || fetch(request);
      }),
    );
  }
});
