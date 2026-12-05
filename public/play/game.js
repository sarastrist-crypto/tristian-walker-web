/* =========================================================================
   Shortcut Climb: the keyboard-shortcut game for readers 65 and older, built
   on the Tristian Walker practice-game template (.claude/skills/practice-game).

   Page config, set before this script:
     window.SHORTCUTS = { os: 'windows'|'mac', data: '/play/<os>/rounds.json',
                          other: '/play/<other>/', companion: {text, href} }

   A ROUND is 3 or 4 MOVES. A move is either
     press  do the shortcut. Real keys are listened for when the browser can
            see them; keys the computer keeps for itself (os: true) are tapped
            on the big on-screen keyboard, which is always there for a tablet.
     pick   choose one of three answers.
   Scoring, computed here and never by a model: first try 10, after a miss or
   a hint 5, after two misses 0 (the answer is shown and the round goes on).
   Stars: every point = 3, 60 percent = 2, less = 1. The Climb does the rest.
   There is no clock anywhere. The player moves on when they tap Next.
   ========================================================================= */
(function () {
  'use strict';
  var CFG = window.SHORTCUTS || {};
  var OS = CFG.os === 'mac' ? 'mac' : 'windows';
  var K = window.GameKit, E = K.esc;
  var CL = GameKitClimb.create({ prefix: 'shortcuts-' + OS, goal: 12 });
  var D = null, SC = {};
  var $ = function (id) { return document.getElementById(id); };
  var W_KEY = 'shortcuts-' + OS + '-welcomed';

  /* ---------------- the guide: a narrator the player picks ----------------
     Every line is pre-recorded per guide by scripts/play/build-narration.py
     into /play/voice/<guide>/, with a manifest of display text to file.
     One audio element is reused so a phone that unlocked it on the first tap
     keeps playing. The choice and the on/off switch live in the player's prefs. */
  var GUIDES = [
    { id: 'grace', name: 'Grace', line: 'Bright, cheerful, and encouraging.', idle: false },
    { id: 'marcus', name: 'Marcus', line: 'Easygoing, upbeat, and clear.', idle: false },
    { id: 'rosa', name: 'Rosa', line: 'Clear and friendly, like a good coach.', idle: false }
  ];
  // idle: true once /play/guides/<id>-idle.mp4 and .webm exist (the Gemini
  // Omni 1.2 Flash loop: first and last frame both the portrait). Until then,
  // and always under reduced motion, the still portrait shows.
  function face(g, size, alt) {
    var img = '<img src="/play/guides/' + g.id + '.webp" alt="' + E(alt || '') + '" width="' + size + '" height="' + size + '">';
    if (!g.idle || K.reducedMotion) return img;
    return '<video autoplay muted loop playsinline width="' + size + '" height="' + size + '" poster="/play/guides/' + g.id + '.webp" aria-hidden="true">' +
      '<source src="/play/guides/' + g.id + '-idle.webm" type="video/webm"><source src="/play/guides/' + g.id + '-idle.mp4" type="video/mp4"></video>';
  }
  var HEARD = {}, VMAN = {}, NA = null, NQ = [], NPLAY = false, NTOK = 0, LAST = null, PICKING = false;
  function guide() { var g = CL.prefs().guide; return GUIDES.filter(function (x) { return x.id === g; })[0] || null; }
  function voiceOn() { return !!guide() && CL.prefs().voice !== false; }
  function loadVoice(id) { if (!VMAN[id]) VMAN[id] = fetch('/play/voice/' + id + '.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).catch(function () { return {}; }); return VMAN[id]; }
  function audio() { if (!NA) { NA = new Audio(); NA.preload = 'auto'; NA.addEventListener('ended', nextClip); NA.addEventListener('error', nextClip); } return NA; }
  function talking(on) { document.querySelectorAll('.guide-chip').forEach(function (c) { c.classList.toggle('talking', on); }); }
  function nextClip() {
    var f = NQ.shift();
    if (!f) { NPLAY = false; talking(false); return; }
    var a = audio(); a.src = f; NPLAY = true; talking(true);
    var p = a.play(); if (p && p.catch) p.catch(function () { NQ = []; NPLAY = false; talking(false); });
  }
  function hush() { NTOK++; NQ = []; if (NA) { try { NA.pause(); } catch (e) {} } NPLAY = false; talking(false); }
  // texts: display strings, '#key' for a fixed line, '@intro' for the guide's hello.
  function say(texts, force, gid) {
    var g = gid ? { id: gid } : guide();
    if (!gid) LAST = texts; // remembered even when silent, so Voice on picks up the current step
    if (!g || (!force && !voiceOn())) return;
    hush(); var tok = NTOK, id = g.id;
    loadVoice(id).then(function (m) {
      if (tok !== NTOK) return;
      NQ = texts.filter(Boolean).map(function (t) {
        var f = t === '@intro' ? m.__intro : t.charAt(0) === '#' ? (m.__fixed || {})[t.slice(1)] : m[t];
        return f ? '/play/voice/' + id + '/' + f : null;
      }).filter(Boolean);
      nextClip();
    });
  }
  function chipHTML(home) {
    var g = guide(); if (!g) return '';
    var on = voiceOn();
    return '<div class="guide-chip' + (NPLAY ? ' talking' : '') + '">' + face(g, 64) +
      '<div class="gc-txt"><b>' + E(g.name) + '</b><span>' + (on ? 'is reading along with you' : E(g.name) + '\u2019s voice is off. Tap Turn voice on to hear ' + E(g.id === 'marcus' ? 'him' : 'her') + ' again.') + '</span></div><div class="gc-btns">' +
      '<button class="gk-btn plain sm" data-voice aria-pressed="' + on + '">' + (on ? 'Turn voice off' : 'Turn voice on') + '</button>' +
      (home ? '<button class="gk-btn plain sm" data-guidepick>Change guide</button>' : (on ? '<button class="gk-btn plain sm" data-again>Say it again</button>' : '')) + '</div></div>';
  }
  function pickerHTML() {
    return '<section class="card picker-card" aria-labelledby="pickTitle"><p class="eyebrow">Your guide</p><h2 id="pickTitle">Who would you like to read along with you?</h2>' +
      '<p class="lede">Your guide reads each step out loud and cheers you on. Tap Hear me to listen first. You can turn the voice off any time.</p><div class="guides">' +
      GUIDES.map(function (g) {
        return '<div class="guide">' + face(g, 150, 'Portrait of ' + g.name) + '<h3>' + E(g.name) + '</h3><p class="hint">' + E(g.line) + '</p>' +
          '<div class="actions"><button class="gk-btn blue sm" data-hear="' + g.id + '">Hear me</button><button class="gk-btn gold sm" data-guide="' + g.id + '">Choose ' + E(g.name) + '</button></div></div>';
      }).join('') + '</div><div class="no-voice"><button class="gk-btn plain" data-guide="none">No voice, thanks</button></div></section>';
  }
  function repaintChips() { document.querySelectorAll('.guide-chip').forEach(function (c) { var home = !!c.closest('#home'); c.outerHTML = chipHTML(home); }); }

  K.init({ name: 'Shortcut Climb', edition: OS === 'mac' ? 'Mac' : 'Windows', companion: CFG.companion });

  /* ---------------- keys ---------------- */
  var LABEL = OS === 'mac'
    ? { Cmd: '⌘ Command', Shift: '⇧ Shift', Control: '⌃ Control', Option: '⌥ Option', Fn: 'fn', Space: 'Space bar', Tab: 'Tab', Left: '← Left', Right: '→ Right', Equal: '= Equal', Esc: 'Esc' }
    : { Ctrl: 'Ctrl', Alt: 'Alt', Shift: 'Shift', Win: '⊞ Windows', Space: 'Space bar', Tab: 'Tab', Left: '← Left', Right: '→ Right', Plus: '+ Plus', Esc: 'Esc' };
  var MODS = OS === 'mac' ? ['Cmd', 'Shift', 'Control', 'Option', 'Fn'] : ['Ctrl', 'Alt', 'Shift', 'Win'];
  var MAINS = ['C', 'V', 'X', 'Z', 'A', 'F', 'Y', 'S', 'D', 'Tab', 'Space', 'Left', 'Right', '4'].concat(OS === 'mac' ? ['Q', 'Equal', 'Esc'] : ['H', 'L', 'Plus', 'Esc']);
  function lab(k) { return LABEL[k] || k; }
  function comboHTML(keys) { return '<span class="combo">' + keys.map(function (k) { return '<kbd>' + E(lab(k)) + '</kbd>'; }).join('<span class="plus">+</span>') + '</span>'; }
  function sameSet(a, b) { if (a.length !== b.length) return false; var x = a.slice().sort().join('|'); return x === b.slice().sort().join('|'); }
  function nameOf(keys) { for (var id in SC) if (sameSet(SC[id].keys, keys)) return SC[id]; return null; }
  function fromEvent(e) {
    var m = [];
    if (OS === 'mac') { if (e.metaKey) m.push('Cmd'); if (e.ctrlKey) m.push('Control'); if (e.altKey) m.push('Option'); }
    else { if (e.ctrlKey) m.push('Ctrl'); if (e.altKey) m.push('Alt'); if (e.metaKey) m.push('Win'); }
    if (e.shiftKey) m.push('Shift');
    var c = e.code || '', main = null;
    if (/^Key[A-Z]$/.test(c)) main = c.slice(3);
    else if (/^Digit\d$/.test(c)) main = c.slice(5);
    else if (c === 'Tab') main = 'Tab';
    else if (c === 'Space') main = 'Space';
    else if (c === 'ArrowLeft') main = 'Left';
    else if (c === 'ArrowRight') main = 'Right';
    else if (c === 'Escape') main = 'Esc';
    else if (c === 'Equal' || c === 'NumpadAdd') main = OS === 'mac' ? 'Equal' : 'Plus';
    return main ? m.concat([main]) : null;
  }

  /* ---------------- platform ---------------- */
  function platform() {
    var p = ((navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '').toLowerCase();
    if (/mac/.test(p)) return 'mac'; if (/win/.test(p)) return 'windows'; return '';
  }
  var COARSE = !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);

  /* ---------------- boot ---------------- */
  fetch(CFG.data, { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (d) {
    D = d; SC = d.shortcuts; D.power = D.power || [];
    renderHome(); route();
  }).catch(function () { $('home').innerHTML = '<div class="card"><h2>The game could not load</h2><p>Check your internet connection and refresh the page.</p></div>'; });

  function show(id) { ['home', 'play', 'result', 'sheet'].forEach(function (s) { $(s).hidden = s !== id; }); window.scrollTo(0, 0); var h = $(id).querySelector('h1, h2'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } }
  function route() { if (location.hash === '#sheet') { renderSheet(); show('sheet'); } else show('home'); }
  window.addEventListener('hashchange', route);
  function lvl(n) { return D.levels.filter(function (l) { return l.n === n; })[0] || { n: n, name: 'Level ' + n, blurb: '' }; }
  // Catch-up rule: a strong player can climb past a round they never played, and
  // here a skipped round is a shortcut never learned. So a lower-level round
  // whose shortcut is not on the ring yet comes first, and is labelled so.
  function catchUp() { var s = CL.state(); return D.rounds.filter(function (r) { return r.level < s.level && r.collect.some(function (id) { return s.collected.indexOf(id) < 0; }); })[0] || null; }
  function nextRound() { var climb = D.rounds.filter(function (r) { return !r.power; }); return catchUp() || CL.nextRound(climb) || climb[0]; }
  function first(n) { return String(n || '').split(/\s+/)[0]; }

  /* ---------------- Power User: the bonus tier ----------------
     Tristian, November 25, 2026: "a couple of advanced skills... a bonus area
     for people to shoot to... these five skills, which make you a power user...
     change how the game looks and feels once you reach that point." It opens
     when all 12 are on the key ring. Its five moves are kept on their own list,
     so they never count toward the 12. */
  function pKey() { return 'shortcuts-' + OS + '-power:' + (CL.getPlayer() || ''); }
  function powerGot() { try { return JSON.parse(localStorage.getItem(pKey()) || '[]'); } catch (e) { return []; } }
  function powerAdd(id) { var g = powerGot(); if (g.indexOf(id) < 0) { g.push(id); try { localStorage.setItem(pKey(), JSON.stringify(g)); } catch (e) {} return true; } return false; }
  function powerOpen() { var s = CL.state(); return !!D && D.ring.every(function (id) { return s.collected.indexOf(id) >= 0; }); }
  function paintPower() { document.body.classList.toggle('power', !!D && !!CL.getPlayer() && powerOpen()); }
  function powerRounds() { return D.rounds.filter(function (r) { return r.power; }); }
  function powerNext() { var g = powerGot(); return powerRounds().filter(function (r) { return r.collect.some(function (id) { return g.indexOf(id) < 0; }); })[0] || powerRounds()[0]; }
  // the coach's how-to videos: a Power User video stays shut until the tier opens
  window.GameIntroVideoOpen = function (key) { return !D || (D.power || []).indexOf(key) < 0 || powerOpen(); };
  function watch(id) { if (window.GameIntro && GameIntro.video) { hush(); K.unlock(); GameIntro.video(id); } }
  function watchBtn(id, label) { return '<button class="gk-btn plain watch" data-video="' + E(id) + '"><span class="play" aria-hidden="true"></span>' + E(label || 'Watch how') + '</button>'; }

  /* ---------------- home ---------------- */
  function renderHome() {
    var pl = CL.getPlayer(), s = CL.state(), nx = nextRound(), L = lvl(s.level), h = '';
    var plat = platform(), other = OS === 'mac' ? 'Windows' : 'Mac';
    paintPower();
    var pw = !!pl && powerOpen();
    h += '<div class="hero' + (pl ? ' compact' : '') + '"><p class="eyebrow" style="color:#FFE7A8">' + E(D.edition) + ' edition' + (pw ? ' &middot; <span class="crest">Power User</span>' : '') + '</p><h1>Shortcut <em>Climb</em></h1>' +
      '<p>Learn the keyboard moves that make a computer, and AI, easier to use. One small step at a time, and no clock.</p>' +
      '<img class="hero-art" src="/play/assets/photos/climber-summit.webp" alt="" width="1200" height="672" aria-hidden="true"></div>';
    if (plat && plat !== OS) h += '<div class="note">You seem to be on a ' + (plat === 'mac' ? 'Mac' : 'Windows computer') + '. This is the ' + E(D.edition) + ' edition, and the keys are different. <a href="' + E(CFG.other) + '">Open the ' + other + ' edition</a>.</div>';
    if (COARSE) h += '<div class="note">On a tablet or phone? Tap the big keys on the screen. On a computer, you can press the real ones.</div>';
    if (!pl) {
      h += '<section class="card welcome-card">' + (CFG.photo ? '<figure class="welcome-photo"><img src="' + E(CFG.photo.src) + '" alt="' + E(CFG.photo.alt) + '" width="900" height="678"></figure>' : '') + '<h2>Welcome</h2><p class="lede">Type your first name so the game can keep your place. It stays on this device only.</p>' +
        '<form class="namebox" id="nameForm"><label class="hint" for="nameIn" style="flex-basis:100%">Your first name</label><input id="nameIn" autocomplete="given-name" maxlength="24" required><button class="gk-btn gold" type="submit">Start</button></form></section>';
    } else {
      // The board comes first (Tristian, November 25, 2026: "move the game board higher"); the guide card follows it.
      var picking = PICKING || CL.prefs().guide === undefined;
      if (picking) h += pickerHTML();
      if (s.history.length && !sessionSeen()) h += welcomeHTML(pl, s, nx);
      h += '<section class="card upnext"><p class="eyebrow">' + (catchUp() ? 'Up next: one you skipped on the way up' : 'Up next') + '</p><span class="lvl-badge">Level ' + nx.level + ': ' + E(lvl(nx.level).name) + '</span>' +
        '<h2 style="margin-top:.5em">' + E(nx.title) + '</h2><p class="lede">' + E(nx.setup) + '</p>' +
        '<div class="row"><button class="gk-btn gold" data-play="' + E(nx.id) + '">Play this round</button><span class="hint">' + nx.tasks.length + ' moves, about 2 minutes</span></div></section>';
      if (!picking) h += chipHTML(true);
      h += '<section class="card"><p class="eyebrow">Your climb</p><h2>' + E(first(pl)) + ', you are on level ' + s.level + ': ' + E(L.name) + '</h2>' +
        '<p class="hint">' + s.points + ' points so far. Three stars moves you up. A hard round moves you down one step, and you climb right back.</p><ol class="road">' +
        D.levels.map(function (l) {
          var cls = l.n < s.level ? 'done' : l.n === s.level ? 'here' : '';
          var open = l.n <= s.maxLevel;
          return '<li class="' + cls + '"><span class="stop" aria-hidden="true">' + l.n + '</span><div><h3>' + E(l.name) +
            (s.comebackFrom === l.n ? '<span class="flag">Come back here</span>' : '') + '</h3><p>' + E(l.blurb) + '</p>' +
            (open ? '<button class="gk-btn plain" data-level="' + l.n + '" style="min-height:52px">Practice level ' + l.n + '</button>' : '<p class="hint">Opens when you reach it.</p>') + '</div></li>';
        }).join('') + '</ol><div id="levelPick"></div></section>';
      h += ringHTML(s);
      h += powerHTML(s);
      h += libraryHTML(s);
      h += '<section class="card"><div class="row"><a class="gk-btn blue" href="#sheet">Cheat sheet</a><button class="gk-btn plain" id="switchPlayer">Not ' + E(first(pl)) + '? Switch player</button></div></section>';
    }
    $('home').innerHTML = h;
    var f = $('nameForm');
    if (f) f.addEventListener('submit', function (e) { e.preventDefault(); var n = $('nameIn').value.trim(); if (!n) return; K.unlock(); CL.setPlayer(n); markSession(); renderHome(); var h2 = document.querySelector('#pickTitle') || document.querySelector('.upnext h2'); if (h2) { h2.setAttribute('tabindex', '-1'); h2.focus(); } });
  }
  function ringHTML(s) {
    return '<section class="card"><p class="eyebrow">Your key ring</p><h2>' + s.collected.length + ' of ' + D.ring.length + ' shortcuts learned</h2>' +
      '<p class="hint">A shortcut joins your ring when you finish its round with two stars or more. Tap any one to watch how it works.</p><div class="ring">' +
      D.ring.map(function (id) { return keyHTML(id, s.collected.indexOf(id) >= 0); }).join('') + '</div></section>';
  }
  function keyHTML(id, got, locked) {
    var x = SC[id];
    return '<button type="button" class="key' + (got ? ' got' : '') + (locked ? ' locked' : '') + '"' + (locked ? ' disabled' : ' data-video="' + E(id) + '"') + ' aria-label="' + E(x.name + ', ' + x.label + (locked ? ', opens with Power User' : ', watch how it works')) + '">' +
      (got ? '<span class="tick" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>' : '') +
      '<b>' + E(x.name) + '</b><span class="k">' + E(x.label) + '</span>' +
      '<span class="kfoot">' + (locked ? 'Locked' : (got ? 'Learned' : 'Not yet')) + (locked ? '' : '<span class="kwatch"><span class="play" aria-hidden="true"></span>Watch</span>') + '</span></button>';
  }
  function powerHTML(s) {
    var open = powerOpen(), got = powerGot(), left = D.ring.filter(function (id) { return s.collected.indexOf(id) < 0; }).length, T = D.powerTier || { name: 'Power User' };
    var h = '<section class="card powercard' + (open ? ' open' : '') + '"><p class="eyebrow">Bonus level</p><h2>' + E(T.name) + (open ? ': ' + got.length + ' of ' + D.power.length : '') + '</h2>';
    if (!open) {
      h += '<p class="lede">Fill your key ring and these five open up. They are the moves that make you a power user.</p><p class="hint"><b>' + left + ' more</b> to go.</p>';
    } else {
      var nx = powerNext(), done = got.length >= D.power.length;
      h += '<p class="lede">' + E(T.blurb || '') + '</p>';
      if (done) h += '<p class="lede"><b>All five are yours. You are a Power User.</b> Play any of them again to stay sharp.</p>';
      h += '<div class="row"><button class="gk-btn gold" data-play="' + E(nx.id) + '">' + (done ? 'Play ' : 'Next: ') + E(nx.title) + '</button>' + watchBtn(nx.collect[0], 'Watch it first') + '</div>';
    }
    h += '<div class="ring powerring">' + D.power.map(function (id) { return keyHTML(id, open && got.indexOf(id) >= 0, !open); }).join('') + '</div></section>';
    return h;
  }
  function libraryHTML(s) {
    var open = powerOpen();
    var groups = D.levels.map(function (l) { return { name: 'Level ' + l.n + ': ' + l.name, ids: D.ring.filter(function (id) { return D.rounds.some(function (r) { return r.level === l.n && r.collect.indexOf(id) >= 0; }); }) }; }).filter(function (g) { return g.ids.length; });
    groups.push({ name: (D.powerTier && D.powerTier.name) || 'Power User', ids: D.power, power: true });
    return '<section class="card library" id="library"><p class="eyebrow">How-to videos</p><h2>Watch any shortcut, any time</h2><p class="lede">One short video for each shortcut, with the keys shown as they are pressed. Come back to them whenever you need a reminder.</p>' +
      groups.map(function (g) {
        return '<h3>' + E(g.name) + '</h3><div class="vids">' + g.ids.map(function (id) {
          var x = SC[id], lock = g.power && !open;
          return '<button type="button" class="vid' + (lock ? ' locked' : '') + '"' + (lock ? ' disabled' : ' data-video="' + E(id) + '"') + '><span class="vplay" aria-hidden="true"></span><span><b>' + E(x.name) + '</b><small>' + E(lock ? 'Opens with Power User' : x.label) + '</small></span></button>';
        }).join('') + '</div>';
      }).join('') + '</section>';
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('button, a') : null; if (!t) return;
    if (t.dataset.video) { watch(t.dataset.video); }
    else if (t.dataset.play) { K.unlock(); startRound(D.rounds.filter(function (r) { return r.id === t.dataset.play; })[0]); }
    else if (t.dataset.level) { var n = +t.dataset.level; $('levelPick').innerHTML = '<h3 style="margin-top:8px">Level ' + n + ' rounds</h3><div class="actions">' + D.rounds.filter(function (r) { return r.level === n; }).map(function (r) { return '<button class="gk-btn plain" data-play="' + r.id + '">' + E(r.title) + '</button>'; }).join('') + '</div>'; $('levelPick').scrollIntoView({ block: 'nearest', behavior: K.reducedMotion ? 'auto' : 'smooth' }); }
    else if (t.id === 'switchPlayer') { var n2 = window.prompt('Type a first name for the new player:'); if (n2 && n2.trim()) { CL.setPlayer(n2); renderHome(); } }
    else if (t.id === 'hearIt') { hear(); }
    else if (t.id === 'closeWelcome') { markSession(); K.stopVoice(); renderHome(); }
    else if (t.id === 'goHome') { hush(); location.hash = ''; renderHome(); show('home'); }
    else if (t.dataset.hear) { K.unlock(); HEARD[t.dataset.hear] = 1; say(['@intro'], true, t.dataset.hear); }
    else if (t.dataset.guide) {
      var gid = t.dataset.guide; CL.setPrefs({ guide: gid, voice: gid !== 'none' }); PICKING = false; hush(); renderHome();
      var up = document.querySelector('.upnext h2'); if (up) { up.setAttribute('tabindex', '-1'); up.focus(); }
      if (gid !== 'none') say(HEARD[gid] ? ['#playPrompt'] : ['@intro', '#playPrompt']); // no second hello after Hear me
    }
    else if (t.hasAttribute('data-guidepick')) { PICKING = true; hush(); renderHome(); var pt = $('pickTitle'); if (pt) { pt.setAttribute('tabindex', '-1'); pt.focus(); } }
    else if (t.hasAttribute('data-voice')) { var on = !voiceOn(); if (!guide()) return; CL.setPrefs({ voice: on }); if (!on) hush(); repaintChips(); if (on && LAST) say(LAST); }
    else if (t.hasAttribute('data-again')) { if (LAST) say(LAST); }
  });

  /* ---------------- welcome back (voiced) ---------------- */
  function sessionSeen() { try { return sessionStorage.getItem(W_KEY) === '1'; } catch (e) { return false; } }
  function markSession() { try { sessionStorage.setItem(W_KEY, '1'); } catch (e) {} }
  function welcomeText(pl, s, nx) {
    var last = s.history[s.history.length - 1];
    return 'Thank you for returning, ' + first(pl) + '. You\'re ready to move on to the next step. You are on level ' + s.level + ', ' + lvl(s.level).name +
      ', with ' + s.points + ' points and ' + s.collected.length + ' of ' + D.ring.length + ' shortcuts on your key ring. ' +
      (last && last.stars === 1 ? 'Last time was a hard round, and that is how everyone learns. ' : '') +
      'Your next round is ' + nx.title + '.';
  }
  function welcomeHTML(pl, s, nx) {
    return '<section class="card welcome" aria-labelledby="wTitle"><h2 id="wTitle">Thank you for returning. You\'re ready to move on to the next step.</h2>' +
      '<ul><li>Level ' + s.level + ': ' + E(lvl(s.level).name) + '</li><li>' + s.points + ' points, ' + s.collected.length + ' of ' + D.ring.length + ' shortcuts learned</li><li>Next: ' + E(nx.title) + '</li></ul>' +
      '<div class="actions"><button class="gk-btn gold" data-play="' + E(nx.id) + '">Play the next round</button><button class="gk-btn blue" id="hearIt">Hear it</button><button class="gk-btn plain" id="closeWelcome">Close</button></div></section>';
  }
  var stopHear = null;
  function hear() {
    var b = $('hearIt'); if (!b) return;
    if (stopHear && b.dataset.state === 'playing') { stopHear(); return; }
    K.unlock();
    if (guide()) { say(['#welcomeBack', '#playPrompt'], true); return; }
    stopHear = K.speak(welcomeText(CL.getPlayer(), CL.state(), nextRound()), function (st) { var bb = $('hearIt'); if (!bb) return; bb.dataset.state = st; bb.textContent = st === 'playing' ? 'Stop' : st === 'loading' ? 'Loading voice' : 'Hear it'; });
  }

  /* ---------------- a round ---------------- */
  var R = null; // { round, i, scene, points, max, misses, hinted, held, done }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  // A coach course's "Practice it now" opens one of its rounds (game-kit/intro.js)
  window.GameIntroPractice = function (id) { var r = D && D.rounds.filter(function (x) { return x.id === id; })[0]; if (!r) return false; K.unlock(); startRound(r); return true; };
  function startRound(r) {
    if (!r) return;
    markSession(); K.stopVoice(); hush();
    var sc = clone(r.scene); sc.view = 'normal'; sc.find = null; sc.search = null; sc.clipKind = sc.clip ? 'text' : null;
    R = { round: r, i: 0, scene: sc, points: 0, max: r.tasks.length * 10, moves: [], started: Date.now() };
    show('play'); startMove();
  }
  function win(id) { return R.scene.windows.filter(function (w) { return w.id === id; })[0]; }
  function focusWin() { return win(R.scene.focus) || R.scene.windows[0]; }
  function apply(fx) {
    if (!fx) return;
    var sc = R.scene, f = focusWin();
    if (fx.addWin) { sc.windows.push(clone(fx.addWin)); }
    if (fx.focus) sc.focus = fx.focus;
    f = focusWin();
    if ('hl' in fx && !fx.win) { f.hl = fx.hl; f.all = false; }
    if (fx.all) { f.all = true; }
    if (fx.copy || fx.cut) { var t = f.all ? f.body : (f.hl || ''); sc.clip = t; sc.clipKind = 'text'; if (fx.cut && f.hl) { f.body = f.body.replace(f.hl, '').replace(/\s+/g, ' ').trim(); f.hl = ''; } pulse(); }
    if ('zoom' in fx) sc.zoom = !!fx.zoom;
    if (fx.win) { var w = win(fx.win); if (w) {
      if (fx.paste && fx.plain) w.plain = true;
      if (fx.paste) { w.body = (w.body + (w.body && !/\s$/.test(w.body) ? ' ' : '') + (sc.clipKind === 'image' ? '\u0000PIC' : sc.clip || '')).trim(); w.hl = ''; w.all = false; }
      if ('body' in fx) w.body = fx.body; if ('hl' in fx) w.hl = fx.hl;
      sc.focus = fx.win; } }
    if ('find' in fx) sc.find = fx.find;
    if (fx.view) sc.view = fx.view;
    if (fx.searchFor) sc.search = fx.searchFor;
    if (fx.shot) { flash(); if (fx.shot === 'clip') { sc.clip = 'Screenshot'; sc.clipKind = 'image'; pulse(); } else sc.saved = 'Screenshot on your desktop'; }
  }
  var pulseNext = false;
  function pulse() { pulseNext = true; }
  var flashNext = false;
  function flash() { flashNext = true; }

  function bodyHTML(w) {
    var txt = w.body || '', h;
    if (w.all && txt) h = '<mark>' + E(txt) + '</mark>';
    else if (R.scene.find && w.id === R.scene.focus) h = E(txt).split(E(R.scene.find)).join('<mark class="found">' + E(R.scene.find) + '</mark>');
    else if (w.hl && txt.indexOf(w.hl) >= 0) { var i = txt.indexOf(w.hl); h = E(txt.slice(0, i)) + '<mark>' + E(w.hl) + '</mark>' + E(txt.slice(i + w.hl.length)); }
    else h = E(txt);
    h = h.split('\u0000PIC').join('<span class="pic">Picture of the message</span>');
    return h || '<span class="hint">Empty, cursor waiting here</span>';
  }
  function winHTML(w) {
    return '<div class="win' + (w.ai ? ' ai' : '') + (w.fancy ? ' fancy' : '') + (R.scene.zoom ? ' zoomed' : '') + '"><div class="bar"><i></i><i></i><i></i>' + E(w.title) + '</div>' +
      ((R.scene.find !== null && R.scene.find !== undefined && w.id === R.scene.focus) ? '<div class="findbar" style="margin:10px 14px 0">Find: <span>' + (R.scene.find ? E(R.scene.find) : '<span class="hint">type a word</span>') + '</span></div>' : '') +
      '<div class="body">' + bodyHTML(w) + '</div>' + (w.ai ? '<div class="askbox">Ask anything</div>' : '') + '</div>';
  }
  function deskHTML() {
    var sc = R.scene, f = focusWin(), h = '<div class="desk" id="desk"><p class="desk-label">Practice screen</p>';
    if (sc.view === 'lock') {
      h += '<div class="lockview"><div><span class="lk" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V7.8a3.5 3.5 0 0 1 7 0v2.7"/></svg></span><b>Locked</b><p>Sign in to get back to everything, just as you left it.</p></div></div>';
    } else if (sc.view === 'taskman') {
      h += '<div class="taskman"><div class="bar"><i></i><i></i><i></i>' + (OS === 'mac' ? 'Force Quit Applications' : 'Task Manager') + '</div><ul>' +
        sc.windows.map(function (w) { return '<li class="' + (/Not responding/.test(w.title) ? 'stuck' : '') + '"><span>' + E(w.title.replace(' (Not responding)', '')) + '</span>' + (/Not responding/.test(w.title) ? '<em>Not responding</em>' : '') + '</li>'; }).join('') +
        '<li><span>Mail</span></li><li><span>Photos</span></li></ul><div class="tmbtn">' + (OS === 'mac' ? 'Force Quit' : 'End task') + '</div></div>';
    } else if (sc.view === 'desktop') {
      h += '<div class="desktop-view"><div><div class="icons">' +
        '<figure><span class="jewel"><svg viewBox="0 0 24 24" aria-hidden="true"><g transform="translate(0.25 0.5)"><path class="gold" d="M3 4.5h6.5l2.2 3H3Z"/><path d="M3.5 8h17v10.5h-17Z"/></g></svg></span><figcaption>Files</figcaption></figure>' +
        '<figure><span class="jewel"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="14" rx="2"/><circle class="gold" cx="16" cy="9.5" r="2"/><path d="M4 17l5-5 4 4 2-2 5 4"/></svg></span><figcaption>Photos</figcaption></figure>' +
        '<figure><span class="jewel"><svg viewBox="0 0 24 24" aria-hidden="true"><g transform="translate(0 0.25)"><rect class="gold" x="5" y="5" width="14" height="2.4" rx="1"/><path d="M6.5 8.5l1 11h9l1-11M10 4h4"/></g></svg></span><figcaption>Recycle Bin</figcaption></figure>' +
        '</div>Your windows are tucked away. Nothing was closed.</div></div>';
    } else if (sc.view === 'snap') {
      var a = f, b = sc.windows.filter(function (w) { return w !== f; })[0];
      h += '<div class="wins split">' + winHTML(a) + (b ? winHTML(b) : '') + '</div>';
    } else {
      var others = sc.windows.filter(function (w) { return w !== f; });
      if (others.length) h += '<div class="behind" aria-label="Other open windows">' + others.map(function (w) { return '<span>' + E(w.title) + '</span>'; }).join('') + '</div>';
      h += '<div class="wins">' + winHTML(f) + '</div>';
    }
    if (sc.view === 'voice') h += '<div class="voicebar" role="status"><span class="mic" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg></span>Listening. Speak, and your words appear.</div>';
    if (sc.view === 'search') h += '<div class="searchbar" role="search"><span>Search: ' + (sc.search ? 'calc' : '<span class="hint">type here</span>') + '</span>' + (sc.search ? '<span class="res">' + E(sc.search) + '</span>' : '') + '</div>';
    h += '<div class="flash" id="flash"></div></div>';
    h += '<div class="clip" id="clip"><b>Clipboard</b><span>' + (sc.clipKind === 'image' ? '<span class="pic">Picture of the message</span>' : sc.clip ? '“' + E(sc.clip.length > 80 ? sc.clip.slice(0, 78) + '…' : sc.clip) + '”' : '<span class="hint">Empty. Copy something and it waits here.</span>') + '</span>' +
      (sc.saved ? '<span class="pic">' + E(sc.saved) + '</span>' : '') + '</div>';
    return h;
  }

  function startMove() {
    var t = R.round.tasks[R.i];
    apply(t.before);
    R.misses = 0; R.hinted = false; R.held = []; R.done = false;
    renderPlay();
    var lines = (R.i === 0 ? [R.round.setup] : []).concat([t.say]);
    if (t.type === 'pick') t.options.forEach(function (o) { lines.push(o.text); });
    else if (SC[t.sc].os) lines.push('#osKeys');
    say(lines);
  }
  function renderPlay() {
    var r = R.round, t = r.tasks[R.i], h = chipHTML(false);
    h += '<div class="playhead"><h2>' + E(r.title) + '</h2><div class="dots" aria-label="Move ' + (R.i + 1) + ' of ' + r.tasks.length + '">' +
      r.tasks.map(function (_, k) { return '<i class="' + (k < R.i ? 'done' : k === R.i ? 'now' : '') + '"></i>'; }).join('') + '</div></div>';
    if (R.i === 0) h += '<p class="lede">' + E(r.setup) + '</p>';
    h += deskHTML();
    h += '<p class="ask" id="ask">' + E(t.say) + '</p>';
    if (t.type === 'press') {
      var s = SC[t.sc];
      if (s.os) h += '<div class="oskeep">Your computer keeps these keys for itself, so tap them here. After the game, try them for real.</div>';
      else h += '<div class="listen"><span class="dot" aria-hidden="true"></span>' + (COARSE ? 'Tap the keys below.' : 'Press the keys on your keyboard, or tap them below.') + '</div>';
      h += '<div class="kb" id="kb"><span class="lab">Hold keys: tap one or more, they stay down</span><div class="keys">' +
        modsFor(t).map(function (k) { return '<button class="cap" data-cap="' + k + '" aria-pressed="false">' + E(lab(k)) + '</button>'; }).join('') +
        '</div><span class="lab">Then tap</span><div class="keys">' + mainsFor(t).map(function (k) { return '<button class="cap" data-cap="' + k + '">' + E(lab(k)) + '</button>'; }).join('') + '</div></div>';
    } else {
      h += '<div class="opts" id="opts">' + t.options.map(function (o, k) { return '<button class="opt" data-opt="' + k + '">' + E(o.text) + '</button>'; }).join('') + '</div>';
    }
    h += '<div class="say" id="say" role="status" aria-live="polite" hidden></div>';
    h += '<div class="actions" id="acts">' + (t.type === 'press' ? '<button class="gk-btn plain" id="hintBtn">Show me the keys</button>' : '') + '<button class="gk-btn plain" id="quitBtn">Back to home</button></div>';
    $('play').innerHTML = h;
    if (flashNext) { flashNext = false; var fl = $('flash'); if (fl && !K.reducedMotion) { fl.classList.add('go'); } }
    if (pulseNext) { pulseNext = false; var c = $('clip'); if (c) c.classList.add('pulse'); }
    if (window.ScFun) ScFun.render(R.i, r.tasks.length, !!R.done, r.id + ':' + R.started); // the climber on the mountain (fun.js)
  }
  function modsFor(t) { return MODS.slice(); }
  function mainsFor(t) {
    var target = SC[t.sc].keys.filter(function (k) { return MODS.indexOf(k) < 0; })[0];
    var pool = MAINS.filter(function (k) { return k !== target; });
    var seed = (R.round.id + R.i).split('').reduce(function (a, c) { return a + c.charCodeAt(0); }, 0);
    var picks = [];
    for (var j = 0; picks.length < 3; j++) { var k = pool[(seed + j * 5) % pool.length]; if (picks.indexOf(k) < 0) picks.push(k); }
    picks.splice(seed % 4, 0, target);
    return picks;
  }

  $('play').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || !R) return;
    if (b.id === 'quitBtn') { R = null; hush(); renderHome(); show('home'); return; }
    if (b.id === 'nextBtn') { nextMove(); return; }
    if (b.id === 'hintBtn') { hint(); return; }
    if (R.done) return;
    if (b.dataset.cap) {
      var k = b.dataset.cap;
      if (MODS.indexOf(k) >= 0) { var i = R.held.indexOf(k); if (i >= 0) R.held.splice(i, 1); else R.held.push(k); b.setAttribute('aria-pressed', String(i < 0)); return; }
      var combo = R.held.concat([k]); R.held = [];
      document.querySelectorAll('#kb .cap[aria-pressed="true"]').forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });
      judgePress(combo); return;
    }
    if (b.dataset.opt) judgePick(+b.dataset.opt, b);
  });
  document.addEventListener('keydown', function (e) {
    if ($('play').hidden || !R || R.done) return;
    var t = R.round.tasks[R.i]; if (t.type !== 'press') return;
    var combo = fromEvent(e); if (!combo) return;
    var hasMod = combo.some(function (k) { return k !== 'Shift' && MODS.indexOf(k) >= 0; });
    if (!hasMod) return; // plain typing and Tab-to-move-focus stay normal
    e.preventDefault();
    judgePress(combo);
  });

  function sayMsg(cls, html) { var s = $('say'); s.className = 'say ' + cls; s.innerHTML = html; s.hidden = false; }
  function hint() {
    if (R.done) return;
    var t = R.round.tasks[R.i], keys = SC[t.sc].keys;
    R.hinted = true;
    document.querySelectorAll('#kb .cap').forEach(function (c) { if (keys.indexOf(c.dataset.cap) >= 0) c.classList.add('glow'); });
    say(['#hint']);
    sayMsg('good', 'Here they are: ' + comboHTML(keys) + '. Hold the first ' + (keys.length > 2 ? 'keys' : 'key') + ' down, then tap the last one.');
  }
  function judgePress(combo) {
    var t = R.round.tasks[R.i], want = SC[t.sc];
    if (sameSet(combo, want.keys)) { succeed(R.misses === 0 && !R.hinted ? 10 : 5, t.after); return; }
    R.misses++;
    K.play('miss'); if (window.ScFun) ScFun.miss();
    var was = nameOf(combo);
    if (R.misses >= 2) {
      sayMsg('miss', 'Let\'s look at it together. ' + E(want.name) + ' is ' + comboHTML(want.keys) + '.' + (was ? ' You pressed ' + E(was.name) + '.' : ''));
      document.querySelectorAll('#kb .cap').forEach(function (c) { if (want.keys.indexOf(c.dataset.cap) >= 0) c.classList.add('glow'); });
      say(['#together', t.after]);
      finishMove(0, t.after, true); return;
    }
    say(['#miss']);
    sayMsg('miss', 'Not quite. ' + (was ? 'That was ' + comboHTML(was.keys) + ', which is ' + E(was.name) + '. ' : 'Those keys do something else. ') + 'Try once more, or tap Show me the keys.');
  }
  function judgePick(k, btn) {
    var t = R.round.tasks[R.i], o = t.options[k];
    if (btn.disabled) return;
    if (o.right) { btn.classList.add('right'); succeed(R.misses === 0 ? 10 : 5, o.why); return; }
    btn.classList.add('wrong'); btn.disabled = true; R.misses++; K.play('miss'); if (window.ScFun) ScFun.miss();
    if (R.misses >= 2) {
      var ri = t.options.map(function (x) { return x.right; }).indexOf(true);
      var rb = document.querySelector('[data-opt="' + ri + '"]'); if (rb) rb.classList.add('right');
      say([o.why, t.options[ri].text, t.options[ri].why]);
      sayMsg('miss', E(o.why) + ' The answer is: ' + E(t.options[ri].text) + '. ' + E(t.options[ri].why));
      finishMove(0, null, true); return;
    }
    say([o.why, '#missPick']);
    sayMsg('miss', E(o.why) + ' Try another one.');
  }
  function succeed(pts, after) {
    if (window.ScFun) ScFun.hit(pts);
    K.play(pts === 10 ? 'best' : 'good');
    say([after]);
    sayMsg('good', (pts === 10 ? 'Yes! ' : 'There it is. ') + E(after || ''));
    finishMove(pts, null, false);
  }
  function finishMove(pts, after, shown) {
    var t = R.round.tasks[R.i];
    R.done = true; R.points += pts; R.moves.push(pts);
    apply(t.effect);
    var say = $('say').innerHTML, cls = $('say').className;
    renderPlay();
    var s = $('say'); s.className = cls; s.innerHTML = say; s.hidden = false;
    document.querySelectorAll('#opts .opt, #kb .cap').forEach(function (b) { b.disabled = true; });
    var last = R.i === R.round.tasks.length - 1;
    $('acts').innerHTML = '<button class="gk-btn gold" id="nextBtn">' + (last ? 'See how you did' : 'Next move') + '</button><button class="gk-btn plain" id="quitBtn">Back to home</button>';
    $('nextBtn').focus();
  }
  function nextMove() { R.i++; if (R.i >= R.round.tasks.length) return finishRound(); startMove(); $('ask').setAttribute('tabindex', '-1'); $('ask').focus(); }

  /* ---------------- result ---------------- */
  function starsFor(p, m) { var k = m ? p / m : 0; return k >= 1 ? 3 : k >= 0.6 ? 2 : 1; }
  function finishRound() {
    var r = R.round, stars = starsFor(R.points, R.max), before = CL.state().level;
    var wasOpen = powerOpen();
    var res = CL.record({ id: r.id, level: r.level, stars: stars, points: R.points, collect: r.power ? [] : r.collect });
    var pNew = r.power && stars >= 2 ? r.collect.filter(powerAdd) : [], pAll = r.power && pNew.length && powerGot().length >= D.power.length, unlocked = !wasOpen && powerOpen();
    var nx;
    var s = res.state, h = chipHTML(false) + '<section class="card result">';
    nx = r.power || unlocked ? powerNext() : nextRound();
    h += K.starsHTML(stars) + '<h2>' + (stars === 3 ? 'Three stars!' : stars === 2 ? 'Nicely done' : 'Good practice') + '</h2>';
    h += '<p class="lede"><span data-countup="' + R.points + '">' + R.points + '</span> of ' + R.max + ' points on ' + E(r.title) + '.</p>';
    if (res.levelChange === 1) h += '<span class="pill">You climbed to level ' + s.level + ': ' + E(lvl(s.level).name) + '</span>';
    else if (res.levelChange === -1) h += '<span class="pill down">We\'ll warm up on level ' + s.level + ' for a bit. You\'ll be back.</span>';
    else if (r.level === before && stars === 3 && s.strongStreak && s.level < CL.levels) h += '<span class="pill">One more three-star round climbs you to the next level</span>';
    if (res.comeback) h += '<span class="pill">You came back! Right where you were.</span>';
    res.newly.forEach(function (id) { h += '<span class="pill">On your key ring: ' + E(SC[id].name) + ' ' + E(SC[id].label) + '</span>'; });
    pNew.forEach(function (id) { h += '<span class="pill gold">Power move: ' + E(SC[id].name) + ' ' + E(SC[id].label) + '</span>'; });
    h += '<div class="coach"><b>Remember:</b> ' + E(r.takeaway) + '</div>';
    if (unlocked) h += '<div class="unlock"><span class="crest">Power User unlocked</span><p class="lede"><b>All ' + D.ring.length + ' shortcuts are on your key ring.</b> Five bonus moves just opened, and the game has a new look to go with them.</p></div>';
    if (pAll) h += '<div class="unlock"><span class="crest">You are a Power User</span><p class="lede">All five bonus moves are yours.</p></div>';
    h += '<div class="row" style="justify-content:center;margin-top:6px">' + watchBtn(r.collect[0] || (r.tasks.filter(function (t) { return t.sc; })[0] || {}).sc, 'Watch the video again') + '</div>';
    h += '<div class="actions" style="justify-content:center"><button class="gk-btn gold" data-play="' + E(nx.id) + '">Up next: ' + E(nx.title) + '</button><button class="gk-btn plain" id="goHome">Home</button></div></section>';
    $('result').innerHTML = h;
    R = null;
    show('result');
    K.play(res.levelChange === 1 ? 'levelUp' : res.comeback ? 'comeback' : stars === 3 ? 'star' : 'good');
    if (res.newly.length) setTimeout(function () { K.play('signed'); }, 700);
    if (stars === 3 || res.finished || unlocked || pAll) K.confetti();
    if (window.ScFun) ScFun.round({ stars: stars, levelUp: res.levelChange === 1, level: s.level });
    paintPower();
    say(['#' + (stars === 3 ? 'three' : stars === 2 ? 'two' : 'one'), res.levelChange === 1 ? '#up' : res.levelChange === -1 ? '#down' : '',
      res.comeback ? '#comeback' : '', res.newly.length ? '#ring' : '', res.finished ? '#finished' : '', '#takeaway', r.takeaway]);
    CL.markSeen();
  }

  /* ---------------- cheat sheet ---------------- */
  function renderSheet() {
    $('sheet').innerHTML = '<section class="card"><p class="eyebrow">' + E(D.edition) + ' cheat sheet</p><h2>The 12 shortcuts</h2><p class="lede">' + E(D.intro) + '</p>' +
      D.ring.concat(powerOpen() ? D.power : []).map(function (id) { var x = SC[id]; return '<div class="sheet-row"><div><b>' + E(x.name) + (x.power ? ' <span class="crest sm">Power</span>' : '') + '</b><p>' + E(x.what) + '</p></div>' + comboHTML(x.keys) + '</div>'; }).join('') +
      '<p class="hint" style="margin-top:14px">Source: ' + E(D.source) + '</p>' +
      '<div class="actions noprint"><button class="gk-btn blue" onclick="window.print()">Print it</button><button class="gk-btn plain" id="goHome">Back to the game</button></div></section>';
  }
})();
