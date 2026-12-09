import { useEffect, useRef, useState } from 'react';
import { Reveal } from './useOn';
import { saveSignup, requestWelcome } from './signup';
import ThankYou from './ThankYou';

// The Plain English Starter Kit: the free AI fundamentals, behind an email.
// Every count and description below is read off the games' own pages and data
// in cobbled-works (site/public/shortcuts), December 5, 2026: 5 levels and 20
// practice rounds per computer edition, 14 iPhone moves and 11 Android moves,
// plus this edition's own "Update your phone" move in each (scripts/games/additions).
// The games are served from this site's /play/ (copied and re-dressed from
// cobbled-works by scripts/games/sync.mjs); the keyboard cards are built by
// scripts/kit/render-card.mjs from the same shortcut data.
const CW = '/play'; // Tristian's edition, synced from cobbled-works by scripts/games/sync.mjs
const UNLOCK_KEY = 'tw-starter-kit';

const INSIDE = [
  {
    photo: '/kit/learning-at-home-2.jpg',
    tag: 'Practice game · Mac or Windows',
    title: 'Shortcut Climb',
    body: 'Five short levels, from copy and paste to handing your words and pictures to an AI helper. Twenty practice rounds, a friendly coach, and no clock running.',
  },
  {
    photo: '/kit/iphone-in-hand-2.jpg',
    tag: 'Phone guides · iPhone or Android',
    title: 'Phone moves',
    body: 'Screenshots, copy and paste, dragging a photo into a message, having your phone read to you. Each move acts itself out on a drawn phone while a voice reads the steps.',
  },
  {
    photo: '/kit/at-the-computer-2.jpg',
    tag: 'First lessons · iPhone, iPad or Windows',
    title: 'Start With Basics',
    body: 'Turning it on and off, the buttons, unlocking, charging, bigger words, the mouse, and what to do when it freezes. One calm step at a time.',
  },
  {
    photo: '/kit/at-the-computer.jpg',
    tag: 'Prompt library · any free AI',
    title: 'The Quick AI Index',
    body: 'Ready-made prompts for emails, quotes, texts, reviews and planning your week. Fill in a few blanks, copy, and paste into ChatGPT, Gemini, Claude or Copilot.',
  },
  {
    photo: '/kit/keyboard-card-mac.png',
    tag: 'Printable · Mac or Windows',
    title: 'The keyboard card',
    body: 'Every shortcut from the game on one page, with what it does in plain words. Print it and keep it beside your keyboard.',
    card: true,
  },
];

const DEVICES = [
  { id: 'iphone', label: 'iPhone', photo: '/kit/iphone-in-hand-2.jpg', links: [
    { href: `${CW}/phone/iphone/#update-phone`, title: 'First: update your iPhone', note: 'Watch it on a drawn iPhone, then do it on yours.' },
    { href: `${CW}/basics/iphone/`, title: 'Start With Basics: iPhone', note: 'The buttons, unlocking, charging, calls and bigger words.' },
    { href: `${CW}/phone/iphone/`, title: 'iPhone moves', note: 'Fifteen moves, from updating your iPhone to having it read to you.' },
  ] },
  { id: 'ipad', label: 'iPad', photo: '/kit/learning-at-home-2.jpg', links: [
    { href: `${CW}/basics/ipad/`, title: 'Start With Basics: iPad', note: 'The top button, the Dock, the keyboard, and turning the screen sideways.' },
  ] },
  { id: 'android', label: 'Android phone', photo: '/kit/android-in-hand-2.jpg', links: [
    { href: `${CW}/phone/android/#update-phone`, title: 'First: update your phone and Chrome', note: 'Watch it on a drawn phone, then do it on yours.' },
    { href: `${CW}/phone/android/`, title: 'Android moves', note: 'Twelve moves, from updating your phone to Circle to Search.' },
  ] },
  { id: 'mac', label: 'Mac', photo: '/kit/mac-laptop-2.jpg', links: [
    { href: `${CW}/mac/`, title: 'Shortcut Climb, Mac edition', note: 'Five levels and twenty practice rounds.' },
    { href: '/kit/keyboard-card-mac.pdf', title: 'Keyboard card for Mac', note: 'Two printable pages. Opens as a PDF.', download: true },
  ] },
  { id: 'windows', label: 'Windows computer', photo: '/kit/windows-laptop-2.jpg', links: [
    { href: `${CW}/windows/`, title: 'Shortcut Climb, Windows edition', note: 'Five levels and twenty practice rounds.' },
    { href: `${CW}/basics/windows/`, title: 'Start With Basics: Windows', note: 'Signing in, the mouse, the Start button, Wi-Fi and bigger text.' },
    { href: '/kit/keyboard-card-windows.pdf', title: 'Keyboard card for Windows', note: 'Two printable pages. Opens as a PDF.', download: true },
  ] },
];

