// The moving text card for the Starter Kit (December 5, 2026). Tristian, sending the kit
// to his wife: "I will be sending to my wife via text make sure it has tasteful sequence
// on the message." House standard (cobbled-works docs/approved-standards.md, "the moving
// text card"): Messages plays og:video silently in the bubble, so the picture carries no
// words, it moves for about 8 seconds, and it ends by settling into the still card, which
// stays as og:image for every app that does not play video.
//
// Four of the kit's own photos, each with a slow push, joined by soft dissolves, ending on
// the crew at the van as it eases back to rest and the kit mark fades in on the sky.
//   node scripts/kit/text-card.mjs [kit | watch]
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const PUB = path.join(ROOT, 'public');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'kitcard-'));
const W = 1200, H = 630, FPS = 30, X = 0.7;   // X: dissolve length in seconds

// fx, fy: where the push heads, as a fraction of the slack (0 left/top, 1 right/bottom)
const CARDS = {
  kit: { out: 'kit/text-card', mark: 'play/mark.svg', shots: [
    { img: 'kit/iphone-in-hand-2.jpg', sec: 2.3, z: [1, 1.09], fx: 0.6, fy: 0.45 },
    { img: 'kit/learning-at-home-2.jpg', sec: 2.3, z: [1, 1.08], fx: 0.4, fy: 0.3 },
    { img: 'kit/at-the-computer-2.jpg', sec: 2.3, z: [1, 1.08], fx: 0.55, fy: 0.4 },
    { img: 'kit/crew-together.jpg', sec: 3.6, z: [1.1, 1], fx: 0.5, fy: 0.4, settle: 2.3 },
  ] },
  // The commercial's card (/watch): a young crew home at five, the evening table, then him.
  watch: { out: 'watch/text-card', mark: 'brand/favicon.svg', shots: [
    { img: 'watch/truck.jpg', sec: 2.6, z: [1, 1.08], fx: 0.35, fy: 0.4 },
    { img: 'watch/table.jpg', sec: 2.6, z: [1.02, 1.09], fx: 0.6, fy: 0.45 },
    { img: 'watch/portrait.jpg', sec: 3.8, z: [1.1, 1], fx: 0.5, fy: 0.35, settle: 2.5 },
  ] },
};
const CARD = CARDS[process.argv[2] || 'kit'];
const SHOTS = CARD.shots;

// The kit mark, drawn from public/play/mark.svg, for the last shot's sky.
const MARK = path.join(TMP, 'mark.png'), MS = 92;
{
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: MS, height: MS } });
  const svg = fs.readFileSync(path.join(PUB, CARD.mark), 'utf8').replace('<svg ', `<svg width="${MS}" height="${MS}" `);
  await p.setContent(`<body style="margin:0;background:transparent">${svg}</body>`);
  await p.screenshot({ path: MARK, omitBackground: true });
  await b.close();
}

const ff = (args) => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...args]);
const parts = SHOTS.map((s, i) => {
  const out = path.join(TMP, `s${i}.mp4`), n = Math.round(s.sec * FPS), m = Math.round((s.settle || s.sec) * FPS);
  const [a, b] = s.z;
  const z = `${a}+(${b - a})*min(on/${m - 1}\\,1)`;
  // Crop the source to the card's shape at 4x, so the push moves in sub-pixel steps.
  const vf = `scale=${W * 4}:${H * 4}:force_original_aspect_ratio=increase,crop=${W * 4}:${H * 4},` +
    `zoompan=z='${z}':x='(iw-iw/zoom)*${s.fx}':y='(ih-ih/zoom)*${s.fy}':d=${n}:s=${W}x${H}:fps=${FPS}`;
  ff(['-loop', '1', '-i', path.join(PUB, s.img), '-vf', vf, '-frames:v', String(n), '-pix_fmt', 'yuv420p', out]);
  return { out, sec: n / FPS };
});

// Dissolve the shots together, then fade the mark in over the settled crew shot.
let chain = '', last = '[0:v]', t = 0;
parts.slice(1).forEach((p, i) => {
  t += parts[i].sec - X;
  chain += `${last}[${i + 1}:v]xfade=transition=fade:duration=${X}:offset=${t.toFixed(3)}[x${i}];`;
  last = `[x${i}]`;
});
const total = parts.reduce((s, p) => s + p.sec, 0) - X * (parts.length - 1);
const fadeAt = (total - 1.5).toFixed(2);
chain += `[${parts.length}:v]format=rgba,fade=in:st=${fadeAt}:d=0.9:alpha=1[m];${last}[m]overlay=x=${W - MS - 40}:y=36:shortest=0[v]`;
const MP4 = path.join(PUB, CARD.out + '.mp4'), JPG = path.join(PUB, CARD.out + '.jpg');
ff([...parts.flatMap((p) => ['-i', p.out]), '-loop', '1', '-t', total.toFixed(3), '-i', MARK,
  '-filter_complex', chain, '-map', '[v]', '-t', total.toFixed(3), '-c:v', 'libx264', '-preset', 'slow', '-crf', '21',
  '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', MP4]);
// The still card is the film's own last frame, so the two can never disagree.
ff(['-sseof', '-0.05', '-i', MP4, '-frames:v', '1', '-q:v', '3', JPG]);
const mb = (f) => (fs.statSync(f).size / 1e6).toFixed(2);
console.log(`wrote public/${CARD.out}.mp4 (${total.toFixed(1)}s, ${mb(MP4)} MB) and .jpg (${mb(JPG)} MB)`);
