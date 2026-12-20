/* =========================================================================
   Orb moments: what the guide orb DOES when it arrives somewhere.

   Why (Tristian, November 26, 2026): "I want it to be absolutely purposeful
   when we use the orb, and I want it to participate, not just exist on the
   screen." So the orb no longer bounces from point to point. Every stop is a
   moment the page declares in its own markup, next to the words it supports:

     <p class="cwm-note" data-orb="count" data-orb-on=".stat.hero b"
        data-orb-cue="5%"><span class="cwm-seat" aria-hidden="true"></span>
        <span class="cwm-t">The line the orb adds, in a person's voice.</span></p>

   The note is ordinary text in the page flow, so a screen reader reads it,
   and with reduced motion or data-motion="off" it simply shows, still. With
   motion on, the orb flies to the note's seat, the line appears as it lands,
   and the orb does ONE thing to the thing the line is about:

     annotate   a gold ring around the thing, while the line says one more fact
     spotlight  the rest of the scene dims and the one thing stays lit
     count      the number on the page ticks up from zero to what it says
     trace      a line draws from one thing to another, and the orb rides it
     compare    the light wipes from the first thing to the second, the orb with it

   data-orb-on    the thing the moment is about (looked up inside the note's
                  section or scene first)
   data-orb-to    the second thing, for trace and compare
   data-orb-cue   films only: the narration word the moment lands on
   No note, no moment, and the orb stays where it is.

   The orb scripts (orb.js, doorwaytour/orb-guide.js) own the orb itself; this
   file owns the effects. Everything it draws is aria-hidden and ignores the
   pointer. A count always puts the page's own text back exactly as it was.
   ========================================================================= */
