// The letters a member must be sent: what they bought, that it has ended, and
// a reminder while it renews. Plain text, from the site's own address, through
// Resend; the provider is behind one function so it can be changed.
import { PLANS, REFUND_DAYS, statedPrice } from './plans.mjs';

export const mailConfigured = env => Boolean(env.RESEND_API_KEY && env.MAIL_FROM);

export async function sendMail(env, { to, subject, text, key }) {
  const response = await fetch(env.RESEND_API_BASE ? `${env.RESEND_API_BASE}/emails` : 'https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json', ...(key ? { 'Idempotency-Key': key } : {}) },
    body: JSON.stringify({ from: env.MAIL_FROM, to: [to], subject, text, ...(env.MAIL_REPLY_TO ? { reply_to: env.MAIL_REPLY_TO } : {}) }),
    signal: AbortSignal.timeout(10_000)
  });
  if (!response.ok) throw new Error(`The mail service answered ${response.status}.`);
}

const day = value => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/London' }).format(new Date(value));
const paragraphs = lines => lines.filter(Boolean).join('\n\n') + '\n';

export function welcomeLetter({ plan: planId, prices, periodEnd, origin, seller }) {
  const plan = PLANS[planId];
  return {
    subject: plan.renews ? 'Your Astor Pro membership' : 'Your year of Astor Pro',
    text: paragraphs([
      'Thank you for joining Astor Pro. The library is here:',
      `${origin}/pro/library/`,
      plan.renews
        ? `You have a monthly membership at ${statedPrice(planId, prices)}. The next payment is on ${day(periodEnd)}, and it renews every month until you cancel.`
        : `You have paid for a year’s membership at ${statedPrice(planId, prices)}. It runs until ${day(periodEnd)} and does not renew.`,
      'Your receipt comes separately from Link, part of Stripe, which sells memberships for us. Your card statement will show LINK.COM* and our name.',
      plan.renews ? `You can cancel at any time on your account page, and read to the end of the month you have paid for: ${origin}/account/#membership` : '',
      `You can have a full refund within ${REFUND_DAYS} days of joining, for any reason, from your account page or by writing to support@astorlibrary.com.`,
      `Please keep this email as your record of the agreement. Membership terms: ${origin}/pro/terms/`,
      `Astor Pro is published by ${seller}. Questions: support@astorlibrary.com`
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
      later ? `You can go on reading until ${day(accessUntil)}, the end of the month you have paid for.` : '',
      `Your notes and bookmarks are still on your account, and you can download them: ${origin}/pro/library/?view=account`,
      `If this is not what you expected, write to support@astorlibrary.com. Astor Pro is published by ${seller}.`
    ])
  };
}

export function reminderLetter({ plan: planId, prices, periodEnd, origin, seller }) {
  return {
    subject: `Astor Pro: your next payment is on ${day(periodEnd)}`,
    text: paragraphs([
      `You have a monthly Astor Pro membership at ${statedPrice(planId, prices)}. The next payment is on ${day(periodEnd)}, and it renews every month until you cancel.`,
      `To stop it, cancel on your account page before then: ${origin}/account/#membership`,
      `We send this reminder about every six months. Membership terms: ${origin}/pro/terms/`,
      `Astor Pro is published by ${seller}. Questions: support@astorlibrary.com`
    ])
  };
}
