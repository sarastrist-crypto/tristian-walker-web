// POST /api/welcome { email }: sends the Starter Kit thank-you to an address
// that signed up in the last 15 minutes and has never been welcomed. That
// window and the one-time claim are what stop anyone from using this route to
// send mail to an address of their choosing. Off until WELCOME_EMAIL_ON is
// "true", so nothing goes out until Tristian has approved the email.
import { sb, readJson, unsubscribeUrl, SITE } from './_lib.js';
import { welcomeEmail } from './_email.js';

const WINDOW_MS = 15 * 60 * 1000;

export default async function handler(req, res) {
  if (req.method !== 'POST') { res.status(405).json({ status: 'method' }); return; }
  const env = process.env;
  const ready = env.WELCOME_EMAIL_ON === 'true' && env.RESEND_API_KEY && env.SUPABASE_SERVICE_ROLE_KEY
    && env.WELCOME_FROM && env.UNSUBSCRIBE_SECRET && env.MAILING_ADDRESS;
  if (!ready) { res.status(200).json({ status: 'off' }); return; }

  const { email } = await readJson(req);
  const addr = String(email || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(addr) || addr.length > 320) { res.status(400).json({ status: 'bad' }); return; }

  // Claim the row in one step: only a recent, never-welcomed, still-subscribed
  // signup is marked, so a second call for the same address sends nothing.
  const since = new Date(Date.now() - WINDOW_MS).toISOString();
  const claim = await sb(
    `subscribers?email=eq.${encodeURIComponent(addr)}&welcomed_at=is.null&unsubscribed_at=is.null&created_at=gte.${encodeURIComponent(since)}`,
    { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: JSON.stringify({ welcomed_at: new Date().toISOString() }) },
  );
  if (!claim.ok) { console.error('claim failed', claim.status, await claim.text()); res.status(500).json({ status: 'failed' }); return; }
  const rows = await claim.json();
  if (!rows.length) { res.status(200).json({ status: 'skipped' }); return; }

  const first = String(rows[0].name || '').split(' ')[0];
  const unsub = unsubscribeUrl(addr);
  const { subject, html, text } = welcomeEmail({ first, site: SITE, unsubscribeUrl: unsub, mailingAddress: env.MAILING_ADDRESS });

  const sent = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.WELCOME_FROM,
      to: [addr],
      reply_to: env.WELCOME_REPLY_TO || 'tristian@cobbledworks.com',
      subject, html, text,
      headers: { 'List-Unsubscribe': `<${unsub}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' },
    }),
  });
  if (!sent.ok) {
    // Give the row back so a retry can send it.
    console.error('resend failed', sent.status, await sent.text());
    await sb(`subscribers?email=eq.${encodeURIComponent(addr)}`, { method: 'PATCH', body: JSON.stringify({ welcomed_at: null }) });
    res.status(502).json({ status: 'failed' });
    return;
  }
  res.status(200).json({ status: 'sent' });
}
