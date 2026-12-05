/* =========================================================================
   The guide orb for the Doorway training pieces.

   Why (Tristian, November 25, 2026): "I feel that that should be the theme
   for all of these different pieces is that the orb guides you through it."
   The orb that opens the doors on doorwaytour.com now leads the player in
   front of Agent Line, Listing Line and the FSBO game plan. One orb, one
   look: the sphere and the door come from doorwaytour/orb-guide.css.

   Include in the head, after the page's own styles:
     <link rel="stylesheet" href="/play/kit/orb.css">
     <script src="/play/kit/orb.js" data-guide="game" ...></script>

   November 26, 2026, his next note: "It needs to act like it's a partner in
   the presentations... I want it to participate, not just exist on the
   screen." So the orb no longer bounces from point to point. It only moves
   when it has something to add, and what it does there is declared in data
   and performed by /play/kit/orb-moment.js (load that first, with its CSS).

   data-guide="game": a door opens into the game once per visit with the orb
     arriving through it. Then, on the home screen, the orb goes to the one
     place to start next and a line in the page says why:
       data-game          the game's id (agent-line, listing-line)
       data-home          the home screen; the orb rests when it is not showing
       data-player        the name field, while nobody is playing yet
       data-player-done   shown once a player is chosen
       data-practice      where practice calls start, in order of preference
       data-line-player   what the orb says by the name field
       data-line-intro    what it says by the coach before the intro is seen
       data-line-practice what it says by the next round
       data-verb-practice, data-to-practice  the moment at the next round
     A waiting course speaks its own "why" from courses.json. On the Coach
     shelf the orb lights the course to do next. Inside a lesson it is gone.
   data-guide="film": a narrated scene deck. Each scene's .cwm-note is its
     moment; the orb opens the door on the scene from that note's seat, then
     does its one thing on the narration's cue word (vo/timings.json, read by
     the page into window.CWFilmWords, with the clock in window.CWFilmClock).
       data-stage     the scene area (the door covers this, never captions)
       data-steps     one progress segment per scene
       data-scenes    the scenes; the active one carries .is-active
       data-gate      the start card; the orb waits until it is gone
       data-cover     anything that, while showing, sits over the stage

   The orb itself is decoration: aria-hidden, no pointer events, never takes
   focus. What it SAYS is page text: in the flow, read by a screen reader, and
   shown still under reduced motion or data-motion="off", where no orb is
   built at all. Any error removes the orb and every door, and every line shows.
   ========================================================================= */
