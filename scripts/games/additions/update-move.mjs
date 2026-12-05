// "Update your phone": an animated move for this edition's iPhone and Android
// guidebooks (Tristian, December 5, 2026: "This needs to be part of the app and
// animated like all the other activities"). scripts/games/sync.mjs lays it into
// public/play/phone/ after every sync: the move and its group go first in each
// guide, the drawing goes into guide.js's SCENE table, its styles into guide.css,
// and Grace's recordings (scripts/games/record-update-voice.py) into voice.json.
//
// Every step is from the vendor's own help page, read through Firecrawl on
// December 5, 2026 (the same reads as src/site/OlderPhones.jsx):
//   Apple 118575 Update your iPhone or iPad, Apple iOS 27 compatible models,
//   Google 7680439 Check & update your Android version, Google 95414 Update Chrome,
//   Samsung ANS10002027 How to update your Galaxy phone or tablet.
// The version numbers on the drawn screens are illustration, not a claim.

export const GROUP = {
  level: 'start',
  title: '*First:* update your phone',
  lede: 'A phone a few years old works fine once it’s updated. Watch how, then do it on your own phone.',
};

export const MOVES = {
  ios: {
    key: 'update-phone', icon: 'update', scene: 'update', level: 'start',
    title: 'Update your iPhone', sub: 'Settings › General › Software Update',
    why: 'An up-to-date iPhone is safer, and it shows these lessons the way they should look.',
    alt: 'A drawn iPhone: Wi-Fi and charging come on, Settings opens General, About shows the iOS version, Software Update downloads and installs, and Automatically Install is switched on.',
    steps: [
      { text: 'Plug your iPhone into its charger, and connect to Wi-Fi.', beats: [{ do: ['in:bolt'], ms: 900 }, { do: ['in:wifi', 'cls:wifirow:hot'], ms: 1500 }, { do: ['rm:wifirow:hot'], ms: 300 }] },
      { text: 'Open *Settings*, then tap *General*.', beats: [{ do: ['go:@r1'], ms: 900 }, { do: ['tap', 'cls:r1:hot'], ms: 1200 }, { do: ['in:pgen'], ms: 1100 }] },
      { text: 'Tap *About*. The line that says *iOS Version* is the one you’re on.', beats: [{ do: ['go:@gabout'], ms: 900 }, { do: ['tap', 'cls:gabout:hot'], ms: 1100 }, { do: ['in:pabout'], ms: 900 }, { do: ['cls:ver:hot'], ms: 1800 }] },
      { text: 'Tap *General* at the top left to go back, then tap *Software Update*.', beats: [{ do: ['go:@back1'], ms: 900 }, { do: ['tap', 'cls:back1:hot'], ms: 1100 }, { do: ['out:pabout'], ms: 900 }, { do: ['go:@gsu'], ms: 800 }, { do: ['tap', 'cls:gsu:hot'], ms: 1100 }, { do: ['in:psu'], ms: 1100 }] },
      { text: 'If an update is waiting, tap *Download and Install*. It can take a while, so follow the steps on the screen.', beats: [{ do: ['go:@dl'], ms: 900 }, { do: ['tap', 'cls:dl:hot'], ms: 1100 }, { do: ['lift', 'in:prog', 'cls:bar:run'], ms: 3200 }, { do: ['cls:bar:done', 'cls:prog:done'], ms: 1800 }] },
      { text: 'Tap *Automatic Updates* and turn on *Automatically Install*. Now it updates overnight while it charges.', beats: [{ do: ['go:@auto'], ms: 900 }, { do: ['tap', 'cls:auto:hot'], ms: 1100 }, { do: ['in:pauto'], ms: 900 }, { do: ['go:@autotog'], ms: 800 }, { do: ['tap', 'cls:autotog:on'], ms: 1100 }, { do: ['lift', 'cls:autorow:hot'], ms: 2000 }] },
    ],
    note: 'Back up your iPhone first, with iCloud or your computer. Is your iPhone too old for the newest version? Software Update still shows the newest one your iPhone can use. *Install that one.* The newest, iOS 27, runs on the iPhone 11 and newer, and the iPhone SE (2nd generation) and newer.',
    sources: [
      { name: 'Apple’s help, Update your iPhone or iPad', url: 'https://support.apple.com/en-us/118575' },
      { name: 'Apple’s iPhone guide, iPhone models compatible with iOS 27', url: 'https://support.apple.com/guide/iphone/iphone-models-compatible-with-ios-27-iphe3fa5df43/ios' },
    ],
  },
  android: {
    key: 'update-phone', icon: 'update', scene: 'update', level: 'start',
    title: 'Update your phone and Chrome', sub: 'Phone: Settings › System · Chrome: Play Store',
    why: 'An up-to-date phone is safer, and Chrome shows these lessons the way they should look.',
    alt: 'A drawn Android phone: Wi-Fi and charging come on, About phone shows the Android version, System then Software updates downloads an update, and the Play Store updates Chrome.',
    steps: [
      { text: 'Connect to Wi-Fi, and charge your phone to at least 75 percent.', beats: [{ do: ['in:bolt'], ms: 900 }, { do: ['in:wifi', 'cls:wifirow:hot'], ms: 1500 }, { do: ['rm:wifirow:hot'], ms: 300 }] },
      { text: 'Open *Settings*, tap *About phone*, then *Android version*.', beats: [{ do: ['go:@rabout'], ms: 900 }, { do: ['tap', 'cls:rabout:hot'], ms: 1100 }, { do: ['in:pabout'], ms: 900 }, { do: ['go:@ver'], ms: 700 }, { do: ['tap', 'cls:ver:hot'], ms: 1600 }] },
      { text: 'Tap the *back arrow* at the top, then tap *System*, then *Software updates*.', beats: [{ do: ['go:@back1'], ms: 900 }, { do: ['tap', 'cls:back1:hot'], ms: 1100 }, { do: ['out:pabout'], ms: 900 }, { do: ['go:@rsys'], ms: 800 }, { do: ['tap', 'cls:rsys:hot'], ms: 1100 }, { do: ['in:psys'], ms: 900 }, { do: ['go:@gsu'], ms: 700 }, { do: ['tap', 'cls:gsu:hot'], ms: 1100 }, { do: ['in:psu'], ms: 900 }] },
      { text: 'Follow the steps on the screen to download and install it. It can take a while.', beats: [{ do: ['go:@dl'], ms: 900 }, { do: ['tap', 'cls:dl:hot'], ms: 1100 }, { do: ['lift', 'in:prog', 'cls:bar:run'], ms: 3200 }, { do: ['cls:bar:done', 'cls:prog:done'], ms: 1800 }] },
      { text: 'Then update Chrome. Open the *Play Store*, tap your picture, then *Manage apps & device*.', beats: [{ do: ['out:psu', 'out:psys', 'in:pplay'], ms: 1200 }, { do: ['go:@pfp'], ms: 800 }, { do: ['tap', 'cls:pfp:hot'], ms: 1100 }, { do: ['in:pmenu'], ms: 1000 }, { do: ['go:@mad'], ms: 700 }, { do: ['tap', 'cls:mad:hot'], ms: 1100 }, { do: ['out:pmenu', 'in:pmanage'], ms: 1000 }] },
      { text: 'Under *Updates available*, find *Chrome* and tap *Update*.', beats: [{ do: ['go:@chup'], ms: 900 }, { do: ['tap', 'cls:chup:hot'], ms: 1100 }, { do: ['lift', 'cls:chbar:run'], ms: 3000 }, { do: ['cls:chbar:done', 'in:chdone', 'cls:chup:gone'], ms: 2000 }] },
    ],
    note: 'On a *Samsung Galaxy*, open Settings and tap *Software update* (some models say System updates), then *Download and install*. While an update installs, you can’t use the phone, even for calls, so pick a quiet time. Older phones can’t always run the newest Android version. *Chrome works on Android 10 and newer.*',
    sources: [
      { name: 'Google’s Android help, Check & update your Android version', url: 'https://support.google.com/android/answer/7680439' },
      { name: 'Samsung’s help, How to update your Galaxy phone or tablet', url: 'https://www.samsung.com/us/support/answer/ANS10002027/' },
      { name: 'Google Chrome help, Update Google Chrome on Android', url: 'https://support.google.com/chrome/answer/95414?co=GENIE.Platform%3DAndroid' },
    ],
  },
};

