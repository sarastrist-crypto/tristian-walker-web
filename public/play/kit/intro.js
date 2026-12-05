/* =========================================================================
   Game intro shorts: the animated "before you play" short.

   Why it exists (Tristian, November 25, 2026): every practice game opened on
   "Start the Climb", so a new player landed in the middle of the game. Each
   game now opens with a short that sets the scene, teaches the first lessons
   with the game's own characters, and shows how the Climb works.

   Include on a game page:
     <link rel="stylesheet" href="/play/kit/intro.css">
     <script src="/play/kit/intro.js" data-intro="/<game>/intro.json" defer></script>

   The script (intro.json) carries a cast, a theme and scenes. A scene is a
   picture (kind) plus beats. A beat is one line said by one cast member, and
   the actions it fires on the picture:
     { "who": "dana", "say": "...", "do": ["in:b1", "cls:o1:best"], "hold": 0.6, "voice": false }
       in:<k>          reveal the element marked data-k="<k>"
       cls:<k>:<c>     add class c to it        rm:<k>:<c>  remove it
       live / still    start or stop a call's waveform
   Narration is pre-recorded by scripts/game-intros/build-intro-voice.py into
   /<game>/intro/voice/ with a manifest { "<voice>|<display text>": file }.
   No file, or voice off: the line is shown for a reading-time beat instead.

   It opens by itself once, for a NEW player only: "returning": { prefix, ignore }
   names the game's own progress keys, and a player who has them already is
   left in their game, with the Intro button in reach.

   The coach along the way (Tristian, November 25, 2026: "ongoing teaching
   courses that keep you refreshed and motivated... a personal coach
   throughout the game"): <game>/lessons.json holds a short lesson per level
   and a reset after a step down, in the same scene format. The game calls
   GameIntro.levelChange(level, +1 | -1); the lesson opens on the home screen.

   Exposes window.GameIntro { open(), lesson(key), shelf(), levelChange(n, dir) }.
   ========================================================================= */
