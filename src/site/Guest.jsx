import { useEffect } from 'react';
import { EP1, SHOW, Reveal } from './useOn';

// The podcast guest sheet, at /guest. Everything a host needs on one page:
// who he is, the bios to read aloud, the segments, an episode to watch,
// questions to ask, and how to book him. Copy is his, unchanged.
const BOOKING_EMAIL = 'tristian@cobbledworks.com';
const BOOKING_MAIL = `mailto:${BOOKING_EMAIL}?subject=Podcast%20booking`;
const BOOKING_PHONE_DISPLAY = '813-955-6273';
const BOOKING_PHONE_TEL = '+18139556273';
const HEADSHOT = '/brand/tristian-portrait-2026-12.jpg';

const SEGMENTS = [
  {
    num: '01',
    title: 'The quote from the truck',
    body: 'Leave the prices blank and let AI draft the rest of the quote. Your listeners walk away able to send a clean, professional quote from the driveway, before they pull out for the next stop.',
  },
  {
    num: '02',
    title: 'The one-star review',
    body: 'Give AI the facts of what happened and it writes the reply. Your listeners walk away able to answer a bad review calmly, in their own voice, without losing the evening to it.',
  },
  {
    num: '03',
    title: 'The receipt pile',
    body: 'Hand AI the pile, then check two receipts and the total yourself. Your listeners walk away with a habit that turns a shoebox of paper into numbers they can trust.',
  },
];

const QUESTIONS = [
  'Why start with one chore instead of a whole AI plan?',
  'When AI drafts a quote, why should the owner leave the prices blank?',
  'What facts do you give AI before it answers a one-star review?',
  'Why check two receipts and the total, instead of trusting the whole pile?',
  'Which chore should a listener try first this week?',
];

