// 座席ルーレット: オフライン用キャッシュ
const CACHE = "seat-roulette-v3";
const CORE = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// 本体はネット優先→失敗時キャッシュ。フォントなどはキャッシュ優先。
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const same = new URL(req.url).origin === location.origin;
  const put = (res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); return res; };
  if (same) {
    e.respondWith(fetch(req).then(put).catch(() => caches.match(req).then((r) => r || caches.match("./index.html"))));
  } else {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then(put).catch(() => hit)));
  }
});
