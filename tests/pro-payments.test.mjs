import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { createProWorld } from './helpers/pro-world.mjs';
import { salesState } from '../worker/pro/handler.mjs';

const BOOK = '{"id":"macbeth","sections":[]}';
const EMAIL = 'reader@example.test';

async function world(t, overrides) {
  const w = await createProWorld(overrides);
  t.after(() => w.close());
  await w.addReader(EMAIL);
  w.putFile('editions/macbeth.json', BOOK, { gzip: true, hash: 'abc123' });
  const reader = w.browser();
  await reader.signIn(EMAIL);
  return Object.assign(w, { reader });
}
const open = async reader => (await reader.call('/api/pro/editions/macbeth')).status;
async function join(w, plan, reader = w.reader) {
  const checkout = await reader.post('/api/pro/checkout', { plan, openNow: true });
  assert.equal(checkout.status, 200, JSON.stringify(checkout.body));
  const id = [...w.stripe.sessions.keys()].at(-1);
  w.pay(id);
  return id;
}
const onlySub = w => [...w.stripe.subscriptions.values()][0];

test('messages from Stripe may come twice, late or out of order', async t => {
  const w = await world(t);
  const id = await join(w, 'year');
  const [message] = w.stripe.queue.splice(0);
  const first = await w.deliver(message);
  const again = await w.deliver(message, { id: first.id });
  assert.equal(again.body.outcome, 'duplicate');
  const resent = await w.deliver(message);
  assert.equal(resent.body.outcome, 'already');
  assert.equal((await w.database.db.query('select count(*)::int as n from public.pro_memberships')).rows[0].n, 1);
  assert.equal(w.mail.length, 1, 'one letter, however often the message comes');
  assert.ok(id);

  const m = await world(t);
  await join(m, 'month');
  await m.deliverAll(list => list.reverse());
  m.rollPeriod(onlySub(m).id); m.stripe.queue.splice(0);
  await m.reader.post('/api/pro/cancel');
  await m.deliverAll(list => list.reverse());
  const { membership } = (await m.reader.call('/api/pro/session')).body.entitlement;
  assert.equal(membership.renews, false, 'a late message cannot bring back an older state');
  await m.close();
});

test('coming back from the payment page opens the library before the message arrives', async t => {
  const w = await world(t);
  const id = await join(w, 'year');
  const confirmed = await w.reader.post('/api/pro/confirm', { session: id });
  assert.equal(confirmed.body.outcome, 'joined');
  assert.equal(await open(w.reader), 200);
  assert.equal(w.mail.length, 1, 'the letter has gone');
  await w.deliverAll();
  assert.equal(w.mail.length, 1, 'and does not go twice');
  assert.equal((await w.database.db.query('select count(*)::int as n from public.pro_memberships')).rows[0].n, 1);

  await w.addReader('second@example.test');
  const other = w.browser(); await other.signIn('second@example.test');
  assert.equal((await other.post('/api/pro/confirm', { session: id })).status, 404, 'nobody can claim another reader’s payment');
  assert.equal(await open(other), 402);
});

test('an unpaid checkout cannot be confirmed', async t => {
  const w = await world(t);
  await w.reader.post('/api/pro/checkout', { plan: 'year', openNow: true });
  const id = [...w.stripe.sessions.keys()][0];
  assert.equal((await w.reader.post('/api/pro/confirm', { session: id })).body.outcome, 'pending');
  assert.equal(await open(w.reader), 402);
});

test('two tabs cannot both be paid for, and a member is not sold a second renewal', async t => {
  const w = await world(t);
  await w.reader.post('/api/pro/checkout', { plan: 'month', openNow: true });
  await w.reader.post('/api/pro/checkout', { plan: 'month', openNow: true });
  const [first, second] = [...w.stripe.sessions.values()];
  assert.equal(first.status, 'expired');
  assert.throws(() => w.pay(first.id));
  w.pay(second.id); await w.deliverAll();
  assert.equal(w.stripe.customers.size, 1);
  assert.equal((await w.reader.post('/api/pro/checkout', { plan: 'month', openNow: true })).status, 409);
  assert.equal((await w.reader.post('/api/pro/checkout', { plan: 'year', openNow: true })).status, 409);
});

