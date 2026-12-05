import { useEffect, useState } from 'react';
import { BOOK_MAIL } from './useOn';

// On the Starter Kit page the section links point back to the home page.
const HOME = typeof window !== 'undefined' && window.location.pathname.replace(/\/$/, '') === '/starter-kit' ? '/' : '';
const LINKS = [
  { href: `${HOME}#show`, label: 'The show' },
  { href: `${HOME}#speaking`, label: 'Speaking' },
  { href: `${HOME}#rules`, label: 'What I teach' },
  { href: '/starter-kit', label: 'Starter Kit' },
  { href: `${HOME}#about`, label: 'About' },
];

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', onKey); };
  }, [open]);

  return (
    <>
    <header className={`nav${scrolled || open ? ' nav-scrolled' : ''}`}>
      <div className="wrap nav-row">
        <a href={HOME ? '/' : '#top'} className="nav-mark" aria-label={HOME ? 'Tristian Walker, home page' : 'Tristian Walker, back to top'}>
          <span className="nav-mono" aria-hidden>TW</span>
          <span className="nav-name">Tristian Walker</span>
        </a>
        <nav aria-label="Main" className="nav-links">
          {LINKS.map((l) => <a key={l.href} href={l.href}>{l.label}</a>)}
        </nav>
        <a href={BOOK_MAIL} className="btn btn-ink nav-cta">Book a talk</a>
        <a href={BOOK_MAIL} className="btn btn-marker nav-book">Book a talk</a>
        <button
          type="button"
          className="nav-burger"
          aria-expanded={open}
          aria-controls="nav-sheet"
          onClick={() => setOpen((o) => !o)}
        >
          <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
          <span aria-hidden className={`burger${open ? ' x' : ''}`}><i /><i /></span>
        </button>
      </div>


      <style>{`
        .nav { position: sticky; top: 0; z-index: 50; transition: background-color .3s ease, box-shadow .3s ease; }
        .nav-scrolled { background: rgba(247,240,228,0.9); -webkit-backdrop-filter: saturate(1.4) blur(14px); backdrop-filter: saturate(1.4) blur(14px); box-shadow: 0 1px 0 var(--rule); }
        .nav-row { display: flex; align-items: center; gap: 1.5rem; min-height: 76px; padding-top: env(safe-area-inset-top); }
        .nav-mark { display: inline-flex; align-items: center; gap: .7rem; text-decoration: none; margin-right: auto; min-height: 44px; }
        .nav-mono { display: grid; place-items: center; width: 38px; height: 38px; border-radius: 10px; background: var(--ink); color: var(--marker); font-family: var(--mono); font-weight: 600; font-size: 14px; letter-spacing: .02em; }
        .nav-name { font-weight: 800; font-size: 16px; letter-spacing: -.01em; white-space: nowrap; }
        @media (max-width: 419px) { .nav-name { display: none; } }
        .nav-links { display: flex; gap: .25rem; }
        .nav-links a { text-decoration: none; font-weight: 600; font-size: 15px; padding: .7rem .8rem; border-radius: 8px; color: var(--slate); transition: color .2s ease, background-color .2s ease; }
        .nav-links a:hover { color: var(--ink); background: rgba(255,211,110,0.45); }
        .nav-cta { min-height: 46px; padding: 0 1.25rem; font-size: 15px; }
        .nav-book { display: none; min-height: 48px; padding: 0 1.1rem; font-size: 15px; border-color: var(--ink); }
        .nav-burger { display: none; width: 48px; height: 48px; border-radius: 999px; border: 1px solid var(--edge); background: transparent; cursor: pointer; align-items: center; justify-content: center; }
        .burger { position: relative; width: 20px; height: 12px; display: block; }
        .burger i { position: absolute; left: 0; right: 0; height: 2px; background: var(--ink); border-radius: 2px; transition: transform .35s var(--ease), top .35s var(--ease); }
        .burger i:first-child { top: 0; } .burger i:last-child { top: 10px; }
        .burger.x i:first-child { top: 5px; transform: rotate(45deg); } .burger.x i:last-child { top: 5px; transform: rotate(-45deg); }
        .sheet { position: fixed; inset: 76px 0 0; background: var(--paper); z-index: 49; padding: 2rem 0 calc(2rem + env(safe-area-inset-bottom)); overflow-y: auto; }
        .sheet-links { display: flex; flex-direction: column; }
        .sheet-links a:not(.btn) { display: flex; align-items: baseline; gap: 1rem; padding: 1rem 0; border-bottom: 1px solid var(--rule); font-family: var(--serif); font-size: 2.4rem; line-height: 1.1; text-decoration: none; opacity: 0; transform: translateY(10px); transition: opacity .45s var(--ease), transform .45s var(--ease); }
        .sheet.open .sheet-links a { opacity: 1; transform: none; }
        .sheet-n { font-family: var(--mono); font-size: 13px; color: var(--slate); }
        @media (max-width: 1020px) {
          .nav-links, .nav-cta { display: none; }
          .nav-burger { display: inline-flex; }
          .nav-book { display: inline-flex; }
          .nav-row { gap: .6rem; }
        }
        @media (prefers-reduced-motion: reduce) {
          .sheet-links a:not(.btn) { opacity: 1; transform: none; transition: none; }
          .nav, .burger i, .nav-links a { transition: none; }
        }
      `}</style>
    </header>
      <div id="nav-sheet" className={`sheet${open ? ' open' : ''}`} hidden={!open}>
      <nav aria-label="Mobile" className="wrap sheet-links">
        {LINKS.map((l, i) => (
          <a key={l.href} href={l.href} onClick={() => setOpen(false)} style={{ transitionDelay: `${60 + i * 50}ms` }}>
            <span className="sheet-n">0{i + 1}</span>{l.label}
          </a>
        ))}
        <a href={BOOK_MAIL} className="btn btn-marker" onClick={() => setOpen(false)} style={{ marginTop: '1.5rem' }}>
          Book a talk <span className="arrow" aria-hidden>→</span>
        </a>
      </nav>
    </div>
    </>
  );
}
