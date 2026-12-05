import { useState } from 'react';
import { Mark, Reveal } from './useOn';

// Slide 16 and slide 19 of the November 2026 lunch and learn, in his words.
const RULES = [
  ['It makes things up.', 'Names, prices, dates, license numbers. If it states a fact, check the fact.'],
  ['Keep private things private.', 'If you’d put it on a postcard, it can go in. If you wouldn’t, keep it out.'],
  ['It’s a draft, not a decision.', 'Every word that goes out, goes out under your name. It’s yours.'],
  ['Keep your voice.', 'If every email suddenly sounds like a robot, your customers will notice.'],
];

const QUESTIONS = [
  'What does the AI actually do?',
  'Where does my customers’ information go?',
  'What happens when it’s wrong, and who catches it?',
  'Can I turn it off and still use the tool?',
  'What’s the price after the intro deal ends?',
  'Is my data mine to take with me if I leave?',
  'Who do I call when it breaks on a Sunday?',
];

export default function Rules() {
  const [done, setDone] = useState(() => new Set());
  const toggle = (i) => setDone((s) => {
    const n = new Set(s);
    if (n.has(i)) n.delete(i); else n.add(i);
    return n;
  });

  return (
    <section id="rules" className="section rules" aria-labelledby="rules-h">
      <div className="wrap">
        <Reveal className="rules-head">
          <p className="eyebrow">What I tell every room</p>
          <h2 id="rules-h" className="rules-h">Respect the tool. <em>Know where it bites.</em></h2>
          <p className="rules-lede">
            Every talk comes with the same four rules. Once you know where the tool bites, you stop being
            afraid of it.
          </p>
        </Reveal>

        <ol className="rules-grid">
          {RULES.map(([t, b], i) => (
            <Reveal as="li" key={t} delay={i * 90} className="rule">
              <span className="rule-n" aria-hidden>{i + 1}</span>
              <h3 className="rule-t">{t}</h3>
              <p className="rule-b">{b}</p>
            </Reveal>
          ))}
        </ol>

        <div className="qs">
          <Reveal className="qs-head">
            <h3 className="qs-h">Seven questions to ask anyone who sells you AI. <Mark>Me included.</Mark></h3>
            <p className="qs-lede">
              The day someone pitches you something with AI in it, ask all seven and watch how fast they answer.
              Tick them off as you go.
            </p>
            <p className="qs-count" aria-live="polite">{done.size} of {QUESTIONS.length} asked</p>
          </Reveal>
          <ul className="qs-list">
            {QUESTIONS.map((q, i) => (
              <li key={q}>
                <button type="button" aria-pressed={done.has(i)} onClick={() => toggle(i)} className={`q${done.has(i) ? ' q-on' : ''}`}>
                  <span className="q-box" aria-hidden>
                    <svg viewBox="0 0 20 20" width="16" height="16"><path d="M4 10.5l4 4 8-9" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  </span>
                  <span className="q-n" aria-hidden>{String(i + 1).padStart(2, '0')}</span>
                  <span className="q-t">{q}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <style>{`
        .rules-head { max-width: 780px; }
        .rules-h { font-size: clamp(2.8rem, 6vw, 5rem); margin: 1.2rem 0 1.4rem; }
        .rules-h em { color: var(--signal); }
        .rules-lede { font-size: 1.15rem; line-height: 1.7; color: var(--slate); max-width: 34em; }
        .rules-grid { list-style: none; padding: 0; margin: clamp(2.5rem, 5vw, 4rem) 0 0; display: grid; grid-template-columns: repeat(4, 1fr); gap: 1.1rem; }
        .rule { background: var(--card); border: 1px solid var(--line); box-shadow: var(--shadow); border-radius: 24px; padding: 1.6rem 1.4rem 1.7rem; position: relative; transition: transform .4s var(--ease), box-shadow .4s var(--ease); }
        .rule:hover { transform: translateY(-4px); box-shadow: var(--shadow-lg); }
        .rule-n { font-family: var(--serif); font-style: italic; font-size: 4.2rem; line-height: .9; color: var(--ink); display: inline-block; position: relative; z-index: 0; }
        .rule-n::after { content: ''; position: absolute; z-index: -1; left: -6px; right: -6px; bottom: 6px; height: 18px; background: var(--marker); }
        .rule-t { font-family: var(--sans); font-weight: 800; font-size: 1.2rem; line-height: 1.3; letter-spacing: -.01em; margin: 1.3rem 0 .6rem; }
        .rule-b { font-size: 1rem; line-height: 1.65; color: var(--slate); }

        .qs { margin-top: clamp(4rem, 8vw, 6rem); display: grid; grid-template-columns: 1fr 1.25fr; gap: clamp(2rem, 5vw, 5rem); align-items: start; }
        .qs-h { font-size: clamp(2.2rem, 4vw, 3.4rem); }
        .qs-lede { font-size: 1.08rem; line-height: 1.7; color: var(--slate); margin-top: 1.2rem; }
        .qs-count { font-family: var(--mono); font-size: 13px; letter-spacing: .08em; text-transform: uppercase; margin-top: 1.4rem; color: var(--slate); }
        .qs-list { list-style: none; margin: 0; padding: 0; border-top: 1px solid var(--edge); }
        .q { width: 100%; display: flex; align-items: center; gap: 1rem; min-height: 64px; padding: .9rem .4rem; text-align: left; background: none; border: 0; border-bottom: 1px solid var(--rule); cursor: pointer; font: inherit; color: var(--ink); transition: background-color .25s ease; }
        .q:hover { background: rgba(255,211,110,.25); }
        .q-box { flex: none; width: 28px; height: 28px; border-radius: 8px; border: 2px solid var(--edge); display: grid; place-items: center; color: transparent; transition: background-color .25s ease, color .25s ease; }
        .q-on .q-box { background: var(--ink); color: var(--marker); }
        .q-n { font-family: var(--mono); font-size: 13px; color: var(--slate); }
        .q-t { font-size: 1.1rem; font-weight: 600; line-height: 1.4; }
        .q-on .q-t { text-decoration: line-through; text-decoration-color: var(--signal); text-decoration-thickness: 2px; color: var(--slate); }
        @media (max-width: 1020px) { .rules-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 860px) { .qs { grid-template-columns: 1fr; } }
        @media (max-width: 560px) { .rules-grid { grid-template-columns: 1fr; } }
        @media (prefers-reduced-motion: reduce) { .rule, .q, .q-box { transition: none; } .rule:hover { transform: none; } }
      `}</style>
    </section>
  );
}
