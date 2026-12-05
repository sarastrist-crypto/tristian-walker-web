/* =========================================================================
   Game Kit: the frame. What every Tristian Walker practice game shares besides
   the Climb: the Tristian Walker bracket (top band, bottom band, watermark),
   light and dark, sound, the voiced welcome back, toasts, stars, confetti.

   Include with:  <link rel="stylesheet" href="/play/kit/frame.css">
                  <script src="/play/kit/frame.js"></script>
   Then:          GameKit.init({
                    name: 'Shortcut Climb',          // the game's own name
                    edition: 'Windows',              // optional, shown in the band
                    companion: { text: '...', href: '/x/' }, // the class it follows up
                  });

   THE BRACKET (Tristian, November 21, 2026): every game says, top and bottom,
   that Tristian Walker made it, and names the class it follows up, so a player
   always knows the practice belongs to the education they are receiving. The
   bands are injected here, so no game can ship without them.

   API
     init(cfg)            draws the bracket, wires theme and sound buttons that
                          carry data-gk="theme" / data-gk="sound"
     play(name)           best, good, miss, star, levelUp, comeback, signed,
                          textIn, textOut (Agent Line's sounds); falls back to a
                          soft WebAudio tone when a file fails
     muted() / setMuted(b) / unlock()
     speak(text, onState) ElevenLabs coach voice via /api/practice/voice, the
                          phone's own voice when the server has no key.
                          onState('loading'|'playing'|'idle'). Returns stop().
     toast(text, ms) / starsHTML(n) / confetti() / esc(s)
   ========================================================================= */