test('a message that could not be dealt with is left for Stripe to send again', async t => {
  const w = await world(t);
  await join(w, 'year');
  const [message] = w.stripe.queue.splice(0);
  w.down.mail = true;
  const failed = await w.deliver(message);
  assert.equal(failed.status, 500);
  assert.equal(await open(w.reader), 200, 'the reader has what they paid for meanwhile');
  w.down.mail = false;
  assert.equal((await w.deliver(message, { id: failed.id })).status, 200);
  assert.equal(w.mail.length, 1);

  const m = await world(t);
  await join(m, 'month');
  const messages = m.stripe.queue.splice(0);
  m.down.stripe = true;
  const joined = messages.find(([type]) => type === 'checkout.session.completed');
  const down = await m.deliver(joined);
  assert.equal(down.status, 500);
  m.down.stripe = false;
  assert.equal((await m.deliver(joined, { id: down.id })).body.outcome, 'applied');
  await m.close();
});

test('forged, stale and altered messages are refused', async t => {
  const w = await world(t);
  const id = await join(w, 'year');
  const session = w.stripe.sessions.get(id);
  const raw = JSON.stringify({ id: 'evt_forged', type: 'checkout.session.completed', livemode: false, data: { object: session } });
  const send = headers => w.browser().call('/api/pro/webhook', { method: 'POST', raw, headers });
  assert.equal((await send({})).status, 400);
  assert.equal((await send({ 'Stripe-Signature': 't=1,v1=00' })).status, 400);
  assert.equal((await send({ 'Stripe-Signature': w.sign(raw, Math.floor(Date.now() / 1000), 'whsec_other') })).status, 400);
  assert.equal((await send({ 'Stripe-Signature': w.sign(raw, Math.floor(Date.now() / 1000) - 3600) })).status, 400);
  assert.equal((await send({ 'Stripe-Signature': w.sign(raw + ' ') })).status, 400);
  assert.equal(await open(w.reader), 402);
  const live = JSON.stringify({ id: 'evt_live', type: 'checkout.session.completed', livemode: true, data: { object: session } });
  const response = await w.browser().call('/api/pro/webhook', { method: 'POST', raw: live, headers: { 'Stripe-Signature': w.sign(live) } });
  assert.equal(response.body.outcome, 'ignored', 'a live message does nothing while the site holds a test key');
});

test('the shop stays shut unless everything is in place', async t => {
  for (const [name, overrides] of Object.entries({
    'nothing said': { PRO_SALES: undefined }, 'closed': { PRO_SALES: 'closed' }, 'a live key in test mode': { STRIPE_SECRET_KEY: 'sk_live_abc' },
    'a test key in live mode': { PRO_SALES: 'live' }, 'no mail': { RESEND_API_KEY: '' }, 'no seller named': { PRO_SELLER: '' },
    'a short pass secret': { PRO_PASS_SECRET: 'short' }, 'not a tester': { PRO_TESTERS: 'someone@example.test' }
  })) {
    const w = await world(t, overrides);
    assert.equal((await w.reader.post('/api/pro/checkout', { plan: 'month', openNow: true })).status, 503, name);
    assert.equal((await w.reader.call('/api/pro/session')).body.sales.open, false, name);
    assert.equal(w.calls.stripe.length, 0, `${name}: Stripe is not called`);
    await w.close();
  }
});

test('the legal name and address appear once, at the end of the terms, and only when payments are real', async t => {
  const asked = async overrides => {
    const w = await world(t, overrides), page = await w.browser().call('/pro/terms/');
    await w.close();
    return page;
  };
  const name = 'A. &lt;Seller>, 1 Test Street, London N1 1AA';
  for (const overrides of [{}, { PRO_SALES: 'closed' }]) assert.ok(!(await asked(overrides)).body.includes('Test Street'), JSON.stringify(overrides));
  const { body: text, headers } = await asked({ PRO_SALES: 'live', STRIPE_SECRET_KEY: 'sk_live_abc' });
  assert.equal(text.split('Test Street').length, 2);
  assert.ok(text.includes(`Astor Library is the business name of ${name}.`) && text.indexOf(name) > text.lastIndexOf('<h2>'));
  assert.ok(!text.includes('will be printed here'));
  assert.match(text, /<meta name="robots" content="noindex, follow, noarchive">/);
  assert.equal(headers.get('X-Robots-Tag'), 'noindex, noarchive');
  assert.equal(headers.get('Cache-Control'), 'no-store');
});

