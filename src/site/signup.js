// One save path for every signup on the site: a row in the tristianwalker-web
// Supabase project (see supabase/subscribers.sql). The anon key can only add a
// row. "door" must be one the table allows: reader, organizer, advisory.
// "source" is the page path, which is how a Starter Kit signup (/starter-kit)
// is told apart from a letters signup (/).
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://skqokhaeowarshcvzxpl.supabase.co';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNrcW9raGFlb3dhcnNoY3Z6eHBsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ1MDA1OTgsImV4cCI6MjExMDA3NjU5OH0.l3BB5m08RTUflJxFjO3GHh3b3FwRQjqoTzf3EIFIgcE';

// Resolves to 'success' or 'already' (the address is on the list); throws otherwise.
export async function saveSignup({ first, last, email, door = 'reader' }) {
  const name = `${(first || '').trim()} ${(last || '').trim()}`.trim();
  const res = await fetch(`${SUPABASE_URL}/rest/v1/subscribers`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      Prefer: 'return=minimal',
    },
    body: JSON.stringify({ name, email: email.trim().toLowerCase(), door, source: window.location.pathname }),
  });
  if (res.ok) {
    // A signup also shows up as an event in Vercel Web Analytics, once it is on.
    try { window.va && window.va('event', { name: 'Signup', data: { source: window.location.pathname } }); } catch (e) { /* counting never blocks a signup */ }
    return 'success';
  }
  if (res.status === 409) return 'already';
  throw new Error(`Signup save failed with HTTP ${res.status}: ${await res.text()}`);
}
