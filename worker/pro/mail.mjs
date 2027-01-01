// The letters a member is sent: a welcome, that the membership has ended, and a
// reminder while it renews. They go from the site's own address, through
// Resend; the provider is behind one function so it can be changed.
//
// Each letter is written once, as a list of parts, and sent twice over: as a
// page with the site's colours and covers, and as plain text for readers whose
// post is set that way. Their pictures are in assets/pro/email-*; letters
// already sent go on pointing at them, so keep the names.
import { PLANS, statedPrice } from './plans.mjs';

export const mailConfigured = env => Boolean(env.RESEND_API_KEY && env.MAIL_FROM);

export async function sendMail(env, { to, subject, text, html, attachments, key }) {
  const response = await fetch(env.RESEND_API_BASE ? `${env.RESEND_API_BASE}/emails` : 'https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json', ...(key ? { 'Idempotency-Key': key } : {}) },
    body: JSON.stringify({ from: env.MAIL_FROM, to: [to], subject, text, html, ...(attachments?.length ? { attachments } : {}), ...(env.MAIL_REPLY_TO ? { reply_to: env.MAIL_REPLY_TO } : {}) }),
    signal: AbortSignal.timeout(10_000)
  });
  // 409: a letter with this key has gone already, or is on its way.
  if (!response.ok && !(key && response.status === 409)) throw new Error(`The mail service answered ${response.status}.`);
}

const day = value => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/London' }).format(new Date(value));
const monthAfter = value => {
  const date = new Date(value), month = date.getUTCMonth();
  date.setUTCMonth(month + 1);
  if (date.getUTCMonth() !== (month + 1) % 12) date.setUTCDate(0);
  return date;
};

// ---- How a letter looks ------------------------------------------------------

const SERIF = "Georgia,'Times New Roman',serif", SANS = 'Arial,Helvetica,sans-serif';
const escape = value => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// A link inside a sentence is written [like this](/account/).
const LINK = /\[([^\]]+)\]\(([^)]+)\)/g;

/**
 * A letter from its parts. A part is a sentence or two of text, or one of
 * { heading }, { button, href }, { picture, alt, height } and { small }.
 */
