/* Animated entrance: a short Higgsfield-made logo reveal that plays once per
   visit before the page shows. Load it as a plain (non-deferred) script at the
   top of <head> so it covers the page before the first paint:

   <script src="/entrance/entrance.js" data-key="tw" data-mark="/brand/favicon.svg"
     data-wide="/entrance/tw-wide.mp4" data-tall="/entrance/tw-tall.mp4"></script>

   Rules it keeps: once per browser session per key; a Skip button and a tap
   anywhere end it; it never waits on a slow or broken video (1.5 s to start,
   7 s at most); reduced motion, ?noentrance and saved-to-home-screen relaunches
   inside the same session skip it entirely. The crisp SVG mark replaces the
   last frame of the video, so the logo a visitor is left with is the real one. */
(function () {
  var s = document.currentScript; if (!s) return;
  var d = s.dataset, key = 'entrance:' + (d.key || 'site');
  var bg = d.bg || '#F7F0E4';
  try {
    if (/[?&]noentrance\b/.test(location.search)) return;
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, '1');
  } catch (e) { return; }

  var css = document.createElement('style');
  css.textContent =
    '#tw-entrance{position:fixed;inset:0;z-index:2147483647;background:' + bg + ';display:grid;place-items:center;opacity:1;transition:opacity .55s ease;cursor:pointer}' +
    '#tw-entrance.out{opacity:0;pointer-events:none}' +
    '#tw-entrance video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;background:' + bg + '}' +
    '#tw-entrance .veil{position:absolute;inset:0;background:' + bg + ';opacity:0;transition:opacity .35s ease}#tw-entrance .veil.on{opacity:1}' +
    '#tw-entrance .m{position:relative;opacity:0;transition:opacity .35s ease;filter:drop-shadow(0 18px 30px rgba(43,33,26,.18))}' +
    '#tw-entrance .m.on{opacity:1}' +
    '#tw-entrance button{position:absolute;right:max(16px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));min-width:44px;min-height:44px;padding:0 18px;border:1px solid rgba(43,33,26,.35);border-radius:999px;background:rgba(247,240,228,.85);color:#2B211A;font:600 15px/1 -apple-system,"Segoe UI",Lato,sans-serif;cursor:pointer}' +
    '#tw-entrance button:focus-visible{outline:3px solid #BC744E;outline-offset:2px}' +
    'html.tw-entering{overflow:hidden}';
  document.head.appendChild(css);
  document.documentElement.classList.add('tw-entering');

  var wrap = document.createElement('div');
  wrap.id = 'tw-entrance'; wrap.setAttribute('aria-hidden', 'true');
  var tall = window.innerHeight > window.innerWidth * 1.15;
  var v = document.createElement('video');
  v.muted = true; v.defaultMuted = true; v.playsInline = true; v.autoplay = true; v.preload = 'auto';
  v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
  v.src = tall ? d.tall : d.wide;
  var m = document.createElement('img'); m.className = 'm'; m.alt = ''; m.src = d.mark;
  var b = document.createElement('button'); b.type = 'button'; b.textContent = 'Skip';
  b.setAttribute('aria-label', 'Skip the opening animation');
  b.removeAttribute('aria-hidden');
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
  fit(); addEventListener('resize', fit);

  var done = false;
  function end() {
    if (done) return; done = true;
    m.classList.add('on'); veil.classList.add('on'); wrap.classList.add('out');
    document.documentElement.classList.remove('tw-entering');
    setTimeout(function () { wrap.remove(); css.remove(); removeEventListener('resize', fit); }, 650);
  }
  function settle() { m.classList.add('on'); veil.classList.add('on'); setTimeout(end, 450); }
  wrap.addEventListener('click', end);
  addEventListener('keydown', function k(e) { if (e.key === 'Escape') { end(); removeEventListener('keydown', k); } });
  v.addEventListener('timeupdate', function () { if (v.duration && v.duration - v.currentTime < 0.35) settle(); });
  v.addEventListener('ended', settle);
  v.addEventListener('error', end);
  var started = false;
  v.addEventListener('playing', function () { started = true; });
  setTimeout(function () { if (!started) end(); }, 1500);
  setTimeout(end, 7000);

  // Mount at once, even before <body> exists, so the page never shows first.
  document.documentElement.appendChild(wrap);
  var p = v.play(); if (p && p.catch) p.catch(end);
})();
