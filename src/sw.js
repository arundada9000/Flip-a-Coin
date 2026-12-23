// Pages: network first, saved copy when there is no signal.
// Assets: their folder name changes with their content, so a saved copy is always right.
const CACHE = "easyflipping-__VERSION__";
const NEED = __NEED__;

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(NEED.map((u) => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    const names = await caches.keys();
    const now = await caches.open(CACHE);
    for (const n of names.filter((x) => x.startsWith("easyflipping-") && x !== CACHE)) {
      // keep articles people have already read
      const old = await caches.open(n);
      for (const req of await old.keys()) {
        if (new URL(req.url).pathname.startsWith("/blog/") && !(await now.match(req))) await now.put(req, await old.match(req));
      }
    }
    await Promise.all(names.filter((n) => n !== CACHE).map((n) => caches.delete(n)));
    await self.clients.claim();
  })());
});

const saved = async (req) => {
  const c = await caches.open(CACHE);
  return (await c.match(req, { ignoreSearch: true })) || null;
};
const keep = async (req, res) => {
  if (res.ok && res.type === "basic" && !res.redirected) (await caches.open(CACHE)).put(req, res.clone());
  return res;
};

async function page(req) {
  const slow = new Promise((r) => setTimeout(r, 3500));
  const net = fetch(req).then((res) => keep(req, res));
  try {
    const first = await Promise.race([net, slow]);
    if (first) return first;
    const copy = await saved(req);
    return copy || (await net);
  } catch {
    return (await saved(req)) || (await saved("/offline")) || Response.error();
  }
}

self.addEventListener("fetch", (e) => {
  const { request } = e;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== location.origin || url.pathname === "/sw.js") return;
  if (request.mode === "navigate") return e.respondWith(page(request));
  if (/^\/(assets|icons)\/|^\/favicon/.test(url.pathname)) {
    e.respondWith(saved(request).then((hit) => hit || fetch(request).then((res) => keep(request, res))));
  }
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(self.clients.openWindow(e.notification.data || "/decide"));
});
