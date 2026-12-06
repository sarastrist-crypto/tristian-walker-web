// Builds Tristian's own edition of the beginner practice games at /play/.
//
//   node scripts/games/sync.mjs [path to cobbled-works/site/public]
//
// The games are written and kept up in cobbled-works (site/public/shortcuts,
// site/public/game-kit). This copies them into public/play/ and re-dresses them
// in this site's look, so the Starter Kit lives on tristianwalker.com and the
// CobbledWorks originals stay exactly as they are. Re-run it whenever the games
// change there; never hand-edit public/play/ (the next sync overwrites it).
//
// What changes, all mechanical and listed here:
//   paths    /shortcuts/ -> /play/, /game-kit/ -> /play/kit/, sound effects -> /play/sfx/
//   brand    CobbledWorks -> Tristian Walker; cobbledworks.com links -> tristianwalker.com
//   fonts    Playfair Display -> Instrument Serif, Inter -> Manrope, JetBrains Mono -> IBM Plex Mono
//   colors   every blue is mapped into the cream, espresso and terracotta palette by
//            lightness (mapColor below); the gold becomes the site's honey; greens,
//            reds and purples that mean right, wrong or a real app's colour are kept
//   mark     the comet mark and the game icons become this edition's own mark
//   pictures scripts/games/overrides/ replaces the one illustration a colour swap cannot reach
//   old      color-mix() gets a plain fallback; play/tw-compat.js shows a note on a browser too old
//            for the games, pointing to /starter-kit/older-phones
//   theme    play/tw-theme.css is linked last on every page for the few rules a
//            colour swap cannot reach (heading weight, the em spotlight)
// Not carried over: the coach voice behind "Hear it" calls CobbledWorks' server,
// so here the game falls back to the phone's own voice, which it already handles.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as UPDATE from './additions/update-move.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const SRC = path.resolve(process.argv[2] || path.join(ROOT, '../cobbled-works/site/public'));
const OUT = path.join(ROOT, 'public/play');
const TEXT = /\.(html|js|css|json|webmanifest|svg)$/i;
// CobbledWorks share media is replaced by this site's own Starter Kit card.
const SKIP = new Set(['share.mp4', 'share.jpg', 'share-card.jpg', 'share-card.svg', 'mark.svg',
  'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png']);

if (!fs.existsSync(path.join(SRC, 'shortcuts/index.html'))) throw new Error(`No games found under ${SRC}`);

// ---------- colour ----------
const hex2 = (n) => n.toString(16).padStart(2, '0').toUpperCase();
function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  if (mx === mn) return [0, 0, l];
  const d = mx - mn, s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  const h = mx === r ? ((g - b) / d + (g < b ? 6 : 0)) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}
