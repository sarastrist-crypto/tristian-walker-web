/* =========================================================================
   Shortcut Climb, the basics layer (Tristian, November 27, 2026). The other
   guides assume a person can already use the device. This one starts lower:
   turning it on, turning it off, the buttons, the screen, the mouse. One
   device per guide, never blended (his rule of November 25, 2026).

   The page sets window.BASICS = { device, model, lessons: [...] } and loads
   this file. Each lesson is a short run of steps shown ONE at a time: a
   drawing of the device with the right button lit, a sentence or two to read,
   and two answers: "It worked" moves on, "I'm stuck" offers the next simplest
   thing. Any field can differ by model ({ faceid: '...', home: '...' }).

   Step fields
     say      the instruction, in whole sentences
     art      { s: screen, hl: [parts lit], g: gesture, label: 'Name the lit part' }
     stuck    the next simplest thing to try
     orb      { v: 'spotlight' | 'annotate', on: part, t: 'the line the orb adds' }
              Only on steps where the orb has something to point at. It is
              declared here, beside the words, and drawn by orb-moment.js.
   Every step names its sources (ids in /play/basics/sources.json), and
   the page shows each source with the date it was read.
   ========================================================================= */
(function () {
  'use strict';
  var B = window.BASICS || { device: 'none', lessons: [] };
  var app = document.getElementById('bx-app');
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var KEY = 'shortcut-basics:' + B.device;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function em(s) { return esc(s).replace(/\*([^*]+)\*/g, '<em>$1</em>'); }
  function store(v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(KEY) || '{}'); localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { return {}; } return v; }

  /* ---------------- which model ---------------- */
  var M = B.model || null;
  function model() { if (!M) return ''; var s = store(); return s.model && M.options.some(function (o) { return o.id === s.model; }) ? s.model : M.options[0].id; }
  function chosen() { return !!(M && store().model); }
  function setModel(id) { var s = store(); s.model = id; store(s); }
  function v(x) { // a field that differs by model
    if (x && typeof x === 'object' && !Array.isArray(x)) { var m = model(); if (m && m in x) return x[m]; if ('all' in x) return x.all; }
    return x;
  }
  function modelName() { if (!M) return ''; var m = model(), o = M.options.filter(function (p) { return p.id === m; })[0]; return o ? o.label : ''; }

  /* ---------------- jewel-tile glyphs: white stroke, one gold shape ---------------- */
  var Y = '#FFD36E', W = 'stroke="#FFFBF4" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round"';
  var ICON = {
    which: '<rect x="4" y="3" width="7" height="13" rx="1.8" ' + W + '/><rect x="13" y="3" width="7" height="13" rx="1.8" ' + W + '/><circle cx="16.5" cy="13.2" r="1.3" fill="' + Y + '"/><path d="M7.5 19.5h9" ' + W + '/>',
    power: '<path d="M12 3.5v8" stroke="' + Y + '" stroke-width="2.6" stroke-linecap="round"/><path d="M7.2 6.8a7 7 0 1 0 9.6 0" ' + W + '/>',
    off: '<path d="M7.2 6.8a7 7 0 1 0 9.6 0" ' + W + '/><path d="M12 3.5v8" ' + W + '/><rect x="9" y="15" width="6" height="3.2" rx="1.6" fill="' + Y + '"/>',
    restart: '<path d="M18.5 12a6.5 6.5 0 1 1-2-4.7" ' + W + '/><path d="M17.5 3.8v4.4h-4.4" ' + W + '/><circle cx="12" cy="12" r="2.2" fill="' + Y + '"/>',
    wake: '<rect x="7" y="3" width="10" height="18" rx="2.4" ' + W + '/><path d="M19.5 8.5v4" ' + W + '/><circle cx="12" cy="10" r="2.6" fill="' + Y + '"/>',
    unlock: '<rect x="5" y="10.5" width="14" height="10" rx="2" ' + W + '/><path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 6.8-1.2" ' + W + '/><circle cx="12" cy="15.5" r="1.9" fill="' + Y + '"/>',
    battery: '<rect x="3" y="7.5" width="16" height="9" rx="2" ' + W + '/><path d="M21 10.5v3" ' + W + '/><path d="M11.6 8.8L8.8 12.4h3l-1.2 3 3.2-4h-3z" fill="' + Y + '"/>',
    volume: '<path d="M4 9.5h3.5l4.5-4v13l-4.5-4H4z" ' + W + '/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" ' + W + '/><path d="M4 9.5h3.5v5H4z" fill="' + Y + '"/>',
    home: '<path d="M4 11.5L12 4.5l8 7" ' + W + '/><path d="M6.5 10v9.5h11V10" ' + W + '/><rect x="10" y="13.5" width="4" height="6" rx="1" fill="' + Y + '"/>',
    apps: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.8" ' + W + '/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.8" fill="' + Y + '"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.8" ' + W + '/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.8" ' + W + '/>',
    controls: '<path d="M5 7h14M5 12h14M5 17h14" ' + W + '/><circle cx="9" cy="7" r="2" fill="' + Y + '"/><circle cx="15" cy="12" r="2" ' + W + ' fill="#BF4E2C"/><circle cx="8" cy="17" r="2" ' + W + ' fill="#BF4E2C"/>',
    call: '<path d="M6.5 3.8h3l1.5 4-2 1.3a10 10 0 0 0 5.9 5.9l1.3-2 4 1.5v3a2 2 0 0 1-2.2 2A15.5 15.5 0 0 1 4.5 6a2 2 0 0 1 2-2.2z" ' + W + '/><circle cx="17.5" cy="6.5" r="2.4" fill="' + Y + '"/>',
    text: '<path d="M3.5 19L8.5 5.5h1.5l5 13.5M5.4 14.5h7.7" ' + W + '/><path d="M18 4.5l3.2 4.3h-6.4z" fill="' + Y + '"/><path d="M18 9v6.5" ' + W + '/>',
    frozen: '<rect x="6" y="3" width="12" height="18" rx="2.6" ' + W + '/><path d="M9 9.5l6 5M15 9.5l-6 5" stroke="' + Y + '" stroke-width="2.4" stroke-linecap="round"/>',
    keyboard: '<rect x="2.5" y="6.5" width="19" height="11" rx="2" ' + W + '/><path d="M6 10h.5M9 10h.5M12 10h.5M15 10h.5M18 10h.5" ' + W + '/><rect x="7.5" y="13" width="9" height="2.2" rx="1.1" fill="' + Y + '"/>',
    rotate: '<rect x="6.5" y="4" width="8" height="13" rx="1.8" ' + W + '/><path d="M17 8.5a6 6 0 0 1 1 7.5M18.8 16.5l-.7-.6.9-1" ' + W + '/><rect x="7.5" y="16" width="11" height="4.5" rx="1.4" fill="' + Y + '"/>',
    signin: '<circle cx="12" cy="8" r="3.6" ' + W + '/><path d="M5 19.5a7 7 0 0 1 14 0" ' + W + '/><rect x="9" y="12.6" width="6" height="2.6" rx="1.3" fill="' + Y + '"/>',
    mouse: '<rect x="7" y="3.5" width="10" height="17" rx="5" ' + W + '/><path d="M12 3.5V10M7 10h10" ' + W + '/><path d="M7.6 9.4V8a4.4 4.4 0 0 1 3.8-4.4V9.4z" fill="' + Y + '"/>',
    start: '<rect x="4" y="4" width="7" height="7" rx="1" fill="' + Y + '"/><rect x="13" y="4" width="7" height="7" rx="1" ' + W + '/><rect x="4" y="13" width="7" height="7" rx="1" ' + W + '/><rect x="13" y="13" width="7" height="7" rx="1" ' + W + '/>',
    window: '<rect x="3" y="5" width="18" height="14" rx="2" ' + W + '/><path d="M3 9h18" ' + W + '/><path d="M15 6.8h1.4M17.8 6.8h1.4" ' + W + '/><rect x="6" y="11.5" width="7" height="5" rx="1" fill="' + Y + '"/>',
    wifi: '<path d="M3.5 9.5a12 12 0 0 1 17 0M6.5 12.6a7.8 7.8 0 0 1 11 0M9.4 15.5a3.6 3.6 0 0 1 5.2 0" ' + W + '/><circle cx="12" cy="18.5" r="1.9" fill="' + Y + '"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 1 0-5.7-5.7l-1 1" ' + W + '/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" stroke="' + Y + '" stroke-width="2.2" fill="none" stroke-linecap="round"/>',
    help: '<circle cx="12" cy="12" r="8.5" ' + W + '/><path d="M9.6 9.5a2.5 2.5 0 1 1 3.4 2.3c-.7.3-1 .8-1 1.5v.6" ' + W + '/><circle cx="12" cy="17" r="1.4" fill="' + Y + '"/>'
  };
  /* Tile family by what the lesson is about (brand/tokens/tiles.css): azure the
     device itself, cobalt getting around, ocean settings, locks and fixes, ember
     calls and help from a person. */
  var FAM = { which: 'azure', rotate: 'cobalt', power: 'azure', off: 'azure', restart: 'ocean', wake: 'ocean', unlock: 'ocean', battery: 'azure', volume: 'azure', home: 'cobalt', apps: 'azure', controls: 'ocean', call: 'ember', text: 'ocean', frozen: 'ocean', keyboard: 'azure', signin: 'ocean', mouse: 'azure', start: 'cobalt', window: 'cobalt', wifi: 'ocean', link: 'cobalt', help: 'ember' };
  function tile(name) { return '<span class="tile tf-' + (FAM[name] || 'azure') + '" aria-hidden="true"><svg viewBox="0 0 24 24">' + (ICON[name] || ICON.apps) + '</svg></span>'; }

  /* =====================================================================
     The drawings. Each device is plain SVG with every button marked
     data-part, so a step can light it. Screens are drawn inside the glass.
     ===================================================================== */
  var APPC = ['#BF4E2C', '#17A398', '#FFD36E', '#C8432F', '#7A5AE0', '#883820', '#D36544', '#E58A2B', '#3F8F4A', '#D94F8C', '#2B211A', '#D46746'];
  function appGrid(x, y, w, cols, rows, size, gap) {
    var o = '', k = 0;
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
      var cx = x + c * (size + gap) + (w - cols * size - (cols - 1) * gap) / 2;
      o += '<rect x="' + cx.toFixed(1) + '" y="' + (y + r * (size + gap + 8)).toFixed(1) + '" width="' + size + '" height="' + size + '" rx="' + (size * .24).toFixed(1) + '" fill="' + APPC[k++ % APPC.length] + '"/>';
    }
    return o;
  }
  function slider(x, y, w) { // "slide to power off"
    return '<g data-part="slider"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="40" rx="20" fill="rgba(255, 255, 255,.22)"/>' +
      '<text x="' + (x + w / 2 + 14) + '" y="' + (y + 25) + '" text-anchor="middle" class="bx-scrtext bx-slidetext" font-size="13">slide to power off</text>' +
      '<g class="bx-knob" data-travel="' + (w - 40) + '"><circle cx="' + (x + 20) + '" cy="' + (y + 20) + '" r="16" fill="#FFFBF4"/><path d="M' + (x + 20) + ' ' + (y + 11) + 'v9" stroke="#C8432F" stroke-width="3" stroke-linecap="round"/><path d="M' + (x + 14) + ' ' + (y + 15) + 'a8 8 0 1 0 12 0" stroke="#C8432F" stroke-width="3" fill="none" stroke-linecap="round"/></g></g>';
  }
  function statusBar(x, y, w, charging) {
    return '<text x="' + (x + 14) + '" y="' + (y + 16) + '" class="bx-scrtext" font-size="12" font-weight="700">9:41</text>' +
      '<g data-part="battery"><rect x="' + (x + w - 40) + '" y="' + (y + 6) + '" width="24" height="12" rx="3" fill="none" stroke="#FFFBF4" stroke-width="1.6"/><rect x="' + (x + w - 38) + '" y="' + (y + 8) + '" width="14" height="8" rx="1.5" class="bx-bfill" fill="' + (charging ? '#4CD964' : '#FFFBF4') + '"/><rect x="' + (x + w - 15) + '" y="' + (y + 10) + '" width="2" height="4" rx="1" fill="#FFFBF4"/>' +
      (charging ? '<path class="bx-bolt" d="M' + (x + w - 27) + ' ' + (y + 7) + 'l-4 6h3.5l-1.5 4.5 5-6.5h-3.5z" fill="#2B211A"/>' : '') + '</g>';
  }
  /* A screen: draws inside a box. Returns SVG for scene s. kind: phone | pad */
  function screen(s, X, Y0, Wd, Ht, kind) {
    var cx = X + Wd / 2, bg = 'url(#bxWall)', o = '';
    function bgRect(fill) { return '<rect x="' + X + '" y="' + Y0 + '" width="' + Wd + '" height="' + Ht + '" fill="' + fill + '"/>'; }
    var pad = kind === 'pad';
    switch (s) {
      case 'off': return bgRect('#0A0807');
      case 'logo': return bgRect('#0A0807') + '<circle cx="' + cx + '" cy="' + (Y0 + Ht / 2 - 10) + '" r="16" fill="#FFFBF4" opacity=".92"/><circle cx="' + cx + '" cy="' + (Y0 + Ht / 2 - 10) + '" r="26" fill="none" stroke="#FFFBF4" stroke-opacity=".25" stroke-width="2"/>' +
        '<text x="' + cx + '" y="' + (Y0 + Ht / 2 + 34) + '" text-anchor="middle" class="bx-scrtext" font-size="12" opacity=".8">The Apple logo appears</text>';
      case 'slider': return bgRect('#3A3028') + slider(X + 14, Y0 + 44, Wd - 28) +
        '<text x="' + cx + '" y="' + (Y0 + Ht - 30) + '" text-anchor="middle" class="bx-scrtext" font-size="12" opacity=".75">Cancel</text>' +
        '<rect class="bx-dim" x="' + X + '" y="' + Y0 + '" width="' + Wd + '" height="' + Ht + '" fill="#0A0807" opacity="0"/>';
      case 'lock': case 'passcode': case 'locked':
        o = bgRect(bg) + statusBar(X, Y0 + (pad ? 2 : 14), Wd) +
          '<g data-part="lockicon"><rect x="' + (cx - 7) + '" y="' + (Y0 + 40) + '" width="14" height="11" rx="2.5" fill="#FFFBF4"/><path d="M' + (cx - 4) + ' ' + (Y0 + 40) + 'v-3a4 4 0 0 1 8 0' + (s === 'lock' ? 'v3' : '') + '" stroke="#FFFBF4" stroke-width="2" fill="none"/></g>' +
          '<text x="' + cx + '" y="' + (Y0 + 102) + '" text-anchor="middle" class="bx-scrtext" font-size="' + (pad ? 44 : 50) + '" font-weight="700">9:41</text>' +
          '<text x="' + cx + '" y="' + (Y0 + 126) + '" text-anchor="middle" class="bx-scrtext" font-size="12">Friday, November 27</text>';
        if (s === 'passcode') {
          o = bgRect('#382E27') + '<text x="' + cx + '" y="' + (Y0 + 56) + '" text-anchor="middle" class="bx-scrtext" font-size="13">Enter Passcode</text>';
          for (var d = 0; d < 6; d++) o += '<circle class="bx-pdot" cx="' + (cx - 40 + d * 16) + '" cy="' + (Y0 + 78) + '" r="4.5" fill="none" stroke="#FFFBF4" stroke-width="1.5"/>';
          var ks = pad ? 44 : 38;
          o += '<g data-part="keypad">';
          for (var r = 0; r < 4; r++) for (var c = 0; c < 3; c++) { if (r === 3 && c !== 1) continue; o += '<circle cx="' + (cx + (c - 1) * (ks + 14)) + '" cy="' + (Y0 + 126 + r * (ks + 10)) + '" r="' + ks / 2 + '" fill="rgba(255, 255, 255,.2)"/><text x="' + (cx + (c - 1) * (ks + 14)) + '" y="' + (Y0 + 132 + r * (ks + 10)) + '" text-anchor="middle" class="bx-scrtext" font-size="17">' + (r === 3 ? 0 : r * 3 + c + 1) + '</text>'; }
          o += '</g>';
        }
        return o;
      case 'home': case 'dock':
        o = bgRect(bg) + statusBar(X, Y0 + (pad ? 2 : 14), Wd);
        if (pad) {
          o += '<g data-part="apps">' + appGrid(X + 10, Y0 + 40, Wd - 20, 5, 4, 34, 16) + '</g>' +
            '<g data-part="dock"><rect x="' + (X + 24) + '" y="' + (Y0 + Ht - 62) + '" width="' + (Wd - 48) + '" height="50" rx="16" fill="rgba(255, 255, 255,.32)"/>' + appGrid(X + 24, Y0 + Ht - 54, Wd - 48, 5, 1, 34, 10) + '</g>';
        } else {
          o += '<g data-part="apps">' + appGrid(X + 8, Y0 + 52, Wd - 16, 4, 5, 34, 13) + '</g>' +
            '<g data-part="dock"><rect x="' + (X + 10) + '" y="' + (Y0 + Ht - 70) + '" width="' + (Wd - 20) + '" height="52" rx="18" fill="rgba(255, 255, 255,.28)"/>' + appGrid(X + 10, Y0 + Ht - 61, Wd - 20, 4, 1, 34, 10) + '</g>';
        }
        if (s === 'dock') o = o.replace('data-part="apps"', 'data-part="apps" opacity=".45"');
        return o;
      case 'app': case 'switcher':
        if (s === 'app') return bgRect('#F8F6F2') + '<rect x="' + X + '" y="' + Y0 + '" width="' + Wd + '" height="' + (pad ? 40 : 56) + '" fill="#F4ECE0"/>' +
          '<text x="' + (X + 16) + '" y="' + (Y0 + (pad ? 26 : 44)) + '" class="bx-dark" font-size="15" font-weight="800">Notes</text>' +
          [0, 1, 2, 3, 4, 5].map(function (i) { return '<rect x="' + (X + 16) + '" y="' + (Y0 + (pad ? 60 : 80) + i * 22) + '" width="' + (Wd - 32 - (i % 3) * 22) + '" height="8" rx="4" fill="#DFD4C4"/>'; }).join('');
        o = bgRect('#524339');
        [-1, 0, 1].forEach(function (i) {
          var w = Wd * .56, h = Ht * .56, x = cx - w / 2 + i * (w + 12), y = Y0 + Ht * .2;
          o += '<g' + (i === 0 ? ' data-part="card"' : '') + '><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="14" fill="' + ['#F0E6D7', '#F8F6F2', '#FFF4D6'][i + 1] + '"/>' +
            '<rect x="' + (x + 10) + '" y="' + (y + 14) + '" width="' + (w * .5) + '" height="8" rx="4" fill="#C4B6A9"/></g>';
        });
        return o;
      case 'cc':
        o = bgRect('#312822') + '<g opacity=".95">';
        var g = pad ? 54 : 38, gx = X + (pad ? 40 : 14), gy = Y0 + (pad ? 40 : 62);
        o += '<g data-part="wifi"><rect x="' + gx + '" y="' + gy + '" width="' + g + '" height="' + g + '" rx="14" fill="#BF4E2C"/><path d="M' + (gx + 13) + ' ' + (gy + 23) + 'a17 17 0 0 1 24 0M' + (gx + 17) + ' ' + (gy + 28) + 'a11 11 0 0 1 16 0" stroke="#FFFBF4" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="' + (gx + g / 2) + '" cy="' + (gy + 35) + '" r="3" fill="#FFFBF4"/></g>';
        o += '<rect x="' + (gx + g + 10) + '" y="' + gy + '" width="' + g + '" height="' + g + '" rx="14" fill="rgba(255, 255, 255,.22)"/>';
        o += '<g data-part="rotlock"><rect x="' + gx + '" y="' + (gy + g + 10) + '" width="' + g + '" height="' + g + '" rx="14" fill="rgba(255, 255, 255,.22)"/><path d="M' + (gx + 16) + ' ' + (gy + g + 40) + 'a11 11 0 1 1 6 6" stroke="#FFFBF4" stroke-width="2.6" fill="none" stroke-linecap="round"/><rect x="' + (gx + 21) + ' " y="' + (gy + g + 28) + '" width="10" height="9" rx="2" fill="#FFFBF4"/></g>';
        o += '<rect x="' + (gx + g + 10) + '" y="' + (gy + g + 10) + '" width="' + g + '" height="' + g + '" rx="14" fill="rgba(255, 255, 255,.22)"/>';
        var sx = gx + 2 * g + (pad ? 24 : 14), sh = 2 * g + 10, sw2 = pad ? g * .8 : 18, sgap = pad ? 10 : 8;
        o += '<g data-part="brightness"><rect x="' + sx + '" y="' + gy + '" width="' + sw2 + '" height="' + sh + '" rx="' + Math.min(16, sw2 / 2) + '" fill="rgba(255, 255, 255,.22)"/><rect x="' + sx + '" y="' + (gy + sh * .45) + '" width="' + sw2 + '" height="' + (sh * .55) + '" rx="' + Math.min(16, sw2 / 2) + '" fill="#FFFBF4"/><circle cx="' + (sx + sw2 / 2) + '" cy="' + (gy + sh - 18) + '" r="5" fill="#FFD36E"/></g>';
        o += '<g data-part="vol"><rect x="' + (sx + sw2 + sgap) + '" y="' + gy + '" width="' + sw2 + '" height="' + sh + '" rx="' + Math.min(16, sw2 / 2) + '" fill="rgba(255, 255, 255,.22)"/><rect x="' + (sx + sw2 + sgap) + '" y="' + (gy + sh * .6) + '" width="' + sw2 + '" height="' + (sh * .4) + '" rx="' + Math.min(16, sw2 / 2) + '" fill="#FFFBF4"/></g>';
        o += '<g data-part="power"><circle cx="' + (X + Wd - 22) + '" cy="' + (Y0 + (pad ? 18 : 36)) + '" r="11" fill="rgba(255, 255, 255,.22)"/><path d="M' + (X + Wd - 22) + ' ' + (Y0 + (pad ? 11 : 29)) + 'v6" stroke="#FFFBF4" stroke-width="2" stroke-linecap="round"/></g>';
        return o + '</g>';
      case 'call': case 'oncall':
        o = bgRect('#43372F') +
          '<circle cx="' + cx + '" cy="' + (Y0 + 92) + '" r="30" fill="#C4B6A9"/><circle cx="' + cx + '" cy="' + (Y0 + 84) + '" r="11" fill="#8B7460"/><path d="M' + (cx - 18) + ' ' + (Y0 + 112) + 'a18 15 0 0 1 36 0" fill="#8B7460"/>' +
          '<text x="' + cx + '" y="' + (Y0 + 150) + '" text-anchor="middle" class="bx-scrtext" font-size="17" font-weight="700">Sam</text>' +
          '<text x="' + cx + '" y="' + (Y0 + 170) + '" text-anchor="middle" class="bx-scrtext" font-size="12" opacity=".8">' + (s === 'call' ? 'calling...' : '00:42') + '</text>';
        if (s === 'call') o += '<g data-part="decline"><circle cx="' + (cx - 44) + '" cy="' + (Y0 + Ht - 64) + '" r="24" fill="#E5483B"/><path d="M' + (cx - 56) + ' ' + (Y0 + Ht - 64) + 'h24" stroke="#FFFBF4" stroke-width="4" stroke-linecap="round"/></g>' +
          '<g data-part="answer"><circle cx="' + (cx + 44) + '" cy="' + (Y0 + Ht - 64) + '" r="24" fill="#34C759"/><path d="M' + (cx + 36) + ' ' + (Y0 + Ht - 70) + 'l5 -4 4 5-3 3a10 10 0 0 0 5 5l3-3 5 4-4 5c-9 1-17-7-16-16z" fill="#FFFBF4" transform="translate(-2 2)"/></g>';
        else o += '<g data-part="end"><circle cx="' + cx + '" cy="' + (Y0 + Ht - 64) + '" r="24" fill="#E5483B"/><path d="M' + (cx - 12) + ' ' + (Y0 + Ht - 64) + 'h24" stroke="#FFFBF4" stroke-width="4" stroke-linecap="round"/></g>';
        return o;
      case 'textsize':
        return bgRect('#F4F1ED') + '<text x="' + (X + 16) + '" y="' + (Y0 + (pad ? 34 : 54)) + '" class="bx-dark" font-size="15" font-weight="800">Text Size</text>' +
          '<text x="' + (X + 16) + '" y="' + (Y0 + (pad ? 80 : 106)) + '" class="bx-dark bx-grow" font-size="' + (pad ? 22 : 20) + '">The words grow</text><text x="' + (X + 16) + '" y="' + (Y0 + (pad ? 108 : 132)) + '" class="bx-dark bx-grow" font-size="' + (pad ? 22 : 20) + '">as you slide.</text>' +
          '<g data-part="textslider"><rect x="' + (X + 34) + '" y="' + (Y0 + Ht - 90) + '" width="' + (Wd - 68) + '" height="6" rx="3" fill="#DFD4C4"/><rect x="' + (X + 34) + '" y="' + (Y0 + Ht - 90) + '" width="' + ((Wd - 68) * .7) + '" height="6" rx="3" fill="#BF4E2C"/><circle cx="' + (X + 34 + (Wd - 68) * .7) + '" cy="' + (Y0 + Ht - 87) + '" r="12" fill="#FFFBF4" stroke="#C4B6A9"/>' +
          '<text x="' + (X + 16) + '" y="' + (Y0 + Ht - 82) + '" class="bx-dark" font-size="11">A</text><text x="' + (X + Wd - 26) + '" y="' + (Y0 + Ht - 80) + '" class="bx-dark" font-size="19">A</text></g>';
      case 'keyboard':
        o = bgRect('#F8F6F2') + '<rect data-part="field" x="' + (X + 16) + '" y="' + (Y0 + 30) + '" width="' + (Wd - 32) + '" height="34" rx="9" fill="#FFFBF4" stroke="#BF4E2C" stroke-width="2"/><rect x="' + (X + 26) + '" y="' + (Y0 + 39) + '" width="2" height="16" fill="#BF4E2C"/>';
        var kh = Ht * .44, ky = Y0 + Ht - kh;
        o += '<g data-part="kb"><rect x="' + X + '" y="' + ky + '" width="' + Wd + '" height="' + kh + '" fill="#DFD8CE"/>';
        for (var rr = 0; rr < 3; rr++) for (var cc = 0; cc < 10 - rr; cc++) { var kw = (Wd - 30) / 10 - 4; o += '<rect x="' + (X + 15 + rr * (kw / 2 + 2) + cc * (kw + 4)) + '" y="' + (ky + 12 + rr * 36) + '" width="' + kw + '" height="28" rx="5" fill="#FFFBF4"/>'; }
        o += '<rect x="' + (X + Wd * .28) + '" y="' + (ky + 120) + '" width="' + (Wd * .4) + '" height="28" rx="5" fill="#FFFBF4"/></g>';
        o += '<g data-part="hidekb"><rect x="' + (X + Wd - 56) + '" y="' + (ky + 120) + '" width="42" height="28" rx="5" fill="#C4B8AE"/><rect x="' + (X + Wd - 46) + '" y="' + (ky + 126) + '" width="22" height="10" rx="2" fill="none" stroke="#2B211A" stroke-width="1.6"/><path d="M' + (X + Wd - 40) + ' ' + (ky + 139) + 'l5 4 5-4" stroke="#2B211A" stroke-width="1.6" fill="none"/></g>';
        return o;
      case 'charging':
        return bgRect(bg) + statusBar(X, Y0 + (pad ? 2 : 14), Wd, true) + '<text x="' + cx + '" y="' + (Y0 + Ht / 2) + '" text-anchor="middle" class="bx-scrtext" font-size="38" font-weight="700">82%</text>' +
          '<text x="' + cx + '" y="' + (Y0 + Ht / 2 + 24) + '" text-anchor="middle" class="bx-scrtext" font-size="12">Charging</text>';
      case 'settings':
        return bgRect('#F4F1ED') + '<text x="' + (X + 16) + '" y="' + (Y0 + (pad ? 34 : 54)) + '" class="bx-dark" font-size="15" font-weight="800">Settings</text>' +
          ['General', 'Battery', 'Display & Brightness', 'Accessibility'].map(function (t, i) { return '<g' + (i === 2 ? ' data-part="display"' : i === 1 ? ' data-part="battrow"' : i === 0 ? ' data-part="general"' : '') + '><rect x="' + (X + 10) + '" y="' + (Y0 + (pad ? 50 : 70) + i * 40) + '" width="' + (Wd - 20) + '" height="34" rx="8" fill="#FFFBF4"/><text x="' + (X + 22) + '" y="' + (Y0 + (pad ? 72 : 92) + i * 40) + '" class="bx-dark" font-size="12">' + esc(t) + '</text></g>'; }).join('');
    }
    return bgRect(bg);
  }

  var DEFS = '<defs><linearGradient id="bxWall" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#883820"/><stop offset=".55" stop-color="#BF4E2C"/><stop offset="1" stop-color="#FFD36E"/></linearGradient>' +
    '<linearGradient id="bxBody" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#53453A"/><stop offset="1" stop-color="#28211C"/></linearGradient>' +
    '<linearGradient id="bxDesk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#883820"/><stop offset=".7" stop-color="#D36544"/><stop offset="1" stop-color="#EFDFC7"/></linearGradient></defs>';
  var uid = 0;
  /* Two screens stacked in the glass: where a step starts (a) and where it ends up (b). The demo
     below crossfades, slides or drops one into the other. A drawing with no change has only (a). */
  function layers(a, dflt, f) {
    var A = a.from || a.s || dflt, Bk = a.to || (a.from ? (a.s || dflt) : null);
    return '<g class="bx-la">' + f(A) + '</g>' + (Bk && Bk !== A ? '<g class="bx-lb" opacity="0">' + f(Bk) + '</g>' : '');
  }
  function clip(x, y, w, h, rx) { var id = 'bxScr' + (++uid); return { id: id, def: '<clipPath id="' + id + '"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + rx + '"/></clipPath>' }; }
  function btn(x, y, w, h, part) { return '<rect class="bx-btn" data-part="' + part + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + Math.min(w, h) / 2 + '"/>'; }

  function iphone(a, m) { // viewBox 0 0 400 560, the phone stands in the middle
    var home = m === 'home', X = 110, Y = 20, Wd = 180, Ht = 520;
    var o = '<svg viewBox="0 0 400 560">' + DEFS + '<g class="bx-dev">' +
      btn(X - 6, Y + 100, 7, 30, home ? 'switch' : 'action') + btn(X - 6, Y + 150, 7, 52, 'volup') + btn(X - 6, Y + 212, 7, 52, 'voldown') + btn(X + Wd - 1, Y + 150, 7, 82, 'side') +
      '<rect x="' + X + '" y="' + Y + '" width="' + Wd + '" height="' + Ht + '" rx="' + (home ? 30 : 36) + '" fill="url(#bxBody)" stroke="#6F6155" stroke-width="1.2"/>';
    var sx = X + 9, sy = home ? Y + 64 : Y + 10, sw = Wd - 18, sh = home ? Ht - 140 : Ht - 20;
    var cp = clip(sx, sy, sw, sh, home ? 3 : 28);
    o += cp.def + '<g clip-path="url(#' + cp.id + ')" data-part="screen">' + layers(a, 'lock', function (k) { return screen(k, sx, sy, sw, sh, 'phone'); }) + '</g>';
    if (home) o += '<g data-part="homebtn"><circle cx="' + (X + Wd / 2) + '" cy="' + (Y + Ht - 38) + '" r="22" fill="#1B1613" stroke="#85776B" stroke-width="2"/><circle cx="' + (X + Wd / 2) + '" cy="' + (Y + Ht - 38) + '" r="17" fill="none" stroke="#53453A" stroke-width="1.2"/></g>' +
      '<rect x="' + (X + Wd / 2 - 18) + '" y="' + (Y + 30) + '" width="36" height="5" rx="2.5" fill="#1B1613"/>';
    else o += '<rect x="' + (X + Wd / 2 - 30) + '" y="' + (Y + 20) + '" width="60" height="18" rx="9" fill="#0A0807"/><rect data-part="homebar" x="' + (X + Wd / 2 - 40) + '" y="' + (Y + Ht - 22) + '" width="80" height="5" rx="2.5" fill="#FFFBF4" opacity="' + (a.s === 'off' || a.s === 'logo' ? '.12' : '.85') + '"/>';
    if (a.s === 'charging' || a.cable) o += '<g data-part="cable"><rect x="' + (X + Wd / 2 - 14) + '" y="' + (Y + Ht - 2) + '" width="28" height="22" rx="5" fill="#EFEAE3" stroke="#C4B6A9"/><rect x="' + (X + Wd / 2 - 4) + '" y="' + (Y + Ht + 20) + '" width="8" height="40" fill="#EFEAE3"/></g>';
    return o + '</g>' + overlay(a, { x: sx, y: sy, w: sw, h: sh, vw: 400, vh: 560 }) + '</svg>';
  }
  function ipad(a, m) { // viewBox 0 0 460 560
    var home = m === 'home', X = 60, Y = 34, Wd = 340, Ht = home ? 486 : 470;
    var o = '<svg viewBox="0 0 460 560">' + DEFS + '<g class="bx-dev">' +
      btn(X + Wd - 74, Y - 6, 46, 7, 'top') + btn(X + Wd - 1, Y + 44, 7, 44, 'volup') + btn(X + Wd - 1, Y + 96, 7, 44, 'voldown') +
      '<rect x="' + X + '" y="' + Y + '" width="' + Wd + '" height="' + Ht + '" rx="' + (home ? 26 : 30) + '" fill="url(#bxBody)" stroke="#6F6155" stroke-width="1.2"/>';
    var sx = X + (home ? 22 : 12), sy = Y + (home ? 46 : 12), sw = Wd - (home ? 44 : 24), sh = Ht - (home ? 104 : 24);
    var cp = clip(sx, sy, sw, sh, home ? 3 : 20);
    o += cp.def + '<g clip-path="url(#' + cp.id + ')" data-part="screen">' + layers(a, 'lock', function (k) { return screen(k, sx, sy, sw, sh, 'pad'); }) + '</g>';
    if (home) o += '<g data-part="homebtn"><circle cx="' + (X + Wd / 2) + '" cy="' + (Y + Ht - 29) + '" r="18" fill="#1B1613" stroke="#85776B" stroke-width="2"/></g>';
    else o += '<rect data-part="homebar" x="' + (X + Wd / 2 - 50) + '" y="' + (Y + Ht - 22) + '" width="100" height="5" rx="2.5" fill="#FFFBF4" opacity="' + (a.s === 'off' || a.s === 'logo' ? '.12' : '.85') + '"/>';
    if (a.s === 'charging' || a.cable) o += '<g data-part="cable"><rect x="' + (X + Wd / 2 - 14) + '" y="' + (Y + Ht - 2) + '" width="28" height="18" rx="5" fill="#EFEAE3" stroke="#C4B6A9"/></g>';
    return o + '</g>' + overlay(a, { x: sx, y: sy, w: sw, h: sh, vw: 460, vh: 560 }) + '</svg>';
  }

  /* Windows: a laptop with a taskbar, or a mouse on its own. viewBox 0 0 560 420 */
  function taskbar(X, Y, Wd, m) {
    var ty = Y - 34, c = X + Wd / 2, o = '<rect x="' + X + '" y="' + ty + '" width="' + Wd + '" height="34" fill="#F3EDE4" opacity=".96"/>';
    o += '<g data-part="start"><rect x="' + (c - 92) + '" y="' + (ty + 5) + '" width="24" height="24" rx="5" fill="transparent"/>' +
      '<rect x="' + (c - 88) + '" y="' + (ty + 9) + '" width="7.5" height="7.5" fill="#9B4024"/><rect x="' + (c - 79) + '" y="' + (ty + 9) + '" width="7.5" height="7.5" fill="#9B4024"/><rect x="' + (c - 88) + '" y="' + (ty + 18) + '" width="7.5" height="7.5" fill="#9B4024"/><rect x="' + (c - 79) + '" y="' + (ty + 18) + '" width="7.5" height="7.5" fill="#9B4024"/></g>';
    o += '<g data-part="search"><rect x="' + (c - 62) + '" y="' + (ty + 7) + '" width="70" height="20" rx="10" fill="#FFFBF4" stroke="#DFD4C4"/><circle cx="' + (c - 51) + '" cy="' + (ty + 17) + '" r="4" fill="none" stroke="#524439" stroke-width="1.5"/><text x="' + (c - 42) + '" y="' + (ty + 21) + '" class="bx-dark" font-size="9">Search</text></g>';
    o += '<g data-part="pinned"><rect x="' + (c + 14) + '" y="' + (ty + 7) + '" width="20" height="20" rx="5" fill="#BF4E2C"/><rect x="' + (c + 40) + '" y="' + (ty + 7) + '" width="20" height="20" rx="5" fill="#FFD36E"/><rect x="' + (c + 66) + '" y="' + (ty + 7) + '" width="20" height="20" rx="5" fill="#17A398"/></g>';
    o += '<g data-part="qs"><rect x="' + (X + Wd - 112) + '" y="' + (ty + 6) + '" width="62" height="22" rx="6" fill="transparent"/>' +
      '<path d="M' + (X + Wd - 104) + ' ' + (ty + 16) + 'a10 10 0 0 1 14 0M' + (X + Wd - 101) + ' ' + (ty + 20) + 'a5 5 0 0 1 8 0" stroke="#2B211A" stroke-width="1.6" fill="none" stroke-linecap="round"/>' +
      '<path d="M' + (X + Wd - 84) + ' ' + (ty + 14) + 'h3l4-3v12l-4-3h-3z" fill="#2B211A"/><rect x="' + (X + Wd - 68) + '" y="' + (ty + 12) + '" width="14" height="9" rx="2" fill="none" stroke="#2B211A" stroke-width="1.4"/><rect x="' + (X + Wd - 66) + '" y="' + (ty + 14) + '" width="8" height="5" fill="#2B211A"/></g>';
    o += '<text x="' + (X + Wd - 10) + '" y="' + (ty + 21) + '" text-anchor="end" class="bx-dark" font-size="9">9:41 AM</text>';
    return o;
  }
  function win(X, Y, w, h, title, body) {
    return '<g data-part="window"><rect x="' + X + '" y="' + Y + '" width="' + w + '" height="' + h + '" rx="7" fill="#FFFBF4" stroke="#C4B6A9"/><rect x="' + X + '" y="' + Y + '" width="' + w + '" height="26" rx="7" fill="#F3EDE4"/><rect x="' + X + '" y="' + (Y + 18) + '" width="' + w + '" height="8" fill="#F3EDE4"/>' +
      '<text x="' + (X + 12) + '" y="' + (Y + 17) + '" class="bx-dark" font-size="10" font-weight="700">' + esc(title) + '</text>' +
      '<g data-part="min"><rect x="' + (X + w - 84) + '" y="' + Y + '" width="28" height="26" fill="transparent"/><path d="M' + (X + w - 76) + ' ' + (Y + 14) + 'h12" stroke="#2B211A" stroke-width="1.6"/></g>' +
      '<g data-part="max"><rect x="' + (X + w - 56) + '" y="' + Y + '" width="28" height="26" fill="transparent"/><rect x="' + (X + w - 47) + '" y="' + (Y + 8) + '" width="10" height="10" fill="none" stroke="#2B211A" stroke-width="1.5"/></g>' +
      '<g data-part="close"><rect x="' + (X + w - 28) + '" y="' + Y + '" width="28" height="26" rx="6" fill="transparent"/><path d="M' + (X + w - 19) + ' ' + (Y + 8) + 'l10 10M' + (X + w - 9) + ' ' + (Y + 8) + 'l-10 10" stroke="#2B211A" stroke-width="1.6"/></g>' +
      '<g class="bx-wbody">' + (body || '') + '</g></g>';
  }
  function deskScreen(s, X, Y, Wd, Ht, m) {
    var o = '<rect x="' + X + '" y="' + Y + '" width="' + Wd + '" height="' + Ht + '" fill="url(#bxDesk)"/>', bot = Y + Ht, c = X + Wd / 2;
    if (s === 'off') return '<rect x="' + X + '" y="' + Y + '" width="' + Wd + '" height="' + Ht + '" fill="#0A0807"/>';
    if (s === 'signin') return o + '<rect x="' + X + '" y="' + Y + '" width="' + Wd + '" height="' + Ht + '" fill="rgba(43, 33, 26,.45)"/><circle cx="' + c + '" cy="' + (Y + 72) + '" r="30" fill="#F3EDE4"/><circle cx="' + c + '" cy="' + (Y + 64) + '" r="11" fill="#C4B6A9"/><path d="M' + (c - 18) + ' ' + (Y + 94) + 'a18 15 0 0 1 36 0" fill="#C4B6A9"/>' +
      '<text x="' + c + '" y="' + (Y + 128) + '" text-anchor="middle" class="bx-scrtext" font-size="15" font-weight="700">Your name</text>' +
      '<g data-part="pin"><rect x="' + (c - 80) + '" y="' + (Y + 142) + '" width="160" height="30" rx="5" fill="#FFFBF4"/><text x="' + (c - 70) + '" y="' + (Y + 162) + '" class="bx-dark" font-size="11" opacity=".7">PIN</text></g>' +
      '<text data-part="forgot" x="' + c + '" y="' + (Y + 192) + '" text-anchor="middle" class="bx-scrtext" font-size="10" text-decoration="underline">I forgot my PIN</text>';
    if (s === 'window' || s === 'browser' || s === 'email') {
      var body = '', wx = X + 40, wy = Y + 22, ww = Wd - 80, wh = Ht - 80;
      if (s === 'email') body = '<text x="' + (wx + 16) + '" y="' + (wy + 50) + '" class="bx-dark" font-size="11" font-weight="700">From: Shortcut Climb</text>' +
        '<text x="' + (wx + 16) + '" y="' + (wy + 74) + '" class="bx-dark" font-size="11">Here is the page we talked about:</text>' +
        '<text data-part="link" x="' + (wx + 16) + '" y="' + (wy + 98) + '" font-size="11" fill="#883820" text-decoration="underline">tristianwalker.com/play</text>';
      else if (s === 'browser') body = '<rect x="' + (wx + 10) + '" y="' + (wy + 34) + '" width="' + (ww - 20) + '" height="20" rx="10" fill="#F4F1ED"/><text x="' + (wx + 22) + '" y="' + (wy + 48) + '" class="bx-dark" font-size="9">tristianwalker.com/play</text>' +
        [0, 1, 2, 3].map(function (i) { return '<rect x="' + (wx + 16) + '" y="' + (wy + 70 + i * 20) + '" width="' + (ww - 40 - i * 30) + '" height="8" rx="4" fill="#DFD4C4"/>'; }).join('');
      else body = [0, 1, 2, 3].map(function (i) { return '<rect x="' + (wx + 16) + '" y="' + (wy + 44 + i * 20) + '" width="' + (ww - 40 - i * 30) + '" height="8" rx="4" fill="#DFD4C4"/>'; }).join('');
      o += win(wx, wy, ww, wh, s === 'email' ? 'Mail' : s === 'browser' ? 'Microsoft Edge' : 'Notes', body);
    }
    if (s === 'start' || s === 'power') {
      var px = c - 120, py = Y + 18, pw = 240, ph = Ht - 64;
      o += '<g data-part="startmenu"><rect x="' + px + '" y="' + py + '" width="' + pw + '" height="' + ph + '" rx="10" fill="#F8F6F2" stroke="#DFD4C4"/>' +
        '<text x="' + (px + 14) + '" y="' + (py + 22) + '" class="bx-dark" font-size="10" font-weight="700">Pinned</text>' + appGrid(px + 8, py + 32, pw - 16, 5, 2, 26, 16) +
        '<rect x="' + px + '" y="' + (py + ph - 34) + '" width="' + pw + '" height="34" rx="10" fill="#F3EDE4"/>' +
        '<g data-part="powerbtn"><circle cx="' + (px + pw - 22) + '" cy="' + (py + ph - 17) + '" r="11" fill="transparent"/><path d="M' + (px + pw - 22) + ' ' + (py + ph - 25) + 'v7" stroke="#2B211A" stroke-width="1.8" stroke-linecap="round"/><path d="M' + (px + pw - 27) + ' ' + (py + ph - 21) + 'a7 7 0 1 0 10 0" stroke="#2B211A" stroke-width="1.8" fill="none" stroke-linecap="round"/></g></g>';
      if (s === 'power') o += '<g data-part="powermenu"><rect x="' + (px + pw - 92) + '" y="' + (py + ph - 120) + '" width="96" height="84" rx="8" fill="#FFFBF4" stroke="#C4B6A9"/>' +
        ['Sleep', 'Shut down', 'Restart'].map(function (t, i) { return '<g data-part="' + ['m-sleep', 'm-shut', 'm-restart'][i] + '"><rect x="' + (px + pw - 88) + '" y="' + (py + ph - 114 + i * 26) + '" width="88" height="22" rx="5" fill="transparent"/><text x="' + (px + pw - 80) + '" y="' + (py + ph - 99 + i * 26) + '" class="bx-dark" font-size="11">' + t + '</text></g>'; }).join('') + '</g>';
    }
    if (s === 'qs') {
      var qx = X + Wd - 190, qy = bot - 34 - 150;
      o += '<g data-part="qspanel"><rect x="' + qx + '" y="' + qy + '" width="182" height="144" rx="10" fill="#F8F6F2" stroke="#DFD4C4"/>' +
        '<g data-part="wifi"><rect x="' + (qx + 12) + '" y="' + (qy + 12) + '" width="72" height="40" rx="8" fill="#BF4E2C"/><text x="' + (qx + 22) + '" y="' + (qy + 36) + '" font-size="10" fill="#FFFBF4" font-weight="700">Wi-Fi</text><path d="M' + (qx + 60) + ' ' + (qy + 16) + 'v32" stroke="rgba(255, 255, 255,.5)"/><path d="M' + (qx + 69) + ' ' + (qy + 27) + 'l5 5-5 5" stroke="#FFFBF4" stroke-width="2" fill="none" stroke-linecap="round"/></g>' +
        '<rect x="' + (qx + 96) + '" y="' + (qy + 12) + '" width="72" height="40" rx="8" fill="#F3EDE4"/>' +
        '<g data-part="bright"><rect x="' + (qx + 14) + '" y="' + (qy + 72) + '" width="152" height="5" rx="2.5" fill="#DFD4C4"/><rect x="' + (qx + 14) + '" y="' + (qy + 72) + '" width="100" height="5" rx="2.5" fill="#BF4E2C"/><circle cx="' + (qx + 114) + '" cy="' + (qy + 74.5) + '" r="7" fill="#FFFBF4" stroke="#BF4E2C" stroke-width="2"/></g>' +
        '<g data-part="vol"><rect x="' + (qx + 14) + '" y="' + (qy + 104) + '" width="152" height="5" rx="2.5" fill="#DFD4C4"/><rect x="' + (qx + 14) + '" y="' + (qy + 104) + '" width="70" height="5" rx="2.5" fill="#BF4E2C"/><circle cx="' + (qx + 84) + '" cy="' + (qy + 106.5) + '" r="7" fill="#FFFBF4" stroke="#BF4E2C" stroke-width="2"/></g></g>';
    }
    if (s === 'textsize') o += win(X + 40, Y + 22, Wd - 80, Ht - 80, 'Settings', '<text x="' + (X + 56) + '" y="' + (Y + 72) + '" class="bx-dark" font-size="12" font-weight="800">Accessibility, Text size</text>' +
      '<text x="' + (X + 56) + '" y="' + (Y + 104) + '" class="bx-dark bx-grow" font-size="17">The words grow.</text>' +
      '<g data-part="textslider"><rect x="' + (X + 56) + '" y="' + (Y + 134) + '" width="' + (Wd - 140) + '" height="5" rx="2.5" fill="#DFD4C4"/><rect x="' + (X + 56) + '" y="' + (Y + 134) + '" width="' + ((Wd - 140) * .6) + '" height="5" rx="2.5" fill="#BF4E2C"/><circle cx="' + (X + 56 + (Wd - 140) * .6) + '" cy="' + (Y + 136.5) + '" r="8" fill="#FFFBF4" stroke="#BF4E2C" stroke-width="2"/></g>');
    return o + taskbar(X, bot, Wd, m);
  }
  function laptop(a, m) {
    var X = 70, Y = 24, Wd = 420, Ht = 262;
    var o = '<svg viewBox="0 0 560 420">' + DEFS + '<g class="bx-dev"><rect x="' + (X - 12) + '" y="' + (Y - 12) + '" width="' + (Wd + 24) + '" height="' + (Ht + 26) + '" rx="14" fill="url(#bxBody)" stroke="#6F6155"/>' +
      (function () { var cp = clip(X, Y, Wd, Ht, 3); return cp.def + '<g clip-path="url(#' + cp.id + ')" data-part="screen">'; })() + layers(a, 'desktop', function (k) { return deskScreen(k, X, Y, Wd, Ht, m); }) + '</g>' +
      '<path d="M' + (X - 40) + ' ' + (Y + Ht + 16) + 'h' + (Wd + 80) + 'l24 62h-' + (Wd + 128) + 'z" fill="#40352C" stroke="#6F6155"/>' +
      '<rect x="' + (X + 10) + '" y="' + (Y + Ht + 24) + '" width="' + (Wd - 20) + '" height="20" rx="4" fill="#28211C"/>' +
      '<rect class="bx-btn" data-part="powerkey" x="' + (X + Wd - 14) + '" y="' + (Y + Ht + 27) + '" width="14" height="14" rx="3"/>' +
      '<rect data-part="touchpad" x="' + (X + Wd / 2 - 60) + '" y="' + (Y + Ht + 50) + '" width="120" height="24" rx="5" fill="#53453A" stroke="#85776B"/></g>' +
      overlay(a, { x: X, y: Y, w: Wd, h: Ht, vw: 560, vh: 420 }) + '</svg>';
    return o;
  }
  function mouse(a) {
    var o = '<svg viewBox="0 0 560 420">' + DEFS + '<g class="bx-dev">' +
      '<path d="M280 40c-70 0-104 50-104 120v90c0 70 44 130 104 130s104-60 104-130v-90c0-70-34-120-104-120z" fill="url(#bxBody)" stroke="#85776B" stroke-width="2"/>' +
      '<path class="bx-btn" data-part="lbtn" d="M276 44c-62 3-96 50-96 114v8h96z"/>' +
      '<path class="bx-btn" data-part="rbtn" d="M284 44c62 3 96 50 96 114v8h-96z"/>' +
      '<rect class="bx-btn" data-part="wheel" x="270" y="86" width="20" height="46" rx="10"/>' +
      '<g class="bx-ridges"><path d="M274 96h12M274 106h12M274 116h12M274 126h12" stroke="#40352C" stroke-width="2"/></g>' +
      '<path d="M280 380v30" stroke="#85776B" stroke-width="3"/></g>' + overlay(a, { x: 176, y: 40, w: 208, h: 340, vw: 560, vh: 420 }) + '</svg>';
    return o;
  }

  /* ---------------- the overlay: lit parts, a gesture, a label ---------------- */
  function overlay(a, box) {
    var o = '<g class="bx-ov" aria-hidden="true">', g = a.g, sx = box.x, sy = box.y, sw = box.w, sh = box.h;
    function arrow(x1, y1, x2, y2) {
      var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / L, uy = dy / L, k = 12;
      var ax = x2 - ux * k - uy * k * .7, ay = y2 - uy * k + ux * k * .7, bx = x2 - ux * k + uy * k * .7, by = y2 - uy * k - ux * k * .7;
      return '<path class="bx-arrow" d="M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2 + '"/><circle class="bx-finger" cx="' + x1 + '" cy="' + y1 + '" r="13"/>' +
        '<path class="bx-tip" d="M' + ax.toFixed(1) + ' ' + ay.toFixed(1) + 'L' + x2 + ' ' + y2 + 'L' + bx.toFixed(1) + ' ' + by.toFixed(1) + '"/>';
    }
    if (g === 'swipeup') o += arrow(sx + sw / 2, sy + sh - 14, sx + sw / 2, sy + sh * .55);
    else if (g === 'swipeupshort') o += arrow(sx + sw / 2, sy + sh - 10, sx + sw / 2, sy + sh - 70);
    else if (g === 'swipedown') o += arrow(sx + sw - 26, sy + 10, sx + sw - 26, sy + sh * .4);
    else if (g === 'drag') o += arrow(sx + 34, sy + 64, sx + sw - 40, sy + 64);
    else if (g === 'swipecard') o += arrow(sx + sw / 2, sy + sh * .62, sx + sw / 2, sy + sh * .2);
    return o + '</g>';
  }
  function draw(a) {
    var m = model();
    if (a.d === 'mouse') return mouse(a);
    if (B.device === 'iphone') return iphone(a, m);
    if (B.device === 'ipad') return ipad(a, m);
    return laptop(a, m);
  }
  var PART = { side: 'side button', volup: 'volume up button', voldown: 'volume down button', action: 'Action button', 'switch': 'Ring/Silent switch', homebtn: 'Home button', top: 'top button', homebar: 'bottom edge of the screen', slider: 'power off slider' };
  /* After the SVG is in the page: ring each lit part and write its label beside it */
  function light(svgWrap, a) {
    var svg = svgWrap.querySelector('svg'); if (!svg) return;
    var ns = 'http://www.w3.org/2000/svg', vb = svg.viewBox.baseVal, hl = a.hl || [], labs = [a.label, a.label2];
    /* A label never reads smaller than 16px on the glass (Terra, round 1). When the drawing is drawn small,
       as on a phone, or two labels would collide, each lit part gets a numbered gold badge instead, and
       the names sit under the drawing as real text at full size. */
    var sr = svg.getBoundingClientRect(), scale = sr.width && sr.height ? Math.min(sr.width / vb.width, sr.height / vb.height) : 1;
    var fs = Math.max(19, 16.5 / (scale || 1)), badge = fs > 24, boxes = [], texts = [], parts = [];
    hl.forEach(function (p, i) {
      var el = svg.querySelector('.bx-la [data-part="' + p + '"]') || svg.querySelector('[data-part="' + p + '"]'); if (!el) return;
      var ly = el.closest('.bx-lb') ? 'bx-on-b' : el.closest('.bx-la') ? 'bx-on-a' : '';
      el.classList.add('bx-hl');
      var b; try { b = el.getBBox(); } catch (e) { return; }
      var pad = 7, r = document.createElementNS(ns, 'rect');
      r.setAttribute('x', b.x - pad); r.setAttribute('y', b.y - pad); r.setAttribute('width', b.width + pad * 2); r.setAttribute('height', b.height + pad * 2);
      r.setAttribute('rx', Math.min(18, Math.min(b.width, b.height) / 2 + pad)); r.setAttribute('class', 'bx-ring ' + ly);
      svg.appendChild(r);
      if (labs[i]) parts.push({ b: b, lab: labs[i], ly: ly });
    });
    function overlap(p, q) { return p.x < q.x + q.width && q.x < p.x + p.width && p.y < q.y + q.height && q.y < p.y + p.height; }
    if (!badge) parts.forEach(function (o) {
      var b = o.b, pad = 7, mid = b.x + b.width / 2, left = mid < vb.width / 2;
      var t = document.createElementNS(ns, 'text');
      t.setAttribute('class', 'bx-label ' + o.ly); t.textContent = o.lab; t.style.fontSize = fs.toFixed(1) + 'px';
      t.setAttribute('x', left ? b.x - pad - 8 : b.x + b.width + pad + 8); t.setAttribute('y', Math.max(fs, Math.min(vb.height - 10, b.y + b.height / 2 + fs * .35)));
      t.setAttribute('text-anchor', left ? 'end' : 'start');
      svg.appendChild(t); texts.push(t);
      try {
        var tb = t.getBBox();
        if (tb.x < 4 || tb.x + tb.width > vb.width - 4) { // the other side, then underneath
          t.setAttribute('x', left ? b.x + b.width + pad + 8 : b.x - pad - 8); t.setAttribute('text-anchor', left ? 'start' : 'end'); tb = t.getBBox();
          if (tb.x < 4 || tb.x + tb.width > vb.width - 4) { t.setAttribute('text-anchor', 'middle'); t.setAttribute('y', Math.min(vb.height - 8, b.y + b.height + pad + fs)); t.setAttribute('x', Math.max(tb.width / 2 + 8, Math.min(vb.width - tb.width / 2 - 8, mid))); tb = t.getBBox(); }
        }
        if (boxes.some(function (q) { return overlap(tb, q); })) badge = true;
        boxes.push(tb);
        var bg = document.createElementNS(ns, 'rect');
        bg.setAttribute('x', tb.x - 6); bg.setAttribute('y', tb.y - 3); bg.setAttribute('width', tb.width + 12); bg.setAttribute('height', tb.height + 6); bg.setAttribute('rx', 7); bg.setAttribute('class', 'bx-labelbg ' + o.ly);
        svg.insertBefore(bg, t); texts.push(bg);
      } catch (e) {}
    });
    var old = svgWrap.querySelector('.bx-legend'); if (old) old.remove();
    if (!badge || !parts.length) return;
    texts.forEach(function (n) { n.remove(); });
    var rr = Math.max(13, 15 / (scale || 1)), legend = '';
    parts.forEach(function (o, i) {
      var b = o.b, left = b.x + b.width / 2 < vb.width / 2, cx = left ? b.x - 9 - rr : b.x + b.width + 9 + rr, cy = b.y + b.height / 2;
      if (cx - rr < 2 || cx + rr > vb.width - 2) { cx = b.x + b.width / 2; cy = b.y - 9 - rr; if (cy - rr < 2) cy = b.y + b.height + 9 + rr; }
      var g = document.createElementNS(ns, 'g'); g.setAttribute('class', 'bx-badge ' + o.ly);
      g.innerHTML = '<circle cx="' + cx + '" cy="' + cy + '" r="' + rr + '"/><text x="' + cx + '" y="' + (cy + rr * .38) + '" text-anchor="middle" style="font-size:' + (rr * 1.1).toFixed(1) + 'px">' + (i + 1) + '</text>';
      svg.appendChild(g);
      legend += '<span><b>' + (i + 1) + '</b>' + esc(o.lab) + '</span>';
    });
    var lg = document.createElement('p'); lg.className = 'bx-legend'; lg.setAttribute('aria-hidden', 'true'); lg.innerHTML = legend;
    svgWrap.appendChild(lg);
  }
  function devName() { return B.device === 'iphone' ? 'iPhone' : B.device === 'ipad' ? 'iPad' : 'Windows computer'; }
  function alt(a) {
    var who = a.d === 'mouse' ? 'a computer mouse' : 'a ' + (B.device === 'windows' ? 'laptop running Windows' : devName() + (M ? ' (' + modelName() + ')' : ''));
    var lit = [a.label, a.label2].filter(Boolean).join(' and the ');
    return 'A drawing of ' + who + (lit ? ', with the ' + lit + ' lit up in gold' : '') + '.';
  }

  /* ---------------- sources ---------------- */
  var SRC = {};
  var srcReady = !window.BASICS ? Promise.resolve() : fetch('/play/basics/sources.json').then(function (r) { return r.ok ? r.json() : {}; }).then(function (j) { SRC = (j && j.sources) || {}; }).catch(function () {});
  function srcLine(ids) {
    var list = (ids || []).map(function (id) { return SRC[id]; }).filter(Boolean);
    if (!list.length) return '';
    return '<p class="bx-src">From ' + list.map(function (s) { return '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.name) + '</a>'; }).join(', ') + ', read ' + esc(list[0].read) + '.</p>';
  }

  /* =====================================================================
     The moving demo (Tristian, November 29, 2026: "They say one of three
     steps, and then you just get the diagram. There's no animation. It's
     not taking you anywhere."). Every step now acts itself out: a fingertip
     (a pointer on Windows) goes to the right button, presses, holds, swipes
     or slides, and the screen changes to what you should see next. A
     caption under the drawing says what is happening in whole sentences.
     It plays twice, then rests on the finished picture with a button to
     watch it again. With reduced motion on, nothing plays until asked.

     A script per step, in the same order as the page's steps:
       f  the screen it starts on     t  the screen it ends on
       a  the moves, in order          e  the closing line
     Any script can differ by model ({ faceid: {...}, home: {...} }).
     ===================================================================== */
  var SCRIPTS = {
    iphone: {
      which: [
        { a: [['look']], e: 'This is the place to look, just below the screen.' },
        { a: [['look']], e: { faceid: 'No round button here, so this is an iPhone with Face ID.', home: 'There’s the round Home button, so this iPhone has one.' } },
        { faceid: { f: 'app', a: [['swipe', 'up', 'rise']], e: 'A swipe up from the bottom edge takes you home.' }, home: { f: 'app', a: [['press', 'homebtn', { show: 'rise' }]], e: 'A press of the Home button takes you home.' } }
      ],
      'turn-on': [
        { a: [['point', 'side']], e: 'This long button on the right edge is the side button.' },
        { f: 'off', a: [['hold', 'side', 2600, { show: 'fade' }]], e: 'The Apple logo appears, so you can let go.' },
        { f: 'logo', a: [['wait', 'boot']], e: 'The time and date appear, and your iPhone is ready.' }
      ],
      'turn-off': [
        { t: 'slider', a: [['hold', ['side', 'volup'], 2400, { show: 'fade' }]], e: 'The power off slider appears, so you can let go.' },
        { t: 'slider', a: [['hold', 'side', 2400, { show: 'fade' }]], e: 'The power off slider appears, so you can let go.' },
        { a: [['drag']], e: 'The screen goes dark, and your iPhone is off.' }
      ],
      restart: [
        { faceid: { f: 'lock', a: [['hold', ['side', 'volup'], 2000, { show: 'fade' }], ['drag']], e: 'The screen goes dark, and your iPhone is off.' }, home: { f: 'lock', a: [['hold', 'side', 2000, { show: 'fade' }], ['drag']], e: 'The screen goes dark, and your iPhone is off.' } },
        { a: [['wait', 'timer']], e: 'After about 30 seconds, it’s all the way off.' },
        { f: 'off', a: [['hold', 'side', 2600, { show: 'fade' }]], e: 'The Apple logo appears, and your iPhone starts up fresh.' }
      ],
      'wake-lock': [
        { f: 'off', a: [['press', 'side', { show: 'fade' }]], e: 'The screen lights up, and your iPhone is awake.' },
        { f: 'lock', a: [['press', 'side', { show: 'fade' }]], e: 'The screen goes dark, and your iPhone is locked.' }
      ],
      unlock: [
        { f: 'off', a: [['show', 'fade'], ['lockopen']], e: 'The little lock opens when it sees your face.' },
        { t: 'home', a: [['swipe', 'up', 'rise']], e: 'Your Home Screen appears.' },
        { t: 'home', a: [['press', 'homebtn', { rest: 1100, show: 'fade' }]], e: 'Touch ID knows your finger, and your Home Screen appears.' },
        { t: 'home', a: [['keypad'], ['show', 'fade']], e: 'The right numbers open your iPhone.' }
      ],
      charge: [
        { a: [['plug']], e: 'The cable is in, and power is going in.' },
        { a: [['battery']], e: 'The little lightning bolt means it’s charging.' },
        { a: [['tap', 'battrow']], e: 'Battery opens, and Battery Percentage is inside.' }
      ],
      volume: [
        { a: [['press', 'volup', { hud: 1 }], ['press', 'voldown', { hud: -1 }]], e: 'The top button makes it louder, and the lower one makes it softer.' },
        { a: [['hold', 'action', 1400], ['pill', 'Silent mode on']], e: 'Silent mode is on. Hold it again to turn the sound back on.' },
        { a: [['flip'], ['pill', 'Silent mode on']], e: 'Silent mode is on. Flip it back to turn the sound on.' }
      ],
      home: [
        { faceid: { t: 'home', a: [['swipe', 'up', 'rise']], e: 'You’re back on the Home Screen.' }, home: { t: 'home', a: [['press', 'homebtn', { show: 'rise' }]], e: 'You’re back on the Home Screen.' } }
      ],
      apps: [
        { t: 'app', a: [['tap', 'apps', { show: 'pop' }]], e: 'The app opens.' },
        { faceid: { f: 'app', a: [['swipe', 'upshort', 'shrink']], e: 'All your open apps appear.' }, home: { f: 'app', a: [['press', 'homebtn', { times: 2, show: 'shrink' }]], e: 'All your open apps appear.' } },
        { a: [['swipe', 'card']], e: 'The app closes. Tap it on the Home Screen to open it fresh.' }
      ],
      'control-center': [
        { faceid: { f: 'home', a: [['swipe', 'down', 'drop']], e: 'Control Center opens.' }, home: { f: 'home', a: [['swipe', 'upshort', 'riseB']], e: 'Control Center opens.' } },
        { a: [['vslide', 'brightness']], e: 'Up is brighter, and down is dimmer.' },
        { a: [['toggle', 'wifi']], e: 'Blue means Wi-Fi is on, and gray means it’s off.' },
        { faceid: { t: 'home', a: [['swipe', 'upshort', 'liftA']], e: 'Control Center closes.' }, home: { t: 'home', a: [['press', 'homebtn', { show: 'fade' }]], e: 'Control Center closes.' } }
      ],
      calls: [
        { t: 'oncall', a: [['ring'], ['tap', 'answer', { show: 'fade' }]], e: 'You’re talking, and the timer shows how long.' },
        { t: 'home', a: [['tap', 'end', { show: 'fade' }]], e: 'The call has ended.' }
      ],
      'bigger-words': [
        { t: 'textsize', a: [['tap', 'display', { show: 'slideL' }]], e: 'Display & Brightness opens, and Text Size is inside.' },
        { a: [['grow']], e: 'The words get bigger as you slide to the right.' }
      ],
      frozen: [
        { a: [['swipe', 'card']], e: 'The app closes. Open it again to see if it works.' },
        { a: [['press', 'volup', { quick: 1 }], ['press', 'voldown', { quick: 1 }]], e: 'Two quick presses: volume up, then volume down.' },
        { f: 'app', a: [['hold', 'side', 3600, { show: 'dark' }]], e: 'The Apple logo appears, so you can let go.' }
      ]
    },
    ipad: {
      which: [
        { a: [['look']], e: 'This is the place to look, just below the screen.' },
        { a: [['look']], e: { faceid: 'No round button here, so this iPad has no Home button.', home: 'There’s the round Home button, so this iPad has one.' } },
        { a: [['point', 'top']], e: 'This button on the top edge is the top button.' }
      ],
      'prop-it-up': [
        { a: [['tilt']], e: 'Stand it up where you can see it easily.' },
        { f: 'home', a: [['swipe', 'down', 'drop']], e: 'Control Center opens.' },
        { a: [['toggle', 'rotlock', 1], ['tilt', 'side']], e: 'With Rotation Lock off, the screen turns with your iPad.' }
      ],
      'turn-on': [
        { f: 'off', a: [['hold', 'top', 2600, { show: 'fade' }]], e: 'The Apple logo appears, so you can let go.' },
        { f: 'logo', a: [['wait', 'boot']], e: 'The time and date appear, and your iPad is ready.' }
      ],
      'turn-off': [
        { t: 'slider', a: [['hold', ['top', 'volup'], 2400, { show: 'fade' }]], e: 'The power off slider appears, so you can let go.' },
        { t: 'slider', a: [['hold', 'top', 2400, { show: 'fade' }]], e: 'The power off slider appears, so you can let go.' },
        { a: [['drag']], e: 'The screen goes dark, and your iPad is off.' }
      ],
      restart: [
        { faceid: { f: 'lock', a: [['hold', ['top', 'volup'], 2000, { show: 'fade' }], ['drag']], e: 'The screen goes dark, and your iPad is off.' }, home: { f: 'lock', a: [['hold', 'top', 2000, { show: 'fade' }], ['drag']], e: 'The screen goes dark, and your iPad is off.' } },
        { a: [['wait', 'timer']], e: 'After about 30 seconds, it’s all the way off.' },
        { f: 'off', a: [['hold', 'top', 2600, { show: 'fade' }]], e: 'The Apple logo appears, and your iPad starts up fresh.' }
      ],
      'wake-unlock': [
        { f: 'off', a: [['press', 'top', { show: 'fade' }]], e: 'The screen lights up, and your iPad is awake.' },
        { faceid: { t: 'home', a: [['swipe', 'up', 'rise']], e: 'Your Home Screen appears.' }, home: { t: 'home', a: [['press', 'homebtn'], ['keypad'], ['show', 'fade']], e: 'The right numbers open your iPad.' } },
        { f: 'lock', a: [['press', 'top', { show: 'fade' }]], e: 'The screen goes dark, and your iPad is locked.' }
      ],
      'home-dock': [
        { faceid: { t: 'home', a: [['swipe', 'up', 'rise']], e: 'You’re back on the Home Screen.' }, home: { t: 'home', a: [['press', 'homebtn', { show: 'rise' }]], e: 'You’re back on the Home Screen.' } },
        { t: 'app', a: [['tap', 'apps', { show: 'pop' }]], e: 'The app opens.' },
        { f: 'app', a: [['swipe', 'upshort', 'riseB']], e: 'The Dock slides up. Tap an app in it to open it.' }
      ],
      'close-app': [
        { f: 'app', a: [['swipe', 'upshort', 'shrink']], e: 'Your open apps appear.' },
        { a: [['swipe', 'card']], e: 'The app closes. Tap it again to open it fresh.' }
      ],
      keyboard: [
        { a: [['kbup']], e: 'The keyboard opens on its own.' },
        { a: [['kbdown']], e: 'The keyboard tucks away.' }
      ],
      charge: [
        { a: [['plug']], e: 'The cable is in, and power is going in.' },
        { a: [['battery']], e: 'The little lightning bolt means it’s charging.' }
      ],
      'control-center': [
        { f: 'home', a: [['swipe', 'down', 'drop']], e: 'Control Center opens.' },
        { a: [['vslide', 'brightness']], e: 'Up is brighter, and down is dimmer.' },
        { a: [['toggle', 'wifi']], e: 'Blue means Wi-Fi is on, and gray means it’s off.' },
        { a: [['press', 'volup', { hud: 1 }], ['press', 'voldown', { hud: -1 }]], e: 'One button makes it louder, and the other makes it softer.' }
      ],
      'bigger-words': [
        { t: 'textsize', a: [['tap', 'display', { show: 'slideL' }]], e: 'Display & Brightness opens, and Text Size is inside.' },
        { a: [['grow']], e: 'The words get bigger as you slide to the right.' }
      ],
      frozen: [
        { a: [['press', 'volup', { quick: 1 }], ['press', 'voldown', { quick: 1 }]], e: 'Two quick presses, one on each volume button.' },
        { f: 'app', a: [['hold', 'top', 3200, { show: 'dark' }]], e: 'The Apple logo appears, so you can let go.' },
        { f: 'app', a: [['hold', ['homebtn', 'top'], 3200, { show: 'dark' }]], e: 'The Apple logo appears, so you can let go.' }
      ]
    },
    windows: {
      'turn-on': [
        { t: 'signin', a: [['press', 'powerkey'], ['wait', 'winboot']], e: 'The screen comes on, and Windows starts.' },
        { f: 'off', a: [['wait', 'winboot']], e: 'The sign-in screen appears, so it’s ready.' }
      ],
      'sign-in': [
        { t: 'desktop', a: [['click', 'pin'], ['type', 'pin', '••••'], ['show', 'fade']], e: 'The right PIN opens your desktop.' },
        { a: [['click', 'forgot']], e: 'Windows then walks you through choosing a new PIN.' }
      ],
      mouse: [
        { a: [['mouse', 'move'], ['mouse', 'click']], e: 'One press of the left button is a click.' },
        { a: [['mouse', 'dbl']], e: 'Two quick presses make a double-click.' },
        { a: [['mouse', 'right']], e: 'The right button shows extra choices.' },
        { a: [['mouse', 'wheel']], e: 'Rolling the wheel scrolls the page.' }
      ],
      touchpad: [
        { a: [['pad', 'move'], ['pad', 'tap']], e: 'The pointer follows your finger, and a tap selects.' },
        { a: [['pad', 'tap2']], e: 'A two-finger tap shows extra choices.' },
        { a: [['pad', 'scroll']], e: 'Two fingers sliding up or down scroll the page.' }
      ],
      'sleep-off': [
        { t: 'start', a: [['click', 'start', { show: 'riseB' }]], e: 'The Start menu opens.' },
        { t: 'power', a: [['click', 'powerbtn', { show: 'fade' }]], e: 'The power choices appear.' },
        { t: 'off', a: [['click', 'm-shut', { show: 'dark' }]], e: 'The computer shuts down.' },
        { f: 'desktop', a: [['press', 'powerkey', { show: 'dark' }]], e: 'The screen goes dark while it sleeps. Press the power button again to wake it.' }
      ],
      'start-taskbar': [
        { f: 'desktop', a: [['click', 'start', { show: 'riseB' }]], e: 'Your pinned apps come first.' },
        { t: 'start', a: [['click', 'search'], ['type', 'search', 'Mail'], ['show', 'riseB']], e: 'What you type shows up in the menu.' },
        { f: 'desktop', a: [['click', 'pinned', { show: 'pop' }]], e: 'The app opens in its own window.' }
      ],
      windows: [
        { a: [['click', 'min'], ['win', 'min']], e: 'The window tucks down into the taskbar.' },
        { a: [['click', 'max'], ['win', 'max']], e: 'The window fills the whole screen.' },
        { a: [['click', 'close'], ['win', 'close']], e: 'The window closes.' }
      ],
      'wifi-volume': [
        { t: 'qs', a: [['click', 'qs', { show: 'riseB' }]], e: 'Quick Settings opens.' },
        { a: [['click', 'wifi'], ['pill', 'Choose your network']], e: 'Your networks appear. Choose yours, then select Connect.' },
        { a: [['hslide', 'vol']], e: 'Right is louder, and left is softer.' }
      ],
      'bigger-text': [
        { f: 'desktop', a: [['click', 'start', { show: 'riseB' }]], e: 'From Start, open Settings, then Accessibility, then Text size.' },
        { a: [['grow']], e: 'The words get bigger as you drag to the right.' }
      ],
      'web-link': [
        { t: 'browser', a: [['click', 'search'], ['type', 'search', 'Edge'], ['show', 'pop']], e: 'Microsoft Edge opens.' },
        { t: 'browser', a: [['click', 'link', { show: 'pop' }]], e: 'The page opens in Microsoft Edge.' },
        { a: [['click', 'close'], ['win', 'close']], e: 'The window closes, and you’re back.' }
      ],
      frozen: [
        { a: [['wait', 'busy']], e: 'Give it a minute, because it may be busy working.' },
        { t: 'off', a: [['click', 'm-restart', { show: 'dark' }]], e: 'It turns off and starts again on its own.' },
        { f: 'window', a: [['hold', 'powerkey', 3600, { show: 'dark' }]], e: 'Keep holding until it restarts and you see the Windows logo.' }
      ]
    }
  };
  function scriptFor(lesson, idx) {
    var d = SCRIPTS[B.device], list = d && d[lesson.key], sc = list && list[idx];
    if (!sc) return null;
    if (!sc.a) sc = v(sc);
    return sc && sc.a ? sc : null;
  }

  var NAMES = { side: 'side button', top: 'top button', volup: 'volume up button', voldown: 'volume down button', action: 'Action button', homebtn: 'Home button', powerkey: 'power button',
    answer: 'the green Answer button', end: 'the red End Call button', apps: 'an app', display: 'Display & Brightness', battrow: 'Battery', wifi: { win: 'the arrow on the Wi-Fi button', all: 'the Wi-Fi button' },
    rotlock: 'the Rotation Lock button', hidekb: 'the Hide Keyboard key', field: 'the box where you type', start: 'the Start button', powerbtn: 'Power', 'm-shut': 'Shut down', 'm-restart': 'Restart',
    search: 'the search box', pinned: 'an app on the taskbar', min: 'Minimize', max: 'Maximize', close: 'Close', qs: 'the icons at the right end of the taskbar', pin: 'the PIN box', forgot: 'I forgot my PIN', link: 'the link' };
  function nm(p) { var n = NAMES[p] || p; if (typeof n === 'object') n = B.device === 'windows' ? n.win : n.all; return n; }
  function both(list) { return list.length > 1 ? 'the ' + nm(list[0]) + ' and the ' + nm(list[1]) : 'the ' + nm(list[0]); }

  var DEMO_RUN = 0, curDemo = null, CANCEL = {};
  function stopDemo() { DEMO_RUN++; if (curDemo) { try { curDemo.reset(); } catch (e) {} } }

  function demo(fig, sc, capEl, btn, onFirst) {
    var svg = fig.querySelector('svg'); if (!svg || !sc) return null;
    var ns = 'http://www.w3.org/2000/svg', vb = svg.viewBox.baseVal, run = ++DEMO_RUN, win = B.device === 'windows';
    var LA = svg.querySelector('.bx-la'), LB = svg.querySelector('.bx-lb'), scrEl = svg.querySelector('[data-part="screen"]');
    var S = scrEl ? scrEl.getBBox() : { x: 0, y: 0, width: vb.width, height: vb.height }, scx = S.x + S.width / 2, scy = S.y + S.height / 2;
    var top = document.createElementNS(ns, 'g'); top.setAttribute('class', 'bx-demo'); top.setAttribute('aria-hidden', 'true'); svg.appendChild(top);
    var sr = svg.getBoundingClientRect(), scale = Math.min(sr.width / vb.width, sr.height / vb.height) || 1;
    var FR = Math.max(16, Math.min(44, 17 / scale)), undo = [], ov = svg.querySelector('.bx-ov');
    function mk(tag, at, parent) { var e = document.createElementNS(ns, tag); for (var k in at) e.setAttribute(k, at[k]); (parent || top).appendChild(e); return e; }
    function stopped() { return run !== DEMO_RUN || !svg.isConnected; }
    function io(p) { return p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; }
    function tw(ms, fn, lin) {
      return new Promise(function (res, rej) {
        var t0 = null;
        function f(t) { if (stopped()) return rej(CANCEL); if (t0 === null) t0 = t; var p = Math.min(1, (t - t0) / ms); fn(lin ? p : io(p)); if (p < 1) requestAnimationFrame(f); else res(); }
        requestAnimationFrame(f);
      });
    }
    function sleep(ms) { return tw(ms, function () {}); }
    function cap(t) { if (capEl && t) capEl.textContent = t; }
    function keep(el, attr) { var old = el.getAttribute(attr); undo.push(function () { if (old === null) el.removeAttribute(attr); else el.setAttribute(attr, old); }); }
    function setT(el, t) { if (!el.__k) { keep(el, 'transform'); el.__k = 1; undo.push(function () { el.__k = 0; }); } el.setAttribute('transform', t); }
    function around(cx, cy, s, dx, dy) { return 'translate(' + ((dx || 0) + cx * (1 - s)).toFixed(2) + ' ' + ((dy || 0) + cy * (1 - s)).toFixed(2) + ') scale(' + s.toFixed(3) + ')'; }
    function part(p, inB) { return (inB && LB && LB.querySelector('[data-part="' + p + '"]')) || svg.querySelector('.bx-la [data-part="' + p + '"]') || svg.querySelector('[data-part="' + p + '"]'); }
    function box(el) { var b = el.getBBox(); return { x: b.x, y: b.y, w: b.width, h: b.height, cx: b.x + b.width / 2, cy: b.y + b.height / 2 }; }

    /* the fingertip, or a mouse pointer on Windows */
    function finger() {
      var g = mk('g', { 'class': 'bx-f', opacity: 0 });
      mk('circle', { r: FR + 4, fill: 'rgba(43, 33, 26,.18)', cy: 3 }, g);
      mk('circle', { r: FR, fill: 'rgba(255, 255, 255,.92)', stroke: '#FFD36E', 'stroke-width': 3.5 }, g);
      mk('circle', { r: FR * .42, fill: '#FFD36E', opacity: .55 }, g);
      g.x = 0; g.y = 0; g.s = 1;
      return g;
    }
    function cursor() {
      var g = mk('g', { 'class': 'bx-f', opacity: 0 }), k = Math.max(1, 1.7 / scale / 1.4);
      var p = mk('path', { d: 'M0 0L0 22L6 16.5L10.5 26L14.5 24L10 15H18Z', fill: '#FFFBF4', stroke: '#2B211A', 'stroke-width': 1.6, 'stroke-linejoin': 'round' }, g);
      p.setAttribute('transform', 'scale(' + k.toFixed(2) + ')');
      g.x = scx; g.y = scy; g.s = 1;
      return g;
    }
    var F = null, F2 = null, PTR = null;
    function place(g) { g.setAttribute('transform', 'translate(' + g.x.toFixed(1) + ' ' + g.y.toFixed(1) + ') scale(' + g.s.toFixed(3) + ')'); }
    function fade(g, to, ms) { var a = +g.getAttribute('opacity'); return tw(ms || 220, function (p) { g.setAttribute('opacity', a + (to - a) * p); }); }
    function moveTo(g, x, y, ms) { var x0 = g.x, y0 = g.y; return tw(ms, function (p) { g.x = x0 + (x - x0) * p; g.y = y0 + (y - y0) * p; place(g); }); }
    function jump(g, x, y) { g.x = x; g.y = y; place(g); }
    function ripple(x, y, color) {
      var c = mk('circle', { cx: x, cy: y, r: 4, fill: 'none', stroke: color || '#FFD36E', 'stroke-width': 4, opacity: 1 });
      return tw(520, function (p) { c.setAttribute('r', 4 + p * FR * 1.6); c.setAttribute('opacity', 1 - p); }).then(function () { c.remove(); });
    }

    /* screen a becomes screen b */
    var shown = false;
    function show(style, ms, at) {
      if (!LB) return sleep(10);
      ms = ms || 650; shown = true; svg.classList.add('bx-show-b');
      var sw = S.width, sh = S.height;
      if (style === 'dark') {
        var blk = mk('rect', { x: S.x, y: S.y, width: sw, height: sh, fill: '#0A0807', opacity: 0 }, scrEl);
        return tw(ms * .6, function (p) { blk.setAttribute('opacity', p); }).then(function () { LA.setAttribute('opacity', 0); LB.setAttribute('opacity', 1); return sleep(250); })
          .then(function () { return tw(ms * .6, function (p) { blk.setAttribute('opacity', 1 - p); }); }).then(function () { blk.remove(); });
      }
      return tw(ms, function (p) {
        var a = 1 - p, b = p;
        if (style === 'rise') { setT(LA, 'translate(0 ' + (-p * sh * .35).toFixed(1) + ')'); }
        else if (style === 'drop') { b = 1; setT(LB, 'translate(0 ' + (-(1 - p) * sh).toFixed(1) + ')'); a = 1; }
        else if (style === 'riseB') { b = 1; setT(LB, 'translate(0 ' + ((1 - p) * sh).toFixed(1) + ')'); a = 1; }
        else if (style === 'liftA') { b = 1; setT(LA, 'translate(0 ' + (-p * sh).toFixed(1) + ')'); a = 1; if (p === 1) a = 0; }
        else if (style === 'shrink') { setT(LA, around(scx, scy, 1 - .44 * p)); }
        else if (style === 'pop') { var px = at ? at.x : scx, py = at ? at.y : scy; setT(LB, around(px, py, .15 + .85 * p)); a = p < 1 ? 1 : 0; }
        else if (style === 'slideL') { a = 1; b = 1; setT(LA, 'translate(' + (-p * sw).toFixed(1) + ' 0)'); setT(LB, 'translate(' + ((1 - p) * sw).toFixed(1) + ' 0)'); if (p === 1) a = 0; }
        LA.setAttribute('opacity', a); LB.setAttribute('opacity', b);
      });
    }

    /* where a finger rests to press a button: on the edge, from outside; on the front, on top of it */
    function pressSpot(el) {
      var b = box(el), thin = Math.min(b.w, b.h) <= 9;
      if (!thin) return { x: b.cx, y: b.cy, ox: b.cx + FR * .6, oy: b.cy + FR * 2.2, dx: 0, dy: 0, front: true };
      var dx = 0, dy = 0;
      if (b.w < b.h) dx = b.cx < scx ? -1 : 1; else dy = b.cy < scy ? -1 : 1;
      var r = FR + 2, m = FR + 10;
      function cx(x) { return Math.max(m, Math.min(vb.width - m, x)); }
      function cy(y) { return Math.max(m, Math.min(vb.height - m, y)); }
      return { x: cx(b.cx + dx * r), y: cy(b.cy + dy * r), ox: cx(b.cx + dx * r * 3), oy: cy(b.cy + dy * r * 3), dx: dx, dy: dy };
    }
    function pushBtn(el, sp, on) {
      if (sp.front) { var b = box(el); setT(el, on ? around(b.cx, b.cy, .9) : ''); }
      else setT(el, on ? 'translate(' + (-sp.dx * 3) + ' ' + (-sp.dy * 3) + ')' : '');
      el.classList.toggle('bx-pressed', !!on); undo.push(function () { el.classList.remove('bx-pressed'); });
    }
    var hud = null, level = .5;
    function volume(dir) {
      if (!hud) {
        var hx = S.x + 14, hy = S.y + S.height * .22, hh = S.height * .3;
        hud = mk('g', { opacity: 0 }); mk('rect', { x: hx, y: hy, width: 14, height: hh, rx: 7, fill: 'rgba(255, 255, 255,.35)' }, hud);
        hud.fill = mk('rect', { x: hx, y: hy, width: 14, height: hh, rx: 7, fill: '#FFFBF4' }, hud); hud.hy = hy; hud.hh = hh;
      }
      var from = level, to = Math.max(.1, Math.min(.95, level + dir * .35)); level = to;
      return fade(hud, 1, 150).then(function () { return tw(420, function (p) { var l = from + (to - from) * p; hud.fill.setAttribute('y', hud.hy + hud.hh * (1 - l)); hud.fill.setAttribute('height', hud.hh * l); }); });
    }
    async function press(parts, holdMs, o) {
      o = o || {}; parts = [].concat(parts);
      var els = parts.map(function (p) { return part(p); }).filter(Boolean); if (!els.length) return;
      var sps = els.map(pressSpot), fs = [F, F2];
      if (holdMs) cap(parts.length > 1 ? 'Press and hold ' + both(parts) + ' together, and keep holding.' : 'Press and hold the ' + nm(parts[0]) + ', and keep holding.');
      else cap(o.times === 2 ? 'Press the ' + nm(parts[0]) + ' twice, quickly.' : o.quick ? 'Press the ' + nm(parts[0]) + ' and let go quickly.' : 'Press the ' + nm(parts[0]) + ' once.');
      sps.forEach(function (sp, i) { jump(fs[i], sp.ox, sp.oy); });
      await Promise.all(sps.map(function (sp, i) { return fade(fs[i], 1, 200); }));
      await Promise.all(sps.map(function (sp, i) { return moveTo(fs[i], sp.x, sp.y, o.quick ? 380 : 600); }));
      var n = o.times || 1;
      for (var k = 0; k < n; k++) {
        sps.forEach(function (sp, i) { pushBtn(els[i], sp, true); fs[i].s = .92; place(fs[i]); });
        if (o.hud) volume(o.hud);
        if (holdMs) {
          var ring = mk('circle', { cx: sps[0].x, cy: sps[0].y, r: FR + 9, fill: 'none', stroke: '#FFD36E', 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-dasharray': '0 999', transform: 'rotate(-90 ' + sps[0].x + ' ' + sps[0].y + ')' });
          var L = 2 * Math.PI * (FR + 9), half = false;
          await tw(holdMs, function (p) { ring.setAttribute('stroke-dasharray', (L * p).toFixed(1) + ' 999'); if (p > .45 && !half) { half = true; cap('Keep holding.'); } }, true);
          ring.remove();
        } else await sleep(o.rest || (o.quick ? 160 : 260));
        if (o.show && k === n - 1) { var sh = show(o.show); if (holdMs) await sh; }
        sps.forEach(function (sp, i) { pushBtn(els[i], sp, false); fs[i].s = 1; place(fs[i]); });
        if (k < n - 1) await sleep(140);
      }
      await Promise.all(sps.map(function (sp, i) { return Promise.all([moveTo(fs[i], sp.ox, sp.oy, 380), fade(fs[i], 0, 380)]); }));
      if (o.show && !holdMs) await sleep(500);
    }
    async function point(p) {
      var el = part(p); if (!el) return; var sp = pressSpot(el);
      cap('Here it is: the ' + nm(p) + '.');
      jump(F, sp.ox, sp.oy); await fade(F, 1, 200); await moveTo(F, sp.x, sp.y, 700);
      for (var i = 0; i < 2; i++) { await ripple(box(el).cx, box(el).cy); }
      await Promise.all([moveTo(F, sp.ox, sp.oy, 400), fade(F, 0, 400)]);
    }
    async function tap(p, o) {
      o = o || {}; var el = part(p); if (!el) return; var b = box(el);
      var tx = b.cx, ty = b.cy;
      if (p === 'apps') { var tile = el.querySelectorAll('rect')[5] || el.querySelector('rect'); if (tile) { var tb = box(tile); tx = tb.cx; ty = tb.cy; } }
      cap((win ? 'Click ' : 'Tap ') + nm(p) + '.');
      if (win) { await moveTo(PTR, tx, ty, 650); PTR.s = .85; place(PTR); await ripple(tx, ty, '#BF4E2C'); PTR.s = 1; place(PTR); }
      else {
        jump(F, tx + FR * .5, ty + FR * 2.4); await fade(F, 1, 200); await moveTo(F, tx, ty, 550);
        F.s = .88; place(F); el.classList.add('bx-tapped'); undo.push(function () { el.classList.remove('bx-tapped'); });
        await ripple(tx, ty); F.s = 1; place(F);
      }
      if (o.show) await show(o.show, 600, { x: tx, y: ty });
      if (!win) await Promise.all([moveTo(F, tx + FR * .5, ty + FR * 2.4, 350), fade(F, 0, 350)]);
    }
    async function swipe(dir, style) {
      var x1, y1, x2, y2, sw = S.width, sh = S.height, card = null;
      if (dir === 'up') { x1 = scx; y1 = S.y + sh - 12; x2 = scx; y2 = S.y + sh * .45; cap('Put your finger on the bottom edge of the screen, and swipe up.'); }
      else if (dir === 'upshort') { x1 = scx; y1 = S.y + sh - 10; x2 = scx; y2 = S.y + sh * .7; cap(style === 'shrink' ? 'Swipe up from the bottom edge, and pause in the middle.' : 'Swipe up a little from the bottom edge.'); }
      else if (dir === 'down') { x1 = S.x + sw - 24; y1 = S.y + 8; x2 = x1; y2 = S.y + sh * .42; cap('Put your finger in the top-right corner, and swipe down.'); }
      else if (dir === 'card') { card = part('card'); moved(); var cb = box(card); x1 = cb.cx; y1 = cb.cy + cb.h * .2; x2 = cb.cx; y2 = S.y - cb.h * .2; cap('Swipe the app up and off the top of the screen.'); }
      jump(F, x1, y1); F.s = 1.15; place(F); await fade(F, 1, 220); F.s = .95; place(F);
      if (ov) ov.style.opacity = '0';
      var showing = style && LB ? show(style, 900) : null;
      await tw(900, function (p) {
        jump(F, x1 + (x2 - x1) * p, y1 + (y2 - y1) * p);
        if (card) { setT(card, 'translate(0 ' + ((y2 - y1) * p).toFixed(1) + ')'); card.setAttribute('opacity', 1 - p * .9); keepOnce(card, 'opacity'); }
      });
      if (showing) await showing;
      await fade(F, 0, 260);
    }
    var kept = [];
    function keepOnce(el, attr) { if (kept.indexOf(el) < 0) { kept.push(el); keep(el, attr); undo.push(function () { kept = []; }); } }
    async function drag() {
      var knob = svg.querySelector('.bx-knob'); if (!knob) return;
      var max = +knob.getAttribute('data-travel') || 200, c = knob.querySelector('circle'), kx = +c.getAttribute('cx'), ky = +c.getAttribute('cy');
      var txt = svg.querySelector('.bx-slidetext'), dim = svg.querySelector('.bx-dim');
      if (txt) keep(txt, 'style'); if (dim) keep(dim, 'opacity');
      cap('Put your finger on the white button, and slide it all the way to the right.');
      if (ov) ov.style.opacity = '0';
      jump(F, kx, ky + FR); await fade(F, 1, 200); await moveTo(F, kx, ky, 300);
      await tw(1300, function (p) { setT(knob, 'translate(' + (p * max).toFixed(1) + ' 0)'); jump(F, kx + p * max, ky); if (txt) txt.style.opacity = String(Math.max(0, 1 - p * 1.6)); });
      await fade(F, 0, 250);
      svg.classList.add('bx-tilting'); undo.push(function () { svg.classList.remove('bx-tilting'); });
      if (dim) await tw(700, function (p) { dim.setAttribute('opacity', p); });
    }
    async function wait(kind) {
      if (kind === 'timer') {
        cap('Now wait about 30 seconds.');
        var g = mk('g', { opacity: 0 }), r = Math.min(S.width, S.height) * .2;
        mk('circle', { cx: scx, cy: scy, r: r, fill: 'none', stroke: 'rgba(255, 255, 255,.18)', 'stroke-width': 8 }, g);
        var arc = mk('circle', { cx: scx, cy: scy, r: r, fill: 'none', stroke: '#FFD36E', 'stroke-width': 8, 'stroke-linecap': 'round', transform: 'rotate(-90 ' + scx + ' ' + scy + ')' }, g);
        var t = mk('text', { x: scx, y: scy + r * .22, 'text-anchor': 'middle', 'class': 'bx-scrtext', 'font-size': (r * .62).toFixed(0), 'font-weight': 800 }, g);
        var L = 2 * Math.PI * r; await fade(g, 1, 250);
        await tw(4200, function (p) { arc.setAttribute('stroke-dasharray', (L * (1 - p)).toFixed(1) + ' 999'); t.textContent = String(Math.ceil(30 * (1 - p))); }, true);
        await fade(g, 0, 300); g.remove(); return;
      }
      if (kind === 'busy' || kind === 'winboot') {
        cap(kind === 'busy' ? 'Wait a minute, while the little circle spins.' : 'Give it a moment to start up.');
        var bg = null;
        if (kind === 'winboot') { bg = mk('rect', { x: S.x, y: S.y, width: S.width, height: S.height, fill: '#0A0807', opacity: LB ? 1 : 0 }); if (LB) { LA.setAttribute('opacity', 0); } }
        var sp = mk('g'), r2 = 14;
        for (var i = 0; i < 6; i++) mk('circle', { cx: scx + r2 * Math.cos(i * Math.PI / 3), cy: scy + r2 * Math.sin(i * Math.PI / 3), r: 2.6, fill: kind === 'busy' ? '#883820' : '#FFFBF4', opacity: .25 + i * .13 }, sp);
        await tw(2600, function (p) { sp.setAttribute('transform', 'rotate(' + (p * 720).toFixed(0) + ' ' + scx + ' ' + scy + ')'); }, true);
        sp.remove();
        if (kind === 'winboot' && LB) { shown = true; svg.classList.add('bx-show-b'); LB.setAttribute('opacity', 1); await tw(500, function (p) { bg.setAttribute('opacity', 1 - p); }); }
        if (bg) bg.remove(); return;
      }
      /* boot: the logo breathes, then the lock screen comes up */
      cap('Give it a minute to start up.');
      var logo = LA && LA.querySelector('circle');
      await tw(2200, function (p) { if (logo) logo.setAttribute('opacity', .55 + .4 * Math.abs(Math.sin(p * Math.PI * 2))); });
      await show('fade', 700);
    }
    async function look() {
      var hb = svg.querySelector('[data-part="homebtn"]'), x = scx, y;
      cap('Look at the front, just below the screen.');
      if (hb) { var b = box(hb); x = b.cx; y = b.cy; } else y = S.y + S.height + 6;
      var r = FR * 1.5, g = mk('g', { opacity: 0 });
      mk('circle', { cx: x, cy: y, r: r, fill: 'rgba(255, 197, 61,.18)', stroke: '#FFD36E', 'stroke-width': 4 }, g);
      await fade(g, 1, 300);
      await tw(1800, function (p) { var s = 1 + .14 * Math.sin(p * Math.PI * 4); g.setAttribute('transform', around(x, y, s)); });
      await fade(g, 0, 300); g.remove();
    }
    async function keypad() {
      var kp = svg.querySelector('.bx-la [data-part="keypad"]') || svg.querySelector('[data-part="keypad"]'); if (!kp) return;
      var keys = kp.querySelectorAll('circle'), dots = svg.querySelectorAll('.bx-pdot');
      cap('Tap the numbers of your passcode.');
      var order = [0, 4, 8, 9, 1, 6];
      jump(F, box(keys[0]).cx, box(keys[0]).cy + FR * 2); await fade(F, 1, 200);
      for (var i = 0; i < Math.min(6, dots.length); i++) {
        var kb = box(keys[order[i]]); await moveTo(F, kb.cx, kb.cy, 260);
        keep(keys[order[i]], 'fill'); keys[order[i]].setAttribute('fill', 'rgba(255, 255, 255,.65)'); keep(dots[i], 'fill'); dots[i].setAttribute('fill', '#FFFBF4');
        await sleep(120); keys[order[i]].setAttribute('fill', 'rgba(255, 255, 255,.2)');
      }
      await fade(F, 0, 250);
    }
    async function vslide(p, horiz) {
      var g = part(p); if (!g) return; var rs = g.querySelectorAll('rect'), fill = rs[1], knob = g.querySelector('circle');
      var b = box(rs[0]); horiz = horiz || b.w > b.h * 1.5;
      cap(horiz ? 'Drag it to the right, then back to the left.' : 'Drag it up, then back down.');
      keep(fill, horiz ? 'width' : 'y'); keep(fill, 'height'); if (knob) keep(knob, 'cx');
      var cur = horiz ? +fill.getAttribute('width') / b.w : +fill.getAttribute('height') / b.h;
      function at(l) {
        if (horiz) { fill.setAttribute('width', (b.w * l).toFixed(1)); if (knob) knob.setAttribute('cx', (b.x + b.w * l).toFixed(1)); return { x: b.x + b.w * l, y: b.cy }; }
        fill.setAttribute('y', (b.y + b.h * (1 - l)).toFixed(1)); fill.setAttribute('height', (b.h * l).toFixed(1)); return { x: b.cx, y: b.y + b.h * (1 - l) + 6 };
      }
      var pos = at(cur); jump(F, pos.x, pos.y + (horiz ? 0 : 4)); await fade(F, 1, 200);
      async function go(to, ms) { var fr = cur; await tw(ms, function (q) { cur = fr + (to - fr) * q; var ps = at(cur); jump(F, ps.x, ps.y); }); }
      await go(.95, 1000); await sleep(250); await go(.25, 1000); await sleep(200); await go(.6, 600);
      await fade(F, 0, 250);
    }
    async function grow() {
      var words = svg.querySelectorAll('.bx-la .bx-grow, .bx-grow'), base = [];
      Array.prototype.forEach.call(words, function (w) { keep(w, 'font-size'); base.push(+w.getAttribute('font-size')); });
      var g = part('textslider'), rs = g.querySelectorAll('rect'), fill = rs[1], knob = g.querySelector('circle'), b = box(rs[0]);
      keep(fill, 'width'); keep(knob, 'cx');
      cap('Drag the slider to the right, and watch the words grow.');
      var cur = +fill.getAttribute('width') / b.w, start = cur;
      function at(l) { fill.setAttribute('width', (b.w * l).toFixed(1)); knob.setAttribute('cx', (b.x + b.w * l).toFixed(1)); Array.prototype.forEach.call(words, function (w, i) { w.setAttribute('font-size', (base[i] * (1 + (l - start) * 1.1)).toFixed(1)); }); return b.x + b.w * l; }
      jump(F, at(.2), b.cy); cur = .2; await fade(F, 1, 200);
      await tw(1800, function (q) { cur = .2 + .78 * q; jump(F, at(cur), b.cy); });
      await fade(F, 0, 250);
    }
    async function plug() {
      var c = part('cable'); if (!c) return;
      var bolt = svg.querySelector('.bx-bolt');
      cap('Push the charging cable into the bottom of your ' + devName() + '.');
      if (bolt) { keep(bolt, 'opacity'); bolt.setAttribute('opacity', 0); }
      setT(c, 'translate(0 60)'); await sleep(300);
      await tw(1000, function (p) { setT(c, 'translate(0 ' + (60 * (1 - p)).toFixed(1) + ')'); });
      if (bolt) await tw(400, function (p) { bolt.setAttribute('opacity', p); });
      await battery(true);
    }
    async function battery(quiet) {
      var f = svg.querySelector('.bx-la .bx-bfill') || svg.querySelector('.bx-bfill'), bolt = svg.querySelector('.bx-bolt'); if (!f) return;
      if (!quiet) cap('Look at the battery picture at the top of the screen.');
      var b = box(f); keep(f, 'width');
      var bt = f.parentNode, bb = box(bt), g = mk('circle', { cx: bb.cx, cy: bb.cy, r: Math.max(bb.w, 18), fill: 'none', stroke: '#FFD36E', 'stroke-width': 4, opacity: 0 });
      await tw(2200, function (p) { f.setAttribute('width', (b.w * (.3 + .7 * p)).toFixed(1)); g.setAttribute('opacity', Math.sin(p * Math.PI)); if (bolt) bolt.setAttribute('opacity', .4 + .6 * Math.abs(Math.cos(p * Math.PI * 2))); });
      g.remove();
    }
    async function toggle(p, once) {
      var g = part(p); if (!g) return; var r = g.querySelector('rect'), b = box(g); keep(r, 'fill');
      var on = '#BF4E2C', off = 'rgba(255, 255, 255,.22)', cur = r.getAttribute('fill');
      if (once) { cur = on; r.setAttribute('fill', on); }
      for (var i = 0; i < (once ? 1 : 2); i++) {
        cap(once ? 'Tap ' + nm(p) + ' so it turns off.' : i === 0 ? 'Tap ' + nm(p) + ' once to turn it off.' : 'Tap it again to turn it back on.');
        jump(F, b.cx + FR * .4, b.cy + FR * 2.2); await fade(F, 1, 180); await moveTo(F, b.cx, b.cy, 420);
        F.s = .88; place(F); cur = cur === on ? off : on; r.setAttribute('fill', cur); await ripple(b.cx, b.cy); F.s = 1; place(F);
        await Promise.all([moveTo(F, b.cx + FR * .4, b.cy + FR * 2.2, 300), fade(F, 0, 300)]); await sleep(500);
      }
    }
    async function flip() {
      var sw = part('switch'); if (!sw) return; var sp = pressSpot(sw);
      cap('Flip the Ring/Silent switch toward the back of the phone.');
      jump(F, sp.ox, sp.oy); await fade(F, 1, 200); await moveTo(F, sp.x, sp.y, 500);
      keep(sw, 'style'); await tw(400, function (p) { setT(sw, 'translate(' + (-sp.dx * 3 * p) + ' 0)'); sw.style.fill = p > .5 ? '#E58A2B' : ''; });
      await Promise.all([moveTo(F, sp.ox, sp.oy, 300), fade(F, 0, 300)]);
    }
    async function pill(t) {
      var w = Math.min(S.width * .8, 160), x = scx - w / 2, y = S.y + (B.device === 'ipad' ? 30 : 46);
      var g = mk('g', { opacity: 0 }); mk('rect', { x: x, y: y, width: w, height: 30, rx: 15, fill: 'rgba(43, 33, 26,.85)' }, g);
      var tt = mk('text', { x: scx, y: y + 20, 'text-anchor': 'middle', 'class': 'bx-scrtext', 'font-size': 13, 'font-weight': 700 }, g); tt.textContent = t;
      await fade(g, 1, 250); await sleep(1300);
      undo.push(function () { g.remove(); });
    }
    async function lockopen() {
      var li = svg.querySelector('.bx-lb [data-part="lockicon"]') || svg.querySelector('[data-part="lockicon"]'); if (!li) return;
      var sh = li.querySelector('path'), b = box(li);
      cap('Look at the screen. The little lock opens when it sees you.');
      var scan = mk('rect', { x: b.cx - 22, y: b.cy - 22, width: 44, height: 44, rx: 12, fill: 'none', stroke: '#FFFBF4', 'stroke-width': 3, opacity: 0 });
      await tw(700, function (p) { scan.setAttribute('opacity', Math.sin(p * Math.PI)); });
      scan.remove();
      await tw(400, function (p) { setT(sh, 'translate(' + (3 * p).toFixed(1) + ' ' + (-4 * p).toFixed(1) + ')'); });
    }
    async function kb(up) {
      var k = part('kb'), h = part('hidekb'), kbx = box(k), dy = kbx.h + 4;
      if (up) {
        setT(k, 'translate(0 ' + dy + ')'); setT(h, 'translate(0 ' + dy + ')');
        await sleep(300); await tap('field');
        cap('The keyboard opens on its own.');
        await tw(600, function (p) { var y = (dy * (1 - p)).toFixed(1); setT(k, 'translate(0 ' + y + ')'); setT(h, 'translate(0 ' + y + ')'); });
      } else {
        await tap('hidekb');
        await tw(600, function (p) { var y = (dy * p).toFixed(1); setT(k, 'translate(0 ' + y + ')'); setT(h, 'translate(0 ' + y + ')'); });
      }
    }
    async function type(p, text) {
      var el = part(p); if (!el) return; var b = box(el);
      cap(p === 'pin' ? 'Type your PIN.' : 'Type ' + text + '.');
      var host = LA || top, cover = p === 'search' ? mk('rect', { x: b.x + 18, y: b.y + 3, width: b.w - 22, height: b.h - 6, fill: '#FFFBF4' }, host) : null;
      var t = mk('text', { x: b.x + (p === 'pin' ? 40 : 22), y: b.cy + 4, 'class': 'bx-dark', 'font-size': p === 'pin' ? 14 : 10, 'font-weight': 700 }, host);
      for (var i = 1; i <= text.length; i++) { t.textContent = text.slice(0, i); await sleep(260); }
      await sleep(300);
      undo.push(function () { t.remove(); if (cover) cover.remove(); });
    }
    function moved() { svg.classList.add('bx-moved'); undo.push(function () { svg.classList.remove('bx-moved'); }); }
    async function winAnim(kind) {
      var w = part('window'); if (!w) return; var b = box(w); moved();
      keep(w, 'opacity');
      if (kind === 'min') await tw(700, function (p) { setT(w, around(scx, S.y + S.height, 1 - .9 * p)); w.setAttribute('opacity', 1 - p); });
      else if (kind === 'max') { var sx = S.width / b.w, sy = (S.height - 34) / b.h; await tw(700, function (p) { var kx = 1 + (sx - 1) * p, ky = 1 + (sy - 1) * p; setT(w, 'translate(' + (b.x + (S.x - b.x) * p - kx * b.x).toFixed(1) + ' ' + (b.y + (S.y - b.y) * p - ky * b.y).toFixed(1) + ') scale(' + kx.toFixed(3) + ' ' + ky.toFixed(3) + ')'); }); }
      else await tw(500, function (p) { setT(w, around(b.cx, b.cy, 1 - .1 * p)); w.setAttribute('opacity', 1 - p); });
      await sleep(400);
    }
    async function mouseAct(kind) {
      var dev = svg.querySelector('.bx-dev'), lb = part('lbtn'), rb = part('rbtn'), wh = part('wheel');
      if (kind === 'move') {
        cap('Slide the mouse on the table.');
        await tw(1600, function (p) { setT(dev, 'translate(' + (Math.sin(p * Math.PI * 2) * 40).toFixed(1) + ' ' + (Math.sin(p * Math.PI * 4) * 8).toFixed(1) + ')'); });
        setT(dev, ''); return;
      }
      if (kind === 'wheel') {
        var wb = box(wh), rid = svg.querySelector('.bx-ridges');
        cap('Roll the wheel with one finger.');
        jump(F, wb.cx, wb.y + 6); await fade(F, 1, 200);
        for (var i = 0; i < 3; i++) await tw(500, function (p) { jump(F, wb.cx, wb.y + 6 + p * (wb.h - 12)); if (rid) setT(rid, 'translate(0 ' + ((p * 10) % 10).toFixed(1) + ')'); });
        await fade(F, 0, 250); return;
      }
      var el = kind === 'right' ? rb : lb, b = box(el), x = b.cx + (kind === 'right' ? -10 : 10), y = b.cy - 20;
      cap(kind === 'dbl' ? 'Press the left button twice, quickly.' : kind === 'right' ? 'Press the right button once.' : 'Press the left button once, and let go.');
      jump(F, x, y - FR * 2); await fade(F, 1, 200); await moveTo(F, x, y, 500);
      for (var k = 0; k < (kind === 'dbl' ? 2 : 1); k++) {
        el.classList.add('bx-pressed'); F.s = .9; place(F); await ripple(x, y); el.classList.remove('bx-pressed'); F.s = 1; place(F);
        await sleep(kind === 'dbl' ? 60 : 200);
      }
      await Promise.all([moveTo(F, x, y - FR * 2, 300), fade(F, 0, 300)]);
    }
    async function pad(kind) {
      var tp = part('touchpad'), b = box(tp);
      var tips = [F].concat(kind === 'tap2' || kind === 'scroll' ? [F2] : []);
      tips.forEach(function (f, i) { jump(f, b.cx - 10 + i * 20, b.cy); f.s = .45; place(f); });
      await fade(PTR, 1, 200);
      await Promise.all(tips.map(function (f) { return fade(f, 1, 200); }));
      if (kind === 'move') {
        cap('Slide one finger on the touchpad, and the pointer moves with it.');
        var p0 = { x: PTR.x, y: PTR.y };
        await tw(1600, function (p) { var ax = Math.sin(p * Math.PI * 2), ay = Math.sin(p * Math.PI); jump(F, b.cx + ax * b.w * .35, b.cy - ay * b.h * .25); jump(PTR, p0.x + ax * 80, p0.y - ay * 50); });
      } else if (kind === 'tap') {
        cap('Tap the touchpad once to select.');
        F.s = .38; place(F); await ripple(b.cx, b.cy); await ripple(PTR.x, PTR.y, '#BF4E2C'); F.s = .45; place(F);
      } else if (kind === 'tap2') {
        cap('Tap the touchpad with two fingers at once.');
        await ripple(b.cx, b.cy);
        var m = mk('g', { opacity: 0 }); mk('rect', { x: PTR.x + 6, y: PTR.y + 6, width: 86, height: 62, rx: 6, fill: '#FFFBF4', stroke: '#C4B6A9' }, m);
        for (var i = 0; i < 3; i++) mk('rect', { x: PTR.x + 16, y: PTR.y + 18 + i * 17, width: 60 - i * 10, height: 6, rx: 3, fill: '#DFD4C4' }, m);
        await fade(m, 1, 250); await sleep(1200); undo.push(function () { m.remove(); });
      } else if (kind === 'scroll') {
        cap('Slide two fingers up or down to scroll.');
        var body = svg.querySelector('.bx-la .bx-wbody'); if (body) keep(body, 'transform');
        await tw(1800, function (p) { var d = Math.sin(p * Math.PI); tips.forEach(function (f, i) { jump(f, b.cx - 10 + i * 20, b.cy + 6 - d * 12); }); if (body) body.setAttribute('transform', 'translate(0 ' + (-d * 30).toFixed(1) + ')'); });
      }
      await Promise.all(tips.map(function (f) { return fade(f, 0, 250); }));
    }
    async function tilt(kind) {
      var dev = svg.querySelector('.bx-dev'), c = { x: vb.width / 2, y: vb.height / 2 };
      svg.classList.add('bx-tilting'); undo.push(function () { svg.classList.remove('bx-tilting'); });
      if (kind === 'side') {
        cap('Now turn your iPad sideways.');
        await tw(900, function (p) { setT(dev, 'rotate(' + (-90 * p).toFixed(1) + ' ' + c.x + ' ' + c.y + ') ' + around(c.x, c.y, 1 - .25 * p)); }); await sleep(900);
        await tw(700, function (p) { setT(dev, 'rotate(' + (-90 * (1 - p)).toFixed(1) + ' ' + c.x + ' ' + c.y + ') ' + around(c.x, c.y, .75 + .25 * p)); });
        return;
      }
      cap('Stand your iPad up where you can see it.');
      await tw(1600, function (p) { setT(dev, 'rotate(' + (Math.sin(p * Math.PI * 2) * 5).toFixed(2) + ' ' + c.x + ' ' + (vb.height - 10) + ')'); });
    }
    async function ring() {
      var dev = svg.querySelector('.bx-dev'), ans = part('answer');
      cap('A call is coming in.');
      var b = ans ? box(ans) : null;
      for (var i = 0; i < 3; i++) {
        if (b) ripple(b.cx, b.cy, '#34C759');
        await tw(380, function (p) { setT(dev, 'translate(' + (Math.sin(p * Math.PI * 6) * 2.5).toFixed(1) + ' 0)'); });
      }
      setT(dev, '');
    }

    async function act(x) {
      var k = x[0];
      if (k === 'hold') return press(x[1], x[2], x[3]);
      if (k === 'press') return press(x[1], 0, x[2]);
      if (k === 'point') return point(x[1]);
      if (k === 'tap' || k === 'click') return tap(x[1], x[2]);
      if (k === 'swipe') return swipe(x[1], x[2]);
      if (k === 'drag') return drag();
      if (k === 'show') return show(x[1]).then(function () { return sleep(300); });
      if (k === 'wait') return wait(x[1]);
      if (k === 'look') return look();
      if (k === 'keypad') return keypad();
      if (k === 'vslide') return vslide(x[1]);
      if (k === 'hslide') return vslide(x[1], true);
      if (k === 'grow') return grow();
      if (k === 'plug') return plug();
      if (k === 'battery') return battery();
      if (k === 'toggle') return toggle(x[1], x[2]);
      if (k === 'flip') return flip();
      if (k === 'pill') return pill(x[1]);
      if (k === 'lockopen') return lockopen();
      if (k === 'kbup') return kb(true);
      if (k === 'kbdown') return kb(false);
      if (k === 'type') return type(x[1], x[2]);
      if (k === 'win') return winAnim(x[1]);
      if (k === 'mouse') return mouseAct(x[1]);
      if (k === 'pad') return pad(x[1]);
      if (k === 'tilt') return tilt(x[1]);
      if (k === 'ring') return ring();
    }
    function reset() {
      while (undo.length) { try { undo.pop()(); } catch (e) {} }
      while (top.firstChild) top.removeChild(top.firstChild);
      if (LA) { LA.setAttribute('opacity', 1); LA.removeAttribute('transform'); }
      if (LB) { LB.setAttribute('opacity', 0); LB.removeAttribute('transform'); }
      svg.classList.remove('bx-show-b'); shown = false; hud = null; level = .5;
      if (ov) ov.style.opacity = '';
      fig.classList.remove('bx-playing');
    }
    var plays = 0;
    async function play(times) {
      var me = run;
      if (btn) btn.hidden = true;
      try {
        for (var n = 0; n < times; n++) {
          reset(); fig.classList.add('bx-playing');
          F = finger(); F2 = finger(); PTR = win && scrEl ? cursor() : null;
          if (PTR) { jump(PTR, scx, scy); await fade(PTR, 1, 250); }
          await sleep(500);
          for (var i = 0; i < sc.a.length; i++) await act(sc.a[i]);
          if (PTR) await fade(PTR, 0, 300);
          cap((v(sc.e) || '') + (fig.classList.contains('bx-slidable') ? ' Now try sliding it yourself in the picture.' : '')); fig.classList.remove('bx-playing');
          plays++; if (plays === 1 && onFirst) onFirst();
          await sleep(2600);
        }
      } catch (e) { if (e !== CANCEL) throw e; return; }
      if (run === me && btn) { btn.hidden = false; btn.textContent = 'Watch it again'; }
    }
    var api = {
      play: function (t) { run = ++DEMO_RUN; curDemo = api; return play(t || 1); },
      showEnd: function () { if (LB) { LA.setAttribute('opacity', 0); LB.setAttribute('opacity', 1); svg.classList.add('bx-show-b'); } cap(v(sc.e) || ''); },
      layerOf: function (el) { return el && el.closest('.bx-lb') ? 'b' : 'a'; },
      showB: function () { if (LB) { LA.setAttribute('opacity', 0); LB.setAttribute('opacity', 1); svg.classList.add('bx-show-b'); } },
      reset: reset,
      stopFor: function () { run = -1; reset(); }
    };
    curDemo = api;
    return api;
  }

  /* ---------------- keep the screen on during a lesson ---------------- */
  var lock = null, wantLock = false;
  function holdScreen(on) {
    wantLock = on;
    if (!on) { if (lock) { try { lock.release(); } catch (e) {} lock = null; } return; }
    if (lock || !navigator.wakeLock || document.visibilityState !== 'visible') return;
    navigator.wakeLock.request('screen').then(function (l) { lock = l; l.addEventListener('release', function () { if (lock === l) lock = null; }); }).catch(function () {});
  }
  document.addEventListener('visibilitychange', function () { if (wantLock) holdScreen(true); });

  /* ---------------- views ---------------- */
  function modelPicker(where) {
    if (!M) return '';
    var m = model();
    return '<div class="bx-model' + (where === 'lesson' ? ' slim' : '') + '" role="group" aria-label="' + esc(M.ask) + '"><p>' + em(where === 'lesson' ? M.short : M.ask) + '</p><div class="bx-opts">' +
      M.options.map(function (o) { return '<button type="button" class="bx-opt" data-model="' + o.id + '" aria-pressed="' + ((where === 'lesson' || chosen()) && m === o.id) + '"><b>' + esc(o.label) + '</b>' + (where === 'lesson' ? '' : '<small>' + esc(o.sub) + '</small>') + '</button>'; }).join('') + '</div></div>';
  }
  function list() {
    stopDemo(); curDemo = null;
    holdScreen(false); document.body.classList.remove('bx-in-lesson');
    var done = store().done || {}, count = B.lessons.filter(function (l) { return done[l.key]; }).length;
    app.innerHTML = '<a class="pg-back" href="/play/basics/">&#8592; Choose a different device</a>' +
      '<section class="bx-head"><div class="bx-head-art" aria-hidden="true">' + draw({ s: B.device === 'windows' ? 'window' : 'home' }) + '</div><div><p class="eyebrow">Shortcut Climb, the basics</p><h1>' + em(B.title) + '</h1><p>' + em(B.lede) + '</p></div></section>' +
      '<section class="bx-calm"><span class="bx-calm-orb" aria-hidden="true"></span><div><h2>You can&#8217;t break it</h2><p>' + em(B.calm) + '</p></div></section>' +
      modelPicker('list') +
      '<div class="pg-progress"><span>' + count + ' of ' + B.lessons.length + ' done</span><span class="bar"><i style="width:' + Math.round(count / B.lessons.length * 100) + '%"></i></span></div>' +
      '<ul class="pg-list">' + B.lessons.map(function (l, i) {
        return '<li><button type="button" class="pg-move' + (done[l.key] ? ' done' : '') + '" data-open="' + esc(l.key) + '">' + tile(l.icon) +
          '<span class="pg-txt"><b>' + esc(v(l.title)) + '</b><small>' + esc(v(l.sub)) + '</small></span><span class="num">' + (done[l.key] ? 'Done' : 'Lesson ' + (i + 1)) + '</span></button></li>';
      }).join('') + '</ul>' + helpCard() +
      (B.next ? '<section class="card bx-next"><h2>' + em(B.next.title) + '</h2><p class="lede">' + em(B.next.text) + '</p><a class="gk-btn gold" href="' + esc(B.next.href) + '">' + esc(B.next.button) + '</a></section>' : '');
  }
  function helpCard() {
    var H = B.help;
    return '<section class="card bx-help" id="help" aria-labelledby="bxHelp">' + tile('help') + '<div><h2 id="bxHelp">When to ask for help</h2><p>' + em(H.lede) + '</p><ul>' + H.when.map(function (w) { return '<li>' + em(v(w)) + '</li>'; }).join('') + '</ul>' +
      '<p class="bx-person">' + em(H.person) + '</p><a class="gk-btn blue bx-tel" href="mailto:help@tristianwalker.com">Email for help</a>' + srcLine(H.src) + '</div></section>';
  }

  var cur = null, si = 0;
  function lesson(key) {
    var i = -1; B.lessons.forEach(function (l, j) { if (l.key === key) i = j; }); if (i < 0) return list();
    cur = B.lessons[i]; si = 0;
    document.body.classList.add('bx-in-lesson'); holdScreen(true);
    renderStep(true);
  }
  function steps() { return cur.steps.filter(function (s) { return !s.only || s.only === model(); }); }
  function renderStep(first) {
    var S = steps(), s = S[si], i = B.lessons.indexOf(cur), last = si === S.length - 1;
    if (window.CWOM) try { CWOM.stop(); } catch (e) {}
    var sc = scriptFor(cur, cur.steps.indexOf(s)), a = v(s.art) || {}, orb = s.orb && v(s.orb);
    if (sc) { var a2 = {}; for (var kk in a) a2[kk] = a[kk]; if (sc.f) a2.from = sc.f; if (sc.t) a2.to = sc.t; a = a2; }
    app.innerHTML = '<button type="button" class="pg-back" data-bx="list">&#8592; All the lessons</button>' +
      '<section class="bx-lesson"><div class="bx-artcol"><figure class="bx-art" role="img" aria-label="' + esc(alt(a)) + '">' + draw(a) + '</figure>' +
      (sc ? '<div class="bx-play"><p class="bx-cap bx-try">' + (RM ? 'Tap Show me to watch how it&#8217;s done.' : '&#160;') + '</p><button type="button" class="gk-btn plain bx-replay" data-bx="replay"' + (RM ? '' : ' hidden') + '>Show me</button></div>' : '') +
      (M && cur.key !== 'which' ? modelPicker('lesson') : '') + '</div>' +
      '<div class="bx-txt"><p class="eyebrow">Lesson ' + (i + 1) + ' of ' + B.lessons.length + '</p><h2 tabindex="-1">' + em(v(cur.title)) + '</h2>' +
      (first && cur.why ? '<p class="bx-why">' + em(v(cur.why)) + '</p>' : '') +
      '<ol class="bx-dots" aria-label="Step ' + (si + 1) + ' of ' + S.length + '">' + S.map(function (x, k) { return '<li class="' + (k < si ? 'past' : k === si ? 'now' : '') + '"></li>'; }).join('') + '</ol>' +
      '<p class="bx-stepno">Step ' + (si + 1) + ' of ' + S.length + '</p>' +
      '<p class="bx-say">' + em(v(s.say)) + '</p>' +
      (orb ? '<p class="cwm-note" data-orb="' + esc(orb.v || 'spotlight') + '" data-orb-on=\'.bx-art [data-part="' + esc(orb.on) + '"]\'><span class="cwm-seat" aria-hidden="true"></span><span class="cwm-t">' + esc(orb.t) + '</span></p>' : '') +
      (s.pick ? '<div class="bx-opts big">' + M.options.map(function (o) { return '<button type="button" class="bx-opt" data-model="' + o.id + '" data-pick="1" aria-pressed="' + (chosen() && model() === o.id) + '"><b>' + esc(o.label) + '</b><small>' + esc(o.sub) + '</small></button>'; }).join('') + '</div>' : '') +
      '<div class="bx-ask"><p class="bx-q">' + (last ? 'Did that work?' : 'Did that work?') + '</p><div class="bx-acts">' +
      '<button type="button" class="gk-btn gold" data-bx="yes">' + (last ? 'Yes. I finished this lesson' : 'Yes, it worked. Next step') + '</button>' +
      '<button type="button" class="gk-btn plain" data-bx="stuck" aria-expanded="false" aria-controls="bxStuck">I&#8217;m stuck</button></div>' +
      '<div class="bx-stuck" id="bxStuck" hidden><p>' + em(v(s.stuck) || B.stuckDefault) + '</p><p class="bx-stuck-more">Still stuck? That&#8217;s all right. <a href="#help" data-bx="help">See when to ask for help</a>.</p></div></div>' +
      (si > 0 ? '<button type="button" class="bx-backstep" data-bx="prev">&#8592; Go back a step</button>' : '') +
      (cur.note && last ? '<p class="pg-note">' + em(v(cur.note)) + '</p>' : '') +
      srcLine(v(s.src) || cur.src) + '</div></section>';
    var fig = app.querySelector('.bx-art'); light(fig, a);
    stopDemo(); curDemo = null;
    var note = app.querySelector('.cwm-note');
    function orbGo() { if (note && note.isConnected && window.CWOM && !CWOM.calm()) CWOM.play(note); }
    var dm = sc ? demo(fig, sc, app.querySelector('.bx-cap'), app.querySelector('.bx-replay'), function () { setTimeout(orbGo, 300); }) : null;
    if (svgHas(fig, '.bx-knob')) slidable(fig);
    if (dm) { if (RM) dm.showEnd(); else setTimeout(function () { if (curDemo === dm) dm.play(2); }, 350); }
    else if (note) setTimeout(orbGo, 650);
    var h = app.querySelector('h2'); if (h) h.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
  /* The power off slider in the drawing really slides (Tristian, November 28, 2026: "The picture won't slide").
     The knob is tiny on a phone, so a sideways drag anywhere on the picture moves it; an up-and-down drag
     still scrolls the page (touch-action: pan-y). Past 85% it finishes, the screen goes dark, and the
     Yes button is pointed out. Short of that, it springs back, the same as the real thing. */
  function slidable(fig) {
    var svg = fig.querySelector('svg'), knob = svg && svg.querySelector('.bx-knob'); if (!knob) return;
    var max = +knob.getAttribute('data-travel') || 200, txt = svg.querySelector('.bx-slidetext'), dim = svg.querySelector('.bx-dim'),
      ov = svg.querySelector('.bx-ov'), ring = svg.querySelector('.bx-ring'), tip = app.querySelector('.bx-try');
    var id = null, x0 = 0, k = 0, done = false, practicing = false;
    fig.classList.add('bx-slidable');
    function units() { var r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal; return r.width ? Math.max(vb.width / r.width, vb.height / r.height) : 1; }
    function set(n, anim) {
      k = Math.max(0, Math.min(max, n));
      knob.style.transition = anim && !RM ? 'transform .3s ease' : 'none';
      knob.setAttribute('transform', 'translate(' + k.toFixed(1) + ' 0)');
      if (txt) txt.style.opacity = String(Math.max(0, 1 - k / (max * .6)));
    }
    var u = 1;
    fig.addEventListener('pointerdown', function (e) {
      if (curDemo && fig.classList.contains('bx-playing') || (curDemo && !practicing)) { curDemo.stopFor(); if (knob.closest('.bx-lb')) curDemo.showB(); practicing = true; done = false; k = 0; set(0, false); var rb = app.querySelector('.bx-replay'); if (rb) { rb.hidden = false; rb.textContent = 'Watch it again'; } }
      if (done || id !== null) return;
      id = e.pointerId; x0 = e.clientX; u = units();
      try { fig.setPointerCapture(id); } catch (x) {}
      if (ov) ov.style.display = 'none'; if (ring) ring.style.display = 'none';
    });
    fig.addEventListener('pointermove', function (e) { if (e.pointerId !== id) return; set((e.clientX - x0) * u, false); });
    function end(e) {
      if (e.pointerId !== id) return; id = null;
      if (k >= max * .85) {
        done = true; set(max, true);
        if (dim) { dim.style.transition = RM ? 'none' : 'opacity .8s ease .25s'; dim.setAttribute('opacity', '1'); }
        if (tip) tip.textContent = 'That\u2019s it. On your iPad, the screen goes dark the same way. Now try it there.'.replace('iPad', B.device === 'iphone' ? 'iPhone' : 'iPad');
        var y = app.querySelector('[data-bx="yes"]'); if (y) y.classList.add('bx-nudge');
        if (window.GameKit && GameKit.play) try { GameKit.play('star'); } catch (x) {}
      } else {
        var moved = k >= 4; set(0, true);
        if (!moved) { if (ov) ov.style.display = ''; if (ring) ring.style.display = ''; }
        if (tip && moved) tip.textContent = 'Almost. Keep your finger down and slide it all the way to the right end.';
      }
    }
    fig.addEventListener('pointerup', end); fig.addEventListener('pointercancel', end);
  }
  function svgHas(fig, q) { return !!fig.querySelector(q); }
  function finish() {
    var d = store(); d.done = d.done || {}; d.done[cur.key] = new Date().toISOString().slice(0, 10); store(d);
    if (window.GameKit && GameKit.play) GameKit.play('star');
    var i = B.lessons.indexOf(cur), nx = B.lessons[i + 1], n = B.lessons.filter(function (l) { return d.done[l.key]; }).length;
    if (window.ScFun) try { ScFun.tried(n, B.lessons.length, app.querySelector('[data-bx="yes"]')); } catch (e) {}
    if (window.CWOM) try { CWOM.stop(); } catch (e) {}
    stopDemo(); curDemo = null;
    app.innerHTML = '<button type="button" class="pg-back" data-bx="list">&#8592; All the lessons</button>' +
      '<section class="card bx-done"><p class="eyebrow">Lesson ' + (i + 1) + ' of ' + B.lessons.length + '</p><h2 tabindex="-1">Well done. You finished <em>' + esc(String(v(cur.title)).replace(/\*/g, '')) + '</em>.</h2>' +
      '<p class="lede">You&#8217;ve finished ' + n + ' of ' + B.lessons.length + ' lessons. Take a break whenever you like, because your place is saved on this device.</p>' +
      '<div class="bx-acts">' + (nx ? '<a class="gk-btn gold" href="#' + esc(nx.key) + '">Next: ' + esc(v(nx.title)) + '</a>' : '') + '<button type="button" class="gk-btn plain" data-bx="list">Back to the list</button></div></section>';
    var h = app.querySelector('h2'); if (h) h.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
  function route() { var h = location.hash.slice(1); if (h === 'help') { list(); var el = document.getElementById('help'); if (el) el.scrollIntoView(); return; } if (h) lesson(h); else list(); }
  window.BasicsDraw = { iphone: iphone, ipad: ipad, laptop: laptop, mouse: mouse, light: light };
  if (!app || !window.BASICS) return;
  app.addEventListener('click', function (e) {
    var o = e.target.closest('[data-open]'); if (o) { location.hash = o.getAttribute('data-open'); return; }
    var mo = e.target.closest('[data-model]');
    if (mo) {
      setModel(mo.getAttribute('data-model'));
      if (cur && document.body.classList.contains('bx-in-lesson')) { si = Math.min(si, steps().length - 1); if (mo.hasAttribute('data-pick')) { si = Math.min(si + 1, steps().length - 1); } renderStep(false); }
      else list();
      return;
    }
    var b = e.target.closest('[data-bx]'); if (!b) return;
    var a = b.getAttribute('data-bx');
    if (a === 'replay') { if (curDemo) curDemo.play(1); return; }
    if (a === 'list') { e.preventDefault(); history.pushState(null, '', location.pathname); cur = null; if (window.CWOM) try { CWOM.stop(); } catch (x) {} list(); window.scrollTo(0, 0); }
    else if (a === 'yes') { if (si < steps().length - 1) { si++; renderStep(false); } else finish(); }
    else if (a === 'prev') { if (si > 0) { si--; renderStep(false); } }
    else if (a === 'stuck') {
      var box = document.getElementById('bxStuck'); box.hidden = !box.hidden; b.setAttribute('aria-expanded', String(!box.hidden));
      if (!box.hidden) { box.setAttribute('tabindex', '-1'); box.focus({ preventScroll: true }); box.scrollIntoView({ block: 'nearest', behavior: RM ? 'auto' : 'smooth' }); }
    }
    else if (a === 'help') { e.preventDefault(); history.pushState(null, '', location.pathname + '#help'); cur = null; route(); }
  });
  window.addEventListener('hashchange', route);
  srcReady.then(route, route);
})();
