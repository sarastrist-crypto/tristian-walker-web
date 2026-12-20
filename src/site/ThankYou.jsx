import InstallKit from './InstallKit.jsx';
import { useEffect, useRef } from 'react';

// The thank-you that pops out right after a Starter Kit signup: a card that
// lifts out of the page, a check that draws itself, and the basics in three
// lines. Closing it lands them on the unlocked kit underneath.
// Motion stays on even with Reduce Motion (Tristian's ruling for this site,
// December 6, 2026), so the animation is gentle rather than switched off.
export default function ThankYou({ first, emailState, onClose }) {
  const btnRef = useRef(null);
  const boxRef = useRef(null);

  useEffect(() => {
    btnRef.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab') {
        // Keep focus inside the window while it is open.
        const f = boxRef.current?.querySelectorAll('a[href], button');
        if (!f?.length) return;
        const firstEl = f[0]; const lastEl = f[f.length - 1];
        if (e.shiftKey && document.activeElement === firstEl) { e.preventDefault(); lastEl.focus(); }
        else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); firstEl.focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [onClose]);

  return (
    <div className="ty-back" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="ty" role="dialog" aria-modal="true" aria-labelledby="ty-h" ref={boxRef}>
        <svg className="ty-check" viewBox="0 0 64 64" aria-hidden>
          <circle cx="32" cy="32" r="29" className="ty-ring" />
          <path d="M19 33.5l8.5 8.5L45.5 23" className="ty-tick" />
        </svg>
        <h2 id="ty-h" className="ty-h"><span className="ty-mark">Thank you{first ? `, ${first}` : ''}.</span></h2>
        <p className="ty-p ty-l1">We’ve got your information. We’re looking forward to supporting you as you go.</p>
        <p className="ty-sub ty-l2">Here are the basics to start with:</p>
        <ol className="ty-list ty-l3">
          <li><b>Pick your phone or computer</b> on the next screen, and start with the first guide.</li>
          <li><b>Try the Quick AI Index</b>, ready-made prompts for emails, quotes and texts. <a href="/starter-kit/prompts">Open it</a></li>
          <li><b>Keep it on your phone as an app,</b> one tap from your home screen.<InstallKit compact /></li>
          <li><b>Practice a little at a time.</b> Five minutes a day is plenty.</li>
        </ol>
        <p className="ty-note ty-l4">
          {emailState === 'sent'
            ? <>A thank-you note is on its way to your inbox, with these links in it. </>
            : null}
          You’ll hear from me regularly with short, useful notes. Whenever you’d like to stop, use the link at the
          bottom of any email, or simply reply and tell me.
        </p>
        <button type="button" ref={btnRef} className="btn btn-ink ty-btn ty-l5" onClick={onClose}>
          Open my Starter Kit <span className="arrow" aria-hidden>→</span>
        </button>
      </div>
      <style>{`
        .ty-back { position: fixed; inset: 0; z-index: 200; display: grid; place-items: center; padding: 1.2rem;
          background: rgba(43, 33, 26, .48); backdrop-filter: blur(3px); animation: tyFade .35s ease both; overflow-y: auto; }
        .ty { position: relative; width: min(560px, 100%); background: var(--card); border-radius: 28px; padding: clamp(1.6rem, 4vw, 2.4rem);
          box-shadow: var(--shadow-lg); border: 1px solid var(--line); transform-origin: 50% 80%;
          animation: tyPop .6s cubic-bezier(.2, 1.3, .35, 1) both; }
        .ty::before { content: ''; position: absolute; inset: 0 0 auto 0; height: 8px; border-radius: 28px 28px 0 0; background: var(--marker); }
        .ty-check { width: 64px; height: 64px; display: block; margin-bottom: .6rem; }
        .ty-ring { fill: var(--marker); stroke: var(--ink); stroke-width: 2.5; stroke-dasharray: 190; stroke-dashoffset: 190; animation: tyDraw .7s .25s ease forwards; }
        .ty-tick { fill: none; stroke: var(--ink); stroke-width: 5; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 44; stroke-dashoffset: 44; animation: tyDraw .45s .75s ease forwards; }
        .ty-h { font-size: clamp(2.3rem, 6vw, 3.1rem); line-height: 1.02; }
        .ty-mark { background: linear-gradient(var(--marker), var(--marker)) no-repeat 0 85% / 0% 32%; animation: tySweep .8s .55s var(--ease) forwards;
          -webkit-box-decoration-break: clone; box-decoration-break: clone; }
        .ty-p { font-size: 1.15rem; line-height: 1.55; margin-top: .9rem; }
        .ty-sub { font-weight: 800; margin-top: 1.2rem; }
        .ty-list { margin: .5rem 0 0; padding-left: 1.3rem; display: grid; gap: .55rem; font-size: 1.02rem; line-height: 1.5; }
        .ty-list a { font-weight: 700; text-decoration-color: var(--marker); text-decoration-thickness: 3px; text-underline-offset: 4px; }
        .ty-note { margin-top: 1.2rem; padding: .85rem 1rem; background: var(--paper-2); border-left: 4px solid var(--marker); border-radius: 4px 12px 12px 4px; font-size: 15.5px; line-height: 1.5; color: var(--ink-2); }
        .ty-btn { width: 100%; margin-top: 1.3rem; }
        .ty-l1, .ty-l2, .ty-l3, .ty-l4, .ty-l5 { animation: tyRise .5s var(--ease) both; }
        .ty-l1 { animation-delay: .35s; } .ty-l2 { animation-delay: .45s; } .ty-l3 { animation-delay: .55s; } .ty-l4 { animation-delay: .65s; } .ty-l5 { animation-delay: .75s; }
        @keyframes tyFade { from { opacity: 0; } }
        @keyframes tyPop { from { opacity: 0; transform: translateY(40px) scale(.86); } }
        @keyframes tyRise { from { opacity: 0; transform: translateY(10px); } }
        @keyframes tyDraw { to { stroke-dashoffset: 0; } }
        @keyframes tySweep { to { background-size: 100% 32%; } }
      `}</style>
    </div>
  );
}
