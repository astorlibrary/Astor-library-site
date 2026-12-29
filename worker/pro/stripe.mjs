// The few Stripe calls Astor Pro makes, over plain HTTPS. The API version is
// pinned: a new one is adopted by changing it here and running the tests.
import { GRACE_DAYS } from './plans.mjs';

export const STRIPE_VERSION = '2026-12-16.endive';
const DAY = 86_400_000;

export class StripeError extends Error {
  constructor(message, status, code) { super(message); this.name = 'StripeError'; this.status = status; this.code = code; }
}

export function formEncode(value, prefix = '', out = new URLSearchParams()) {
  for (const [name, item] of Object.entries(value)) {
    if (item === undefined || item === null) continue;
    const path = prefix ? `${prefix}[${name}]` : name;
    if (typeof item === 'object') formEncode(item, path, out);
    else out.append(path, String(item));
  }
  return out;
}

export function stripeClient(env) {
  const base = env.STRIPE_API_BASE || 'https://api.stripe.com';
  async function call(method, path, params, { idempotencyKey } = {}) {
    const body = params ? formEncode(params) : null;
    const response = await fetch(`${base}/v1/${path}${method === 'GET' && body ? `?${body}` : ''}`, {
      method,
      headers: {
        Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`,
        'Stripe-Version': STRIPE_VERSION,
        ...(method !== 'GET' && body ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}),
        ...(idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {})
      },
      body: method !== 'GET' && body ? body.toString() : undefined,
      signal: AbortSignal.timeout(15_000)
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new StripeError(data.error?.message || 'Stripe did not accept the request.', response.status, data.error?.code);
    return data;
  }
  return {
    get: (path, params) => call('GET', path, params),
    post: (path, params, options) => call('POST', path, params, options),
    remove: (path, params) => call('DELETE', path, params)
  };
}

function hex(value) {
  if (!/^(?:[0-9a-f]{2})+$/i.test(value)) return null;
  return Uint8Array.from(value.match(/../g), pair => parseInt(pair, 16));
}

/** Checks a webhook's signature against its raw body, as Stripe describes. */
export async function verifyWebhook(rawBody, header, secret, now = Date.now(), toleranceSeconds = 300) {
  if (!secret || typeof header !== 'string' || header.length > 2_000) return false;
  let timestamp = '';
  const signatures = [];
  for (const part of header.split(',')) {
    const at = part.indexOf('=');
    const name = part.slice(0, at).trim();
    if (name === 't') timestamp = part.slice(at + 1).trim();
    if (name === 'v1') signatures.push(part.slice(at + 1).trim());
  }
  if (!/^\d{1,12}$/.test(timestamp) || Math.abs(now / 1000 - Number(timestamp)) > toleranceSeconds) return false;
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
  for (const signature of signatures.slice(0, 5)) {
    const bytes = hex(signature);
    if (bytes && await crypto.subtle.verify('HMAC', key, bytes, encoder.encode(`${timestamp}.${rawBody}`))) return true;
  }
  return false;
}

const seconds = value => Number.isFinite(value) ? new Date(value * 1000) : null;
const iso = date => date ? date.toISOString() : null;

/**
 * What a Stripe subscription means for a reader, or null while its first
 * payment has not gone through.
 *   active, renewing    access to the end of the period, plus the grace days,
 *                       so a reader is never locked out while a renewal settles
 *   active, cancelled   access to the end of the period already paid for
 *   past_due            the period has rolled over but nobody has paid for it:
 *                       the grace days, counted from the failed renewal
 *   anything else       ended
 */
export function membershipFromSubscription(subscription, now = new Date()) {
  const user = subscription.metadata?.user_id;
  if (!user || ['incomplete', 'incomplete_expired'].includes(subscription.status)) return null;
  const item = subscription.items?.data?.[0] || {};
  const start = seconds(item.current_period_start ?? subscription.current_period_start);
  const end = seconds(item.current_period_end ?? subscription.current_period_end);
  const stops = seconds(subscription.cancel_at) || (subscription.cancel_at_period_end ? end : null);
  const base = {
    kind: 'membership', source: 'stripe', userId: user, externalId: subscription.id,
    plan: subscription.metadata.plan || 'month', prices: subscription.metadata.prices || 'gb', startedAt: iso(seconds(subscription.start_date) || seconds(subscription.created)),
    periodEnd: iso(end), providerAt: now.toISOString()
  };
  if (['active', 'trialing'].includes(subscription.status)) {
    const until = stops && stops <= end ? stops : new Date(end.getTime() + GRACE_DAYS * DAY);
    return { ...base, status: 'active', renews: !stops, periodEnd: iso(stops && stops <= end ? stops : end), accessUntil: iso(until) };
  }
  if (subscription.status === 'past_due') {
    return { ...base, status: 'past_due', renews: !stops, accessUntil: iso(new Date(start.getTime() + GRACE_DAYS * DAY)) };
  }
  const ended = seconds(subscription.ended_at) || seconds(subscription.canceled_at) || now;
  return { ...base, status: 'ended', renews: false, accessUntil: iso(ended < now ? ended : now) };
}

/** A paid one-off checkout as a fixed period of membership. */
export function passFromCheckout(session, plan, now = new Date()) {
  const user = session.metadata?.user_id;
  if (!user || session.mode !== 'payment' || session.payment_status !== 'paid') return null;
  return {
    kind: 'pass', source: 'stripe', userId: user, externalId: session.id,
    paymentRef: typeof session.payment_intent === 'string' ? session.payment_intent : session.payment_intent?.id,
    plan: plan.id, prices: session.metadata.prices || 'gb', months: plan.months, providerAt: now.toISOString()
  };
}
