import { EP1, SHOW, Reveal } from './useOn';

export default function Show() {
  return (
    <section id="show" className="section show" aria-labelledby="show-h">
      <div className="wrap show-grid">
        <Reveal className="show-copy">
          <p className="eyebrow">The show</p>
          <h2 id="show-h" className="show-h">AI in <em>Plain English.</em></h2>
          <p className="show-lede">
            Short episodes for owners who run crews. One idea each time, shown on a real phone, in words
            you’d use with your own people. Free to watch.
          </p>
          <div className="show-ep">
            <span className="show-tag">Episode 1</span>
            <p>Say what you saw on the job, and let your phone write the quote. You set the prices.</p>
          </div>
          <div className="show-ctas">
            <a href={EP1} className="btn btn-ink" target="_blank" rel="noreferrer">Watch episode 1 <span className="arrow" aria-hidden>→</span></a>
            <a href={SHOW} className="btn btn-line" target="_blank" rel="noreferrer">All episodes</a>
          </div>
        </Reveal>

        <Reveal delay={120} className="show-media">
          <a href={EP1} target="_blank" rel="noreferrer" className="show-poster" aria-label="Watch episode 1 of AI in Plain English">
            <img src="/uploads/ai-in-plain-english-ep1.jpg" alt="" width="1280" height="720" loading="lazy" />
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
        .show-tag { font-family: var(--mono); font-size: 12px; letter-spacing: .12em; text-transform: uppercase; color: var(--slate); }
        .show-ctas { display: flex; flex-wrap: wrap; gap: .8rem; }
        .show-poster { position: relative; display: block; border-radius: 20px; overflow: hidden; border: 2px solid var(--ink); box-shadow: -14px 14px 0 var(--ink); transition: transform .5s var(--ease), box-shadow .5s var(--ease); }
        .show-poster:hover { transform: translate(-4px, -4px); box-shadow: -18px 18px 0 var(--ink); }
        .show-poster img { width: 100%; aspect-ratio: 16 / 9; object-fit: cover; }
        .show-play { position: absolute; left: 50%; top: 50%; width: 84px; height: 84px; margin: -42px 0 0 -42px; display: grid; place-items: center;
          border-radius: 50%; background: var(--marker); color: var(--ink); box-shadow: 0 0 0 10px rgba(255,223,61,.28); transition: transform .4s var(--ease); }
        .show-poster:hover .show-play { transform: scale(1.08); }
        @media (max-width: 900px) { .show-grid { grid-template-columns: 1fr; } .show-media { order: -1; } .show-poster { box-shadow: -10px 10px 0 var(--ink); } }
        @media (max-width: 480px) { .show-ctas .btn { width: 100%; } }
        @media (prefers-reduced-motion: reduce) { .show-poster, .show-play { transition: none; } .show-poster:hover, .show-poster:hover .show-play { transform: none; } }
      `}</style>
    </section>
  );
}
