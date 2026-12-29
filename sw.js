// Network first, so updates show up right away. If the gym has no (or very slow) reception, the cached copy is used.
const CACHE = "gym-v2";
const FILES = ["./", "index.html", "app.js", "style.css", "version.js", "fonts/fredoka.woff2", "fonts/nunito.woff2", "manifest.webmanifest", "icon.svg", "icon-192.png", "icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith("gym-") && k !== CACHE).map((k) => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const net = fetch(e.request, { cache: "no-cache" }).then((res) => {
    if (res.ok || res.type === "opaque") {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copy));
    }
    return res;
  });
  net.catch(() => {});
  const cached = () => caches.open(CACHE).then((c) => c.match(e.request, { ignoreSearch: new URL(e.request.url).origin === location.origin }));
  const slow = new Promise((r) => setTimeout(r, 2500)).then(cached).then((hit) => hit || net);
  e.respondWith(Promise.race([net, slow]).catch(() => cached().then((hit) => hit || Response.error())));
});
