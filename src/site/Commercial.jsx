import { useRef, useState } from 'react';

// The one-minute commercial, right under the hero. Captions start off; the
// button under the player turns them on and off (phones hide the player's own
// CC control until full screen, so this one is always there).
export default function Commercial() {
  const vid = useRef(null);
  const [cc, setCc] = useState(false);
  function toggle() {
    const t = vid.current && vid.current.textTracks && vid.current.textTracks[0];
    const next = !cc;
    if (t) t.mode = next ? 'showing' : 'disabled';
    setCc(next);
  }
  return (
    <section className="ad" aria-labelledby="ad-h">
      <div className="wrap ad-wrap">
        <p className="eyebrow" id="ad-h">Who I am, in one minute</p>
        <div className="ad-frame">
          <video ref={vid} controls playsInline preload="metadata" poster="/watch/poster-open.jpg?v=1">
            <source src="/watch/commercial.mp4?v=5" type="video/mp4" />
            <track kind="captions" srcLang="en" label="English" src="/watch/captions.vtt?v=3" />
          </video>
        </div>
        <button type="button" className="ad-cc" aria-pressed={cc} onClick={toggle}>
          <span className="ad-cc-box" aria-hidden>CC</span>
          Captions: {cc ? 'On' : 'Off'}
        </button>
      </div>
      <style>{`
        .ad { padding: 0 0 clamp(3rem, 7vw, 5.5rem); margin-top: clamp(-3rem, -4vw, -1rem); position: relative; }
        .ad-wrap { max-width: 980px; }
        .ad .eyebrow { margin-bottom: .9rem; }
        .ad-frame { border-radius: clamp(16px, 2.4vw, 28px); overflow: hidden; border: 1px solid var(--line); box-shadow: var(--shadow-lg); background: var(--ink); }
        .ad-frame video { display: block; width: 100%; height: auto; aspect-ratio: 16 / 9; }
        .ad-cc { margin-top: .9rem; min-height: 48px; padding: 0 1.2rem 0 .7rem; display: inline-flex; align-items: center; gap: .6rem;
          border: 2px solid var(--ink); border-radius: 999px; background: transparent; color: var(--ink); font: 700 16px var(--sans); cursor: pointer; }
        .ad-cc-box { font: 700 12px var(--mono); letter-spacing: .06em; padding: .2rem .35rem; border: 2px solid currentColor; border-radius: 5px; }
        .ad-cc[aria-pressed="true"] { background: var(--ink); color: var(--paper); }
        .ad-cc:focus-visible { outline: 3px solid var(--signal); outline-offset: 3px; }
      `}</style>
    </section>
  );
}