function hslToRgb(h, s, l) {
  h /= 360;
  const f = (p, q, t) => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
  if (s === 0) { const v = Math.round(l * 255); return [v, v, v]; }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  return [f(p, q, h + 1 / 3), f(p, q, h), f(p, q, h - 1 / 3)].map((v) => Math.round(v * 255));
}
const FIXED = { 'FFFFFF': 'FFFBF4', 'FFC53D': 'FFD36E', '0E2638': '2B211A', '2E8FE0': 'BF4E2C', 'F2F8FD': 'F7F0E4' };
// Blues (hue 185 to 240) carry the CobbledWorks look; everything else means something.
function mapRgb(r, g, b) {
  const [h, s, l] = rgbToHsl(r, g, b);
  if (s < 0.04 || h < 185 || h > 240) return [r, g, b];
  if (l <= 0.3) return hslToRgb(26, Math.min(0.28, Math.max(0.18, s * 0.4)), l * 0.98);  // navy -> espresso
  if (l < 0.75) return s > 0.45 ? hslToRgb(14, 0.62, l * 0.88)                           // azure -> terracotta
    : hslToRgb(28, Math.min(s, 0.18), l);                                                 // slate -> warm grey
  return hslToRgb(36, Math.min(0.55, s), l - 0.015);                                      // sky -> cream
}
function mapHex(m) {
  let h = m.slice(1).toUpperCase();
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  if (FIXED[h]) return '#' + FIXED[h];
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  const out = mapRgb(r, g, b);
  return out[0] === r && out[1] === g && out[2] === b ? m : '#' + out.map(hex2).join('');
}
function recolor(s) {
  s = s.replace(/#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![0-9a-zA-Z_-])/g, (m, off, all) =>
    all[off - 1] === '&' ? m : mapHex(m)); // leave HTML entities such as &#183; alone
  return s.replace(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/g, (m, r, g, b) => {
    const [R, G, B] = mapRgb(+r, +g, +b);
    return m.replace(/\(\s*\d+\s*,\s*\d+\s*,\s*\d+/, `(${R}, ${G}, ${B}`);
  });
}


// ---------- older browsers ----------
// color-mix() needs Safari 16.2 or Chrome 111. On an older phone a declaration
// using it is dropped whole, so a button can lose its fill. Every such
// declaration gets a plain fallback in front of it: the mix resolved to its
// larger share. Old browsers keep the fallback; current ones use the mix.
function mixFallback(css) {
  const MIX = /color-mix\(\s*in\s+\w+\s*,\s*((?:[^(),]|\([^()]*\))+?)\s*(\d+)?%?\s*,\s*((?:[^(),]|\([^()]*\))+?)\s*(\d+)?%?\s*\)/g;
  const plain = (v) => v.replace(MIX, (m, a, pa, b) => {
    const share = pa !== undefined ? +pa : 50;
    return (share >= 50 ? a : b).trim();
  });
  return css.replace(/([{;]\s*)([a-z-]+)(\s*:\s*)([^;{}]*color-mix\([^;{}]*)/gi, (m, lead, prop, sep, val) => {
    const fb = plain(val);
    return fb === val || /color-mix\(/.test(fb) ? m : `${lead}${prop}${sep}${fb}; ${prop}${sep}${val}`;
  });
}

// ---------- text ----------
const FONTS = 'https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Manrope:wght@400;500;600;700;800&family=IBM+Plex+Mono:wght@500;600&display=swap';
function rewrite(s, rel) {
  s = s.replace(/https:\/\/fonts\.googleapis\.com\/css2\?family=Playfair[^"'\s)]*/g, FONTS)
    .replace(/https:\/\/cobbledworks\.com\/shortcuts\//g, 'https://tristianwalker.com/play/')
    .replace(/https:\/\/cobbledworks\.com\/(?=["'])/g, 'https://tristianwalker.com/starter-kit')
    .replace(/>cobbledworks\.com</g, '>tristianwalker.com<')
    .replace(/cobbledworks\.com\/shortcuts/g, 'tristianwalker.com/play')
    .replace(/\/agent-line\/assets\/sfx\//g, '/play/sfx/')
    .replace(/\/brand\/comet-mark\.svg/g, '/play/mark.svg')
    .replace(/\/game-kit\//g, '/play/kit/')
    .replace(/\/shortcuts\//g, '/play/')
    .replace(/(["'])\/shortcuts\1/g, '$1/play$1')
    // Our own marks replace the house ones (December 5, 2026 redesign), so the
    // icon version stamp moves too, or phones keep showing the cached old mark.
    .replace(/\/play\/(mark\.svg|apple-touch-icon\.png|icon-[a-z0-9-]+\.png)\?v=\d+/g, '/play/$1?v=tw3')
    .replace(/\/play\/(mark\.svg|apple-touch-icon\.png|icon-[a-z0-9-]+\.png)(?=["'])/g, '/play/$1?v=tw3')
    // Help is email only, at help@tristianwalker.com (Tristian, December 5, 2026:
    // "Email only making a general like help@tristianwalker.com"). No phone line.
    .replace(/Call or text CobbledWorks at 813-955-6273, and if no one picks up, leave a message\./g,
      'Email help@tristianwalker.com from any phone or computer. Say which device you have and what you see on the screen.')
    .replace(/href="tel:\+18139556273">Call 813-955-6273</g, 'href="mailto:help@tristianwalker.com">Email for help<')
    .replace(/When to call for help/g, 'When to ask for help')
    .replace(/See when to call for help/g, 'See when to ask for help')
    .replace(/Some things are better with a person beside you\. Call for help when:/g, 'Some things are better with a person to ask. Ask for help when:')
    .replace(/to go with your class\./g, 'to go with the Starter Kit.')
    .replace(/CobbledWorks/g, 'Tristian Walker')
    .replace(/Playfair Display/g, 'Instrument Serif')
    .replace(/JetBrains Mono/g, 'IBM Plex Mono')
    .replace(/\bInter\b(?=\s*[,"';])/g, 'Manrope');
  if (/\.(html|js|css|json|webmanifest)$/i.test(rel)) s = recolor(s);
  if (rel.endsWith('.css')) s = mixFallback(s);
  if (rel.endsWith('.html')) {
    s = s.replace(/(<meta name="theme-color" content=")[^"]*/g, '$1#F7F0E4')
      .replace(/(<meta (?:property|name)="(?:og|twitter):image" content=")[^"]*/g, '$1https://tristianwalker.com/kit/text-card.jpg?v=2')
      // The house film is not shipped (SKIP); the kit's own moving card stands in for it.
      .replace(/(<meta (?:property|name)="og:video(?::secure_url|:url)?" content=")[^"]*/g, '$1https://tristianwalker.com/kit/text-card.mp4?v=2')
      .replace(/(<meta (?:property|name)="(?:og|twitter):image:alt" content=")[^"]*/g, '$1Two women laughing together on a porch swing over a phone, with the Starter Kit mark.')
      // The kit's own animated entrance (its own mark), once per visit, before the page shows.
      .replace(/(<head[^>]*>)/, '$1\n<script src="/entrance/entrance.js?v=3" data-key="kit" data-mark="/play/mark.svg?v=tw3" data-wide="/entrance/kit-wide.mp4?v=1" data-tall="/entrance/kit-tall.mp4?v=1"></script>')
      .replace(/<\/head>/, '<link rel="stylesheet" href="/play/tw-theme.css">\n<script src="/play/tw-compat.js" defer></script>\n</head>');
  }
  if (rel.endsWith('.webmanifest')) s = s.replace(/("(?:theme|background)_color"\s*:\s*")[^"]*/g, '$1#F7F0E4');
  return s;
}

// ---------- copy ----------
function copyTree(from, to, skip = new Set()) {
  let n = 0;
  for (const ent of fs.readdirSync(from, { withFileTypes: true })) {
    if (skip.has(ent.name)) continue;
    const a = path.join(from, ent.name), b = path.join(to, ent.name);
    if (ent.isDirectory()) { n += copyTree(a, b); continue; }
    fs.mkdirSync(to, { recursive: true });
    if (TEXT.test(ent.name)) fs.writeFileSync(b, rewrite(fs.readFileSync(a, 'utf8'), path.relative(SRC, a)));
    else fs.copyFileSync(a, b);
    n++;
  }
  return n;
}

const keep = new Set(['tw-theme.css', 'tw-compat.js', 'mark.svg', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png']);
if (fs.existsSync(OUT)) for (const e of fs.readdirSync(OUT)) if (!keep.has(e)) fs.rmSync(path.join(OUT, e), { recursive: true, force: true });
let count = copyTree(path.join(SRC, 'shortcuts'), OUT, SKIP);
count += copyTree(path.join(SRC, 'game-kit'), path.join(OUT, 'kit'));
count += copyTree(path.join(SRC, 'agent-line/assets/sfx'), path.join(OUT, 'sfx'));
// This edition's own replacements, laid over the copy (scripts/games/overrides/):
// the climber illustration repainted at golden hour by Gemini, December 5, 2026,
// same character and framing, so the one picture that stayed blue matches the site.
(function lay(from, to) {
  for (const e of fs.readdirSync(from, { withFileTypes: true })) {
    const a = path.join(from, e.name), b = path.join(to, e.name);
    if (e.isDirectory()) { fs.mkdirSync(b, { recursive: true }); lay(a, b); } else fs.copyFileSync(a, b);
  }
})(path.join(HERE, 'overrides'), OUT);


// ---------- this edition's own lessons ----------
// "Update your phone" goes first in both phone guidebooks (additions/update-move.mjs).
(function addUpdateMove() {
  const PG = /window\.PHONE_GUIDE = (\{.*?\});\n/s;
  for (const [dir, os] of [['iphone', 'ios'], ['android', 'android']]) {
    const f = path.join(OUT, 'phone', dir, 'index.html');
    let html = fs.readFileSync(f, 'utf8');
    const m = html.match(PG); if (!m) throw new Error(`No PHONE_GUIDE in ${f}`);
    const g = JSON.parse(m[1]);
    g.moves = [UPDATE.MOVES[os], ...g.moves.filter((x) => x.key !== 'update-phone')];
    g.groups = [UPDATE.GROUP, ...(g.groups || []).filter((x) => x.level !== 'start')];
    g.lede = g.lede.replace(/^Fourteen moves/, 'Fifteen moves').replace(/^Eleven moves/, 'Twelve moves');
    html = html.replace(m[0], () => `window.PHONE_GUIDE = ${JSON.stringify(g)};\n`)
      .replace(/fourteen moves, from screenshots/g, 'fifteen moves, from updating your iPhone and screenshots')
      .replace(/eleven moves, from screenshots/g, 'twelve moves, from updating your phone and screenshots');
    fs.writeFileSync(f, html);
  }
  const gj = path.join(OUT, 'phone/guide.js');
  let js = fs.readFileSync(gj, 'utf8');
  for (const [anchor, insert] of [['var ICON = {', UPDATE.ICON], ['var SCENE = {', UPDATE.SCENE], ['var FAM = { ', "update: 'ocean', "]]) {
    if (!js.includes(anchor)) throw new Error(`guide.js changed: '${anchor}' not found`);
    js = js.replace(anchor, anchor.endsWith('{') ? `${anchor}\n    ${insert}` : anchor + insert);
  }
  fs.writeFileSync(gj, js);
  fs.appendFileSync(path.join(OUT, 'phone/guide.css'), UPDATE.CSS);
  // Grace's recordings for the new lines, merged into the guide's voice index.
  const vf = path.join(OUT, 'phone/voice/voice.json');
  const vo = JSON.parse(fs.readFileSync(vf, 'utf8'));
  const mine = JSON.parse(fs.readFileSync(path.join(HERE, 'additions/update-voice.json'), 'utf8'));
  for (const line of UPDATE.LINES) {
    if (!mine[line]) throw new Error(`No recording for: ${line} (run scripts/games/record-update-voice.py)`);
    if (!fs.existsSync(path.join(OUT, 'phone/voice', mine[line]))) throw new Error(`Missing play/phone/voice/${mine[line]}`);
    vo[line] = mine[line];
  }
  fs.writeFileSync(vf, JSON.stringify(vo, null, 0));
})();

// ---------- check ----------
const left = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) { walk(p); continue; }
    if (!TEXT.test(e.name)) continue;
    const t = fs.readFileSync(p, 'utf8');
    for (const re of [/813-955-6273/, /tel:\+1813/, /CobbledWorks/, /cobbledworks\.com/, /["'(]\/shortcuts\//, /["'(]\/game-kit\//, /\/agent-line\/assets/, /comet-mark/, /Playfair/])
      if (re.test(t)) left.push(`${path.relative(ROOT, p)}: ${re}`);
  }
})(OUT);
for (const f of keep) if (!fs.existsSync(path.join(OUT, f))) left.push(`missing play/${f} (make it with scripts/games/mark.mjs)`);
if (left.length) { console.error('Sync left these behind:\n' + left.join('\n')); process.exit(1); }
console.log(`play/: ${count} files copied from ${SRC}, every path, brand, font and blue rewritten.`);
