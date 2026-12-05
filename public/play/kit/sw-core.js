/* Game kit: the shared service worker core that makes a practice game an app.
   Each game ships its own tiny sw.js at its folder root, which sets self.GK
   and then imports this file:

     self.GK = { name: 'agentline', version: '2026-11-26a', base: '/agent-line/', shell: [ ... ] };
     importScripts('/play/kit/sw-core.js');

   Pages, scripts, styles and JSON: network first, so a fix reaches the player
   the next time they open the game, with the cached copy as the offline
   fallback. Pictures, music, voices and fonts: cache first, so they load
   instantly after the first time. Anything under /api/ is never cached,
   because a live call or a coach read always needs the network.
   Worked example this was lifted from: /make-waves/sw.js. */
(function () {
  'use strict';
  var GK = self.GK || {};
  var PREFIX = (GK.name || 'game') + '-';
  var CACHE = PREFIX + (GK.version || 'v1');
  var BASE = GK.base || '/';
  var SHELL = (GK.shell || []).slice();
  if (SHELL.indexOf(BASE) < 0) SHELL.unshift(BASE);
  var KITS = ['/play/kit/', '/line-kit/'];

  self.addEventListener('install', function (e) {
    e.waitUntil(caches.open(CACHE).then(function (c) {
      return Promise.all(SHELL.map(function (u) { return c.add(u).catch(function () {}); }));
    }).then(function () { return self.skipWaiting(); }));
  });

  self.addEventListener('activate', function (e) {
    e.waitUntil(caches.keys().then(function (ks) {
      return Promise.all(ks.filter(function (k) { return k.indexOf(PREFIX) === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); }));
  });

  function put(req, res) {
    if (res && (res.ok || res.type === 'opaque')) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); }
    return res;
  }
  function cacheFirst(req) {
    return caches.match(req).then(function (hit) { return hit || fetch(req).then(function (res) { return put(req, res); }); });
  }
  function networkFirst(req) {
    return fetch(req).then(function (res) { return res && res.ok ? put(req, res) : res; }).catch(function () {
      return caches.match(req, { ignoreSearch: true }).then(function (hit) {
        if (hit) return hit;
        return req.mode === 'navigate' ? caches.match(BASE) : Response.error();
      });
    });
  }
  function ours(path) {
    if (path.indexOf(BASE) === 0) return true;
    for (var i = 0; i < KITS.length; i++) if (path.indexOf(KITS[i]) === 0) return true;
    return false;
  }

  self.addEventListener('fetch', function (e) {
    var req = e.request;
    if (req.method !== 'GET') return;
    if (req.headers.get('range')) return; // audio seeks go straight to the network
    var u = new URL(req.url);
    if (/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) { e.respondWith(cacheFirst(req)); return; }
    if (u.origin !== location.origin) return;
    if (u.pathname.indexOf('/api/') === 0) return;
    if (!ours(u.pathname)) return;
    if (/\.(png|jpe?g|webp|gif|svg|mp3|m4a|ogg|wav|mp4|webm|woff2?)$/i.test(u.pathname)) { e.respondWith(cacheFirst(req)); return; }
    e.respondWith(networkFirst(req));
  });
})();
