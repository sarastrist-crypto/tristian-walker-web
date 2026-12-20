// Assembles the commercial from the filmed clips, the two scene photos, the narration
// and the music: scripts/film/out/commercial.mp4 (1920x1080, 30 fps).
//   node scripts/film/shoot.mjs && node scripts/film/compose.mjs
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const HERE = path.dirname(fileURLToPath(import.meta.url));
const C = (f) => path.join(HERE, 'clips', f);
const OUT = path.join(HERE, 'out'); fs.mkdirSync(OUT, { recursive: true });
const LINES = JSON.parse(fs.readFileSync(path.join(HERE, 'lines.json'), 'utf8'));
const ff = (a) => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...a]);
const dur = (f) => parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString());
const VO = LINES.map((_, i) => path.join(HERE, 'vo', `${String(i).padStart(2, '0')}.mp3`));
const L = VO.map(dur);
const X = 0.5, LEAD = 0.45;

// 1. The opening: the truck coming home, dissolving to the evening table.
const push = (img, sec, out, [a, b], fx, fy) => ff(['-loop', '1', '-i', path.join(HERE, 'art', img), '-vf',
  `scale=7040:3520:force_original_aspect_ratio=increase,crop=7040:3520,zoompan=z='${a}+(${b - a})*on/${Math.round(sec * 30) - 1}':x='(iw-iw/zoom)*${fx}':y='(ih-ih/zoom)*${fy}':d=${Math.round(sec * 30)}:s=1760x880:fps=30`,
  '-frames:v', String(Math.round(sec * 30)), '-pix_fmt', 'yuv420p', '-c:v', 'libx264', '-crf', '14', out]);
const open = LEAD + 0.15 + L[0] + LEAD;
// Three young crews at the end of the day: the pool tech's tailgate, the tradeswoman's van,
// then her kitchen table that night. Each shot overlaps the next by a 0.7 s dissolve.
const D = 0.7, each = (open + 2 * D) / 3;
push('truck.jpg', each, C('truck.mp4'), [1.0, 1.07], 0.35, 0.4);
push('van.jpg', each, C('van.mp4'), [1.0, 1.07], 0.6, 0.4);
push('table.jpg', each, C('table.mp4'), [1.02, 1.09], 0.6, 0.45);
ff(['-i', C('truck.mp4'), '-i', C('van.mp4'), '-i', C('table.mp4'), '-filter_complex',
  `[0:v][1:v]xfade=transition=fade:duration=${D}:offset=${(each - D).toFixed(3)}[a];[a][2:v]xfade=transition=fade:duration=${D}:offset=${(2 * each - 2 * D).toFixed(3)}`,
  '-c:v', 'libx264', '-crf', '14', '-pix_fmt', 'yuv420p', C('open.mp4')]);

// 2. Scenes: clip, which narration line, and how long the picture holds.
const SCENES = [
  { clip: 'open.mp4', line: 0, len: open, lead: LEAD + 0.15 },
  { clip: 'hero.mp4', line: 1 }, { clip: 'speaking.mp4', line: 2 }, { clip: 'rules.mp4', line: 3 },
  { clip: 'game.mp4', line: 4 }, { clip: 'type.mp4', line: 5, tail: 1.0, nocap: true },
  { clip: 'end.mp4', line: 6, full: true, tail: 4.8 },
];
SCENES.forEach((s) => { s.lead ??= LEAD; s.len ??= s.lead + L[s.line] + LEAD + (s.tail || 0); });

// 3. The frame each panel scene sits in: cream page, rounded window, caption band below.
const b = await chromium.launch();
const page = await b.newPage({ viewport: { width: 1920, height: 1080 } });
for (const [i, s] of SCENES.entries()) {
  if (s.full) continue;
  await page.setContent(`<html><head><link href="https://fonts.googleapis.com/css2?family=Manrope:wght@600&display=swap" rel="stylesheet"><style>
    html,body{margin:0;width:1920px;height:1080px;background:transparent}
    .page{position:absolute;inset:0;background:#F7F0E4;-webkit-mask:radial-gradient(#000,#000) ;}
    .hole{position:absolute;left:80px;top:40px;width:1760px;height:880px;border-radius:28px;box-shadow:0 0 0 9999px #F7F0E4, inset 0 0 0 1px rgba(43,33,26,.14)}
    .cap{position:absolute;left:160px;right:160px;top:938px;height:124px;display:flex;align-items:center;justify-content:center;text-align:center;
      font:600 36px/1.36 Manrope,sans-serif;color:#2B211A;text-wrap:balance}
  </style></head><body><div class="hole"></div><div class="cap">${s.nocap ? '' : LINES[s.line].replace(/&/g, '&amp;')}</div></body></html>`);
  await page.evaluate(() => document.fonts.ready);
  const faces = await page.evaluate(() => [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family));
  if (!s.nocap && !faces.some((f) => f.includes('Manrope'))) throw new Error('Manrope did not load; refusing to bake a fallback font');
  await page.screenshot({ path: C(`frame${i}.png`), omitBackground: true });
}
await b.close();