test('real payments wait for a name with a postal address', () => {
  const env = { PRO_SALES: 'live', STRIPE_SECRET_KEY: 'rk_live_abc', STRIPE_WEBHOOK_SECRET: 'x', STRIPE_PRODUCT: 'x', PRO_BILLING_SECRET: 'x', PRO_PASS_SECRET: 'p'.repeat(48), RESEND_API_KEY: 'x', MAIL_FROM: 'x' };
  for (const PRO_SELLER of ['', 'Astor Library', 'A Seller, London']) assert.equal(salesState({ ...env, PRO_SELLER }).open, false, PRO_SELLER);
  assert.equal(salesState({ ...env, PRO_SELLER: 'A Seller, 1 Test Street, London N1 1AA' }).open, true);
});

test('the order states the price, the renewal and what is given up before the reader pays', async t => {
  const w = await world(t);
  await w.reader.post('/api/pro/checkout', { plan: 'month', openNow: true });
  await w.reader.post('/api/pro/checkout', { plan: 'year', openNow: true });
  const [month, year] = [...w.stripe.sessions.values()].map(session => session.params);
  assert.equal(month.line_items[0].price_data.unit_amount, '299');
  assert.equal(month.line_items[0].price_data.recurring.interval, 'month');
  // Left to Stripe: the button says Pay for a year and Subscribe for a month.
  assert.equal(month.submit_type, undefined);
  assert.equal(year.line_items[0].price_data.unit_amount, '2400');
  assert.equal(year.mode, 'payment');
  // The payment page is Stripe's own, so the promise is made beside the button.
  const page = fs.readFileSync(new URL('../pro/index.html', import.meta.url), 'utf8');
  const [forYear, forMonth] = ['year', 'month'].map(plan => page.match(new RegExp(`data-pro-plan="${plan}"[\\s\\S]*?</form>`))[0]);
  const box = form => /<details class="pro-agree" data-pro-agree>\s*<summary>Read our terms and conditions<\/summary>([\s\S]*?)<\/details>/.exec(form)[1];
  assert.match(forYear, /Pay once and read for twelve months\. It will not renew/);
  assert.match(box(forYear), /start reading as soon as you have paid\. By agreeing to that, you give up the 14-day right to cancel\./);
  assert.match(box(forMonth), /You pay <span data-pro-price="month">£2\.99<\/span> today and the same every month until you cancel\. Every six months we email you a reminder, up to two weeks before a payment\./);
  assert.match(box(forMonth), /start reading as soon as you have paid\. By agreeing to that, you give up the 14-day right to cancel for a refund\./);
  for (const form of [forYear, forMonth]) assert.match(box(form), /<a href="\/pro\/terms\/">Read the full terms<\/a>/);
  assert.doesNotMatch(page.replace(/<details[\s\S]*?<\/details>/g, ''), /refund|14-day|14 days/i, 'nothing of this stands beside the prices');
});

test('membership is sold across the world, in dollars with tax added in America and in sterling with tax included elsewhere', async t => {
  const w = await world(t);
  const visit = async country => { const reader = w.browser({ country }); await reader.signIn(EMAIL); return reader; };
  for (const [country, prices, currency, year, month, tax] of [
    ['GB', { year: '£24', month: '£2.99', note: '' }, 'gbp', '2400', '299', 'inclusive'],
    ['US', { year: '$29.99', month: '$3.99', note: 'plus any sales tax' }, 'usd', '2999', '399', 'exclusive'],
    ['FR', { year: '£24', month: '£2.99', note: 'or the same in your own currency' }, 'gbp', '2400', '299', 'inclusive'],
    ['BR', { year: '£24', month: '£2.99', note: 'or the same in your own currency' }, 'gbp', '2400', '299', 'inclusive']
  ]) {
    const reader = await visit(country);
    const shop = (await reader.call('/api/pro/session')).body.sales;
    assert.equal(shop.here, true, country);
    assert.deepEqual(shop.prices, prices, country);
    for (const [plan, amount] of [['year', year], ['month', month]]) {
      assert.equal((await reader.post('/api/pro/checkout', { plan, openNow: true })).status, 200, `${country} ${plan}`);
      const order = [...w.stripe.sessions.values()].at(-1).params, price = order.line_items[0].price_data;
      assert.deepEqual([price.currency, price.unit_amount, price.tax_behavior, order.managed_payments.enabled], [currency, amount, tax, 'true'], `${country} ${plan}`);
    }
  }
  const refused = await visit('KP');
  assert.equal((await refused.call('/api/pro/session')).body.sales.here, false);
  assert.equal((await refused.post('/api/pro/checkout', { plan: 'year', openNow: true })).status, 403);
});