(function () {
  'use strict';
  var me = document.currentScript;
  var root = document.documentElement;
  var mq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  function reduced() { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } // asked fresh each time: a held query can go stale
  function calm() { return reduced() || root.getAttribute('data-motion') === 'off'; }
  if (!me || !window.requestAnimationFrame || !document.querySelector) return;
  function A(n) { return me.getAttribute('data-' + n) || ''; }
  var MODE = A('guide'), GAME = A('game');
  if (MODE !== 'game' && MODE !== 'film') return;

  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function sess(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return '1'; } }
  function q(s) { try { return s ? document.querySelector(s) : null; } catch (e) { return null; } }
  function qa(s) { try { return s ? [].slice.call(document.querySelectorAll(s)) : []; } catch (e) { return []; } }
  function el(tag, cls, html) { var n = document.createElement(tag); n.className = cls; if (html) n.innerHTML = html; return n; }
  function shown(n) { if (!n || n.hidden || !n.isConnected) return false; var r = n.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(n).visibility !== 'hidden'; }

  /* A game's way in: hold the page behind a closed door from the first paint, once a visit */
  var DOORKEY = 'cwo-door:' + (GAME || location.pathname);
  var arrive = MODE === 'game' && !calm() && !sess(DOORKEY);
  var SPLASH = root.getAttribute('data-splash') === '1';
  var holdT = 0;
  if (arrive) {
    root.classList.add('cwo-in');
    var hs = document.createElement('style');
    hs.textContent = 'html.cwo-in::after{content:"";position:fixed;inset:0;z-index:2147483040;pointer-events:none;' +
      'background:linear-gradient(90deg,rgba(255, 197, 61,0) calc(50% - 1px),#FFD36E calc(50% - 1px) calc(50% + 1px),rgba(255, 197, 61,0) calc(50% + 1px)),linear-gradient(90deg,#291F17,#2B211A 35%,#443427 50%,#2B211A 65%,#291F17)}';
    (document.head || root).appendChild(hs);
    holdT = setTimeout(function () { root.classList.remove('cwo-in'); }, SPLASH ? 6500 : 2600);
  }
  /* A page may open on its own splash first (Listing Line, the listing room
     for Doorway Tour: Tristian, November 29, 2026). The page sets
     data-splash="1" on <html> before this script and fires "gk-splash-done"
     when the splash lifts; the door waits for it, so the door still opens in
     view. A splash that never reports is given up on after 5 seconds. */
  function afterSplash(fn) {
    if (!SPLASH || window.__gkSplashDone) return fn();
    var ran = false, go = function () { if (ran) return; ran = true; fn(); };
    addEventListener('gk-splash-done', go, { once: true }); setTimeout(go, 5000);
  }

  /* ---------------- the orb itself (same physics as doorwaytour/orb-guide.js) ---------------- */
  var ORB = '<span class="orb"><i></i><b></b><u></u><s></s><s></s></span>';
  var layer, orb, trail = [], tp = [], pos = { x: -80, y: -80, s: 0.5 }, vis = 0;
  var resume = null, want = null, flight = null, running = false, last = 0, dead = false, doors = [], timers = [], observers = [];
  var vw = 0, vh = 0;

  function buildOrb() {
    trail = []; tp = []; running = false;
    layer = el('div', 'cwo-layer'); layer.setAttribute('aria-hidden', 'true');
    for (var t = 0; t < 4; t++) { var g = el('span', 'cwo-tr'); layer.appendChild(g); trail.push(g); tp.push({ x: -80, y: -80 }); }
    orb = el('span', 'cwo-orb', ORB); layer.appendChild(orb);
    document.body.appendChild(layer);
    vw = innerWidth; vh = innerHeight;
  }
  /* want: { at: function () { return {x, y, s} | null } } */
  function aim(fn, cb, teleport) {
    if (!orb) return;
    want = fn;
    flight = cb ? { cb: cb, t0: performance.now(), done: false } : null;
    if (teleport) { var g = fn && fn(); if (g) { pos.x = g.x; pos.y = g.y; pos.s = g.s; tp.forEach(function (p) { p.x = g.x; p.y = g.y; }); } }
    kick();
  }
  function from(x, y, s) {
    if (!orb) return; pos.x = x; pos.y = y; pos.s = s; tp.forEach(function (p) { p.x = x; p.y = y; }); }
  function burst() { if (!orb) return; orb.classList.remove('cwo-burst'); void orb.offsetWidth; orb.classList.add('cwo-burst'); }
  function frame(t) {
    if (dead) { running = false; return; }
    try {
      var dt = last ? Math.min(64, t - last) : 16.7; last = t;
      var g = (!calm() && want) ? want() : null;
      var tv = g ? 1 : 0;
      if (g && vis < 0.04 && !flight) { from(g.x, g.y, g.s); } // reappearing: arrive in place, never sweep across the page
      vis += (tv - vis) * (1 - Math.pow(1 - 0.16, dt / 16.7));
      if (g) {
        var k = 1 - Math.pow(1 - (flight ? 0.14 : 0.12), dt / 16.7);
        pos.x += (g.x - pos.x) * k; pos.y += (g.y - pos.y) * k; pos.s += (g.s - pos.s) * k;
      }
      var lead = pos, moving = 0;
      tp.forEach(function (p, i) { var kk = 1 - Math.pow(1 - (0.34 - i * 0.06), dt / 16.7); p.x += (lead.x - p.x) * kk; p.y += (lead.y - p.y) * kk; lead = p; });
      orb.style.transform = 'translate3d(' + (pos.x - 23).toFixed(1) + 'px,' + (pos.y - 23).toFixed(1) + 'px,0) scale(' + pos.s.toFixed(3) + ')';
      orb.style.opacity = vis.toFixed(3);
      tp.forEach(function (p, i) {
        var ex = p.x - pos.x, ey = p.y - pos.y, gap = Math.sqrt(ex * ex + ey * ey); moving = Math.max(moving, gap);
        trail[i].style.transform = 'translate3d(' + p.x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px,0) scale(' + (pos.s * (1 - i * 0.16)).toFixed(3) + ')';
        trail[i].style.opacity = (Math.min(1, gap / 30) * (0.75 - i * 0.15) * vis).toFixed(3);
      });
      var dist = g ? Math.sqrt((g.x - pos.x) * (g.x - pos.x) + (g.y - pos.y) * (g.y - pos.y)) : 0;
      if (flight && !flight.done && (dist < 8 || t - flight.t0 > 850 || !g)) { flight.done = true; var cb = flight.cb; flight = null; if (g) burst(); cb(); }
      if (!flight && dist < 0.4 && moving < 0.6 && Math.abs(vis - tv) < 0.01 && !(want && want.live && !calm())) { running = false; return; }
      requestAnimationFrame(frame);
    } catch (e) { teardown(); }
  }
  function kick() { if (orb && !running && !dead) { running = true; last = 0; requestAnimationFrame(frame); } }

  /* ---------------- the door ---------------- */
  function makeDoor(parent, fixed) {
    var d = el('div', 'cwo-door' + (fixed ? ' cwo-fixed' : ''), '<i></i><i></i><span class="cwo-seam"></span>');
    d.setAttribute('aria-hidden', 'true');
    parent.appendChild(d); doors.push(d);
    return {
      node: d,
      shut: function () { d.classList.add('cwo-now'); d.classList.remove('cwo-open'); void d.offsetWidth; d.classList.remove('cwo-now'); },
      open: function (now) { if (now) d.classList.add('cwo-now'); d.classList.add('cwo-open'); if (now) { void d.offsetWidth; d.classList.remove('cwo-now'); } },
      remove: function () { if (d.parentNode) d.remove(); }
    };
  }

  /* ---------------- the game guide ----------------
     The orb only moves when it has something to say. On the home screen it
     goes to the one place to start next (the name field, the coach, a waiting
     course, the next round), and a short line in the page says why, drawn from
     the script tag (data-line-*) or from that course's own "why" in
     courses.json. On the Coach shelf it lights the course to do next. Inside a
     lesson it stays out of the way entirely: the lesson is the guide there. */
  function gameGuide() {
    if (!window.CWOM) throw new Error('game: no moments');
    var home = A('home'), player = A('player'), playerDone = A('player-done'), practice = A('practice');
    var courses = null, base = me.getAttribute('data-courses') || ('/' + GAME + '/courses.json');
    fetch(base).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { courses = (j && j.courses) || []; }).catch(function () { courses = []; });
    function plain(t) { return String(t || '').replace(/\*/g, '').trim(); }
    function introSeen() {
      try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf('gk-intro:' + GAME) === 0) return true; } } catch (e) { return true; }
      return false;
    }
    function maxLevel() { return +store('gk-maxlevel:' + GAME) || 1; }
    function left(c) { return c.units.filter(function (u) { return !store('gk-course:' + GAME + ':' + c.key + ':' + u.key); }).length; }
    function courseWaiting() {
      if (!courses || !courses.length) return null;
      var m = maxLevel();
      return courses.filter(function (c) { return c && c.units && (+c.opensAt || 1) <= m && left(c) > 0; })[0] || null;
    }
    function homeShowing() { return qa(home).some(shown); }
    function menuPick() { // { el, line, verb, to }
      var pin = q(player);
      if (pin && shown(pin) && !(playerDone && shown(q(playerDone))) && !String(pin.value || '').trim()) return { el: pin, line: A('line-player'), verb: 'annotate' };
      var coach = q('[data-gk-intro]');
      if (coach && shown(coach)) {
        if (!introSeen()) return { el: coach, line: A('line-intro'), verb: 'annotate' };
        var c = courseWaiting();
        if (c) return { el: coach, line: plain(c.title) + ' is waiting in the coach. ' + plain(c.why), verb: 'annotate' };
      }
      var list = practice.split(',');
      for (var i = 0; i < list.length; i++) { var n = qa(list[i].trim()).filter(shown)[0]; if (n) return { el: n, line: A('line-practice'), verb: A('verb-practice') || 'spotlight', to: A('to-practice') }; }
      return null;
    }
    function shelfPick(sh) {
      var due = sh.querySelector('.ix-lessonbtn.due');
      if (due) return { el: due, line: 'This refresher is ready today, and it is the quickest way to keep that skill sharp.', verb: 'spotlight' };
      if (!introSeen()) { var i = sh.querySelector('[data-key="intro"]'); if (i) return { el: i, line: 'Start with the intro, because it shows you how every round works.', verb: 'spotlight' }; }
      var rows = [].slice.call(sh.querySelectorAll('.ix-course:not(.locked)'));
      for (var r = 0; r < rows.length; r++) {
        var pr = rows[r].querySelector('.ix-cprog'); if (pr && /Done\./.test(pr.textContent)) continue;
        var dots = rows[r].querySelectorAll('.ix-cprog .dots i'), done = rows[r].querySelectorAll('.ix-cprog .dots i.on').length, n = dots.length;
        var line = done ? 'This is the course you started, and finishing its ' + (n - done) + ' last ' + (n - done === 1 ? 'part brings' : 'parts bring') + ' the refreshers in.'
          : 'This is the next course for you. It has ' + n + ' short parts, and the refreshers come after.';
        return { el: rows[r], line: line, verb: 'spotlight' };
      }
      return null;
    }
    var note = CWOM.make(''); note.setAttribute('role', 'status'); note.setAttribute('aria-live', 'polite'); note.classList.add('cwm-game');
    var key = '', target = null, sayT = 0;
    CWOM.arm(true);
    function place(p) {
      var anchor = p.el.closest('li, .topbar, .upnext, .k-upnext, .nameline, .whoami, .card, .block') || p.el;
      if (anchor.tagName === 'LI') { if (note.parentNode !== anchor || anchor.lastElementChild !== note) anchor.appendChild(note); }
      else if (anchor.nextElementSibling !== note) anchor.insertAdjacentElement('afterend', note);
    }
    function mark(el, k) { qa('[data-cwm="' + k + '"]').forEach(function (n) { n.removeAttribute('data-cwm'); }); if (el) el.setAttribute('data-cwm', k); }
    function show(p) {
      var k = p ? p.line + '|' + (p.el.id || p.el.className) : '';
      if (k === key && (!p || note.isConnected)) return;
      key = k; CWOM.stop(); clearTimeout(sayT);
      if (!p || !p.line) { if (note.parentNode) note.remove(); target = null; return; }
      mark(p.el, 'on'); var to = p.to ? q(p.to) : null; mark(to, 'to');
      note.setAttribute('data-orb', to ? p.verb : (p.verb === 'trace' ? 'spotlight' : p.verb));
      note.setAttribute('data-orb-on', '[data-cwm="on"]');
      if (to) note.setAttribute('data-orb-to', '[data-cwm="to"]'); else note.removeAttribute('data-orb-to');
      note.querySelector('.cwm-t').textContent = p.line;
      CWOM.reset(note); place(p); target = p.el;
      if (p.reveal) try { var nr = note.getBoundingClientRect(); if (nr.bottom > innerHeight - 16) scrollBy({ top: nr.bottom - innerHeight + 32, behavior: calm() ? 'auto' : 'smooth' }); } catch (e) {} // the welcome is read whole, never cut off at the bottom
      if (calm()) { note.classList.add('cwm-said'); return; }
      sayT = setTimeout(function () { note.classList.add('cwm-said'); }, 2200); // the line never waits on the orb
      var mine = key;
      aim(follow, function () {
        if (mine !== key || dead) return;
        note.classList.add('cwm-here');
        CWOM.play(note, { aim: function (pt) { side = pt; kick(); }, done: function () { side = null; kick(); } });
      });
    }
    var side = null;
    var follow = function () {
      if (!target || !note.isConnected || !shown(target)) return null;
      if (side) return { x: side.x, y: side.y, s: 0.62 };
      var p = CWOM.seat(note); if (!p || p.y < -20 || p.y > vh + 20) return null;
      return { x: p.x, y: p.y, s: 0.55 };
    };
    follow.live = true;
    function evaluate() {
      if (dead || entering) return;
      try {
        vw = innerWidth; vh = innerHeight;
        syncMotion();
        CWOM.arm(!calm());
        var ix = qa('.ix').filter(function (n) { return !n.classList.contains('ix-shelfwrap'); })[0];
        var sh = q('.ix-shelfwrap'), p = null, wc = null;
        try { wc = typeof window.GameWelcomeCard === 'function' ? window.GameWelcomeCard() : null; } catch (e) { wc = null; }
        if (ix) p = null;
        else if (wc && wc.el && shown(wc.el)) { window.__gkWelcomeCard = true; p = { el: wc.el, line: wc.line, verb: 'annotate' }; }
        else if (sh) p = shelfPick(sh);
        else if (qa('[role="dialog"][aria-modal="true"]:not([hidden])').some(function (d) { return !d.classList.contains('ix') && shown(d); })) p = null;
        else if (homeShowing()) p = welcomeNow() ? welcome : (welcomeMaybe() ? null : menuPick());
        show(p);
        kick();
      } catch (e) { teardown(); }
    }
    var st = 0;
    function onScroll() { kick(); clearTimeout(st); st = setTimeout(evaluate, 140); }
    var entering = arrive;
    /* Welcome back (Tristian, November 29, 2026: "it would be great if the
       orb would give you a little overview as to where you are when you come
       back to the app"). Once a visit, for a player who has seen the intro,
       the orb opens on the page's own progress: the game says where they are
       (window.GameWelcome, built from what the home screen shows) and the orb
       adds the course waiting in the coach. It steps aside after 9 seconds,
       or the moment the player touches anything. */
    var welcome = null, welcomeUntil = 0;
    function buildWelcome() {
      if (!introSeen() || sess('cwo-welcome:' + GAME) || typeof window.GameWelcome !== 'function') return;
      if (window.__gkWelcomeCard) return; // the game's own welcome card already said where they are
      var w = null; try { w = window.GameWelcome(); } catch (e) { w = null; }
      if (!w || !w.line) return;
      var line = w.line, c = courseWaiting();
      if (c) { var n = c.units.length, part = n - left(c) + 1; line += ' ' + (w.courseLine || 'Your next course is waiting in the coach.'); }
      var el = q(w.on) || q(home); if (!el || !shown(el)) return;
      sess('cwo-welcome:' + GAME, '1');
      welcome = { el: el, line: line, verb: 'spotlight', reveal: true };
    }
    var welcomeAt = 0, welcomeTried = false;
    function welcomeMaybe() { // true while the orb is still waiting to choose between the game's welcome card and its own overview
      return !welcomeTried && introSeen() && typeof window.GameWelcome === 'function' && !sess('cwo-welcome:' + GAME);
    }
    function welcomeNow() { // the 9 seconds start when the home screen is really showing, so a lesson opening first does not use them up
      if (!welcomeTried && welcomeAt && Date.now() >= welcomeAt) { welcomeTried = true; buildWelcome(); }
      if (!welcome) return false;
      if (!welcomeUntil) {
        welcomeUntil = Date.now() + 9000;
        var end = function () { welcome = null; };
        setTimeout(function () { addEventListener('pointerdown', end, { once: true, capture: true }); addEventListener('keydown', end, { once: true, capture: true }); }, 400);
      }
      if (Date.now() < welcomeUntil) return true;
      welcome = null; return false;
    }
    function startGuide() {
      entering = false; welcomeAt = Date.now() + (SPLASH ? 1800 : 600); aim(follow);
      evaluate();
      timers.push(setInterval(evaluate, 600));
      addEventListener('scroll', onScroll, { passive: true, capture: true });
      addEventListener('resize', onScroll);
    }
    resume = function () { CWOM.arm(true); key = ''; aim(follow); evaluate(); };
    if (arrive) {
      sess(DOORKEY, '1');
      afterSplash(function () {
        var door = makeDoor(document.body, true);
        clearTimeout(holdT); root.classList.remove('cwo-in');
        from(vw / 2, -60, 1.25);
        aim(function () { return { x: vw / 2, y: vh * 0.42, s: 1.25 }; }, function () {
          door.open();
          timers.push(setTimeout(function () { door.remove(); }, 1150));
          timers.push(setTimeout(startGuide, 180));
        });
      });
    } else afterSplash(startGuide);
  }

  /* ---------------- the film guide ----------------
     Each scene carries one moment (a .cwm-note, see orb-moment.js). When a scene
     lands, the orb comes to that note's seat and opens the door on the scene.
     Then it waits, still, until the narrator reaches the moment's cue word, and
     does its one thing in time with the voice before settling back on the seat.
     A scene with no note gets no orb. */
  function filmGuide() {
    var stage = q(A('stage')), scenes = qa(A('scenes')), gate = q(A('gate')), cover = A('cover');
    if (!stage || !scenes.length || !window.CWOM) throw new Error('film: nothing to guide');
    function active() { for (var i = 0; i < scenes.length; i++) if (scenes[i].classList.contains('is-active')) return i; return 0; }
    function started() { return !gate || gate.classList.contains('gone'); }
    function covered() { return cover.split(',').some(function (c) { return qa(c.trim()).some(shown); }); }
    function noteOf(n) { return scenes[n] ? scenes[n].querySelector('.cwm-note') : null; }
    function norm(w) { return String(w || '').toLowerCase().replace(/[^a-z0-9$%']/g, ''); }
    function cueAt(n) { // the cue word's own time in this scene's narration, read from vo/timings.json
      var note = noteOf(n), cue = note && note.getAttribute('data-orb-cue'), T = window.CWFilmWords && window.CWFilmWords[n];
      if (cue && T && T.phrases) {
        var want = norm(cue.split(':')[0]), nth = +(cue.split(':')[1] || 1);
        for (var p = 0; p < T.phrases.length; p++) for (var w = 0; w < T.phrases[p].words.length; w++) {
          var wd = T.phrases[p].words[w]; if (norm(wd.w) === want && !--nth) return wd.t;
        }
      }
      return 2.5;
    }
    var door = makeDoor(stage, false); door.open(true);
    var shownAt = -1, was = started(), played = -1, side = null, landed = false;
    CWOM.arm(true);
    var rest = function () {
      if (!started() || covered()) return null;
      var note = noteOf(shownAt); if (!note) return null;
      if (side) return { x: side.x, y: side.y, s: 0.62 };
      var p = CWOM.seat(note); if (!p || p.y < 0 || p.y > vh) return null;
      return { x: p.x, y: p.y, s: 0.55 };
    };
    rest.live = true;
    function settle() { var note = noteOf(shownAt); if (note) note.classList.add('cwm-here', 'cwm-said'); } // the line shows as the orb lands; the verb waits for the voice
    function land(n) {
      if (dead) return;
      CWOM.stop(); side = null;
      if (shownAt >= 0 && noteOf(shownAt)) CWOM.reset(noteOf(shownAt));
      shownAt = n; played = -1; landed = false;
      var note = noteOf(n);
      if (note) { CWOM.reset(note); note.classList.remove('cwm-here'); }
      if (calm() || !note) { door.open(true); aim(rest); return; }
      door.shut();
      aim(rest, function () { if (shownAt === n) { landed = true; door.open(); settle(); } });
    }
    function moment() {
      if (dead || calm() || !landed) return; // the cue waits until the orb has landed
      var clk = window.CWFilmClock, n = shownAt, note = noteOf(n);
      if (!clk || clk.i !== n || !note || played === n) return;
      var at = cueAt(n);
      if (clk.t + 0.05 < at) return;
      played = n;
      if (!shown(note)) { note.classList.add('cwm-said'); return; }
      burst(); settle();
      CWOM.play(note, { clip: stage, aim: function (p) { side = p; kick(); }, done: function () { side = null; kick(); } });
    }
    function check() {
      if (dead) return;
      try {
        vw = innerWidth; vh = innerHeight;
        CWOM.arm(!calm());
        var s = started();
        if (s && !was) { was = true; var p0 = CWOM.seat(noteOf(active())); if (p0) from(p0.x - 120, p0.y + 40, 0.55); land(active()); return; }
        if (!s) { was = false; landed = false; if (shownAt >= 0 && noteOf(shownAt)) CWOM.reset(noteOf(shownAt)); shownAt = -1; door.open(true); aim(rest); return; }
        if (active() !== shownAt) land(active()); else kick();
      } catch (e) { teardown(); }
    }
    var mo = new MutationObserver(check);
    scenes.forEach(function (n) { mo.observe(n, { attributes: true, attributeFilter: ['class'] }); });
    if (gate) mo.observe(gate, { attributes: true, attributeFilter: ['class'] });
    qa(cover).forEach(function (n) { mo.observe(n, { attributes: true, attributeFilter: ['class', 'hidden'] }); });
    mo.observe(root, { attributes: true, attributeFilter: ['data-motion'] });
    observers.push(mo);
    timers.push(setInterval(function () { try { if (reduced() !== !orb) syncMotion(); moment(); } catch (e) { teardown(); } }, 80));
    addEventListener('scroll', function () { kick(); }, { passive: true });
    addEventListener('resize', function () { vw = innerWidth; vh = innerHeight; kick(); });
    shownAt = -1;
    if (started()) land(active()); else aim(rest); // already playing: the orb still comes in, opens the door, and the line shows as it lands
    resume = function () { CWOM.arm(true); if (started() && active() >= 0) land(active()); else aim(rest); }; // motion back on: land on the scene again so its cue can still play
  }

  function teardown() {
    dead = true;
    if (window.CWOM) { try { CWOM.stop(); CWOM.arm(false); } catch (e) {} }
    clearTimeout(holdT); root.classList.remove('cwo-in');
    timers.forEach(function (t) { clearTimeout(t); clearInterval(t); });
    observers.forEach(function (o) { try { o.disconnect(); } catch (e) {} });
    doors.forEach(function (d) { if (d.parentNode) d.remove(); });
    if (layer && layer.parentNode) layer.remove();
  }
  /* Reduced motion can change while the page is open. Checked on the guides' own beat rather than
     trusted to a change event: turned on, the orb goes and the lines stay; turned back off, the guide
     comes back where the page is. */
  function syncMotion() {
    if (dead) return;
    if (calm() && orb) {
      if (window.CWOM) { CWOM.stop(); CWOM.arm(false); }
      if (layer && layer.parentNode) layer.remove(); orb = null; running = false;
      doors.forEach(function (d) { if (d.parentNode) d.remove(); });
    } else if (!calm() && !orb && resume && reduced() === false && document.body) { buildOrb(); resume(); }
  }
  if (mq) { try { mq.addEventListener('change', syncMotion); } catch (x) {} }
  addEventListener('pageshow', function (e) { if (e.persisted) { clearTimeout(holdT); root.classList.remove('cwo-in'); doors.forEach(function (d) { if (d.classList.contains('cwo-fixed') && d.parentNode) d.remove(); }); } });

  function init() {
    if (calm() && MODE === 'film') { // a film's lines are already in its scenes, so with motion off there is nothing to build until it is turned back on
      var go = function () { if (!calm() && wait) { wait.disconnect(); wait = null; init(); } }; // either switch can bring it back: the film's own or the OS setting
      var wait = new MutationObserver(go);
      wait.observe(root, { attributes: true, attributeFilter: ['data-motion'] });
      var poll = setInterval(function () { if (!wait) clearInterval(poll); else go(); }, 600); // the OS setting is polled: a change event did not reach every listener in testing
      return;
    }
    try {
      if (!calm()) buildOrb(); // with reduced motion a game still gets its lines, shown still, and no orb at all
      if (MODE === 'game') gameGuide(); else filmGuide();
    } catch (e) { teardown(); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