// Jewel-tile glyph: a circular arrow with one gold shape, the download arrow.
export const ICON = `update: '<path d="M18.6 9.2A7 7 0 1 0 19 13.5" ' + W + '/><path d="M19.2 4.8v4.6h-4.6" ' + W + '/><path d="M12 7.6v6.3M9.2 11.3l2.8 2.8 2.8-2.8" fill="none" stroke="' + Y + '" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',`;

// The drawing. Panels slide in from the right like the other Settings moves.
export const SCENE = `update: function (os) {
      var st = '<span class="st-ic" data-k="wifi">Wi-Fi</span><span class="st-ic bolt" data-k="bolt">' + (os === 'ios' ? 'Charging' : 'Charging 75%+') + '</span>';
      if (os === 'ios') {
        return '<div class="sc"><div class="sc-top">Settings' + st + '</div>' +
          '<div class="set-row" data-k="wifirow"><i></i>Wi-Fi<span class="val">Home</span></div><div class="set-row" data-k="r1"><i></i>General</div>' +
          '<div class="set-row"><i></i>Display &amp; Brightness</div><div class="set-row"><i></i>Accessibility</div></div>' +
          '<div class="panel" data-k="pgen"><div class="sc-top">General</div><div class="set-row" data-k="gabout"><i></i>About</div>' +
          '<div class="set-row" data-k="gsu"><i></i>Software Update</div><div class="set-row"><i></i>iPhone Storage</div><div class="set-row"><i></i>Keyboard</div></div>' +
          '<div class="panel" data-k="pabout"><div class="sc-top"><span class="back" data-k="back1">‹ General</span>About</div><div class="set-row">Name<span class="val">iPhone</span></div>' +
          '<div class="set-row" data-k="ver">iOS Version<span class="val">26</span></div><div class="set-row">Model Name<span class="val">iPhone</span></div></div>' +
          '<div class="panel" data-k="psu"><div class="sc-top">Software Update</div><div class="upd-card"><b>iOS 27</b><small>Apple Inc.</small>' +
          '<p>A new version of iOS is ready to install.</p><span class="upd-btn" data-k="dl">Download and Install</span>' +
          '<div class="upd-prog" data-k="prog"><div class="ubar" data-k="bar"><b></b></div><small class="dling">Downloading</small><small class="dled">Downloaded. Follow the steps to install.</small></div></div>' +
          '<div class="set-row" data-k="auto"><i></i>Automatic Updates</div></div>' +
          '<div class="panel" data-k="pauto"><div class="sc-top">Automatic Updates</div>' +
          '<div class="set-row tog-row" data-k="autorow">Automatically Install<span class="tog" data-k="autotog"></span></div>' +
          '<div class="set-row tog-row">Automatically Download<span class="tog on"></span></div></div>';
      }
      return '<div class="sc"><div class="sc-top">Settings' + st + '</div>' +
        '<div class="set-row" data-k="wifirow"><i></i>Network &amp; internet<span class="val">Home</span></div><div class="set-row"><i></i>Display</div>' +
        '<div class="set-row" data-k="rsys"><i></i>System</div><div class="set-row" data-k="rabout"><i></i>About phone</div></div>' +
        '<div class="panel" data-k="pabout"><div class="sc-top"><span class="back arrow" data-k="back1">←</span>About phone</div><div class="set-row">Device name<span class="val">Phone</span></div>' +
        '<div class="set-row" data-k="ver">Android version<span class="val">15</span></div><div class="set-row">Build number</div></div>' +
        '<div class="panel" data-k="psys"><div class="sc-top">System</div><div class="set-row"><i></i>Languages</div>' +
        '<div class="set-row" data-k="gsu"><i></i>Software updates</div><div class="set-row"><i></i>Date &amp; time</div></div>' +
        '<div class="panel" data-k="psu"><div class="sc-top">Software updates</div><div class="upd-card"><b>System update</b>' +
        '<p>An update is ready for your phone.</p><span class="upd-btn" data-k="dl">Download and install</span>' +
        '<div class="upd-prog" data-k="prog"><div class="ubar" data-k="bar"><b></b></div><small class="dling">Downloading</small><small class="dled">Downloaded. Follow the steps to install.</small></div></div></div>' +
        '<div class="panel" data-k="pplay"><div class="sc-top">Google Play<span class="pfp" data-k="pfp">M</span></div>' +
        '<div class="play-grid"><i></i><i></i><i></i><i></i><i></i><i></i></div>' +
        '<div class="menu pmenu" data-k="pmenu"><span data-k="mad">Manage apps &amp; device</span><span>Settings</span></div></div>' +
        '<div class="panel" data-k="pmanage"><div class="sc-top">Manage apps &amp; device</div><p class="upd-h">Updates available</p>' +
        '<div class="set-row app-row"><i class="chrome"></i>Chrome<span class="upd-btn sm" data-k="chup">Update</span></div>' +
        '<div class="ubar app-bar" data-k="chbar"><b></b></div><p class="upd-ok" data-k="chdone">Chrome is up to date</p></div>';
    },`;

