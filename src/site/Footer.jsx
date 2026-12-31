import { BOOK_MAIL, SHOW } from './useOn';
import { TALK_MAIL } from './Work';

export default function Footer() {
  return (
    <footer className="foot on-ink">
      <div className="wrap">
        <div className="foot-cta">
          <h2 className="foot-h">Let’s make AI <em>plain</em> for your people.</h2>
          <div className="foot-btns">
            <a href={BOOK_MAIL} className="btn btn-marker">Book a talk <span className="arrow" aria-hidden>→</span></a>
            <a href={TALK_MAIL} className="btn btn-line foot-talk">Talk about your business</a>
          </div>
        </div>
        <div className="foot-grid">
          <div>
            <p className="foot-name">Tristian Walker</p>
            <p className="foot-tag">Speaker and educator. Host of <span style={{ whiteSpace: 'nowrap' }}>Job-Sized AI</span>, for small business owners. Valrico, Florida.</p>
          </div>
          <div>
            <p className="foot-k">Reach me</p>
            <a className="foot-a" href="mailto:tristian@cobbledworks.com">tristian@cobbledworks.com</a>
            <a className="foot-a" href="tel:+18139556273">813-955-6273</a>
          </div>
          <div>
            <p className="foot-k">Elsewhere</p>
            <a className="foot-a" href={SHOW} target="_blank" rel="noreferrer">Job-Sized AI with Tristian</a>
            <a className="foot-a" href="https://cobbledworks.com" target="_blank" rel="noreferrer">CobbledWorks</a>
            <a className="foot-a" href="https://doorwaytour.com" target="_blank" rel="noreferrer">Doorway Tour</a>
          </div>
        </div>
        <p className="foot-fine">© {new Date().getFullYear()} Tristian Walker</p>
      </div>
      <style>{`
        .foot { padding: clamp(4.5rem, 9vw, 7rem) 0 calc(2rem + env(safe-area-inset-bottom)); }
        .foot-cta { display: flex; flex-wrap: wrap; align-items: end; justify-content: space-between; gap: 2rem; padding-bottom: clamp(3rem, 6vw, 4.5rem); border-bottom: 1px solid rgba(247,240,228,.16); }
        .foot-h { font-size: clamp(2.8rem, 6vw, 5.4rem); max-width: 12em; color: var(--paper); }
        .foot-h em { color: var(--marker); }
        .foot-btns { display: flex; flex-wrap: wrap; gap: .75rem; }
        .foot-talk { color: var(--paper); border-color: rgba(247,240,228,.5); }
        @media (max-width: 480px) { .foot-btns, .foot-btns .btn { width: 100%; justify-content: center; } }
        .foot-grid { display: grid; grid-template-columns: 1.4fr 1fr 1fr; gap: 2rem; padding: 2.5rem 0; }
        .foot-name { font-weight: 800; font-size: 1.1rem; color: var(--paper); }
        .on-ink .foot-tag { margin-top: .5rem; max-width: 24em; line-height: 1.6; }
        .on-ink .foot-k { font-family: var(--mono); font-size: 12px; letter-spacing: .12em; text-transform: uppercase; margin-bottom: .5rem; }
        .foot-a { display: flex; align-items: center; min-height: 44px; color: var(--paper); text-decoration: none; font-weight: 600; width: fit-content; }
        .foot-a:hover { text-decoration: underline; text-decoration-color: var(--marker); text-decoration-thickness: 3px; text-underline-offset: 5px; }
        .on-ink .foot-fine { font-family: var(--mono); font-size: 12px; padding-top: 1.5rem; border-top: 1px solid rgba(247,240,228,.12); }
        @media (max-width: 760px) { .foot-grid { grid-template-columns: 1fr; } }
      `}</style>
    </footer>
  );
}
