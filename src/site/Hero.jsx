import { useEffect, useState } from 'react';
import { BOOK_MAIL, EP1, useReducedMotion } from './useOn';

// Every plain line is one Tristian says from the stage (lunch and learn
// script, November 2026) or in episode 1. Nothing here is invented copy.
const PAIRS = [
  ['Large language model', 'A fast, well-read assistant that sounds just as sure when it’s wrong.'],
  ['Prompt engineering', 'Saying what you need, in your own words.'],
  ['Multimodal voice input', 'Talk it at the pad, and your phone writes the quote.'],
  ['Human in the loop', 'You read it before it goes out under your name.'],
  ['Workflow automation', 'Getting your Sundays back.'],
];

function Translator() {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (reduce || paused) return undefined;
    const t = setTimeout(() => setI((n) => (n + 1) % PAIRS.length), 5200);
    return () => clearTimeout(t);
  }, [i, reduce, paused]);

  const [jargon, plain] = PAIRS[i];
  return (
    <figure
      className="tr"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <figcaption className="tr-head">
        <span className="tr-dot" aria-hidden />
        <span>Jargon, translated</span>
        <span className="tr-count" aria-hidden>{String(i + 1).padStart(2, '0')} / {String(PAIRS.length).padStart(2, '0')}</span>
      </figcaption>
      <div key={i} className={`tr-body${reduce ? ' still' : ''}`}>
        <p className="tr-jargon"><span className="sr-only">They say: </span><s>{jargon}</s></p>
        <p className="tr-plain"><span className="sr-only">I say: </span><mark className="tr-mk">{plain}</mark></p>
      </div>
      <button type="button" className="tr-next" onClick={() => { setPaused(true); setI((n) => (n + 1) % PAIRS.length); }}>
        Translate another <span aria-hidden>→</span>
      </button>
    </figure>
  );
}

