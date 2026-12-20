// /api/unsubscribe?e=<email>&t=<signed token>
// GET shows a plain page with one button, so a mail scanner that opens every
// link can't unsubscribe anybody by accident. POST (the button, or a mail
// app's one-click unsubscribe) records the stop. The token is signed with
// UNSUBSCRIBE_SECRET, so only the person who got the email can use it.
import { sb, tokenOk, readJson } from './_lib.js';

const page = (title, body) => `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>${title}</title>
<style>body{margin:0;background:#F7F0E4;color:#2B211A;font:18px/1.6 Arial,Helvetica,sans-serif;display:grid;place-items:center;min-height:100vh;padding:24px;box-sizing:border-box}
.c{max-width:480px;background:#FFFBF4;border:1px solid #E6D9C6;border-top:8px solid #FFD36E;border-radius:20px;padding:32px}
h1{font:400 34px/1.1 Georgia,serif;margin:0 0 12px}p{margin:0 0 16px;color:#3A2D24}
button{min-height:52px;width:100%;border:0;border-radius:999px;background:#2B211A;color:#F7F0E4;font:700 17px Arial,sans-serif;cursor:pointer}
a{color:#2B211A;font-weight:700}</style></head><body><div class="c">${body}</div></body></html>`;

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export default async function handler(req, res) {
  const url = new URL(req.url, 'https://tristianwalker.com');
  let e = url.searchParams.get('e') || '';
  let t = url.searchParams.get('t') || '';
  if (req.method === 'POST') {
    const body = await readJson(req);
    e = body.e || e; t = body.t || t;
  }
  e = String(e).trim().toLowerCase();
  res.setHeader('Content-Type', 'text/html; charset=utf-8');

  if (!e || !tokenOk(e, t)) {
    res.status(400).send(page('Link not recognized', '<h1>That link didn’t work.</h1><p>Reply to any of my emails and say “stop”, and I’ll take you off the list myself.</p>'));
    return;
  }

  if (req.method === 'GET') {
    res.status(200).send(page('Stop these emails', `<h1>Stop these emails?</h1><p>You won’t get any more notes from me at <b>${esc(e)}</b>. Your Starter Kit stays open on your device either way.</p>
<form method="post" action="/api/unsubscribe?e=${encodeURIComponent(e)}&t=${encodeURIComponent(t)}"><button type="submit">Yes, stop the emails</button></form>
<p style="margin-top:16px"><a href="https://tristianwalker.com/starter-kit">Keep them coming and go back to the kit</a></p>`));
    return;
  }

  const r = await sb(`subscribers?email=eq.${encodeURIComponent(e)}`, { method: 'PATCH', body: JSON.stringify({ unsubscribed_at: new Date().toISOString() }) });
  if (!r.ok) {
    console.error('unsubscribe failed', r.status, await r.text());
    res.status(500).send(page('Something went wrong', '<h1>Something went wrong.</h1><p>Please reply to my email and say “stop”, and I’ll take care of it myself.</p>'));
    return;
  }
  res.status(200).send(page('You’re off the list', '<h1>You’re off the list.</h1><p>No more emails from me. Thank you for giving the Starter Kit a try, and it’s still yours whenever you want it.</p><p><a href="https://tristianwalker.com/starter-kit">Back to the Starter Kit</a></p>'));
}
