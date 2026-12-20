/* Game kit: install it like an app.
   Every practice game is app-ready as it is built (standing rule, November 26,
   2026). This one script does the two halves of that for any game:

   1. Registers the game's own service worker, so it opens offline.
   2. When the game is open in a browser tab on a phone or tablet (not from the
      Home Screen), shows a card that walks the player through adding it: on
      Android a real Install button, on iPhone the Safari taps. "Not now" hides
      the card for three days on that device.

   Usage, one tag near the end of <body>:
     <script src="/play/kit/install.js" data-sw="/agent-line/sw.js" data-scope="/agent-line/"
       data-name="Agent Line" data-icon="/agent-line/apple-touch-icon.png"
       data-mount="#s-home > header" data-where="afterend" defer></script>

   data-mount is the element the card sits beside, data-where is an
   insertAdjacentHTML position (default afterbegin), data-flush drops the
   card's own side padding when the mount already has a gutter, and
   data-card="off" registers the service worker without ever showing the card.
   Worked example it was lifted from: /make-waves/install.js. */
(function () {
  'use strict';
  var me = document.currentScript;
  if (!me) return;
  var d = me.dataset;
  var SW = d.sw, SCOPE = d.scope || '/', NAME = d.name || 'this game', ICON = d.icon || '';
  var KEY = (d.key || SCOPE.replace(/\W+/g, '')) + '-install-later';

  if (SW && 'serviceWorker' in navigator) {
    var reg = function () { navigator.serviceWorker.register(SW, { scope: SCOPE }).catch(function () {}); };
    if (document.readyState === 'complete') reg(); else window.addEventListener('load', reg);
  }

  var ua = navigator.userAgent || '';
  var standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
  if (standalone) { document.documentElement.classList.add('is-app'); return; }
  var ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && 'ontouchend' in document);
  var inApp = /FBAN|FBAV|Instagram|Line\/|Snapchat|GSA\//.test(ua);
  var promptEvt = null;
  function later() { try { var t = +localStorage.getItem(KEY); return t && Date.now() - t < 3 * 864e5; } catch (e) { return false; } }

  var CSS = '' +
    '.gki{--gki-bg:#FFFBF4;--gki-ink:#392D23;--gki-soft:#715E4E;--gki-edge:#BF4E2C;--gki-wash:#F8F1E7;--gki-btn:#883820;--gki-btn-ink:#FFFBF4;' +
      'box-sizing:border-box;max-width:760px;margin:16px auto;padding:0 16px}' +
    '.gki[data-flush]{padding:0}' +
    ':root[data-theme="dark"] .gki{--gki-bg:#271F19;--gki-ink:#F7EEE2;--gki-soft:#CABEB3;--gki-edge:#E1C498;--gki-wash:#312720;--gki-btn:#FFD36E;--gki-btn-ink:#2B211A;--gki-focus:#FFD36E}' +
    '@media (prefers-color-scheme: dark){:root:not([data-theme="light"]) .gki{--gki-bg:#271F19;--gki-ink:#F7EEE2;--gki-soft:#CABEB3;--gki-edge:#E1C498;--gki-wash:#312720;--gki-btn:#FFD36E;--gki-btn-ink:#2B211A;--gki-focus:#FFD36E}}' +
    '.gki-card{display:grid;grid-template-columns:64px 1fr;gap:14px;align-items:start;padding:16px;border:2px solid var(--gki-edge);border-radius:18px;' +
      'background:linear-gradient(160deg,var(--gki-wash),var(--gki-bg) 70%);color:var(--gki-ink);' +
      'box-shadow:0 1px 2px rgba(43, 33, 26,.08),0 10px 26px rgba(43, 33, 26,.14);font:16px/1.45 Manrope,system-ui,-apple-system,"Segoe UI",sans-serif}' +
    '.gki-icon{width:64px;height:64px;border-radius:15px;box-shadow:0 6px 14px rgba(136, 56, 32,.3)}' +
    '.gki-eb{margin:0 0 2px;font:700 .72rem/1.2 "IBM Plex Mono",ui-monospace,monospace;letter-spacing:.08em;text-transform:uppercase;color:var(--gki-soft)}' +
    '.gki-card h2{margin:0 0 6px;font:700 1.2em/1.2 "Instrument Serif",Georgia,serif;color:var(--gki-ink)}' +
    '.gki-steps{margin:4px 0 12px;padding-left:1.2em;display:grid;gap:6px}.gki-steps li{line-height:1.45}' +
    '.gki-lede{margin:0 0 12px}' +
    '.gki-glyph{width:1.25em;height:1.25em;vertical-align:-.25em;color:var(--gki-edge)}' +
    '.gki-row{display:flex;flex-wrap:wrap;gap:10px}' +
    '.gki-btn{min-height:48px;padding:0 18px;border-radius:12px;border:0;font:700 16px/1 Manrope,system-ui,sans-serif;cursor:pointer;' +
      'background:var(--gki-btn);color:var(--gki-btn-ink);box-shadow:0 2px 0 rgba(0, 0, 0,.18);transition:transform .12s ease,box-shadow .12s ease}' +
    '.gki-btn:active{transform:translateY(1px);box-shadow:none}' +
    '.gki-btn.plain{background:transparent;color:var(--gki-ink);border:1.5px solid var(--gki-edge);box-shadow:none;min-height:44px}' +
    '.gki-btn:focus-visible{outline:3px solid var(--gki-focus,#5D4635);outline-offset:2px}' +
    '@media (max-width:380px){.gki-card{grid-template-columns:1fr}}' +
    '@media (prefers-reduced-motion: reduce){.gki-btn{transition:none}.gki-btn:active{transform:none}}';

  var SHARE = '<svg viewBox="0 0 24 24" aria-hidden="true" class="gki-glyph"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 10H6a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-9a1 1 0 0 0-1-1h-2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  var PLUS = '<svg viewBox="0 0 24 24" aria-hidden="true" class="gki-glyph"><rect x="4" y="4" width="16" height="16" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 8.5v7M8.5 12h7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

  function card() {
    var steps;
    if (inApp) steps = '<ol class="gki-steps"><li>Tap the <b>…</b> menu and choose <b>Open in browser</b> (Safari on iPhone).</li><li>Then come back to this card for the last two taps.</li></ol>';
    else if (ios) steps = '<ol class="gki-steps"><li>Tap the <b>Share</b> button ' + SHARE + ' in Safari.</li><li>Scroll down and tap <b>Add to Home Screen</b> ' + PLUS + '.</li><li>Tap <b>Add</b>, and the icon lands on your Home Screen.</li></ol>';
    else if (promptEvt) steps = '<p class="gki-lede">One tap and it sits on your Home Screen like any other app, full screen, and it still opens when you have no signal.</p>';
    else steps = '<ol class="gki-steps"><li>Open your browser menu <b>⋮</b>.</li><li>Tap <b>Add to Home screen</b> or <b>Install app</b>.</li></ol>';
    return '<div class="gki" id="gkiWrap"' + (d.flush != null ? ' data-flush' : '') + '><section class="gki-card" aria-labelledby="gkiTitle">' +
      (ICON ? '<img class="gki-icon" src="' + ICON + '" width="64" height="64" alt="">' : '<span></span>') +
      '<div><p class="gki-eb">Make it an app</p><h2 id="gkiTitle">Put ' + NAME + ' on your Home Screen</h2>' + steps +
      '<div class="gki-row">' + (promptEvt && !ios ? '<button type="button" class="gki-btn" id="gkiGo">Add to Home Screen</button>' : '') +
      '<button type="button" class="gki-btn plain" id="gkiLater">Not now</button></div></div></section></div>';
  }
  function style() {
    if (document.getElementById('gkiCss')) return;
    var s = document.createElement('style'); s.id = 'gkiCss'; s.textContent = CSS; document.head.appendChild(s);
  }
  function show() {
    if (later() || document.getElementById('gkiWrap')) return;
    var mount = document.querySelector(d.mount || 'main');
    if (!mount) return;
    style();
    mount.insertAdjacentHTML(d.where || 'afterbegin', card());
    var go = document.getElementById('gkiGo');
    if (go) go.addEventListener('click', function () {
      if (!promptEvt) return;
      promptEvt.prompt();
      promptEvt.userChoice.then(function (r) { if (r && r.outcome === 'accepted') hide(); promptEvt = null; });
    });
    document.getElementById('gkiLater').addEventListener('click', function () {
      try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {}
      hide();
    });
  }
  function hide() { var c = document.getElementById('gkiWrap'); if (c) c.remove(); }
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); promptEvt = e; hide(); show(); });
  window.addEventListener('appinstalled', hide);
  // only on phones and tablets; a laptop gets the game as a normal page
  var touch = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  if (d.card === 'off') return;
  if (touch || ios || d.always != null) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', show); else show(); }
})();
