// The Starter Kit thank-you email, in the Tristian Walker brand (cream paper,
// espresso ink, honey highlighter). Built the way every email of ours is built:
// "light only" declared three ways so a phone in dark mode leaves it alone,
// every cell carrying the bgcolor attribute plus the background-color longhand,
// and every block declaring its own text colour. No hand-built body anywhere
// else: change the words here.

const C = {
  paper: '#F7F0E4', card: '#FFFBF4', ink: '#2B211A', slate: '#6B5B4E',
  marker: '#FFD36E', rule: '#E6D9C6',
};
const FONT = "Arial, Helvetica, sans-serif";
const SERIF = "Georgia, 'Times New Roman', serif";

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const cell = (inner, { bg = C.card, pad = '0 28px 14px 28px', color = C.ink, size = 16, weight = 400, family = FONT, extra = '' } = {}) =>
  `<tr><td bgcolor="${bg}" style="background-color:${bg};color:${color};padding:${pad};font-family:${family};font-size:${size}px;line-height:1.6;font-weight:${weight};${extra}">${inner}</td></tr>`;

export function welcomeEmail({ first, site, unsubscribeUrl, mailingAddress }) {
  const name = (first || '').trim();
  const kit = `${site}/starter-kit`;
  const prompts = `${site}/starter-kit/prompts`;
  const link = (href, label) => `<a href="${esc(href)}" style="color:${C.ink};font-weight:bold;text-decoration:underline;text-decoration-color:#E0A93A;">${esc(label)}</a>`;
  const item = (title, body, href, label) => cell(
    `<b style="color:${C.ink}">${esc(title)}</b><br><span style="color:${C.slate}">${esc(body)}</span><br>${link(href, label)}`,
    { pad: '0 28px 16px 28px', extra: `border-left:4px solid ${C.marker};` });

  const subject = name ? `Thank you, ${name}. Your Starter Kit is ready.` : 'Thank you. Your Starter Kit is ready.';

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light only">
<title>${esc(subject)}</title>
<style>
  :root { color-scheme: light only; supported-color-schemes: light only; }
  body { margin:0; padding:0; background-color:${C.paper}; }
  a { color:${C.ink}; }
</style>
</head>
<body bgcolor="${C.paper}" style="background-color:${C.paper};margin:0;padding:0;">
<table width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.paper}" style="background-color:${C.paper};border-collapse:collapse;"><tbody>
<tr><td bgcolor="${C.paper}" align="center" style="background-color:${C.paper};color:${C.ink};padding:24px 12px;">
<table width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.card}" style="background-color:${C.card};border-collapse:collapse;max-width:600px;border:1px solid ${C.rule};"><tbody>
${cell('', { bg: C.marker, pad: '0', extra: 'height:8px;font-size:0;line-height:0;' })}
${cell(`<img src="${site}/brand/apple-touch-icon.png" width="44" height="44" alt="TW" style="display:block;border:0;border-radius:10px;">`, { pad: '22px 28px 8px 28px' })}
${cell('Tristian Walker · Job-Sized AI with Tristian', { pad: '4px 28px 4px 28px', color: C.slate, size: 13, weight: 700 })}
${cell(`Thank you${name ? `, ${esc(name)}` : ''}.`, { pad: '6px 28px 12px 28px', size: 34, family: SERIF, extra: 'line-height:1.1;' })}
${cell("We’ve got your information, and we’re looking forward to supporting you as you go. Here are the basics of your AI Starter Kit:", { size: 17 })}
${item('Start with your phone or computer', 'Pick iPhone, iPad, Android, Mac or Windows, and begin with the first guide.', kit, 'Open the Starter Kit')}
${item('The Quick AI Index', 'Ready-made prompts for emails, quotes, texts and planning your week. Fill in a few blanks and paste into any free AI helper.', prompts, 'Open the prompts')}
${item('Keep it on your phone as an app', 'Open the kit on your phone and follow the short steps to add it to your home screen. One tap, the same look, and it works without a signal.', `${site}/starter-kit#install`, 'Add it to my phone')}
${item('Shortcut Climb and the keyboard card', 'Short practice rounds with no clock, and one printable page to keep beside your keyboard.', kit, 'Find them in the kit')}
${cell('One tip to start: five minutes a day is plenty. Your hands will learn faster than you expect.', { pad: '4px 28px 16px 28px' })}
${cell("You’ll hear from me regularly with short, useful notes. If you ever want to stop, tap the link at the bottom of any email, or simply reply and tell me.", { pad: '0 28px 18px 28px', bg: C.paper, extra: 'padding-top:14px;' })}
${cell('Talk soon,<br><b>Tristian</b>', { pad: '8px 28px 22px 28px' })}
${cell(`You’re getting this because you asked for the Plain English Starter Kit at tristianwalker.com.<br>${link(unsubscribeUrl, 'Stop these emails')}<br>${esc(mailingAddress)}`,
    { bg: C.paper, pad: '16px 28px 20px 28px', color: C.slate, size: 13 })}
</tbody></table>
</td></tr>
</tbody></table>
</body>
</html>`;

  const text = [
    `Thank you${name ? `, ${name}` : ''}.`,
    '',
    'We’ve got your information, and we’re looking forward to supporting you as you go. Here are the basics of your AI Starter Kit:',
    '',
    `Start with your phone or computer: ${kit}`,
    `The Quick AI Index, ready-made prompts: ${prompts}`,
    `Shortcut Climb and the keyboard card: ${kit}`,
    '',
    'One tip to start: five minutes a day is plenty.',
    '',
    'You’ll hear from me regularly with short, useful notes. If you ever want to stop, use the link below, or simply reply and tell me.',
    '',
    'Talk soon,',
    'Tristian',
    '',
    `Stop these emails: ${unsubscribeUrl}`,
    mailingAddress,
  ].join('\n');

  return { subject, html, text };
}
