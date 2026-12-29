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
      'Thank you for joining Astor Pro. Every book in the library is now open on your account:',
      `${origin}/pro/library/`,
      plan.renews
        ? `You have a monthly membership at ${statedPrice(planId, prices)}. The first payment has been taken. The next will be taken on ${day(periodEnd)}, and one each month after that until you cancel.`
        : `You have paid for a year’s membership at ${statedPrice(planId, prices)}. It runs until ${day(periodEnd)}. It does not renew, and no other payment will be taken.`,
      'Your receipt comes separately, from Link. Link is part of Stripe and sells memberships for us, so your card statement will show LINK.COM* followed by our name.',
      plan.renews ? `You can cancel at any time on your account page. You keep your access to the end of the month you have paid for: ${origin}/account/#membership` : '',
      `If you change your mind within ${REFUND_DAYS} days of joining, for any reason, you can end the membership on your account page and have all your money back. You can also write to support@astorlibrary.com.`,
      'Your notes and bookmarks belong to you. They stay on your account if your membership ends, and you can download them whenever you like.',
      `The full terms are at ${origin}/pro/terms/. Please keep this email: it is your record of the agreement.`,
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
        ? `Your Astor Pro membership has ended and we have refunded the whole payment to the card you paid with. Banks usually take five to ten days to show it.`
        : unpaid
          ? 'We could not take the last payment for your monthly Astor Pro membership, so it has ended. You do not owe anything, and we will not try the card again. You can join again whenever you like.'
          : 'Your monthly Astor Pro membership has been cancelled. We will not take any more payments.',
      later ? `You can go on reading until ${day(accessUntil)}, the end of the month you have paid for.` : '',
      `Your notes and bookmarks are still on your account, and you can download them: ${origin}/pro/library/?view=account`,
      'The study guides, close readings, quizzes and the opening of every book remain free.',
      `If this is not what you expected, write to support@astorlibrary.com. Astor Pro is published by ${seller}.`
    ])
  };
}

export function reminderLetter({ plan: planId, prices, periodEnd, origin, seller }) {
  return {
    subject: `Astor Pro: your next payment is on ${day(periodEnd)}`,
    text: paragraphs([
      `You have a monthly Astor Pro membership at ${statedPrice(planId, prices)}. The next payment will be taken on ${day(periodEnd)}, and one each month after that until you cancel.`,
      `If you want to carry on, you need do nothing. If you don’t, cancel on your account page before ${day(periodEnd)} and that payment will not be taken: ${origin}/account/#membership`,
      `We send this reminder about every six months to everyone whose membership renews. The terms are at ${origin}/pro/terms/.`,
      `Astor Pro is published by ${seller}. Questions: support@astorlibrary.com`
    ])
  };
}
