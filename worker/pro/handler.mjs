// Everything under /api/pro/: the books themselves, a reader's records, and
// buying and ending a membership.
//
// The books are not in this repository or in the website's public files. They
// are kept in the private PRO_CONTENT store and leave it only through
// serveContent() below, after the reader's membership has been checked.
import { createClient } from '@supabase/supabase-js';
import { parseCookie } from 'cookie';
import { endingLetter, mailConfigured, reminderLetter, sendMail, welcomeLetter } from './mail.mjs';
import { NOT_AVAILABLE_IN, NOT_SOLD_IN, PLANS, PRICES, pricesFor, statedPrice, TERMS_VERSION } from './plans.mjs';
import { issuePass, isValidPassSecret, PASS_COOKIE, readPass } from './pass.mjs';
import { membershipFromSubscription, passFromCheckout, stripeClient, StripeError, verifyWebhook } from './stripe.mjs';

const EDITION = /^[a-z][a-z0-9-]{0,99}$/;
const SEARCH_FILE = /^(?:manifest|(?:terms|passages)-\d{1,4}-[a-f0-9]{16})\.json$/;
const IMAGE = /^(?:[a-z0-9-]+\/){0,3}[a-z0-9-]+\.(?:png|jpg|webp)$/;
const IMAGE_TYPES = { png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp' };
const DAY = 86_400_000;

// PRO_SELLER is the legal name and postal address behind Astor Library. It is
// printed in one place, the end of /pro/terms/, and only while sales are live.
// It must end in a UK postcode before real payments can be taken.
const ADDRESSED = /\S.*,.*\b[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}\b/i;

/**
 * Whether membership can be bought here, and if not, why not. PRO_SALES is the
 * switch: unset or "closed", "test" (Stripe test keys, named testers only) or
 * "live". A key of the wrong sort for the switch keeps the shop shut.
 */
export function salesState(env) {
  const mode = String(env.PRO_SALES || 'closed');
  if (mode !== 'test' && mode !== 'live') return { open: false, mode: 'closed', missing: [] };
  const missing = ['STRIPE_SECRET_KEY', 'STRIPE_WEBHOOK_SECRET', 'STRIPE_PRODUCT', 'PRO_BILLING_SECRET', 'PRO_PASS_SECRET', 'RESEND_API_KEY', 'MAIL_FROM', 'PRO_SELLER']
    .filter(name => !env[name]);
  const kind = /^(?:sk|rk)_(test|live)_/.exec(env.STRIPE_SECRET_KEY || '')?.[1];
  if (kind && kind !== mode) missing.push(`a Stripe key for ${mode} mode`);
  if (!isValidPassSecret(env.PRO_PASS_SECRET) && !missing.includes('PRO_PASS_SECRET')) missing.push('PRO_PASS_SECRET of 32 characters or more');
  if (mode === 'live' && env.PRO_SELLER && !ADDRESSED.test(env.PRO_SELLER)) missing.push('PRO_SELLER with a name and a postal address');
  return { open: missing.length === 0, mode, missing };
}

const isTester = (env, email) => String(env.PRO_TESTERS || '').toLocaleLowerCase().split(/[\s,]+/).filter(Boolean).includes(String(email || '').toLocaleLowerCase());
const countryOf = request => String(request.cf?.country || request.headers.get('CF-IPCountry') || '').toUpperCase();

export function createProHandler({ json, PublicError, assertSameOrigin, createRequestClient, configured, publicOrigin }) {
  // ---- Talking to the database -------------------------------------------

  function failure(error) {
    const code = String(error?.code || '');
    if (['28000', '42501', 'PGRST301', 'PGRST302', 'PGRST303'].includes(code) || error?.status === 401) return new PublicError('Sign in to continue.', 401);
    if (code === '22023') return new PublicError('The request could not be read.', 400);
    console.error('Astor Pro database call failed', code, error?.message);
    return new PublicError('The library could not be reached. Try again in a minute.', 503);
  }

  // The website signs readers in with HttpOnly cookies; an app will send the
  // same account's access token instead. Either way the database decides, from
  // the reader's own token, what they may see.
  function readerClient(request, env) {
    if (!configured(env)) throw new PublicError('Accounts are not available at the moment.', 503);
    const bearer = /^Bearer ([A-Za-z0-9._-]{20,4096})$/.exec(request.headers.get('Authorization') || '')?.[1];
    if (bearer) {
      const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_PUBLISHABLE_KEY, {
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
        global: { headers: { Authorization: `Bearer ${bearer}` } }
      });
      return { supabase, apply: response => response, user: async () => (await supabase.auth.getUser(bearer)).data?.user || null };
    }
    if (!/(?:^|;\s*)sb-[^=;]+=/.test(request.headers.get('Cookie') || '')) throw new PublicError('Sign in to continue.', 401);
    const client = createRequestClient(request, env);
    return { ...client, user: async () => (await client.supabase.auth.getUser()).data?.user || null };
  }

  async function ask(client, name, args) {
    let result;
    try { result = await client.supabase.rpc(name, args); } catch (error) { throw failure(error); }
    if (result.error) throw failure({ ...result.error, message: result.error.message, status: result.status });
    return result.data;
  }

  async function signedIn(client) {
    const user = await client.user();
    if (!user) throw new PublicError('Sign in to continue.', 401);
    return user;
  }

  async function billing(env, name, args) {
    const response = await fetch(`${env.SUPABASE_URL}/rest/v1/rpc/${name}`, {
      method: 'POST',
      headers: { apikey: env.SUPABASE_PUBLISHABLE_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_secret: env.PRO_BILLING_SECRET, ...args }),
      signal: AbortSignal.timeout(15_000)
    });
    if (!response.ok) throw new Error(`${name} failed with ${response.status}: ${(await response.text()).slice(0, 300)}`);
    return response;
  }
  const bill = async (env, name, args) => {
    const text = await (await billing(env, name, args)).text();
    return text ? JSON.parse(text) : null;
  };

  // ---- The books ----------------------------------------------------------

  const passCookie = (request, value, maxAge) =>
    `${PASS_COOKIE}=${value}; Path=/api/pro; Max-Age=${maxAge}; HttpOnly; SameSite=Lax${new URL(request.url).protocol === 'https:' ? '; Secure' : ''}`;

  const readerPass = (request, env) =>
    readPass(env.PRO_PASS_SECRET, parseCookie(request.headers.get('Cookie') || '')[PASS_COOKIE]);

  async function passHeaders(request, env, user, accessUntil) {
    const pass = user && await issuePass(env.PRO_PASS_SECRET, user, accessUntil);
    return pass ? { 'Set-Cookie': passCookie(request, pass.value, pass.maxAge) } : {};
  }

  const userFromToken = async client => {
    const { data } = await client.supabase.auth.getClaims();
    return data?.claims?.sub || null;
  };

  async function store(request, env, name, type, headers, cacheControl) {
    if (!env.PRO_CONTENT) throw new PublicError('The library is not open yet.', 503);
    const { value, metadata } = await env.PRO_CONTENT.getWithMetadata(name, { type: 'stream', cacheTtl: 3600 });
    if (!value) throw new PublicError('This edition could not be found.', 404);
    const etag = metadata?.hash ? `"${metadata.hash}"` : '';
    const out = {
      'Content-Type': type, 'Cache-Control': cacheControl, 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex',
      'Cross-Origin-Resource-Policy': 'same-origin', ...(etag ? { ETag: etag } : {}), ...headers
    };
    const known = (request.headers.get('If-None-Match') || '').split(',').map(tag => tag.trim().replace(/^W\//, ''));
    if (etag && known.includes(etag)) {
      await value.cancel?.();
      return { metadata, response: new Response(null, { status: 304, headers: out }) };
    }
    if (metadata?.gzip) {
      return { metadata, response: new Response(value, { headers: { ...out, 'Content-Encoding': 'gzip', Vary: 'Accept-Encoding' }, encodeBody: 'manual' }) };
    }
    return { metadata, response: new Response(value, { headers: out }) };
  }

  const refused = (message, reason, status) => json({ error: message, reason }, status);
  const NEEDS_MEMBERSHIP = 'This book is open to Astor Pro members.';

  async function serveEdition(request, env, edition) {
    if (!EDITION.test(edition)) throw new PublicError('This edition could not be found.', 404);
    if (NOT_AVAILABLE_IN[edition]?.includes(countryOf(request))) {
      return refused('This book is still in copyright in the country you are reading from, so we cannot open it there.', 'territory', 451);
    }
    const client = readerClient(request, env);
    let user, permission;
    try {
      [user, permission] = [await userFromToken(client), await ask(client, 'open_pro_edition', { p_edition: edition })];
    } catch (error) {
      // The database is out of reach. A member who was let in within the last
      // half hour may carry on; anyone else is asked to try again.
      const pass = error.status === 503 ? await readerPass(request, env) : null;
      if (!pass) throw error;
      return (await store(request, env, `editions/${edition}.json`, 'application/json; charset=utf-8', {}, 'private, no-cache')).response;
    }
    if (!permission?.allowed) {
      return client.apply(permission?.reason === 'limit'
        ? refused('You have opened a great many books today. The rest will be here tomorrow.', 'limit', 429)
        : refused(NEEDS_MEMBERSHIP, 'membership', 402));
    }
    const headers = await passHeaders(request, env, user, permission.accessUntil);
    return client.apply((await store(request, env, `editions/${edition}.json`, 'application/json; charset=utf-8', headers, 'private, no-cache')).response);
  }

  // The index the library search reads, and the illustrations. The search index
  // holds the text of every book, so it is guarded in the same way.
  async function requirePass(request, env) {
    if (await readerPass(request, env)) return { headers: {}, apply: response => response };
    const client = readerClient(request, env);
    const membership = await ask(client, 'my_pro_membership');
    if (!membership?.active) return { refusal: client.apply(refused(NEEDS_MEMBERSHIP, 'membership', 402)) };
    return { headers: await passHeaders(request, env, await userFromToken(client), membership.membership.accessUntil), apply: client.apply };
  }

  async function serveSearch(request, env, file) {
    if (!SEARCH_FILE.test(file)) throw new PublicError('Not found.', 404);
    const access = await requirePass(request, env);
    if (access.refusal) return access.refusal;
    // Every part but the manifest carries its revision in its name.
    const cache = file === 'manifest.json' ? 'private, no-cache' : 'private, max-age=604800, immutable';
    return access.apply((await store(request, env, `search/${file}`, 'application/json; charset=utf-8', access.headers, cache)).response);
  }

  async function serveImage(request, env, file) {
    if (!IMAGE.test(file)) throw new PublicError('Not found.', 404);
    const type = IMAGE_TYPES[file.split('.').pop()];
    const pass = await readerPass(request, env);
    if (pass) return (await store(request, env, `images/${file}`, type, {}, 'private, max-age=604800')).response;
    // Pictures in a free sample are open to everyone.
    const sample = await store(request, env, `images/${file}`, type, {}, 'public, max-age=604800');
    if (sample.metadata?.sample) return sample.response;
    await sample.response.body?.cancel?.();
    const access = await requirePass(request, env);
    if (access.refusal) return access.refusal;
    return access.apply((await store(request, env, `images/${file}`, type, access.headers, 'private, max-age=604800')).response);
  }

  // ---- A reader's records -------------------------------------------------

  async function readBody(request, limit) {
    if (Number(request.headers.get('Content-Length') || 0) > limit) throw new PublicError('Your records are too large to save to your account.', 413);
    const bytes = await request.arrayBuffer().catch(() => null);
    if (!bytes) throw new PublicError('The request could not be read.', 400);
    if (bytes.byteLength > limit) throw new PublicError('Your records are too large to save to your account.', 413);
    try {
      const value = JSON.parse(new TextDecoder().decode(bytes) || '{}');
      if (value && typeof value === 'object' && !Array.isArray(value)) return value;
    } catch { /* answered below */ }
    throw new PublicError('The request could not be read.', 400);
  }

  async function handleState(request, env) {
    const client = readerClient(request, env);
    if (request.method === 'GET') return client.apply(json(await ask(client, 'get_pro_state')));
    if (request.method !== 'PUT') throw new PublicError('Method not allowed.', 405);
    const body = await readBody(request, 1_100_000);
    const match = /^"(\d{1,15})"$/.exec(request.headers.get('If-Match') || '');
    if (!match || Number(match[1]) !== body.revision) throw new PublicError('Load your records again before saving.', 428);
    const result = await ask(client, 'save_pro_state', { p_revision: body.revision, p_state: body.state ?? null });
    if (result.outcome === 'saved') return client.apply(json({ revision: result.revision }));
    if (result.outcome === 'conflict') return client.apply(json({ error: 'Your records changed on another device.', revision: result.revision, state: result.state }, 409));
    return client.apply(json({ error: 'Your records are too large to save to your account.' }, 413));
  }

  async function handleSession(request, env) {
    if (request.method !== 'GET') throw new PublicError('Method not allowed.', 405);
    const sales = salesState(env);
    const country = countryOf(request);
    const prices = pricesFor(country), list = PRICES[prices];
    const shop = { open: sales.open && sales.mode === 'live', here: !NOT_SOLD_IN.includes(country), prices: { year: list.year.text, month: list.month.text, note: list.note } };
    if (!configured(env)) return json({ configured: false, user: null, entitlement: null, sales: shop });
    let client;
    try { client = readerClient(request, env); } catch { return json({ configured: true, user: null, entitlement: null, sales: shop }); }
    const user = await client.user();
    if (!user) return client.apply(json({ configured: true, user: null, entitlement: null, sales: shop }));
    if (sales.open && sales.mode === 'test' && isTester(env, user.email)) Object.assign(shop, { open: true, test: true });
    let entitlement = null;
    try { entitlement = await ask(client, 'my_pro_membership'); } catch (error) { if (error.status !== 503) throw error; }
    return client.apply(json({
      configured: true, user: { id: user.id, email: user.email || '' }, sales: shop,
      ...(entitlement?.membership ? { price: statedPrice('month', entitlement.membership.prices) } : {}),
      entitlement
    }));
  }

  // ---- Buying and ending a membership --------------------------------------

  async function requireSales(request, env, client) {
    const sales = salesState(env);
    const user = await signedIn(client);
    if (!sales.open || (sales.mode === 'test' && !isTester(env, user.email))) throw new PublicError('Astor Pro membership is not on sale yet.', 503);
    return user;
  }

  // Ending a membership must work even when nothing new is being sold.
  async function requireStripe(env, client) {
    const user = await signedIn(client);
    if (!env.STRIPE_SECRET_KEY || !env.PRO_BILLING_SECRET) throw new PublicError('Payments cannot be reached at the moment. Write to support@astorlibrary.com and we will do this for you.', 503);
    return user;
  }

  const current = record => (record?.memberships || []).filter(item => item.source === 'stripe');

  async function record(env, event) {
    return bill(env, 'billing_apply', { p_event: event });
  }

  async function handleCheckout(request, env, client) {
    const user = await requireSales(request, env, client);
    const wanted = await readBody(request, 4_096), plan = PLANS[wanted.plan];
    if (!plan) throw new PublicError('Choose a membership first.', 400);
    // Only the reader can give up the fortnight's right to cancel, and only by saying so.
    if (wanted.openNow !== true) throw new PublicError('Read the terms and press Agree and continue.', 400);
    const country = countryOf(request);
    if (NOT_SOLD_IN.includes(country)) throw new PublicError('Stripe, which takes our payments, cannot take one from the country you are in.', 403);
    const prices = pricesFor(country), list = PRICES[prices];
    const held = await ask(client, 'my_pro_billing');
    const renewing = (held.memberships || []).find(item => item.renews);
    if (renewing) {
      throw new PublicError(plan.renews
        ? 'You already have a monthly membership.'
        : 'You have a monthly membership. Cancel it first; the year you buy will then begin when the month you have paid for ends.', 409);
    }
    const until = (held.memberships || []).map(item => Date.parse(item.accessUntil)).sort((a, b) => b - a)[0];
    if (until && (plan.renews || until > Date.now() + 90 * DAY)) {
      throw new PublicError(plan.renews
        ? 'Your membership has not run out yet. You can start a monthly one when it does.'
        : 'Your membership still has more than three months to run. You can add another year nearer the time.', 409);
    }
    const stripe = stripeClient(env);
    let customer = held.customer;
    if (!customer) {
      const created = await stripe.post('customers', { email: user.email, metadata: { user_id: user.id } }, { idempotencyKey: `customer:${user.id}` });
      customer = await bill(env, 'billing_link_customer', { p_user: user.id, p_customer: created.id });
    }
    // One open checkout at a time, so that two tabs cannot both be paid for.
    const open = await stripe.get('checkout/sessions', { customer, status: 'open', limit: 10 });
    for (const session of open.data || []) await stripe.post(`checkout/sessions/${session.id}/expire`, {}).catch(() => {});

    const origin = publicOrigin(request, env);
    const metadata = { user_id: user.id, plan: plan.id, prices, terms: TERMS_VERSION, open_now: 'agreed' };
    // Stripe is the seller: it adds and pays over sales tax and VAT, sends the
    // receipt and answers disputes. In return it sets some of the page itself.
    const session = await stripe.post('checkout/sessions', {
      managed_payments: { enabled: true },
      mode: plan.renews ? 'subscription' : 'payment',
      customer, client_reference_id: user.id, metadata, locale: 'auto',
      billing_address_collection: 'required',
      line_items: { 0: { quantity: 1, price_data: {
        currency: list.currency, unit_amount: list[plan.id].amount, tax_behavior: list.tax, product: env.STRIPE_PRODUCT,
        ...(plan.renews ? { recurring: { interval: 'month' } } : {})
      } } },
      ...(plan.renews ? { subscription_data: { metadata } } : { payment_intent_data: { metadata, description: `Astor Pro: ${plan.name}` } }),
      expires_at: Math.floor(Date.now() / 1000) + 31 * 60,
      success_url: `${origin}/account/?joined={CHECKOUT_SESSION_ID}#membership`,
      cancel_url: `${origin}/pro/#join`
    });
    return json({ url: session.url });
  }

  async function applySubscription(env, stripe, id, eventId, eventType) {
    const asked = new Date();
    const subscription = await stripe.get(`subscriptions/${id}`);
    const membership = membershipFromSubscription(subscription, asked);
    if (!membership) return { outcome: 'ignored', subscription };
    const open = () => record(env, { ...membership, eventId, eventType });
    const result = membership.status === 'active'
      ? await welcomeThen(env, eventType, { id, customer: idOf(subscription.customer), at: subscription.created, ...membership }, open) : await open();
    return { ...result, subscription };
  }

  async function applyPass(env, session, plan, eventId, eventType) {
    const pass = passFromCheckout(session, plan);
    if (!pass) return { outcome: 'unpaid' };
    return welcomeThen(env, eventType, { id: session.id, customer: idOf(session.customer), at: session.created, ...pass }, () => record(env, { ...pass, eventId, eventType }));
  }

  // A reader loses the fortnight's right to cancel only if it has been
  // confirmed in writing before the library opens, so the letter goes first. Its
  // key means one copy, however often it is asked for. If the post is down the
  // library opens all the same, and Stripe's message brings the letter later.
  async function welcomeThen(env, eventType, { id, customer, at, plan, prices, periodEnd }, open) {
    const bought = eventType.startsWith('checkout.');
    let failed = null;
    if (bought || Date.now() / 1000 - at < 23 * 3600) {
      const terms = await termsToKeep(env);
      failed = await writeTo(env, customer, `welcome-${id}`, details => welcomeLetter({ plan, prices, periodEnd, terms, ...details })).then(() => null, error => error);
    }
    const result = await open();
    if (failed && bought) throw failed;
    if (failed) console.error('A welcome letter could not be sent yet', failed.message);
    return result;
  }

  // The terms as a PDF (scripts/pro-terms-pdf.js), in base64 for the post.
  async function termsToKeep(env) {
    const page = await env.ASSETS.fetch(new Request(new URL('/pro/terms/terms.pdf', env.SITE_URL || 'https://astorlibrary.com'))).catch(() => null);
    if (!page?.ok) return '';
    return btoa(Array.from(new Uint8Array(await page.arrayBuffer()), byte => String.fromCharCode(byte)).join(''));
  }

  // Called when the reader comes back from the payment page, so that the
  // library opens at once instead of when Stripe's message arrives.
  async function handleConfirm(request, env, client) {
    const user = await requireStripe(env, client);
    const id = String((await readBody(request, 4_096)).session || '');
    if (!/^cs_[A-Za-z0-9_]{10,200}$/.test(id)) throw new PublicError('The payment could not be found.', 400);
    const stripe = stripeClient(env);
    const session = await stripe.get(`checkout/sessions/${id}`);
    if (session.metadata?.user_id !== user.id) throw new PublicError('The payment could not be found.', 404);
    if (session.status !== 'complete') return json({ outcome: 'pending' });
    const plan = PLANS[session.metadata.plan];
    if (session.mode === 'subscription') await applySubscription(env, stripe, session.subscription, `confirm:${id}`, 'confirm');
    else if (!plan || (await applyPass(env, session, plan, `confirm:${id}`, 'confirm')).outcome === 'unpaid') return json({ outcome: 'pending' });
    return json({ outcome: 'joined', ...await ask(client, 'my_pro_membership') });
  }

  async function handleRenewal(request, env, client, renew) {
    await requireStripe(env, client);
    const membership = current(await ask(client, 'my_pro_billing')).find(item => item.externalId.startsWith('sub_'));
    if (!membership) throw new PublicError('You do not have a membership that renews.', 409);
    if (membership.renews !== renew) {
      const stripe = stripeClient(env);
      await stripe.post(`subscriptions/${membership.externalId}`, { cancel_at_period_end: !renew });
      await applySubscription(env, stripe, membership.externalId, `reader:${crypto.randomUUID()}`, renew ? 'resume' : 'cancel');
    }
    return json(await ask(client, 'my_pro_membership'));
  }

  async function handleCard(request, env, client) {
    await requireStripe(env, client);
    const held = await ask(client, 'my_pro_billing');
    if (!held.customer) throw new PublicError('You have not paid by card on this account.', 409);
    const session = await stripeClient(env).post('billing_portal/sessions', {
      customer: held.customer, return_url: `${publicOrigin(request, env)}/account/#membership`,
      ...(env.STRIPE_PORTAL ? { configuration: env.STRIPE_PORTAL } : {}),
      flow_data: { type: 'payment_method_update' }
    });
    return json({ url: session.url });
  }

  const actions = {
    checkout: handleCheckout, confirm: handleConfirm, card: handleCard,
    cancel: (request, env, client) => handleRenewal(request, env, client, false),
    resume: (request, env, client) => handleRenewal(request, env, client, true)
  };

  // ---- Stripe's messages -----------------------------------------------------

  const idOf = value => typeof value === 'string' ? value : value?.id;

  async function writeTo(env, customer, key, letter) {
    if (!mailConfigured(env)) return;
    const contact = await bill(env, 'billing_contact', { p_customer: customer });
    if (contact?.email) await sendMail(env, { to: contact.email, key, ...letter({ origin: new URL(env.SITE_URL || 'https://astorlibrary.com').origin }) });
  }

  // Nobody reads on for a month they have had back. Whoever returns the money,
  // here or at Link, the subscription it paid for stops; Stripe's message about
  // that closes the library and sends the letter.
  async function endPaidBy(stripe, payment, refunded) {
    const { customer } = await stripe.get(`payment_intents/${payment}`);
    if (!customer) return 'ignored';
    const { data } = await stripe.get('subscriptions', { customer: idOf(customer), limit: 10, expand: { 0: 'data.latest_invoice.payments' } });
    const paid = (data || []).find(item => item.latest_invoice?.payments?.data?.some(part => idOf(part.payment?.payment_intent) === payment));
    if (!paid) return 'ignored';
    if (refunded) await stripe.post(`subscriptions/${paid.id}`, { metadata: { refunded: 'yes' } });
    await stripe.remove(`subscriptions/${paid.id}`);
    return 'ended';
  }

  async function handleEvent(env, event) {
    const stripe = stripeClient(env);
    const object = event.data.object;
    const mark = { eventId: event.id, eventType: event.type };
    switch (event.type) {
      case 'checkout.session.completed':
      case 'checkout.session.async_payment_succeeded': {
        const plan = PLANS[object.metadata?.plan];
        if (!plan) return 'ignored';
        const result = object.mode === 'subscription'
          ? await applySubscription(env, stripe, idOf(object.subscription), mark.eventId, mark.eventType)
          : await applyPass(env, object, plan, mark.eventId, mark.eventType);
        return result.outcome;
      }
      case 'customer.subscription.updated':
      case 'customer.subscription.deleted':
      case 'customer.subscription.paused':
      case 'customer.subscription.resumed': {
        const result = await applySubscription(env, stripe, object.id, mark.eventId, mark.eventType);
        if (['duplicate', 'ignored', 'no-account'].includes(result.outcome)) return result.outcome;
        const before = event.data.previous_attributes || {};
        const plan = object.metadata?.plan || 'month';
        const cancelled = event.type === 'customer.subscription.updated' && object.cancel_at_period_end && before.cancel_at_period_end === false;
        const refunded = event.type === 'customer.subscription.deleted' && object.metadata?.refunded === 'yes';
        const unpaid = event.type === 'customer.subscription.deleted' && object.cancellation_details?.reason === 'payment_failed';
        if (cancelled || refunded || unpaid) {
          const until = cancelled ? new Date((object.items?.data?.[0]?.current_period_end ?? object.current_period_end) * 1000).toISOString() : new Date().toISOString();
          await writeTo(env, idOf(object.customer), `ending-${event.id}`, details => endingLetter({ plan, accessUntil: until, refunded, unpaid, ...details }));
        }
        return result.outcome;
      }
      case 'invoice.paid':
      case 'invoice.payment_failed': {
        // The first payment is dealt with above, where the letter is sent.
        if (object.billing_reason === 'subscription_create') return 'ignored';
        const id = idOf(object.parent?.subscription_details?.subscription ?? object.subscription);
        return id ? (await applySubscription(env, stripe, id, mark.eventId, mark.eventType)).outcome : 'ignored';
      }
      case 'charge.refunded':
      case 'charge.dispute.created': {
        // A charge refunded in part leaves the membership as it is.
        if (event.type === 'charge.refunded' && object.refunded !== true) return 'ignored';
        const payment = idOf(object.payment_intent) || '';
        const result = await record(env, { kind: 'end-pass', source: 'stripe', paymentRef: payment, ...mark });
        if (result.outcome === 'ignored' && payment) return endPaidBy(stripe, payment, event.type === 'charge.refunded');
        if (event.type === 'charge.refunded' && ['ended', 'already'].includes(result.outcome)) {
          await writeTo(env, idOf(object.customer), `refund-${object.id}`, details => endingLetter({ plan: result.membership.plan, accessUntil: new Date().toISOString(), refunded: true, ...details }));
        }
        return result.outcome;
      }
      default: return 'ignored';
    }
  }

  async function handleWebhook(request, env) {
    if (request.method !== 'POST') throw new PublicError('Method not allowed.', 405);
    if (!env.STRIPE_WEBHOOK_SECRET || !env.PRO_BILLING_SECRET || !env.STRIPE_SECRET_KEY) throw new PublicError('Not found.', 404);
    if (Number(request.headers.get('Content-Length') || 0) > 512_000) throw new PublicError('The message is too large.', 413);
    const raw = await request.text();
    if (raw.length > 512_000 || !await verifyWebhook(raw, request.headers.get('Stripe-Signature'), env.STRIPE_WEBHOOK_SECRET)) {
      throw new PublicError('The signature did not match.', 400);
    }
    const event = JSON.parse(raw);
    const live = /^(?:sk|rk)_live_/.test(env.STRIPE_SECRET_KEY);
    if (typeof event.id !== 'string' || !event.data?.object || Boolean(event.livemode) !== live) return json({ received: true, outcome: 'ignored' });
    try {
      return json({ received: true, outcome: await handleEvent(env, event) });
    } catch (error) {
      // Stripe tries again for three days, so the event must not be remembered
      // as dealt with.
      console.error('Astor Pro payment event failed', event.type, event.id, error);
      await bill(env, 'billing_forget_event', { p_event: event.id }).catch(() => {});
      return json({ error: 'The message will be tried again.' }, 500);
    }
  }

  // ---- Routes ------------------------------------------------------------------

  async function handle(request, env, pathname) {
    const [area, ...rest] = pathname.slice('/api/pro/'.length).replace(/\/+$/, '').split('/');
    const path = rest.join('/');
    if (area === 'webhook' && !path) return handleWebhook(request, env);
    assertSameOrigin(request, env);
    if (area === 'session' && !path) return handleSession(request, env);
    if (area === 'state' && !path) return handleState(request, env);
    if (['editions', 'search', 'images'].includes(area) && path) {
      if (request.method !== 'GET') throw new PublicError('Method not allowed.', 405);
      if (area === 'editions') return serveEdition(request, env, path);
      return area === 'search' ? serveSearch(request, env, path) : serveImage(request, env, path);
    }
    if (Object.hasOwn(actions, area) && !path) {
      if (request.method !== 'POST') throw new PublicError('Method not allowed.', 405);
      const client = readerClient(request, env);
      try { return client.apply(await actions[area](request, env, client)); }
      catch (error) {
        if (!(error instanceof StripeError)) throw error;
        console.error('Astor Pro payment request failed', area, error.status, error.code, error.message);
        throw new PublicError('The payment service did not answer as expected. Nothing has been changed; try again in a minute.', 502);
      }
    }
    throw new PublicError('Not found.', 404);
  }

  /** An account cannot be deleted and go on being charged. */
  async function endBeforeDeletion(env, supabase) {
    const { data, error } = await supabase.rpc('my_pro_billing');
    // Accounts were deletable before Astor Pro existed; without its tables
    // there is nothing to end.
    if (error) { if (['PGRST202', '42883'].includes(error.code)) return; throw failure(error); }
    for (const item of current(data).filter(entry => entry.externalId.startsWith('sub_'))) {
      try { await stripeClient(env).remove(`subscriptions/${item.externalId}`); }
      catch (failed) {
        if (failed.code === 'resource_missing') continue;
        console.error('Membership could not be ended before account deletion', failed.message);
        throw new PublicError('Your membership could not be cancelled, so your account has not been deleted. Try again, or write to support@astorlibrary.com.', 502);
      }
    }
  }

  /** Every night: reminders, tidying, and a private copy of members' records. */
  async function nightly(env, now = new Date()) {
    if (!configured(env) || !env.PRO_BILLING_SECRET) return { skipped: true };
    const report = { reminders: 0, failed: 0, pages: 0 };
    if (mailConfigured(env)) {
      for (const due of await bill(env, 'billing_claim_reminders', { p_limit: 15 })) {
        try {
          const letter = reminderLetter({ plan: due.plan, prices: due.prices, periodEnd: due.periodEnd, origin: new URL(env.SITE_URL || 'https://astorlibrary.com').origin });
          await sendMail(env, { to: due.email, key: `reminder-${due.id}-${due.periodEnd.slice(0, 10)}`, ...letter });
          report.reminders += 1;
        } catch (error) {
          report.failed += 1;
          console.error('A renewal reminder could not be sent', error.message);
          await bill(env, 'billing_release_reminder', { p_id: due.id, p_previous: due.previous });
        }
      }
    }
    report.tidied = await bill(env, 'billing_housekeeping', {});
    if (env.PRO_CONTENT) {
      // Seven copies, one for each day of the week, each overwritten in turn.
      const weekday = now.getUTCDay();
      let after = null;
      do {
        const text = await (await billing(env, 'billing_backup_page', { p_after: after, p_limit: 100 })).text();
        after = /^\{"next": ?"([0-9a-f-]{36})"/.exec(text)?.[1] || null;
        if (after || report.pages === 0) {
          await env.PRO_CONTENT.put(`backups/${weekday}/${String(report.pages).padStart(4, '0')}.json`, text, { metadata: { at: now.toISOString() }, expirationTtl: 9 * 86_400 });
          report.pages += 1;
        }
      } while (after && report.pages < 40);
    }
    return report;
  }

  /** The terms page, with the business details added once payments are real. */
  async function terms(request, env) {
    if (salesState(env).mode !== 'live' || !env.PRO_SELLER || !['GET', 'HEAD'].includes(request.method)) return env.ASSETS.fetch(request);
    const page = await env.ASSETS.fetch(new Request(request.url));
    if (!page.ok) return page;
    const seller = env.PRO_SELLER.trim().replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const html = (await page.text()).replace(/(<span data-pro-seller>)[^<]*/, (_, open) => `${open}Astor Library is the business name of ${seller}.`);
    const headers = new Headers(page.headers);
    for (const name of ['Content-Encoding', 'Content-Length', 'ETag']) headers.delete(name);
    headers.set('Cache-Control', 'no-store');
    headers.set('X-Robots-Tag', 'noindex, noarchive');
    return new Response(request.method === 'HEAD' ? null : html, { status: 200, headers });
  }

  return { handle, endBeforeDeletion, nightly, terms };
}