// 4. Each scene at full size and exact length (the last frame held if a clip runs short).
const parts = SCENES.map((s, i) => {
  const out = C(`part${i}.mp4`);
  const v = `[0:v]tpad=stop_mode=clone:stop_duration=3,trim=duration=${s.len.toFixed(3)},setpts=PTS-STARTPTS`;
  if (s.full) ff(['-i', C(s.clip), '-filter_complex', `${v},format=yuv420p[v]`, '-map', '[v]', '-r', '30', '-c:v', 'libx264', '-crf', '14', out]);
  else ff(['-i', C(s.clip), '-i', C(`frame${i}.png`), '-filter_complex',
    `color=c=0xF7F0E4:s=1920x1080:r=30:d=${s.len.toFixed(3)}[bg];${v}[c];[bg][c]overlay=80:40[a];[a][1:v]overlay=0:0,format=yuv420p[v]`,
    '-map', '[v]', '-t', s.len.toFixed(3), '-r', '30', '-c:v', 'libx264', '-crf', '14', out]);
  return out;
});

// 5. Dissolve them together; place each line of narration on its scene.
let chain = '', last = '[0:v]', t = 0; const starts = [0];
parts.slice(1).forEach((_, i) => { t += SCENES[i].len - X; starts.push(t); chain += `${last}[${i + 1}:v]xfade=transition=fade:duration=${X}:offset=${t.toFixed(3)}[x${i}];`; last = `[x${i}]`; });
const total = t + SCENES.at(-1).len;
const silent = path.join(OUT, 'picture.mp4');
ff([...parts.flatMap((p) => ['-i', p]), '-filter_complex', chain + `${last}fade=t=out:st=${(total - 0.6).toFixed(2)}:d=0.6[v]`, '-map', '[v]',
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '21', '-pix_fmt', 'yuv420p', silent]);
const ins = VO.flatMap((f) => ['-i', f]);
const voice = VO.map((_, i) => `[${i}:a]aresample=48000,adelay=${Math.round((starts[i] + SCENES[i].lead) * 1000)}:all=1[v${i}]`).join(';');
const music = VO.length;
ff([...ins, '-i', path.join(HERE, 'music.mp3'), '-filter_complex',
  `${voice};${VO.map((_, i) => `[v${i}]`).join('')}amix=inputs=${VO.length}:normalize=0:duration=longest,apad=whole_dur=${total.toFixed(2)},loudnorm=I=-16:TP=-2:LRA=9,asplit=2[vo][key];` +
  `[${music}:a]aresample=48000,atrim=0:${total.toFixed(2)},volume=-8dB,apad=whole_dur=${total.toFixed(2)},afade=t=in:d=1.2,afade=t=out:st=${(total - 2.5).toFixed(2)}:d=2.5[m];` +
  `[m][key]sidechaincompress=threshold=0.03:ratio=6:attack=40:release=600[md];[vo][md]amix=inputs=2:normalize=0:duration=longest,loudnorm=I=-16:TP=-2:LRA=11,alimiter=limit=0.75:level=false,apad=whole_dur=${total.toFixed(2)},atrim=0:${total.toFixed(2)}[a]`,
  '-map', '[a]', '-t', total.toFixed(2), '-c:a', 'aac', '-b:a', '192k', path.join(OUT, 'mix.m4a')]);
ff(['-i', silent, '-i', path.join(OUT, 'mix.m4a'), '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'copy', '-movflags', '+faststart', '-shortest', path.join(OUT, 'commercial.mp4')]);
// Captions as a WebVTT track too, so the page can show them as real text under the player,
// large enough to read on a phone (the burned-in band is for the file shared on its own).
const ts = (x) => { const m = Math.floor(x / 60), r = (x - m * 60).toFixed(3).padStart(6, '0'); return `00:${String(m).padStart(2, '0')}:${r}`; };
fs.writeFileSync(path.join(OUT, 'captions.vtt'), 'WEBVTT\n\n' + SCENES.map((sc, i) => { const a = starts[i] + sc.lead; return `${i + 1}\n${ts(a)} --> ${ts(a + L[sc.line] + 0.3)}\n${LINES[sc.line]}\n`; }).join('\n'));
console.log(`commercial.mp4: ${total.toFixed(1)}s, ${(fs.statSync(path.join(OUT, 'commercial.mp4')).size / 1e6).toFixed(1)} MB; lines at`, starts.map((s, i) => (s + SCENES[i].lead).toFixed(1)).join(' '));