export default function Hero() {
  return (
    <section id="top" className="hero">
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <div className="hero-top">
            <img className="hero-avatar" src="/brand/tristian-portrait-2026-12.jpg" alt="" width="64" height="64" />
            <p className="eyebrow">Speaker · Educator · Host of AI in Plain English</p>
          </div>
          <h1 className="hero-h1">
            AI, in <em className="hero-em">plain English.</em>
          </h1>
          <p className="hero-lede">
            I’m Tristian Walker. Twenty years in business taught me the work, from restaurants to health care.
            Then I spent eight years in front of rooms for Sonova, turning hearing technology into plain words
            for busy professionals. Today I teach small business owners to use AI on the work they already do.
            If you can send a text, you can do this.
          </p>
          <div className="hero-ctas">
            <a href={BOOK_MAIL} className="btn btn-ink">Book me for your group <span className="arrow" aria-hidden>→</span></a>
            <a href={EP1} className="btn btn-line" target="_blank" rel="noreferrer">Watch episode 1</a>
          </div>
          <p className="hero-note">Lunch and learns, chapter meetings, trade events and podcasts. Based in Valrico, Florida.</p>
        </div>

        <div className="hero-visual">
          <div className="hero-frame">
            <img
              src="/brand/tristian-portrait-2026-12.jpg"
              alt="Tristian Walker, smiling, in a grey jacket and black turtleneck"
              width="1320"
              height="1272"
              fetchpriority="high"
            />
          </div>
          <Translator />
        </div>
      </div>

      <style>{`
        .hero { padding: clamp(2rem, 5vw, 4.5rem) 0 clamp(4rem, 8vw, 7rem); position: relative; overflow: hidden; }
        .hero::before { content: ''; position: absolute; inset: 0; pointer-events: none;
          background-image: linear-gradient(var(--rule) 1px, transparent 1px);
          background-size: 100% 44px; opacity: .45;
          -webkit-mask-image: linear-gradient(180deg, transparent, #000 20%, #000 60%, transparent);
                  mask-image: linear-gradient(180deg, transparent, #000 20%, #000 60%, transparent); }
        .hero-grid { position: relative; display: grid; grid-template-columns: 1.15fr 1fr; gap: clamp(2rem, 5vw, 5rem); align-items: center; }
        .hero-top { display: flex; align-items: center; gap: .9rem; }
        .hero-avatar { display: none; width: 56px; height: 56px; flex: none; border-radius: 50%; object-fit: cover; object-position: 50% 8%; border: 2px solid var(--marker); background: #FBF5EA; }
        .hero-h1 { font-size: clamp(3.5rem, 7.6vw, 7.6rem); margin: 1.4rem 0 1.6rem; letter-spacing: -0.03em; }
        .hero-em { background: linear-gradient(var(--marker), var(--marker)) no-repeat 0 82% / 0% 34%; padding: 0 .06em; margin: 0 -.06em;
          -webkit-box-decoration-break: clone; box-decoration-break: clone; animation: heroSweep 1.1s .45s var(--ease) forwards; }
        @keyframes heroSweep { to { background-size: 100% 34%; } }
        .hero-lede { font-size: clamp(1.15rem, 1.6vw, 1.3rem); line-height: 1.6; color: var(--slate); max-width: 31em; }
        .hero-ctas { display: flex; flex-wrap: wrap; gap: .8rem; margin: 2.2rem 0 1.4rem; }
        .hero-note { font-family: var(--mono); font-size: 13px; color: var(--slate); letter-spacing: .02em; max-width: 34em; }

        .hero-visual { position: relative; padding: 0 0 4.5rem 0; }
        .hero-visual::before { content: ''; position: absolute; z-index: 0; left: 6%; right: -4%; top: 8%; bottom: 14%; border-radius: 50%;
          background: radial-gradient(closest-side, rgba(255,211,110,.75), rgba(255,211,110,.25) 60%, transparent); filter: blur(10px); }
        .hero-frame { position: relative; z-index: 1; border-radius: 999px 999px 32px 32px; overflow: hidden; aspect-ratio: 1 / 1.08;
          background: linear-gradient(180deg, #FBF5EA, #F3E6D2); box-shadow: var(--shadow-lg); border: 1px solid var(--line); }
        .hero-frame img { position: absolute; left: 0; bottom: 0; width: 100%; height: 89%; object-fit: cover; object-position: 50% 0%; mix-blend-mode: multiply; }

        .tr { position: absolute; z-index: 2; left: -2.5rem; right: 2.5rem; bottom: 0; margin: 0; background: var(--card); border: 1px solid var(--line);
          border-radius: 20px; padding: 1.1rem 1.25rem 1rem; box-shadow: var(--shadow); }
        .tr-head { display: flex; align-items: center; gap: .6rem; font-family: var(--mono); font-size: 12px; letter-spacing: .12em; text-transform: uppercase; color: var(--slate); }
        .tr-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--signal); box-shadow: 0 0 0 4px rgba(191,78,44,.15); }
        .tr-count { margin-left: auto; }
        .tr-body { min-height: 6.6rem; padding: .7rem 0 .4rem; }
        .tr-jargon { font-family: var(--mono); font-size: 15px; color: var(--slate); }
        .tr-jargon s { text-decoration-thickness: 2px; text-decoration-color: var(--signal); }
        .tr-plain { font-family: var(--serif); font-size: clamp(1.45rem, 2.2vw, 1.75rem); line-height: 1.15; margin-top: .35rem; }
        .tr-mk { color: var(--ink); background: linear-gradient(var(--marker), var(--marker)) no-repeat 0 85% / 100% 40%; padding: 0 .06em;
          -webkit-box-decoration-break: clone; box-decoration-break: clone; }
        .tr-body:not(.still) .tr-jargon s { text-decoration-color: transparent; animation: trStrike .5s .5s ease forwards; }
        .tr-body:not(.still) .tr-plain { opacity: 0; transform: translateY(8px); animation: trIn .7s 1s var(--ease) forwards; }
        .tr-body:not(.still) .tr-mk { background-size: 0% 40%; animation: trMk .9s 1.35s var(--ease) forwards; }
        @keyframes trStrike { to { text-decoration-color: var(--signal); } }
        @keyframes trIn { to { opacity: 1; transform: none; } }
        @keyframes trMk { to { background-size: 100% 40%; } }
        .tr-next { min-height: 44px; margin-top: .2rem; padding: 0; border: 0; background: none; cursor: pointer; font: 700 14px var(--sans); color: var(--ink); display: inline-flex; align-items: center; gap: .4rem; text-decoration: underline; text-decoration-color: var(--marker); text-decoration-thickness: 3px; text-underline-offset: 4px; }

        @media (max-width: 920px) {
          .hero-grid { grid-template-columns: 1fr; }
          .hero-visual { max-width: 520px; width: 100%; margin: 0 auto; padding-bottom: 0; }
          .tr { position: relative; left: auto; right: auto; margin: -3.5rem 1rem 0; }
        }
        @media (max-width: 920px) { .hero-visual { order: -1; margin-bottom: 1.5rem; } }
        @media (max-width: 480px) {
          .hero-ctas .btn { width: 100%; }
          .tr { margin: -3rem .5rem 0; }
        }
        @media not all {
          .hero-em { animation: none; background-size: 100% 34%; }
          .tr-body .tr-jargon s, .tr-body .tr-plain, .tr-body .tr-mk { animation: none !important; }
          .tr-body .tr-jargon s { text-decoration-color: var(--signal); }
          .tr-body .tr-plain { opacity: 1; transform: none; }
          .tr-body .tr-mk { background-size: 100% 40%; }
        }
      `}</style>
    </section>
  );
}
