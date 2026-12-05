import { Mark, Reveal } from './useOn';

// From his own bio on this site, written off the CILB resume (November 2026).
const PATH = [
  ['Nearly 20 years', 'Restaurants', 'From the back of the house to running the bar at Roy’s in Tampa.'],
  ['Almost two decades', 'Health care', 'Building provider networks and leading sales.'],
  ['2011 to 2019', 'Teaching', 'Continuing education across the country for Sonova, turning hearing technology into plain words for busy professionals.'],
  ['Today', 'CobbledWorks and the show', 'Building tools for service businesses, and teaching owners to use AI on the work they already do.'],
];

export default function About() {
  return (
    <section id="about" className="section about" aria-labelledby="about-h">
      <div className="wrap about-grid">
        <Reveal className="about-copy">
          <p className="eyebrow">About</p>
          <h2 id="about-h" className="about-h">I learned business the long way. <em>Now I teach the shortcut.</em></h2>
          <p className="about-p">
            Twenty years in business taught me the work. Then I spent eight years in front of rooms, turning
            hearing technology into <Mark>plain words for busy professionals.</Mark> That’s still the job. Today the subject is AI.
          </p>
          <p className="about-p">
            I’m also a singer, with stages that include Carnegie Hall and the Sydney Opera House.
            I live in Valrico, Florida.
          </p>
          <p className="about-sign">Plain words, real tools, one owner at a time.</p>
        </Reveal>

        <ol className="path" aria-label="The long way">
          {PATH.map(([when, what, body], i) => (
            <Reveal as="li" key={what} delay={i * 90} className="path-step">
              <span className="path-dot" aria-hidden />
              <p className="path-when">{when}</p>
              <h3 className="path-what">{what}</h3>
              <p className="path-body">{body}</p>
            </Reveal>
          ))}
        </ol>
      </div>

      <div className="wrap">
        <Reveal className="built">
          <div>
            <p className="built-k">When you’d rather have it built</p>
            <p className="built-t">My company, CobbledWorks, builds websites, a CRM and field apps for service businesses.</p>
          </div>
          <a href="https://cobbledworks.com" className="btn btn-ink" target="_blank" rel="noreferrer">Visit cobbledworks.com <span className="arrow" aria-hidden>→</span></a>
        </Reveal>
      </div>

      <style>{`
        .about-grid { display: grid; grid-template-columns: 1.1fr 1fr; gap: clamp(2.5rem, 6vw, 6rem); align-items: start; }
        .about-copy { position: sticky; top: 110px; }
        .about-h { font-size: clamp(2.6rem, 5vw, 4.4rem); margin: 1.2rem 0 1.6rem; }
        .about-h em { color: var(--signal); }
        .about-p { font-size: 1.12rem; line-height: 1.75; color: var(--slate); margin-bottom: 1.1rem; max-width: 34em; }
        .about-sign { font-family: var(--serif); font-style: italic; font-size: 1.7rem; margin-top: 1.8rem; }
        .path { list-style: none; margin: 0; padding: 0 0 0 1.6rem; border-left: 2px solid var(--line); }
        .path-step { position: relative; padding: 0 0 2.4rem 1.2rem; }
        .path-step:last-child { padding-bottom: 0; }
        .path-dot { position: absolute; left: calc(-1.6rem - 9px); top: .3rem; width: 16px; height: 16px; border-radius: 50%; background: var(--paper); border: 2px solid var(--slate); }
        .path-step:last-child .path-dot { background: var(--marker); }
        .path-when { font-family: var(--mono); font-size: 13px; letter-spacing: .08em; text-transform: uppercase; color: var(--slate); }
        .path-what { font-size: clamp(1.9rem, 3vw, 2.5rem); margin: .3rem 0 .5rem; }
        .path-body { font-size: 1.02rem; line-height: 1.65; color: var(--slate); max-width: 30em; }
        .built { margin-top: clamp(4rem, 8vw, 6rem); display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 1.5rem;
          background: var(--card); border: 1px solid var(--line); box-shadow: var(--shadow); border-radius: 26px; padding: clamp(1.5rem, 3vw, 2.2rem) clamp(1.5rem, 3.5vw, 2.6rem); }
        .built-k { font-family: var(--mono); font-size: 12px; letter-spacing: .12em; text-transform: uppercase; color: var(--slate); }
        .built-t { font-family: var(--serif); font-size: clamp(1.5rem, 2.4vw, 2rem); line-height: 1.2; margin-top: .4rem; max-width: 30em; }
        @media (max-width: 900px) { .about-grid { grid-template-columns: 1fr; } .about-copy { position: static; } }
        @media (max-width: 480px) { .built .btn { width: 100%; } }
      `}</style>
    </section>
  );
}
