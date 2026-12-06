// The one-minute commercial, first thing on the home page.
export default function Commercial() {
  return (
    <section className="ad" aria-labelledby="ad-h">
      <div className="wrap ad-wrap">
        <p className="eyebrow" id="ad-h">Who I am, in one minute</p>
        <div className="ad-frame">
          <video controls playsInline preload="metadata" poster="/watch/poster-open.jpg?v=1">
            <source src="/watch/commercial.mp4?v=5" type="video/mp4" />
            <track kind="captions" srcLang="en" label="English" src="/watch/captions.vtt?v=3" />
          </video>
        </div>
      </div>
      <style>{`
        .ad { padding: 0 0 clamp(3rem, 7vw, 5.5rem); margin-top: clamp(-3rem, -4vw, -1rem); position: relative; }
        .ad-wrap { max-width: 980px; }
        .ad .eyebrow { margin-bottom: .9rem; }
        .ad-frame { border-radius: clamp(16px, 2.4vw, 28px); overflow: hidden; border: 1px solid var(--line); box-shadow: var(--shadow-lg); background: var(--ink); }
        .ad-frame video { display: block; width: 100%; height: auto; aspect-ratio: 16 / 9; }
      `}</style>
    </section>
  );
}
