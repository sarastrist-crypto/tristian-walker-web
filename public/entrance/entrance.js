/* Animated entrance: a short Higgsfield-made logo reveal that plays before the
   page shows, on every load and every refresh (Tristian, December 6, 2026), and
   as the transition between pages, the way Doorway Tour's doors do. Load it as a plain (non-deferred) script at the
   top of <head> so it covers the page before the first paint:

   <script src="/entrance/entrance.js" data-key="tw" data-mark="/brand/favicon.svg"
     data-wide="/entrance/tw-wide.mp4" data-tall="/entrance/tw-tall.mp4"></script>

   Rules it keeps: a Skip button and a tap anywhere end it; it never waits on a
   slow or broken video (1 s to start, 6 s at most); ?noentrance skips it.
   Leaving for another page of the site: the cream veil and the mark close over
   the page, then the next page opens with the short end of the reveal. The crisp SVG mark replaces the
   last frame of the video, so the logo a visitor is left with is the real one. */
(function () {
  var s = document.currentScript; if (!s) return;
  var d = s.dataset, key = 'entrance:' + (d.key || 'site');
  var bg = d.bg || '#F7F0E4';
  var GO = 'tw-go', short = false;
  try {
    if (/[?&]noentrance\b/.test(location.search)) return;
    var t = +sessionStorage.getItem(GO) || 0; sessionStorage.removeItem(GO);
    short = !!t && Date.now() - t < 5000;
  } catch (e) {}

  var css = document.createElement('style');
  css.textContent =
    '#tw-entrance{position:fixed;inset:0;z-index:2147483647;background:' + bg + ';display:grid;place-items:center;opacity:1;transition:opacity .55s ease;cursor:pointer}' +
    '#tw-entrance.out{opacity:0;pointer-events:none}' +
    '#tw-entrance video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;background:' + bg + '}' +
    '#tw-entrance .veil{position:absolute;inset:0;background:' + bg + ';opacity:0;transition:opacity .35s ease}#tw-entrance .veil.on{opacity:1}' +
    '#tw-entrance .m{position:relative;opacity:0;transition:opacity .35s ease;filter:drop-shadow(0 18px 30px rgba(43,33,26,.18))}' +
    '#tw-entrance .m.on{opacity:1}' +
    '#tw-entrance button{position:absolute;right:max(16px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));min-width:48px;min-height:48px;padding:0 20px;border:1px solid rgba(43,33,26,.35);border-radius:999px;background:rgba(247,240,228,.85);color:#2B211A;font:600 17px/1 -apple-system,"Segoe UI",Lato,sans-serif;cursor:pointer}' +
    '#tw-entrance button:focus-visible{outline:3px solid #BC744E;outline-offset:2px}' +
    'html.tw-entering{overflow:hidden}';
  document.head.appendChild(css);
  document.documentElement.classList.add('tw-entering');

  var wrap = document.createElement('div');
  wrap.id = 'tw-entrance';
  // A real modal while it is up: named, focus on Skip, the page behind made inert.
  wrap.setAttribute('role', 'dialog'); wrap.setAttribute('aria-modal', 'true');
  wrap.setAttribute('aria-label', 'Opening animation');
  var tall = window.innerHeight > window.innerWidth * 1.15;
  var v = document.createElement('video');
  v.muted = true; v.defaultMuted = true; v.playsInline = true; v.autoplay = true; v.preload = 'auto';
  v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
  v.src = tall ? d.tall : d.wide; v.setAttribute('aria-hidden', 'true');
  var rate = parseFloat(d.rate) || 1.35;
  var m = document.createElement('img'); m.className = 'm'; m.alt = ''; m.setAttribute('aria-hidden', 'true'); m.src = d.mark;
  var b = document.createElement('button'); b.type = 'button'; b.textContent = 'Skip';
  b.setAttribute('aria-label', 'Skip the opening animation');
  var veil = document.createElement('div'); veil.className = 'veil';
  wrap.appendChild(v); wrap.appendChild(veil); wrap.appendChild(m); wrap.appendChild(b);

  // Size the crisp mark to the video's own mark: by default 42% of the shorter
  // side of the source frame (frames.mjs); data-tall-frac / data-wide-frac
  // override it for a clip cropped from the other shape. Scaled as cover does.
  function fit() {
    var W = innerWidth, H = innerHeight, fw = tall ? 720 : 1280, fh = tall ? 1280 : 720;
    var frac = parseFloat(tall ? d.tallFrac : d.wideFrac) || 0.42;
    var k = Math.max(W / fw, H / fh), sz = Math.round(Math.min(fw, fh) * frac * k);
    sz = Math.min(sz, Math.round(Math.min(W, H) * 0.85));
    m.style.width = m.style.height = sz + 'px';
  }
  // Turning the phone mid-entrance would leave the wrong-shaped clip: end it.
  function onResize() { if ((innerHeight > innerWidth * 1.15) !== tall) end(); else fit(); }
  fit(); addEventListener('resize', onResize);

  var done = false;
  function end() {
    if (done) return; done = true;
    m.classList.add('on'); veil.classList.add('on'); wrap.classList.add('out');
    document.documentElement.classList.remove('tw-entering');
    if (document.body) document.body.inert = false;
    if (document.activeElement === b) b.blur();
    setTimeout(function () { wrap.remove(); css.remove(); removeEventListener('resize', onResize); }, 650);
    removeEventListener('keydown', onKey);
  }
  // The real mark comes up over the last frame and holds before the page shows.
  var settled = false;
  function settle() { if (settled) return; settled = true; m.classList.add('on'); veil.classList.add('on'); setTimeout(end, 700); }
  wrap.addEventListener('click', end);
  function onKey(e) { if (e.key === 'Escape') end(); }
  addEventListener('keydown', onKey);
  v.addEventListener('timeupdate', function () { if (v.duration && v.duration - v.currentTime < 0.45) settle(); });
  v.addEventListener('ended', settle);
  v.addEventListener('error', end);
  var started = false;
  v.addEventListener('playing', function () { started = true; });
  setTimeout(function () { if (!started) end(); }, 1000);
  setTimeout(end, 6000);

  // Mount at once, even before <body> exists, so the page never shows first.
  document.documentElement.appendChild(wrap);
  v.playbackRate = rate; v.defaultPlaybackRate = rate;
  if (short) v.addEventListener('loadedmetadata', function () { try { v.currentTime = Math.max(0, v.duration - 1.6); } catch (e) {} }, { once: true });
  function lockPage() { if (!done && document.body) document.body.inert = true; }
  if (document.body) lockPage(); else document.addEventListener('DOMContentLoaded', lockPage, { once: true });
  b.focus({ preventScroll: true });
  var p = v.play(); if (p && p.catch) p.catch(end);
})();

