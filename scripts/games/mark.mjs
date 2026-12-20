// Renders the /play/ edition's icons from public/play/mark.svg (the Starter Kit
// games' own mark: a flashcard with an italic "a" on a honey band, on espresso). Run once after editing the SVG.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const svg = fs.readFileSync(path.join(ROOT, 'public/play/mark.svg'), 'utf8');
const b = await chromium.launch();
const p = await b.newPage();
for (const [name, size, pad] of [['apple-touch-icon.png', 180, 0], ['icon-192.png', 192, 0], ['icon-512.png', 512, 0], ['icon-maskable-512.png', 512, 0.12]]) {
  await p.setViewportSize({ width: size, height: size });
  const inner = Math.round(size * (1 - pad * 2));
  await p.setContent(`<body style="margin:0;background:#2B211A;display:grid;place-items:center;width:${size}px;height:${size}px">
    <div style="width:${inner}px;height:${inner}px">${svg.replace('<svg ', `<svg width="${inner}" height="${inner}" `)}</div></body>`);
  await p.screenshot({ path: path.join(ROOT, 'public/play', name) });
}
// Contact sheet at 16, 32, 64 and 96 for the look-at-it check.
await p.setViewportSize({ width: 260, height: 110 });
await p.setContent(`<body style="margin:0;padding:6px;background:#F7F0E4;display:flex;gap:12px;align-items:end">${[16, 32, 64, 96].map((s) => svg.replace('<svg ', `<svg width="${s}" height="${s}" `)).join('')}</body>`);
await p.screenshot({ path: process.env.SHEET || '/tmp/mark-sheet.png' });
await b.close();
console.log('wrote apple-touch-icon, icon-192, icon-512, icon-maskable-512');
