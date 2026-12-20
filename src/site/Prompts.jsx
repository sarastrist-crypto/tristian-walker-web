import { WorkBand } from './Work';
import { useMemo, useState } from 'react';
import { CATEGORIES, PROMPTS, HELPERS, buildPrompt } from './prompts';

// The Quick AI Index, at /starter-kit/prompts. Built for a phone in the field:
// pick the situation, fill two or three blanks, copy, paste into any free AI.
// Nothing typed here leaves the phone; the only thing that happens on Copy is
// the clipboard.

function copyText(text) {
  if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(text);
  // Older phones: copy through a hidden text box.
  const ta = document.createElement('textarea');
  ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
  document.body.appendChild(ta); ta.select();
  try { document.execCommand('copy'); } finally { ta.remove(); }
  return Promise.resolve();
}

function PromptCard({ p, open, onToggle }) {
  const [values, setValues] = useState({});
  const [copied, setCopied] = useState(false);
  const text = buildPrompt(p, values);
  const cat = CATEGORIES.find((c) => c.id === p.cat);

  const copy = async () => {
    try { await copyText(text); setCopied(true); setTimeout(() => setCopied(false), 2400); } catch { setCopied(false); }
  };

  return (
    <li className={`qp${open ? ' qp-open' : ''}`}>
      <button type="button" className="qp-head" aria-expanded={open} aria-controls={`qp-${p.id}`} onClick={onToggle}>
        <span className="qp-cat">{cat?.label}</span>
        <span className="qp-title">{p.title}</span>
        <span className="qp-when">{p.when}</span>
        <span className="qp-chev" aria-hidden>{open ? '−' : '+'}</span>
      </button>
      {open && (
        <div className="qp-body" id={`qp-${p.id}`}>
          {p.fields.map((f) => (
            <label key={f.k} className="field">
              <span>{f.label}</span>
              <input type="text" value={values[f.k] || ''} placeholder={f.ph}
                onChange={(e) => setValues((v) => ({ ...v, [f.k]: e.target.value }))} />
            </label>
          ))}
          <p className="qp-label">Your finished prompt</p>
          <pre className="qp-text">{text}</pre>
          <div className="qp-actions">
            <button type="button" className="btn btn-ink qp-copy" onClick={copy}>
              {copied ? 'Copied. Now paste it in.' : 'Copy the prompt'}
            </button>
          </div>
          <p className="qp-label">Then open a free AI helper and paste it in</p>
          <div className="qp-helpers">
            {HELPERS.map((h) => (
              <a key={h.name} href={h.href} target="_blank" rel="noopener noreferrer" className="qp-helper">{h.name} <span aria-hidden>↗</span></a>
            ))}
          </div>
        </div>
      )}
    </li>
  );
}

