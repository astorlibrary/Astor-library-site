import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { createProWorld } from './helpers/pro-world.mjs';
import { termsParts, termsPdf } from '../scripts/pro-terms-pdf.js';
import { endingLetter, reminderLetter, welcomeLetter } from '../worker/pro/mail.mjs';
import { GRACE_DAYS } from '../worker/pro/plans.mjs';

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

test('a monthly membership: bought, opened, renewed, cancelled and run out', async t => {
  const w = await world(t);
  assert.equal(await open(w.reader), 402);
  await join(w, 'month');
  assert.equal(await open(w.reader), 402, 'nothing opens until Stripe has reported the payment');
  for (const result of await w.deliverAll()) assert.equal(result.status, 200, JSON.stringify(result));
  assert.equal(await open(w.reader), 200);
  assert.equal(w.mail.length, 1);
  assert.match(w.mail[0].text, /£2\.99 a month/);
  assert.match(w.mail[0].text, /until you cancel, which you can do at any time on your account page \(https:\/\/astorlibrary\.com\/account\/#membership\)/);

  await w.passDays(31);
  w.rollPeriod(onlySub(w).id); await w.deliverAll();
  assert.equal(await open(w.reader), 200, 'the renewal carries access on');
  assert.equal(w.mail.length, 1, 'an ordinary renewal does not write to the reader');

  const cancelled = await w.reader.post('/api/pro/cancel');
  assert.equal(cancelled.body.active, true);
  assert.equal(cancelled.body.membership.renews, false);
  await w.deliverAll();
  assert.match(w.mail.at(-1).subject, /cancelled/);
  assert.match(w.mail.at(-1).text, /Your membership ends on .* You can go on reading until then/);
  assert.equal(await open(w.reader), 200, 'the month paid for is still theirs');

  await w.passDays(32);
  assert.equal(await open(w.reader), 402, 'access stops on the date, before any message arrives');
  w.rollPeriod(onlySub(w).id); await w.deliverAll();
  const session = await w.reader.call('/api/pro/session');
  assert.equal(session.body.entitlement.active, false);
  assert.equal(session.body.entitlement.membership.status, 'ended');
  assert.equal(w.mail.length, 2, 'the end already announced is not announced twice');
});

test('a cancellation can be undone before the month ends', async t => {
  const w = await world(t);
  await join(w, 'month'); await w.deliverAll();
  await w.reader.post('/api/pro/cancel');
  const resumed = await w.reader.post('/api/pro/resume');
  assert.equal(resumed.body.membership.renews, true);
  assert.equal(onlySub(w).cancel_at_period_end, false);
});

test('a year: paid once, does not renew, ends, and can be extended near the end', async t => {
  const w = await world(t);
  await join(w, 'year'); await w.deliverAll();
  const { body } = await w.reader.call('/api/pro/session');
  assert.equal(body.entitlement.membership.renews, false);
  const days = (Date.parse(body.entitlement.membership.accessUntil) - Date.now()) / 86_400_000;
  assert.ok(days > 364 && days < 367, String(days));
  assert.equal(w.stripe.subscriptions.size, 0, 'nothing exists at Stripe that could charge again');
  assert.match(w.mail[0].text, /does not renew/);

  assert.equal((await w.reader.post('/api/pro/checkout', { plan: 'year', openNow: true })).status, 409, 'not twice by accident');
  assert.equal((await w.reader.post('/api/pro/checkout', { plan: 'month', openNow: true })).status, 409);
  await w.passDays(300);
  await join(w, 'year'); await w.deliverAll();
  const extended = (await w.reader.call('/api/pro/session')).body.entitlement.membership;
  const left = (Date.parse(extended.accessUntil) - Date.now()) / 86_400_000;
  assert.ok(left > 425 && left < 435, `the new year follows the old one: ${left}`);
  await w.passDays(440);
  assert.equal(await open(w.reader), 402);
});

test('a declined card buys nothing', async t => {
  const w = await world(t);
  await w.reader.post('/api/pro/checkout', { plan: 'month', openNow: true });
  assert.deepEqual(w.pay([...w.stripe.sessions.keys()][0], 'declined'), { declined: true });
  assert.deepEqual(await w.deliverAll(), []);
  assert.equal(await open(w.reader), 402);
});

test('a failed renewal: grace, then the end; or a new card and back to normal', async t => {
  const w = await world(t);
  await join(w, 'month'); await w.deliverAll();
  await w.passDays(31);
  w.rollPeriod(onlySub(w).id, { paid: false }); await w.deliverAll();
  let membership = (await w.reader.call('/api/pro/session')).body.entitlement;
  assert.equal(membership.membership.status, 'past_due');
  assert.equal(membership.active, true, 'a member is not locked out on the day a card fails');
  assert.equal((await w.reader.post('/api/pro/card')).body.url, 'https://billing.stripe.test/card');
  assert.equal(w.calls.stripe.at(-1).params.configuration, 'bpc_test', 'the card page is the one made for Pro');

  onlySub(w).status = 'active';
  await w.deliver(['invoice.paid', { parent: { subscription_details: { subscription: onlySub(w).id } } }]);
  membership = (await w.reader.call('/api/pro/session')).body.entitlement;
  assert.equal(membership.membership.status, 'active');

  await w.passDays(31);
  w.rollPeriod(onlySub(w).id, { paid: false }); await w.deliverAll();
  await w.passDays(GRACE_DAYS + 1);
  assert.equal(await open(w.reader), 402, 'an unpaid month is not a free month');
  const sub = onlySub(w);
  sub.status = 'canceled'; sub.canceled_at = sub.ended_at = Math.floor(Date.now() / 1000); sub.cancellation_details = { reason: 'payment_failed' };
  await w.deliver(['customer.subscription.deleted', structuredClone(sub)]);
  assert.match(w.mail.at(-1).text, /could not take the last payment/);
});

test('the library opens only when the reader gives up the 14 days, and after the letter that confirms it', async t => {
  for (const plan of ['month', 'year']) {
    for (const messageFirst of [true, false]) {
      const w = await world(t);
      for (const openNow of [undefined, false, 'true']) assert.equal((await w.reader.post('/api/pro/checkout', { plan, openNow })).status, 400, String(openNow));
      assert.equal(w.calls.stripe.length, 0);
      const id = await join(w, plan);
      assert.equal(w.stripe.sessions.get(id).metadata.open_now, 'agreed', 'kept with the order');
      let before;
      w.hooks.mail = async letter => { before ??= { status: await open(w.reader), letter }; };
      if (messageFirst) await w.deliverAll();
      else assert.equal((await w.reader.post('/api/pro/confirm', { session: id })).body.outcome, 'joined');
      assert.equal(before.status, 402, `${plan}: still shut when the letter goes`);
      assert.match(before.letter.text, /When you joined, you asked to start reading straight away and agreed that the 14-day right to cancel (?:for a refund )?no longer applies\. The membership terms are attached/);
      assert.equal(await open(w.reader), 200);
      await w.deliverAll(); await w.reader.post('/api/pro/confirm', { session: id });
      assert.equal(w.mail.length, 1, 'one letter');
      await w.close();
    }
  }
});

test('the welcome says what a member can do, and brings the terms as a PDF', async t => {
  const w = await world(t);
  await join(w, 'year'); await w.deliverAll();
  const { subject, text, html, attachments } = w.mail[0];
  assert.equal(subject, 'Welcome to Astor Pro');
  assert.deepEqual(attachments.map(file => [file.filename, atob(file.content)]), [['Astor Pro membership terms.pdf', 'asset /pro/terms/terms.pdf']]);
  for (const version of [text, html]) {
    assert.equal(version.match(/14-day/g).length, 1, 'said once');
    assert.ok(version.search(/14-day/) > version.search(/Your membership/), 'after what the reader has bought');
    assert.doesNotMatch(version, /undefined|null|NaN|\]\(/);
  }
  assert.match(html, /<a href="https:\/\/astorlibrary\.com\/pro\/library\/"[^>]*>Start reading<\/a>/);
});

test('every letter has its pictures, whole links and the same words in both versions', () => {
  const details = { origin: 'https://astorlibrary.com', seller: 'A <Publisher>' }, soon = new Date(Date.now() + 9e8).toISOString(), past = '2026-01-01T00:00:00Z';
  const letters = [
    ...['year', 'month'].flatMap(plan => ['gb', 'us', 'world'].map(prices => welcomeLetter({ plan, prices, periodEnd: soon, terms: 'eA==', ...details }))),
    endingLetter({ accessUntil: soon, ...details }), endingLetter({ accessUntil: past, unpaid: true, ...details }), endingLetter({ accessUntil: past, refunded: true, ...details }),
    reminderLetter({ plan: 'month', prices: 'gb', periodEnd: soon, ...details })
  ];
  const words = value => value.replace(/\s+/g, ' ').trim();
  for (const { subject, text, html } of letters) {
    const pictures = [...html.matchAll(/<img src="https:\/\/astorlibrary\.com(\/[^"]+)"[^>]*alt="[^"]+"/g)].map(match => match[1]);
    assert.equal(pictures.length, html.match(/<img/g).length, subject);
    for (const picture of pictures) assert.ok(fs.existsSync(new URL(`..${picture}`, import.meta.url)), picture);
    for (const [, href] of html.matchAll(/href="([^"]*)"/g)) assert.match(href, /^(?:https:\/\/astorlibrary\.com\/|mailto:support@astorlibrary\.com$)/);
    assert.ok(!html.includes('<Publisher>') && text.includes('A <Publisher>'), subject);
    const page = words(html.replace(/<(?:title|style)[\s\S]*?<\/(?:title|style)>/g, '').replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')).replace(/ ([.,])/g, '$1');
    for (const line of text.split('\n\n')) assert.ok(page.includes(words(line.replace(/ \(https:[^)]+\)/g, '').replace(/: https:.*$/, ''))), `${subject}: ${line}`);
  }
});

test('the terms can be made into a PDF, with nothing left out', async () => {
  const html = fs.readFileSync(new URL('../pro/terms/index.html', import.meta.url), 'utf8');
  const parts = termsParts(html), count = tag => html.match(new RegExp(`<${tag}[ >]`, 'g')).length;
  assert.deepEqual(['h1', 'h2', 'p'].map(tag => parts.filter(part => part.tag === tag).length), ['h1', 'h2', 'p'].map(count));
  for (const { text } of parts) assert.doesNotMatch(text, /[<>]|&[a-z]+;/);
  const bytes = await termsPdf(html, fs.readFileSync(new URL('../assets/astor-device.png', import.meta.url)));
  assert.equal(String.fromCharCode(...bytes.slice(0, 5)), '%PDF-');
});

test('a member cannot refund themselves', async t => {
  const w = await world(t);
  await join(w, 'month'); await w.deliverAll();
  assert.equal((await w.reader.post('/api/pro/refund')).status, 404);
  assert.equal('refundable' in (await w.reader.call('/api/pro/session')).body.entitlement, false);
  assert.equal(await open(w.reader), 200);
});

test('a payment given back or disputed at Stripe ends the membership it bought', async t => {
  for (const plan of ['month', 'year']) {
    for (const type of ['charge.refunded', 'charge.dispute.created']) {
      const w = await world(t), refunded = type === 'charge.refunded';
      await join(w, plan); await w.deliverAll();
      const [intent, charge] = [...w.stripe.charges][0];
      await w.deliver(['charge.refunded', { ...charge, refunded: false, amount_refunded: 50 }]);
      w.stripe.charges.set('pi_other', { ...charge, payment_intent: 'pi_other' });
      await w.deliver(['charge.refunded', { ...charge, payment_intent: 'pi_other', refunded: true }]);
      assert.equal(await open(w.reader), 200, 'a part refund, or a payment for something else, changes nothing');
      w.stripe.charges.set(intent, { ...charge, refunded });
      const told = await w.deliver([type, refunded ? { ...charge, refunded: true } : { object: 'dispute', charge: charge.id, payment_intent: intent }]);
      assert.equal(told.body.outcome, 'ended', `${plan} ${type}`);
      await w.deliverAll();
      assert.equal(await open(w.reader), 402);
      assert.equal([...w.stripe.subscriptions.values()].every(sub => sub.status === 'canceled'), true, 'and nothing can charge again');
      const letters = w.mail.filter(letter => /refund/i.test(letter.subject));
      assert.equal(letters.length, refunded ? 1 : 0, `${plan}: one letter about a refund`);
      if (refunded) assert.match(letters[0].text, /refunded the whole payment/);
      await w.close();
    }
  }
});
