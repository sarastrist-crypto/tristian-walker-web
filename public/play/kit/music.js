/* =========================================================================
   Game music: a soft theme for a practice game's menus, on or off.

   Added November 25, 2026, when Tristian asked for music in the games that
   had none, and for music that never sits too loud over instructions:
   "make it adjustable or optional". Make Waves keeps its own engine
   (/make-waves/music.js); this one serves Agent Line, Listing Line, Call
   Practice and Shortcut Climb.

   Include:
     <script src="/play/kit/music.js" data-track="/<game>/music/theme.mp3"
       data-key="<game>-music" data-on="#home, #result"
       data-chip-before="#themeBtn" defer></script>

   Rules it keeps:
   - It plays ONLY while one of the data-on screens is showing: the menus.
     Rounds, texts and live calls are silent, so nothing is ever talked over.
   - It stops for a live microphone and while the intro or a lesson is open.
   - One chip, Music on or off, kept on this device. While on, it lowers
     itself to a quarter under any voice and comes back up after.
   - Nothing plays before the first tap, and it pauses when the tab is hidden.
   Exposes window.GameMusic { hold(reason, on), on(), state() }.
   ========================================================================= */
(function () {
  'use strict';
  var me = document.currentScript; if (!me) return;
  var TRACK = me.getAttribute('data-track'), KEY = me.getAttribute('data-key') || 'game-music';
  var ON = me.getAttribute('data-on') || '#home', BEFORE = me.getAttribute('data-chip-before'), APPEND = me.getAttribute('data-chip-append');
  // On or off, nothing in between (Tristian, November 25, 2026): the engine lowers it by itself when a voice needs the room.
  var ON_VOL = 0.15, DUCK = 0.25, XF = 2.2;
  var holds = {}, unlocked = false, cur = 0, tick = null, ours = [];

  /* Optional second track for the working screens (Shortcut Climb, November 25, 2026: Tristian
     found the rounds "dead with no music"). data-alt-track plays while a data-alt-on screen shows,
     at data-alt-vol, and still lowers itself under any voice. Leave both off and nothing changes. */
  var ALT = me.getAttribute('data-alt-track'), ALT_ON = me.getAttribute('data-alt-on'), ALT_VOL = parseFloat(me.getAttribute('data-alt-vol')) || ON_VOL;
  if (me.getAttribute('data-vol')) ON_VOL = parseFloat(me.getAttribute('data-vol')) || ON_VOL;

  function on() { try { return localStorage.getItem(KEY) !== 'off'; } catch (e) { return true; } }
  function setOn(b) { try { localStorage.setItem(KEY, b ? 'on' : 'off'); } catch (e) {} paint(); apply(); }
  function vis(sel) {
    if (!sel) return false;
    var els = document.querySelectorAll(sel);
    for (var i = 0; i < els.length; i++) { var e = els[i]; if (!e.hidden && e.offsetParent !== null && getComputedStyle(e).visibility !== 'hidden') return true; }
    return false;
  }
  function src() { return ALT && !vis(ON) && vis(ALT_ON) ? ALT : TRACK; }
  function showing() { return vis(ON) || (!!ALT && vis(ALT_ON)); }
  // a voice on the page lowers it to a quarter, gently; a live microphone or the intro stops it
  function vol() { return on() ? (src() === ALT ? ALT_VOL : ON_VOL) * (holds.media || speaking() ? DUCK : 1) : 0; }
  function speaking() { try { return !!(window.speechSynthesis && speechSynthesis.speaking); } catch (e) { return false; } }
  function held() { return Object.keys(holds).some(function (k) { return k !== 'media' && holds[k]; }); }
  function want() { return unlocked && TRACK && vol() > 0 && !held() && !document.hidden && showing(); }

  var sets = {};
  function set(s) {
    s = s || src();
    if (!sets[s]) sets[s] = { cur: 0, p: [0, 1].map(function () { var a = new Audio(s); a.preload = 'none'; a.volume = 0; ours.push(a); return a; }) };
    return sets[s];
  }
  function fade(a, to, ms, done) {
    cancelAnimationFrame(a._f);
    var from = a.volume, t0 = Date.now();
    (function step() {
      var k = Math.min(1, (Date.now() - t0) / ms);
      try { a.volume = Math.max(0, Math.min(1, from + (to - from) * k)); } catch (e) {}
      if (k < 1) a._f = requestAnimationFrame(step); else if (done) done();
    })();
  }
  function play(a) { var p = a.play(); if (p && p.catch) p.catch(function () {}); }
  function quiet(x) { if (!x.paused && !x._out) { x._out = true; fade(x, 0, 900, function () { x._out = false; try { x.pause(); } catch (e) {} }); } }
  function apply() {
    if (!TRACK) return;
    var now = src(), s = set(now), a = s.p[s.cur];
    Object.keys(sets).forEach(function (k) { if (k !== now) sets[k].p.forEach(quiet); });
    if (!want()) { s.p.forEach(quiet); return; }
    a._out = false;
    if (a.paused) { if (!a.currentTime) a.volume = 0; play(a); }
    fade(a, vol(), holds.media ? 450 : 1300);
  }
  function loop() {
    clearInterval(tick);
    tick = setInterval(function () {
      apply();
      if (!want()) return;
      var s = set(), a = s.p[s.cur];
      if (a.duration && a.currentTime > a.duration - XF - 0.2) { // crossfade into itself, no gap
        var b = s.p[1 - s.cur]; s.cur = 1 - s.cur; b._out = false; b.currentTime = 0; b.volume = 0; play(b); fade(b, vol(), XF * 1000);
        a._out = true; fade(a, 0, XF * 1000, function () { a._out = false; try { a.pause(); a.currentTime = 0; } catch (e) {} });
      }
    }, 400);
  }

  /* Anything else that starts playing on the page holds the music until it
     stops: coach lines, guide narration, a caller's voice, a sound effect. */
  var playing = 0;
  var orig = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
    var el = this, r = orig.apply(el, arguments);
    if (ours.indexOf(el) < 0 && !el._gmWatched) {
      el._gmWatched = true;
      var stop = function () { if (el._gmOn) { el._gmOn = false; playing = Math.max(0, playing - 1); holds.media = playing > 0; apply(); } };
      el.addEventListener('pause', stop); el.addEventListener('ended', stop); el.addEventListener('emptied', stop);
      el.addEventListener('playing', function () { if (el.duration && el.duration < 1.5) return; /* a blip, not a voice */ if (!el._gmOn) { el._gmOn = true; playing++; holds.media = true; apply(); } });
    }
    return r;
  };

  /* A live microphone (a practice call, the line lab) holds it too, belt and
     braces on top of the menus-only rule: nobody talks over music. */
  try {
    var md = navigator.mediaDevices, gum = md && md.getUserMedia && md.getUserMedia.bind(md);
    if (gum) md.getUserMedia = function () {
      return gum.apply(null, arguments).then(function (stream) {
        var live = function () { return stream.getTracks().some(function (t) { return t.readyState === 'live'; }); };
        holds.mic = true; apply();
        var iv = setInterval(function () { if (!live()) { clearInterval(iv); holds.mic = false; apply(); } }, 1000);
        return stream;
      });
    };
  } catch (e) {}

  /* the chip */
  function paint() {
    document.querySelectorAll('[data-gk-music]').forEach(function (b) { var o = on(); b.textContent = o ? 'Music on' : 'Music off'; b.setAttribute('aria-pressed', String(o)); });
  }
  function chip() {
    if (me.hasAttribute('data-into-frame')) { // join the shared band's Sound panel (game-kit/frame.js)
      if (!(window.GameKit && GameKit.registerMusic && document.getElementById('gkSnd'))) return false;
      GameKit.registerMusic({ on: on, set: function (b) { unlocked = true; setOn(b); } }); return true;
    }
    if (document.querySelector('[data-gk-music]')) return true;
    var t = document.querySelector(BEFORE || APPEND); if (!t) return false;
    var b = document.createElement('button'); b.type = 'button'; b.setAttribute('data-gk-music', '');
    b.className = me.getAttribute('data-chip-class') || (APPEND ? 'gk-chip' : t.className);
    b.addEventListener('click', function () { unlocked = true; setOn(!on()); });
    b.style.whiteSpace = 'nowrap';
    if (APPEND) t.appendChild(b); else t.parentNode.insertBefore(b, t);
    paint(); return true;
  }
  /* data-merge="#soundBtn": fold the game's own sound-effects button and the
     Music switch into one Sound chip with a small panel, so a header carries
     three controls, not four (Terra's read, November 25, 2026). */
  var MERGE = me.getAttribute('data-merge');
  function effectsOn(fx) { var p = fx.getAttribute('aria-pressed'); return p ? p === 'true' : !/mute/i.test(fx.textContent); }
  function mergeChip() {
    if (document.querySelector('[data-gk-sound]')) return true;
    var fx = document.querySelector(MERGE); if (!fx) return false;
    if (!document.getElementById('gk-sound-css')) {
      var st = document.createElement('style'); st.id = 'gk-sound-css';
      st.textContent = '.gk-snd{position:relative;display:inline-flex}.gk-sndp{position:absolute;right:0;top:calc(100% + 8px);z-index:60;min-width:220px;padding:8px;border-radius:18px;background:#FFFBF4;color:#2B211A;border:1px solid rgba(43, 33, 26,.12);box-shadow:0 18px 40px rgba(0, 0, 0,.28);display:flex;flex-direction:column;gap:2px}.gk-sndp[hidden]{display:none}' +
        '.gk-tg{display:flex;align-items:center;justify-content:space-between;gap:14px;min-height:48px;padding:0 12px;border:0;border-radius:12px;background:transparent;color:#2B211A;font:700 15px/1 Manrope,system-ui,sans-serif;text-transform:none;letter-spacing:0;cursor:pointer}.gk-tg:hover{background:#F9F3EA}' +
        '.gk-tg i{position:relative;flex:none;width:46px;height:28px;border-radius:999px;background:#DCD2C2;transition:background-color .2s}.gk-tg i::after{content:"";position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;background:#FFFBF4;box-shadow:0 2px 6px rgba(0, 0, 0,.25);transition:transform .2s}' +
        '.gk-tg[aria-checked="true"] i{background:#883820}.gk-tg[aria-checked="true"] i::after{transform:translateX(18px)}.gk-tg:focus-visible{outline:3px solid #FFD36E;outline-offset:2px}@media (prefers-reduced-motion:reduce){.gk-tg i,.gk-tg i::after{transition:none}}';
      document.head.appendChild(st);
    }
    var wrap = document.createElement('span'); wrap.className = 'gk-snd';
    var b = document.createElement('button'); b.type = 'button'; b.className = fx.className; b.setAttribute('data-gk-sound', ''); b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', 'gkSndPanel'); b.textContent = 'Sound';
    b.style.whiteSpace = 'nowrap';
    var panel = document.createElement('span'); panel.className = 'gk-sndp'; panel.id = 'gkSndPanel'; panel.hidden = true;
    panel.innerHTML = '<button type="button" class="gk-tg" role="switch" data-t="fx"><span>Sound effects</span><i aria-hidden="true"></i></button>' +
      '<button type="button" class="gk-tg" role="switch" data-t="music"><span>Music</span><i aria-hidden="true"></i></button>';
    function sync() { panel.querySelector('[data-t="fx"]').setAttribute('aria-checked', String(effectsOn(fx))); panel.querySelector('[data-t="music"]').setAttribute('aria-checked', String(on())); }
    // Closes on a tap outside, and fades a moment after a switch is flipped (Tristian, Nov 25, 2026).
    var sndT = 0, RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    function show(v, fade) {
      clearTimeout(sndT); b.setAttribute('aria-expanded', String(v));
      if (v) { panel.style.opacity = ''; panel.style.transform = ''; panel.hidden = false; sync(); return; }
      if (panel.hidden) return;
      if (fade && !RM) { panel.style.transition = 'opacity .22s ease, transform .22s ease'; panel.style.opacity = '0'; panel.style.transform = 'translateY(-6px)'; sndT = setTimeout(function () { panel.hidden = true; panel.style.opacity = ''; panel.style.transform = ''; }, 240); }
      else panel.hidden = true;
    }
    function soon() { clearTimeout(sndT); sndT = setTimeout(function () { show(false, true); }, 1100); }
    b.addEventListener('click', function (e) { e.stopPropagation(); unlocked = true; show(panel.hidden); });
    panel.addEventListener('click', function (e) {
      e.stopPropagation(); var t = e.target.closest('[data-t]'); if (!t) return; unlocked = true;
      if (t.getAttribute('data-t') === 'fx') { inner = true; fx.click(); inner = false; } else setOn(!on()); // the game's own button, so its own logic and storage still apply
      setTimeout(sync, 0); soon();
    });
    var inner = false;
    document.addEventListener('click', function () { if (!inner) show(false, true); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) { show(false); b.focus(); } });
    wrap.appendChild(b); wrap.appendChild(panel);
    fx.parentNode.insertBefore(wrap, fx); fx.style.display = 'none';
    window.addEventListener('gk-music-change', sync);
    return true;
  }
  var tries = 0; (function mount() { if (!(MERGE ? mergeChip() : chip()) && ++tries < 40) setTimeout(mount, 150); })();

  function unlock() { if (unlocked) return; unlocked = true; set(); loop(); apply(); }
  ['pointerdown', 'keydown', 'touchend'].forEach(function (ev) { document.addEventListener(ev, unlock, { capture: true, passive: true }); });
  document.addEventListener('visibilitychange', apply);
  window.addEventListener('gk-music-change', function () { paint(); apply(); }); // the intro's switch changed the shared setting

  window.GameMusic = {
    hold: function (reason, b) { holds[reason] = !!b; apply(); },
    on: on,
    state: function () { var st = sets[src()], a = st ? st.p[st.cur] : null; return { on: on(), ducked: !!holds.media, held: held(), unlocked: unlocked, showing: showing(), playing: !!(a && !a.paused && a.volume > 0.01), volume: a ? +a.volume.toFixed(3) : 0 }; }
  };
})();
