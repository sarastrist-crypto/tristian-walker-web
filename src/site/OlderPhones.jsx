import { useState } from 'react';

// "Older phone? Start here." Every step below is taken from the vendor's own
// help page, read through Firecrawl on December 5, 2026:
//   Apple, Update your iPhone or iPad                 support.apple.com/en-us/118575
//   Apple, If your iPhone or iPad won't update        support.apple.com/en-us/108905
//   Apple, iPhone models compatible with iOS 27       support.apple.com/guide/iphone/iphe3fa5df43/ios
//   Google, Check & update your Android version       support.google.com/android/answer/7680439
//   Google, Update Google Chrome (Android)            support.google.com/chrome/answer/95414
//   Samsung, How to update your Galaxy phone          samsung.com/us/support/answer/ANS10002027
// When Apple or Google changes a page, re-read it and change the step and the
// date together. Nothing here is written from memory.
const READ = 'December 5, 2026';

const IPHONE = [
  { t: 'See which version you have', steps: ['Open Settings.', 'Tap General, then tap About.', 'The line called iOS Version is the one you’re on.'] },
  { t: 'Get ready', steps: ['Plug your iPhone into its charger.', 'Connect to Wi-Fi.', 'Back up your iPhone first, with iCloud or your computer.'] },
  { t: 'Update it', steps: ['Open Settings.', 'Tap General, then tap Software Update.', 'If an update is waiting, tap Download and Install, then follow the steps on the screen.'] },
  { t: 'Let it update itself from now on', steps: ['In Software Update, tap Automatic Updates.', 'Turn on Automatically Install.', 'Your iPhone will update overnight while it’s charging and on Wi-Fi, and it tells you first.'] },
];
const IPHONE_STUCK = [
  ['It says there isn’t enough room', 'Open Settings, tap General, then tap iPhone Storage, and tap Enable next to Offload Unused Apps. You can also delete apps you don’t use.'],
  ['The download is taking forever', 'Use Wi-Fi, and don’t download anything else while it updates. You can keep using your iPhone while it downloads.'],
  ['It says “Unable to Check for Update”', 'Try again on the same Wi-Fi. If you still see it, try a different Wi-Fi network.'],
  ['The update stopped partway', 'Keep it plugged in. If the battery ran out, charge it and turn it back on, and the update will finish.'],
];

const ANDROID = [
  { t: 'See which version you have', steps: ['Open the Settings app.', 'Tap About phone, then tap Android version.'] },
  { t: 'Get ready', steps: ['Connect to Wi-Fi.', 'Charge your phone to at least 75 percent. Updates can be large and take a while.'] },
  { t: 'Update it', steps: ['When your phone shows an update notice, open it and tap the update button.', 'Or open Settings, tap System, then tap Software updates, and follow the steps on the screen.'] },
  { t: 'Update Chrome, your web browser', steps: ['Open the Play Store app.', 'Tap your profile picture at the top right.', 'Tap Manage apps & device.', 'Under Updates available, find Chrome and tap Update.'] },
];
const ANDROID_STUCK = [
  ['It says there isn’t enough space', 'Make some room on your phone, then try again. Google has a page on freeing up space: support.google.com/android/answer/7431795.'],
  ['The update didn’t finish', 'Your phone tries again by itself over the next few days and lets you know. Open the notice when it comes and tap the update button.'],
  ['I have a Samsung Galaxy', 'Open Settings and tap Software update (some models say System updates), then Download and install. While it installs you can’t use the phone, even for calls, so pick a quiet time.'],
  ['I can’t find these menus', 'Menus can differ from one phone maker to another. Your phone maker or phone company can tell you what your phone gets.'],
];

