import { Mark, Reveal } from './useOn';

// What he builds, said the way each product says it on its own live home page
// (cobbledworks.com and doorwaytour.com, both read December 15, 2026). The
// talk stays a no-sales room; this section is where a business conversation
// starts, and it says so.
const mail = (subject) =>
  'mailto:tristian@cobbledworks.com?subject=' + encodeURIComponent(subject);

export const TALK_MAIL = mail('Let’s talk about my business');
export const PHONE = 'tel:+18139556273';

const COMPANIES = [
  {
    id: 'cobbledworks',
    who: 'For service businesses',
    name: 'CobbledWorks',
    line: 'Software that works the way you do.',
    body: 'A website that wins new work, a CRM that knows every customer, and a field app with photo and GPS proof at every job. It’s built for the second shift, the evening paperwork I talk about in every room.',
    tie: 'Ask us the seven questions above about it. That’s what they’re for.',
    site: 'https://cobbledworks.com',
    siteLabel: 'cobbledworks.com',
    talk: mail('Talking about CobbledWorks'),
    ask: 'Ask about CobbledWorks',
  },
  {
    id: 'doorway',
    who: 'For listing agents',
    name: 'Doorway Tour',
    line: 'Let buyers walk through your listing before they call.',
    body: 'An agent sends the listing photos. We turn them into a tour for a buyer’s phone, and it ends with the agent’s name and number.',
    tie: 'Every room is a real photo. AI adds only the few seconds of movement between two of them, and the tour says so.',
    site: 'https://doorwaytour.com',
    siteLabel: 'doorwaytour.com',
    talk: mail('Talking about Doorway Tour'),
    ask: 'Ask about Doorway Tour',
  },
];

function CobbledVisual() {
  return (
    <figure className="wk-fig">
      <img src="/brand/work/cobbledworks-pool.jpg" alt="A clear, freshly serviced pool at dusk" width="1100" height="600" loading="lazy" />
      <figcaption className="wk-chip">Job done, photo and GPS on file</figcaption>
    </figure>
  );
}

function DoorwayVisual() {
  return (
    <figure className="wk-fig wk-pair">
      <div className="wk-shot">
        <img src="/brand/work/doorway-photo-1.jpg" alt="A real listing photo of the home" width="1100" height="825" loading="lazy" />
        <span className="wk-tag">Real photo</span>
      </div>
      <span className="wk-join" aria-hidden><i /></span>
      <div className="wk-shot">
        <img src="/brand/work/doorway-photo-2.jpg" alt="The next real listing photo of the same home" width="1100" height="825" loading="lazy" />
        <span className="wk-tag">Real photo</span>
      </div>
      <figcaption className="wk-chip wk-chip-mid">AI joins the two</figcaption>
    </figure>
  );
}

