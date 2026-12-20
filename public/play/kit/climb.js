/* =========================================================================
   Game Kit: the Climb. The progress engine every Tristian Walker practice game
   shares, lifted out of Agent Line's progress.js (November 20, 2026) so a new
   game never re-derives the rules. Template: .claude/skills/practice-game.

   Include with:  <script src="/play/kit/climb.js"></script>
   Create with:   var CL = GameKitClimb.create({ prefix: 'shortcuts-win', goal: 12 });

   CONFIG
     prefix     storage namespace, one per game edition (required)
     levels     how many levels the Climb has (default 5)
     goal       how many items finish the collection (default 12)
     need       function(level) -> 3-star rounds in a row to climb.
                Default: 1 at levels 1 and 2, 2 from level 3 up (Agent Line).
     collectAt  stars a round needs to add its `collect` ids (default 2)

   PLAYER
     getPlayer() / setPlayer(name) / players() / reset()

   STATE  state() -> { level, strongStreak, comebackFrom, history, collected,
                       points, maxLevel, comebacks, celebrated }
     level         1..levels, where the Climb stands now
     strongStreak  3-star rounds in a row at this level
     comebackFrom  the level the player slipped from, or null
     history       [{ id, level, stars, points, at }]
     collected     ids earned toward the goal (the finish line)
     maxLevel      highest level reached; unlocks "Pick a level"

   ROUNDS
     nextRound(pool)  pool items carry { id, level }. Returns the least-played
                      item at the current level, never the same item twice in a
                      row when there is a choice. A missing level falls back to
                      the easier neighbour first, so a gap never jumps anyone up.
     record(r)        r = { id, level, stars: 1|2|3, points, collect: [ids] }
                      returns { levelChange: -1|0|1, comeback, newly: [ids],
                                finished, state }

   THE CLIMB RULES (the contract; change them here and nowhere else)
     - Only a round played AT the current level moves the Climb. A round picked
       from another level still earns points and collection items.
     - 3 stars adds to the streak; reaching need(level) climbs one level and
       resets the streak. The top level is the top.
     - 2 stars holds the level and resets the streak.
     - 1 star steps down one level (never below 1) and remembers the level the
       player slipped from.
     - Comeback: a 3-star round at or above that remembered level. It fires
       once, then clears.
     - Collect: a round at or above collectAt stars adds its collect ids, once.

   STORAGE: localStorage under <prefix>-*, every read and write guarded, so a
   private window still plays and simply forgets on close.
   ========================================================================= */
