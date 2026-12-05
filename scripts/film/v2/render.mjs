// Renders film.html frame by frame (every frame drawn from one clock, videos seeked to
// match), then muxes the narration and music: v2/out/commercial.mp4.
//   node scripts/film/v2/render.mjs [fromSec toSec]   (a range renders a preview strip)
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const HERE = path.dirname(fileURLToPath(import.meta.url));
const TL = JSON.parse(fs.readFileSync(path.join(HERE, 'timeline.json'), 'utf8'));
const OUT = path.join(HERE, 'out'); fs.mkdirSync(OUT, { recursive: true });
const FR = path.join(OUT, 'frames'); fs.rmSync(FR, { recursive: true, force: true }); fs.mkdirSync(FR);
const html = fs.readFileSync(path.join(HERE, 'film.html'), 'utf8').replace('__TIMELINE__', JSON.stringify(TL));
fs.writeFileSync(path.join(HERE, '_film.html'), html);
const FPS = 30, a = +(process.argv[2] ?? 0), b = +(process.argv[3] ?? TL.total);
const br = await chromium.launch();
const page = await br.newPage({ viewport: { width: 1920, height: 1080 } });
page.on('pageerror', (e) => { console.error('PAGE ERROR', e.message); process.exit(1); });
await page.goto('file://' + path.join(HERE, '_film.html'));
await page.evaluate(() => Promise.all(['400 40px "Instrument Serif"', 'italic 400 40px "Instrument Serif"', '700 40px Manrope', '800 40px Manrope', '600 40px Manrope', '600 40px "IBM Plex Mono"', '500 40px "IBM Plex Mono"'].map((f) => document.fonts.load(f))));
await page.evaluate(() => document.fonts.ready);
await page.evaluate(() => Promise.all([...document.querySelectorAll('video')].map((v) => v.readyState >= 2 ? 0 : new Promise((r) => v.addEventListener('loadeddata', r, { once: true })))));
const faces = await page.evaluate(() => [...new Set([...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family))]);
if (!['Instrument Serif', 'Manrope', 'IBM Plex Mono'].every((f) => faces.some((x) => x.includes(f)))) throw new Error('fonts missing: ' + faces);
let n = 0;
for (let f = Math.round(a * FPS); f < Math.round(b * FPS); f++, n++) {
  await page.evaluate((t) => window.render(t), f / FPS);
  await page.screenshot({ path: path.join(FR, String(n).padStart(5, '0') + '.jpg'), type: 'jpeg', quality: 92 });
}
await br.close();
const pic = path.join(OUT, 'picture.mp4');
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(FR, '%05d.jpg'), '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-pix_fmt', 'yuv420p', pic]);
if (a === 0 && b === TL.total) {
  const vo = TL.lines.map((l) => path.join(HERE, 'vo', `${String(l.i).padStart(2, '0')}.mp3`));
  const T = TL.total.toFixed(2);
  const voice = TL.lines.map((l, i) => `[${i}:a]aresample=48000,adelay=${Math.round(l.start * 1000)}:all=1[v${i}]`).join(';');
  const m = vo.length;
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...vo.flatMap((f) => ['-i', f]), '-i', path.join(HERE, 'music.mp3'), '-filter_complex',
    `${voice};${vo.map((_, i) => `[v${i}]`).join('')}amix=inputs=${m}:normalize=0:duration=longest,apad=whole_dur=${T},loudnorm=I=-15:TP=-2:LRA=9,asplit=2[vo][key];` +
    `[${m}:a]aresample=48000,atrim=0:${T},volume=-5dB,apad=whole_dur=${T},afade=t=out:st=${(TL.total - 1.2).toFixed(2)}:d=1.2[mu];` +
    `[mu][key]sidechaincompress=threshold=0.04:ratio=4:attack=30:release=400[md];[vo][md]amix=inputs=2:normalize=0:duration=longest,loudnorm=I=-15:TP=-2:LRA=11,alimiter=limit=0.8:level=false,apad=whole_dur=${T},atrim=0:${T}[a]`,
    '-map', '[a]', '-c:a', 'aac', '-b:a', '192k', path.join(OUT, 'mix.m4a')]);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', pic, '-i', path.join(OUT, 'mix.m4a'), '-map', '0:v', '-map', '1:a', '-c', 'copy', '-movflags', '+faststart', path.join(OUT, 'commercial.mp4')]);
}
console.log(`rendered ${n} frames (${a}s to ${b}s)`);