function letter({ subject, preview, title, parts, origin, seller, covers = false }) {
  const url = href => href.startsWith('/') ? origin + href : href;
  // A date is kept on one line.
  const words = value => escape(value).replace(/\b(\d{1,2}) (?=(?:January|February|March|April|May|June|July|August|September|October|November|December)\b)/g, '$1\u00a0').replace(LINK, (_, label, href) => `<a href="${url(href)}" style="color:#853528;text-decoration:underline;">${label}</a>`);
  const paragraph = (value, style) => `<p style="margin:0 0 18px;color:#424c47;font-family:${SERIF};font-size:17px;line-height:1.6;${style || ''}">${words(value)}</p>`;
  const image = (name, height, alt) => `<img src="${origin}/assets/pro/${name}" width="600" height="${height}" alt="${escape(alt)}" style="display:block;width:100%;max-width:600px;height:auto;border:0;background:#153834;color:#fffaf0;font-family:${SERIF};font-size:20px;line-height:2;text-align:center;">`;
  const foot = `Astor Pro is published by ${seller}. If you have a question, write to [support@astorlibrary.com](mailto:support@astorlibrary.com).`;
  const row = (content, padding) => `<tr><td class="pad" style="padding:${padding};">${content}</td></tr>`;
  const rows = [];
  let held = [];
  const flush = padding => { if (held.length) rows.push(row(held.join('\n'), padding)); held = []; };
  held.push(`<h1 style="margin:0 0 18px;color:#1e2926;font-family:${SERIF};font-size:32px;font-weight:normal;line-height:1.2;">${escape(title)}</h1>`);
  for (const part of parts) {
    if (typeof part === 'string') held.push(paragraph(part));
    else if (part.heading) held.push(`<h2 style="margin:10px 0 8px;color:#1e2926;font-family:${SERIF};font-size:21px;font-weight:normal;line-height:1.3;">${escape(part.heading)}</h2>`);
    else if (part.button) held.push(`<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 18px;"><tr><td bgcolor="#853528" style="background:#853528;border-radius:2px;"><a href="${url(part.href)}" style="display:inline-block;padding:15px 30px;color:#fffdf5;font-family:${SANS};font-size:16px;font-weight:bold;line-height:1.2;text-decoration:none;">${escape(part.button)}</a></td></tr></table>`);
    else if (part.small) held.push(paragraph(part.small, `margin:0 0 12px;color:#595e55;font-family:${SANS};font-size:13px;`));
    else if (part.picture) {
      flush('36px 40px 14px');
      rows.push(`<tr><td style="padding:0;">${image(part.picture, part.height, part.alt)}</td></tr>`);
    }
  }
  flush('36px 40px 14px');
  rows.push(row(`<div style="border-top:1px solid #d7d1c2;padding-top:20px;">${paragraph(foot, `margin:0 0 8px;color:#595e55;font-family:${SANS};font-size:13px;`)}${paragraph('[Your account](/account/#membership) &nbsp; [Membership terms](/pro/terms/) &nbsp; [Privacy](/privacy/)'.replace(/&nbsp;/g, '\u00a0'), `margin:0;color:#595e55;font-family:${SANS};font-size:13px;`)}</div>`, '6px 40px 34px'));
  const html = `<!doctype html>
<html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escape(subject)}</title>
<style>@media (max-width:480px){.pad{padding-left:22px!important;padding-right:22px!important}}</style></head>
<body style="margin:0;padding:0;background:#f1ede3;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escape(preview)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;background:#f1ede3;"><tr><td align="center" style="padding:24px 0;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background:#faf8f2;">
<tr><td style="padding:0;"><a href="${origin}${covers ? '/pro/library/' : '/'}">${covers ? image('email-welcome.jpg', 318, 'Astor Library') : image('email-banner.png', 100, 'Astor Library')}</a></td></tr>
${rows.join('\n')}
</table></td></tr></table>
</body></html>`;
  const plain = value => value.replace(LINK, (_, label, href) => href.startsWith('mailto:') ? label : `${label} (${url(href)})`);
  const text = [title, ...parts.map(part => typeof part === 'string' ? part : part.heading || part.small || (part.button ? `${part.button}: ${url(part.href)}` : '')), foot]
    .filter(Boolean).map(plain).join('\n\n') + '\n';
  return { subject, text, html };
}

// ---- The letters -------------------------------------------------------------

/**
 * Sent before the library opens. It must say that the reader gave up the 14
 * days and bring a copy of the terms that they can keep (docs/ASTOR-PRO.md).
 * `terms` is the terms as a PDF, in base64.
 */
export function welcomeLetter({ plan: planId, prices, periodEnd, terms, origin, seller }) {
  const plan = PLANS[planId], price = statedPrice(planId, prices);
  return {
    ...letter({
      subject: 'Welcome to Astor Pro', title: 'Welcome to Astor Pro', covers: true, origin, seller,
      preview: 'You can now read every book in the library.',
      parts: [
        'Thank you for joining. You can now read more than 160 classic books from the first page to the last. All of Shakespeare’s plays are here, along with Dickens, Austen, the Brontës, Woolf and Homer.',
        { button: 'Start reading', href: '/pro/library/' },
        { picture: 'email-notes.jpg', height: 489, alt: 'The opening of Macbeth in Astor Pro, with the first line highlighted and a note explaining the word hurlyburly' },
        { heading: 'Notes as you read' },
        'The notes tell you what an old word means, who a character is talking about or what was happening at the time. There are more than 60,000 of them across the library.',
        { heading: 'Highlights and your own notes' },
        'Select any passage to highlight it or write a note. Everything is saved to your account, along with your place in each book, so you can start on your phone and carry on at your computer. You can print your notes when it is time to revise.',
        { heading: 'Search every book' },
        'If you remember a line but not where it comes from, you can [search the whole library](/pro/search/) and open the book at that line.',
        { heading: 'Your membership' },
        plan.renews
          ? `Your membership is ${price}. The next payment is on ${day(periodEnd)}, and it renews every month until you cancel, which you can do at any time on [your account page](/account/#membership).`
          : `You have a year’s membership at ${price}. It does not renew, and [your account page](/account/#membership) shows the day it ends.`,
        { small: 'Your receipt comes in a separate email from Link, the part of Stripe that takes the payment for us. Your card statement will show LINK.COM*.' },
        { small: `When you joined, you asked to start reading straight away and agreed that the 14-day right to cancel ${plan.renews ? 'for a refund ' : ''}no longer applies. ${terms ? 'The membership terms are attached for you to keep.' : 'Please keep this email with the [membership terms](/pro/terms/).'}` }
      ]
    }),
    attachments: terms ? [{ filename: 'Astor Pro membership terms.pdf', content: terms }] : []
  };
}

export function endingLetter({ accessUntil, refunded, unpaid, origin, seller }) {
  const later = new Date(accessUntil).getTime() > Date.now() + 60_000;
  const subject = refunded ? 'Your Astor Pro refund' : unpaid ? 'Your Astor Pro membership has ended' : 'Your Astor Pro membership has been cancelled';
  return letter({
    subject, origin, seller,
    title: refunded ? 'Your refund' : unpaid ? 'Your membership has ended' : 'Your membership has been cancelled',
    preview: later ? `You can go on reading until ${day(accessUntil)}.` : 'Your notes and bookmarks are still on your account.',
    parts: [
      refunded
        ? 'Your Astor Pro membership has ended and we have refunded the whole payment to your card. Banks usually take five to ten days to show it.'
        : unpaid
          ? 'We could not take the last payment for your monthly Astor Pro membership, so it has ended. You do not owe anything, and we will not try the card again.'
          : 'Your monthly Astor Pro membership has been cancelled. We will not take any more payments.',
      later ? `Your membership ends on ${day(accessUntil)}. You can go on reading until then.` : '',
      'Your notes and bookmarks are still on your account, and [you can download them](/pro/library/?view=account) whenever you like.',
      ...(unpaid ? [{ button: 'Join again', href: '/pro/#join' }] : []),
      'If this is not what you expected, write to us and we will look into it.'
    ].filter(Boolean)
  });
}

export function reminderLetter({ plan: planId, prices, periodEnd, origin, seller }) {
  return letter({
    subject: `Astor Pro: your next payment is on ${day(periodEnd)}`, origin, seller,
    title: `Your membership renews on ${day(periodEnd)}`,
    preview: `The price is ${statedPrice(planId, prices)}, the same as last time.`,
    parts: [
      `We will take the next payment for Astor Pro on ${day(periodEnd)}. The price is ${statedPrice(planId, prices)}, the same as last time.`,
      `If you want to stop it, cancel on [your account page](/account/#membership) before ${day(periodEnd)}.`,
      `If you do nothing, it goes on renewing every month until you cancel. The payment after this one is on ${day(monthAfter(periodEnd))}.`,
      { small: 'We send this reminder every six months.' }
    ]
  });
}
