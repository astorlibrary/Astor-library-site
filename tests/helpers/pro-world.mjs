// A small working copy of everything Astor Pro touches, for testing without a
// network, an account or a card: the site's real Worker and its real SQL (in
// Postgres), with stand-ins for Supabase Auth, Stripe, the mail service and
// Cloudflare's store. The Stripe stand-in keeps customers, checkouts,
// subscriptions and refunds, moves time on, and sends signed messages to the
// webhook as Stripe does. It follows Stripe's published behaviour; it is not
// Stripe, so the same journeys are run once by hand in Stripe's test mode
// before launch (docs/ASTOR-PRO.md).
import { createHmac, randomUUID } from 'node:crypto';
import fs from 'node:fs';
import { gzipSync } from 'node:zlib';
import worker from '../../worker/index.mjs';
import { BILLING_SECRET, createProDatabase } from './pro-database.mjs';

const SITE = 'https://astorlibrary.com';
const SUPABASE = 'https://project.supabase.test';
const DAY = 86_400;
const b64 = value => Buffer.from(typeof value === 'string' ? value : JSON.stringify(value)).toString('base64url');

// Cloudflare compresses an answer marked as gzip unless it is told, each time
// the answer is made, that the body is compressed already. Node never does, so
// a book compressed twice, which no browser can read, would pass unnoticed.
const NodeResponse = globalThis.Response;
class WorkersResponse extends NodeResponse {
  constructor(body, init) {
    const again = body && init?.encodeBody !== 'manual' && new Headers(init?.headers).get('Content-Encoding') === 'gzip';
    super(again ? new NodeResponse(body).body.pipeThrough(new CompressionStream('gzip')) : body, init);
  }
}

