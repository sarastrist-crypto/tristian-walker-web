import { EP4, EP5, SHOW, Reveal } from './useOn';

export default function Show() {
  return (
    <section id="show" className="section show" aria-labelledby="show-h">
      <div className="wrap show-grid">
        <Reveal className="show-copy">
          <p className="eyebrow">The show</p>
          <h2 id="show-h" className="show-h">Job-Sized AI <em>with Tristian.</em></h2>
          <p className="show-lede">
            Short episodes for owners who run crews. One idea each time, shown on a real phone, in words
            you’d use with your own people. Free to watch.
          </p>
          <div className="show-ep">
            <span className="show-tag">Episode 5, the season finale</span>
            <p>Three real answers from an AI, and you make the call: send it, or fix it. The whole season comes down to one rule. It writes the first draft, and you read every line.</p>
            <a href={EP4} className="show-prev" target="_blank" rel="noreferrer">Episode 4: Read a contract before you sign <span aria-hidden>→</span></a>
          </div>
          <div className="show-ctas">
            <a href={EP5} className="btn btn-ink" target="_blank" rel="noreferrer">Watch episode 5 <span className="arrow" aria-hidden>→</span></a>
            <a href={SHOW} className="btn btn-line" target="_blank" rel="noreferrer">All episodes</a>
          </div>
        </Reveal>

        <Reveal delay={120} className="show-media">
          <a href={EP5} target="_blank" rel="noreferrer" className="show-poster" aria-label="Watch episode 5 of Job-Sized AI with Tristian">
            <img src="/uploads/episode-5-tile.jpg" alt="Send it or fix it? Episode 5 of Job-Sized AI with Tristian" width="1600" height="900" loading="lazy" />
            <span className="show-play" aria-hidden>
              <svg viewBox="0 0 24 24" width="30" height="30"><path d="M8 5.5v13l11-6.5z" fill="currentColor" /></svg>
            </span>
          </a>
        </Reveal>
      </div>

      <style>{`
        .show { background: var(--paper-2); }
        .show-grid { display: grid; grid-template-columns: 1fr 1.25fr; gap: clamp(2.5rem, 5vw, 5rem); align-items: center; }
        .show-h { font-size: clamp(3rem, 6vw, 5.2rem); margin: 1.2rem 0 1.4rem; }
        .show-lede { font-size: 1.15rem; line-height: 1.7; color: var(--slate); max-width: 30em; }
        .show-ep { margin: 2rem 0; padding: 1.2rem 1.4rem; background: var(--card); border-left: 4px solid var(--marker); border-radius: 4px 12px 12px 4px; }
        .show-ep p { font-size: 1.05rem; line-height: 1.6; margin-top: .4rem; }
        .show-prev { display: inline-flex; align-items: center; min-height: 44px; margin-top: .4rem; font-weight: 700; color: var(--ink); text-decoration: underline; text-underline-offset: 3px; }
        .show-tag { font-family: var(--mono); font-size: 12px; letter-spacing: .12em; text-transform: uppercase; color: var(--slate); }
        .show-ctas { display: flex; flex-wrap: wrap; gap: .8rem; }
        .show-poster { position: relative; display: block; border-radius: 28px; overflow: hidden; border: 1px solid var(--line); box-shadow: var(--shadow-lg); transition: transform .5s var(--ease), box-shadow .5s var(--ease); }
        .show-poster:hover { transform: translateY(-4px); }
        .show-poster img { width: 100%; height: auto; aspect-ratio: 16 / 9; object-fit: cover; }
        .show-play { position: absolute; right: 5%; bottom: 7%; width: clamp(52px, 7vw, 76px); height: clamp(52px, 7vw, 76px); display: grid; place-items: center;
          border-radius: 50%; background: var(--marker); color: var(--ink); box-shadow: 0 0 0 10px rgba(255,211,110,.28); transition: transform .4s var(--ease); }
        .show-poster:hover .show-play { transform: scale(1.08); }
        @media (max-width: 900px) { .show-grid { grid-template-columns: 1fr; } }
        @media (max-width: 480px) { .show-ctas .btn { width: 100%; } }
        @media not all { .show-poster, .show-play { transition: none; } .show-poster:hover, .show-poster:hover .show-play { transform: none; } }
      `}</style>
    </section>
  );
}
