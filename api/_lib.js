// Shared by the two email routes. Everything secret comes from the Vercel
// project's environment, never from the repo:
//   SUPABASE_SERVICE_ROLE_KEY  reads and marks rows in public.subscribers
//   RESEND_API_KEY             sends the email
//   WELCOME_FROM               "Tristian Walker <help@tristianwalker.com>" (tristianwalker.com verified in Resend)
//   WELCOME_REPLY_TO           where replies go (defaults to help@tristianwalker.com, which forwards to tristian@cobbledworks.com)
//   UNSUBSCRIBE_SECRET         signs the stop link so nobody can unsubscribe someone else
//   MAILING_ADDRESS            the postal address the law requires on every marketing email
//   WELCOME_EMAIL_ON           must be exactly "true" before any email is sent
import { createHmac, timingSafeEqual } from 'node:crypto';

export const SUPABASE_URL = process.env.SUPABASE_URL || 'https://skqokhaeowarshcvzxpl.supabase.co';
export const SITE = (process.env.SITE_URL || 'https://tristianwalker.com').replace(/\/+$/, '');

export function sb(path, init = {}) {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...init,
    headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', ...(init.headers || {}) },
  });
}

export function tokenFor(email) {
  return createHmac('sha256', process.env.UNSUBSCRIBE_SECRET || '').update(email.toLowerCase()).digest('hex').slice(0, 32);
}

export function tokenOk(email, t) {
  if (!process.env.UNSUBSCRIBE_SECRET || typeof t !== 'string' || t.length !== 32) return false;
  const a = Buffer.from(tokenFor(email)); const b = Buffer.from(t);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function unsubscribeUrl(email) {
  return `${SITE}/api/unsubscribe?e=${encodeURIComponent(email)}&t=${tokenFor(email)}`;
}

export async function readJson(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') { try { return JSON.parse(req.body); } catch { return {}; } }
  let raw = '';
  for await (const chunk of req) raw += chunk;
  try { return JSON.parse(raw || '{}'); } catch { return {}; }
}
