import { Mark, Reveal, useOn } from './useOn';

// Sourced from his own bio on this site (CILB resume, November 2026).
const CREDS = [
  ['The show', 'Host of Job-Sized AI with Tristian'],
  ['The company', 'CEO and Founder of CobbledWorks, maker of Doorway Tour'],
  ['The classroom', 'Continuing-education instructor for Sonova, 2011 to 2019'],
  ['The trade', 'Building business courses for the Florida Swimming Pool Association'],
  ['The stage', 'Singer at Carnegie Hall and the Sydney Opera House'],
];

// "The second shift," slide 2 of the lunch and learn, in his words.
const CHORES = ['Quotes.', 'Invoices.', 'The angry email.', 'Next week’s schedule.', 'A review to answer.', 'The tech who didn’t show.'];

export function Creds() {
  return (
    <section className="creds" aria-labelledby="creds-h">
      <div className="wrap">
        <Reveal className="creds-card">
          <h2 className="eyebrow" id="creds-h">Who’s talking</h2>
          <ol className="creds-list" role="list">
            {CREDS.map(([k, v], i) => (
              <Reveal as="li" key={k} delay={120 + i * 110}>
                <span className="creds-k"><span aria-hidden>{String(i + 1).padStart(2, '0')}</span> {k}</span>
                <span className="creds-v">{v}</span>
              </Reveal>
            ))}
          </ol>
        </Reveal>
      </div>
      <style>{`
        .creds { padding: clamp(2.5rem, 5vw, 4rem) 0 0; }
        .creds-card { background: var(--card); border: 1px solid var(--line); border-radius: 22px; box-shadow: var(--shadow); padding: clamp(1.6rem, 3vw, 2.4rem) clamp(1.4rem, 3vw, 2.6rem); }
        .creds-card .eyebrow { margin: 0 0 1.4rem; font-weight: 600; line-height: inherit; }
        .creds-list { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(5, 1fr); }
        .creds-list li { padding: .2rem 1.4rem 0; border-left: 1px solid var(--rule); display: flex; flex-direction: column; gap: .6rem; }
        .creds-list li:first-child { padding-left: 0; border-left: 0; }
        .creds-k { font: 600 12px var(--mono); letter-spacing: .14em; text-transform: uppercase; color: var(--signal); }
        .creds-k span { color: var(--slate); margin-right: .35rem; }
        .creds-v { font-family: var(--serif); font-size: clamp(1.15rem, 1.5vw, 1.4rem); line-height: 1.2; color: var(--ink); font-variant-numeric: lining-nums; }
        @media (max-width: 1050px) {
          .creds-list li:last-child { grid-column: 1 / -1; }
          .creds-list { grid-template-columns: 1fr 1fr; row-gap: 1.4rem; }
          .creds-list li, .creds-list li:first-child { padding: 1.1rem 0 0; border-left: 0; border-top: 1px solid var(--rule); }
          .creds-list li:nth-child(even) { padding-left: 1.4rem; }
        }
        @media (max-width: 600px) {
          .creds-list { grid-template-columns: 1fr; row-gap: 1rem; }
          .creds-list li:nth-child(even) { padding-left: 0; }
          .creds-v { font-size: 1.25rem; }
        }
      `}</style>
    </section>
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
        .shift-list ol { list-style: none; margin: 0; padding: 0; border-top: 1px solid var(--edge); }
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
        @media not all {
          .shift-c { transition: none; }
        }
      `}</style>
    </section>
  );
}
