import { useRef } from 'react';
import { BOOK_MAIL, SHOW_MAIL, Mark, Reveal, useReducedMotion } from './useOn';

// "What every person leaves with," from the November 2026 presenter script.
const LEAVES = [
  ['One plain picture', 'of what AI is: a fast, well-read assistant that sounds just as sure when it’s wrong. So you always check it.'],
  ['Three prompts', 'they watched work and can copy: the upset-customer reply, the voice memo that becomes a quote, and the notes that become a new tech’s checklist.'],
  ['Four safety rules', 'plus one for their own trade, so the tool never gets ahead of them.'],
  ['Seven questions', 'to ask anyone who tries to sell them AI. Me included.'],
];

const FORMATS = ['Lunch and learns', 'Chapter meetings', 'Trade events', 'Podcasts and interviews'];

export default function Speaking() {
  const stage = useRef(null);
  const reduce = useReducedMotion();
  const onMove = (e) => {
    if (reduce || !stage.current) return;
    const r = stage.current.getBoundingClientRect();
    stage.current.style.setProperty('--sx', `${((e.clientX - r.left) / r.width) * 100}%`);
    stage.current.style.setProperty('--sy', `${((e.clientY - r.top) / r.height) * 100}%`);
  };

  return (
    <section id="speaking" ref={stage} onPointerMove={onMove} className="section stage on-ink" aria-labelledby="speak-h">
      <div className="stage-photo" aria-hidden="true" />
      <div className="wrap">
        <Reveal className="stage-head">
          <p className="eyebrow">Speaking</p>
          <h2 id="speak-h" className="stage-h">Bring it to <em>your room.</em></h2>
          <p className="stage-lede">
            An hour your members can use on Monday. I bring a phone and real examples from your trade,
            and I promise two things up front: it’s plain English, and <Mark>I’m not there to sell anyone anything.</Mark>
          </p>
          <ul className="stage-formats" aria-label="Formats">
            {FORMATS.map((f) => <li key={f}>{f}</li>)}
          </ul>
        </Reveal>

        <div className="stage-grid">
          <Reveal className="talk">
            <p className="talk-label">The signature talk · about 45 minutes</p>
            <h3 className="talk-h">AI, in plain English: <em>get your Sundays back.</em></h3>
            <p className="talk-body">
              Three everyday jobs, shown click by click with the real answers AI gave: the upset customer,
              the quote you keep putting off, and training a new tech. Each one ends with something people
              can type on Monday. Every prompt I use goes out to the room afterward.
            </p>
            <div className="talk-ctas">
              <a href={BOOK_MAIL} className="btn btn-marker">Ask about a date <span className="arrow" aria-hidden>→</span></a>
            </div>
          </Reveal>

          <Reveal delay={120} className="leaves">
            <p className="talk-label">Everyone leaves with</p>
            <ol>
              {LEAVES.map(([k, v], i) => (
                <li key={k}>
                  <span className="leaves-n" aria-hidden>{i + 1}</span>
                  <p><strong>{k}</strong> {v}</p>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>

        <Reveal className="pod">
          <p><strong>Hosting a show?</strong> I talk about AI for small business the way owners actually talk.</p>
          <a href={SHOW_MAIL} className="btn btn-line pod-btn">Invite me on <span className="arrow" aria-hidden>→</span></a>
        </Reveal>
      </div>

      <style>{`
        .stage { --sx: 30%; --sy: 20%; overflow: hidden; }
        .stage::before { content: ''; position: absolute; inset: 0; pointer-events: none;
          background: radial-gradient(640px 520px at var(--sx) var(--sy), rgba(255,211,110,0.13), transparent 70%),
                      radial-gradient(900px 600px at 85% 110%, rgba(191,78,44,0.16), transparent 70%); transition: background .2s linear; }
        .stage > .wrap { position: relative; }
        .stage-photo { position: absolute; left: 38%; right: 0; top: 0; height: min(920px, 100%); pointer-events: none;
          background: url('/brand/stage-classroom.jpg') center 28% / cover no-repeat; }
        .stage-photo::after { content: ''; position: absolute; inset: 0;
          background: linear-gradient(90deg, var(--ink) 0%, rgba(43,33,26,.55) 30%, rgba(43,33,26,.38) 100%),
                      linear-gradient(180deg, rgba(43,33,26,.35) 0%, rgba(43,33,26,.55) 55%, var(--ink) 100%); }
        @media (max-width: 900px) { .stage-photo { left: 0; height: 760px; background-position: 62% 24%; }
          .stage-photo::after { background: linear-gradient(180deg, rgba(43,33,26,.72) 0%, rgba(43,33,26,.82) 50%, var(--ink) 100%); } }
        .stage-head { max-width: 820px; }
        .stage-h { font-size: clamp(3.2rem, 7vw, 6.2rem); margin: 1.2rem 0 1.4rem; color: var(--paper); }
        .stage-h em { color: var(--marker); }
        .stage-lede { font-size: clamp(1.1rem, 1.5vw, 1.3rem); line-height: 1.7; color: var(--stone); max-width: 36em; }
        .stage-lede .mk { color: var(--ink); }
        .stage-formats { list-style: none; padding: 0; margin: 2rem 0 0; display: flex; flex-wrap: wrap; gap: .6rem; }
        .stage-formats li { font-family: var(--mono); font-size: 13px; letter-spacing: .05em; padding: .55rem .95rem; border: 1px solid rgba(247,240,228,.28); border-radius: 999px; color: var(--paper); }
        .stage-grid { display: grid; grid-template-columns: 1.15fr 1fr; gap: clamp(1.5rem, 3vw, 2.5rem); margin-top: clamp(3rem, 6vw, 4.5rem); }
        .talk, .leaves { border-radius: 22px; padding: clamp(1.6rem, 3.5vw, 2.8rem); }
        .talk { background: var(--paper); color: var(--ink); }
        .talk p { color: var(--slate); }
        .talk-label { font-family: var(--mono); font-size: 12px; letter-spacing: .12em; text-transform: uppercase; }
        .talk .talk-label { color: var(--slate); }
        .leaves .talk-label { color: var(--stone); }
        .talk-h { font-size: clamp(2.1rem, 3.6vw, 3.1rem); margin: 1rem 0 1.2rem; color: var(--ink); }
        .talk-h em { color: var(--signal); }
        .talk-body { font-size: 1.08rem; line-height: 1.75; }
        .talk-ctas { margin-top: 2rem; }
        .talk .btn-marker { border-color: var(--ink); }
        .leaves { border: 1px solid rgba(247,240,228,.2); background: rgba(255,255,255,.03); }
        .leaves ol { list-style: none; padding: 0; margin: 1.2rem 0 0; }
        .leaves li { display: flex; gap: 1rem; padding: 1.1rem 0; border-top: 1px solid rgba(247,240,228,.14); }
        .leaves li:first-child { border-top: 0; }
        .leaves-n { flex: none; width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center; background: var(--marker); color: var(--ink); font: 700 14px var(--mono); }
        .leaves p { font-size: 1rem; line-height: 1.65; color: var(--stone); }
        .leaves strong { color: var(--paper); }
        .pod { margin-top: clamp(2rem, 4vw, 3rem); display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 1.2rem; padding-top: 2rem; border-top: 1px solid rgba(247,240,228,.16); }
        .pod p { font-size: 1.1rem; color: var(--stone); max-width: 40em; }
        .pod strong { color: var(--paper); }
        .pod-btn { color: var(--paper); border-color: var(--paper); }
        .pod-btn:hover { background: var(--paper); color: var(--ink); }
        @media (max-width: 900px) { .stage-grid { grid-template-columns: 1fr; } }
        @media (max-width: 480px) { .talk-ctas .btn, .pod-btn { width: 100%; } }
        @media not all { .stage::before { transition: none; } }
      `}</style>
    </section>
  );
}
