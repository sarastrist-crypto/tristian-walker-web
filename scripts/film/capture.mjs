// Films a page as it really plays, from Chromium's own frame stream (CDP screencast),
// at a steady 30 fps. Used for the commercial's site, game and card scenes.
//   import { capture } from './capture.mjs'
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

export async function capture({ url, out, seconds, w = 1440, h = 720, scale = 1.25, setup, during, scheme = 'light', crop, wait, size = [1760, 880] }) {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale, colorScheme: scheme, reducedMotion: 'no-preference' });
  const page = await ctx.newPage();
  if (setup) await setup(page, 'before');
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  if (wait) await page.waitForSelector(wait);
  if (setup) await setup(page, 'after');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cap-'));
  const cdp = await ctx.newCDPSession(page);
  const frames = [];
  cdp.on('Page.screencastFrame', async (f) => {
    const file = path.join(dir, `${String(frames.length).padStart(5, '0')}.jpg`);
    fs.writeFileSync(file, Buffer.from(f.data, 'base64'));
    frames.push({ file, t: f.metadata.timestamp });
    cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {});
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: Math.round(w * scale), maxHeight: Math.round(h * scale), everyNthFrame: 1 });
  const t0 = Date.now();
  if (during) await during(page);
  const left = seconds * 1000 - (Date.now() - t0);
  if (left > 0) await page.waitForTimeout(left);
  await cdp.send('Page.stopScreencast');
  await b.close();
  // Hold each frame until the next one arrived; the last one to the end.
  const start = frames[0].t, end = start + seconds;
  const list = frames.filter((f) => f.t < end).map((f, i, a) => `file '${f.file}'\nduration ${((a[i + 1]?.t ?? end) - f.t).toFixed(4)}`);
  fs.writeFileSync(path.join(dir, 'list.txt'), 'ffconcat version 1.0\n' + list.join('\n') + `\nfile '${frames.at(-1).file}'\n`);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(dir, 'list.txt'),
    '-vf', `scale=${Math.round(w * scale)}:${Math.round(h * scale)}:flags=lanczos,` + (crop ? `crop=${crop.map((v) => Math.round(v * scale)).join(':')},` : '') + `fps=30,scale=${size[0]}:${size[1]}:flags=lanczos,format=yuv420p`, '-t', String(seconds), '-c:v', 'libx264', '-crf', '14', '-preset', 'slow', out]);
  fs.rmSync(dir, { recursive: true, force: true });
  return { frames: frames.length };
}

// A gentle scroll that eases from one element's top to a distance below it.
export const glide = (page, selector, by, ms, offset = 0) => page.evaluate(([s, by, ms, offset]) => new Promise((done) => {
  document.documentElement.style.scrollBehavior = 'auto';
  const el = document.querySelector(s); const from = el.getBoundingClientRect().top + scrollY + offset;
  scrollTo(0, from); const t0 = performance.now();
  const ease = (x) => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
  (function step(now) { const k = Math.min((now - t0) / ms, 1); scrollTo(0, from + by * ease(k)); k < 1 ? requestAnimationFrame(step) : done(); })(t0);
}), [selector, by, ms, offset]);
