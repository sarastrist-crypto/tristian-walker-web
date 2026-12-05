import { useState } from 'react';
import { Reveal } from './useOn';
import { saveSignup } from './signup';

// The save path lives in ./signup.js, shared with the Starter Kit page.
// "door" must stay one of the values the table allows: reader, organizer, advisory.
const DOORS = [
  { val: 'reader', label: 'I run a business' },
  { val: 'organizer', label: 'I book speakers' },
];

export default function Letters() {
  const [status, setStatus] = useState('idle'); // idle | loading | success | already | error
  const [first, setFirst] = useState('');
  const [last, setLast] = useState('');
  const [email, setEmail] = useState('');
  const [door, setDoor] = useState('reader');

  const submit = async (e) => {
    e.preventDefault();
    setStatus('loading');
    try {
      setStatus(await saveSignup({ first, last, email, door }));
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
                  <span>Last name <i>(optional)</i></span>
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
        .letters-card { background: var(--card); border: 1px solid var(--line); border-radius: 28px; padding: clamp(1.5rem, 3.5vw, 2.4rem); box-shadow: var(--shadow-lg); }
        .letters-doors { border: 0; padding: 0; margin: 0 0 1.4rem; display: flex; flex-wrap: wrap; gap: .5rem; }
        .letters-btn { width: 100%; margin-top: .4rem; }
        .letters-btn[disabled] { opacity: .7; cursor: progress; }
        .letters-err { margin-top: 1rem; color: #A32E10; font-weight: 600; }
        .letters-done-h { font-family: var(--serif); font-size: 2.2rem; line-height: 1.1; margin-bottom: .6rem; }
        .letters-done p:not(.letters-done-h) { color: var(--slate); }
                @media (max-width: 860px) { .letters-grid { grid-template-columns: 1fr; } }
      `}</style>
    </section>
  );
}
