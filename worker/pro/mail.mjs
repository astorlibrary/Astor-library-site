// The letters a member must be sent: what they bought, that it has ended, and
// a reminder while it renews. Plain text, from the site's own address, through
// Resend; the provider is behind one function so it can be changed.
import { PLANS, statedPrice } from './plans.mjs';

export const mailConfigured = env => Boolean(env.RESEND_API_KEY && env.MAIL_FROM);

export async function sendMail(env, { to, subject, text, key }) {
  const response = await fetch(env.RESEND_API_BASE ? `${env.RESEND_API_BASE}/emails` : 'https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json', ...(key ? { 'Idempotency-Key': key } : {}) },
    body: JSON.stringify({ from: env.MAIL_FROM, to: [to], subject, text, ...(env.MAIL_REPLY_TO ? { reply_to: env.MAIL_REPLY_TO } : {}) }),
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
const paragraphs = lines => lines.filter(Boolean).join('\n\n') + '\n';

/** The terms page as plain text: a member keeps a copy that cannot change. */
export function termsAsText(html, origin) {
  const main = /<main[^>]*>([\s\S]*?)<\/main>/.exec(html)?.[1] || '';
  return main.replace(/<!--[\s\S]*?-->/g, '').replace(/<h1[\s\S]*?<\/h1>/g, '')
    .replace(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g, (_, href, text) => href.startsWith('/') ? `${text} (${origin}${href})` : text)
    .replace(/<\/(?:h2|p)>/g, '\n\n').replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
    .split('\n').map(line => line.trim()).join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

export function welcomeLetter({ plan: planId, prices, periodEnd, terms, origin, seller }) {
  const plan = PLANS[planId];
  return {
    subject: plan.renews ? 'Your Astor Pro membership' : 'Your year of Astor Pro',
    text: paragraphs([
      'Thank you for joining Astor Pro. The library is here:',
      `${origin}/pro/library/`,
      plan.renews
        ? `You have a monthly membership at ${statedPrice(planId, prices)}. The next payment is on ${day(periodEnd)}, and it renews every month until you cancel.`
        : `You have paid for a year’s membership at ${statedPrice(planId, prices)}. It lasts for twelve months and does not renew. Your account page shows the day it ends: ${origin}/account/#membership`,
      plan.renews ? `You can cancel at any time on your account page, and read to the end of the month you have paid for: ${origin}/account/#membership` : '',
      'When you joined, you asked us to open the library as soon as you had paid, and agreed that you would then lose your 14-day right to cancel for a refund. This email confirms it.',
      'Your receipt comes separately from Link, part of Stripe, which sells memberships for us. Your card statement will show LINK.COM* and our name.',
      `Astor Pro is published by ${seller}. Questions: support@astorlibrary.com`,
      terms ? `Please keep this email. These are the terms you agreed to:\n\n${terms}` : `Please keep this email. Membership terms: ${origin}/pro/terms/`
    ])
  };
}

export function endingLetter({ accessUntil, refunded, unpaid, origin, seller }) {
  const later = new Date(accessUntil).getTime() > Date.now() + 60_000;
  return {
    subject: refunded ? 'Your Astor Pro refund' : unpaid ? 'Your Astor Pro membership has ended' : 'Your Astor Pro membership has been cancelled',
    text: paragraphs([
      refunded
        ? `Your Astor Pro membership has ended and we have refunded the whole payment to your card. Banks usually take five to ten days to show it.`
        : unpaid
          ? 'We could not take the last payment for your monthly Astor Pro membership, so it has ended. You do not owe anything, and we will not try the card again.'
          : 'Your monthly Astor Pro membership has been cancelled. We will not take any more payments.',
      later ? `Your membership ends on ${day(accessUntil)}. You can go on reading until then.` : '',
      `Your notes and bookmarks are still on your account, and you can download them: ${origin}/pro/library/?view=account`,
      `If this is not what you expected, write to support@astorlibrary.com. Astor Pro is published by ${seller}.`
    ])
  };
}

export function reminderLetter({ plan: planId, prices, periodEnd, origin, seller }) {
  return {
    subject: `Astor Pro: your next payment is on ${day(periodEnd)}`,
    text: paragraphs([
      `Your Astor Pro membership renews on ${day(periodEnd)}, when we will take the next payment. The price is ${statedPrice(planId, prices)}, the same as last time.`,
      `To stop it, cancel on your account page before ${day(periodEnd)}: ${origin}/account/#membership`,
      `If you do nothing, it goes on renewing every month until you cancel. The payment after this one is on ${day(monthAfter(periodEnd))}.`,
      `We send this reminder every six months. Membership terms: ${origin}/pro/terms/`,
      `Astor Pro is published by ${seller}. Questions: support@astorlibrary.com`
    ])
  };
}