export default function Guest() {
  useEffect(() => {
    const prev = document.title;
    document.title = 'Tristian Walker, Podcast Guest Sheet';
    return () => { document.title = prev; };
  }, []);

  return (
    <div className="gs">
      {/* 1. Hero */}
      <section className="gs-hero" aria-labelledby="gs-h1">
        <div className="wrap gs-hero-grid">
          <div className="gs-hero-copy">
            <p className="eyebrow">Podcast guest sheet</p>
            <h1 id="gs-h1" className="gs-h1">Tristian Walker</h1>
            <p className="gs-series">
              <em className="gs-series-em">Job-Sized AI with Tristian.</em> AI on your time, to ease the second shift and give you back more Sundays.
            </p>
            <p className="gs-lede">
              He teaches one chore per short video, for owners who run small service businesses.
              Window cleaning, pressure washing, pool service, home services. He’s a teacher, and
              he has nothing to sell your listeners.
            </p>
            <div className="gs-ctas">
              <a href={BOOKING_MAIL} className="btn btn-ink">Book Tristian <span className="arrow" aria-hidden>→</span></a>
              <a href={HEADSHOT} className="btn btn-line" download>Download headshot</a>
            </div>
          </div>

          <div className="gs-visual">
            <div className="gs-frame">
              <img
                src="/brand/tristian-portrait-2026-12-hero.jpg?v=3"
                alt="Portrait of Tristian Walker"
                width="1320"
                height="1379"
                fetchpriority="high"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Bios */}
      <section className="section gs-bios" id="bio" aria-labelledby="gs-bio-h">
        <div className="wrap gs-bios-grid">
          <Reveal className="gs-short">
            <p id="gs-bio-h" className="eyebrow">Short bio</p>
            <p className="gs-short-p">
              Tristian Walker teaches small business owners how to hand everyday chores to AI. He is
              the founder of CobbledWorks, which builds software for small service businesses. Before
              that he spent nearly 20 years in restaurants and close to two decades in health care,
              building provider networks and leading sales. He is the author of <em>The Quiet Line</em>.
            </p>
          </Reveal>

          <Reveal delay={120} className="gs-long">
            <p className="gs-label"><span className="gs-dot" aria-hidden />Long bio, to read aloud</p>
            <p className="gs-long-p">
              Tristian Walker is the founder and CEO of CobbledWorks. His company builds software for
              small service businesses: custom websites, a field-service CRM, and a GPS-and-photo
              proof-of-service app used by pool-service crews. In the last year and a half, he has built
              custom software for more than 80 industry verticals with today’s leading AI models. His
              series, <em>Job-Sized AI with Tristian</em>, takes one chore at a time and shows owners how to hand
              it off. He started in the back of the house at Outback Steakhouse. He spent nearly 20 years
              in restaurants, finishing as senior bar manager at Roy’s in Tampa. Then came close to two
              decades in hearing and vision care, building provider networks and leading sales. From
              2011 to 2019, he taught continuing education across the country for Sonova. He is the
              author of <em>The Quiet Line</em>, a book on professional presence. He has also sung
              professionally for more than 25 years, at Carnegie Hall and the Sydney Opera House. He
              lives in Valrico, Florida.
            </p>
          </Reveal>
        </div>
      </section>

      {/* 3. Segments */}
      <section className="section gs-segs" aria-labelledby="gs-seg-h">
        <div className="wrap">
          <Reveal className="gs-head">
            <p className="eyebrow">Segments you can book</p>
            <h2 id="gs-seg-h" className="gs-h2">Three chores. <em>One each.</em></h2>
          </Reveal>
          <ol className="gs-cards">
            {SEGMENTS.map((s, i) => (
              <Reveal as="li" key={s.num} delay={i * 90} className="gs-seg">
                <article className="gs-card">
                  <span className="gs-card-n" aria-hidden>{s.num}</span>
                  <h3 className="gs-card-t">{s.title}</h3>
                  <p className="gs-card-b">{s.body}</p>
                </article>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* 4. Episode */}
      <section className="section on-ink gs-ep" aria-labelledby="gs-ep-h">
        <div className="wrap gs-ep-grid">
          <Reveal className="gs-ep-copy">
            <p className="eyebrow">Episode 1</p>
            <h2 id="gs-ep-h" className="gs-h2 gs-ep-h">Watch him <em>teach one.</em></h2>
            <div className="gs-ep-ctas">
              <a href={EP1} className="btn btn-marker" target="_blank" rel="noreferrer">Watch episode 1 <span className="arrow" aria-hidden>→</span></a>
              <a href={SHOW} className="btn btn-line gs-ep-all" target="_blank" rel="noreferrer">All episodes</a>
            </div>
          </Reveal>
          <Reveal delay={120} className="gs-ep-media">
            <a href={EP1} target="_blank" rel="noreferrer" className="gs-poster" aria-label="Watch episode 1 of Job-Sized AI">
              <img src="/uploads/episode-1-job-sized.jpg" alt="Talk your quote into your phone. Episode 1 of Job-Sized AI" width="1280" height="720" loading="lazy" />
              <span className="gs-play" aria-hidden>
                <svg viewBox="0 0 24 24" width="30" height="30"><path d="M8 5.5v13l11-6.5z" fill="currentColor" /></svg>
              </span>
            </a>
          </Reveal>
        </div>
      </section>

      {/* 5. Suggested questions */}
      <section className="section gs-qs" aria-labelledby="gs-q-h">
        <div className="wrap gs-qs-grid">
          <Reveal className="gs-qs-head">
            <p className="eyebrow">Suggested questions</p>
            <h2 id="gs-q-h" className="gs-h2">Five to <em>get him going.</em></h2>
          </Reveal>
          <ol className="gs-qlist">
            {QUESTIONS.map((q, i) => (
              <Reveal as="li" key={q} delay={i * 70} className="gs-q">
                <span className="gs-q-n" aria-hidden>{i + 1}</span>
                <p>{q}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* 6. Booking, last, so the page ends on how to reach him */}
      <section className="section gs-book" aria-labelledby="gs-book-h">
        <div className="wrap">
          <Reveal className="gs-book-card">
            <div className="gs-book-copy">
              <p className="eyebrow">Booking</p>
              <h2 id="gs-book-h" className="gs-h2">Want him on <em>your show?</em></h2>
              <p className="gs-book-lede">Email or call to set a date.</p>
            </div>
            <div className="gs-rows">
              <a className="gs-row" href={BOOKING_MAIL}>
                <span className="gs-row-k">Email</span>
                <span className="gs-row-v">{BOOKING_EMAIL}</span>
                <span className="gs-row-a" aria-hidden>→</span>
              </a>
              <a className="gs-row" href={`tel:${BOOKING_PHONE_TEL}`}>
                <span className="gs-row-k">Phone</span>
                <span className="gs-row-v">{BOOKING_PHONE_DISPLAY}</span>
                <span className="gs-row-a" aria-hidden>→</span>
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      <style>{`
        .gs { overflow-x: clip; }
        .gs-h2 { font-size: clamp(2.6rem, 5.4vw, 4.6rem); margin: 1.2rem 0 0; }
        .gs-h2 em { color: var(--signal); }

        /* Hero: ruled paper, the portrait in an arch with a honey glow. */
        .gs-hero { padding: clamp(2rem, 5vw, 4.5rem) 0 clamp(4rem, 8vw, 7rem); position: relative; overflow: hidden; }
        .gs-hero::before { content: ''; position: absolute; inset: 0; pointer-events: none;
          background-image: linear-gradient(var(--rule) 1px, transparent 1px);
          background-size: 100% 44px; opacity: .45;
          -webkit-mask-image: linear-gradient(180deg, transparent, #000 20%, #000 60%, transparent);
                  mask-image: linear-gradient(180deg, transparent, #000 20%, #000 60%, transparent); }
        .gs-hero-grid { position: relative; display: grid; grid-template-columns: 1.2fr 1fr; gap: clamp(2rem, 5vw, 5rem); align-items: center; }
        .gs-h1 { font-size: clamp(3.4rem, 7.4vw, 7.2rem); margin: 1.4rem 0 1.4rem; letter-spacing: -0.03em; }
        .gs-series { font-family: var(--serif); font-size: clamp(1.5rem, 2.4vw, 2rem); line-height: 1.3; max-width: 24em; margin-bottom: 1.4rem; }
        .gs-series-em { font-style: italic; background: linear-gradient(var(--marker), var(--marker)) no-repeat 0 84% / 0% 36%; padding: 0 .06em; margin: 0 -.06em;
          -webkit-box-decoration-break: clone; box-decoration-break: clone; animation: gsSweep 1.1s .45s var(--ease) forwards; }
        @keyframes gsSweep { to { background-size: 100% 36%; } }
        .gs-lede { font-size: clamp(1.1rem, 1.5vw, 1.25rem); line-height: 1.65; color: var(--slate); max-width: 32em; }
        .gs-ctas { display: flex; flex-wrap: wrap; gap: .8rem; margin-top: 2.2rem; }
        .gs-visual { position: relative; }
        .gs-visual::before { content: ''; position: absolute; z-index: 0; left: 4%; right: -6%; top: 8%; bottom: 2%; border-radius: 50%;
          background: radial-gradient(closest-side, rgba(255,211,110,.75), rgba(255,211,110,.25) 60%, transparent); filter: blur(10px); }
        .gs-frame { position: relative; z-index: 1; border-radius: 999px 999px 32px 32px; overflow: hidden; aspect-ratio: 1 / 1.08;
          background: #fff; box-shadow: var(--shadow-lg); border: 1px solid var(--line); }
        .gs-frame img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 50% 0%; mix-blend-mode: multiply; }

        /* Bios: the short one set large, the long one on a card to read from. */
        .gs-bios { background: var(--paper-2); }
        .gs-bios-grid { display: grid; grid-template-columns: 1fr 1.15fr; gap: clamp(2.5rem, 5vw, 5rem); align-items: start; }
        .gs-short-p { font-family: var(--serif); font-size: clamp(1.55rem, 2.4vw, 2.05rem); line-height: 1.35; margin-top: 1.4rem;
          padding-left: 1.4rem; border-left: 4px solid var(--marker); }
        .gs-short-p em, .gs-long-p em { font-style: italic; }
        .gs-long { background: var(--card); border: 1px solid var(--line); border-radius: 26px; box-shadow: var(--shadow);
          padding: clamp(1.6rem, 3.5vw, 2.8rem); }
        .gs-label { display: flex; align-items: center; gap: .6rem; font-family: var(--mono); font-size: 12px; letter-spacing: .12em; text-transform: uppercase; color: var(--slate); }
        .gs-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--signal); box-shadow: 0 0 0 4px rgba(191,78,44,.15); }
        .gs-long-p { font-size: 1.08rem; line-height: 1.8; color: var(--ink-2); margin-top: 1.1rem; }

        /* Segments: three cards, one chore each. */
        .gs-head { max-width: 820px; margin-bottom: clamp(2.5rem, 5vw, 3.5rem); }
        .gs-cards { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(3, 1fr); gap: clamp(1rem, 2.5vw, 1.6rem); }
        .gs-card { position: relative; background: var(--card); border: 1px solid var(--line); border-radius: 22px; box-shadow: var(--shadow);
          padding: clamp(1.6rem, 3vw, 2.2rem); overflow: hidden; height: 100%;
          transition: transform .5s var(--ease), box-shadow .5s var(--ease); }
        .gs-seg { display: flex; }
        .gs-seg > .gs-card { flex: 1; }
        .gs-card::before { content: ''; position: absolute; left: 0; top: 0; right: 0; height: 4px; background: var(--marker); transform: scaleX(.18); transform-origin: left; transition: transform .6s var(--ease); }
        .gs-card:hover { transform: translateY(-4px); box-shadow: var(--shadow-lg); }
        .gs-card:hover::before { transform: scaleX(1); }
        .gs-card-n { display: grid; place-items: center; width: 44px; height: 44px; border-radius: 50%; background: var(--marker); color: var(--ink); font: 700 14px var(--mono); }
        .gs-card-t { font-size: clamp(1.9rem, 2.6vw, 2.3rem); margin: 1.2rem 0 .8rem; }
        .gs-card-b { font-size: 1.02rem; line-height: 1.7; color: var(--slate); }

        /* Episode: the poster on ink. */
        .gs-ep { overflow: hidden; }
        .gs-ep::before { content: ''; position: absolute; inset: 0; pointer-events: none;
          background: radial-gradient(700px 520px at 78% 40%, rgba(255,211,110,0.13), transparent 70%),
                      radial-gradient(800px 600px at 0% 110%, rgba(191,78,44,0.16), transparent 70%); }
        .gs-ep-grid { position: relative; display: grid; grid-template-columns: 1fr 1.35fr; gap: clamp(2.5rem, 5vw, 5rem); align-items: center; }
        .gs-ep-h { color: var(--paper); }
        .gs-ep-h em { color: var(--marker); }
        .gs-ep-ctas { display: flex; flex-wrap: wrap; gap: .8rem; margin-top: 2.2rem; }
        .gs-ep-all { color: var(--paper); border-color: var(--paper); }
        .gs-ep-all:hover { background: var(--paper); color: var(--ink); }
        .gs-poster { position: relative; display: block; border-radius: 28px; overflow: hidden; border: 1px solid rgba(247,240,228,.18);
          box-shadow: 0 40px 80px -30px rgba(0,0,0,.6); transition: transform .5s var(--ease); }
        .gs-poster:hover { transform: translateY(-4px); }
        .gs-poster img { width: 100%; height: auto; aspect-ratio: 16 / 9; object-fit: cover; }
        .gs-play { position: absolute; right: 5%; bottom: 7%; width: clamp(52px, 7vw, 76px); height: clamp(52px, 7vw, 76px); display: grid; place-items: center;
          border-radius: 50%; background: var(--marker); color: var(--ink); box-shadow: 0 0 0 10px rgba(255,211,110,.28); transition: transform .4s var(--ease); }
        .gs-poster:hover .gs-play { transform: scale(1.08); }

        /* Questions: a numbered list a host can read straight off. */
        .gs-qs-grid { display: grid; grid-template-columns: 1fr 1.4fr; gap: clamp(2.5rem, 5vw, 5rem); align-items: start; }
        .gs-qs-head { position: sticky; top: 110px; }
        .gs-qlist { list-style: none; margin: 0; padding: 0; border-top: 1px solid var(--line); }
        .gs-q { display: flex; gap: 1.2rem; align-items: baseline; padding: 1.5rem 0; border-bottom: 1px solid var(--line); }
        .gs-q-n { flex: none; font-family: var(--serif); font-style: italic; font-size: clamp(2rem, 3vw, 2.6rem); line-height: 1; color: var(--signal); width: 1.4em; }
        .gs-q p { font-family: var(--serif); font-size: clamp(1.4rem, 2.2vw, 1.85rem); line-height: 1.3; }

        /* Booking: the card the page ends on. */
        .gs-book { background: var(--paper-2); }
        .gs-book-card { display: grid; grid-template-columns: 1fr 1.1fr; gap: clamp(2rem, 4vw, 4rem); align-items: center;
          background: var(--card); border: 1px solid var(--line); border-radius: 32px; box-shadow: var(--shadow-lg);
          padding: clamp(1.8rem, 4.5vw, 3.6rem); position: relative; overflow: hidden; }
        .gs-book-card::after { content: ''; position: absolute; right: -120px; top: -120px; width: 320px; height: 320px; border-radius: 50%; pointer-events: none;
          background: radial-gradient(closest-side, rgba(255,211,110,.45), transparent); }
        .gs-book-lede { font-size: 1.15rem; color: var(--slate); margin-top: 1.1rem; }
        .gs-rows { position: relative; z-index: 1; display: grid; gap: .9rem; }
        .gs-row { display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: .4rem 1.2rem; min-height: 72px; padding: 1rem 1.4rem;
          border: 2px solid var(--edge); border-radius: 18px; text-decoration: none; background: var(--paper);
          transition: transform .35s var(--ease), border-color .25s ease, background-color .25s ease; }
        .gs-row:hover { border-color: var(--ink); background: var(--marker); transform: translateY(-2px); }
        .gs-row-k { font-family: var(--mono); font-size: 12px; letter-spacing: .14em; text-transform: uppercase; color: var(--slate); }
        .gs-row:hover .gs-row-k { color: var(--ink); }
        .gs-row-v { font-family: var(--serif); font-size: clamp(1.3rem, 2.4vw, 1.75rem); line-height: 1.2; overflow-wrap: anywhere; }
        .gs-row-a { font-weight: 700; transition: transform .35s var(--ease); }
        .gs-row:hover .gs-row-a { transform: translateX(4px); }

        @media (max-width: 920px) {
          .gs-hero-grid, .gs-bios-grid, .gs-ep-grid, .gs-qs-grid, .gs-book-card { grid-template-columns: 1fr; }
          .gs-visual { order: -1; max-width: 420px; width: 100%; margin: 0 auto; }
          .gs-cards { grid-template-columns: 1fr; }
          .gs-qs-head { position: static; }
        }
        @media (max-width: 480px) {
          .gs-ctas .btn, .gs-ep-ctas .btn { width: 100%; }
          .gs-visual { max-width: 300px; }
          .gs-row { grid-template-columns: 1fr auto; padding: .9rem 1.1rem; }
          .gs-row-k { grid-column: 1 / -1; }
        }
        @media not all {
          .gs-series-em { animation: none; background-size: 100% 36%; }
          .gs-card, .gs-card::before, .gs-poster, .gs-play, .gs-row, .gs-row-a { transition: none; }
          .gs-card:hover, .gs-poster:hover, .gs-poster:hover .gs-play, .gs-row:hover, .gs-row:hover .gs-row-a { transform: none; }
        }
      `}</style>
    </div>
  );
}
