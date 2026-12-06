import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';

// Link previews (iMessage, Slack, LinkedIn) read the HTML and never run the
// app, so every page would show the home page's card. For each page that
// needs its own card, this writes a copy of the built index.html at
// dist/<route>/index.html with that page's title, description and image.
// Netlify and Vercel both serve a real file before the catch-all rewrite to
// /index.html, and the copy boots the same app, so the page itself is unchanged.
// On a Netlify deploy preview the cards point at the preview itself, so a preview
// link texted to someone unfurls with its own picture and film rather than with
// production's, which may not have them yet.
const LIVE = 'https://tristianwalker.com';
const SITE = process.env.CONTEXT === 'deploy-preview' && process.env.DEPLOY_PRIME_URL ? process.env.DEPLOY_PRIME_URL : LIVE;
const PAGES = [
  {
    route: 'guest',
    title: 'Tristian Walker, Podcast Guest Sheet',
    description: 'Bio, topics and booking for your show. Tristian Walker teaches small business owners to hand everyday chores to AI.',
    image: '/brand/share-card-guest.jpg',
  },
  {
    route: 'starter-kit',
    title: 'The Plain English Starter Kit | Tristian Walker',
    description: 'The free AI fundamentals: practice games and step-by-step guides for the phone and computer moves that make an AI assistant easy to use.',
    // The moving text card (scripts/kit/text-card.mjs): Messages plays the film in
    // the bubble and it settles into the still, which every other app shows.
    image: '/kit/text-card.jpg?v=2',
    video: '/kit/text-card.mp4?v=2',
  },
  {
    route: 'starter-kit/older-phones',
    title: 'Older phone? Start here | Tristian Walker',
    description: 'How to check and update an older iPhone or Android phone, step by step, so the free Starter Kit works the way it should.',
    image: '/brand/share-card-kit.jpg',
  },
];

function routeShareCards() {
  let outDir = 'dist';
  return {
    name: 'route-share-cards',
    apply: 'build',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const base = fs.readFileSync(path.join(outDir, 'index.html'), 'utf8');
      const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
      for (const p of PAGES) {
        const url = `${SITE}/${p.route}`;
        const set = (html, re, value, label) => {
          if (!re.test(html)) throw new Error(`route-share-cards: ${label} not found in index.html`);
          return html.replace(re, value);
        };
        let html = base;
        html = set(html, /<title>[^<]*<\/title>/, `<title>${esc(p.title)}</title>`, '<title>');
        for (const [attr, key, value] of [
          ['name', 'description', p.description],
          ['property', 'og:url', url],
          ['property', 'og:title', p.title],
          ['property', 'og:description', p.description],
          ['property', 'og:image', SITE + p.image],
          ['name', 'twitter:title', p.title],
          ['name', 'twitter:description', p.description],
          ['name', 'twitter:image', SITE + p.image],
        ]) {
          const re = new RegExp(`<meta ${attr}="${key}" content="[^"]*" \\/>`);
          html = set(html, re, `<meta ${attr}="${key}" content="${esc(value)}" />`, key);
        }
        // The home page's own og:video (the commercial) is in index.html; strip it so a
        // route never inherits it, then add the route's own film if it has one.
        html = html.replace(/\s*<meta property="og:video(?::[a-z_]+)?" content="[^"]*" \/>/g, '');
        if (p.video) {
          const v = SITE + p.video;
          html = html.replace('</head>', ['og:video', 'og:video:url', 'og:video:secure_url'].map((k) => `<meta property="${k}" content="${esc(v)}" />`).join('') +
            '<meta property="og:video:type" content="video/mp4" /><meta property="og:video:width" content="1200" /><meta property="og:video:height" content="630" /></head>');
        }
        const dir = path.join(outDir, p.route);
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, 'index.html'), html);
      }
      // The games' own pages are static files; on a preview, point their cards here too.
      if (SITE !== LIVE) {
        const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => {
          const f = path.join(d, e.name);
          if (e.isDirectory()) walk(f);
          else if (e.name.endsWith('.html')) {
            const h = fs.readFileSync(f, 'utf8');
            const n = h.replace(/(<meta (?:property|name)="(?:og|twitter):[^"]*" content=")https:\/\/tristianwalker\.com/g, `$1${SITE}`);
            if (n !== h) fs.writeFileSync(f, n);
          }
        });
        walk(path.join(outDir, 'play'));
        walk(path.join(outDir, 'watch'));
      }
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), routeShareCards()],
  server: {
    port: 5173,
    open: false,
  },
});