(function () {
  'use strict';
  var C = {};
  var RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var SFX = '/play/sfx/';
  var SOUND_KEY = 'gamekit-sound', THEME_KEY = 'gamekit-theme';
  var COACH = 'pqHfZKP75CvOlQylNhV4'; // older, measured American (api/practice/_voices.js)
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  // The real comet mark, published at /brand/ by site/scripts/sync-brand.mjs. Never redrawn.
  var MARK = '<img src="/play/mark.svg?v=tw3" alt="" width="28" height="28">';

  /* ---------------- the bracket ---------------- */
  function bracket() {
    if ($('gk-top')) return;
    var top = document.createElement('div');
    top.id = 'gk-top'; top.className = 'gk-band gk-top';
    // One line on a phone: the mark and the name (Tristian, November 25, 2026: "too cluttered up top").
    // The edition is on the title card below; the bottom band still says who made the game.
    top.innerHTML = '<span class="gk-mark">' + MARK + '</span><span class="gk-brand"><span class="gk-long">A </span><b>Tristian Walker</b><span class="gk-long"> practice game' +
      (C.edition ? ' <span class="gk-sep">·</span> ' + esc(C.edition) + ' edition' : '') + '</span></span>' +
      '<span class="gk-tools"><span class="gk-snd"><button type="button" class="gk-chip" data-gk="sound" aria-expanded="false" aria-controls="gkSnd">Sound</button>' +
      '<span class="gk-sndp" id="gkSnd" hidden><button type="button" class="gk-tg" role="switch" data-gk="fx"><span>Sound effects</span><i aria-hidden="true"></i></button></span></span>' +
      '<button type="button" class="gk-chip" data-gk="theme">Dark</button></span>';
    document.body.insertBefore(top, document.body.firstChild);
    var bot = document.createElement('footer');
    bot.id = 'gk-bottom'; bot.className = 'gk-band gk-bottom';
    var comp = C.companion || {};
    bot.innerHTML = '<span class="gk-mark">' + MARK + '</span><span>Made by <b>Tristian Walker</b> to go with the Starter Kit.' +
      (comp.text ? ' ' + (comp.href ? '<a href="' + esc(comp.href) + '">' + esc(comp.text) + '</a>' : esc(comp.text)) : '') +
      ' A few minutes a day keeps it in your fingers.</span>' +
      '<a class="gk-site" href="https://tristianwalker.com/starter-kit">tristianwalker.com</a>';
    document.body.appendChild(bot);
    var wm = document.createElement('div');
    wm.className = 'gk-watermark'; wm.setAttribute('aria-hidden', 'true');
    wm.innerHTML = MARK + '<span>Tristian Walker</span>';
    document.body.appendChild(wm);
  }

  /* ---------------- theme ---------------- */
  var root = document.documentElement;
  var mq = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
  function isDark() { var a = root.getAttribute('data-theme'); return a ? a === 'dark' : !!(mq && mq.matches); }
  function paintTheme() { document.querySelectorAll('[data-gk="theme"]').forEach(function (b) { b.textContent = isDark() ? 'Light' : 'Dark'; b.setAttribute('aria-label', isDark() ? 'Switch to light mode' : 'Switch to dark mode'); }); }
  (function () { var t = lsGet(THEME_KEY); if (t === 'light' || t === 'dark') root.setAttribute('data-theme', t); })();

  /* ---------------- sound ---------------- */
  var ctx = null, cache = {};
  function muted() { return lsGet(SOUND_KEY) === 'off'; }
  function setMuted(b) { lsSet(SOUND_KEY, b ? 'off' : 'on'); paintSound(); }
  function paintSound() {
    var fx = document.querySelector('[data-gk="fx"]'); if (fx) fx.setAttribute('aria-checked', String(!muted()));
    var mu = document.querySelector('[data-gk="music"]'); if (mu && MUSIC) mu.setAttribute('aria-checked', String(!!MUSIC.on()));
  }
  /* A game's music engine joins the Sound panel instead of adding its own chip:
     GameKit.registerMusic({ on: fn, set: fn(bool) }). */
  var MUSIC = null;
  function registerMusic(m) {
    MUSIC = m; var p = document.getElementById('gkSnd');
    if (p && !p.querySelector('[data-gk="music"]')) p.insertAdjacentHTML('beforeend', '<button type="button" class="gk-tg" role="switch" data-gk="music"><span>Music</span><i aria-hidden="true"></i></button>');
    paintSound();
  }
  // Closes on a tap outside, and fades a moment after a switch is flipped,
  // so the menu never sits over the game (Tristian, Nov 25, 2026).
  var sndT = 0, RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function soundPanel(open, fade) {
    var p = document.getElementById('gkSnd'), b = document.querySelector('[data-gk="sound"]'); if (!p || !b) return;
    clearTimeout(sndT); b.setAttribute('aria-expanded', String(open));
    if (open) { p.classList.remove('out'); p.hidden = false; paintSound(); return; }
    if (p.hidden) return;
    if (fade && !RM) { p.classList.add('out'); sndT = setTimeout(function () { p.hidden = true; p.classList.remove('out'); }, 240); }
    else { p.hidden = true; p.classList.remove('out'); }
  }
  function soundSoon() { clearTimeout(sndT); sndT = setTimeout(function () { soundPanel(false, true); }, 1100); }
  function unlock() { try { if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); } catch (e) {} }
  function tone(name) {
    try {
      unlock(); if (!ctx) return;
      var f = { best: 880, good: 660, star: 990, levelUp: 1046, comeback: 784, signed: 1175, miss: 220 }[name] || 520;
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = f; o.type = 'sine'; g.gain.value = 0.0001;
      o.connect(g); g.connect(ctx.destination);
      var t = ctx.currentTime; g.gain.exponentialRampToValueAtTime(0.12, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
      o.start(t); o.stop(t + 0.4);
    } catch (e) {}
  }
  function play(name) {
    if (muted()) return;
    try {
      var a = cache[name] || (cache[name] = new Audio(SFX + name + '.mp3'));
      a.volume = 0.6; a.currentTime = 0;
      var p = a.play(); if (p && p.catch) p.catch(function () { tone(name); });
    } catch (e) { tone(name); }
  }

  /* ---------------- voice ---------------- */
  var voiceAudio = null;
  function speak(text, onState) {
    onState = onState || function () {};
    stopVoice();
    onState('loading');
    var stopped = false;
    function phone() {
      if (stopped) return;
      try {
        if (!window.speechSynthesis) { onState('idle'); return; }
        var u = new SpeechSynthesisUtterance(text); u.rate = 0.92;
        u.onend = function () { onState('idle'); }; u.onerror = function () { onState('idle'); };
        speechSynthesis.speak(u); onState('playing');
      } catch (e) { onState('idle'); }
    }
    fetch('/api/practice/voice', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text: text, voice: COACH, mood: 'warm' }) })
      .then(function (r) { var t = r.headers.get('content-type') || ''; if (!r.ok || t.indexOf('audio') < 0) throw 0; return r.blob(); })
      .then(function (b) {
        if (stopped) return;
        voiceAudio = new Audio(URL.createObjectURL(b));
        voiceAudio.onended = function () { onState('idle'); };
        var p = voiceAudio.play(); onState('playing');
        if (p && p.catch) p.catch(function () { onState('idle'); });
      })
      .catch(phone);
    return function () { stopped = true; stopVoice(); onState('idle'); };
  }
  function stopVoice() { try { if (voiceAudio) voiceAudio.pause(); } catch (e) {} try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {} }

  /* ---------------- small things ---------------- */
  function toast(t, ms) {
    var el = $('gk-toast');
    if (!el) { el = document.createElement('div'); el.id = 'gk-toast'; el.className = 'gk-toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.textContent = t; el.hidden = false; clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.hidden = true; }, ms || 3200);
  }
  function starsHTML(n) {
    var h = '<span class="gk-stars" role="img" aria-label="' + n + ' of 3 stars">';
    for (var k = 1; k <= 3; k++) h += '<svg class="' + (k <= n ? 'on' : 'off') + '" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 6 6.5.8-4.8 4.5 1.2 6.5L12 17.2l-5.8 3.2 1.2-6.5L2.6 9.4l6.5-.8Z"/></svg>';
    return h + '</span>';
  }
  function confetti() {
    if (RM) return;
    var box = document.createElement('div'); box.className = 'gk-confetti'; box.setAttribute('aria-hidden', 'true');
    var cols = ['#BF4E2C', '#FFD36E', '#17A398', '#E8594A', '#883820'];
    for (var i = 0; i < 60; i++) {
      var s = document.createElement('i');
      s.style.left = (Math.random() * 100) + '%'; s.style.background = cols[i % cols.length];
      s.style.animationDelay = (Math.random() * 0.6) + 's'; s.style.transform = 'rotate(' + (Math.random() * 360) + 'deg)';
      box.appendChild(s);
    }
    document.body.appendChild(box);
    setTimeout(function () { box.remove(); }, 3200);
  }

  function init(cfg) {
    C = cfg || {};
    bracket();
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-gk]');
      var k = b ? b.getAttribute('data-gk') : '';
      if (k !== 'sound' && k !== 'fx' && k !== 'music' && !(e.target.closest && e.target.closest('#gkSnd'))) soundPanel(false, true);
      if (!b) return;
      if (k === 'theme') { var d = !isDark(); root.setAttribute('data-theme', d ? 'dark' : 'light'); lsSet(THEME_KEY, d ? 'dark' : 'light'); paintTheme(); }
      if (k === 'sound') { var p = document.getElementById('gkSnd'); soundPanel(!!(p && p.hidden)); }
      if (k === 'fx') { var on = muted(); setMuted(!on); if (on) { unlock(); play('good'); } else stopVoice(); soundSoon(); }
      if (k === 'music' && MUSIC) { MUSIC.set(!MUSIC.on()); paintSound(); soundSoon(); }
    });
    document.addEventListener('keydown', function (e) { var p = document.getElementById('gkSnd'); if (e.key === 'Escape' && p && !p.hidden) { soundPanel(false); var b = document.querySelector('[data-gk="sound"]'); if (b) b.focus(); } });
    window.addEventListener('gk-music-change', paintSound);
    if (mq && mq.addEventListener) mq.addEventListener('change', paintTheme);
    paintTheme(); paintSound();
  }

  window.GameKit = { init: init, play: play, muted: muted, setMuted: setMuted, unlock: unlock, speak: speak, stopVoice: stopVoice, registerMusic: registerMusic,
    toast: toast, starsHTML: starsHTML, confetti: confetti, esc: esc, reducedMotion: RM };
})();