(function () {
  'use strict';
  if (window.CWOM) return;
  var root = document.documentElement;
  var mq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  function calm() { return !!(mq && mq.matches) || root.getAttribute('data-motion') === 'off'; }

  var fx = null, spot, ring, ring2, svg, path, dotA, dotB;
  function layer() {
    if (fx && fx.isConnected) return fx;
    fx = document.createElement('div');
    fx.className = 'cwm-fx'; fx.setAttribute('aria-hidden', 'true');
    fx.innerHTML = '<div class="cwm-spot"></div><div class="cwm-ring"></div><div class="cwm-ring"></div>' +
      '<svg class="cwm-svg" xmlns="http://www.w3.org/2000/svg"><path class="cwm-path" d=""/><circle class="cwm-dot" r="5"/><circle class="cwm-dot" r="5"/></svg>';
    document.body.appendChild(fx);
    spot = fx.children[0]; ring = fx.children[1]; ring2 = fx.children[2];
    svg = fx.querySelector('svg'); path = svg.querySelector('path');
    var d = svg.querySelectorAll('circle'); dotA = d[0]; dotB = d[1];
    return fx;
  }

  function scopeOf(note) { return note.closest('.scene,section,li,.ix-shelf,main') || document.body; }
  function find(note, attr) {
    var s = note.getAttribute(attr); if (!s) return null;
    try { return scopeOf(note).querySelector(s) || document.querySelector(s); } catch (e) { return null; }
  }
  function box(el, pad) {
    var r = el.getBoundingClientRect(); pad = pad || 0;
    return { l: r.left - pad, t: r.top - pad, w: r.width + pad * 2, h: r.height + pad * 2 };
  }
  function put(el, b, rad) {
    el.style.transform = 'translate3d(' + b.l.toFixed(1) + 'px,' + b.t.toFixed(1) + 'px,0)';
    el.style.width = Math.max(0, b.w).toFixed(1) + 'px'; el.style.height = Math.max(0, b.h).toFixed(1) + 'px';
    if (rad != null) el.style.borderRadius = rad + 'px';
  }
  function mid(b) { return { x: b.l + b.w / 2, y: b.t + b.h / 2 }; }
  function edge(b, toward) { // where the line from the box centre toward a point leaves the box
    var c = mid(b), dx = toward.x - c.x, dy = toward.y - c.y;
    if (!dx && !dy) return c;
    var sx = dx ? (b.w / 2 + 4) / Math.abs(dx) : Infinity, sy = dy ? (b.h / 2 + 4) / Math.abs(dy) : Infinity, k = Math.min(sx, sy, 1);
    return { x: c.x + dx * k, y: c.y + dy * k };
  }
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function lerp(a, b, t) { return a + (b - a) * t; }

  /* A count: the first figure in the target's text ticks up from zero, then the original comes back */
  function counter(el) {
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), n;
    while ((n = w.nextNode())) {
      var m = /(\d[\d,]*)(\.\d+)?/.exec(n.nodeValue);
      if (!m) continue;
      var orig = n.nodeValue, whole = m[0], val = parseFloat(whole.replace(/,/g, '')), dec = m[2] ? m[2].length - 1 : 0, comma = /,/.test(m[1]) || val >= 10000;
      var pre = orig.slice(0, m.index), post = orig.slice(m.index + whole.length), node = n;
      /* A price never ticks: for a moment it would show a lower price than ours (Nov 26, 2026). */
      if (/\$\s*$/.test(pre) || /^\s*\/(mo|month)/.test(post)) return null;
      return {
        set: function (t) {
          var v = val * t, s = dec ? v.toFixed(dec) : String(Math.round(v));
          if (comma) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
          node.nodeValue = pre + s + post;
        },
        restore: function () { node.nodeValue = orig; }
      };
    }
    return null;
  }

  var live = null;
  function stop() { if (live) { var l = live; live = null; l.end(true); } }

  /* o: { aim(fn|null) points the orb (fn returns {x,y}); seat() the orb's resting point;
          clip: element whose box limits the dimming (a film's stage); done() when finished } */
  function play(note, o) {
    stop();
    o = o || {};
    note.classList.add('cwm-said');
    var verb = note.getAttribute('data-orb') || 'annotate';
    var a = find(note, 'data-orb-on'), b = find(note, 'data-orb-to');
    if (calm() || !a || !window.requestAnimationFrame) { if (o.done) o.done(); return; }
    layer();
    var D = { annotate: 2600, spotlight: 3400, count: 2600, trace: 3000, compare: 3800 }[verb] || 2600;
    if ((verb === 'trace' || verb === 'compare') && b) { // a second thing off the screen can't be traced to, so the moment rings the first
      var rb = b.getBoundingClientRect(); if (rb.bottom < 0 || rb.top > innerHeight || !rb.width) b = null;
    }
    if ((verb === 'trace' || verb === 'compare') && !b) verb = 'annotate';
    var cnt = verb === 'count' ? counter(a) : null;
    if (verb === 'count' && !cnt) verb = 'spotlight';
    var t0 = performance.now(), raf = 0, len = 0, done = false;
    fx.className = 'cwm-fx cwm-on cwm-' + verb;
    if (verb === 'trace') { path.style.strokeDasharray = ''; }
    function clip() {
      if (!o.clip) { fx.style.clipPath = ''; return; }
      var r = o.clip.getBoundingClientRect();
      fx.style.clipPath = 'inset(' + Math.max(0, r.top) + 'px ' + Math.max(0, innerWidth - r.right) + 'px ' + Math.max(0, innerHeight - r.bottom) + 'px ' + Math.max(0, r.left) + 'px)';
    }
    function rad(el) { var cr = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0; return Math.min(24, cr + 8); }
    var radA = rad(a), radB = b ? rad(b) : 0, hold = null;
    if (b) { for (var up = a.parentElement; up && up !== document.body; up = up.parentElement) if (up.contains(b)) { hold = up; break; } }
    function frame(now) {
      if (done) return;
      var t = Math.min(1, (now - t0) / D);
      try {
        clip();
        var A = box(a, 8), B = b ? box(b, 8) : null, H = hold ? box(hold, 0) : A;
        var inn = Math.min(1, t / 0.12), out = t > 0.86 ? 1 - (t - 0.86) / 0.14 : 1, vis = Math.max(0, Math.min(inn, out));
        if (verb === 'annotate' || verb === 'count') {
          put(ring, A, radA); ring.style.opacity = vis;
        }
        if (verb === 'count') {
          var k = Math.min(1, Math.max(0, (t - 0.08) / 0.5)); cnt.set(ease(k));
          if (t >= 0.6) cnt.restore();
        }
        if (verb === 'spotlight') { put(spot, A, radA); spot.style.opacity = vis; }
        if (verb === 'trace') {
          var p0 = edge(A, mid(B)), p1 = edge(B, mid(A)), dx = p1.x - p0.x, dy = p1.y - p0.y, L = Math.sqrt(dx * dx + dy * dy) || 1;
          // bow the line OUTWARD, away from the middle of what holds both things, so it skirts the picture rather than crossing it
          var bow = Math.min(90, L * 0.18), mx = (p0.x + p1.x) / 2, my = (p0.y + p1.y) / 2, hc = mid(H), sg = ((-dy) * (hc.x - mx) + dx * (hc.y - my)) > 0 ? -1 : 1;
          var cx = mx - dy / L * bow * sg, cy = my + dx / L * bow * sg;
          path.setAttribute('d', 'M' + p0.x.toFixed(1) + ' ' + p0.y.toFixed(1) + 'Q' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ' ' + p1.x.toFixed(1) + ' ' + p1.y.toFixed(1));
          len = path.getTotalLength();
          var draw = ease(Math.min(1, t / 0.55));
          path.style.strokeDasharray = len.toFixed(1); path.style.strokeDashoffset = (len * (1 - draw)).toFixed(1);
          dotA.setAttribute('cx', p0.x); dotA.setAttribute('cy', p0.y); dotB.setAttribute('cx', p1.x); dotB.setAttribute('cy', p1.y);
          dotB.style.opacity = draw > 0.98 ? 1 : 0;
          svg.style.opacity = vis;
          put(ring, A, radA); ring.style.opacity = vis * 0.8; put(ring2, B, radB); ring2.style.opacity = draw > 0.98 ? vis : 0;
          if (o.aim) { var pt = path.getPointAtLength(len * draw); o.aim({ x: pt.x, y: pt.y }); }
        }
        if (verb === 'compare') {
          var w = ease(Math.min(1, Math.max(0, (t - 0.25) / 0.4))), sb = { l: lerp(A.l, B.l, w), t: lerp(A.t, B.t, w), w: lerp(A.w, B.w, w), h: lerp(A.h, B.h, w) };
          put(spot, sb, lerp(radA, radB, w)); spot.style.opacity = vis;
          put(ring, A, radA); ring.style.opacity = (1 - w) * vis; put(ring2, B, radB); ring2.style.opacity = w * vis;
          if (o.aim) { var c = mid(sb); o.aim({ x: c.x, y: sb.t - 2 }); }
        }
      } catch (e) { t = 1; }
      if (t < 1) raf = requestAnimationFrame(frame); else end(false);
    }
    function end(cut) {
      if (done) return; done = true; cancelAnimationFrame(raf);
      if (cnt) cnt.restore();
      if (fx) { fx.className = 'cwm-fx'; [spot, ring, ring2, svg].forEach(function (n) { n.style.opacity = 0; }); }
      if (live && live.note === note) live = null;
      if (o.aim) o.aim(null);
      if (o.done) o.done(cut);
    }
    live = { note: note, end: end };
    raf = requestAnimationFrame(frame);
  }

  function seat(note) {
    var s = note && note.querySelector('.cwm-seat'); if (!s) return null;
    var r = s.getBoundingClientRect(); if (!r.width) return null;
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
  /* Notes start unsaid (the line appears when the orb arrives) only while an orb is running */
  function arm(on) { root.classList.toggle('cwm-live', !!on); }
  function reset(note) { note.classList.remove('cwm-said', 'cwm-here'); }
  function make(text) {
    var n = document.createElement('p'); n.className = 'cwm-note';
    n.innerHTML = '<span class="cwm-seat" aria-hidden="true"></span><span class="cwm-t"></span>';
    n.querySelector('.cwm-t').textContent = text;
    return n;
  }
  if (mq) { try { mq.addEventListener('change', function (e) { if (e.matches) { stop(); arm(false); } }); } catch (x) {} }

  window.CWOM = { play: play, stop: stop, seat: seat, arm: arm, reset: reset, make: make, calm: calm, find: find };
})();
