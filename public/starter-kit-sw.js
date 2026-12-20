// The Starter Kit as an app: keeps the kit and the Quick AI Index usable
// offline. Pages, scripts and styles try the network first and fall back to
// the copy saved on the phone; pictures and fonts come from the saved copy
// first. Anything under /api/ and anything on another site (the signup list)
// is never cached.
const CACHE = 'starter-kit-v1';
const SHELL = ['/starter-kit', '/starter-kit/prompts', '/brand/app/icon-192.png', '/brand/favicon.svg'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('starter-kit-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin || url.pathname.startsWith('/api/') || url.pathname.startsWith('/_vercel/')) return;

  const media = /\.(png|jpe?g|webp|svg|gif|woff2?|mp4|pdf)$/i.test(url.pathname);
  if (media) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return res;
    })));
    return;
  }
  e.respondWith(fetch(req).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req).then((hit) => hit || (req.mode === 'navigate' ? caches.match('/starter-kit') : Response.error()))));
});