(function () {
  'use strict';
  function create(cfg) {
    cfg = cfg || {};
    var P = String(cfg.prefix || 'game');
    var LEVELS = cfg.levels || 5;
    var GOAL = cfg.goal || 12;
    var COLLECT_AT = cfg.collectAt || 2;
    var need = typeof cfg.need === 'function' ? cfg.need : function (lv) { return lv <= 2 ? 1 : 2; };
    var mem = {};
    function get(k, d) {
      try { var v = localStorage.getItem(k); if (v == null) return k in mem ? mem[k] : d; return JSON.parse(v); }
      catch (e) { return k in mem ? mem[k] : d; }
    }
    function set(k, v) { mem[k] = v; try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
    function del(k) { delete mem[k]; try { localStorage.removeItem(k); } catch (e) {} }
    function slug(n) { return String(n || '').trim().toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '') || 'player'; }
    function clean(n) { return String(n || '').trim().replace(/\s+/g, ' ').slice(0, 24); }

    function players() { var l = get(P + '-players', []); return Array.isArray(l) ? l : []; }
    function getPlayer() { var p = get(P + '-player', ''); return typeof p === 'string' ? p : ''; }
    function setPlayer(name) {
      var n = clean(name); if (!n) return getPlayer();
      var l = players(), hit = null;
      l.forEach(function (x) { if (x.toLowerCase() === n.toLowerCase()) hit = x; });
      if (!hit) { l.push(n); set(P + '-players', l); hit = n; }
      set(P + '-player', hit);
      return hit;
    }
    function key(part) { return P + '-' + slug(getPlayer()) + '-' + part; }
    function fresh() {
      return { level: 1, strongStreak: 0, comebackFrom: null, history: [], collected: [], points: 0,
               maxLevel: 1, comebacks: [], celebrated: false };
    }
    function state() {
      var s = get(key('state'), null), f = fresh();
      if (!s || typeof s !== 'object') return f;
      for (var k in f) if (!(k in s)) s[k] = f[k];
      s.level = Math.max(1, Math.min(LEVELS, s.level | 0 || 1));
      return s;
    }
    function save(s) { set(key('state'), s); }

    function nextRound(pool) {
      if (!Array.isArray(pool) || !pool.length) return null;
      var s = state(), lv = s.level, at = [];
      for (var d = 0; d < LEVELS && !at.length; d++) {
        at = pool.filter(function (it) { return it && (it.level === lv - d || it.level === lv + d); });
        if (at.length && d > 0) {
          var lower = at.filter(function (it) { return it.level === lv - d; });
          if (lower.length) at = lower;
        }
      }
      if (!at.length) return null;
      var count = {}, last = s.history.length ? s.history[s.history.length - 1].id : null;
      s.history.forEach(function (h) { count[h.id] = (count[h.id] || 0) + 1; });
      var min = Infinity;
      at.forEach(function (it) { min = Math.min(min, count[it.id] || 0); });
      var least = at.filter(function (it) { return (count[it.id] || 0) === min; });
      var notLast = least.filter(function (it) { return it.id !== last; });
      return (notLast.length ? notLast : least)[0];
    }

    function record(r) {
      var s = state(), change = 0, comeback = false, newly = [];
      var stars = Math.max(1, Math.min(3, r.stars | 0 || 1));
      s.points += Math.max(0, r.points | 0);
      s.history.push({ id: r.id, level: r.level, stars: stars, points: r.points | 0, at: Date.now() });
      if (s.history.length > 400) s.history = s.history.slice(-400);
      if (r.level === s.level) {
        if (stars === 3) {
          if (s.comebackFrom && s.level >= s.comebackFrom) { comeback = true; s.comebacks.push(s.comebackFrom); s.comebackFrom = null; }
          s.strongStreak += 1;
          if (s.strongStreak >= need(s.level) && s.level < LEVELS) { s.level += 1; s.strongStreak = 0; change = 1; }
        } else if (stars === 2) {
          s.strongStreak = 0;
        } else {
          s.strongStreak = 0;
          if (s.level > 1) { s.comebackFrom = Math.max(s.comebackFrom || 0, s.level); s.level -= 1; change = -1; }
        }
      }
      s.maxLevel = Math.max(s.maxLevel, s.level);
      if (stars >= COLLECT_AT && Array.isArray(r.collect)) {
        r.collect.forEach(function (id) { if (s.collected.indexOf(id) < 0) { s.collected.push(id); newly.push(id); } });
      }
      var finished = s.collected.length >= GOAL && !s.celebrated;
      if (finished) s.celebrated = true;
      save(s);
      var out = { levelChange: change, comeback: comeback, newly: newly, finished: finished, stars: stars, round: r, state: s, seen: false };
      set(key('last'), out);
      try { if (change && window.GameIntro) window.GameIntro.levelChange(s.level, change); } catch (e) {} // the coach's level lessons
      return out;
    }

    window.GameIntroLevel = function () { return state().level; }; // read by the coach shelf (game-kit/intro.js)
    return {
      levels: LEVELS, goal: GOAL, need: need,
      players: players, getPlayer: getPlayer, setPlayer: setPlayer,
      state: state, currentLevel: function () { return state().level; },
      nextRound: nextRound, record: record,
      lastResult: function () { return get(key('last'), null); },
      markSeen: function () { var l = get(key('last'), null); if (l) { l.seen = true; set(key('last'), l); } },
      prefs: function () { var p = get(key('prefs'), {}); return p && typeof p === 'object' ? p : {}; },
      setPrefs: function (o) { var p = get(key('prefs'), {}) || {}; for (var k in o) p[k] = o[k]; set(key('prefs'), p); return p; },
      reset: function () { del(key('state')); del(key('last')); del(key('prefs')); }
    };
  }
  window.GameKitClimb = { create: create };
})();
