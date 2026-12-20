import { Reveal } from './useOn';

// Home page pointer to /starter-kit. Counts come from the kit page's own
// source notes (the games' data in cobbled-works, read December 5, 2026).
export default function KitTeaser() {
  return (
    <section className="section kteaser" aria-labelledby="kteaser-h">
      <div className="wrap kteaser-card">
        <Reveal className="kteaser-media">
          <img src="/kit/shop-together.jpg" alt="A shop owner laughing as she works something out on her phone, with a young employee pointing at the laptop beside her" width="1168" height="880" loading="lazy" />
        </Reveal>
        <Reveal delay={120} className="kteaser-copy">
          <p className="eyebrow">Free · AI fundamentals</p>
          <h2 id="kteaser-h" className="kteaser-h">AI works better when <em>your phone does.</em></h2>
          <p className="kteaser-lede">
            Before AI can work like a real assistant, you need a few basic moves on your phone and your
            computer: copy and paste, switching apps, talking instead of typing. Most of us were never shown
            them, whether we run a crew from the truck or a desk from home. The Plain English Starter Kit
            teaches them for free, with a shortcut game, step-by-step phone guides and a keyboard card to print.
          </p>
          <a href="/starter-kit" className="btn btn-ink">Get the Starter Kit <span className="arrow" aria-hidden>→</span></a>
        </Reveal>
      </div>

      <style>{`
        .kteaser { padding-top: 0; }
        .kteaser-card { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(2rem, 5vw, 4.5rem); align-items: center;
          background: var(--card); border: 1px solid var(--line); border-radius: 32px; padding: clamp(1rem, 2vw, 1.4rem); box-shadow: var(--shadow-lg); }
        .kteaser-media { border-radius: 24px; overflow: hidden; aspect-ratio: 4 / 3; }
        .kteaser-media img { width: 100%; height: 100%; object-fit: cover; object-position: 50% 35%; }
        .kteaser-copy { padding: clamp(.5rem, 2vw, 1.5rem) clamp(.5rem, 3vw, 2.5rem) clamp(1rem, 2vw, 1.5rem) 0; }
        .kteaser-h { font-size: clamp(2.4rem, 4.6vw, 3.8rem); margin: 1.1rem 0 1.2rem; }
        .kteaser-h em { color: var(--signal); }
        .kteaser-lede { font-size: 1.12rem; line-height: 1.7; color: var(--slate); margin-bottom: 1.8rem; max-width: 30em; }
        @media (max-width: 860px) {
          .kteaser-card { grid-template-columns: 1fr; }
          .kteaser-copy { padding: 0 .6rem 1rem; }
        }
        @media (max-width: 480px) { .kteaser-copy .btn { width: 100%; } }
      `}</style>
    </section>
  );
}