export default function Prompts() {
  const [cat, setCat] = useState('all');
  const [q, setQ] = useState('');
  const [openId, setOpenId] = useState(null);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return PROMPTS.filter((p) => (cat === 'all' || p.cat === cat)
      && (!s || `${p.title} ${p.when}`.toLowerCase().includes(s)));
  }, [cat, q]);

  return (
    <section className="qx" aria-labelledby="qx-h">
      <div className="wrap qx-wrap">
        <p className="eyebrow">Starter Kit · Quick AI Index</p>
        <h1 id="qx-h" className="qx-h1">Ready-made prompts <em>for the work in front of you.</em></h1>
        <p className="qx-lede">
          Pick the situation, fill in a few blanks, and copy the prompt. Paste it into any free AI helper and you’ll
          have an email, a quote, a text or a plan in seconds. What you type stays on your phone.
        </p>
        <ol className="qx-steps">
          <li><b>Pick</b> what you need below.</li>
          <li><b>Fill</b> in the blanks in your own words.</li>
          <li><b>Copy</b>, then paste it into ChatGPT, Gemini, Claude or Copilot.</li>
        </ol>

        <div className="qx-tools">
          <label className="field qx-search">
            <span>Search</span>
            <input type="search" value={q} placeholder="Try “late”, “review” or “quote”" onChange={(e) => setQ(e.target.value)} />
          </label>
          <div className="qx-chips" role="radiogroup" aria-label="Kind of prompt">
            {[{ id: 'all', label: 'Everything' }, ...CATEGORIES].map((c) => (
              <label key={c.id} className={`door${cat === c.id ? ' door-on' : ''}`}>
                <input type="radio" name="qcat" value={c.id} checked={cat === c.id} onChange={() => setCat(c.id)} />
                {c.label}
              </label>
            ))}
          </div>
        </div>

        <p className="qx-count" aria-live="polite">{list.length} {list.length === 1 ? 'prompt' : 'prompts'}</p>
        {list.length ? (
          <ul className="qx-list">
            {list.map((p) => (
              <PromptCard key={p.id} p={p} open={openId === p.id} onToggle={() => setOpenId(openId === p.id ? null : p.id)} />
            ))}
          </ul>
        ) : (
          <p className="qx-empty">Nothing matches that yet. Try another word, or pick Everything.</p>
        )}

        <div className="qx-tip">
          <b>Keep it one tap away.</b> On an iPhone, tap Share, then Add to Home Screen. On Android, tap the three dots in
          Chrome, then Add to Home screen. A tip that makes every prompt better: after the AI answers, tell it what to
          change, like “shorter” or “friendlier”, and it will try again.
        </div>
        <p className="qx-back"><a href="/starter-kit">Back to the Starter Kit</a></p>
      </div>

      <WorkBand />
      <style>{`
        .qx { padding: clamp(2rem, 5vw, 4rem) 0 clamp(4rem, 8vw, 6rem); }
        .qx-wrap { max-width: 860px; }
        .qx-h1 { font-size: clamp(2.6rem, 6vw, 4.6rem); margin: 1.1rem 0 1.2rem; letter-spacing: -0.025em; }
        .qx-h1 em { background: linear-gradient(var(--marker), var(--marker)) no-repeat 0 82% / 100% 30%; }
        .qx-lede { font-size: clamp(1.1rem, 1.6vw, 1.25rem); color: var(--slate); max-width: 36em; }
        .qx-steps { margin: 1.6rem 0 0; padding: 0; list-style: none; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: .8rem; counter-reset: s; }
        .qx-steps li { counter-increment: s; background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 1rem 1rem 1rem 3.2rem; position: relative; font-size: 16px; line-height: 1.45; }
        .qx-steps li::before { content: counter(s); position: absolute; left: 1rem; top: .95rem; width: 1.6rem; height: 1.6rem; border-radius: 50%; background: var(--marker); display: grid; place-items: center; font-weight: 800; font-size: 14px; }
        .qx-tools { margin-top: 2.2rem; }
        .qx-search { max-width: 420px; }
        .qx-search input { width: 100%; min-height: 54px; padding: 0 1rem; border-radius: 12px; border: 2px solid var(--edge); background: var(--paper); font: 500 17px var(--sans); color: var(--ink); }
        .qx-chips { display: flex; flex-wrap: wrap; gap: .5rem; }
        .qx-count { margin: 1.4rem 0 .6rem; font-size: 15px; color: var(--slate); font-weight: 600; }
        .qx-list { list-style: none; padding: 0; margin: 0; display: grid; gap: .8rem; }
        .qp { background: var(--card); border: 1px solid var(--line); border-radius: 20px; box-shadow: var(--shadow); overflow: hidden; }
        .qp-open { border-color: var(--edge); }
        .qp-head { all: unset; box-sizing: border-box; display: grid; grid-template-columns: 1fr auto; column-gap: 1rem; width: 100%; padding: 1.1rem 1.2rem; cursor: pointer; }
        .qp-head:focus-visible { outline: 3px solid var(--signal); outline-offset: -3px; border-radius: 20px; }
        .qp-cat { grid-column: 1; font-size: 13px; font-weight: 700; color: var(--signal); }
        .qp-title { grid-column: 1; font-family: var(--serif); font-size: 1.7rem; line-height: 1.1; margin-top: .2rem; }
        .qp-when { grid-column: 1; font-size: 16px; line-height: 1.45; color: var(--slate); margin-top: .3rem; }
        .qp-chev { grid-column: 2; grid-row: 1 / span 3; align-self: center; width: 44px; height: 44px; border-radius: 50%; background: var(--marker); display: grid; place-items: center; font-weight: 800; font-size: 22px; }
        .qp-body { padding: .2rem 1.2rem 1.3rem; border-top: 1px solid var(--line); animation: qpIn .35s var(--ease); }
        @keyframes qpIn { from { opacity: 0; transform: translateY(-6px); } }
        .qp-body .field:first-child { margin-top: 1rem; }
        .qp-label { font-size: 14px; font-weight: 700; margin: 1rem 0 .4rem; }
        .qp-text { white-space: pre-wrap; overflow-wrap: anywhere; margin: 0; background: var(--paper-2); border-left: 4px solid var(--marker); border-radius: 4px 12px 12px 4px; padding: .9rem 1rem; font: 500 15.5px/1.55 var(--sans); color: var(--ink); }
        .qp-actions { margin-top: .9rem; }
        .qp-copy { width: 100%; }
        .qp-helpers { display: flex; flex-wrap: wrap; gap: .5rem; }
        .qp-helper { display: inline-flex; align-items: center; gap: .35rem; min-height: 44px; padding: 0 1rem; border-radius: 999px; border: 2px solid var(--edge); font-weight: 700; font-size: 15px; text-decoration: none; background: var(--paper); }
        .qp-helper:hover { border-color: var(--ink); }
        .qx-empty { padding: 1.4rem; background: var(--card); border-radius: 16px; border: 1px dashed var(--edge); }
        .qx-tip { margin-top: 2rem; padding: 1rem 1.1rem; border-left: 4px solid var(--marker); background: var(--paper-2); border-radius: 4px 12px 12px 4px; font-size: 16px; line-height: 1.55; }
        .qx-back { margin-top: 1.4rem; font-weight: 700; }
        .qx-back a { text-decoration-color: var(--marker); text-decoration-thickness: 3px; text-underline-offset: 4px; }
        @media (max-width: 700px) { .qx-steps { grid-template-columns: 1fr; } }
      `}</style>
    </section>
  );
}
