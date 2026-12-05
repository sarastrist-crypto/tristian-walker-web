/* =========================================================================
   Phone guidebook engine (Tristian, November 25, 2026: "two separate
   tutorials: one that's for the keyboard and one that's for the cell phone,
   not blended together"). The page sets window.PHONE_GUIDE = { os, title,
   moves: [...] } and includes this file. Each move draws a phone (scene) and
   plays its steps: every step lights its line in the list and runs its
   actions on the drawing, so the picture keeps step with the words.

   Step actions:
     in:k            show the element marked data-k="k"     out:k  hide it
     cls:k:c         add class c                            rm:k:c remove it
     go:@k           move the fingertip to the middle of element k
     go:x,y          move the fingertip to x%, y% of the screen
     tap / hold      fingertip ring, a quick tap or a press and hold
     lift            the fingertip leaves the glass
     go2 / tap2 / lift2  the same for a second finger (two-finger moves)
   Each step's words are also read aloud by Grace when sound is on; the
   picture waits for her to finish before the next step starts.
   Every fact on a page carries its source and the date it was read.
   ========================================================================= */
(function () {
  'use strict';
  var G = window.PHONE_GUIDE; if (!G) return;
  var app = document.getElementById('pg-app'); if (!app) return;
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var KEY = 'phone-guide:' + G.os;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function em(s) { return esc(s).replace(/\*([^*]+)\*/g, '<em>$1</em>'); }
  function store(v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(KEY) || '{}'); localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { return {}; } }

  /* jewel-tile glyphs: white stroke, one gold shape */
  var Y = '#FFD36E', W = 'stroke="#FFFBF4" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round"';
  var ICON = {
    update: '<path d="M18.6 9.2A7 7 0 1 0 19 13.5" ' + W + '/><path d="M19.2 4.8v4.6h-4.6" ' + W + '/><path d="M12 7.6v6.3M9.2 11.3l2.8 2.8 2.8-2.8" fill="none" stroke="' + Y + '" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
    camera: '<g transform="translate(0 -0.5)">' + '<path d="M4 8.5h3l1.5-2.5h7L17 8.5h3v10.5H4z" ' + W + '/><circle cx="12" cy="13.5" r="3.2" fill="' + Y + '"/>' + '</g>',
    copy: '<g transform="translate(0 -0.5)">' + '<rect x="4" y="4" width="11" height="13" rx="2" ' + W + '/><rect x="9" y="8" width="11" height="13" rx="2" fill="' + Y + '"/>' + '</g>',
    mic: '<g transform="translate(0 -0.25)">' + '<rect x="9" y="3.5" width="6" height="11" rx="3" fill="' + Y + '"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" ' + W + '/>' + '</g>',
    text: '<g transform="translate(-0.35 0.25)">' + '<path d="M3.5 19L8.5 5.5h1.5l5 13.5M5.4 14.5h7.7" ' + W + '/><path d="M18 4.5l3.2 4.3h-6.4z" fill="' + Y + '"/><path d="M18 9v6.5" ' + W + '/>' + '</g>',
    photo: '<rect x="3.5" y="5" width="17" height="14" rx="2.2" ' + W + '/><path d="M7 15l3.5-4 3 3 2-2 2.5 3" ' + W + '/><circle cx="16" cy="9" r="1.8" fill="' + Y + '"/>',
    share: '<g transform="translate(0 0.5)">' + '<path d="M12 3.5v11M8 7.5l4-4 4 4" ' + W + '/><path d="M6 11v8.5h12V11" ' + W + '/><circle cx="12" cy="14.5" r="1.9" fill="' + Y + '"/>' + '</g>',
    voice: '<g transform="translate(0 -1.5)">' + '<path d="M5 6.5h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-8l-4.5 3v-3H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2z" ' + W + '/><circle cx="12" cy="12" r="1.9" fill="' + Y + '"/>' + '</g>',
    drag: '<g transform="translate(0 -0.25)">' + '<rect x="3" y="3" width="9.5" height="7.5" rx="1.6" fill="' + Y + '"/><path d="M5.5 12.5v2.2a2.3 2.3 0 0 0 2.3 2.3h2.2M8.5 15l2 2-2 2" ' + W + '/><path d="M14.5 12h5a1.5 1.5 0 0 1 1.5 1.5v4.5a1.5 1.5 0 0 1-1.5 1.5H17l-2.5 2v-2a1.5 1.5 0 0 1-1.5-1.5v-4.5a1.5 1.5 0 0 1 1.5-1.5z" ' + W + '/>' + '</g>',
    cursor: '<rect x="3" y="15" width="18" height="5.5" rx="2" ' + W + '/><path d="M4.5 9h15M7 6.5L4.5 9 7 11.5M17 6.5L19.5 9 17 11.5" ' + W + '/><rect x="10.9" y="3.5" width="2.2" height="11" rx="1.1" fill="' + Y + '"/>',
    speak: '<g transform="translate(-0.2 0)">' + '<path d="M4 9.5h3.5l4.5-4v13l-4.5-4H4z" ' + W + '/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" ' + W + '/><path d="M4 9.5h3.5v5H4z" fill="' + Y + '"/>' + '</g>',
    knock: '<rect x="6" y="3" width="12" height="18" rx="2.6" ' + W + '/><circle cx="12" cy="12" r="3.2" fill="' + Y + '"/><path d="M2.5 9.5v5M21.5 9.5v5" ' + W + '/>',
    page: '<rect x="6" y="2.5" width="12" height="19" rx="2" ' + W + '/><path d="M9 6.5h6M9 9.5h6M9 12.5h3.5" ' + W + '/><path d="M8.8 15.3l3.2 3.2 3.2-3.2" fill="none" stroke="' + Y + '" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
    scan: '<path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16" ' + W + '/><rect x="8" y="7.5" width="8" height="9" rx="1" fill="' + Y + '"/>',
    shorthand: '<rect x="2.5" y="8" width="7.5" height="8" rx="1.8" ' + W + '/><path d="M5 12h2.5M11.5 12h2.5M12.8 10.6l1.4 1.4-1.4 1.4" ' + W + '/><rect x="15.5" y="6" width="6" height="12" rx="1.8" fill="' + Y + '"/>',
    circle: '<g transform="translate(0.19 0.93)">' + '<path d="M17.5 6.5C15.5 4 9 3.5 5.6 6.4 2.6 9 3.2 14.5 7 16.6c3.8 2.1 10 1.2 12.1-2.2 1.6-2.6.7-5.8-1.3-7.4l-2-1" ' + W + '/><rect x="8.5" y="8" width="7" height="6" rx="1.4" fill="' + Y + '"/>' + '</g>',
    glide: '<g transform="translate(0 -0.75)">' + '<rect x="3" y="9" width="18" height="11" rx="2" ' + W + '/><path d="M6.5 12.5h.5M10 12.5h.5M13.5 12.5h.5M17 12.5h.5M7.5 16.5h9" ' + W + '/><path d="M5 6.5c2.5 2.5 4.5-1.5 7 .5s4 1 7-1.5" fill="none" stroke="' + Y + '" stroke-width="2.2" stroke-linecap="round"/>' + '</g>',
    apps: '<rect x="2.5" y="6" width="6" height="12" rx="1.6" ' + W + '/><rect x="15.5" y="6" width="6" height="12" rx="1.6" ' + W + '/><rect x="9" y="4" width="6" height="16" rx="1.8" fill="' + Y + '"/>',
    draft: '<g transform="translate(0 -1.6)">' + '<rect x="3" y="5.5" width="14" height="10" rx="1.6" ' + W + '/><path d="M3.5 6.5l6.5 4.8 6.5-4.8" ' + W + '/><path d="M13 19.5l5.8-5.8 2.2 2.2-5.8 5.8H13z" fill="' + Y + '"/>' + '</g>'
  };
  function words(t, step) { return String(t).split(' ').map(function (w, i) { return '<span style="transition-delay:' + (i * (step || .22)).toFixed(2) + 's">' + esc(w) + ' </span>'; }).join(''); }
  /* Tile family by what the move is about (brand/tokens/tiles.css): violet
     pictures and AI, azure the phone's own tools, ember talking, ocean
     settings and papers, cobalt getting around. */
  var FAM = { update: 'ocean', camera: 'violet', copy: 'azure', mic: 'ember', text: 'ocean', photo: 'violet', share: 'violet', voice: 'violet', drag: 'violet', cursor: 'azure', speak: 'azure', knock: 'azure', page: 'violet', scan: 'ocean', shorthand: 'azure', circle: 'violet', glide: 'azure', apps: 'cobalt', draft: 'violet' };
  function tile(name) { return '<span class="tile tf-' + (FAM[name] || 'azure') + '" aria-hidden="true"><svg viewBox="0 0 24 24">' + (ICON[name] || ICON.copy) + '</svg></span>'; }
  var MIC = '<svg viewBox="0 0 24 24"><rect x="9" y="3.5" width="6" height="11" rx="3" fill="#2B211A"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" stroke="#2B211A" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
  var SPARK = '<svg viewBox="0 0 24 24" width="60%" height="60%"><path d="M12 3l2 6.5L20.5 12 14 14l-2 7-2-7-6.5-2L10 9.5z" fill="#FFFBF4"/></svg>';

  /* ---------------- the phone and its side buttons ---------------- */
  function buttons(os) {
    function b(side, top, h, k, lab) { return '<span class="ph-btn ' + side + '" style="top:' + top + '%;height:' + h + '%"' + (k ? ' data-k="' + k + '"' : '') + '>' + (lab ? '<span class="ph-lab">' + esc(lab) + '</span>' : '') + '</span>'; }
    return os === 'ios'
      ? b('l', 14, 5, '', '') + b('l', 22, 9, 'volup', 'Volume up') + b('l', 33, 9, '', '') + b('r', 24, 14, 'side', 'Side button')
      : b('r', 20, 8, 'power', 'Power') + b('r', 32, 8, '', '') + b('r', 41, 8, 'voldown', 'Volume down');
  }
  function kb(os) {
    var mic = '<span class="mic" data-k="mic">' + MIC + '</span>';
    var rows = '<div class="row"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="row"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>';
    return os === 'ios'
      ? '<div class="kb" data-k="kb">' + rows + '<div class="row"><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="row"><i data-k="globe"></i><i class="w" data-k="space"></i><i></i>' + mic + '</div></div>'
      : '<div class="kb" data-k="kb"><div class="tools"><span style="flex:1"></span>' + mic + '</div>' + rows + '<div class="row"><i></i><i class="w" data-k="space"></i><i></i></div></div>';
  }
  function lettersKb() { // a keyboard with real letters, for gliding from key to key
    return '<div class="kb letters" data-k="kb">' + ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'].map(function (r) {
      return '<div class="row">' + r.split('').map(function (c) { return '<i data-k="k-' + c + '">' + c + '</i>'; }).join('') + '</div>';
    }).join('') + '<div class="row"><i></i><i class="w" data-k="space"></i><i></i></div></div>';
  }
  var FLOWER = (function () { // a sunflower, the subject of a garden photo
    var pet = ''; for (var a = 0; a < 360; a += 30) pet += '<ellipse cx="30" cy="12" rx="4.6" ry="10" fill="#FFD36E" transform="rotate(' + a + ' 30 26)"/>';
    return '<svg viewBox="0 0 60 80" aria-hidden="true"><path d="M30 40v38" stroke="#3F8F4A" stroke-width="3.4"/><path d="M30 64c-8-6-14-4-17 0 6 3 12 3 17 0zM30 56c8-6 14-4 17 0-6 3-12 3-17 0z" fill="#4FA65A"/>' + pet + '<circle cx="30" cy="26" r="8.5" fill="#6B3F1E"/></svg>';
  })();
  function claudeAnswer() {
    return '<div class="sc"><div class="sc-top"><span class="av" style="background:linear-gradient(150deg,#9B4024,#BF4E2C)"></span>Claude</div>' +
      '<div class="bub me">What does patient responsibility mean?</div>' +
      '<div class="note-card reader" data-k="reader"><b class="who">CLAUDE</b>' + words('It is the part of the bill you pay yourself, after your insurance has paid its share.', .26) + '</div></div>';
  }
  function settingsPanel(k, title, label) {
    return '<div class="panel" data-k="' + k + '"><div class="sc-top">' + esc(title) + '</div><div class="set-row tog-row">' + esc(label) + '<span class="tog" data-k="' + k + '-tog"></span></div></div>';
  }
  var SCENE = {
    update: function (os) {
      var st = '<span class="st-ic" data-k="wifi">Wi-Fi</span><span class="st-ic bolt" data-k="bolt">' + (os === 'ios' ? 'Charging' : 'Charging 75%+') + '</span>';
      if (os === 'ios') {
        return '<div class="sc"><div class="sc-top">Settings' + st + '</div>' +
          '<div class="set-row" data-k="wifirow"><i></i>Wi-Fi<span class="val">Home</span></div><div class="set-row" data-k="r1"><i></i>General</div>' +
          '<div class="set-row"><i></i>Display &amp; Brightness</div><div class="set-row"><i></i>Accessibility</div></div>' +
          '<div class="panel" data-k="pgen"><div class="sc-top">General</div><div class="set-row" data-k="gabout"><i></i>About</div>' +
          '<div class="set-row" data-k="gsu"><i></i>Software Update</div><div class="set-row"><i></i>iPhone Storage</div><div class="set-row"><i></i>Keyboard</div></div>' +
          '<div class="panel" data-k="pabout"><div class="sc-top"><span class="back" data-k="back1">‹ General</span>About</div><div class="set-row">Name<span class="val">iPhone</span></div>' +
          '<div class="set-row" data-k="ver">iOS Version<span class="val">26</span></div><div class="set-row">Model Name<span class="val">iPhone</span></div></div>' +
          '<div class="panel" data-k="psu"><div class="sc-top">Software Update</div><div class="upd-card"><b>iOS 27</b><small>Apple Inc.</small>' +
          '<p>A new version of iOS is ready to install.</p><span class="upd-btn" data-k="dl">Download and Install</span>' +
          '<div class="upd-prog" data-k="prog"><div class="ubar" data-k="bar"><b></b></div><small class="dling">Downloading</small><small class="dled">Downloaded. Follow the steps to install.</small></div></div>' +
          '<div class="set-row" data-k="auto"><i></i>Automatic Updates</div></div>' +
          '<div class="panel" data-k="pauto"><div class="sc-top">Automatic Updates</div>' +
          '<div class="set-row tog-row" data-k="autorow">Automatically Install<span class="tog" data-k="autotog"></span></div>' +
          '<div class="set-row tog-row">Automatically Download<span class="tog on"></span></div></div>';
      }
      return '<div class="sc"><div class="sc-top">Settings' + st + '</div>' +
        '<div class="set-row" data-k="wifirow"><i></i>Network &amp; internet<span class="val">Home</span></div><div class="set-row"><i></i>Display</div>' +
        '<div class="set-row" data-k="rsys"><i></i>System</div><div class="set-row" data-k="rabout"><i></i>About phone</div></div>' +
        '<div class="panel" data-k="pabout"><div class="sc-top"><span class="back arrow" data-k="back1">←</span>About phone</div><div class="set-row">Device name<span class="val">Phone</span></div>' +
        '<div class="set-row" data-k="ver">Android version<span class="val">15</span></div><div class="set-row">Build number</div></div>' +
        '<div class="panel" data-k="psys"><div class="sc-top">System</div><div class="set-row"><i></i>Languages</div>' +
        '<div class="set-row" data-k="gsu"><i></i>Software updates</div><div class="set-row"><i></i>Date &amp; time</div></div>' +
        '<div class="panel" data-k="psu"><div class="sc-top">Software updates</div><div class="upd-card"><b>System update</b>' +
        '<p>An update is ready for your phone.</p><span class="upd-btn" data-k="dl">Download and install</span>' +
        '<div class="upd-prog" data-k="prog"><div class="ubar" data-k="bar"><b></b></div><small class="dling">Downloading</small><small class="dled">Downloaded. Follow the steps to install.</small></div></div></div>' +
        '<div class="panel" data-k="pplay"><div class="sc-top">Google Play<span class="pfp" data-k="pfp">M</span></div>' +
        '<div class="play-grid"><i></i><i></i><i></i><i></i><i></i><i></i></div>' +
        '<div class="menu pmenu" data-k="pmenu"><span data-k="mad">Manage apps &amp; device</span><span>Settings</span></div></div>' +
        '<div class="panel" data-k="pmanage"><div class="sc-top">Manage apps &amp; device</div><p class="upd-h">Updates available</p>' +
        '<div class="set-row app-row"><i class="chrome"></i>Chrome<span class="upd-btn sm" data-k="chup">Update</span></div>' +
        '<div class="ubar app-bar" data-k="chbar"><b></b></div><p class="upd-ok" data-k="chdone">Chrome is up to date</p></div>';
    },
    shot: function (os) {
      return '<div class="sc"><div class="sc-top"><span class="av"></span>Ellie</div>' +
        '<div class="bub">The recital is Saturday at 2 o\'clock!</div><div class="bub">Save me a seat by the front?</div>' +
        '<div class="bub me">Wouldn\'t miss it.</div></div><div class="flash" data-k="flash"></div><div class="thumb" data-k="thumb"><i></i><i></i></div>' +
        '<div class="toast" data-k="toast">' + (os === 'ios' ? 'Saved to Photos' : 'Screenshot saved') + '</div>';
    },
    copy: function () {
      return '<div class="sc"><div class="sc-top"><span class="av"></span>Ellie</div>' +
        '<div class="bub" style="margin-top:16cqw">The recital is <span class="mk" data-k="w1">Saturday</span><span class="mk" data-k="w2"> at 2 o\'clock</span>. Save me a seat!</div>' +
        '<div class="field" data-k="field"><span class="ph-hint">Text message to Sam</span><span class="in" data-k="pasted">Saturday at 2 o\'clock</span></div></div>' +
        '<div class="menu" data-k="m1" style="left:14%;top:15%"><span>Cut</span><span data-k="copybtn">Copy</span><span>Share</span></div>' +
        '<div class="menu" data-k="m2" style="left:30%;bottom:16%"><span data-k="pastebtn">Paste</span></div>';
    },
    voice: function (os) {
      return '<div class="sc"><div class="sc-top"><span class="av"></span>Sam</div>' +
        '<div class="note-card" data-k="field"><span class="typed" data-k="typed">' + words('Running ten minutes late, see you soon.') + '</span><span class="caret"></span></div>' +
        '<div class="waves" data-k="waves"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div>' + kb(os);
    },
    size: function (os) {
      var list = os === 'ios'
        ? '<div class="set-row"><i></i>General</div><div class="set-row" data-k="row">' + '<i style="background:#BF4E2C"></i>Display &amp; Brightness</div><div class="set-row"><i></i>Accessibility</div><div class="set-row"><i></i>Sounds</div>'
        : '<div class="set-search" data-k="row"><span class="typed" data-k="q">' + words('Font size', .12) + '</span></div><div class="set-row"><i></i>Network</div><div class="set-row"><i></i>Display</div><div class="set-row"><i></i>Sound</div>';
      return '<div class="sc"><div class="sc-top">Settings</div>' + list + '</div>' +
        '<div class="panel" data-k="panel"><div class="sc-top">' + (os === 'ios' ? 'Text Size' : 'Font size') + '</div>' +
        '<p class="sample" data-k="sample">The recital is Saturday at 2 o\'clock.</p><span class="aa a1">A</span><span class="aa a2">A</span>' +
        '<div class="track" data-k="track"><b></b><span class="knob" data-k="knob"></span></div></div>';
    },
    photo: function (os) {
      return '<div class="sc"><div class="sc-top">Photos' + (os === 'ios' ? '' : '<span class="ph-bar"><span data-k="more">More</span><span data-k="lens" class="on-off">Google Lens</span></span>') + '</div>' +
        '<div class="photo"><div class="recipe"><b><span class="mk" data-k="w1">Grandma\'s</span><span class="mk" data-k="w2"> Lemon Bars</span></b>2 cups flour<br>1 cup butter<br>4 eggs, 2 lemons</div></div></div>' +
        '<div class="menu" data-k="m1" style="left:16%;top:22%"><span data-k="copybtn">Copy</span><span>Select All</span></div><div class="toast" data-k="toast">Copied</div>';
    },
    share: function () {
      return '<div class="sc"><div class="sc-top">Mail</div><div class="note-card">Your claim was processed. <span class="mk" data-k="w1">Patient responsibility: $40.</span></div></div>' +
        '<div class="menu" data-k="m1" style="left:10%;top:30%"><span>Copy</span><span data-k="sharebtn">Share</span></div>' +
        '<div class="sheet" data-k="sheet"><div class="grab"></div><div class="apps"><span class="app"><i></i>Messages</span><span class="app"><i></i>Mail</span>' +
        '<span class="app ai" data-k="claude"><i>' + SPARK + '</i>Claude</span><span class="app"><i></i>Notes</span></div></div>' +
        '<div class="answer" data-k="answer"><b>CLAUDE</b>It means your insurance paid its share, and the $40 is the part you owe.</div>';
    },
    siri: function () {
      return '<div class="home"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>' +
        '<div class="speech" data-k="s1" style="top:30%"><small>YOU SAY</small>Ask Claude</div>' +
        '<div class="speech" data-k="s2" style="top:48%"><small>YOU SAY</small>What should I bring to a recital?</div>' +
        '<div class="answer" data-k="answer"><b>CLAUDE</b>Flowers for the performer are a lovely touch. Arrive a little early for a good seat.</div>' +
        '<div class="siri" data-k="siri"></div>';
    },
    lift: function () {
      return '<div class="sc"><div class="sc-top">Photos</div><div class="garden"><span class="subj" data-k="subj">' + FLOWER + '</span></div></div>' +
        '<div class="msgapp" data-k="msgapp"><div class="sc-top"><span class="av"></span>Sam</div><div class="bub">How is the garden doing?</div>' +
        '<div class="bub me pic-bub" data-k="sent">' + FLOWER + '</div><div class="field" data-k="field"><span class="ph-hint">Text message</span></div></div>' +
        '<div class="panel homegrid" data-k="homegrid"><div class="home"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i class="appmsg" data-k="msgicon"><span class="homelab">Messages</span></i><i></i><i></i></div></div>' +
        '<span class="lifted" data-k="lifted">' + FLOWER + '</span>';
    },
    trackpad: function (os) {
      return '<div class="sc"><div class="sc-top"><span class="av"></span>Sam</div><div class="note-card" data-k="note">Running ten <span class="mk" data-k="typo">minnutes</span><span class="caret cpos" data-k="cmid"></span> late, see you soon.<span class="caret cpos on" data-k="cend"></span></div></div>' + kb(os);
    },
    speak: function (os) {
      var ios = os === 'ios';
      return claudeAnswer() + settingsPanel('panel', ios ? 'Read & Speak' : 'Select to Speak', ios ? 'Speak Screen' : 'Select to Speak shortcut') +
        '<div class="ctl" data-k="ctl">' + (ios ? '<i class="pz"></i><span>Speaking</span><b>1x</b>' : '<span>Select to Speak</span><b class="playbtn" data-k="playbtn">Play</b>') + '</div>';
    },
    backtap: function () {
      return '<div class="sc"><div class="sc-top"><span class="av"></span>Ellie</div><div class="bub">The recital is Saturday at 2 o\'clock!</div><div class="bub me">Wouldn\'t miss it.</div></div>' +
        '<div class="panel on" data-k="set"><div class="sc-top">Settings</div><div class="set-row" data-k="r1"><i style="background:#BF4E2C"></i>Accessibility</div><div class="set-row" data-k="r2"><i></i>Touch</div><div class="set-row" data-k="r3"><i></i>Back Tap</div></div>' +
        '<div class="panel" data-k="panel"><div class="sc-top">Double Tap</div><div class="set-row">None</div><div class="set-row">Control Center</div><div class="set-row opt" data-k="opt">Screenshot<span class="tick">&#10003;</span></div></div>' +
        '<div class="knock" data-k="knock"><span class="bump"><b></b><b></b><b></b></span><span class="logo"></span><small>THE BACK OF YOUR PHONE</small><i></i><i></i><span>Tap, tap</span></div><div class="flash" data-k="flash"></div><div class="thumb" data-k="thumb"><i></i><i></i></div>';
    },
    full: function (os) {
      var ios = os === 'ios', lines = '', strip = '', i;
      for (i = 0; i < 9; i++) lines += '<i></i>';
      for (i = 0; i < 26; i++) strip += '<i></i>';
      return '<div class="sc"><div class="sc-top">' + (ios ? 'Safari' : 'Chrome') + '</div><div class="webpage"><b>Lemon Bars</b>' + lines + '</div></div>' +
        '<div class="flash" data-k="flash"></div><div class="thumb" data-k="thumb"><i></i><i></i></div>' +
        (ios ? '<div class="editor" data-k="ed"><div class="tabs"><span class="on" data-k="scrtab">Screen</span><span data-k="fullbtn">Full Page</span></div><div class="shotview"><b>Lemon Bars</b>' + lines + '</div><div class="strip" data-k="strip">' + strip + '<span class="win"></span></div></div>'
             : '<div class="chips" data-k="chips"><span>Share</span><span>Edit</span><span data-k="more">Capture more</span></div><div class="editor" data-k="ed"><div class="tall"><b>Lemon Bars</b>' + strip + '<span class="crop" data-k="crop"><span class="hd" data-k="hd"></span></span></div></div><div class="toast" data-k="toast">Screenshot saved</div>');
    },
    scan: function () {
      return '<div class="sc"><div class="sc-top">Notes<span class="clip" data-k="clip"><svg viewBox="0 0 24 24"><path d="M16.5 7.5l-7 7a2 2 0 0 0 2.8 2.8l7.4-7.4a3.8 3.8 0 0 0-5.4-5.4L6.8 12a5.6 5.6 0 0 0 8 8l6-6" stroke="#BF4E2C" stroke-width="2" fill="none" stroke-linecap="round"/></svg></span></div>' +
        '<div class="note-card">Insurance letter<div class="pdf" data-k="pdf"><i></i><i></i><i></i><small>Scanned document</small></div></div></div>' +
        '<div class="menu" data-k="m1" style="right:6%;top:15%"><span data-k="scanbtn">Scan Documents</span></div>' +
        '<div class="cam" data-k="cam"><div class="paper"><i></i><i></i><i></i><i></i></div><span class="detect" data-k="detect"></span><span class="done" data-k="donebtn">Done</span></div><div class="flash" data-k="flash"></div>';
    },
    replace: function (os) {
      return '<div class="sc"><div class="sc-top"><span class="av"></span>Ellie</div><div class="bub">Thank you for the seats!</div>' +
        '<div class="field swap up" data-k="field"><span class="typed" data-k="short">' + words('tysm', .1) + '</span><span class="full">Thank you so much!</span></div></div>' + kb(os) +
        '<div class="menu" data-k="m1" style="left:5%;bottom:43%"><span data-k="kset">Keyboard Settings</span></div>' +
        '<div class="panel" data-k="panel"><div class="sc-top">Text Replacement<span class="plus" data-k="plus">+</span></div>' +
        '<div class="set-row form"><small>Phrase</small><span class="typed" data-k="phr">' + words('Thank you so much!', .14) + '</span></div><div class="set-row form"><small>Shortcut</small><span class="typed" data-k="scut">' + words('tysm', .1) + '</span></div></div>';
    },
    circle: function () {
      return '<div class="sc"><div class="sc-top"><span class="av"></span>Ellie</div><div class="bub">Look what came up in my garden!</div>' +
        '<div class="garden small" data-k="pic"><span class="subj">' + FLOWER + '</span></div></div>' +
        '<div class="cts" data-k="glow"><span class="bar">Search with Google</span></div>' +
        '<svg class="ring" data-k="ring" viewBox="0 0 100 100" preserveAspectRatio="none"><ellipse cx="50" cy="50" rx="46" ry="46" pathLength="100"/></svg>' +
        '<div class="sheet res" data-k="res"><div class="grab"></div><b>Sunflower</b><p>A tall summer flower that turns its face toward the sun.</p></div>' +
        '<span class="navbar" data-k="nav"></span>';
    },
    glide: function () {
      return '<div class="sc"><div class="sc-top"><span class="av"></span>Ellie</div><div class="bub">I saved you a seat by the front!</div>' +
        '<div class="field up" data-k="field"><span class="ph-hint">Text message</span><span class="in" data-k="typed">Thanks</span></div></div>' + lettersKb();
    },
    'switch': function () {
      return '<div class="sc"><div class="sc-top"><span class="av"></span>Sam</div><div class="bub">What time is the recital?</div></div>' +
        '<div class="recents" data-k="rec"><div class="cards"><div class="rc"><b>Photos</b><span class="garden mini"></span></div><div class="rc"><b>Messages</b><i></i><i></i></div>' +
        '<div class="rc ai" data-k="cclaude"><b>Claude</b><p>The recital is Saturday at 2 o\'clock.</p></div></div></div><span class="navbar" data-k="nav"></span>';
    },
    draft: function () {
      return '<div class="sc"><div class="sc-top"><span class="av" style="background:linear-gradient(150deg,#9B4024,#BF4E2C)"></span>Claude</div>' +
        '<div class="bub me" data-k="ask" style="opacity:0;transition:opacity .4s">Draft a text to Sam saying I\'m running ten minutes late.</div>' +
        '<div class="card-msg" data-k="card"><b>TEXT MESSAGE TO SAM</b>Hi Sam, I\'m running about ten minutes late. See you soon!</div>' +
        '<div class="field" data-k="field"><span class="ph-hint">Write to Claude</span></div></div>' +
        '<div class="msgapp" data-k="msgapp"><div class="sc-top"><span class="av"></span>Sam</div><div class="field has hot" style="margin-top:auto"><span class="in on">Hi Sam, I\'m running about ten minutes late. See you soon!</span></div></div>';
    }
  };
  function phone(m) {
    var os = G.os === 'ios' ? 'ios' : 'android';
    return '<div class="ph os-' + os + '" role="img" aria-label="' + esc(m.alt || 'A drawn phone acting out the steps') + '">' +
      '<div class="ph-body">' + buttons(os) + '<div class="ph-scr" data-k="scr"><div class="ph-island"></div><div class="ph-status"><span>9:41</span><span>' + (os === 'ios' ? '' : '') + '</span></div>' +
      (SCENE[m.scene] || SCENE.copy)(os) + '<span class="fg" data-k="fg"></span><span class="fg" data-k="fg2"></span></div></div></div>';
  }

  /* ---------------- Grace reads each step ----------------
     Lines are pre-recorded (scripts/play/build-phone-voice.py) into
     voice/voice.json: { "<step text>": "<file>.mp3" }. One audio element is
     unlocked inside every tap, so a phone lets it play a moment later. */
  var VO = {}, audio = null;
  fetch('/play/phone/voice/voice.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : {}; }).then(function (v) { VO = v || {}; }).catch(function () {});
  function soundOn() { return !(window.GameKit && GameKit.muted && GameKit.muted()); }
  function primeAudio() {
    if (!audio) { audio = new Audio(); audio.preload = 'auto'; }
    if (audio.src) return;
    audio.muted = true; try { var q = audio.play(); if (q && q.catch) q.catch(function () {}); } catch (e) {}
    try { audio.pause(); } catch (e) {} audio.muted = false;
  }
  function hush() { if (audio) { audio.onended = audio.onerror = null; try { audio.pause(); } catch (e) {} } }
  function say(text, done) { // calls done when she finishes, or at once when there is nothing to hear
    var f = VO[text]; if (!f || !audio || !soundOn()) { done(); return; }
    var called = false, fin = function () { if (!called) { called = true; done(); } };
    audio.onended = fin; audio.onerror = fin; audio.muted = false; audio.src = '/play/phone/voice/' + f;
    try { var q = audio.play(); if (q && q.catch) q.catch(fin); } catch (e) { fin(); }
    setTimeout(fin, 20000);
  }

  /* ---------------- keep the screen on during a move ----------------
     On an iPad propped up beside the phone (Tristian, November 25, 2026: "have it as a
     reference point, and then have their phone in the other hand"), the screen must not
     dim while someone practises. A wake lock is held only while a move is open. */
  var lock = null, wantLock = false;
  function holdScreen(on) {
    wantLock = on;
    if (!on) { if (lock) { try { lock.release(); } catch (e) {} lock = null; } return; }
    if (lock || !navigator.wakeLock || document.visibilityState !== 'visible') return;
    navigator.wakeLock.request('screen').then(function (l) { lock = l; l.addEventListener('release', function () { if (lock === l) lock = null; }); }).catch(function () {});
  }
  document.addEventListener('visibilitychange', function () { if (wantLock) holdScreen(true); });

  /* ---------------- Grace's speaking orb ----------------
     (Tristian, November 26, 2026: "add the orb as part of the AI shortcuts".)
     The same orb the games coach speaks through: her photo in the middle, a
     ring of azure bars with gold tips that lifts while she reads, a soft glow
     and two orbiting arcs. The level is drawn from her playback state, not
     routed through Web Audio, so the voice can never be silenced by the orb. */
  var orbRaf = 0, orbLv = 0, orbRot = 0;
  function speaking() { return !!(audio && audio.src && !audio.paused && !audio.ended && soundOn()); }
  function orbFrame(now) {
    orbRaf = requestAnimationFrame(orbFrame);
    var cv = app.querySelector('.pg-orb canvas'); if (!cv) { cancelAnimationFrame(orbRaf); orbRaf = 0; return; }
    var g = cv.getContext('2d'), W = cv.width, cx = W / 2, cy = W / 2, t = now / 1000, live = speaking();
    var target = live ? 0.55 + 0.3 * Math.sin(t * 7.3) * Math.sin(t * 2.1) + 0.15 * Math.sin(t * 13.7) : 0;
    orbLv += (Math.max(0, target) - orbLv) * 0.18; if (RM) orbLv = live ? 0.4 : 0;
    var orb = cv.parentNode; orb.classList.toggle('talk', live);
    g.clearRect(0, 0, W, W);
    var face = W * 0.2, glow = g.createRadialGradient(cx, cy, face * 0.9, cx, cy, face * (1.9 + orbLv * 0.5));
    glow.addColorStop(0, 'rgba(255, 197, 61,' + (0.28 + orbLv * 0.4).toFixed(3) + ')');
    glow.addColorStop(0.55, 'rgba(192, 80, 45,' + (0.16 + orbLv * 0.25).toFixed(3) + ')');
    glow.addColorStop(1, 'rgba(192, 80, 45,0)');
    g.fillStyle = glow; g.beginPath(); g.arc(cx, cy, W / 2, 0, Math.PI * 2); g.fill();
    var bars = 36, r0 = face * 1.18;
    for (var i = 0; i < bars; i++) {
      var a = i / bars * Math.PI * 2 + orbRot, wob = live ? (0.5 + 0.5 * Math.sin(t * 9 + i * 1.7)) * (0.6 + 0.4 * Math.sin(t * 3.1 + i * 0.9)) : 0;
      var len = face * (0.12 + (RM ? 0.25 : orbLv * (0.35 + 0.75 * wob)));
      var x1 = cx + Math.cos(a) * r0, y1 = cy + Math.sin(a) * r0, x2 = cx + Math.cos(a) * (r0 + len), y2 = cy + Math.sin(a) * (r0 + len);
      var grd = g.createLinearGradient(x1, y1, x2, y2); grd.addColorStop(0, '#BF4E2C'); grd.addColorStop(1, orbLv > 0.15 ? '#FFD36E' : '#D36544');
      g.strokeStyle = grd; g.lineWidth = W * 0.022; g.lineCap = 'round'; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
    }
    g.lineWidth = W * 0.014; g.lineCap = 'round';
    g.strokeStyle = 'rgba(255, 197, 61,.85)'; g.beginPath(); g.arc(cx, cy, face * 1.62, orbRot * 2.2, orbRot * 2.2 + 0.9); g.stroke();
    g.strokeStyle = 'rgba(192, 80, 45,.75)'; g.beginPath(); g.arc(cx, cy, face * 1.62, orbRot * 2.2 + Math.PI, orbRot * 2.2 + Math.PI + 0.6); g.stroke();
    orbRot += RM ? 0 : 0.004 + orbLv * 0.02;
  }
  function orbStart() { if (!orbRaf) orbRaf = requestAnimationFrame(orbFrame); }
  function readerSay(i) {
    var s = app.querySelector('.pg-reader-say'); if (!s) return;
    if (!soundOn()) s.textContent = 'reads each step out loud. Sound is off; tap Sound at the top to hear her.';
    else if (cur && cur.steps[i]) s.textContent = 'is reading step ' + (i + 1) + ' of ' + cur.steps.length + '.';
    else s.textContent = 'reads each step out loud.';
  }

  /* ---------------- fit the whole move on a tablet screen ----------------
     (Tristian, November 26, 2026: "when you're centered on the iPad, we need to
     be able to see all the instructions on the screen".) At 721px and wider the
     lesson fills the screen below the top bar, centred both ways, and the words
     step down in size until every instruction fits, never below 72%. */
  function fit() {
    var L = app.querySelector('.pg-lesson'); if (!L) return;
    var col = L.lastElementChild, ph = L.querySelector('.ph'), rep = L.querySelector('.pg-replay');
    if (innerWidth < 721) { L.style.removeProperty('--fit'); L.style.removeProperty('min-height'); if (ph) ph.style.removeProperty('width'); return; }
    var top = L.getBoundingClientRect().top + window.scrollY, avail = innerHeight - top - 16;
    L.style.minHeight = avail + 'px';
    if (ph) { // the drawn phone takes the height that is left, never more than its column or 420px
      var wide = innerWidth > innerHeight, colW = wide ? L.clientWidth * 0.42 : L.firstElementChild.clientWidth, h = avail - (rep ? rep.offsetHeight + 14 : 66);
      ph.style.width = Math.max(220, Math.min(colW, 420, h / 2.075)) + 'px';
    }
    var left0 = L.firstElementChild; [left0.querySelector('.pg-src'), left0.querySelector('.pg-acts')].forEach(function (n) { if (n) col.appendChild(n); });
    var s = 1; L.classList.remove('tight'); L.style.setProperty('--fit', s);
    function shrink(floor) { while (col.scrollHeight > avail && s > (floor || 0.72)) { s = Math.round((s - 0.03) * 100) / 100; L.style.setProperty('--fit', s); } }
    shrink();
    if (col.scrollHeight > avail) { // the smallest screens: the phone gives up width to the steps and the extras go, never the steps
      L.classList.add('tight'); if (ph) ph.style.width = Math.max(200, Math.min(parseFloat(ph.style.width), L.clientWidth * 0.26)) + 'px';
      s = 0.9; L.style.setProperty('--fit', s); shrink(0.76);
      if (col.scrollHeight > avail) { // still over: the source line and the Next button move under the drawn phone
        var left = L.firstElementChild;
        [col.querySelector('.pg-acts'), col.querySelector('.pg-src')].forEach(function (n) { if (n) left.appendChild(n); });
        if (ph) { var below = 0; [].forEach.call(left.children, function (n) { if (!n.contains(ph)) below += n.offsetHeight + 12; });
          ph.style.width = Math.max(170, Math.min(parseFloat(ph.style.width), (avail - below) / 2.075)) + 'px'; }
        s = 0.9; L.style.setProperty('--fit', s); shrink(0.76);
      }
    }
  }
  window.addEventListener('resize', function () { fit(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);

  /* ---------------- playback ---------------- */
  var timer = 0, token = 0, step = -1, cur = null;
  function el(k) { return app.querySelector('[data-k="' + k + '"]'); }
  function act(a) {
    var p = String(a).split(':'), two = /2$/.test(p[0]), f = el(two ? 'fg2' : 'fg');
    if (two) p[0] = p[0].slice(0, -1);
    if (p[0] === 'go' && f) {
      var scr = el('scr').getBoundingClientRect(), x, y;
      if (p[1].charAt(0) === '@') { var t = el(p[1].slice(1)); if (!t) return; var r = t.getBoundingClientRect(); x = (r.left + r.width / 2 - scr.left) / scr.width * 100; y = (r.top + r.height / 2 - scr.top) / scr.height * 100; }
      else { var xy = p[1].split(','); x = +xy[0]; y = +xy[1]; }
      f.classList.add('on'); f.style.left = x + '%'; f.style.top = y + '%'; return;
    }
    if (p[0] === 'tap' || p[0] === 'hold') { f.classList.remove('tap', 'hold'); void f.offsetWidth; f.classList.add(p[0]); return; }
    if (p[0] === 'lift') { f.classList.remove('on', 'hold'); return; }
    var e = app.querySelectorAll('[data-k="' + p[1] + '"]');
    for (var i = 0; i < e.length; i++) {
      if (p[0] === 'in') { e[i].classList.add('on'); if (e[i].style.opacity === '0') e[i].style.opacity = '1'; }
      else if (p[0] === 'out') e[i].classList.remove('on');
      else if (p[0] === 'cls') e[i].classList.add(p[2]);
      else if (p[0] === 'rm') e[i].classList.remove(p[2]);
    }
  }
  function mark(i) {
    var lis = app.querySelectorAll('.pg-steps li');
    for (var j = 0; j < lis.length; j++) { lis[j].classList.toggle('now', j === i); lis[j].classList.toggle('past', j < i); }
    readerSay(i);
    var cap = app.querySelector('.pg-cap'); // on a phone the list sits below the picture, so the step being shown is repeated under it
    if (cap) cap.innerHTML = cur && cur.steps[i] ? '<b>Step ' + (i + 1) + '</b> ' + em(cur.steps[i].text) : (cur ? 'That is the whole move. Try it on your own phone.' : '');
  }
  function play(from) { // from: start at this step, with the steps before it already done
    var t = ++token; clearTimeout(timer); hush(); from = from || 0;
    var stage = app.querySelector('.pg-stage'); stage.innerHTML = phone(cur); step = -1; fit();
    var beats = []; cur.steps.forEach(function (s, i) { (s.beats || [{ do: [], ms: 2600 }]).forEach(function (b) { beats.push({ i: i, do: b.do || [], ms: b.ms || 1400 }); }); });
    if (RM) { beats.forEach(function (b) { if (b.i <= from || !from) b.do.forEach(act); }); mark(from ? from : cur.steps.length); act('lift'); return; }
    var n = 0, talking = false, waiting = null;
    if (from) { // set the picture up as it stands after the earlier steps, with no movement
      stage.classList.add('jump');
      while (n < beats.length && beats[n].i < from) { beats[n].do.forEach(act); n++; }
      void stage.offsetWidth; stage.classList.remove('jump');
    }
    function heard() { talking = false; if (waiting) { var w = waiting; waiting = null; w(); } }
    (function next() {
      if (t !== token) return;
      var b = beats[n];
      if ((!b || b.i !== step) && talking) { waiting = next; return; } // let her finish the step before the next one
      if (!b) { mark(cur.steps.length); act('lift'); app.querySelector('[data-pg="again"]').focus({ preventScroll: true }); return; }
      n++;
      if (b.i !== step) { step = b.i; mark(step); talking = true; say(cur.steps[step].text, function () { if (t === token) heard(); }); }
      b.do.forEach(act); timer = setTimeout(next, b.ms);
    })();
  }

  /* ---------------- views ---------------- */
  function list() {
    token++; clearTimeout(timer); hush(); holdScreen(false); document.body.classList.remove('pg-in-lesson');
    var done = store(), count = G.moves.filter(function (m) { return done[m.key]; }).length;
    app.innerHTML = '<a class="pg-back" href="/play/#phone">&#8592; Choose a different device</a><section class="pg-head"><figure class="pg-photo"><img src="/play/assets/photos/porch-together.webp" alt="A grandmother and her daughter laughing over a phone on a porch swing" width="1200" height="671"></figure><p class="eyebrow">Shortcut Climb, phone guidebook</p><h1>' + em(G.title) + '</h1><p>' + em(G.lede) + '</p>' +
      '<p class="pg-tablet">On an iPad or tablet? Prop it up and keep your phone in your other hand. The screen stays on while a move is open.</p></section>' +
      (G.basics ? '<a class="pg-basics" href="' + esc(G.basics) + '">New to your phone? <b>Start with the basics first</b> &#8250;</a>' : '') +
      '<div class="pg-progress"><span>' + count + ' of ' + G.moves.length + ' tried</span><span class="bar"><i style="width:' + Math.round(count / G.moves.length * 100) + '%"></i></span></div>' +
      (G.groups || [{ level: '', title: '' }]).map(function (gr) {
        var ms = G.moves.filter(function (m) { return !gr.level || (m.level || 'basic') === gr.level; });
        return (gr.title ? '<div class="pg-group' + (gr.level === 'next' ? ' next' : '') + '"><h2>' + em(gr.title) + '</h2>' + (gr.lede ? '<p>' + em(gr.lede) + '</p>' : '') + '</div>' : '') +
          '<ul class="pg-list">' + ms.map(function (m) {
            var i = G.moves.indexOf(m);
            return '<li><button type="button" class="pg-move' + (done[m.key] ? ' done' : '') + '" data-open="' + esc(m.key) + '">' + tile(m.icon) +
              '<span class="pg-txt"><span class="num">' + (done[m.key] ? 'Tried' : 'Move ' + (i + 1)) + '</span><b>' + esc(m.title) + '</b><small>' + esc(m.sub) + '</small></span><span class="chev" aria-hidden="true">&#8250;</span></button></li>';
          }).join('') + '</ul>';
      }).join('') +
      '<section class="card" style="margin-top:20px"><h2 style="font-size:1.3em">Learning on a computer too?</h2><p class="lede" style="margin:0 0 12px">The keyboard has its own guide, a practice game for Windows and Mac.</p><a class="gk-btn gold" href="/play/#computer">Go to the computer guide</a></section>';
  }
  function lesson(key) {
    var i = -1; G.moves.forEach(function (m, j) { if (m.key === key) i = j; }); if (i < 0) return list();
    cur = G.moves[i]; var nxt = G.moves[i + 1];
    app.innerHTML = '<button type="button" class="pg-back" data-pg="list">&#8592; All the moves</button>' +
      '<div class="pg-lesson"><div><div class="pg-stage"></div><p class="pg-cap" aria-hidden="true"></p><div class="pg-replay"><button type="button" data-pg="again">Watch it again</button></div></div>' +
      '<div><p class="eyebrow">' + (cur.level === 'next' ? 'Next step, move ' : 'Move ') + (i + 1) + ' of ' + G.moves.length + '</p><h2>' + em(cur.title) + '</h2><p class="pg-why">' + em(cur.why) + '</p>' +
      '<div class="pg-reader"><span class="pg-orb" aria-hidden="true"><canvas width="200" height="200"></canvas><img src="/play/guides/grace.webp" alt="" width="64" height="64"></span>' +
      '<p><b>Grace</b> <span class="pg-reader-say">reads each step out loud.</span><small>Tap any step to watch just that part again.</small></p></div>' +
      '<ol class="pg-steps">' + cur.steps.map(function (s, k) { return '<li role="button" tabindex="0" data-step="' + k + '" aria-label="Step ' + (k + 1) + ', watch it again: ' + esc(s.text.replace(/\*/g, '')) + '"><span>' + em(s.text) + '</span></li>'; }).join('') + '</ol>' +
      (cur.note ? '<p class="pg-note">' + em(cur.note) + '</p>' : '') +
      '<p class="pg-try">Now try it on your own phone. Take your time; nothing you do here can break anything.</p>' +
      '<p class="pg-src">From ' + cur.sources.map(function (s) { return '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.name) + '</a>'; }).join(' and ') + ', read ' + esc(G.read) + '.</p>' +
      '<div class="pg-acts"><button type="button" class="gk-btn gold" data-pg="did">' + (nxt ? 'I tried it. Next move' : 'I tried it. Back to the list') + '</button></div></div></div>';
    app.querySelector('h2').setAttribute('tabindex', '-1'); app.querySelector('h2').focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: RM || innerWidth >= 721 ? 'auto' : 'smooth' });
    document.body.classList.add('pg-in-lesson');
    fit(); readerSay(-1); orbStart();
    holdScreen(true);
    setTimeout(play, RM ? 0 : 500);
  }
  function route() { var h = location.hash.slice(1); if (h) lesson(h); else { list(); } }
  app.addEventListener('click', function (e) {
    primeAudio();
    var o = e.target.closest('[data-open]'); if (o) { location.hash = o.getAttribute('data-open'); return; }
    var st = e.target.closest('[data-step]'); if (st) { play(+st.getAttribute('data-step')); return; }
    var b = e.target.closest('[data-pg]'); if (!b) return;
    var a = b.getAttribute('data-pg');
    if (a === 'list') { history.pushState(null, '', location.pathname); route(); }
    else if (a === 'again') play();
    else if (a === 'did') {
      var d = store(); d[cur.key] = new Date().toISOString().slice(0, 10); store(d);
      if (window.GameKit && GameKit.play) GameKit.play('star');
      var i = G.moves.indexOf(cur), nx = G.moves[i + 1];
      if (window.ScFun) ScFun.tried(G.moves.filter(function (m) { return d[m.key]; }).length, G.moves.length, b); // confetti and a cheer (fun.js)
      if (nx) location.hash = nx.key; else { history.pushState(null, '', location.pathname); route(); }
    }
  });
  app.addEventListener('keydown', function (e) {
    var st = e.target.closest && e.target.closest('[data-step]');
    if (st && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); primeAudio(); play(+st.getAttribute('data-step')); }
  });
  window.addEventListener('hashchange', route);
  route();
})();
