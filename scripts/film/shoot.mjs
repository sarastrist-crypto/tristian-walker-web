// Films the live site and games scenes for the commercial into scripts/film/clips/.
//   node scripts/film/shoot.mjs [base url, default http://localhost:4317] [scene ...]
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { capture, glide } from './capture.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const BASE = process.argv[2] || 'http://localhost:4317';
const want = process.argv.slice(3);
const SCENES = {
  hero: { url: '/', seconds: 8.6, w: 1200, h: 600, scale: 1.5, wait: '#top', during: (p) => p.waitForTimeout(1600).then(() => glide(p, '#top', 95, 5200, 0)) },
  speaking: { url: '/', seconds: 12.4, w: 1200, h: 600, scale: 1.5, wait: '#speaking', during: (p) => glide(p, '#speaking', 560, 11800, 40) },
  rules: { url: '/', seconds: 7.9, w: 1200, h: 600, scale: 1.5, wait: '#rules', during: (p) => glide(p, '#rules', 620, 7400, 40) },
  game: { url: '/play/phone/iphone/#update-phone', seconds: 7.8, scale: 1.6, w: 1440, h: 720, crop: [1160, 580, 140, 95],
    setup: async (p, when) => { if (when === 'after') { await p.waitForTimeout(600); } },
    during: async (p) => { const b = p.getByRole('button', { name: /play|watch|start|show me/i }).first(); if (await b.count()) await b.click().catch(() => {}); } },
};
for (const [name, s] of Object.entries(SCENES)) {
  if (want.length && !want.includes(name)) continue;
  const r = await capture({ ...s, url: BASE + s.url, out: path.join(HERE, 'clips', name + '.mp4') });
  console.log(name, r.frames, 'frames');
}