function guessDevice() {
  if (typeof navigator === 'undefined') return 'iphone';
  const ua = navigator.userAgent || '';
  if (/Android/i.test(ua)) return 'android';
  if (/iPad/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1)) return 'ipad';
  if (/iPhone|iPod/i.test(ua)) return 'iphone';
  if (/Macintosh|Mac OS X/i.test(ua)) return 'mac';
  if (/Windows/i.test(ua)) return 'windows';
  return 'iphone';
}

function Gate({ onDone }) {
  const [status, setStatus] = useState('idle');
  const [first, setFirst] = useState('');
  const [last, setLast] = useState('');
  const [email, setEmail] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setStatus('loading');
    try {
      const result = await saveSignup({ first, last, email, door: 'reader' });
      try { localStorage.setItem(UNLOCK_KEY, JSON.stringify({ first: first.trim(), at: Date.now() })); } catch { /* private mode */ }
      onDone({ first: first.trim(), already: result === 'already', email: email.trim() });
    } catch (err) {
      console.error(err);
      setStatus('error');
    }
  };

  return (
    <form className="kit-gate" onSubmit={submit}>
      <p className="kit-gate-h">Get the kit, free</p>
      <p className="kit-gate-sub">Tell me where to find you, and everything opens on this page right away.</p>
      <div className="field-row">
        <label className="field">
          <span>First name</span>
          <input type="text" name="firstName" autoComplete="given-name" required maxLength={100} value={first} onChange={(e) => setFirst(e.target.value)} />
        </label>
        <label className="field">
          <span>Last name <i>(optional)</i></span>
          <input type="text" name="lastName" autoComplete="family-name" maxLength={100} value={last} onChange={(e) => setLast(e.target.value)} />
        </label>
      </div>
      <label className="field">
        <span>Email</span>
        <input type="email" name="email" autoComplete="email" inputMode="email" required maxLength={320} value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <button type="submit" className="btn btn-ink kit-gate-btn" disabled={status === 'loading'}>
        {status === 'loading' ? 'Opening…' : <>Open my Starter Kit <span className="arrow" aria-hidden>→</span></>}
      </button>
      {status === 'error' && (
        <p className="kit-err" role="alert">That didn’t save. Please try again, or email help@tristianwalker.com and we’ll send the links to you.</p>
      )}
      <p className="kit-fine">No cost and nothing to install from an app store. You’ll hear from me regularly with short, useful notes, and you can stop whenever you like.</p>
    </form>
  );
}

