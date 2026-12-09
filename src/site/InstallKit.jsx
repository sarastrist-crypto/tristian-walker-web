import { useEffect, useState } from 'react';
import { canPrompt, isStandalone, onPromptChange, platform, promptInstall } from './installKit.js';

// "Put the Starter Kit on your phone." One button where the phone allows it
// (Android, Chrome), plain steps where it doesn't (iPhone and iPad in Safari).
// Hidden once the kit is already running as an app.
export default function InstallKit({ compact = false }) {
  const [, force] = useState(0);
  const [done, setDone] = useState(false);
  useEffect(() => onPromptChange(() => force((n) => n + 1)), []);
  // The email's "Add it to my phone" link lands on #install; the page renders after load, so scroll once it exists.
  useEffect(() => { if (!compact && location.hash === '#install') document.getElementById('install')?.scrollIntoView({ block: 'center' }); }, [compact]);
  if (isStandalone() || done) return compact ? null : <p className="ik-done">You’re using the Starter Kit app. It works even without a signal.</p>;
  const p = platform();
  const share = (
    <svg className="ik-ico" viewBox="0 0 24 24" aria-hidden width="18" height="18"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5M5 11v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
  );
  let body;
  if (canPrompt()) {
    body = (
      <button type="button" className="btn btn-ink ik-btn" onClick={async () => { const r = await promptInstall(); if (r === 'accepted') setDone(true); }}>
        Add the Starter Kit app <span className="arrow" aria-hidden>→</span>
      </button>
    );
  } else if (p === 'iphone' || p === 'ipad') {
    body = (
      <ol className="ik-steps">
        <li>In Safari, tap the <b>Share</b> button {share} at the {p === 'ipad' ? 'top' : 'bottom'} of the screen.</li>
        <li>Scroll down and tap <b>Add to Home Screen</b>.</li>
        <li>Tap <b>Add</b>. The TW Starter Kit icon is now with your other apps.</li>
      </ol>
    );
  } else if (p === 'android') {
    body = (
      <ol className="ik-steps">
        <li>In Chrome, tap the <b>three dots</b> at the top right.</li>
        <li>Tap <b>Add to Home screen</b>, then <b>Install</b>.</li>
      </ol>
    );
  } else {
    body = <p className="ik-p">On your phone, open <b>tristianwalker.com/starter-kit</b> and come back to this step to add it as an app.</p>;
  }
  return (
    <div className={`ik${compact ? ' ik-compact' : ''}`} id="install">
      {!compact && <p className="ik-h">Keep it on your phone as an app</p>}
      {!compact && <p className="ik-p">One tap from your home screen, the same look as this page, and it still opens without a signal.</p>}
      {body}
      <style>{`
        .ik { margin-top: 1.25rem; padding: 1.1rem 1.15rem; background: var(--card, #FFFBF4); border: 1px solid var(--line); border-radius: 18px; border-top: 6px solid var(--marker); }
        .ik-compact { margin-top: .6rem; padding: .75rem .9rem; border-top-width: 1px; background: var(--paper-2); }
        .ik-h { font-family: var(--serif, 'Instrument Serif', serif); font-size: 26px; line-height: 1.1; margin: 0 0 .35rem; }
        .ik-p { margin: 0 0 .7rem; color: var(--ink-2); font-size: 16px; line-height: 1.5; }
        .ik-compact .ik-p { margin: 0; font-size: 15px; }
        .ik-steps { margin: 0; padding-left: 1.3rem; display: grid; gap: .45rem; font-size: 16px; line-height: 1.5; }
        .ik-compact .ik-steps { font-size: 15px; }
        .ik-ico { display: inline-block; vertical-align: -3px; }
        .ik-btn { width: 100%; min-height: 52px; justify-content: center; }
        .ik-done { margin-top: 1rem; font-size: 15px; color: var(--ink-2); }
      `}</style>
    </div>
  );
}
