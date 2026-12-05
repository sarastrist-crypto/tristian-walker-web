import { useState } from 'react';
import { Reveal } from './useOn';

// The save path is unchanged from PR #15: a row in the tristianwalker-web
// Supabase project, success shown only after the database confirms it.
// "door" must stay one of the values the table allows: reader, organizer, advisory.
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://skqokhaeowarshcvzxpl.supabase.co';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNrcW9raGFlb3dhcnNoY3Z6eHBsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ1MDA1OTgsImV4cCI6MjExMDA3NjU5OH0.l3BB5m08RTUflJxFjO3GHh3b3FwRQjqoTzf3EIFIgcE';

const DOORS = [
  { val: 'reader', label: 'I run a business' },
  { val: 'organizer', label: 'I book speakers' },
];

export default function Letters() {
  const [status, setStatus] = useState('idle'); // idle | loading | success | already | error
  const [first, setFirst] = useState('');
  const [last, setLast] = useState('');
  const name = `${first.trim()} ${last.trim()}`.trim();
  const [email, setEmail] = useState('');
  const [door, setDoor] = useState('reader');

  const submit = async (e) => {
    e.preventDefault();
    setStatus('loading');
    try {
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
      if (res.ok) { setStatus('success'); return; }
      if (res.status === 409) { setStatus('already'); return; }
      throw new Error(`Signup save failed with HTTP ${res.status}: ${await res.text()}`);
    } catch (err) {
      console.error(err);
      setStatus('error');
    }
  };

  const done = status === 'success' || status === 'already';

  return (
    <section id="letters" className="section letters" aria-labelledby="letters-h">
      <div className="wrap letters-grid">
        <Reveal className="letters-copy">
          <p className="eyebrow">Letters</p>
          <h2 id="letters-h" className="letters-h">One thing to try, <em>in plain English.</em></h2>
          <p className="letters-lede">
            A short note when there’s something worth your time: a prompt that works, a new episode, a talk
            near you. No spam, and you can leave whenever you like.
          </p>
        </Reveal>

        <Reveal delay={120} className="letters-card">
          {done ? (
            <div className="letters-done" role="status">
              <p className="letters-done-h">{status === 'success' ? 'You’re on the list.' : 'You’re already on the list.'}</p>
              <p>Thank you, {first.trim() || 'friend'}. The next note goes to {email.trim()}.</p>
            </div>
          ) : (
            <form onSubmit={submit} noValidate={false}>
              <fieldset className="letters-doors">
                <legend className="sr-only">Which describes you?</legend>
                {DOORS.map((d) => (
                  <label key={d.val} className={`door${door === d.val ? ' door-on' : ''}`}>
                    <input type="radio" name="door" value={d.val} checked={door === d.val} onChange={() => setDoor(d.val)} />
                    {d.label}
                  </label>
                ))}
              </fieldset>
              <div className="field-row">
                <label className="field">
                  <span>First name</span>
                  <input type="text" name="firstName" autoComplete="given-name" required maxLength={100} value={first} onChange={(e) => setFirst(e.target.value)} />
                </label>
                <label className="field">
                  <span>Last name</span>
                  <input type="text" name="lastName" autoComplete="family-name" maxLength={100} value={last} onChange={(e) => setLast(e.target.value)} />
                </label>
              </div>
              <label className="field">
                <span>Email</span>
                <input type="email" name="email" autoComplete="email" inputMode="email" required maxLength={320} value={email} onChange={(e) => setEmail(e.target.value)} />
              </label>
              <button type="submit" className="btn btn-ink letters-btn" disabled={status === 'loading'}>
                {status === 'loading' ? 'Saving…' : <>Send me the letters <span className="arrow" aria-hidden>→</span></>}
              </button>
              {status === 'error' && (
                <p className="letters-err" role="alert">That didn’t save. Please try again, or email tristian@cobbledworks.com.</p>
              )}
            </form>
          )}
        </Reveal>
      </div>

      <style>{`
        .letters { background: var(--paper-2); }
        .letters-grid { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(2.5rem, 6vw, 6rem); align-items: center; }
        .letters-h { font-size: clamp(2.8rem, 5.4vw, 4.6rem); margin: 1.2rem 0 1.4rem; }
        .letters-h em { color: var(--signal); }
        .letters-lede { font-size: 1.15rem; line-height: 1.7; color: var(--slate); max-width: 30em; }
        .letters-card { background: var(--card); border: 2px solid var(--ink); border-radius: 22px; padding: clamp(1.5rem, 3.5vw, 2.4rem); box-shadow: 12px 12px 0 var(--marker); }
        .letters-doors { border: 0; padding: 0; margin: 0 0 1.4rem; display: flex; flex-wrap: wrap; gap: .5rem; }
        .door { position: relative; display: inline-flex; align-items: center; min-height: 44px; padding: 0 1.1rem; border-radius: 999px; border: 2px solid var(--edge); font-weight: 700; font-size: 15px; cursor: pointer; transition: border-color .2s ease, background-color .2s ease; }
        .door input { position: absolute; opacity: 0; inset: 0; cursor: pointer; margin: 0; }
        .door-on { border-color: var(--ink); background: var(--marker); }
        .door:has(input:focus-visible) { outline: 3px solid var(--signal); outline-offset: 3px; }
        .field { display: block; margin-bottom: 1rem; }
        .field-row { display: grid; grid-template-columns: 1fr 1fr; gap: .8rem; }
        @media (max-width: 420px) { .field-row { grid-template-columns: 1fr; } }
        .field span { display: block; font-family: var(--mono); font-size: 12px; letter-spacing: .1em; text-transform: uppercase; color: var(--slate); margin-bottom: .4rem; }
        .field input { width: 100%; min-height: 54px; padding: 0 1rem; border-radius: 12px; border: 2px solid var(--edge); background: var(--paper); font: 500 17px var(--sans); color: var(--ink); transition: border-color .2s ease; }
        .field input:focus { border-color: var(--ink); outline: none; }
        .field input:focus-visible { outline: 3px solid var(--signal); outline-offset: 3px; }
        .letters-btn { width: 100%; margin-top: .4rem; }
        .letters-btn[disabled] { opacity: .7; cursor: progress; }
        .letters-err { margin-top: 1rem; color: #A32E10; font-weight: 600; }
        .letters-done-h { font-family: var(--serif); font-size: 2.2rem; line-height: 1.1; margin-bottom: .6rem; }
        .letters-done p:not(.letters-done-h) { color: var(--slate); }
        @media (prefers-reduced-motion: reduce) { .door, .field input { transition: none; } }
        @media (max-width: 860px) { .letters-grid { grid-template-columns: 1fr; } .letters-card { box-shadow: 8px 8px 0 var(--marker); } }
      `}</style>
    </section>
  );
}