export async function createProWorld(overrides = {}) {
  globalThis.Response = WorkersResponse;
  const database = await createProDatabase();
  const users = new Map();
  const mail = [];
  const calls = { supabase: 0, stripe: [] };
  const down = { database: false, mail: false, stripe: false }, hooks = {};
  const files = new Map();

  const env = {
    SUPABASE_URL: SUPABASE, SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_test', SITE_URL: SITE,
    TURNSTILE_SITE_KEY: 'site', TURNSTILE_SECRET_KEY: 'turnstile-secret', RECOVERY_COOKIE_SECRET: 'r'.repeat(48),
    PRO_SALES: 'test', PRO_TESTERS: 'reader@example.test, second@example.test', PRO_SELLER: 'A. <Seller>, 1 Test Street, London N1 1AA',
    PRO_PASS_SECRET: 'p'.repeat(48), PRO_BILLING_SECRET: BILLING_SECRET,
    STRIPE_SECRET_KEY: 'sk_test_abc', STRIPE_WEBHOOK_SECRET: 'whsec_test', STRIPE_PRODUCT: 'prod_test', STRIPE_PORTAL: 'bpc_test',
    RESEND_API_KEY: 're_test', MAIL_FROM: 'Astor Library <support@astorlibrary.com>',
    ASSETS: { fetch: async request => {
      const { pathname } = new URL(request.url);
      return new Response(pathname === '/pro/terms/' ? fs.readFileSync(new URL('../../pro/terms/index.html', import.meta.url)) : `asset ${pathname}`, { status: 200 });
    } },
    PRO_CONTENT: {
      async getWithMetadata(name) {
        const file = files.get(name);
        return file ? { value: new Blob([file.body]).stream(), metadata: file.metadata } : { value: null, metadata: null };
      },
      async put(name, body, options) { files.set(name, { body: Buffer.from(body), metadata: options?.metadata || {} }); }
    },
    ...overrides
  };
  const putFile = (name, body, metadata = {}) => files.set(name, { body: metadata.gzip ? gzipSync(body) : Buffer.from(body), metadata });

  // ---- Supabase Auth and the database's web interface ------------------------

  const token = user => `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ sub: user.id, email: user.email, role: 'authenticated', aal: 'aal1', session_id: user.session, exp: Math.floor(Date.now() / 1000) + 3600, amr: [{ method: 'password', timestamp: Math.floor(Date.now() / 1000) }] })}.${b64('sig')}`;
  const claims = header => {
    const value = /^Bearer (.+)$/.exec(header || '')?.[1];
    if (!value || value.split('.').length !== 3) return null;
    return JSON.parse(Buffer.from(value.split('.')[1], 'base64url'));
  };
  const reply = (body, status = 200) => new Response(body === undefined ? null : JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
  const publicUser = user => ({ id: user.id, aud: 'authenticated', role: 'authenticated', email: user.email, email_confirmed_at: new Date().toISOString(), app_metadata: {}, user_metadata: {}, created_at: new Date().toISOString() });

  async function supabase(url, init) {
    calls.supabase += 1;
    const headers = new Headers(init.headers);
    const caller = claims(headers.get('Authorization'));
    if (url.pathname === '/auth/v1/token') {
      const { email, password } = JSON.parse(init.body);
      const user = users.get(email);
      if (!user || user.password !== password) return reply({ code: 'invalid_credentials', message: 'Invalid login credentials' }, 400);
      user.session = randomUUID();
      return reply({ access_token: token(user), token_type: 'bearer', expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, refresh_token: 'refresh', user: publicUser(user) });
    }
    if (url.pathname === '/auth/v1/logout') return reply(undefined, 204);
    if (url.pathname === '/auth/v1/user') {
      const user = [...users.values()].find(item => item.id === caller?.sub);
      return user ? reply(publicUser(user)) : reply({ message: 'invalid JWT' }, 401);
    }
    if (down.database) throw new TypeError('fetch failed');
    if (url.pathname.startsWith('/rest/v1/rpc/')) {
      const name = url.pathname.split('/').pop();
      if (!/^[a-z_]+$/.test(name)) return reply({ message: 'bad name' }, 400);
      try {
        const value = await database.rpc(caller ? 'authenticated' : 'anon', caller || { role: 'anon' }, name, init.body ? JSON.parse(init.body) : {});
        return reply(value === '' ? null : value);
      } catch (error) {
        return reply({ code: error.code, message: error.message }, ['42501', '28000'].includes(error.code) ? 401 : 400);
      }
    }
    if (url.pathname === '/rest/v1/profiles') return reply([]);
    throw new Error(`Unexpected Supabase call ${url.pathname}`);
  }

  // ---- Stripe --------------------------------------------------------------------

  const stripe = { now: Math.floor(Date.now() / 1000), customers: new Map(), sessions: new Map(), subscriptions: new Map(), refunds: new Map(), idempotent: new Map(), charges: new Map() };
  const make = prefix => `${prefix}_${randomUUID().replace(/-/g, '')}`;

  function unform(body) {
    const out = {};
    for (const [path, value] of new URLSearchParams(body || '')) {
      const keys = path.split(/\[|\]\[|\]/).filter(Boolean);
      let at = out;
      keys.slice(0, -1).forEach(key => { at = at[key] ??= {}; });
      at[keys.at(-1)] = value;
    }
    return out;
  }
  const refuse = (status, code, message) => reply({ error: { code, message, type: 'invalid_request_error' } }, status);
  const period = start => { const date = new Date(start * 1000); date.setUTCMonth(date.getUTCMonth() + 1); return Math.floor(date / 1000); };

  function stripeApi(url, init) {
    const method = init.method, path = url.pathname.replace('/v1/', '');
    const params = unform(method === 'GET' ? url.search.slice(1) : init.body);
    calls.stripe.push({ method, path, params });
    if (down.stripe) return refuse(500, 'api_error', 'down');
    const headers = new Headers(init.headers);
    if (headers.get('Authorization') !== `Bearer ${env.STRIPE_SECRET_KEY}` || !headers.get('Stripe-Version')) return refuse(401, 'auth', 'key');
    const repeat = headers.get('Idempotency-Key');
    if (repeat && stripe.idempotent.has(repeat)) return reply(stripe.idempotent.get(repeat));
    const done = value => { if (repeat) stripe.idempotent.set(repeat, structuredClone(value)); return reply(value); };

    if (method === 'POST' && path === 'customers') {
      const customer = { id: make('cus'), object: 'customer', email: params.email, metadata: params.metadata };
      stripe.customers.set(customer.id, customer); return done(customer);
    }
    if (method === 'GET' && path === 'checkout/sessions') return reply({ data: [...stripe.sessions.values()].filter(s => s.customer === params.customer && s.status === params.status) });
    if (method === 'POST' && path === 'checkout/sessions') {
      const line = params.line_items[0];
      if (!stripe.customers.has(params.customer)) return refuse(400, 'resource_missing', 'No such customer');
      if (!['gbp', 'usd'].includes(line.price_data.currency) || line.price_data.product !== 'prod_test') return refuse(400, 'bad', 'price');
      // What Stripe does not allow when it is the seller:
      // https://docs.stripe.com/payments/managed-payments/update-checkout
      if (params.managed_payments?.enabled !== 'true') return refuse(400, 'bad', 'not sold through Managed Payments');
      const barred = ['adaptive_pricing', 'automatic_tax', 'tax_id_collection', 'payment_method_configuration', 'payment_method_types', 'excluded_payment_method_types', 'customer_update', 'shipping_address_collection', 'shipping_options', 'custom_text', 'invoice_creation'].filter(name => params[name]);
      if (barred.length || params.payment_intent_data?.statement_descriptor || params.payment_intent_data?.receipt_email || params.subscription_data?.invoice_settings) return refuse(400, 'parameter_unknown', `not with Managed Payments: ${barred}`);
      if ((params.mode === 'subscription') !== Boolean(line.price_data.recurring)) return refuse(400, 'bad', 'mode');
      if (params.mode === 'subscription' && !['subscribe', 'auto', undefined].includes(params.submit_type)) return refuse(400, 'bad', `You can not pass \`submit_type: '${params.submit_type}'\` in \`subscription\` mode.`);
      const session = { id: make('cs_test'), object: 'checkout.session', mode: params.mode, status: 'open', payment_status: 'unpaid', created: stripe.now, customer: params.customer, metadata: params.metadata, amount_total: Number(line.price_data.unit_amount), params, url: 'https://checkout.stripe.test/pay' };
      stripe.sessions.set(session.id, session); return done(session);
    }
    let match = /^checkout\/sessions\/(cs_[a-zA-Z0-9_]+)(\/expire)?$/.exec(path);
    if (match) {
      const session = stripe.sessions.get(match[1]);
      if (!session) return refuse(404, 'resource_missing', 'No such session');
      if (match[2]) { if (session.status !== 'open') return refuse(400, 'bad', 'not open'); session.status = 'expired'; }
      return reply(session);
    }
    match = /^payment_intents\/(pi_\w+)$/.exec(path);
    if (match && method === 'GET') {
      const charge = stripe.charges.get(match[1]);
      return charge ? reply({ id: match[1], object: 'payment_intent', customer: charge.customer }) : refuse(404, 'resource_missing', 'No such payment');
    }
    if (method === 'GET' && path === 'subscriptions') {
      return reply({ data: [...stripe.subscriptions.values()].filter(sub => sub.customer === params.customer && sub.status !== 'canceled').map(sub => ({
        ...sub, latest_invoice: params.expand?.[0] === 'data.latest_invoice.payments' ? { id: 'in_1', payments: { data: [{ status: 'paid', payment: { type: 'payment_intent', payment_intent: sub.intent } }] } } : 'in_1'
      })) });
    }
    match = /^subscriptions\/(sub_\w+)$/.exec(path);
    if (match) {
      const sub = stripe.subscriptions.get(match[1]);
      if (!sub) return refuse(404, 'resource_missing', 'No such subscription');
      if (method === 'POST') {
        if (sub.status === 'canceled') return refuse(400, 'resource_missing', 'canceled');
        const before = {};
        if (params.cancel_at_period_end !== undefined) {
          before.cancel_at_period_end = sub.cancel_at_period_end;
          sub.cancel_at_period_end = params.cancel_at_period_end === 'true';
          sub.cancel_at = sub.cancel_at_period_end ? sub.items.data[0].current_period_end : null;
        }
        if (params.metadata) Object.assign(sub.metadata, params.metadata);
        stripe.queue.push(['customer.subscription.updated', structuredClone(sub), before]);
        return reply(sub);
      }
      if (method === 'DELETE') { endSubscription(sub, 'cancellation_requested'); return reply(sub); }
      return reply(sub);
    }
    if (method === 'POST' && path === 'billing_portal/sessions') return reply({ id: 'bps_1', url: 'https://billing.stripe.test/card' });
    return refuse(404, 'unknown', path);
  }

  function endSubscription(sub, reason) {
    sub.status = 'canceled'; sub.canceled_at = sub.ended_at = stripe.now; sub.cancellation_details = { reason };
    stripe.queue.push(['customer.subscription.deleted', structuredClone(sub)]);
  }

  stripe.queue = [];
  const sign = (raw, at = Math.floor(Date.now() / 1000), secret = env.STRIPE_WEBHOOK_SECRET) =>
    `t=${at},v1=${createHmac('sha256', secret).update(`${at}.${raw}`).digest('hex')}`;
  async function deliver([type, object, previous], { id = make('evt'), signature } = {}) {
    const raw = JSON.stringify({ id, object: 'event', type, livemode: false, created: stripe.now, data: { object, ...(previous ? { previous_attributes: previous } : {}) } });
    const response = await worker.fetch(new Request(`${SITE}/api/pro/webhook`, { method: 'POST', headers: { 'Stripe-Signature': signature ?? sign(raw), 'Content-Type': 'application/json' }, body: raw }), env);
    return { status: response.status, body: await response.json(), id };
  }
  /** Sends every waiting message, oldest first, or in another order if asked. */
  async function deliverAll(order = list => list) {
    const waiting = order(stripe.queue.splice(0));
    const out = [];
    for (const item of waiting) out.push({ type: item[0], ...await deliver(item) });
    return out;
  }

  /** The reader types a card number and presses Pay. */
  function pay(sessionId, card = 'good') {
    const session = stripe.sessions.get(sessionId);
    if (session.status !== 'open') throw new Error(`The checkout is ${session.status}.`);
    if (card === 'declined') return { declined: true };
    const intent = make('pi');
    stripe.charges.set(intent, { id: make('ch'), object: 'charge', payment_intent: intent, customer: session.customer, amount: session.amount_total, refunded: false, metadata: session.metadata });
    session.status = 'complete'; session.payment_status = 'paid';
    if (session.mode === 'subscription') {
      const sub = {
        id: make('sub'), object: 'subscription', customer: session.customer, status: 'active', metadata: { ...session.params.subscription_data.metadata },
        start_date: stripe.now, created: stripe.now, cancel_at_period_end: false, cancel_at: null, card, intent,
        items: { data: [{ current_period_start: stripe.now, current_period_end: period(stripe.now) }] }
      };
      stripe.subscriptions.set(sub.id, sub); session.subscription = sub.id;
      stripe.queue.push(['customer.subscription.created', structuredClone(sub)], ['invoice.paid', { object: 'invoice', billing_reason: 'subscription_create', customer: sub.customer, parent: { subscription_details: { subscription: sub.id } } }]);
    } else session.payment_intent = intent;
    stripe.queue.push(['checkout.session.completed', structuredClone(session)]);
    return { session };
  }

  /** The end of the month: Stripe renews, fails to, or closes the membership. */
  function rollPeriod(subId, { paid = true } = {}) {
    const sub = stripe.subscriptions.get(subId), item = sub.items.data[0];
    if (sub.cancel_at_period_end) { stripe.now = item.current_period_end; return endSubscription(sub, 'cancellation_requested'); }
    item.current_period_start = item.current_period_end; item.current_period_end = period(item.current_period_start);
    sub.status = paid ? 'active' : 'past_due';
    stripe.queue.push([paid ? 'invoice.paid' : 'invoice.payment_failed', { object: 'invoice', billing_reason: 'subscription_cycle', customer: sub.customer, parent: { subscription_details: { subscription: subId } } }], ['customer.subscription.updated', structuredClone(sub), {}]);
  }

  /** Lets time pass everywhere: the database reads now() for real, so every stored date moves back instead. */
  async function passDays(days) {
    const shift = `interval '${Number(days)} days'`;
    await database.db.exec(`update public.pro_memberships set started_at = started_at - ${shift}, period_end = period_end - ${shift}, access_until = access_until - ${shift}, provider_at = provider_at - ${shift}, last_reminder_at = last_reminder_at - ${shift};
      update private.pro_daily_opens set day = day - ${Number(days)};`);
    for (const sub of stripe.subscriptions.values()) {
      for (const name of ['start_date', 'created', 'cancel_at', 'ended_at', 'canceled_at']) if (sub[name]) sub[name] -= days * DAY;
      const item = sub.items.data[0]; item.current_period_start -= days * DAY; item.current_period_end -= days * DAY;
    }
  }

  // ---- The network ------------------------------------------------------------------

  const realFetch = globalThis.fetch;
  globalThis.fetch = async (input, init = {}) => {
    const request = input instanceof Request ? input : null;
    const url = new URL(request ? request.url : input);
    const options = request ? { method: request.method, headers: request.headers, body: await request.text(), ...init } : { method: 'GET', ...init };
    if (url.origin === SUPABASE) return supabase(url, options);
    if (url.origin === 'https://api.stripe.com') return stripeApi(url, options);
    if (url.origin === 'https://api.resend.com') {
      if (down.mail) return reply({ message: 'quota' }, 429);
      if (hooks.mail) await hooks.mail(JSON.parse(options.body));
      const letter = { ...JSON.parse(options.body), key: new Headers(options.headers).get('Idempotency-Key') };
      if (!mail.some(sent => sent.key === letter.key)) mail.push(letter);
      return reply({ id: 'mail' });
    }
    if (url.hostname === 'challenges.cloudflare.com') return reply({ success: true, action: new URLSearchParams(options.body).get('action') || 'signin', hostname: 'astorlibrary.com' });
    throw new Error(`Unexpected request to ${url.origin}`);
  };

  // ---- A reader's browser ----------------------------------------------------------------

  function browser({ country = 'GB' } = {}) {
    const jar = new Map();
    async function request(path, { method = 'GET', body, headers = {}, raw } = {}) {
      const target = new URL(path, SITE);
      const cookies = [...jar].filter(([, cookie]) => target.pathname.startsWith(cookie.path)).map(([name, cookie]) => `${name}=${cookie.value}`).join('; ');
      const response = await worker.fetch(new Request(target, {
        method,
        headers: { 'CF-IPCountry': country, ...(cookies ? { Cookie: cookies } : {}), ...(method !== 'GET' ? { Origin: SITE, 'Content-Type': 'application/json' } : {}), ...headers },
        body: raw ?? (body === undefined ? undefined : JSON.stringify(body))
      }), env);
      for (const cookie of response.headers.getSetCookie()) {
        const [pair, ...rest] = cookie.split(/;\s*/); const at = pair.indexOf('=');
        const path = rest.find(part => /^path=/i.test(part))?.slice(5) || '/';
        const gone = rest.some(part => /^max-age=0$/i.test(part)) || !pair.slice(at + 1);
        if (gone) jar.delete(pair.slice(0, at)); else jar.set(pair.slice(0, at), { value: pair.slice(at + 1), path });
      }
      return response;
    }
    const call = async (path, options) => { const response = await request(path, options); const text = await response.text(); let data = text; try { data = JSON.parse(text); } catch { /* not JSON */ } return { status: response.status, body: data, headers: response.headers }; };
    return {
      jar, request, call,
      post: (path, body = {}) => call(path, { method: 'POST', body }),
      async signIn(email, password = 'correct horse') {
        // The session is set as the site sets it after a successful sign-in.
        const user = users.get(email);
        if (!user || user.password !== password) throw new Error('No such reader');
        user.session = randomUUID();
        const session = { access_token: token(user), refresh_token: 'refresh', token_type: 'bearer', expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, user: publicUser(user) };
        jar.set('sb-project-auth-token', { value: `base64-${b64(session)}`, path: '/' });
        return session;
      }
    };
  }
  async function addReader(email, password = 'correct horse') {
    const id = await database.addUser(email);
    users.set(email, { id, email, password, session: randomUUID() });
    return id;
  }

  return {
    env, database, mail, calls, down, hooks, files, putFile, stripe, users, sign, deliver, deliverAll, pay, rollPeriod, passDays, browser, addReader,
    accessToken: email => token(users.get(email)),
    nightly: async () => { let work; await worker.scheduled({ scheduledTime: Date.now() }, env, { waitUntil: promise => { work = promise; } }); return work; },
    close() { if (database.db.closed) return undefined; globalThis.fetch = realFetch; globalThis.Response = NodeResponse; return database.db.close(); }
  };
}
