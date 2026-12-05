/* =========================================================================
   Shortcut Climb, the fun layer (Tristian, November 25, 2026: "Make it lots
   of fun"). Everything here is extra: if this file fails to load, the game
   plays exactly as before.

   - A little climber hops up a mountain, one ledge per move in a round.
   - Right on the first try: sparkles, and a score and streak chip beside the answer
     ("Three in a row!") with a chime that climbs a note each time.
   - Results: points count up, stars pop in one at a time, a level-up
     banner sweeps across.
   - Phone guidebook: trying a move gets confetti and a cheer.
   Motion respects prefers-reduced-motion; sound respects the Sound switch.
   Exposes window.ScFun { render, hit, miss, round, tried }.
   ========================================================================= */
(function () {
  'use strict';
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var K = function () { return window.GameKit || {}; };
  var lastPos = null, lastRound = null;

  function streak(v) {
    try { if (v === undefined) return +(sessionStorage.getItem('sc-streak') || 0); sessionStorage.setItem('sc-streak', String(v)); } catch (e) { return 0; }
    return v;
  }

  /* ---------- sound: a short bright note that rises with the streak ---------- */
  var ctx = null;
  function quiet() { var k = K(); return k.muted ? k.muted() : false; }
  function note(freq, at, len, vol) {
    try {
      if (quiet()) return;
      if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
      var t = ctx.currentTime + (at || 0), o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'triangle'; o2.type = 'sine'; o.frequency.value = freq; o2.frequency.value = freq * 2;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.07, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + (len || 0.3));
      o.connect(g); o2.connect(g); g.connect(ctx.destination);
      o.start(t); o2.start(t); o.stop(t + (len || 0.3) + 0.05); o2.stop(t + (len || 0.3) + 0.05);
    } catch (e) {}
  }
  var SCALE = [523.3, 587.3, 659.3, 784, 880, 1046.5, 1174.7, 1318.5];
  function chimeUp(n) { var i = Math.min(SCALE.length - 1, n); note(SCALE[Math.max(0, i - 1)], 0.05, 0.18, 0.05); note(SCALE[i], 0.13, 0.35, 0.07); }
  function fanfare() { [523.3, 659.3, 784, 1046.5].forEach(function (f, i) { note(f, i * 0.11, i === 3 ? 0.6 : 0.2, 0.07); }); }

  /* ---------- sparkles and the guidebook cheer ---------- */
  function rectOf(el) { var r = el && el.getBoundingClientRect ? el.getBoundingClientRect() : null; return r && r.width ? r : { left: innerWidth / 2 - 40, top: innerHeight / 2, width: 80, height: 40 }; }
  function sparkles(el, count) {
    if (RM) return;
    var r = rectOf(el), cx = r.left + r.width / 2, cy = r.top + r.height / 2, cols = ['#FFD36E', '#BF4E2C', '#D36544', '#FFE08A', '#17A398'];
    for (var i = 0; i < (count || 14); i++) {
      var s = document.createElement('i'), a = (Math.PI * 2 * i) / (count || 14) + Math.random() * 0.4, d = 50 + Math.random() * 60;
      s.className = 'scf-spark'; s.setAttribute('aria-hidden', 'true');
      s.style.left = cx + 'px'; s.style.top = cy + 'px'; s.style.background = cols[i % cols.length];
      s.style.setProperty('--dx', Math.cos(a) * d + 'px'); s.style.setProperty('--dy', Math.sin(a) * d + 'px');
      document.body.appendChild(s); setTimeout(function (n) { return function () { n.remove(); }; }(s), 900);
    }
  }
  function badge(text, sub) {
    var old = document.querySelector('.scf-badge'); if (old) old.remove();
    var b = document.createElement('div'); b.className = 'scf-badge'; b.setAttribute('role', 'status');
    b.innerHTML = '<b></b>' + (sub ? '<span></span>' : '');
    b.querySelector('b').textContent = text; if (sub) b.querySelector('span').textContent = sub;
    document.body.appendChild(b); setTimeout(function () { b.classList.add('out'); }, 1900); setTimeout(function () { b.remove(); }, 2400);
  }

  // In the flow of the page, beside the answer, so it never covers the question and it stays put (Terra round 1).
  function chip(host, text, sub, gold) {
    if (!host) return;
    var c = document.createElement('div'); c.className = 'scf-chip' + (gold ? ' gold' : '');
    c.innerHTML = '<b></b>' + (sub ? '<span></span>' : '');
    c.querySelector('b').textContent = text; if (sub) c.querySelector('span').textContent = sub;
    host.appendChild(c);
  }

  /* ---------- the climber on the mountain ---------- */
  var CLIMBER = '<svg viewBox="0 0 40 48" aria-hidden="true"><path d="M30 2v18" stroke="#2B211A" stroke-width="2.4" stroke-linecap="round"/><path d="M31 3l9 3.6-9 3.6z" fill="#FFD36E"/>' +
    '<ellipse cx="20" cy="45" rx="11" ry="2.6" fill="rgba(43, 33, 26,.18)"/><rect x="9" y="19" width="9" height="15" rx="4" fill="#FFD36E"/>' +
    '<rect x="12" y="17" width="16" height="22" rx="8" fill="#BF4E2C"/><circle cx="20" cy="12" r="8" fill="#FFE3C4"/><path d="M12 11a8 8 0 0 1 16 0z" fill="#883820"/>' +
    '<circle cx="17" cy="13" r="1.3" fill="#2B211A"/><circle cx="23" cy="13" r="1.3" fill="#2B211A"/><path d="M17.5 16q2.5 2 5 0" stroke="#2B211A" stroke-width="1.3" fill="none" stroke-linecap="round"/>' +
    '<rect x="13" y="37" width="5" height="8" rx="2.5" fill="#443427"/><rect x="22" y="37" width="5" height="8" rx="2.5" fill="#443427"/></svg>';
  function mountain(n) {
    var pts = [], w = 300, h = 90;
    for (var k = 0; k <= n; k++) { var x = 18 + (w - 50) * k / n, y = h - 14 - (h - 34) * k / n; pts.push([x, y]); }
    var ledges = pts.map(function (p, k) { return '<rect x="' + (p[0] - 14) + '" y="' + p[1] + '" width="28" height="5" rx="2.5" class="ledge' + (k === n ? ' top' : '') + '"/>'; }).join('');
    var ridge = 'M0 ' + h + ' L' + pts.map(function (p) { return (p[0]) + ' ' + (p[1] + 4); }).join(' L') + ' L' + (w - 20) + ' ' + (pts[n][1] - 10) + ' L' + w + ' ' + h + 'Z';
    return { pts: pts, svg: '<svg class="mtn" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" aria-hidden="true">' +
      '<path d="M0 ' + h + ' L60 40 L110 62 L170 18 L230 52 L300 30 L300 ' + h + 'Z" class="far"/><path d="' + ridge + '" class="near"/>' + ledges +
      '<g transform="translate(' + (pts[n][0] + 2) + ' ' + (pts[n][1] - 20) + ')"><path d="M0 0v20" stroke="#2B211A" stroke-width="2"/><path d="M1 1l12 4-12 4z" fill="#FFD36E"/></g></svg>' };
  }
  function render(i, n, moveDone, roundId) {
    var head = document.querySelector('#play .playhead'); if (!head || !n) return;
    var m = mountain(n), pos = Math.min(n, i + (moveDone ? 1 : 0));
    if (roundId !== lastRound) { lastRound = roundId; lastPos = pos; }
    var box = document.createElement('div'); box.className = 'scf-climb';
    box.innerHTML = m.svg + '<span class="climber">' + CLIMBER + '</span><span class="sr-only">Step ' + pos + ' of ' + n + '</span>';
    head.parentNode.insertBefore(box, head.nextSibling);
    var c = box.querySelector('.climber');
    function place(p) { var q = m.pts[p]; c.style.left = (q[0] / 300 * 100) + '%'; c.style.bottom = ((90 - q[1]) / 90 * 100) + '%'; }
    place(lastPos == null ? pos : Math.min(lastPos, n));
    if (lastPos != null && lastPos !== pos && !RM) {
      requestAnimationFrame(function () { requestAnimationFrame(function () { c.classList.add('hop'); place(pos); }); });
      setTimeout(function () { c.classList.remove('hop'); if (pos === n) c.classList.add('cheer'); }, 650);
    } else place(pos);
    lastPos = pos;
  }

  /* ---------- the moments ---------- */
  var CHEERS = { 2: ['Two in a row!', 'Keep going'], 3: ['Three in a row!', "You're on a roll"], 4: ['Four in a row!', 'Look at you go'],
    5: ['Five in a row!', 'Hot streak'], 7: ['Seven in a row!', 'Unstoppable'], 10: ['Ten in a row!', 'Shortcut star'] };
  function hit(pts, el) {
    el = el || document.querySelector('#opts .opt.right') || document.querySelector('#kb .cap.glow') || document.querySelector('#kb') || document.querySelector('#ask');
    var s = pts >= 10 ? streak() + 1 : 0; streak(s);
    sparkles(el, pts >= 10 ? 16 : 8);
    if (el && el.classList && !RM) { el.classList.remove('scf-pop'); void el.offsetWidth; el.classList.add('scf-pop'); }
    if (pts >= 10) chimeUp(Math.min(s, 7));
    var c = CHEERS[s] || (s > 10 && s % 5 === 0 ? [s + ' in a row!', 'Amazing'] : null);
    // the game redraws the move right after this call, so add the chip once it has
    setTimeout(function () { chip(document.getElementById('say'), '+' + pts + (s >= 2 ? '  ·  ' + s + ' in a row' : ''), c ? c[1] : (pts >= 10 ? 'First try' : 'Got it'), !!c); }, 30);
  }
  function miss() { streak(0); }
  function round(info) {
    var res = document.getElementById('result'); if (!res) return;
    var stars = res.querySelectorAll('.gk-stars svg');
    stars.forEach(function (sv, k) {
      if (RM) return;
      sv.style.opacity = '0';
      setTimeout(function () { sv.style.opacity = ''; sv.classList.add('scf-star'); if (sv.classList.contains('on')) { note(SCALE[2 + k * 2], 0, 0.3, 0.06); sparkles(sv, 8); } }, 350 + k * 320);
    });
    var ct = res.querySelector('[data-countup]');
    if (ct && !RM) {
      var to = +ct.getAttribute('data-countup'), t0 = performance.now();
      (function step(t) { var k = Math.min(1, (t - t0) / 900); ct.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); })(t0);
    }
    // Level up lives at the top of the result card, never over it (Terra round 2)
    var top = res.querySelector('.result');
    if (info.levelUp && top) {
      var lv = document.createElement('div'); lv.className = 'scf-level'; lv.setAttribute('aria-hidden', 'true');
      lv.innerHTML = '<span>Level up!</span><small>Level ' + info.level + '</small>';
      top.insertBefore(lv, top.firstChild);
      setTimeout(fanfare, 250);
    }
    var card = res.querySelector('.result'), coach = card && card.querySelector('.coach');
    if (info.stars === 3 && streak() >= 3 && card) { chip(card, 'Perfect round!', streak() + ' right in a row', true); if (coach) card.insertBefore(card.lastChild, coach); }
  }
  function tried(count, total, el) {
    if (K().confetti) K().confetti();
    fanfare(); sparkles(el, 18);
    if (count === total) badge('Guidebook complete!', 'All ' + total + ' moves tried');
    else if (count === 1) badge('Your first move!', 'One down, ' + (total - 1) + ' to go');
    else if (count % 3 === 0) badge(count + ' moves tried!', 'Look at you go');
    else badge('Move tried!', count + ' of ' + total);
  }

  window.ScFun = { render: render, hit: hit, miss: miss, round: round, tried: tried };
})();
