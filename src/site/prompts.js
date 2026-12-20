// The Quick AI Index: ready-made prompts a small business owner can use in the
// field with any free AI helper (ChatGPT, Gemini, Claude, Copilot). Each prompt
// names the situation in plain words, asks for a few details, and builds the
// finished request as they type. A detail left empty is simply skipped in the
// finished prompt, so it always reads as a whole request.
//
// Write a new prompt the same way: a situation, one line on when to use it,
// two to four fields, and a template that reads well even with a field empty.
// Wording rules: plain words, whole sentences, no jargon, eighth-grade reading.

export const CATEGORIES = [
  { id: 'email', label: 'Emails' },
  { id: 'quote', label: 'Quotes and invoices' },
  { id: 'text', label: 'Text messages' },
  { id: 'customer', label: 'Customers and reviews' },
  { id: 'organize', label: 'Getting organized' },
  { id: 'market', label: 'Getting the word out' },
];

// t: the request. {name} is replaced by what they type; a line holding only
// an empty field is dropped.
export const PROMPTS = [
  // Emails
  {
    id: 'follow-up', cat: 'email', title: 'Follow up after a visit or estimate',
    when: 'You met a customer or gave a price, and you want to check in without sounding pushy.',
    fields: [
      { k: 'who', label: 'Who is it to?', ph: 'Mrs. Lopez' },
      { k: 'what', label: 'What did you visit or quote?', ph: 'a new pool pump, $1,450 installed' },
      { k: 'next', label: 'What would you like them to do next?', ph: 'pick a day for the install' },
    ],
    t: `Write a short, friendly follow-up email from me, a small business owner.
It goes to {who}.
I recently visited or quoted them for {what}.
I'd like them to {next}.
Keep it under 120 words, warm and plain, with no pressure. End with my name and a simple sign-off.`,
  },
  {
    id: 'late-payment', cat: 'email', title: 'Ask kindly about a late payment',
    when: 'An invoice is overdue and you want to be firm and polite at the same time.',
    fields: [
      { k: 'who', label: 'Who owes it?', ph: 'Dave at Bayside Rentals' },
      { k: 'amount', label: 'How much, and for what?', ph: '$860 for the November service' },
      { k: 'due', label: 'When was it due?', ph: 'November 30' },
    ],
    t: `Write a polite email reminding a customer about a late payment.
It goes to {who}.
The invoice is {amount}.
It was due {due}.
Be friendly but clear, assume it was an honest mistake, and make it easy to pay. Keep it under 120 words.`,
  },
  {
    id: 'say-no', cat: 'email', title: 'Turn down a job nicely',
    when: 'The job isn’t a fit, and you want to say no and keep the relationship.',
    fields: [
      { k: 'who', label: 'Who asked?', ph: 'a new customer named Ray' },
      { k: 'job', label: 'What was the job?', ph: 'a commercial pool across town' },
      { k: 'why', label: 'Why not? (one line)', ph: 'we are booked through March' },
    ],
    t: `Write a short, kind email turning down a job.
It goes to {who}.
The job was {job}.
The reason: {why}.
Thank them for thinking of us, say no clearly, and leave the door open for the future. Under 100 words.`,
  },
  {
    id: 'reply-upset', cat: 'email', title: 'Answer an upset customer',
    when: 'Someone is unhappy and you want to calm things down before you call.',
    fields: [
      { k: 'complaint', label: 'What are they upset about?', ph: 'the crew left a mess by the gate' },
      { k: 'fix', label: 'What will you do about it?', ph: 'come back Thursday to clean up, no charge' },
    ],
    t: `Help me answer an upset customer by email.
Their complaint: {complaint}.
What I'll do about it: {fix}.
Start by acknowledging how they feel, take responsibility without making excuses, explain the fix, and offer to talk by phone. Keep it calm and under 150 words.`,
  },

  // Quotes and invoices
  {
    id: 'quote', cat: 'quote', title: 'Turn my notes into a clean quote',
    when: 'You jotted the job down in the truck and need it to look professional.',
    fields: [
      { k: 'customer', label: 'Customer name', ph: 'Jim and Carol Baker' },
      { k: 'notes', label: 'Your notes on the job, as messy as they are', ph: 'replace filter, 2 hrs labor @85, parts 240, haul old one' },
    ],
    t: `Turn my notes into a clear, professional quote I can send a customer.
Customer: {customer}.
My notes: {notes}.
List each item with its price, add a subtotal and a total, and write one friendly line at the top and one at the bottom. Don't add anything I didn't mention. Tell me if any price looks missing.`,
  },
  {
    id: 'explain-price', cat: 'quote', title: 'Explain why the price is what it is',
    when: 'A customer thinks the price is high and you want to explain the value plainly.',
    fields: [
      { k: 'job', label: 'What is the job and price?', ph: 'a full resurface for $8,200' },
      { k: 'covers', label: 'What does the price cover?', ph: 'materials, 3 days of work, 2-year warranty' },
    ],
    t: `Help me explain a price to a customer in a friendly, plain way.
The job and price: {job}.
What it covers: {covers}.
Explain the value without sounding defensive or salesy. Keep it under 120 words.`,
  },
  {
    id: 'invoice-note', cat: 'quote', title: 'Write the note on an invoice',
    when: 'You want a short thank-you and clear payment steps on the bill.',
    fields: [
      { k: 'job', label: 'What job is it for?', ph: 'December pool service' },
      { k: 'how', label: 'How can they pay?', ph: 'check, Zelle, or card by phone' },
    ],
    t: `Write a short, warm note for the bottom of an invoice.
It's for {job}.
Ways to pay: {how}.
Thank them, make the payment steps easy to follow, and keep it to 3 or 4 sentences.`,
  },

  // Text messages
  {
    id: 'running-late', cat: 'text', title: 'Running late text',
    when: 'You’re behind schedule and want to let the customer know right away.',
    fields: [
      { k: 'who', label: 'Customer’s first name', ph: 'Linda' },
      { k: 'time', label: 'When will you get there?', ph: 'about 2:30' },
    ],
    t: `Write a short, polite text message to a customer named {who}.
I'm running late and will be there {time}.
Apologize briefly and thank them. One or two sentences, no emojis.`,
  },
  {
    id: 'reminder', cat: 'text', title: 'Appointment reminder text',
    when: 'You want fewer no-shows and a quick yes from the customer.',
    fields: [
      { k: 'who', label: 'Customer’s first name', ph: 'Mark' },
      { k: 'when', label: 'Day and time', ph: 'Tuesday at 9 AM' },
      { k: 'what', label: 'What is it for?', ph: 'the yearly AC checkup' },
    ],
    t: `Write a friendly reminder text to {who}.
Their appointment is {when}.
It's for {what}.
Ask them to reply YES to confirm or call if they need a new time. Keep it short and plain.`,
  },
  {
    id: 'job-done', cat: 'text', title: 'Job’s done text, with a review ask',
    when: 'You just finished, and it’s the best moment to ask for a review.',
    fields: [
      { k: 'who', label: 'Customer’s first name', ph: 'Tom' },
      { k: 'what', label: 'What did you finish?', ph: 'the new fence' },
      { k: 'link', label: 'Your review link (optional)', ph: 'your Google review link' },
    ],
    t: `Write a short thank-you text to {who}.
We just finished {what}.
Thank them, and kindly ask them to leave a review if they're happy. Here is the link: {link}.
Two or three sentences, warm and not pushy.`,
  },
  {
    id: 'crew-text', cat: 'text', title: 'Clear instructions for my crew',
    when: 'You need to send the crew the day’s plan so nobody has to call you.',
    fields: [
      { k: 'plan', label: 'The plan, in your own words', ph: '1st stop Oak St 8am bring ladder, then Main St, Smith needs gate code 4412' },
    ],
    t: `Turn this into a clear, short text for my crew, in order, easy to read on a phone:
{plan}
Use a numbered list. Keep every detail I gave, and don't add any.`,
  },

  // Customers and reviews
  {
    id: 'good-review', cat: 'customer', title: 'Thank someone for a good review',
    when: 'Someone left you a nice review and you want to reply in public.',
    fields: [
      { k: 'review', label: 'Paste the review', ph: 'Great service, showed up on time and...' },
    ],
    t: `Write a short public reply to this good review of my business:
{review}
Thank them by name if a name is there, mention one specific thing they said, and keep it to 2 or 3 sentences. Sound like a real person, not a company.`,
  },
  {
    id: 'bad-review', cat: 'customer', title: 'Answer a bad review the right way',
    when: 'A tough review is up and you want to respond calmly where everyone can see it.',
    fields: [
      { k: 'review', label: 'Paste the review', ph: 'They never called me back...' },
      { k: 'side', label: 'Your side, in one or two lines (optional)', ph: 'we called twice and left messages' },
    ],
    t: `Help me write a calm, professional public reply to this review:
{review}
My side of it: {side}.
Don't argue or blame. Thank them, show we care, and invite them to call me directly to make it right. Under 80 words.`,
  },
  {
    id: 'faq', cat: 'customer', title: 'Answer a question I get all the time',
    when: 'Customers keep asking the same thing, and you want one good answer to reuse.',
    fields: [
      { k: 'question', label: 'The question', ph: 'How often should I service my pool?' },
      { k: 'answer', label: 'Your answer, in your own words', ph: 'weekly in summer, every two weeks in winter' },
    ],
    t: `Help me write a clear, friendly answer to a question my customers ask a lot.
The question: {question}
My answer, in my own words: {answer}
Make it easy to understand for someone who knows nothing about my trade. Keep it under 120 words.`,
  },

  // Getting organized
  {
    id: 'week-plan', cat: 'organize', title: 'Plan my week',
    when: 'Too much on your plate, and you want it sorted into days.',
    fields: [
      { k: 'list', label: 'Everything on your plate, in any order', ph: 'quotes for 3 jobs, call supplier, truck oil change, Lopez install' },
      { k: 'limits', label: 'Anything fixed? (optional)', ph: 'Wednesday afternoon is off' },
    ],
    t: `Help me plan my week.
Here's everything on my plate: {list}.
Fixed times or limits: {limits}.
Sort it into a simple day-by-day plan, put the most important things first, and tell me what could wait until next week.`,
  },
  {
    id: 'checklist', cat: 'organize', title: 'Make a checklist for a job',
    when: 'You want a step-by-step list so nothing gets forgotten on site.',
    fields: [
      { k: 'job', label: 'What kind of job?', ph: 'opening a pool for the season' },
    ],
    t: `Make a simple checklist for this job: {job}.
Put the steps in order, keep each one short, and include the tools or supplies to bring. Format it so I can print it or read it on my phone.`,
  },
  {
    id: 'notes-summary', cat: 'organize', title: 'Clean up my notes',
    when: 'You have messy notes from a call or meeting and need the important parts.',
    fields: [
      { k: 'notes', label: 'Paste your notes', ph: 'talked w/ supplier, price going up jan, need order by 15th...' },
    ],
    t: `Clean up these notes and pull out what matters:
{notes}
Give me a short summary, a list of things I need to do with any dates, and any numbers I should remember.`,
  },
  {
    id: 'decide', cat: 'organize', title: 'Help me make a decision',
    when: 'You’re stuck between two choices and want to think it through.',
    fields: [
      { k: 'choice', label: 'What are the choices?', ph: 'hire a second tech, or buy a second truck first' },
      { k: 'matters', label: 'What matters most to you?', ph: 'cash flow and not burning out' },
    ],
    t: `Help me think through a decision for my small business.
The choices: {choice}.
What matters most to me: {matters}.
Lay out the pros and cons of each in plain words, ask me any questions you need, and tell me what you'd want to know before deciding. Don't make the decision for me.`,
  },

  // Getting the word out
  {
    id: 'social-post', cat: 'market', title: 'A quick social media post',
    when: 'You finished good work and want to show it off.',
    fields: [
      { k: 'what', label: 'What did you do?', ph: 'turned a green pool blue in 3 days' },
      { k: 'where', label: 'Town or area (optional)', ph: 'Brandon' },
    ],
    t: `Write a short social media post for my small business.
What we did: {what}.
Where: {where}.
Sound proud but humble, write like a real local business owner, and end with an easy way to reach us. Under 60 words, no hashtags unless I ask.`,
  },
  {
    id: 'about-us', cat: 'market', title: 'Write my “About us”',
    when: 'You need a short story of your business for a website or flyer.',
    fields: [
      { k: 'story', label: 'How did you start, and what do you care about?', ph: 'started with one truck in 2012, family run, we show up on time' },
      { k: 'area', label: 'Where do you work?', ph: 'Tampa Bay' },
    ],
    t: `Write a short "About us" for my small business.
My story and what I care about: {story}.
Where we work: {area}.
Keep it warm, true and plain, in first person, under 120 words. Don't add claims I didn't make.`,
  },
  {
    id: 'flyer', cat: 'market', title: 'Words for a flyer or door hanger',
    when: 'You want a simple flyer for a neighborhood or an event.',
    fields: [
      { k: 'offer', label: 'What are you offering?', ph: 'spring AC tune-ups' },
      { k: 'contact', label: 'How do people reach you?', ph: 'call or text 555-123-4567' },
    ],
    t: `Write the words for a simple flyer.
What I'm offering: {offer}.
How to reach me: {contact}.
Give me a short headline, two or three lines about why it matters, and the contact line. Plain, friendly, easy to read from a few feet away.`,
  },
];

// Build the finished prompt from what they typed. A line whose only field was
// left empty is dropped, so the request still reads as a whole.
export function buildPrompt(p, values) {
  return p.t
    .split('\n')
    .map((line) => {
      const keys = [...line.matchAll(/\{(\w+)\}/g)].map((m) => m[1]);
      if (keys.length && keys.every((k) => !(values[k] || '').trim())) return null;
      return line.replace(/\{(\w+)\}/g, (_, k) => (values[k] || '').trim() || '…');
    })
    .filter((l) => l !== null)
    .join('\n');
}

// Free AI helpers. Each opens in a new tab; the person pastes the prompt in.
export const HELPERS = [
  { name: 'ChatGPT', href: 'https://chatgpt.com/' },
  { name: 'Gemini', href: 'https://gemini.google.com/' },
  { name: 'Claude', href: 'https://claude.ai/' },
  { name: 'Copilot', href: 'https://copilot.microsoft.com/' },
];