test('an American member is told the dollar price, wherever they read', async t => {
  const w = await world(t);
  const home = w.browser({ country: 'US' }); await home.signIn(EMAIL);
  await home.post('/api/pro/checkout', { plan: 'month', openNow: true });
  w.pay([...w.stripe.sessions.keys()].at(-1));
  await w.deliverAll();
  assert.match(w.mail[0].text, /Your membership is \$3\.99 a month, plus any sales tax\./);
  assert.match(w.mail[0].text, /LINK\.COM\*/);
  assert.equal((await home.call('/api/pro/session')).body.price, '$3.99 a month, plus any sales tax');
  assert.equal((await w.reader.call('/api/pro/session')).body.price, '$3.99 a month, plus any sales tax', 'the price does not change on a trip to Britain');
});

test('deleting an account ends its subscription first, and removes every record', async t => {
  const w = await world(t);
  await join(w, 'month'); await w.deliverAll();
  const erase = () => w.reader.post('/api/account/delete', { confirmation: 'DELETE', password: 'correct horse' });
  w.down.stripe = true;
  assert.equal((await erase()).status, 502);
  assert.equal((await w.database.db.query('select count(*)::int as n from auth.users')).rows[0].n, 1, 'an account still being charged is not deleted');
  w.down.stripe = false;
  const deleted = await erase();
  assert.equal(deleted.status, 200, JSON.stringify(deleted.body));
  assert.equal(onlySub(w).status, 'canceled');
  for (const table of ['auth.users', 'public.pro_memberships', 'public.pro_customers', 'public.pro_reading_state', 'private.pro_daily_opens']) {
    assert.equal((await w.database.db.query(`select count(*)::int as n from ${table}`)).rows[0].n, 0, table);
  }
  for (const result of await w.deliverAll()) assert.equal(result.status, 200, 'messages about a deleted reader are taken quietly');
});

test('the nightly run reminds, tidies and keeps a copy', async t => {
  const w = await world(t);
  await join(w, 'month'); await w.deliverAll();
  await w.nightly();
  assert.equal(w.mail.length, 1, 'no reminder in the first month');
  for (let month = 0; month < 5; month += 1) { await w.passDays(30); w.rollPeriod(onlySub(w).id); await w.deliverAll(); }
  await w.passDays(24);
  w.down.mail = true; await w.nightly(); w.down.mail = false;
  assert.equal(w.mail.length, 1);
  await w.nightly(); await w.nightly();
  const reminders = w.mail.filter(letter => /next payment/.test(letter.subject));
  assert.equal(reminders.length, 1, 'one reminder, sent once the mail service is back');
  assert.match(reminders[0].text, /cancel on your account page \(https:\/\/astorlibrary\.com\/account\/#membership\) before/);
  const copies = [...w.files.keys()].filter(name => name.startsWith('backups/'));
  assert.equal(copies.length, 1);
  assert.equal(JSON.parse(w.files.get(copies[0]).body).rows[0].memberships.length, 1);
  assert.equal((await w.browser().call(`/api/pro/${copies[0]}`)).status, 404, 'the copies have no address');
});

test('a reminder comes before the sixth payment, the twelfth, and so on', async t => {
  const w = await world(t);
  await join(w, 'month'); await w.deliverAll();
  // Time is moved by moving the dates, so the letters are counted as they go.
  const before = [];
  let payments = 1, last;
  w.hooks.mail = letter => { before.push(payments); last = letter.text; };
  for (let day = 0; day < 400; day += 3) {
    await w.passDays(3);
    if (onlySub(w).items.data[0].current_period_end * 1000 < Date.now()) { w.rollPeriod(onlySub(w).id); await w.deliverAll(); payments += 1; }
    await w.nightly();
  }
  // The first payment is for joining; the last in six months is the sixth renewal.
  assert.deepEqual(before, [6, 12]);
  assert.match(last, /We will take the next payment for Astor Pro on \d+ \w+ \d{4}\. The price is £2\.99 a month, the same as last time\./);
  assert.match(last, /The payment after this one is on \d+ \w+ \d{4}\./);
});