// Leaving for another page of the site: close the veil and the mark over this
// page, then go. The next page opens with the short end of the reveal.
(function () {
  var s = document.querySelector('script[src*="/entrance/entrance.js"]'); if (!s) return;
  var d = s.dataset, bg = d.bg || '#F7F0E4';
  function norm(p) { return p.replace(/\/index\.html$/, '/').replace(/\/?$/, '/'); }
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href]'); if (!a || a.hasAttribute('download')) return;
    var tg = a.getAttribute('target'); if (tg && tg !== '_self') return;
    var u; try { u = new URL(a.href, location.href); } catch (x) { return; }
    if (u.origin !== location.origin || !/^https?:$/.test(u.protocol)) return;
    if (norm(u.pathname) === norm(location.pathname) && u.search === location.search) return;
    if (/\.(mp4|pdf|jpg|png|zip|ics|vcf)$/i.test(u.pathname)) return;
    e.preventDefault();
    try { sessionStorage.setItem('tw-go', String(Date.now())); } catch (x) {}
    var c = document.createElement('div'); c.className = 'tw-leave'; c.setAttribute('aria-hidden', 'true');
    c.innerHTML = '<img alt="" src="' + d.mark + '">';
    var st = document.createElement('style');
    st.textContent = '.tw-leave{position:fixed;inset:0;z-index:2147483647;background:' + bg + ';display:grid;place-items:center;opacity:0;transition:opacity .3s ease}' +
      '.tw-leave.on{opacity:1}.tw-leave img{width:min(34vw,34vh,220px);height:auto;transform:scale(.82);transition:transform .45s cubic-bezier(.2,.8,.2,1);filter:drop-shadow(0 18px 30px rgba(43,33,26,.18))}.tw-leave.on img{transform:none}';
    document.head.appendChild(st); document.body.appendChild(c);
    void c.offsetWidth; c.classList.add('on');
    setTimeout(function () { location.href = u.href; }, 380);
  });
  // Coming back with the Back button from the browser's page cache: clear the veil.
  addEventListener('pageshow', function (e) {
    if (e.persisted) [].forEach.call(document.querySelectorAll('.tw-leave'), function (n) { n.remove(); });
  });
})();
