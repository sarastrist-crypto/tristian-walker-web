// The moving text card for tristianwalker.com, "The room" (December 7, 2026).
// Tristian: the old card "is not what I want to use. Come up with something different
// that is more specific to the narrative of tristianwalker.com."
//
// The old card was the commercial's (/watch): a young crew at a truck and a woman at a
// kitchen table, strangers telling someone else's story. This one is his: his real
// lunch-and-learn room, him up front with a phone in hand, then the site's own signature
// move (jargon struck out, plain English written in under it, a pair from the hero's
// translator), and it settles exactly onto the still card, public/brand/share-card.jpg,
// so apps that never play video show the same last frame.
//
//   node scripts/text-card-room/build.mjs
// Writes public/brand/text-card-room.mp4. Its last frame is public/brand/share-card.jpg,
// which stays the og:image, so the still and the end of the video are the same picture.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const PUB = path.join(ROOT, 'public');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'roomcard-'));
const W = 1200, H = 630, FPS = 30, TOTAL = 8.6;

// Fonts: the same faces and the same fetch as scripts/social-kit/render.mjs, inlined so a
// fallback font can never be baked into the card.
const CSS_URL = 'https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Manrope:wght@500;700;800&display=block';
const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36';
const curl = (u, out) => execFileSync('curl', ['-sSfL', '--max-time', '60', '-A', UA, u, ...(out ? ['-o', out] : [])], { encoding: out ? undefined : 'utf8' });
const faces = curl(CSS_URL).split('/* ').filter((b) => b.startsWith('latin */')).map((b) => {
  const u = b.match(/url\((https:[^)]+\.woff2)\)/)[1], f = path.join(TMP, path.basename(u));
  curl(u, f);
  return '@font-face' + b.slice(b.indexOf('{')).replace(/url\([^)]+\)/, `url(data:font/woff2;base64,${fs.readFileSync(f).toString('base64')})`);
}).join('\n');
const img = (p) => `data:image/jpeg;base64,${fs.readFileSync(path.join(PUB, p)).toString('base64')}`;

// The words are a pair from the hero's "Jargon, translated" box (src/site/Hero.jsx).
const html = `<!doctype html><html><head><meta charset="utf-8"><style>${faces}
:root{--paper:#F7F0E4;--ink:#2B211A;--slate:#6B5B4E;--marker:#FFD36E;--signal:#BF4E2C;--rule:rgba(43,33,26,.10)}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${W}px;height:${H}px;overflow:hidden;background:var(--paper)}
.l{position:absolute;inset:0;opacity:0}
.ph{background-size:cover;background-repeat:no-repeat;will-change:transform}
#paper{background:var(--paper)}
#paper .rules{position:absolute;inset:0;background-image:linear-gradient(var(--rule) 1px,transparent 1px);background-size:100% 44px;
  -webkit-mask-image:linear-gradient(180deg,transparent,#000 18%,#000 82%,transparent)}
#paper .frame{position:absolute;inset:22px;border:1px solid rgba(43,33,26,.16);border-radius:26px}
.say{position:absolute;left:80px;font:700 16px/1 Manrope;letter-spacing:.22em;text-transform:uppercase;color:var(--slate)}
.jar{position:absolute;left:76px;top:190px;font:400 86px/1 'Instrument Serif';letter-spacing:-.02em;color:var(--slate)}
.jar i{position:absolute;left:-6px;top:52%;height:6px;width:0;background:var(--signal);border-radius:3px;transform:rotate(-2deg)}
.pl{position:absolute;left:76px;top:388px;font:italic 400 86px/1 'Instrument Serif';letter-spacing:-.02em;color:var(--ink);
  background:linear-gradient(var(--marker),var(--marker)) no-repeat 0 82%/0% 36%;padding:0 .06em}
</style></head><body>
<div id="a" class="l ph" style="background-image:url(${img('brand/stage-classroom.jpg')})"></div>
<div id="b" class="l ph" style="background-image:url(${img('brand/stage-classroom-tw.jpg')})"></div>
<div id="paper" class="l"><div class="rules"></div><div class="frame"></div>
  <div class="say" style="top:150px">They say</div><div class="jar" id="jar">Large language model<i id="st"></i></div>
  <div class="say" style="top:345px">I say</div><div class="pl" id="pl">a fast, well-read assistant.</div></div>
<img id="still" class="l" src="${img('brand/share-card.jpg')}" style="width:${W}px;height:${H}px">
<script>
const E=(t,a,b)=>Math.min(1,Math.max(0,(t-a)/(b-a))), S=(x)=>x*x*(3-2*x), $=(i)=>document.getElementById(i);
window.render=(t)=>{
  // 1. the room, wide, easing toward him at the front
  $('a').style.opacity=1-S(E(t,2.4,2.7));
  $('a').style.transform='scale('+(1+0.09*S(E(t,0,2.7)))+')'; $('a').style.transformOrigin='28% 30%';
  $('a').style.backgroundPosition='50% 40%';
  // 2. closer: him mid-sentence, phone in hand
  $('b').style.opacity=S(E(t,2.4,2.7))*(1-S(E(t,4.5,5.0)));
  $('b').style.transform='scale('+(1.03+0.07*S(E(t,2.2,5.0)))+')'; $('b').style.transformOrigin='52% 25%';
  $('b').style.backgroundPosition='50% 22%';
  // 3. the translation, on his paper
  $('paper').style.opacity=S(E(t,4.5,5.0))*(1-S(E(t,7.3,7.9)));
  $('st').style.width=(S(E(t,5.2,5.7))*100+2)+'%';
  $('jar').style.opacity=1-0.45*S(E(t,5.5,5.9));
  $('pl').style.opacity=S(E(t,5.7,6.1));
  $('pl').style.backgroundSize=(S(E(t,6.0,6.7))*100)+'% 36%';
  // 4. it settles onto the still card
  $('still').style.opacity=S(E(t,7.3,7.9));
};
render(0);
</script></body></html>`;
fs.writeFileSync(path.join(TMP, 'card.html'), html);

const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: W, height: H } });
await p.goto('file://' + path.join(TMP, 'card.html'));
await p.evaluate(() => Promise.all(["400 86px 'Instrument Serif'", "italic 400 86px 'Instrument Serif'", '700 16px Manrope'].map((f) => document.fonts.load(f))));
const fams = await p.evaluate(() => [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family));
if (!fams.some((f) => f.includes('Instrument Serif')) || !fams.some((f) => f.includes('Manrope'))) { console.error('fonts missing:', fams); process.exit(2); }
const FR = path.join(TMP, 'f'); fs.mkdirSync(FR);
const N = Math.round(TOTAL * FPS);
for (let i = 0; i < N; i++) {
  await p.evaluate((t) => window.render(t), i / FPS);
  await p.screenshot({ path: path.join(FR, String(i).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 92 });
}
await b.close();
const OUT = path.join(PUB, 'brand/text-card-room.mp4');
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(FR, '%04d.jpg'),
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '22', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', OUT]);
console.log('wrote', OUT, (fs.statSync(OUT).size / 1e6).toFixed(2), 'MB,', N, 'frames');