(function () {
  'use strict';
  var me = document.currentScript;
  var SRC = me && me.getAttribute('data-intro');
  if (!SRC) return;

  var C = null, VO = {}, ED = '', root = null, audio = null, bedEl = null, talkingNow = false;
  var SH = null, LS = [], CS = [], VD = [], soundOpen = false; // CS: the training courses (courses.json) // SH: the short now playing (the intro or a lesson); LS: the coach's level lessons
  // Music is on or off, one setting per game shared with the game's own chip (C.musicKey).
  // Tristian, November 25, 2026: no row of volume choices; lower it gracefully as needed, and let them turn it off.
  var BED_ON = 0.08, UNDER = 0.3; // under a spoken line the bed drops to 30 percent
  var cur = -1, beat = -1, timer = 0, playing = false, voiceOn = true, lastFocus = null, token = 0;
  var RMO = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function $(s, el) { return (el || root).querySelector(s); }
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function V(s) { // edition variables, {mod} and friends
    var vars = (C.vars && C.vars[ED]) || {};
    return String(s == null ? '' : s).replace(/\{(\w+)\}/g, function (m, k) { return vars[k] != null ? vars[k] : m; });
  }
  function P(s) { return V(s).replace(/\*/g, ''); } // plain: no spotlight marks
  function T(s) { return E(V(s)).replace(/\*([^*]+)\*/g, '<em>$1</em>'); } // *word* is the spotlight
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function seenKey() { return 'gk-intro:' + C.id + (C.version ? ':' + C.version : ''); }

  /* ---------------- icons (jewel tiles: white glyph, one gold shape) ---------------- */
  var G = '#FFD36E';
  var ICON = {
    copy: '<g transform="translate(0 -0.5)">' + '<rect x="4" y="4" width="11" height="13" rx="2" fill="none" stroke="#FFFBF4" stroke-width="1.7"/><rect x="9" y="8" width="11" height="13" rx="2" fill="' + G + '"/>' + '</g>',
    paste: '<rect x="5" y="5" width="14" height="16" rx="2.2" fill="none" stroke="#FFFBF4" stroke-width="1.7"/><rect x="8.5" y="3" width="7" height="4" rx="1.2" fill="' + G + '"/><path d="M8.5 12h7M8.5 16h5" stroke="#FFFBF4" stroke-width="1.7" stroke-linecap="round"/>',
    cut: '<g transform="translate(0 0.25)">' + '<circle cx="7" cy="17" r="3" fill="none" stroke="#FFFBF4" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="17" cy="17" r="3" fill="' + G + '"/><path d="M9 14.6L17 3.5M15 14.6L7 3.5" fill="none" stroke="#FFFBF4" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>' + '</g>',
    all: '<rect x="4" y="4" width="16" height="16" rx="2.2" fill="none" stroke="#FFFBF4" stroke-width="1.7" stroke-dasharray="3 2.4"/><rect x="7.5" y="7.5" width="9" height="9" rx="1.2" fill="' + G + '"/>',
    redo: '<g transform="translate(0.75 1.1)">' + '<path d="M15.5 8H9a5 5 0 0 0 0 10h7" fill="none" stroke="#FFFBF4" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M13 3.8L18.5 8 13 12.2z" fill="' + G + '"/>' + '</g>',
    find: '<g transform="translate(-0.25 -0.25)">' + '<circle cx="10.5" cy="10.5" r="6" fill="none" stroke="#FFFBF4" stroke-width="1.7"/><circle cx="10.5" cy="10.5" r="3.2" fill="' + G + '"/><path d="M15 15l5 5" stroke="#FFFBF4" stroke-width="2" stroke-linecap="round"/>' + '</g>',
    windows: '<rect x="3.5" y="5" width="12" height="10" rx="1.8" fill="none" stroke="#FFFBF4" stroke-width="1.7"/><rect x="8.5" y="9" width="12" height="10" rx="1.8" fill="' + G + '"/>',
    split: '<rect x="3.5" y="5" width="17" height="14" rx="2" fill="none" stroke="#FFFBF4" stroke-width="1.7"/><rect x="5" y="6.5" width="6.5" height="11" rx="1" fill="' + G + '"/><path d="M12 5v14" stroke="#FFFBF4" stroke-width="1.7"/>',
    desktop: '<g transform="translate(0 -0.25)">' + '<rect x="3.5" y="4.5" width="17" height="11.5" rx="2" fill="none" stroke="#FFFBF4" stroke-width="1.7"/><path d="M9 20h6M12 16v4" stroke="#FFFBF4" stroke-width="1.7" stroke-linecap="round"/><circle cx="12" cy="10.2" r="2.4" fill="' + G + '"/>' + '</g>',
    camera: '<g transform="translate(0 -0.5)">' + '<path d="M4 8.5h3l1.5-2.5h7L17 8.5h3v10.5H4z" fill="none" stroke="#FFFBF4" stroke-width="1.7" stroke-linejoin="round"/><circle cx="12" cy="13.5" r="3.2" fill="' + G + '"/>' + '</g>',
    text: '<g transform="translate(0 -0.55)">' + '<path d="M5 5.5h14M12 5.5v13" stroke="#FFFBF4" stroke-width="1.9" stroke-linecap="round"/><rect x="8.5" y="17" width="7" height="2.6" rx="1" fill="' + G + '"/>' + '</g>',
    mic: '<g transform="translate(0 -0.25)">' + '<rect x="9" y="3.5" width="6" height="11" rx="3" fill="' + G + '"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" fill="none" stroke="#FFFBF4" stroke-width="1.7" stroke-linecap="round"/>' + '</g>',
    zoom: '<g transform="translate(-0.25 -0.25)">' + '<circle cx="10.5" cy="10.5" r="6" fill="none" stroke="#FFFBF4" stroke-width="1.7"/><path d="M15 15l5 5" stroke="#FFFBF4" stroke-width="2" stroke-linecap="round"/><path d="M10.5 7.5v6M7.5 10.5h6" stroke="' + G + '" stroke-width="2.2" stroke-linecap="round"/>' + '</g>',
    lock: '<g transform="translate(0 -0.15)">' + '<path d="M8 10.5V7.8a4 4 0 0 1 8 0v2.7" fill="none" stroke="#FFFBF4" stroke-width="1.7" stroke-linecap="round"/><rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="' + G + '"/>' + '</g>',
    bolt: '<circle cx="12" cy="12" r="8.5" fill="none" stroke="#FFFBF4" stroke-width="1.7"/><path d="M13 5.5L8 13h3.5l-1 5.5 5-7.5H12z" fill="' + G + '"/>',
    chat: '<g transform="translate(0 -1.5)">' + '<path d="M5 6.5h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-8l-4.5 3v-3H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2z" fill="none" stroke="#FFFBF4" stroke-width="1.7" stroke-linejoin="round"/><circle cx="12" cy="12" r="1.8" fill="' + G + '"/>' + '</g>',
    ear: '<g transform="translate(1.82 0.19)">' + '<path d="M7.5 9.5a5.5 5.5 0 0 1 11 0c0 3.3-3.2 4.2-3.2 7.2a3 3 0 0 1-5.8 1" fill="none" stroke="#FFFBF4" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M10.7 9.8a2.3 2.3 0 0 1 4.6 0c0 1.6-1.7 2-1.7 3.5" fill="none" stroke="#FFFBF4" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M3.5 7.5a7 7 0 0 0 0 9" fill="none" stroke="' + G + '" stroke-width="2.2" stroke-linecap="round"/>' + '</g>',
    calendar: '<rect x="3.5" y="5.5" width="17" height="15" rx="2.5" fill="none" stroke="#FFFBF4" stroke-width="1.7"/><path d="M3.5 10h17M8 3.5v4M16 3.5v4" stroke="#FFFBF4" stroke-width="1.7" stroke-linecap="round"/><rect x="13" y="13" width="4.5" height="4.5" rx="1" fill="' + G + '"/>',
    id: '<rect x="3" y="5.5" width="18" height="13" rx="2.5" fill="none" stroke="#FFFBF4" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="8.5" cy="10.5" r="2.2" fill="' + G + '"/><path d="M5.8 15.2h5.4M14 9.8h4.5M14 13.2h3" fill="none" stroke="#FFFBF4" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
    shield: '<path d="M12 3.5l7 2.8v5.4c0 4.4-3 7.6-7 8.8-4-1.2-7-4.4-7-8.8V6.3z" fill="none" stroke="#FFFBF4" stroke-width="1.7" stroke-linejoin="round"/><path d="M8.8 12.2l2.2 2.2 4.4-4.6" fill="none" stroke="' + G + '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
    house: '<g transform="translate(0 -0.5)">' + '<path d="M4 11.5L12 5l8 6.5V20H4z" fill="none" stroke="#FFFBF4" stroke-width="1.7" stroke-linejoin="round"/><rect x="10" y="14" width="4" height="6" rx=".6" fill="' + G + '"/>' + '</g>',
    phone: '<g transform="translate(-0.7 0.7)">' + '<path d="M7.5 3.8l2.6.4 1.2 3.7-1.9 1.4a11 11 0 0 0 5.3 5.3l1.4-1.9 3.7 1.2.4 2.6c-.2 1.4-1.4 2.4-2.8 2.3C10.7 18.4 5.6 13.3 5.2 6.6c-.1-1.4.9-2.6 2.3-2.8z" fill="none" stroke="#FFFBF4" stroke-width="1.7" stroke-linejoin="round"/><circle cx="17.5" cy="6.5" r="2.2" fill="' + G + '"/>' + '</g>',
    star: '<g transform="translate(0 0.85)">' + '<path d="M12 3.8l2.4 5 5.4.6-4 3.7 1.1 5.4L12 15.8l-4.9 2.7 1.1-5.4-4-3.7 5.4-.6z" fill="' + G + '"/>' + '</g>',
    key: '<rect x="3.5" y="6.5" width="17" height="11" rx="2.5" fill="none" stroke="#FFFBF4" stroke-width="1.7"/><path d="M7 10h1.5M11 10h2M15.5 10H17M8 14h8" stroke="#FFFBF4" stroke-width="1.7" stroke-linecap="round"/><rect x="15" y="12.6" width="3" height="2.8" rx=".6" fill="' + G + '"/>',
    undo: '<g transform="translate(-0.75 1.1)">' + '<path d="M8.5 8H15a5 5 0 0 1 0 10H8" fill="none" stroke="#FFFBF4" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M11 3.8L5.5 8l5.5 4.2z" fill="' + G + '"/>' + '</g>',
    heart: '<g transform="translate(0 -0.98)">' + '<path d="M12 19.5s-7-4.3-7-9.4A3.9 3.9 0 0 1 12 8a3.9 3.9 0 0 1 7 2.1c0 5.1-7 9.4-7 9.4z" fill="' + G + '"/>' + '</g>',
    list: '<g transform="translate(0.65 0)">' + '<path d="M9.5 7h10M9.5 12h10M9.5 17h10" stroke="#FFFBF4" stroke-width="1.7" stroke-linecap="round"/><circle cx="5" cy="7" r="1.5" fill="#FFFBF4"/><circle cx="5" cy="12" r="1.8" fill="' + G + '"/><circle cx="5" cy="17" r="1.5" fill="#FFFBF4"/>' + '</g>',
    tag: '<g transform="translate(-0.29 -0.34)">' + '<path d="M3.5 12.2V5.5a2 2 0 0 1 2-2h6.7l8.3 8.3a2 2 0 0 1 0 2.8l-6 6a2 2 0 0 1-2.8 0z" fill="none" stroke="#FFFBF4" stroke-width="1.7" stroke-linejoin="round"/><circle class="g" cx="8.3" cy="8.3" r="2.2" fill="' + G + '"/>' + '</g>',
    design: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.2" fill="none" stroke="#FFFBF4" stroke-width="1.7"/><path d="M3.5 8.5h17M10 8.5v11" stroke="#FFFBF4" stroke-width="1.7"/><rect class="g" x="12.5" y="11" width="5.5" height="5.5" rx="1" fill="' + G + '"/>',
    cloud: '<g transform="translate(-0.17 -0.08)">' + '<path d="M7 18.5a4 4 0 0 1-.6-8 5.5 5.5 0 0 1 10.6-1.3A4.5 4.5 0 0 1 17 18.5z" fill="none" stroke="#FFFBF4" stroke-width="1.7" stroke-linejoin="round"/><circle class="g" cx="12" cy="14" r="2.3" fill="' + G + '"/>' + '</g>',
    readback: '<g transform="translate(0 -0.75)">' + '<path d="M4.5 5.5h15a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-1.5 1.5H11l-4.5 3.5v-3.5h-2A1.5 1.5 0 0 1 3 15V7a1.5 1.5 0 0 1 1.5-1.5z" fill="none" stroke="#FFFBF4" stroke-width="1.7" stroke-linejoin="round"/><path class="g" d="M8 11.2l2.6 2.6L16.2 8.3" fill="none" stroke="' + G + '" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>' + '</g>',
    wave: '<path d="M4 10v4M8 7v10M16 7v10M20 10v4" fill="none" stroke="#FFFBF4" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><rect x="10.8" y="3.5" width="2.4" height="17" rx="1.2" fill="' + G + '"/>'
  };
  function tile(name) { return '<span class="ix-tile" aria-hidden="true"><svg viewBox="0 0 24 24">' + (ICON[name] || ICON.star) + '</svg></span>'; }
  var STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.8 6.3.7-4.7 4.3 1.3 6.3L12 16.7l-5.7 3.2 1.3-6.3L2.9 9.3l6.3-.7z"/></svg>';
  var OK = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="currentColor" opacity=".18"/><path d="M7 12.4l3.2 3.2L17 8.8" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var NO = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="currentColor" opacity=".18"/><path d="M8.5 8.5l7 7M15.5 8.5l-7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';
  var I_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg>';
  var I_PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="5.5" width="4" height="13" rx="1"/><rect x="13.5" y="5.5" width="4" height="13" rx="1"/></svg>';
  var I_BACK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5.5L8.5 12l6.5 6.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var I_NEXT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5.5l6.5 6.5L9 18.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /* ---------------- cast ---------------- */
  function who(id) { return (C.cast && C.cast[id]) || { name: id }; }
  function face(id, cls) {
    var p = who(id);
    if (p.you) return '<span class="ix-face you ' + (cls || '') + '" data-who="' + E(id) + '" aria-hidden="true">YOU</span>';
    if (p.mark) return '<span class="ix-face mark ' + (cls || '') + '" data-who="' + E(id) + '" aria-hidden="true"><img src="' + E(p.mark) + '" alt=""></span>';
    return '<span class="ix-face ' + (cls || '') + '" data-who="' + E(id) + '" style="--fbg:' + E(p.bg || '#EAD5B6') + '" aria-hidden="true">' +
      (p.face ? '<img src="' + E(p.face) + '" alt="" decoding="async">' : '') + '</span>';
  }
  function k(key) { return key ? ' data-k="' + E(key) + '"' : ''; }

  /* ---------------- scene pictures ---------------- */
  var KIND = {
    title: function (s) {
      var host = s.host || C.host;
      return '<div class="ix-scene ix-title">' +
        // s.art: a full picture in place of the small mark (Shortcut Climb, November 25, 2026)
        (s.art ? '<img class="ix-art ix-el on" src="' + E(s.art) + '" alt="">' : C.mark ? '<img class="ix-mk ix-el on" src="' + E(C.mark) + '" alt="">' : '') +
        '<h2>' + T(s.title || C.title) + '</h2>' + (s.tag ? '<p>' + T(s.tag) + '</p>' : '') +
        (host ? '<div class="ix-host ix-el"' + k('host') + '>' + face(host, 'sm') + '<span><span class="ix-name">' + E(who(host).name) + '</span><br><span class="ix-role">' + E(who(host).role || 'Your guide') + '</span></span></div>' : '') +
        '</div>';
    },
    picture: function (s) {
      return '<div class="ix-scene"><div class="ix-pic"><img src="' + E(s.src) + '" alt="' + E(V(s.alt || '')) + '"></div>' + // labels sit under the photo, never on it (Tristian, November 25, 2026)
        '<div class="ix-tags">' + (s.tags || []).map(function (t) { return '<span class="ix-tag ix-el"' + k(t.k) + '>' + T(t.text) + '</span>'; }).join('') + '</div>' +
        (s.notifs ? notifs(s.notifs) : '') + '</div>';
    },
    notifs: function (s) { return '<div class="ix-scene">' + notifs(s.items) + '</div>'; },
    phone: function (s) {
      var c = who(s.with);
      return '<div class="ix-scene"><div class="ix-phone"><div class="ix-screen">' +
        '<div class="ix-ph-head">' + face(s.with) + '<span><span class="ix-name">' + E(c.name) + '</span><br><span class="ix-role">' + E(c.role || 'Text message') + '</span></span></div>' +
        (s.items || []).map(bubble).join('') + '</div></div></div>';
    },
    call: function (s) {
      var c = who(s.with), y = who(s.you || 'you');
      return '<div class="ix-scene ix-call">' +
        '<div class="ix-callbar"><div class="who">' + face(s.you || 'you') + '<span>' + E(y.name) + '</span></div>' +
        '<div class="ix-wave" aria-hidden="true">' + [0, 1, 2, 3, 4, 5, 6].map(function (n) { return '<i style="--n:' + n + '"></i>'; }).join('') + '</div>' +
        '<div class="who">' + face(s.with) + '<span>' + E(c.name) + '</span></div></div>' +
        '<div class="ix-lines">' + (s.items || []).map(bubble).join('') + '</div></div>';
    },
    compare: function (s) {
      var a = s.ask || {};
      return '<div class="ix-scene ix-cmp">' +
        '<div class="ix-ask ix-el on">' + face(a.who, 'sm') + '<div class="ix-bub them">' + T(a.text) + '</div></div>' +
        (s.options || []).map(function (o) {
          return '<div class="ix-opt ix-el"' + k(o.k) + '><span class="lab">' + E(o.label || 'You reply') + '</span><p>' + T(o.text) + '</p>' +
            (o.reply ? '<div class="rep">' + face(a.who, 'sm') + '<q>' + T(o.reply) + '</q></div>' : '') +
            '<span class="ix-stamp ok">' + OK + (o.okLabel || 'Best') + '</span><span class="ix-stamp no">' + NO + (o.noLabel || 'Miss') + '</span></div>';
        }).join('') + '</div>';
    },
    lesson: function (s) {
      return '<div class="ix-scene"><div class="ix-lesson ix-el"' + k(s.k || 'card') + '>' + tile(s.icon) +
        '<div class="num">' + E(V(s.num || '')) + '</div><h3>' + T(s.title) + '</h3>' +
        '<ul>' + (s.lines || []).map(function (l) { return '<li class="ix-el"' + k(l.k) + '>' + T(l.text) + '</li>'; }).join('') + '</ul></div></div>';
    },
    steps: function (s) {
      return '<div class="ix-scene">' + (s.head ? '<div class="ix-lesson ix-el on" style="padding:18px 20px"><div class="num">' + E(V(s.num || '')) + '</div><h3 style="margin:6px 0 0">' + T(s.head) + '</h3></div>' : '') +
        '<ol class="ix-steps">' + (s.items || []).map(function (it, i) {
          return '<li class="ix-el"' + k(it.k) + '><span class="n">' + (i + 1) + '</span><span><b>' + T(it.head) + '</b>' + (it.sub ? '<small>' + T(it.sub) + '</small>' : '') + '</span></li>';
        }).join('') + '</ol></div>';
    },
    fade: function (s) {
      return '<div class="ix-scene">' + (s.head ? '<div class="ix-lesson ix-el on" style="padding:18px 20px"><div class="num">' + E(V(s.num || '')) + '</div><h3 style="margin:6px 0 0">' + T(s.head) + '</h3></div>' : '') +
        '<div class="ix-fade">' + (s.cols || []).map(function (c) {
          return '<div class="ix-el"' + k(c.k) + '><span class="lv">' + E(c.level) + '</span><p' + (c.ghost ? ' class="ghost"' : '') + '>' + T(c.text) + '</p></div>';
        }).join('') + '</div></div>';
    },
    keys: function (s) {
      return '<div class="ix-scene">' +
        (s.doc ? '<div class="ix-doc ix-el on"><span class="lab">' + E(V(s.doc.label || '')) + '</span>' + V(s.doc.html) + '</div>' : '') +
        '<div class="ix-keys">' + (s.keys || []).map(function (key, i) {
          return (i ? '<span class="ix-plus" aria-hidden="true">+</span>' : '') + '<span class="ix-key"' + k(key.k) + '><span>' + E(V(key.label)) + (key.sub ? '<small>' + E(V(key.sub)) + '</small>' : '') + '</span></span>';
        }).join('') + '</div>' +
        (s.toast ? '<div class="ix-toast ix-el"' + k('toast') + '>' + T(s.toast) + '</div>' : '') + '</div>';
    },
    // Concept cards (Tristian, November 25, 2026: the Tuesday and best-cell cards were "very plain... not even centered
    // properly... no real animation"). Keycaps stay for real keyboard keys (Shortcut Climb); an idea gets a colored card
    // with a jewel tile drawn for its subject. Each card: { k, icon, label, sub }. join: "plus" (default) or "then".
    cards: function (s) {
      var join = s.join === 'then'
        ? '<svg viewBox="0 0 24 24"><path class="ln" d="M5 12h12"/><path class="hd" d="M13 7l5 5-5 5"/></svg>'
        : '<svg viewBox="0 0 24 24"><path class="ln" d="M12 5v14"/><path class="ln" d="M5 12h14"/></svg>';
      var list = s.cards || s.keys || [];
      return '<div class="ix-scene">' +
        '<div class="ix-cards n' + list.length + '">' + list.map(function (c, i) {
          return (i ? '<span class="ix-join ix-el"' + k(c.k ? c.k : '') + ' aria-hidden="true">' + join + '</span>' : '') +
            '<div class="ix-card ix-el"' + k(c.k) + ' style="--i:' + i + '">' + tile(c.icon) +
            '<b>' + E(V(c.label)) + '</b>' + (c.sub ? '<small>' + E(V(c.sub)) + '</small>' : '') + '</div>';
        }).join('') + '</div>' +
        (s.toast ? '<div class="ix-toast ix-el"' + k('toast') + '>' + T(s.toast) + '</div>' : '') + '</div>';
    },
    // Watch it happen (Tristian, November 25, 2026): "it's good to show the actual keys, but then there also should be some
    // animation that shows what the action looks like on the computer". A drawn screen above the keys: the pointer becomes a
    // crosshair, drags a box, the picture is taken, lifts and lands where it goes (the desktop, or pasted into an AI chat).
    // Every move is a class the beats add (cls:ptr:p1, cls:box:drag, cls:clip:fly), so the engine gains no new verbs.
    // Positions are percent of the screen: target {x,y,w,h} is the part to clip; dest {x,y,w} is where the picture lands.
    watch: function (s) {
      var w = s.screen || {}, t = w.target || { x: 10, y: 34, w: 44, h: 24 }, d = w.dest || { x: 70, y: 70, w: 12 };
      var vars = '--x:' + t.x + ';--y:' + t.y + ';--w:' + t.w + ';--h:' + t.h + ';--dx:' + d.x + ';--dy:' + d.y + ';--dw:' + d.w;
      var card = '<b>' + E(V((w.card || {}).head || '')) + '</b>' + (w.card && w.card.text ? '<span>' + E(V(w.card.text)) + '</span>' : '');
      var keys = function (list, cls) {
        return '<div class="ix-keys wx-keys' + (cls || '') + '">' + (list || []).map(function (key, i) {
          return (i ? '<span class="ix-plus" aria-hidden="true">+</span>' : '') + '<span class="ix-key"' + k(key.k) + '><span>' + E(V(key.label)) + '</span></span>';
        }).join('') + '</div>';
      };
      return '<div class="ix-scene wx">' +
        '<div class="wx-screen ' + (w.os === 'windows' ? 'win' : 'mac') + '"' + k('scr') + ' style="' + vars + '" role="img" aria-label="' + E(V(w.alt || 'A drawn computer screen showing the shortcut at work')) + '">' +
          '<div class="wx-bar" aria-hidden="true">' + (w.os === 'windows' ? '' : '<i></i><i></i><i></i>') + '</div>' +
          '<div class="wx-src"><div class="wx-tt">' + E(V(w.app || 'Mail')) + '</div><p class="wx-ln"></p><p class="wx-ln s"></p><p class="wx-ln"></p></div>' +
          '<div class="wx-card">' + card + '</div>' +
          (w.chat ? '<div class="wx-chat"' + k('chat') + '><div class="wx-tt">' + E(V(w.chat.title || 'Your AI chat')) + '</div><p class="wx-ln"></p><p class="wx-ln s"></p>' +
            '<div class="wx-in"' + k('input') + '><span class="wx-att"' + k('att') + '>' + card + '</span><span class="wx-type"' + k('type') + '>' + E(V(w.chat.ask || '')) + '</span><span class="wx-send" aria-hidden="true"></span></div></div>' : '') +
          (w.file ? '<div class="wx-file"' + k('file') + '><span class="pic">' + card + '</span><span class="nm">' + E(V(w.file)) + '</span></div>' : '') +
          '<div class="wx-box"' + k('box') + '></div>' +
          '<div class="wx-clip"' + k('clip') + '>' + card + '</div>' +
          '<div class="wx-flash"' + k('flash') + '></div>' +
          '<svg class="wx-ptr" viewBox="0 0 32 32" aria-hidden="true"' + k('ptr') + '>' +
            '<path class="arrow" d="M6 3l0 22 6-6 4 9 4-2-4-9 8 0z" fill="#FFFBF4" stroke="#2B211A" stroke-width="1.8" stroke-linejoin="round"/>' +
            '<g class="cross" stroke-linecap="round"><path d="M16 2v28M2 16h28" stroke="#FFFBF4" stroke-width="5"/><path d="M16 2v28M2 16h28" stroke="#2B211A" stroke-width="2.2"/><circle cx="16" cy="16" r="3.4" fill="#FFD36E" stroke="#2B211A" stroke-width="1.2"/></g>' +
          '</svg>' +
        '</div>' +
        '<div class="wx-keyrow">' + keys(s.keys) + (s.then ? '<span class="wx-thengrp"><span class="wx-then ix-el"' + k('thenlab') + '>' + T(s.then.label || 'then') + '</span>' + keys(s.then.keys, ' then') + '</span>' : '') + '</div>' +
        (s.toast ? '<div class="ix-toast ix-el"' + k('toast') + '>' + T(s.toast) + '</div>' : '') + '</div>';
    },
    climb: function (s) {
      return '<div class="ix-scene" style="gap:22px"><div class="ix-climb" role="img" aria-label="Five levels, from ' + E(V((s.levels || [])[0] || '')) + ' to ' + E(V((s.levels || [])[4] || '')) + '">' + (s.levels || []).map(function (l, i) {
        return '<div class="st"' + k('l' + (i + 1)) + '><b>' + (i + 1) + '</b><span>' + E(l) + '</span><span class="flag">Come back here</span></div>';
      }).join('') + '</div>' +
        '<div class="ix-meter"><span class="ix-stars ix-el on"' + k('stars') + '>' + STAR + STAR + STAR + '</span>' +
        (s.count ? '<span class="ix-count ix-el"' + k('count') + '><b>12</b>' + T(s.count) + '</span>' : '') + '</div></div>';
    },
    ready: function (s) {
      var prac = s.practice && SH && ((SH.course && SH.course.practice && SH.course.practice.length) || (SH.video && SH.video.practice)) && window.GameIntroPractice;
      return '<div class="ix-scene ix-ready">' + (s.eyebrow ? '<span class="ix-role">' + E(V(s.eyebrow)) + '</span>' : '') +
        '<h3>' + T(s.title) + '</h3>' +
        (s.with ? '<div class="card ix-el"' + k('card') + '>' + face(s.with, 'lg') + '<div><span class="ix-name">' + E(who(s.with).name) + '</span><br><span class="ix-role">' + E(V(s.role || who(s.with).role || '')) + '</span><p>' + T(s.setup || '') + '</p></div></div>' : '') +
        '<div class="ix-readyacts">' + (prac ? '<button type="button" class="ix-go ix-el"' + k('go') + ' data-ix="practice">Practice it now</button>' : '') +
        '<button type="button" class="' + (prac ? 'ix-btn ix-el' : 'ix-go ix-el') + '"' + k('go') + ' data-ix="done">' + E(V(s.button || "Let's play")) + '</button></div></div>';
    },
    // The player answers: the coach waits, then says why (Tristian, November 25, 2026: "a teaching tool, not just a cursory introductory guide")
    quiz: function (s) {
      var a = s.ask || {};
      return '<div class="ix-scene ix-quiz">' +
        (a.text ? '<div class="ix-ask ix-el on">' + (a.who ? face(a.who, 'sm') : '') + '<div class="ix-bub them">' + T(a.text) + '</div></div>' : '') +
        '<p class="ix-q">' + T(s.q || 'Which is best?') + '</p>' +
        (s.options || []).map(function (o, i) {
          return '<button type="button" class="ix-qopt" data-ix="answer" data-i="' + i + '"><span class="ix-qmark" aria-hidden="true">' + String.fromCharCode(65 + i) + '</span><span class="ix-qtext">' + T(o.text) + '</span>' +
            '<span class="ix-stamp ok">' + OK + 'Right</span><span class="ix-stamp no">' + NO + 'Not this one</span></button>';
        }).join('') + '<p class="ix-qhint" aria-live="polite">Tap the one you would choose.</p></div>';
    }
  };
  function bubble(b) {
    var cls = b.from === 'you' ? 'you' : b.from === 'note' ? 'note' : 'them';
    return '<div class="ix-bub ' + cls + ' ix-el"' + k(b.k) + '>' + T(b.text) + '</div>';
  }
  function notifs(items) {
    return '<div class="ix-notifs">' + (items || []).map(function (n) {
      return '<div class="ix-notif ix-el"' + k(n.k) + '>' + face(n.who) + '<p><b>' + E(who(n.who).name) + '</b>' + T(n.text) + '</p></div>';
    }).join('') + '</div>';
  }

  /* ---------------- shell ---------------- */
  function build() {
    root = document.createElement('div');
    root.className = 'ix' + (C.big ? ' big' : '');
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', P(C.title) + ': ' + SH.label);
    var th = C.theme || {};
    [['pri', th.primary], ['t-pri-ink', th.primaryInk], ['t-pri-deep', th.primaryDeep], ['acc', th.accent], ['acc-ink', th.accentInk], ['deep', th.deep], ['display', th.display]].forEach(function (p) { if (p[1]) root.style.setProperty('--ix-' + p[0], p[1]); });
    root.innerHTML =
      '<div class="ix-top"><div class="ix-bars">' + SH.scenes.map(function () { return '<i><b></b></i>'; }).join('') + '</div>' +
      '<div class="ix-row"><span class="ix-eye"><b>' + E(P(C.title)) + '</b> ' + E(SH.eyebrow) + '</span>' +
      '<span class="ix-snd"><button type="button" class="ix-chip" data-ix="sound" aria-expanded="false" aria-controls="ixSound">Sound</button>' +
      '<span class="ix-sndpanel" id="ixSound" hidden>' +
      '<button type="button" class="ix-tog" data-ix="voice" role="switch" aria-checked="true"><span>Voice</span><i aria-hidden="true"></i></button>' +
      (C.music ? '<button type="button" class="ix-tog" data-ix="music" role="switch" aria-checked="true"><span>Music</span><i aria-hidden="true"></i></button>' : '') +
      '</span></span>' +
      '<button type="button" class="ix-chip" data-ix="skip">' + E(SH.skipLabel) + '</button></div></div>' +
      '<div class="ix-stage"></div>' +
      '<div class="ix-foot"><div class="ix-cap"><span class="ix-orb"><canvas width="240" height="240" aria-hidden="true"></canvas><span class="capface"></span></span><div class="txt"><span class="who"><b class="nm"></b><small class="st"></small></span><p class="say" aria-hidden="true"></p><span class="ix-sr" aria-live="polite"></span></div></div>' +
      '<div class="ix-ctl"><button type="button" class="ix-btn" data-ix="back" aria-label="Back one part">' + I_BACK + '<span>Back</span></button>' +
      '<button type="button" class="ix-btn main" data-ix="play" aria-label="Pause">' + I_PAUSE + '</button>' +
      '<button type="button" class="ix-btn" data-ix="next" aria-label="Next part"><span>Next</span>' + I_NEXT + '</button></div></div>';
    document.body.appendChild(root);
    root.addEventListener('click', onClick);
    root.addEventListener('keydown', onKey);
    audio = new Audio(); audio.preload = 'auto';  // one element for every line: a phone unlocks it on the first tap
    orbStart();
    if (window.ResizeObserver) { try { new ResizeObserver(function () { fit(); }).observe($('.ix-stage')); } catch (e) {} }
  }

  /* A scene that is taller than the room above the coach bar is scaled down
     to fit, so nothing ever sits hidden under the subtitles. Past 72% it
     scrolls instead, because smaller than that stops being readable. */
  function fit() {
    var st = root && $('.ix-stage'), sc = st && st.firstElementChild; if (!sc) return;
    sc.style.zoom = ''; var avail = st.clientHeight - 6, need = st.scrollHeight;
    if (need > avail && avail > 0) sc.style.zoom = Math.max(0.72, avail / need).toFixed(3);
  }

  /* ---------------- the speaking orb ----------------
     Tristian, November 25, 2026: "a lot more live animation from the icon
     that's speaking", with Listing Line's call halo as the starting point.
     The coach's mark sits in an orb: a ring of bars that moves with the real
     voice (Web Audio reads the line as it plays), a slow gold and azure aura
     that never fully stops, and a ripple each time a new line begins. Faces
     on the stage swell and glow with the same live level. */
  var ORB = { ctx: null, an: null, buf: null, lv: 0, raf: 0, ripple: 0, rot: 0 };
  function audioGraph() { // created on the first tap, so a phone allows it
    if (ORB.ctx || !audio) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      var ctx = new AC(), an = ctx.createAnalyser(); an.fftSize = 128; an.smoothingTimeConstant = 0.72;
      var src = ctx.createMediaElementSource(audio); src.connect(an); an.connect(ctx.destination);
      ORB.ctx = ctx; ORB.an = an; ORB.buf = new Uint8Array(an.frequencyBinCount);
    } catch (e) { ORB.ctx = null; ORB.an = null; }
  }
  function audioAwake() { if (ORB.ctx && ORB.ctx.state !== 'running') { try { ORB.ctx.resume(); } catch (e) {} } }
  function orbStart() { cancelAnimationFrame(ORB.raf); ORB.raf = requestAnimationFrame(orbFrame); }
  function orbFrame(now) {
    if (!root) return;
    ORB.raf = requestAnimationFrame(orbFrame);
    capTick();
    var cv = root.querySelector('.ix-orb canvas'); if (!cv) return;
    var bins = 40, vals = new Array(bins), raw = 0, i;
    var live = talkingNow && audio && !audio.paused;
    if (live && ORB.an) {
      ORB.an.getByteFrequencyData(ORB.buf);
      for (i = 0; i < bins; i++) { var v = ORB.buf[2 + (i % 26)] / 255; vals[i] = v; raw += v; }
      raw = raw / bins;
    } else if (talkingNow) { // no audio graph (voice off or not allowed): a speaking rhythm instead
      var tt = now / 1000;
      for (i = 0; i < bins; i++) { vals[i] = 0.35 + 0.3 * Math.abs(Math.sin(tt * 7 + i * 0.6)) * Math.abs(Math.sin(tt * 2.1 + i * 0.27)); raw += vals[i]; }
      raw = raw / bins;
    } else { for (i = 0; i < bins; i++) vals[i] = 0; }
    ORB.lv += ((talkingNow ? Math.min(1, raw * 1.9) : 0) - ORB.lv) * 0.25;
    if (RMO) { ORB.lv = talkingNow ? 0.4 : 0; }
    root.style.setProperty('--ix-lv', ORB.lv.toFixed(3));
    var g = cv.getContext('2d'), W = cv.width, H = cv.height, cx = W / 2, cy = H / 2;
    g.clearRect(0, 0, W, H);
    var face = W * 0.27, t = now / 1000;
    ORB.rot += RMO ? 0 : (0.004 + ORB.lv * 0.02);
    // the aura: a soft turning glow that breathes even between lines
    var breathe = RMO ? 0 : 0.5 + 0.5 * Math.sin(t * 1.6);
    var glow = g.createRadialGradient(cx, cy, face * 0.9, cx, cy, face * (1.75 + ORB.lv * 0.55 + breathe * 0.06));
    glow.addColorStop(0, 'rgba(255, 197, 61,' + (0.30 + ORB.lv * 0.4).toFixed(3) + ')');
    glow.addColorStop(0.55, 'rgba(192, 80, 45,' + (0.18 + ORB.lv * 0.25).toFixed(3) + ')');
    glow.addColorStop(1, 'rgba(192, 80, 45,0)');
    g.fillStyle = glow; g.beginPath(); g.arc(cx, cy, W / 2, 0, Math.PI * 2); g.fill();
    // two arcs that orbit the mark
    g.lineCap = 'round';
    for (i = 0; i < 2; i++) {
      var a0 = ORB.rot * (i ? -1.3 : 1) + i * Math.PI, rr = face * (1.2 + i * 0.13);
      g.strokeStyle = i ? 'rgba(225, 196, 152,.85)' : 'rgba(255, 197, 61,.95)'; g.lineWidth = W * (0.016 + ORB.lv * 0.01);
      g.beginPath(); g.arc(cx, cy, rr, a0, a0 + Math.PI * (0.55 + ORB.lv * 0.5)); g.stroke();
    }
    // the voice: bars around the ring, each one a slice of the sound
    if (ORB.lv > 0.02 || talkingNow) {
      for (i = 0; i < bins; i++) {
        var ang = ORB.rot * 0.5 + (i / bins) * Math.PI * 2, len = face * (0.08 + vals[i] * 0.62) * (0.4 + ORB.lv * 0.9);
        var r1 = face * 1.36, r2 = r1 + len;
        var hot = Math.max(0, vals[i] - 0.55) / 0.45; // only the loudest slices warm to gold
        g.strokeStyle = 'rgba(' + Math.round(140 + hot * 115) + ',' + Math.round(200 - hot * 3) + ',' + Math.round(245 - hot * 184) + ',' + (0.55 + vals[i] * 0.45).toFixed(3) + ')';
        g.lineWidth = W * 0.017;
        g.beginPath(); g.moveTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1); g.lineTo(cx + Math.cos(ang) * r2, cy + Math.sin(ang) * r2); g.stroke();
      }
    }
    // a ripple each time a line starts
    if (ORB.ripple && !RMO) {
      var k = (now - ORB.ripple) / 900;
      if (k < 1) { g.strokeStyle = 'rgba(255, 197, 61,' + (0.7 * (1 - k)).toFixed(3) + ')'; g.lineWidth = W * 0.012; g.beginPath(); g.arc(cx, cy, face * (1.05 + k * 0.9), 0, Math.PI * 2); g.stroke(); }
      else ORB.ripple = 0;
    }
  }

  // The Sound menu never sits over the lesson: it closes on any tap outside it,
  // and fades away a moment after a switch is flipped (Tristian, Nov 25, 2026:
  // "When you try to turn the sound off, it doesn't fade back").
  var sndT = 0;
  function sndClose(fade) {
    clearTimeout(sndT); if (!soundOpen) return; soundOpen = false;
    var p = $('#ixSound'), c = $('[data-ix="sound"]'); if (c) c.setAttribute('aria-expanded', 'false'); if (!p) return;
    if (fade && !RMO) { p.classList.add('out'); sndT = setTimeout(function () { p.hidden = true; p.classList.remove('out'); }, 240); }
    else { p.hidden = true; p.classList.remove('out'); }
  }
  function sndSoon() { clearTimeout(sndT); sndT = setTimeout(function () { sndClose(true); }, 1100); }
  function onClick(e) {
    var b = e.target.closest('[data-ix]');
    if (soundOpen && !e.target.closest('.ix-snd')) sndClose(true);
    if (!b) return;
    var a = b.getAttribute('data-ix');
    if (a === 'skip' || a === 'done') close();
    else if (a === 'start') { audioGraph(); audioAwake(); playing = true; paintPlay(); bed(); go(0); }
    else if (a === 'play') { if (playing) pause(); else resume(); }
    else if (a === 'next') { if (cur >= SH.scenes.length - 1) close(); else { playing = true; paintPlay(); go(cur + 1); } }
    else if (a === 'back') { playing = true; paintPlay(); go(Math.max(0, cur - 1)); }
    else if (a === 'sound') { if (soundOpen) sndClose(false); else { clearTimeout(sndT); soundOpen = true; var sp = $('#ixSound'); sp.classList.remove('out'); sp.hidden = false; b.setAttribute('aria-expanded', 'true'); } }
    else if (a === 'music') { store(musicKey(), musicOn() ? 'off' : 'on'); paintMusic(); bed(); try { window.dispatchEvent(new Event('gk-music-change')); } catch (e) {} sndSoon(); }
    else if (a === 'answer') answer(+b.getAttribute('data-i'));
    else if (a === 'practice') { var c = SH && SH.course, vp = SH && SH.video && SH.video.practice; close(); setTimeout(function () { if (vp) { try { window.GameIntroPractice(vp); } catch (e) {} } else practice(c); }, 120); }
    else if (a === 'lesson') { var key = b.getAttribute('data-key'); closeNow(); setTimeout(function () { play(key === 'intro' ? 'intro' : key); }, 60); }
    else if (a === 'voice') { voiceOn = !voiceOn; store('gk-intro-voice', voiceOn ? '1' : '0'); paintVoice(); if (!voiceOn) audio.pause(); else if (playing) runBeat(); sndSoon(); }
  }
  function onKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); if (soundOpen) { sndClose(false); var sc = $('[data-ix="sound"]'); if (sc) sc.focus(); return; } close(); return; }
    if (e.key !== 'Tab') return;
    var f = [].slice.call(root.querySelectorAll('button:not([disabled])')).filter(function (x) { return x.offsetParent !== null; });
    if (!f.length) return;
    var i = f.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
  }
  function musicKey() { return C.musicKey || 'gk-intro-music'; }
  function musicOn() { return store(musicKey()) !== 'off'; }
  function paintMusic() { var b = $('[data-ix="music"]'); if (b) b.setAttribute('aria-checked', String(musicOn())); }
  function bed() { // the intro's own soft music bed, ducked under every spoken line
    if (!C.music || !root) return;
    var target = playing && musicOn() ? BED_ON * (talkingNow ? UNDER : 1) : 0;
    if (!bedEl) { if (!target) return; bedEl = new Audio(C.music); bedEl.loop = true; bedEl.volume = 0; }
    if (target > 0 && bedEl.paused) { var p = bedEl.play(); if (p && p.catch) p.catch(function () {}); }
    cancelAnimationFrame(bedEl._f);
    var a = bedEl, from = a.volume, t0 = Date.now(), ms = talkingNow ? 350 : 900;
    (function step() { var k = Math.min(1, (Date.now() - t0) / ms); try { a.volume = Math.max(0, Math.min(1, from + (target - from) * k)); } catch (e) {} if (k < 1) a._f = requestAnimationFrame(step); else if (!target) { try { a.pause(); } catch (e) {} } })();
  }
  function hush(on) { // the game's own music waits while the intro is open
    try { if (window.MWMusic) MWMusic.hold('intro', on); } catch (e) {}
    try { if (window.GameMusic) GameMusic.hold('intro', on); } catch (e) {}
  }
  function paintVoice() { var b = $('[data-ix="voice"]'); b.setAttribute('aria-checked', String(voiceOn)); }
  function paintPlay() { var b = $('[data-ix="play"]'); b.innerHTML = playing ? I_PAUSE : I_PLAY; b.setAttribute('aria-label', playing ? 'Pause' : 'Play'); }
  function paintBars() {
    var bars = root.querySelectorAll('.ix-bars b'), n = (SH.scenes[cur] && SH.scenes[cur].beats || []).length || 1;
    for (var i = 0; i < bars.length; i++) bars[i].style.width = i < cur ? '100%' : i > cur ? '0' : Math.round(Math.min(1, (beat + 1) / n) * 100) + '%';
  }

  /* ---------------- playback ---------------- */
  function go(i) {
    token++; clearTimeout(timer); audio.pause();
    cur = i; beat = -1;
    var s = SH.scenes[i];
    var gateFirst = i === 0 && !playing && SH.lesson; // a lesson's start card: the coach and the lesson's name
    $('.ix-stage').innerHTML = gateFirst ? KIND.title({ title: SH.title, tag: SH.tag, host: C.host }) : (KIND[s.kind] || KIND.lesson)(s);
    if (gateFirst) { var hh = $('[data-k="host"]'); if (hh) hh.classList.add('on'); var mk = $('.ix-title .ix-mk'); if (mk) mk.remove(); }
    $('.ix-stage').scrollTop = 0; fit();
    $('[data-ix="back"]').disabled = i === 0;
    $('[data-ix="next"]').classList.remove('nudge');
    $('[data-ix="next"] span').textContent = i >= SH.scenes.length - 1 ? 'Done' : 'Next';
    if (i === 0 && !playing) return gate();
    var t0 = token; setTimeout(function () { nextBeat(t0); }, RMO ? 50 : 420);
  }
  function gate() { // the first frame waits for a tap, so the voice is allowed to play
    var sc = $('.ix-scene');
    sc.insertAdjacentHTML('beforeend', '<div class="ix-gate"><button type="button" class="ix-go" data-ix="start">' + E(SH.startLabel) + '</button>' +
      '<button type="button" class="skip" data-ix="skip">' + E(SH.laterLabel) + '</button></div>');
    setCaption(C.host, V(SH.gateLine));
    fit();
    $('[data-ix="start"]').focus({ preventScroll: true });
    paintBars();
  }
  function nextBeat(t) {
    if (t !== token || !playing) return;
    var s = SH.scenes[cur], list = s.beats || [];
    beat++;
    paintBars();
    if (beat >= list.length) return sceneDone(t);
    runBeat();
  }
  function runBeat() {
    var t = ++token, s = SH.scenes[cur], b = (s.beats || [])[beat]; if (!b) return;
    clearTimeout(timer); audio.pause();
    (b.do || []).forEach(act);
    if (beat === 0 && cur === 0) { var h = $('[data-k="host"]'); if (h) h.classList.add('on'); }
    speakers(b.who);
    if (b.say) setCaption(b.who, V(b.say));
    var file = voiceFile(b);
    var after = (b.hold != null ? b.hold : 0.5) * 1000;
    if (file && voiceOn && b.voice !== false) {
      audio.src = file; audio.currentTime = 0; audioAwake();
      var done = false, fin = function () { if (done || t !== token) return; done = true; speakers(null); timer = setTimeout(function () { token = t; nextBeat(t); }, after); };
      audio.onended = fin; audio.onerror = function () { if (t !== token) return; readTime(b, t, after); };
      var p = audio.play(); if (p && p.catch) p.catch(function () { if (t === token) readTime(b, t, after); });
    } else readTime(b, t, after);
  }
  /* ---- quiz: wait for the player's tap, then the coach says why ---- */
  function quizOpen() { var s = SH.scenes[cur]; return s && s.kind === 'quiz' && !SH.solved[cur]; }
  function answer(i) {
    var s = SH.scenes[cur]; if (!s || s.kind !== 'quiz' || SH.solved[cur]) return;
    var o = (s.options || [])[i]; if (!o) return;
    var btn = root.querySelector('.ix-qopt[data-i="' + i + '"]'); if (!btn || btn.disabled) return;
    token++; clearTimeout(timer); audio.pause();
    SH.tries[cur] = (SH.tries[cur] || 0) + 1;
    if (o.right) {
      SH.solved[cur] = true; if (SH.tries[cur] === 1) SH.firstTry++;
      btn.classList.add('best'); root.querySelectorAll('.ix-qopt').forEach(function (x) { x.disabled = true; });
      $('.ix-qhint').textContent = SH.tries[cur] === 1 ? 'Right on the first try.' : 'That is the one.';
    } else {
      btn.classList.add('miss'); btn.disabled = true;
      $('.ix-qhint').textContent = 'Not this one. Have another look.';
    }
    var t = token;
    sayOne(C.host, o.why || '', function () { if (t !== token) return; if (o.right) sceneDone(t); });
  }
  function sayOne(id, text, done) { // speak one line outside the beat list (a quiz answer's why)
    var t = ++token; speakers(id); setCaption(id, V(text));
    var f = (who(id).voice && VO[who(id).voice + '|' + V(text)]) ? C.voiceBase + VO[who(id).voice + '|' + V(text)] : null;
    var fin = function () { if (t !== token) return; speakers(null); token = t; setTimeout(function () { if (t === token) done(); }, 500); };
    if (f && voiceOn) { audio.src = f; audio.currentTime = 0; audioAwake(); audio.onended = fin; audio.onerror = function () { setTimeout(fin, 1600); }; var p = audio.play(); if (p && p.catch) p.catch(function () { setTimeout(fin, 1600); }); }
    else setTimeout(fin, Math.max(1600, V(text).split(/\s+/).length / (C.big ? 2.2 : 2.8) * 1000));
  }
  function readTime(b, t, after) {
    var words = b.say ? V(b.say).split(/\s+/).length : 0;
    var wps = C.big ? 2.2 : 2.8;
    var ms = words ? Math.max(1600, words / wps * 1000) : 300;
    CAP.t0 = performance.now(); CAP.dur = ms;
    timer = setTimeout(function () { if (t !== token) return; speakers(null); timer = setTimeout(function () { nextBeat(t); }, after); }, ms);
  }
  function sceneDone(t) {
    speakers(null);
    if (quizOpen()) { $('[data-ix="next"]').classList.remove('nudge'); var q = root.querySelector('.ix-qopt:not([disabled])'); if (q) q.focus({ preventScroll: true }); return; } // waits for the player's answer
    if (cur >= SH.scenes.length - 1) { $('[data-ix="next"]').classList.add('nudge'); var g = $('[data-ix="done"]'); if (g) g.focus({ preventScroll: true }); return; }
    if (C.pace === 'tap') { $('[data-ix="next"]').classList.add('nudge'); return; } // never auto-advance for this audience
    timer = setTimeout(function () { if (t === token && playing) go(cur + 1); }, 900);
  }
  function pause() { playing = false; token++; clearTimeout(timer); audio.pause(); speakers(null); paintPlay(); bed(); }
  function resume() { playing = true; paintPlay(); bed(); if (beat < 0) return go(cur); if (beat >= (SH.scenes[cur].beats || []).length) return sceneDone(token); runBeat(); }

  function act(a) {
    var p = String(a).split(':');
    if (p[0] === 'live' || p[0] === 'still') { var c = $('.ix-call'); if (c) c.classList.toggle('live', p[0] === 'live'); return; }
    var el = root.querySelectorAll('[data-k="' + p[1] + '"]');
    for (var i = 0; i < el.length; i++) {
      if (p[0] === 'in') el[i].classList.add('on');
      else if (p[0] === 'cls') { if (p[2] === 'tap') { el[i].classList.remove('tap'); void el[i].offsetWidth; } el[i].classList.add(p[2]); }
      else if (p[0] === 'rm') el[i].classList.remove(p[2]);
    }
    if ((p[0] === 'in' || p[2] === 'hot') && el[0] && el[0].scrollIntoView) { try { el[0].scrollIntoView({ block: 'nearest', behavior: RMO ? 'auto' : 'smooth' }); } catch (e) {} }
  }
  function speakers(id) {
    var was = talkingNow; talkingNow = !!id; if (was !== talkingNow) bed(); capTalking(talkingNow);
    if (id) ORB.ripple = performance.now();
    var all = root.querySelectorAll('.ix-face.speaking'); for (var i = 0; i < all.length; i++) all[i].classList.remove('speaking');
    if (!id) return;
    var on = root.querySelectorAll('.ix-face[data-who="' + id + '"]'); for (var j = 0; j < on.length; j++) on[j].classList.add('speaking');
  }
  function setCaption(id, text) {
    var p = who(id || C.host);
    $('.ix-cap').setAttribute('data-who', id || C.host);
    $('.ix-cap .capface').innerHTML = face(id || C.host);
    $('.ix-cap .nm').textContent = p.name || '';
    $('.ix-cap .st').textContent = p.role || '';
    $('.ix-cap .ix-sr').textContent = text;
    capSet(text);
    speakersCap(id);
  }
  /* ---- subtitles that follow the voice (Tristian, November 25, 2026: the
     subtitles were sitting over the picture). A long line is shown a phrase
     at a time, two lines at most, moving on as the voice reaches it, so the
     coach bar keeps one small height and never grows over the stage. ---- */
  var CAP = { chunks: [], ends: [], i: -1, t0: 0, dur: 0 };
  function capChunks(text) {
    var el = $('.ix-cap .say'); if (!el) return [text];
    // Measure, never guess: a phrase is kept only if it really fits in two lines
    // of the subtitle at its real width and size (big type, small phones).
    var m = document.createElement('p'), cs = getComputedStyle(el);
    m.style.cssText = 'position:absolute;visibility:hidden;left:-9999px;top:0;margin:0;padding:0;display:block;white-space:normal;' +
      'width:' + el.clientWidth + 'px;font:' + cs.font + ';letter-spacing:' + cs.letterSpacing + ';word-spacing:' + cs.wordSpacing;
    root.appendChild(m);
    var lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.32;
    function fits(t) { m.textContent = t; return m.scrollHeight <= lh * 2 + 2; }
    var out = [];
    if (fits(text)) { m.remove(); return [text]; }
    var sentences = text.match(/[^.!?]+[.!?]+["')]*\s*|[^.!?]+$/g) || [text], cur = '';
    sentences.forEach(function (sen) {
      sen = sen.trim(); if (!sen) return;
      if (cur && fits(cur + ' ' + sen)) { cur += ' ' + sen; return; }
      if (cur) { out.push(cur); cur = ''; }
      if (fits(sen)) { cur = sen; return; }
      var words = sen.split(/\s+/), piece = '';
      for (var w = 0; w < words.length; w++) {
        var next = piece ? piece + ' ' + words[w] : words[w];
        if (fits(next)) { piece = next; continue; }
        // prefer to break just after a comma in the second half of the piece
        var cut = piece.lastIndexOf(', ');
        if (cut > piece.length / 2) { out.push(piece.slice(0, cut + 1)); piece = piece.slice(cut + 2) + ' ' + words[w]; }
        else { out.push(piece); piece = words[w]; }
      }
      cur = piece;
    });
    if (cur) out.push(cur);
    // never end a phrase on a small word ("talk them out of / selling it"), as long as the next still fits
    var SMALL = /\s(of|to|the|a|an|and|or|but|so|for|with|in|on|at|your|their|my|our|is|it|you|that|if|by|as|from)$/i;
    for (var j = 0; j < out.length - 1; j++) { var mm = out[j].match(SMALL); if (mm && fits(mm[1] + ' ' + out[j + 1])) { out[j] = out[j].slice(0, mm.index); out[j + 1] = mm[1] + ' ' + out[j + 1]; } }
    m.remove();
    return out;
  }
  function capSet(text) {
    CAP.chunks = capChunks(text); CAP.i = -1; CAP.t0 = performance.now(); CAP.dur = 0;
    var tot = CAP.chunks.join('').length || 1, run = 0;
    CAP.ends = CAP.chunks.map(function (c) { run += c.length; return run / tot; });
    capShow(0);
  }
  function capShow(i) {
    if (i === CAP.i) return; CAP.i = i;
    var el = $('.ix-cap .say'); if (!el) return;
    el.textContent = CAP.chunks[i] || '';
    if (!RMO) { el.classList.remove('nx'); void el.offsetWidth; el.classList.add('nx'); }
  }
  function capTick() { // called every frame by the orb loop
    if (CAP.chunks.length < 2) return;
    var p;
    if (audio && !audio.paused && audio.duration && isFinite(audio.duration)) p = audio.currentTime / audio.duration;
    else if (CAP.dur) p = (performance.now() - CAP.t0) / CAP.dur;
    else return;
    var i = 0; while (i < CAP.ends.length - 1 && p > CAP.ends[i] - 0.02) i++;
    capShow(i);
  }
  function speakersCap(id) { var f = $('.ix-cap .ix-face'); if (f && playing && id) f.classList.add('speaking'); }
  function capTalking(on) { var c = root && $('.ix-cap'); if (!c) return; c.classList.toggle('on', !!on); var st = $('.ix-cap .st'), p = who(c.getAttribute('data-who') || C.host); st.textContent = on ? (p.you ? 'You are talking' : (p.name === 'Your coach' ? 'The coach is talking' : 'Talking')) : (p.role || ''); }
  function voiceFile(b) {
    var p = who(b.who); if (!p.voice || !b.say) return null;
    var f = VO[p.voice + '|' + V(b.say)];
    return f ? C.voiceBase + f : null;
  }

  /* ---------------- open / close ---------------- */
  function short(key) {
    if (key === 'intro' || !key) return { key: 'intro', label: 'the intro', eyebrow: 'intro', skipLabel: 'Skip intro', startLabel: C.startLabel || 'Play the intro', laterLabel: 'Skip, take me to the game', gateLine: C.gateLine || 'A short intro before you play.', scenes: C.scenes };
    if (/^course:/.test(key)) return courseShort(key);
    if (/^video:/.test(key)) return videoShort(key);
    var L = LS.filter(function (x) { return x.key === key; })[0]; if (!L) return null;
    return { key: L.key, label: P(L.title), title: L.title, tag: L.level ? 'A short lesson from your coach, about 40 seconds.' : L.announce ? 'A short lesson from your coach, about a minute.' : 'A short word from your coach.', eyebrow: 'coach lesson', skipLabel: 'Skip lesson', startLabel: 'Play the lesson', laterLabel: 'Not now', lesson: true,
      gateLine: L.gate || (L.level ? 'You reached level ' + L.level + '. I have a short lesson for it, whenever you are ready.' : 'A short word before you go again.'), scenes: L.scenes };
  }
  /* ---------------- training courses (courses.json) ----------------
     A course trains one skill that takes repetition: Learn it, Practice it
     (the player answers), Put it together, then a refresher after 2, 7 and
     21 days. Keys: 'course:<course>:<unit>' and 'course:<course>:refresher'. */
  var REFRESH = [2, 7, 21];
  function ckey(c, u) { return 'gk-course:' + C.id + ':' + c + ':' + u; }
  function courseOf(k) { return CS.filter(function (c) { return c.key === k; })[0]; }
  function unitsDone(c) { return (c.units || []).filter(function (u) { return !!store(ckey(c.key, u.key)); }).length; }
  function refreshState(c) { try { return JSON.parse(store(ckey(c.key, 'refresh')) || 'null') || { n: 0, last: null }; } catch (e) { return { n: 0, last: null }; } }
  function dayNum(d) { return Math.floor(new Date(d + 'T12:00:00').getTime() / 864e5); }
  function today() { return new Date().toISOString().slice(0, 10); }
  function refreshDue(c) {
    var n = (c.units || []).length; if (!n || unitsDone(c) < n || !c.refresher) return null;
    var st = refreshState(c), last = st.last || store(ckey(c.key, c.units[n - 1].key)); if (!last) return null;
    var gap = REFRESH[Math.min(st.n, REFRESH.length - 1)], due = dayNum(last) + gap;
    return { due: due, ready: dayNum(today()) >= due, gap: gap };
  }
  function courseOpen(c) { return (+c.opensAt || 1) <= maxLevel(); }
  function nextUnitKey(c) {
    var d = refreshDue(c); if (d && d.ready) return 'course:' + c.key + ':refresher';
    var u = (c.units || []).filter(function (x) { return !store(ckey(c.key, x.key)); })[0];
    return 'course:' + c.key + ':' + (u ? u.key : (c.units[0] && c.units[0].key));
  }
  /* ---------------- how-to videos (a game's "videos" file) ----------------
     One short per skill, so a player can watch exactly the one they need, any
     time (Tristian, November 25, 2026: "a real resource all the time"). The
     game opens one with GameIntro.video(key), for example from a badge. A
     video the game has not unlocked yet stays shut: window.GameIntroVideoOpen. */
  function videoOf(k) { return VD.filter(function (v) { return v.key === k; })[0]; }
  function videoOpen(v) { try { return !window.GameIntroVideoOpen || window.GameIntroVideoOpen(v.key) !== false; } catch (e) { return true; } }
  function videoShort(key) {
    var v = videoOf(key.slice(6)); if (!v || !videoOpen(v)) return null;
    return { key: key, video: v, label: P(v.title), title: v.title, tag: (v.sub ? v.sub + '. ' : '') + 'A short how-to, about a minute.',
      eyebrow: 'how-to video', skipLabel: 'Close', startLabel: 'Play the video', laterLabel: 'Not now', lesson: true,
      gateLine: 'Here is how ' + P(v.title) + ' works, start to finish.', scenes: v.scenes };
  }
  function courseShort(key) {
    var p = key.split(':'), c = courseOf(p[1]); if (!c) return null;
    var refresher = p[2] === 'refresher', u = refresher ? c.refresher : (c.units || []).filter(function (x) { return x.key === p[2]; })[0]; if (!u) return null;
    var idx = (c.units || []).indexOf(u), n = (c.units || []).length;
    // A replay is a part already finished, or a refresher taken before it is due
    // (Tristian, November 29, 2026: "the ability to go back to previous lessons
    // and be able to redo them"). A replay never moves progress or the refresher
    // schedule; see courseDone.
    var due = refreshDue(c), replay = refresher ? !(due && due.ready) : !!store(ckey(c.key, u.key));
    return { key: key, course: c, unit: refresher ? 'refresher' : u.key, replay: replay, label: P(u.title), title: u.title,
      tag: P(c.title) + (refresher ? ', a refresher. A few questions to keep it sharp.' : ', part ' + (idx + 1) + ' of ' + n + '.'),
      eyebrow: 'training', skipLabel: replay ? 'Close' : 'Skip for now', startLabel: replay ? (refresher ? 'Practice it again' : 'Start it again') : refresher ? 'Start the refresher' : (idx === 0 ? 'Start the course' : 'Keep going'), laterLabel: 'Not now', lesson: true,
      gateLine: replay ? (refresher ? 'Here is the refresher on ' + P(c.title).toLowerCase() + ' again, for practice. Take it as often as you like.' : 'Back to part ' + (idx + 1) + ' of ' + n + '. Take it again at your own pace, as often as you like.') : refresher ? 'Time for a refresher on ' + P(c.title).toLowerCase() + '. It only takes a couple of minutes.' : (idx === 0 ? (c.why || 'This one takes practice. Let us build it together.') : 'Ready for part ' + (idx + 1) + '? Pick up right where you left off.'),
      scenes: u.scenes };
  }
  function courseDone(sh) {
    var c = sh.course; if (sh.replay) return;
    if (sh.unit === 'refresher') { var st = refreshState(c); st.n++; st.last = today(); store(ckey(c.key, 'refresh'), JSON.stringify(st)); }
    else store(ckey(c.key, sh.unit), today());
  }
  function practice(c) { // open one of the course's real rounds in the game itself
    if (!c || !c.practice || !c.practice.length || !window.GameIntroPractice) return;
    var k = ckey(c.key, 'pi'), i = (+store(k) || 0) % c.practice.length;
    for (var n = 0; n < c.practice.length; n++) { var id = c.practice[(i + n) % c.practice.length]; try { if (window.GameIntroPractice(id) !== false) { store(k, String(i + n + 1)); return; } } catch (e) {} }
  }
  function courseNudge() { // a course that just opened, or a refresher that came due: offered once, on the home screen
    if (/[?&]nointro\b/.test(location.search)) return;
    if (store(pendKey())) return;
    for (var i = 0; i < CS.length; i++) {
      var c = CS[i]; if (!courseOpen(c)) continue;
      var d = refreshDue(c);
      if (d && d.ready && store(ckey(c.key, 'nudged')) !== today()) { store(ckey(c.key, 'nudged'), today()); store(pendKey(), 'course:' + c.key + ':refresher'); return; }
      if (!unitsDone(c) && !store(ckey(c.key, 'offered'))) { store(ckey(c.key, 'offered'), today()); store(pendKey(), 'course:' + c.key + ':' + c.units[0].key); return; }
    }
  }
  function otherDialog() { return [].some.call(document.querySelectorAll('[role="dialog"][aria-modal="true"]:not([hidden])'), function (d) { return !d.classList.contains('ix') && d.getClientRects().length; }); }
  var quietUntil = 0; // after a splash: 2.5 seconds for the door to open and the game's welcome card to arrive
  addEventListener('gk-splash-done', function () { quietUntil = Date.now() + 2500; });
  function splashUp() { return document.documentElement.getAttribute('data-splash') === '1' && !window.__gkSplashDone; }
  function play(key) {
    if (!C) return load().then(function () { play(key); });
    if (splashUp() || Date.now() < quietUntil) { setTimeout(function () { play(key); }, 400); return; } // a page's splash lifts first, then the door and the game's own welcome, then the lesson
    if (otherDialog()) { var tries = 0; (function later() { if (otherDialog() && ++tries < 240) return setTimeout(later, 500); play(key); })(); return; } // never on top of the game's own dialog (its welcome card): wait for it to close
    if (root) return;
    SH = short(key); if (!SH) return;
    SH.solved = {}; SH.tries = {}; SH.firstTry = 0;
    lastFocus = document.activeElement;
    voiceOn = store('gk-intro-voice') !== '0';
    build(); paintVoice(); paintMusic(); hush(true);
    document.documentElement.style.overflow = 'hidden';
    playing = false; paintPlay();
    requestAnimationFrame(function () { root.classList.add('show'); });
    go(0);
  }
  function open(auto) { play('intro'); }
  function finished() { return SH && cur >= SH.scenes.length - 1 && Object.keys(SH.scenes).every(function (i) { return SH.scenes[i].kind !== 'quiz' || SH.solved[i]; }); } // a unit counts once its last part is reached and every question answered
  function closeNow() {
    if (!root) return;
    token++; clearTimeout(timer); if (audio) { audio.pause(); audio.src = ''; }
    playing = false; sndClose(false); if (bedEl) { try { bedEl.pause(); } catch (e) {} bedEl = null; } hush(false);
    var r = root; root = null; r.classList.remove('show');
    setTimeout(function () { r.remove(); }, RMO ? 0 : 360);
    document.documentElement.style.overflow = '';
  }
  function close() {
    if (!root) return;
    var today = new Date().toISOString().slice(0, 10);
    if (SH && SH.key === 'intro') store(seenKey(), today); else if (SH && SH.course) { if (finished()) courseDone(SH); } else if (SH && SH.video) store('gk-video:' + C.id + ':' + SH.video.key, today); else if (SH) store(lessonKey(SH.key), today);
    closeNow();
    if (lastFocus && lastFocus.focus) try { lastFocus.focus(); } catch (e) {}
    if (C.onDone && typeof window[C.onDone] === 'function') window[C.onDone]();
  }

  /* ---------------- the coach along the way: level lessons ----------------
     A game tells the engine when its Climb moves: GameIntro.levelChange(level, +1 | -1).
     The new level's lesson (or, after a step down, the reset pep talk) waits
     until the player is back on the home screen, then opens on its start card.
     Every lesson is kept on the Coach shelf once its level is reached. */
  function lessonKey(k) { return 'gk-lesson:' + C.id + ':' + k; }
  function maxKey() { return 'gk-maxlevel:' + C.id; }
  function levelNow() { try { return window.GameIntroLevel ? +window.GameIntroLevel() || 0 : 0; } catch (e) { return 0; } }
  function maxLevel() { var m = Math.max(+store(maxKey()) || 1, levelNow() || 1); store(maxKey(), String(m)); return m; }
  function pendKey() { return 'gk-lesson-pending:' + C.id; }
  function levelChange(n, dir) {
    if (!C) return load().then(function () { levelChange(n, dir); });
    n = +n || 0; if (n) store(maxKey(), String(Math.max(+store(maxKey()) || 1, n)));
    var key = dir > 0 ? 'level-' + n : 'step-down';
    if (!short(key)) return;
    if (dir > 0 && store(lessonKey(key))) return;                                     // each level lesson opens by itself once
    if (dir < 0 && store(lessonKey(key)) === new Date().toISOString().slice(0, 10)) return; // the reset, at most once a day
    store(pendKey(), key);
  }
  function homeShowing() {
    var els = document.querySelectorAll(C.home || '#home');
    for (var i = 0; i < els.length; i++) if (!els[i].hidden && els[i].offsetParent !== null) return true;
    return false;
  }
  setInterval(function () {
    if (!C || root || shelf || splashUp() || Date.now() < quietUntil) return;
    if (homeShowing() && (store(seenKey()) || returning())) courseNudge();
    var k = store(pendKey()); if (!k || !homeShowing()) return;
    if (document.querySelector('[role="dialog"][aria-modal="true"]:not([hidden])')) return; // the game's own dialog first
    try { localStorage.removeItem(pendKey()); } catch (e) {}
    play(k);
  }, 800);

  /* every part of an open course, so a finished part can be taken again. A
     part opens once the parts before it are done; the refresher opens once
     the whole course is, and before it is due it is practice only. */
  function partsRow(c) {
    var n = c.units.length, all = unitsDone(c) >= n, ready = true;
    var parts = c.units.map(function (u, i) {
      var done = !!store(ckey(c.key, u.key)), open = done || ready; if (!done) ready = false;
      var state = done ? 'Do it again' : open ? 'Start' : 'Locked until part ' + i + ' is done';
      var name = P(u.title).replace(/^(unit|part)\s*\d+\s*[:.]\s*/i, ''); // the button already says Part N
      return '<button type="button" class="ix-part' + (done ? ' done' : open ? ' next' : ' locked') + '"' + (open ? ' data-sh="play" data-key="' + E('course:' + c.key + ':' + u.key) + '"' : ' disabled') +
        ' aria-label="' + E('Part ' + (i + 1) + ', ' + name + '. ' + state) + '"><span class="pt"><b>Part ' + (i + 1) + '</b><span>' + E(name) + '</span></span><small>' + E(state) + '</small></button>';
    });
    if (c.refresher) parts.push('<button type="button" class="ix-part' + (all ? ' done' : ' locked') + '"' + (all ? ' data-sh="play" data-key="' + E('course:' + c.key + ':refresher') + '"' : ' disabled') +
      ' aria-label="' + E('Refresher. ' + (all ? 'Practice now' : 'Locked until every part is done')) + '"><span class="pt"><b>Refresher</b><span>A few quick questions</span></span><small>' + E(all ? 'Practice now' : 'Locked until every part is done') + '</small></button>');
    return '<div class="ix-parts" role="group" aria-label="' + E('Parts of ' + P(c.title)) + '">' + parts.join('') + '</div>';
  }
  /* the Coach shelf: the intro and every lesson unlocked so far */
  var shelf = null;
  function openShelf() {
    if (!C) return load().then(openShelf);
    if (root || shelf) return;
    lastFocus = document.activeElement;
    var max = maxLevel();
    var items = [{ key: 'intro', title: 'Welcome intro', sub: 'How the game works, and level 1', open: true, seen: !!store(seenKey()) }].concat(LS.map(function (L) {
      var open = L.level ? L.level <= max : (L.announce || !!store(lessonKey(L.key)));
      return { key: L.key, title: P(L.title), sub: L.level ? (open ? 'Level ' + L.level + ' lesson' : 'Opens when you reach level ' + L.level) : L.announce ? 'A short lesson on a new call' : (open ? 'A reset after a hard round' : 'Opens if you ever step down a level'), open: open, seen: !!store(lessonKey(L.key)) };
    }));
    shelf = document.createElement('div');
    shelf.className = 'ix ix-shelfwrap' + (C.big ? ' big' : '');
    shelf.setAttribute('role', 'dialog'); shelf.setAttribute('aria-modal', 'true'); shelf.setAttribute('aria-label', 'Your coach');
    var th = C.theme || {};
    [['pri', th.primary], ['t-pri-ink', th.primaryInk], ['t-pri-deep', th.primaryDeep], ['acc', th.accent], ['acc-ink', th.accentInk], ['deep', th.deep], ['display', th.display]].forEach(function (p) { if (p[1]) shelf.style.setProperty('--ix-' + p[0], p[1]); });
    var courseRows = CS.map(function (c) {
      var open = courseOpen(c), n = c.units.length, done = unitsDone(c), d = refreshDue(c), status;
      if (!open) status = 'Opens at level ' + (+c.opensAt || 1);
      else if (d && d.ready) status = 'Refresher ready';
      else if (done < n) status = done ? 'Part ' + (done + 1) + ' of ' + n + ' next' : 'Learn it, practice it, put it together, then refreshers';
      else status = 'Done. Next refresher ' + new Date((d ? d.due : dayNum(today())) * 864e5).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      var dots = c.units.map(function (u) { return '<i class="' + (store(ckey(c.key, u.key)) ? 'on' : '') + '"></i>'; }).join('');
      return '<li><button type="button" class="ix-lessonbtn ix-course' + (open ? '' : ' locked') + (d && d.ready ? ' due' : '') + '"' + (open ? ' data-sh="play" data-key="' + E(nextUnitKey(c)) + '"' : ' disabled') + '>' +
        '<span class="t"><b>' + E(P(c.title)) + '</b><small>' + E(c.why || '') + '</small><span class="ix-cprog"><span class="dots">' + dots + '</span>' + E(status) + '</span></span>' +
        '<span class="go" aria-hidden="true">' + (open ? I_PLAY : '') + '</span></button>' + (open ? partsRow(c) : '') + '</li>';
    }).join('');
    shelf.innerHTML = '<div class="ix-shelf"><div class="ix-shelfhead">' + face(C.host, 'sm') + '<div><span class="ix-role">' + E(P(C.title)) + '</span><h2>Your coach</h2></div>' +
      '<button type="button" class="ix-chip" data-sh="close">Close</button></div>' +
      (CS.length ? '<h3 class="ix-shelfsec">Training courses</h3><p class="ix-shelflede">The skills that take practice. Each course has a few parts, then refreshers that come back to keep it sharp.</p><ol class="ix-shelflist">' + courseRows + '</ol><h3 class="ix-shelfsec">Level lessons</h3>' : '') +
      '<p class="ix-shelflede">Short lessons for every level. Watch one again any time.</p><ol class="ix-shelflist">' +
      items.map(function (it, n) {
        return '<li><button type="button" class="ix-lessonbtn' + (it.open ? '' : ' locked') + '"' + (it.open ? ' data-sh="play" data-key="' + E(it.key) + '"' : ' disabled') + '>' +
          '<span class="n">' + (it.open ? (n === 0 ? 1 : (LS[n - 1] && LS[n - 1].level) || '') : '') + '</span><span class="t"><b>' + E(it.title) + '</b><small>' + E(it.sub) + '</small></span>' +
          '<span class="go" aria-hidden="true">' + (it.open ? I_PLAY : '') + '</span></button></li>';
      }).join('') + '</ol>' +
      (VD.length ? '<h3 class="ix-shelfsec">How-to videos</h3><p class="ix-shelflede">One short video for each skill. Watch the one you need, as often as you like.</p><ol class="ix-shelflist">' +
        VD.map(function (v) {
          var open = videoOpen(v);
          return '<li><button type="button" class="ix-lessonbtn' + (open ? '' : ' locked') + '"' + (open ? ' data-sh="play" data-key="video:' + E(v.key) + '"' : ' disabled') + '>' +
            '<span class="t"><b>' + E(P(v.title)) + '</b><small>' + E(open ? (v.sub || '') : 'Opens with the Power User bonus') + (store('gk-video:' + C.id + ':' + v.key) ? ' &middot; watched' : '') + '</small></span>' +
            '<span class="go" aria-hidden="true">' + (open ? I_PLAY : '') + '</span></button></li>';
        }).join('') + '</ol>' : '') +
      '</div>';
    document.body.appendChild(shelf);
    document.documentElement.style.overflow = 'hidden';
    requestAnimationFrame(function () { shelf.classList.add('show'); });
    shelf.addEventListener('click', function (e) {
      var b = e.target.closest('[data-sh]'); if (b) { var a = b.getAttribute('data-sh'), k = b.getAttribute('data-key'); closeShelf(a !== 'play'); if (a === 'play') setTimeout(function () { play(k); }, 60); return; }
      if (e.target === shelf) closeShelf(true);
    });
    shelf.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); closeShelf(true); } });
    var first = shelf.querySelector('[data-sh="play"]'); if (first) first.focus({ preventScroll: true });
  }
  function closeShelf(refocus) {
    if (!shelf) return; var r = shelf; shelf = null; r.classList.remove('show');
    setTimeout(function () { r.remove(); }, RMO ? 0 : 300);
    document.documentElement.style.overflow = '';
    if (refocus && lastFocus && lastFocus.focus) try { lastFocus.focus(); } catch (e) {}
  }

  /* ---------------- boot ---------------- */
  var loading = null;
  function load() {
    if (loading) return loading;
    loading = fetch(SRC, { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (j) {
      C = j;
      if (C.editionFrom) { try { ED = C.editionFrom.split('.').reduce(function (o, k) { return o[k]; }, window) || ''; } catch (e) { ED = ''; } }
      C.voiceBase = C.voiceBase || SRC.replace(/[^/]*$/, '') + 'intro/voice/';
      var lessons = fetch(SRC.replace(/[^/]*$/, '') + 'lessons.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }).then(function (L) {
        if (!L) return;
        LS = (L.lessons || []).filter(function (x) { return x && x.key && x.scenes && x.scenes.length; });
        Object.keys(L.cast || {}).forEach(function (k) { C.cast[k] = L.cast[k]; });
        if (L.vars) { C.vars = C.vars || {}; Object.keys(L.vars).forEach(function (ed) { C.vars[ed] = C.vars[ed] || {}; Object.keys(L.vars[ed]).forEach(function (k) { C.vars[ed][k] = L.vars[ed][k]; }); }); }
      });
      var courses = fetch(SRC.replace(/[^/]*$/, '') + 'courses.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }).then(function (K) {
        if (!K) return;
        CS = (K.courses || []).filter(function (c) { return c && c.key && c.units && c.units.length; });
        Object.keys(K.cast || {}).forEach(function (k) { C.cast[k] = K.cast[k]; });
        if (K.vars) { C.vars = C.vars || {}; Object.keys(K.vars).forEach(function (ed) { C.vars[ed] = C.vars[ed] || {}; Object.keys(K.vars[ed]).forEach(function (k) { C.vars[ed][k] = K.vars[ed][k]; }); }); }
      });
      var videos = !C.videos ? null : fetch(C.videos.replace('{edition}', ED || ''), { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }).then(function (Vj) {
        if (!Vj) return; VD = (Vj.videos || []).filter(function (v) { return v && v.key && v.scenes && v.scenes.length; });
      });
      var voice = fetch(C.voiceBase + 'voice.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; }).then(function (v) { VO = v || {}; });
      return Promise.all([lessons, courses, videos, voice]);
    });
    return loading;
  }
  function mountButton() {
    var b = C.button; if (!b || !(b.before || b.append)) return;
    var tries = 0;
    (function look() {
      var t = document.querySelector(b.before || b.append);
      if (!t) { if (++tries < 40) setTimeout(look, 150); return; }
      if (document.querySelector('[data-gk-intro]')) return;
      var btn = document.createElement('button');
      btn.type = 'button'; btn.className = b.className || (b.append ? 'gk-chip' : t.className); btn.setAttribute('data-gk-intro', '');
      btn.textContent = b.label || 'Coach'; btn.setAttribute('aria-label', 'Your coach: the intro and the level lessons');
      btn.addEventListener('click', function () { LS.length ? openShelf() : open(false); });
      if (b.append) t.appendChild(btn); else t.parentNode.insertBefore(btn, t);
    })();
  }
  function returning() { // a player already on the Climb keeps playing; the Coach button is there for them
    var r = C.returning; if (!r || !r.prefix) return false;
    try { for (var i = 0; i < localStorage.length; i++) { var key = localStorage.key(i); if (key && key.indexOf(r.prefix) === 0 && (r.ignore || []).indexOf(key) < 0) return true; } } catch (e) {}
    return false;
  }
  function autoOpen() {
    if (store(seenKey()) || returning()) return;
    if (/[?&]nointro\b/.test(location.search)) return;
    var waited = 0;
    (function wait() {
      if (C.waitGone && document.querySelector(C.waitGone) && waited < 8000) { waited += 200; return setTimeout(wait, 200); }
      setTimeout(function () { open(true); }, C.delay || 500);
    })();
  }
  window.GameIntro = {
    open: function () { open(false); },
    lesson: function (key) { play(key); },
    video: function (key) { if (!C) return load().then(function () { play('video:' + key); }); play('video:' + key); },
    videos: function () { return (VD || []).map(function (v) { return { key: v.key, title: P(v.title), sub: v.sub || '', open: videoOpen(v), watched: !!store('gk-video:' + C.id + ':' + v.key) }; }); },
    shelf: function () { openShelf(); },
    levelChange: function (n, dir) { levelChange(n, dir); }
  };
  function boot() {
    load().then(function () {
      mountButton(); maxLevel();
      // a lesson marked "announce" (a new call or feature) waits for a player who is already playing, once
      if ((store(seenKey()) || returning()) && !store(pendKey())) LS.forEach(function (L) { if (L.announce && !store(lessonKey(L.key)) && !store(pendKey())) store(pendKey(), L.key); });
      var m = location.search.match(/[?&]lesson=([\w:-]+)/);
      if (m) play(m[1]); else if (/[?&]coach\b/.test(location.search)) openShelf(); else if (/[?&]intro\b/.test(location.search)) open(false); else autoOpen();
    }).catch(function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