function Steps({ list }) {
  return (
    <ol className="op-steps">
      {list.map((s, i) => (
        <li key={s.t} className="op-step">
          <span className="op-n" aria-hidden>{i + 1}</span>
          <div>
            <h3 className="op-t">{s.t}</h3>
            <ul className="op-list">{s.steps.map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
        </li>
      ))}
    </ol>
  );
}

function Stuck({ list }) {
  return (
    <div className="op-stuck">
      <h3 className="op-stuck-h">If it won’t update</h3>
      {list.map(([q, a]) => (
        <details key={q} className="op-q">
          <summary>{q}</summary>
          <p>{a}</p>
        </details>
      ))}
    </div>
  );
}

export default function OlderPhones() {
  const [os, setOs] = useState(() => (typeof navigator !== 'undefined' && /Android/i.test(navigator.userAgent) ? 'android' : 'iphone'));

  return (
    <section className="section op" aria-labelledby="op-h">
      <div className="wrap op-wrap">
        <a href="/starter-kit" className="op-back">← Back to the Starter Kit</a>
        <p className="eyebrow">Older phone? Start here</p>
        <h1 id="op-h" className="op-h1">A phone a few years old <em>works just fine.</em></h1>
        <p className="op-lede">
          It may just need an update first. Apple and Google both say keeping your phone up to date is one of the best ways to keep it safe. Here’s how to
          check, one step at a time.
        </p>

        <fieldset className="op-pick">
        <legend className="op-legend">Choose your phone, and the steps below change to match it:</legend>
        <div className="op-tabs">
          {[['iphone', 'iPhone'], ['android', 'Android phone']].map(([v, l]) => (
            <label key={v} className={`door${os === v ? ' door-on' : ''}`}>
              <input type="radio" name="os" value={v} checked={os === v} onChange={() => setOs(v)} />
              {l}
            </label>
          ))}
        </div>
        </fieldset>

        <a className="op-watch" href={os === 'iphone' ? '/play/phone/iphone/#update-phone' : '/play/phone/android/#update-phone'}>
          <span className="op-watch-play" aria-hidden>
            <svg viewBox="0 0 24 24" width="26" height="26"><path d="M8 5.5v13l11-6.5z" fill="currentColor" /></svg>
          </span>
          <span><b>Watch how to update on a drawn phone</b><small>Grace walks you through every tap, one step at a time.</small></span>
        </a>
        <p className="op-or">Or read the steps here:</p>

        {os === 'iphone' ? (
          <>
            <Steps list={IPHONE} />
            <Stuck list={IPHONE_STUCK} />
            <div className="op-note">
              <h3>If your iPhone is too old for the newest version</h3>
              <p>
                The newest version, iOS 27, runs on the iPhone 11 and anything newer, and on the iPhone SE
                (2nd generation) and newer. An older iPhone can’t take it, and that’s alright: Software Update
                still shows the newest version your iPhone can use. Install that one.
              </p>
              <p>Not sure which iPhone you have? Open Settings, tap General, then tap About. That screen shows your model and your iOS version.</p>
            </div>
          </>
        ) : (
          <>
            <Steps list={ANDROID} />
            <Stuck list={ANDROID_STUCK} />
            <div className="op-note">
              <h3>If your phone is too old for the newest version</h3>
              <p>
                Older phones can’t always run the newest Android, and when updates arrive depends on who made your
                phone and on your phone company. Install whatever update your phone offers.
              </p>
              <p>
                The most important part for the Starter Kit is Chrome. Chrome works on Android 10 and newer. If
                your phone is on an older Android, use a computer, a tablet, or a family member’s phone for the games.
              </p>
            </div>
          </>
        )}

        <div className="op-kit">
          <h2 className="op-kit-h">What this means for the Starter Kit</h2>
          <p>
            The games open in your phone’s web browser, Safari on an iPhone and Chrome on Android, so there’s
            nothing to install. Once your phone is up to date, they’ll look and work the way they should.
          </p>
          <p>
            If your phone can’t update, a computer or tablet works just as well. If you get stuck, email{' '}
            <a href="mailto:help@tristianwalker.com">help@tristianwalker.com</a>.
          </p>
          <a href="/starter-kit" className="btn btn-ink">Back to the Starter Kit <span className="arrow" aria-hidden>→</span></a>
        </div>

        <p className="op-src">
          These steps come from Apple’s, Google’s and Samsung’s own help pages, read on {READ}. If your screen looks a little
          different, your phone may be on an older version, and the words should still be close.
        </p>
      </div>

      <style>{`
        .op { padding-top: clamp(1.5rem, 4vw, 3rem); }
        .op-wrap { max-width: 820px; }
        .op-back { display: inline-flex; min-height: 44px; align-items: center; font-weight: 700; text-decoration: none; color: var(--slate); margin-bottom: 1.2rem; }
        .op-back:hover { color: var(--ink); }
        .op-h1 { font-size: clamp(2.8rem, 6vw, 4.8rem); margin: 1.2rem 0 1.2rem; letter-spacing: -0.02em; }
        .op-h1 em { color: var(--signal); }
        .op-lede { font-size: clamp(1.15rem, 1.6vw, 1.3rem); line-height: 1.6; color: var(--slate); max-width: 34em; }
        .op-pick { border: 0; padding: 0; margin: 2rem 0 1.6rem; }
        .op-legend { font-weight: 700; font-size: 1.08rem; margin-bottom: .8rem; padding: 0; }
        .op-tabs { display: flex; flex-wrap: wrap; gap: .6rem; }
        .op-tabs .door { min-height: 52px; font-size: 17px; padding: 0 1.4rem; }
        .op-watch { display: flex; align-items: center; gap: 1.1rem; padding: 1.1rem 1.3rem; border-radius: 22px; background: var(--ink); color: var(--paper); text-decoration: none; box-shadow: var(--shadow-lg); transition: transform .3s var(--ease); }
        .op-watch:hover { transform: translateY(-2px); }
        .op-watch-play { flex: none; width: 56px; height: 56px; border-radius: 50%; display: grid; place-items: center; background: var(--marker); color: var(--ink); }
        .op-watch b { display: block; font-size: 1.2rem; font-weight: 800; }
        .op-watch small { display: block; font-size: 1.02rem; color: var(--stone); margin-top: .2rem; line-height: 1.45; }
        .op-or { margin: 1.6rem 0 1rem; font-weight: 700; color: var(--slate); }
        @media (prefers-reduced-motion: reduce) { .op-watch { transition: none; } .op-watch:hover { transform: none; } }
        .op-steps { list-style: none; padding: 0; margin: 0; display: grid; gap: 1rem; }
        .op-step { display: grid; grid-template-columns: auto 1fr; gap: 1.1rem; background: var(--card); border: 1px solid var(--line); border-radius: 22px; padding: 1.4rem 1.4rem 1.5rem; box-shadow: var(--shadow); }
        .op-n { width: 44px; height: 44px; border-radius: 50%; display: grid; place-items: center; background: var(--marker); font-weight: 800; font-size: 1.15rem; }
        .op-t { font-family: var(--sans); font-weight: 800; font-size: 1.3rem; line-height: 1.3; margin: .45rem 0 .6rem; }
        .op-list { margin: 0; padding-left: 1.2rem; display: grid; gap: .45rem; }
        .op-list li { font-size: 1.12rem; line-height: 1.55; }
        .op-stuck { margin-top: 2rem; }
        .op-stuck-h, .op-note h3 { font-family: var(--serif); font-weight: 400; font-size: 2rem; line-height: 1.1; margin-bottom: .8rem; }
        .op-q { border-top: 1px solid var(--edge); }
        .op-q:last-child { border-bottom: 1px solid var(--edge); }
        .op-q summary { cursor: pointer; min-height: 56px; display: flex; align-items: center; gap: .8rem; font-weight: 700; font-size: 1.12rem; list-style: none; }
        .op-q summary::-webkit-details-marker { display: none; }
        .op-q summary::before { content: '+'; flex: none; width: 28px; height: 28px; border-radius: 8px; display: grid; place-items: center; border: 2px solid var(--edge); font-weight: 800; }
        .op-q[open] summary::before { content: '−'; background: var(--marker); border-color: var(--ink); }
        .op-q p { font-size: 1.08rem; line-height: 1.6; color: var(--ink-2); padding: 0 0 1.1rem 2.6rem; }
        .op-note { margin-top: 2rem; padding: 1.4rem 1.5rem; background: var(--paper-2); border-left: 5px solid var(--marker); border-radius: 6px 18px 18px 6px; }
        .op-note p { font-size: 1.08rem; line-height: 1.65; margin-top: .6rem; }
        .op-kit { margin-top: 3rem; padding: clamp(1.5rem, 3.5vw, 2.3rem); background: var(--card); border: 1px solid var(--line); border-radius: 28px; box-shadow: var(--shadow-lg); }
        .op-kit-h { font-size: clamp(2rem, 4vw, 2.8rem); margin-bottom: 1rem; }
        .op-kit p { font-size: 1.1rem; line-height: 1.65; color: var(--ink-2); margin-bottom: 1rem; }
        .op-kit .btn { margin-top: .4rem; }
        .op-src { margin-top: 2rem; font-size: 16px; line-height: 1.6; color: var(--ink-2); }
        @media (max-width: 480px) { .op-step { grid-template-columns: 1fr; gap: .4rem; } .op-kit .btn { width: 100%; } }
      `}</style>
    </section>
  );
}
