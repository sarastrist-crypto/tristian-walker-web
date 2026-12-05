import { useState } from 'react';
import { Mark, Reveal, useOn } from './useOn';

// Sourced from his own bio on this site (CILB resume, November 2026).
const CREDS = [
  'Host, AI in Plain English',
  'Founder, CobbledWorks',
  'Continuing-education instructor for Sonova, 2011 to 2019',
  'Building business courses for the Florida Swimming Pool Association',
  'Singer: Carnegie Hall and the Sydney Opera House',
];

// "The second shift," slide 2 of the lunch and learn, in his words.
const CHORES = ['Quotes.', 'Invoices.', 'The angry email.', 'Next week’s schedule.', 'A review to answer.', 'The tech who didn’t show.'];

export function Creds() {
  const [paused, setPaused] = useState(false);
  const row = CREDS.map((c) => <li key={c}>{c}</li>);
  return (
    <div className={`creds on-ink${paused ? ' creds-paused' : ''}`} aria-label="Credentials">
      <button type="button" className="creds-btn" aria-pressed={paused} onClick={() => setPaused((v) => !v)}>
        {paused ? 'Play' : 'Pause'}<span className="sr-only"> the moving credentials</span>
      </button>
      <ul className="creds-track">
        {row}
        {CREDS.map((c) => <li key={`b-${c}`} aria-hidden>{c}</li>)}
      </ul>
      <style>{`
        .creds { overflow: hidden; border-block: 2px solid var(--ink); position: relative; }
        .creds-btn { position: absolute; right: 0; top: 0; bottom: 0; z-index: 2; min-width: 88px; padding: 0 1.1rem; border: 0; background: var(--ink); color: var(--marker); font: 600 12px var(--mono); letter-spacing: .12em; text-transform: uppercase; cursor: pointer; box-shadow: -24px 0 24px var(--ink); }
        .creds-paused .creds-track, .creds:focus-within .creds-track { animation-play-state: paused; }
        .creds-track { list-style: none; margin: 0; padding: 1.1rem 0; display: flex; width: max-content; animation: credsRoll 46s linear infinite; }
        .creds:hover .creds-track { animation-play-state: paused; }
        .creds-track li { font-family: var(--mono); font-size: 14px; letter-spacing: .06em; color: var(--paper); white-space: nowrap; padding: 0 2rem; display: flex; align-items: center; gap: 2rem; }
        .creds-track li::after { content: ''; width: 7px; height: 7px; border-radius: 50%; background: var(--marker); }
        @keyframes credsRoll { to { transform: translateX(-50%); } }
        @media (prefers-reduced-motion: reduce) {
          .creds-track { animation: none; width: auto; flex-wrap: wrap; justify-content: center; padding: 1.1rem 1rem; row-gap: .6rem; }
          .creds-track li[aria-hidden] { display: none; }
          .creds-btn { display: none; }
        }
      `}</style>
    </div>
  );
}

export default function SecondShift() {
  const [ref, on] = useOn({ threshold: 0.4 });
  return (
    <section className="section shift" aria-labelledby="shift-h">
      <div className="wrap shift-grid">
        <Reveal className="shift-lead">
          <p className="eyebrow">The second shift</p>
          <h2 id="shift-h" className="shift-h">
            The trucks come home around five. <em>Then the other job starts.</em>
          </h2>
        </Reveal>

        <div ref={ref} className={`shift-list${on ? ' on' : ''}`}>
          <ol>
            {CHORES.map((c, i) => (
              <li key={c} style={{ '--d': `${300 + i * 260}ms` }}>
                <span className="shift-n" aria-hidden>{String(i + 1).padStart(2, '0')}</span>
                <span className="shift-c">{c}</span>
              </li>
            ))}
          </ol>
        </div>

        <Reveal className="shift-close">
          <p className="shift-big">
            In a small shop, <Mark>the owner is the office.</Mark> That paperwork eats your evening
            and follows you into Sunday.
          </p>
          <p className="shift-body">
            AI can’t drive to a pool. It can’t read a customer’s face, and it can’t stand behind its work.
            People still run the trade. What it can do is take the first draft of the paperwork, so you
            spend your night reading and fixing instead of starting from a blank page.
          </p>
        </Reveal>
      </div>

      <style>{`
        .shift-grid { display: grid; grid-template-columns: 1.1fr 1fr; gap: clamp(2.5rem, 6vw, 6rem); align-items: start; }
        .shift-h { font-size: clamp(2.6rem, 5.4vw, 4.6rem); margin-top: 1.2rem; }
        .shift-h em { color: var(--signal); }
        .shift-list ol { list-style: none; margin: 0; padding: 0; border-top: 2px solid var(--ink); }
        .shift-list li { display: flex; align-items: baseline; gap: 1.2rem; padding: 1rem 0; border-bottom: 1px solid var(--rule); }
        .shift-n { font-family: var(--mono); font-size: 13px; color: var(--slate); width: 2ch; }
        .shift-c { font-family: var(--serif); font-size: clamp(1.7rem, 2.8vw, 2.3rem); line-height: 1.1;
          background: linear-gradient(var(--signal), var(--signal)) no-repeat 0 55% / 0% 3px; transition: background-size .6s var(--ease), color .6s ease; }
        .shift-list.on .shift-c { background-size: 100% 3px; color: var(--slate); transition-delay: var(--d); }
        .shift-close { grid-column: 1 / -1; display: grid; grid-template-columns: 1.1fr 1fr; gap: clamp(2.5rem, 6vw, 6rem); padding-top: clamp(1rem, 3vw, 2rem); }
        .shift-big { font-family: var(--serif); font-size: clamp(2rem, 3.6vw, 3rem); line-height: 1.12; }
        .shift-body { font-size: 1.1rem; line-height: 1.75; color: var(--slate); align-self: end; }
        @media (max-width: 860px) {
          .shift-grid, .shift-close { grid-template-columns: 1fr; }
        }
        @media (prefers-reduced-motion: reduce) {
          .shift-c { transition: none; }
        }
      `}</style>
    </section>
  );
}