export default function Work() {
  return (
    <section id="work" className="section work" aria-labelledby="work-h">
      <div className="wrap">
        <Reveal className="work-head">
          <p className="eyebrow">What we build</p>
          <h2 id="work-h" className="work-h">I teach it in the room. <em>Our team builds it.</em></h2>
          <p className="work-lede">
            I don’t pitch from the stage. Off the stage, I’m CEO of CobbledWorks, where our team builds
            tools for service businesses and listing agents.{' '}
            <Mark>This is the part of the site where we can talk business.</Mark>
          </p>
        </Reveal>

        <div className="work-grid">
          {COMPANIES.map((c, i) => (
            <Reveal as="article" key={c.id} delay={i * 120} className={`wk wk-${c.id}`} aria-labelledby={`wk-${c.id}-h`}>
              {c.id === 'doorway' ? <DoorwayVisual /> : <CobbledVisual />}
              <div className="wk-copy">
                <p className="wk-who">{c.who}</p>
                <h3 id={`wk-${c.id}-h`} className="wk-name">{c.name}</h3>
                <p className="wk-line">{c.line}</p>
                <p className="wk-body">{c.body}</p>
                <p className="wk-tie">{c.tie}</p>
                <div className="wk-ctas">
                  <a href={c.talk} className="btn btn-ink">{c.ask} <span className="arrow" aria-hidden>→</span></a>
                  <a href={c.site} className="btn btn-line" target="_blank" rel="noreferrer">{c.siteLabel}<span className="sr-only"> (opens in a new tab)</span></a>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal className="wk-open on-ink">
          <div>
            <p className="wk-open-k">Not sure which one fits, or whether you need either?</p>
            <p className="wk-open-t">
              Tell us what eats your evenings. We’ll tell you whether it needs a tool, a talk, or
              <em> one good prompt you can try tonight.</em>
            </p>
          </div>
          <div className="wk-open-ctas">
            <a href={TALK_MAIL} className="btn btn-marker">Start the conversation <span className="arrow" aria-hidden>→</span></a>
            <a href={PHONE} className="wk-open-call">or call 813-955-6273</a>
          </div>
        </Reveal>
      </div>

      <style>{`
        .work { background: var(--paper-2); }
        .work-head { max-width: 46rem; }
        .work-h { font-family: var(--serif); font-weight: 400; font-size: clamp(2.3rem, 5vw, 3.8rem); line-height: 1.04; letter-spacing: -0.01em; margin-top: .6rem; }
        .work-h em { color: var(--signal); }
        .work-lede { margin-top: 1.1rem; font-size: clamp(1.05rem, 1.5vw, 1.2rem); line-height: 1.6; color: var(--ink-2); max-width: 38em; }

        .work-grid { margin-top: clamp(2.5rem, 5vw, 3.5rem); display: grid; grid-template-columns: repeat(2, 1fr); gap: clamp(1.25rem, 2.5vw, 2rem); }
        .wk { display: flex; flex-direction: column; background: var(--card); border: 1px solid var(--line); border-radius: 22px; overflow: hidden; box-shadow: var(--shadow); transition: transform .5s var(--ease), box-shadow .5s var(--ease); }
        .wk:hover { transform: translateY(-4px); box-shadow: var(--shadow-lg); }

        .wk-fig { position: relative; margin: 0; aspect-ratio: 16 / 9; background: var(--ink); overflow: hidden; }
        .wk-fig > img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform 1.2s var(--ease); }
        .wk:hover .wk-fig > img { transform: scale(1.04); }
        .wk-chip { position: absolute; left: 14px; bottom: 14px; background: var(--card); color: var(--ink); font-family: var(--mono); font-size: 11.5px; letter-spacing: .08em; text-transform: uppercase; padding: .45rem .7rem; border-radius: 999px; box-shadow: 0 6px 18px -8px rgba(43,33,26,.45); }

        .wk-pair { display: grid; grid-template-columns: 1fr 34px 1fr; align-items: center; gap: 0; padding: 18px 18px 58px; background: var(--ink); }
        .wk-shot { position: relative; border-radius: 12px; overflow: hidden; aspect-ratio: 4 / 3; }
        .wk-shot img { width: 100%; height: 100%; object-fit: cover; display: block; }
        .wk-tag { position: absolute; left: 8px; top: 8px; background: rgba(255,251,244,.94); color: var(--ink); font-family: var(--mono); font-size: 10.5px; letter-spacing: .08em; text-transform: uppercase; padding: .3rem .5rem; border-radius: 999px; }
        .wk-join { display: grid; place-items: center; height: 100%; }
        .wk-join i { display: block; width: 26px; height: 2px; background: linear-gradient(90deg, var(--marker), var(--signal)); border-radius: 2px; position: relative; overflow: hidden; }
        .wk-join i::after { content: ''; position: absolute; inset: 0; background: rgba(255,251,244,.85); transform: translateX(-100%); animation: wkFlow 2.4s var(--ease) 3; }
        @keyframes wkFlow { to { transform: translateX(100%); } }
        .wk-chip-mid { left: 50%; transform: translateX(-50%); bottom: 12px; background: var(--marker); white-space: nowrap; }

        .wk-copy { padding: clamp(1.4rem, 3vw, 2rem); display: flex; flex-direction: column; flex: 1; }
        .wk-who { font-family: var(--mono); font-size: 12px; letter-spacing: .12em; text-transform: uppercase; color: var(--signal); }
        .wk-name { font-family: var(--serif); font-weight: 400; font-size: clamp(2rem, 3.4vw, 2.6rem); line-height: 1.05; margin-top: .35rem; }
        .wk-line { font-family: var(--serif); font-style: italic; font-size: clamp(1.2rem, 1.8vw, 1.4rem); line-height: 1.3; margin-top: .4rem; color: var(--ink-2); }
        .wk-body { margin-top: 1rem; line-height: 1.65; color: var(--ink-2); }
        .wk-tie { margin-top: 1rem; padding: .85rem 1rem; border-left: 3px solid var(--marker); background: rgba(255,211,110,.16); border-radius: 0 10px 10px 0; line-height: 1.55; font-weight: 600; color: var(--ink); }
        .wk-ctas { margin-top: auto; padding-top: 1.5rem; display: flex; flex-wrap: wrap; gap: .75rem; }

        .wk-open { margin-top: clamp(2rem, 4vw, 3rem); display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 1.5rem; background: var(--ink); color: var(--paper); border-radius: 22px; padding: clamp(1.6rem, 3.5vw, 2.6rem); box-shadow: var(--shadow-lg); }
        .wk-open-k { font-family: var(--mono); font-size: 12px; letter-spacing: .12em; text-transform: uppercase; color: var(--stone); }
        .wk-open > div:first-child { flex: 1 1 30rem; }
        .wk-open-t { font-family: var(--serif); font-size: clamp(1.45rem, 2.4vw, 2rem); line-height: 1.25; margin-top: .5rem; max-width: 28em; }
        .wk-open-t em { color: var(--marker); }
        .wk-open-ctas { display: flex; flex-direction: column; align-items: center; gap: .5rem; flex: 0 0 auto; }
        .wk-open-call { color: var(--stone); text-decoration: underline; text-underline-offset: 3px; font-weight: 600; padding: .3rem 0; min-height: 44px; display: inline-flex; align-items: center; }
        .wk-open-call:hover { color: var(--paper); }

        @media (max-width: 900px) { .work-grid { grid-template-columns: 1fr; } }
        @media (max-width: 480px) {
          .wk-ctas .btn, .wk-open-ctas .btn { width: 100%; justify-content: center; }
          .wk-open-ctas { width: 100%; }
          .wk-pair { grid-template-columns: 1fr 22px 1fr; padding: 12px 12px 50px; }
          .wk-join i { width: 16px; }
        }
      `}</style>
    </section>
  );
}

// A short pointer for the Starter Kit pages, where people come to learn,
// so the next step after a lesson is a conversation.
export function WorkBand() {
  return (
    <section className="wkb" aria-labelledby="wkb-h">
      <div className="wrap">
        <div className="wkb-card">
          <div>
            <p className="wkb-k">When you’d rather have it built</p>
            <h2 id="wkb-h" className="wkb-t">
              <a href="https://cobbledworks.com" target="_blank" rel="noreferrer">CobbledWorks<span className="sr-only"> (opens in a new tab)</span></a> runs the office side of a service business.{' '}
              <a href="https://doorwaytour.com" target="_blank" rel="noreferrer">Doorway Tour<span className="sr-only"> (opens in a new tab)</span></a> turns a listing’s photos into a walk-through.
            </h2>
          </div>
          <a href={TALK_MAIL} className="btn btn-ink">Talk it through with us <span className="arrow" aria-hidden>→</span></a>
        </div>
      </div>
      <style>{`
        .wkb { padding: clamp(2.5rem, 6vw, 4.5rem) 0; }
        .wkb-card { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 1.5rem; background: var(--card); border: 1px solid var(--line); border-radius: 22px; padding: clamp(1.4rem, 3vw, 2.2rem); box-shadow: var(--shadow); }
        .wkb-k { font-family: var(--mono); font-size: 12px; letter-spacing: .12em; text-transform: uppercase; color: var(--slate); }
        .wkb-card > div { flex: 1 1 30rem; }
        .wkb-card > .btn { flex: 0 0 auto; }
        .wkb-t { font-family: var(--serif); font-weight: 400; font-size: clamp(1.35rem, 2.2vw, 1.8rem); line-height: 1.3; margin-top: .4rem; max-width: 32em; }
        .wkb-t a { color: var(--signal); text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 4px; }
        @media (max-width: 480px) { .wkb-card .btn { width: 100%; justify-content: center; } }
      `}</style>
    </section>
  );
}