function Unlocked({ who, already }) {
  const [device, setDevice] = useState(guessDevice);
  const headRef = useRef(null);
  // Move focus to the confirmation once, right after signup, so a phone reader sees it.
  useEffect(() => { if (!already) headRef.current?.focus(); }, [already]);
  const d = DEVICES.find((x) => x.id === device) || DEVICES[0];
  return (
    <div className="kit-open" role="status">
      <p className="kit-open-h" tabIndex={-1} ref={headRef}>{already ? 'Welcome back' : 'You’re in'}{who ? `, ${who}` : ''}.</p>
      <p className="kit-open-sub">Which one are you learning on? Pick it, and I’ll show you where to start.</p>
      <div className="kit-tabs" role="radiogroup" aria-label="Your device">
        {DEVICES.map((x) => (
          <label key={x.id} className={`door${device === x.id ? ' door-on' : ''}`}>
            <input type="radio" name="device" value={x.id} checked={device === x.id} onChange={() => setDevice(x.id)} />
            {x.label}
          </label>
        ))}
      </div>
      <ul className="kit-links">
        {[...d.links, { href: '/starter-kit/prompts', title: 'The Quick AI Index', note: 'Ready-made prompts for emails, quotes and texts. Copy one into any free AI.' }].map((l) => (
          <li key={l.href}>
            <a href={l.href} className="kit-link" {...(l.download ? { download: '' } : {})}>
              <span className="kit-link-t">{l.title}</span>
              <span className="kit-link-n">{l.note}</span>
              <span className="kit-link-go" aria-hidden>{l.download ? '↓' : '→'}</span>
            </a>
          </li>
        ))}
      </ul>
      <p className="kit-tip">
        <b>Keep it one tap away.</b>{' '}
        {device === 'android'
          ? 'Open a guide in Chrome, tap the three dots at the top, then Add to Home screen.'
          : device === 'iphone' || device === 'ipad'
            ? 'Open a guide in Safari, tap the Share button, then Add to Home Screen.'
            : 'Bookmark the game in your browser so it’s there tomorrow.'}
        {' '}That way the guides are there whenever you want them.
        {(device === 'iphone' || device === 'android') && <> If your phone is a few years old, <a href={`/play/phone/${device}/#update-phone`}>watch how to update it first</a>.</>}
        {device === 'ipad' && <> If your iPad is a few years old, <a href="/starter-kit/older-phones">check it’s up to date first</a>.</>}
      </p>
    </div>
  );
}