export const CSS = `
/* ---- Update your phone (this edition, December 5, 2026) ---- */
.sc-top .st-ic { margin-left: auto; font: 800 4.4cqw/1 Manrope, sans-serif; padding: 1.6cqw 2.4cqw; border-radius: 99px; background: #E9DFD2; color: #2B211A; opacity: 0; transform: scale(.7); transition: opacity .35s, transform .35s; }
.sc-top .st-ic + .st-ic { margin-left: 1.4cqw; }
.sc-top .st-ic.bolt { background: #2F7D4F; color: #fff; }
.sc-top .st-ic.on { opacity: 1; transform: none; }
.set-row .val { margin-left: auto; font-weight: 500; color: #6B5B4E; }
.set-row.hot .val { color: #2B211A; }
.upd-card { margin: 4cqw; padding: 4.4cqw; border-radius: 4cqw; background: #FFFBF4; box-shadow: 0 .6cqw 2.4cqw rgba(43, 33, 26, .12); }
.upd-card b { display: block; font: 800 6cqw/1.2 Manrope, sans-serif; }
.upd-card small { display: block; font: 700 4.6cqw/1.3 Manrope, sans-serif; color: #6B5B4E; margin-top: 1.4cqw; }
.upd-card p { margin: 2.4cqw 0 3cqw; font: 500 4.6cqw/1.4 Manrope, sans-serif; color: #3A2D24; }
.upd-btn { display: inline-block; font: 800 4.8cqw/1 Manrope, sans-serif; color: #A2412A; padding: 2.6cqw 0; transition: color .3s, background .3s; border-radius: 2cqw; }
.upd-btn.hot { background: #F4E3CF; padding: 2.6cqw 2cqw; }
.upd-btn.sm { margin-left: auto; padding: 2.2cqw 4cqw; border-radius: 99px; background: #2F7D4F; color: #fff; font-size: 4.4cqw; }
.upd-btn.sm.hot { background: #24603C; }
.upd-btn.gone { visibility: hidden; }
.upd-prog { opacity: 0; transition: opacity .3s; margin-top: 2cqw; }
.upd-prog.on { opacity: 1; }
.ubar { height: 2cqw; border-radius: 99px; background: #E9DFD2; overflow: hidden; }
.ubar b { display: block; height: 100%; width: 0; border-radius: inherit; background: #A2412A; transition: width 3s cubic-bezier(.3, .1, .3, 1); }
.ubar.run b { width: 62%; }
.ubar.done b { width: 100%; transition-duration: 1s; }
.upd-prog .dled, .upd-prog.done .dling { display: none; }
.upd-prog.done .dled { display: block; color: #2F7D4F; }
.upd-ok { margin: 3cqw 6cqw; font: 800 4.6cqw/1.3 Manrope, sans-serif; color: #2F7D4F; opacity: 0; transition: opacity .4s; }
.upd-ok.on { opacity: 1; }
.sc-top .pfp.hot { box-shadow: 0 0 0 1.4cqw rgba(255, 211, 110, .7); }
.app-bar { margin: 0 6cqw; opacity: 0; transition: opacity .3s; }
.app-bar.run { opacity: 1; }
.app-bar b { background: #2F7D4F; }
.upd-h { margin: 4cqw 6cqw 1cqw; font: 800 4.6cqw/1.2 Manrope, sans-serif; }
.app-row i.chrome { border-radius: 50%; background: conic-gradient(#D9483B 0 33%, #F2B42C 0 66%, #2F9B57 0); box-shadow: inset 0 0 0 1.6cqw #fff, inset 0 0 0 2.6cqw #4A86E8; }
.sc-top .back { font: 700 4.4cqw/1 Manrope, sans-serif; color: #A2412A; padding: 1.6cqw 2cqw 1.6cqw 0; margin-right: 1cqw; border-radius: 2cqw; transition: background .3s; }
.sc-top .back.arrow { font-size: 6cqw; }
.sc-top .back.hot { background: #F4E3CF; padding-left: 2cqw; }
.sc-top .pfp { margin-left: auto; width: 9cqw; height: 9cqw; border-radius: 50%; background: linear-gradient(150deg, #FFD36E, #E0673F); display: grid; place-items: center; font: 800 4.6cqw/1 Manrope, sans-serif; color: #2B211A; }
.play-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4cqw; padding: 6cqw; }
.play-grid i { aspect-ratio: 1; border-radius: 4cqw; background: #E9DFD2; }
.pmenu { right: 5%; top: 14%; left: auto; flex-direction: column; align-items: stretch; }
.pmenu span { border-right: 0; border-bottom: .3cqw solid rgba(255, 255, 255, .2); }
.pmenu span:last-child { border-bottom: 0; }
@media (prefers-reduced-motion: reduce) { .ubar b, .sc-top .st-ic, .upd-prog { transition: none; } }
`;

// Grace speaks every step; the lines to record (scripts/games/record-update-voice.py).
export const LINES = [...MOVES.ios.steps, ...MOVES.android.steps].map((s) => s.text);
