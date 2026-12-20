// Renders the Starter Kit keyboard cards (Mac and Windows) to Letter PDFs.
//
//   node scripts/kit/render-card.mjs
//
// Data: scripts/kit/shortcuts.json, copied from the Shortcut Climb game's own
// rounds files so the card and the game never disagree. Fonts come from the
// social kit's cache (scripts/social-kit/.fonts) and are measured against a
// monospace fallback before anything is written; a card baked in a fallback
// font is refused rather than shipped.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const FONT_DIR = path.join(ROOT, 'scripts/social-kit/.fonts');
const CSS_URL = 'https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Manrope:wght@400;500;700;800&display=block';
const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36';

function curl(url, out) {
  const args = ['-sSfL', '--max-time', '60', '-A', UA, url];
  if (out) args.push('-o', out);
  return execFileSync('curl', args, { encoding: out ? undefined : 'utf8' });
}

function fontFaces() {
  fs.mkdirSync(FONT_DIR, { recursive: true });
  const css = curl(CSS_URL);
  const blocks = css.split('/* ').filter(b => b.startsWith('latin */') && /url\(https:[^)]+\.woff2\)/.test(b));
  if (!blocks.length) throw new Error('No latin @font-face blocks came back from Google Fonts.');
  return blocks.map(b => {
    const url = b.match(/url\((https:[^)]+\.woff2)\)/)[1];
    const file = path.join(FONT_DIR, path.basename(url));
    if (!fs.existsSync(file) || fs.statSync(file).size < 1000) curl(url, file);
    const b64 = fs.readFileSync(file).toString('base64');
    return '@font-face' + b.slice(b.indexOf('{')).replace(/url\([^)]+\)/, `url(data:font/woff2;base64,${b64})`);
  }).join('\n');
}

const FACES = [['Instrument Serif', 400, 'normal'], ['Instrument Serif', 400, 'italic'], ['Manrope', 700, 'normal'], ['Manrope', 800, 'normal']];
const data = JSON.parse(fs.readFileSync(path.join(HERE, 'shortcuts.json'), 'utf8'));
const fonts = fontFaces();
const template = fs.readFileSync(path.join(HERE, 'card.html'), 'utf8');
const outDir = path.join(ROOT, 'public/kit');
fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch();
try {
  for (const which of ['mac', 'windows']) {
    const mark = fs.readFileSync(path.join(HERE, '../../public/brand/favicon.svg'), 'utf8').trim();
    const html = template.replaceAll('%%MARK%%', () => mark).replace('%%FONTS%%', () => fonts).replace('%%DATA%%', () => JSON.stringify({ ...data, which }));
    const page = await browser.newPage({ viewport: { width: 816, height: 1056 } });
    await page.setContent(html, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    const report = await page.evaluate(async faces => {
      const out = [];
      for (const [fam, wt, st] of faces) {
        await document.fonts.load(`${st} ${wt} 40px '${fam}'`, 'Keyboard card 0123').catch(() => {});
        const m = f => { const s = document.createElement('span'); s.style.cssText = `position:absolute;visibility:hidden;white-space:nowrap;font:${st} ${wt} 40px ${f}`;
          s.textContent = 'Keyboard card 0123'; document.body.appendChild(s); const w = s.getBoundingClientRect().width; s.remove(); return w; };
        out.push({ face: `${fam} ${wt} ${st}`, ok: Math.abs(m(`'${fam}', monospace`) - m('monospace')) > 4 });
      }
      return out;
    }, FACES);
    const bad = report.filter(r => !r.ok);
    if (bad.length) throw new Error(`Refusing to bake the ${which} card: fonts did not load: ${bad.map(b => b.face).join(', ')}`);
    // Two large-print pages (Terra, December 5): body 16px (12pt), keys 18px. If either
    // page's content runs past Letter, say so instead of shipping a spill.
    const over = await page.evaluate(() => [...document.querySelectorAll('.page')].map(p => p.scrollHeight - p.clientHeight));
    if (over.some(o => o > 1)) throw new Error(`The ${which} card overflows its page: ${over.join(', ')}px.`);
    await page.pdf({ path: path.join(outDir, `keyboard-card-${which}.pdf`), format: 'Letter', printBackground: true });
    await page.screenshot({ path: path.join(outDir, `keyboard-card-${which}.png`), fullPage: false });
    console.log(`wrote public/kit/keyboard-card-${which}.pdf and .png (fonts verified: ${report.length} faces)`);
    await page.close();
  }
} finally {
  await browser.close();
}