export default function StarterKit() {
  const [open, setOpen] = useState(null);
  const [thanks, setThanks] = useState(null);

  // A fresh signup gets the thank-you window and, once switched on, the email.
  const onSignedUp = (o) => {
    setOpen(o);
    if (o.already) return;
    setThanks({ first: o.first, emailState: 'pending' });
    requestWelcome(o.email).then((emailState) => setThanks((t) => (t ? { ...t, emailState } : t)));
  };
  const closeThanks = () => {
    setThanks(null);
    setTimeout(() => document.getElementById('get')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
  };

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(UNLOCK_KEY) || 'null');
      if (saved) setOpen({ first: saved.first, already: true });
    } catch { /* nothing saved */ }
  }, []);

  return (
    <>
      {thanks && <ThankYou first={thanks.first} emailState={thanks.emailState} onClose={closeThanks} />}
      <section className="kit-hero" aria-labelledby="kit-h">
        <div className="wrap kit-hero-grid">
          <div className="kit-hero-copy">
            <p className="eyebrow">Free · AI fundamentals</p>
            <h1 id="kit-h" className="kit-h1">The Plain English <em className="kit-em">Starter Kit.</em></h1>
            <p className="kit-lede">
              AI is only as useful as your hands are quick. This kit teaches the handful of phone and computer
              moves that make an AI assistant feel easy, whether you run a crew from the truck, a shop from the
              counter, or you’re picking up a phone for the first time. Practice at your own pace, with nobody watching.
            </p>
            <ul className="kit-promise">
              <li>Every key and button named in full, so nothing is assumed</li>
              <li>No clock and no score to beat</li>
              <li>Works on iPhone, iPad, Android, Mac and Windows</li>
            </ul>
            <p className="kit-older">Phone a few years old? <a href="/starter-kit/older-phones">Here’s how to check it’s up to date.</a></p>
          </div>
          <div className="kit-hero-side">
            <div className="kit-arch" aria-hidden>
              <img src="/kit/crew-together.jpg" alt="" width="1168" height="657" />
            </div>
            <div className="kit-card" id="get">
              {open ? <Unlocked who={open.first} already={open.already} /> : <Gate onDone={onSignedUp} />}
            </div>
          </div>
        </div>
      </section>

      <section className="section kit-inside" aria-labelledby="inside-h">
        <div className="wrap">
          <Reveal className="kit-inside-head">
            <p className="eyebrow">What’s inside</p>
            <h2 id="inside-h" className="kit-h2">Five tools, <em>one solid foundation.</em></h2>
          </Reveal>
          <ul className="kit-grid">
            {INSIDE.map((t, i) => (
              <Reveal as="li" key={t.title} delay={i * 90} className="kit-tool">
                <div className={`kit-tool-img${t.card ? ' is-card' : ''}`}>
                  <img src={t.photo} alt="" loading="lazy" />
                </div>
                <p className="kit-tool-tag">{t.tag}</p>
                <h3 className="kit-tool-t">{t.title}</h3>
                <p className="kit-tool-b">{t.body}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="section kit-why" aria-labelledby="why-h">
        <div className="wrap kit-why-grid">
          <Reveal>
            <p className="eyebrow">Why I made it</p>
            <h2 id="why-h" className="kit-h2">The hard part of AI <em>isn’t the AI.</em></h2>
          </Reveal>
          <Reveal delay={120} className="kit-why-copy">
            <p>
              In every room I speak to, the people who struggle aren’t stuck on the AI. They’re stuck one step
              before it: copying the words, switching to the right window, getting a picture of the screen.
            </p>
            <p>
              So I built the practice I wish they’d had. Try a move with nothing at stake, get it wrong as many
              times as you like, and come back tomorrow. When you sit down with an AI helper, your hands will
              already know the way.
            </p>
            <a href="#get" className="btn btn-ink">Get the kit <span className="arrow" aria-hidden>→</span></a>
          </Reveal>
        </div>
      </section>

      <style>{`
        .kit-hero { padding: clamp(2rem, 5vw, 4rem) 0 clamp(4rem, 8vw, 6rem); position: relative; overflow: hidden; }
        .kit-hero-grid { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(2rem, 5vw, 5rem); align-items: start; }
        .kit-hero-copy { padding-top: clamp(1rem, 4vw, 3.5rem); }
        .kit-h1 { font-size: clamp(3.2rem, 6.6vw, 6.4rem); margin: 1.3rem 0 1.5rem; letter-spacing: -0.03em; }
        .kit-em { background: linear-gradient(var(--marker), var(--marker)) no-repeat 0 82% / 0% 34%; padding: 0 .06em; margin: 0 -.06em;
          -webkit-box-decoration-break: clone; box-decoration-break: clone; animation: kitSweep 1.1s .45s var(--ease) forwards; }
        @keyframes kitSweep { to { background-size: 100% 34%; } }
        .kit-lede { font-size: clamp(1.15rem, 1.6vw, 1.3rem); line-height: 1.6; color: var(--slate); max-width: 30em; }
        .kit-promise { list-style: none; padding: 0; margin: 2rem 0 0; display: grid; gap: .7rem; }
        .kit-promise li { display: flex; gap: .8rem; align-items: baseline; font-weight: 600; font-size: 1.05rem; }
        .kit-older { margin-top: 1.6rem; font-size: 1.05rem; color: var(--slate); }
        .kit-older a { color: var(--ink); font-weight: 700; text-decoration-color: var(--marker); text-decoration-thickness: 3px; text-underline-offset: 4px; }
        .kit-tip a { font-weight: 700; color: var(--ink); }
        .kit-promise li::before { content: ''; flex: none; width: 18px; height: 8px; border-radius: 2px; background: var(--marker); transform: translateY(-2px); }

        .kit-hero-side { position: relative; }
        .kit-arch { position: relative; height: 230px; border-radius: 999px 999px 0 0; overflow: hidden; margin: 0 2rem -2.5rem; border: 1px solid var(--line); box-shadow: var(--shadow); }
        .kit-arch img { width: 100%; height: 100%; object-fit: cover; object-position: 50% 18%; }
        .kit-card { position: relative; background: var(--card); border: 1px solid var(--line); border-radius: 28px; padding: clamp(1.5rem, 3.5vw, 2.3rem); box-shadow: var(--shadow-lg); }
        .kit-gate-h, .kit-open-h { font-family: var(--serif); font-size: 2.2rem; line-height: 1.05; scroll-margin-top: 110px; }
        .kit-open-h:focus { outline: none; }
        .kit-gate-sub, .kit-open-sub { color: var(--slate); margin: .5rem 0 1.4rem; line-height: 1.55; }
        .kit-gate-btn { width: 100%; margin-top: .4rem; }
        .kit-gate-btn[disabled] { opacity: .7; cursor: progress; }
        .kit-err { margin-top: 1rem; color: #A32E10; font-weight: 600; }
        .kit-fine { margin-top: 1rem; font-size: 16px; line-height: 1.55; color: var(--slate); }

        .kit-tabs { display: flex; flex-wrap: wrap; gap: .5rem; margin-bottom: 1.2rem; }
        .kit-links { list-style: none; padding: 0; margin: 0; display: grid; gap: .7rem; }
        .kit-link { display: grid; grid-template-columns: 1fr auto; column-gap: 1rem; padding: 1rem 1.1rem; border-radius: 16px; border: 2px solid var(--edge); text-decoration: none; background: var(--paper); transition: border-color .2s ease, transform .3s var(--ease), box-shadow .3s var(--ease); }
        .kit-link:hover { border-color: var(--ink); transform: translateY(-2px); box-shadow: var(--shadow); }
        .kit-link-t { font-weight: 800; font-size: 1.08rem; }
        .kit-link-n { grid-column: 1; font-size: 16px; line-height: 1.45; color: var(--slate); margin-top: .2rem; }
        .kit-link-go { grid-column: 2; grid-row: 1 / span 2; align-self: center; width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; background: var(--marker); font-weight: 800; }
        .kit-tip { margin-top: 1.3rem; padding: .9rem 1rem; border-left: 4px solid var(--marker); background: var(--paper-2); border-radius: 4px 12px 12px 4px; font-size: 16px; line-height: 1.55; }

        .kit-inside { background: var(--paper-2); }
        .kit-inside-head { max-width: 760px; }
        .kit-h2 { font-size: clamp(2.6rem, 5.4vw, 4.4rem); margin: 1.2rem 0 0; }
        .kit-inside .kit-h2 em { color: var(--signal); }
        .kit-grid { list-style: none; padding: 0; margin: clamp(2.5rem, 5vw, 3.5rem) 0 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr)); gap: 1.2rem; }
        .kit-tool { background: var(--card); border: 1px solid var(--line); border-radius: 24px; padding: .8rem .8rem 1.5rem; box-shadow: var(--shadow); transition: transform .4s var(--ease), box-shadow .4s var(--ease); }
        .kit-tool:hover { transform: translateY(-4px); box-shadow: var(--shadow-lg); }
        .kit-tool-img { aspect-ratio: 4 / 3; border-radius: 18px; overflow: hidden; background: var(--paper); }
        .kit-tool-img img { width: 100%; height: 100%; object-fit: cover; }
        .kit-tool-img.is-card { background: linear-gradient(160deg, #F3E6D2, #EAD8BD); display: grid; place-items: end center; padding: 1.1rem 1.4rem 0; }
        .kit-tool-img.is-card img { width: 78%; height: auto; object-fit: contain; border-radius: 6px 6px 0 0; box-shadow: 0 -2px 0 rgba(90,60,30,.04), 0 18px 34px -14px rgba(90,55,25,.45); transform: rotate(-2deg) translateY(6px); }
        .kit-tool-tag { font-family: var(--mono); font-size: 12px; letter-spacing: .08em; text-transform: uppercase; color: var(--slate); margin: 1.1rem .5rem 0; }
        .kit-tool-t { font-family: var(--serif); font-weight: 400; font-size: 1.9rem; line-height: 1.05; margin: .4rem .5rem .5rem; }
        .kit-tool-b { font-size: 1rem; line-height: 1.6; color: var(--slate); margin: 0 .5rem; }

        .kit-why { background: var(--paper); }
        .kit-why-grid { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(2rem, 6vw, 6rem); align-items: center; }
        .kit-why .kit-h2 em { color: var(--signal); }
        .kit-why-copy p { font-size: 1.15rem; line-height: 1.7; color: var(--slate); margin-bottom: 1.2rem; }
        .kit-why-copy .btn { margin-top: .6rem; }

        @media (max-width: 1080px) { .kit-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 900px) {
          .kit-hero-grid, .kit-why-grid { grid-template-columns: 1fr; }
          .kit-hero-copy { padding-top: 0; }
          .kit-arch { height: 180px; }
        }
        @media (max-width: 560px) { .kit-grid { grid-template-columns: 1fr; } .kit-arch { margin: 0 1rem -2rem; height: 150px; } }
        @media not all {
          .kit-em { animation: none; background-size: 100% 34%; }
          .kit-link, .kit-tool { transition: none; }
          .kit-link:hover, .kit-tool:hover { transform: none; }
        }
      `}</style>
    </>
  );
}
