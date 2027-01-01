import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { issuePass, readPass } from '../worker/pro/pass.mjs';
import { NOT_AVAILABLE_IN } from '../worker/pro/plans.mjs';
import { createProWorld } from './helpers/pro-world.mjs';

const EMAIL = 'reader@example.test';
const BOOK = JSON.stringify({ id: 'macbeth', sections: [] });
const REVISION = '0123456789abcdef';

async function world(t, { member = true } = {}) {
  const w = await createProWorld();
  t.after(() => w.close());
  const id = await w.addReader(EMAIL);
  w.putFile('editions/macbeth.json', BOOK, { gzip: true, hash: 'abc123' });
  w.putFile('editions/animal-farm.json', '{}', { gzip: true, hash: 'af' });
  w.putFile('search/manifest.json', '{"files":[]}', { gzip: true, hash: 'm' });
  w.putFile(`search/passages-0-${REVISION}.json`, '[]', { gzip: true, hash: 'p' });
  w.putFile('images/tom-sawyer/plate-1.png', 'png', { hash: 'i' });
  w.putFile('images/tom-sawyer/sample.png', 'png', { hash: 's', sample: true });
  w.putFile('backups/1/0000.json', '{}');
  const reader = w.browser();
  await reader.signIn(EMAIL);
  if (member) await grant(w, id);
  return Object.assign(w, { reader, id });
}
const grant = (w, id, months = 12) => w.database.asWorker('billing_apply', { p_event: { eventId: `grant-${id}`, eventType: 'gift', kind: 'pass', userId: id, source: 'gift', externalId: `gift-${id}`, plan: 'year', months, providerAt: new Date().toISOString() } });

const PRIVATE = ['/api/pro/editions/macbeth', '/api/pro/search/manifest.json', `/api/pro/search/passages-0-${REVISION}.json`, '/api/pro/images/tom-sawyer/plate-1.png'];

test('nothing private is served to a visitor, or to a reader without membership', async t => {
  const w = await world(t, { member: false });
  const visitor = w.browser();
  for (const path of PRIVATE) {
    assert.equal((await visitor.call(path)).status, 401, path);
    const refusal = await w.reader.call(path);
    assert.equal(refusal.status, 402, path);
    assert.doesNotMatch(JSON.stringify(refusal.body), /sections|files/);
    assert.equal(refusal.headers.get('Cache-Control'), 'private, no-store');
  }
  assert.equal((await visitor.call('/api/pro/images/tom-sawyer/sample.png')).status, 200, 'a picture in a free sample is open');
});

test('a member gets the whole edition, compressed, and it is never stored by a shared cache', async t => {
  const w = await world(t);
  const response = await w.reader.request('/api/pro/editions/macbeth');
  assert.equal(response.status, 200);
  assert.equal(gunzipSync(Buffer.from(await response.arrayBuffer())).toString(), BOOK);
  assert.match(response.headers.get('Cache-Control'), /^private/);
  // The search index is compressed too, and reaches a member by two routes: with a reading pass and without one.
  for (const withPass of [true, false]) {
    if (!withPass) for (const name of [...w.reader.jar.keys()]) if (!name.startsWith('sb-')) w.reader.jar.delete(name);
    const index = await w.reader.request('/api/pro/search/manifest.json');
    assert.equal(gunzipSync(Buffer.from(await index.arrayBuffer())).toString(), '{"files":[]}');
  }
  assert.equal((await w.reader.call('/api/pro/editions/macbeth', { headers: { 'If-None-Match': 'W/"abc123"' } })).status, 304);
  for (const path of PRIVATE) assert.equal((await w.reader.call(path)).status, 200, path);
  assert.equal((await w.reader.call('/api/pro/editions/no-such-book')).status, 404);
});

test('odd addresses reach nothing', async t => {
  const w = await world(t);
  for (const path of [
    '/api/pro/editions/..%2Fbackups%2F1%2F0000', '/api/pro/editions/macbeth.json', '/api/pro/editions/MACBETH', '/api/pro/images/..%2Feditions%2Fmacbeth.json',
    '/api/pro/images/tom-sawyer/plate-1.svg', '/api/pro/search/..%2Feditions%2Fmacbeth.json', '/api/pro/search/passages-0.json', '/api/pro/backups/1/0000.json', '/api/pro/', '/api/pro/nightly'
  ]) assert.equal((await w.reader.call(path)).status, 404, path);
  assert.equal((await w.reader.call('/api/pro/editions/macbeth', { method: 'POST', body: {} })).status, 405);
});

test('a reading pass cannot be forged, borrowed for a book, or outlive the membership', async t => {
  const w = await world(t, { member: false });
  const secret = 'p'.repeat(48);
  const soon = new Date(Date.now() + 60_000).toISOString();
  const pass = await issuePass(secret, w.id, soon);
  assert.ok(pass.maxAge <= 60, 'the pass ends with the membership');
  assert.equal(await issuePass(secret, w.id, new Date(Date.now() - 1000).toISOString()), null);
  assert.equal((await readPass(secret, pass.value)).user, w.id);
  assert.equal(await readPass(secret, pass.value, Date.now() + 61_000), null);
  assert.equal(await readPass('q'.repeat(48), pass.value), null);
  const [expires, user, signature] = pass.value.split('.');
  assert.equal(await readPass(secret, `${Number(expires) + 9999}.${user}.${signature}`), null);
  assert.equal(await readPass(secret, `${expires}.${user}.${'A'.repeat(43)}`), null);
  assert.equal(await readPass('short', pass.value), null);

  // Even a genuine pass does not open a book while the database says no.
  w.reader.jar.set('astor_pro_pass', { value: pass.value, path: '/api/pro' });
  assert.equal((await w.reader.call('/api/pro/editions/macbeth')).status, 402);
});

test('an open book survives a short database outage; nobody new gets in', async t => {
  const w = await world(t);
  assert.equal((await w.reader.call('/api/pro/editions/macbeth')).status, 200);
  const stranger = w.browser(); await w.addReader('second@example.test'); await stranger.signIn('second@example.test');
  w.down.database = true;
  assert.equal((await w.reader.call('/api/pro/editions/macbeth')).status, 200);
  assert.equal((await stranger.call('/api/pro/editions/macbeth')).status, 503);
  assert.equal((await w.browser().call('/api/pro/editions/macbeth')).status, 401);
});

test('signing out takes the pass away', async t => {
  const w = await world(t);
  await w.reader.call('/api/pro/editions/macbeth');
  assert.ok(w.reader.jar.has('astor_pro_pass'));
  await w.reader.post('/api/auth/sign-out');
  assert.equal(w.reader.jar.has('astor_pro_pass'), false);
  assert.equal((await w.reader.call('/api/pro/images/tom-sawyer/plate-1.png')).status, 401);
});

test('every book opens wherever the member is reading', async t => {
  const w = await world(t);
  assert.deepEqual(NOT_AVAILABLE_IN, {});
  for (const country of ['GB', 'US', 'FR']) {
    const reader = w.browser({ country }); await reader.signIn(EMAIL);
    for (const book of ['animal-farm', 'macbeth']) assert.equal((await reader.call(`/api/pro/editions/${book}`)).status, 200, `${book} from ${country}`);
  }
});

test('one account cannot be used to copy the library in a day', async t => {
  const w = await world(t);
  for (let i = 0; i < 40; i += 1) assert.equal((await w.database.asReader(w.id, 'open_pro_edition', { p_edition: `book-${i}` })).allowed, true);
  assert.equal((await w.database.asReader(w.id, 'open_pro_edition', { p_edition: 'book-1' })).allowed, true, 'reopening a book is not another book');
  assert.equal((await w.reader.call('/api/pro/editions/macbeth')).status, 429);
});

test('an app can use the same account with its access token', async t => {
  const w = await world(t);
  const headers = { Authorization: `Bearer ${w.accessToken(EMAIL)}` };
  const app = w.browser();
  assert.equal((await app.call('/api/pro/editions/macbeth', { headers })).status, 200);
  assert.equal((await app.call('/api/pro/session', { headers })).body.entitlement.active, true);
  assert.equal((await app.call('/api/pro/editions/macbeth', { headers: { Authorization: `Bearer ${'x'.repeat(40)}` } })).status, 401);
});

test('reading records: saved, checked for conflicts, limited in size, and private', async t => {
  const w = await world(t);
  const state = marks => ({ schemaVersion: 1, saved: ['macbeth-astor'], marks, progress: {}, settings: {} });
  const put = (reader, revision, value) => reader.call('/api/pro/state', { method: 'PUT', body: { revision, state: value }, headers: { 'If-Match': `"${revision}"` } });
  assert.deepEqual((await w.reader.call('/api/pro/state')).body, { revision: 0, state: null });
  assert.deepEqual((await put(w.reader, 0, state([]))).body, { revision: 1 });
  assert.equal((await put(w.reader, 1, state([{ id: 'a', note: 'mine' }]))).body.revision, 2);
  const stale = await put(w.reader, 1, state([]));
  assert.equal(stale.status, 409);
  assert.equal(stale.body.revision, 2);
  assert.equal(stale.body.state.marks[0].note, 'mine');
  assert.equal((await w.reader.call('/api/pro/state', { method: 'PUT', body: { revision: 2, state: state([]) } })).status, 428);
  assert.equal((await put(w.reader, 2, { schemaVersion: 1 })).status, 400);
  assert.equal((await put(w.reader, 2, state([{ id: 'b', note: 'x'.repeat(1_200_000) }]))).status, 413);
  assert.equal((await put(w.reader, 2, state([{ id: 'b', note: 'x'.repeat(200_000) }]))).status, 200, 'a member has room for a long notebook');

  await w.addReader('second@example.test');
  const other = w.browser(); await other.signIn('second@example.test');
  assert.deepEqual((await other.call('/api/pro/state')).body, { revision: 0, state: null });
  assert.equal((await put(other, 0, state([{ id: 'b', note: 'x'.repeat(200_000) }]))).status, 413, 'a free account has less');
  assert.equal((await put(other, 0, state([]))).status, 200);
  assert.equal((await w.browser().call('/api/pro/state')).status, 401);
});

test('a lapsed member keeps the notebook, even one larger than a free account allows', async t => {
  const w = await world(t);
  const big = { schemaVersion: 1, saved: [], marks: [{ id: 'b', note: 'x'.repeat(300_000) }], progress: {}, settings: {} };
  await w.database.asReader(w.id, 'save_pro_state', { p_revision: 0, p_state: big });
  await w.passDays(400);
  assert.equal((await w.reader.call('/api/pro/editions/macbeth')).status, 402);
  const kept = await w.reader.call('/api/pro/state');
  assert.equal(kept.body.state.marks[0].note.length, 300_000);
  assert.equal((await w.database.asReader(w.id, 'save_pro_state', { p_revision: 1, p_state: { ...big, saved: [] } })).outcome, 'saved');
});

test('the database refuses to be asked directly', async t => {
  const w = await world(t, { member: false });
  const { as, rpc } = w.database;
  const claims = { sub: w.id, role: 'authenticated' };
  for (const table of ['public.pro_memberships', 'public.pro_customers', 'public.pro_billing_events', 'public.pro_reading_state', 'private.billing_secrets', 'private.pro_daily_opens']) {
    for (const role of ['anon', 'authenticated']) {
      await assert.rejects(as(role, claims, `select * from ${table}`), /permission denied/, `${role} reads ${table}`);
      await assert.rejects(as(role, claims, `delete from ${table}`), /permission denied/, `${role} writes ${table}`);
    }
  }
  const gift = { eventId: 'e', kind: 'pass', userId: w.id, source: 'gift', externalId: 'x', plan: 'year', months: 12, providerAt: new Date().toISOString() };
  await assert.rejects(rpc('authenticated', claims, 'billing_apply', { p_secret: 'x'.repeat(48), p_event: gift }), /permission denied/);
  for (const secret of ['', 'x'.repeat(48), null]) {
    await assert.rejects(rpc('anon', {}, 'billing_apply', { p_secret: secret, p_event: gift }), /not permitted/);
    await assert.rejects(rpc('anon', {}, 'billing_backup_page', { p_secret: secret }), /not permitted/);
    await assert.rejects(rpc('anon', {}, 'billing_contact', { p_secret: secret, p_customer: 'cus_1' }), /not permitted/);
  }
  for (const name of ['my_pro_membership', 'my_pro_billing', 'get_pro_state']) {
    await assert.rejects(rpc('anon', {}, name), /permission denied/, name);
    await assert.rejects(rpc('authenticated', {}, name), /sign in required/, name);
  }
  // Every function here that runs with raised rights fixes its search path.
  const { rows } = await w.database.db.query(`select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname in ('public', 'private') and p.prosecdef and not coalesce(p.proconfig::text, '') like '%search_path%'`);
  assert.deepEqual(rows, []);
});

test('requests from another website are refused', async t => {
  const w = await world(t);
  const hostile = { Origin: 'https://evil.example' };
  assert.equal((await w.reader.call('/api/pro/cancel', { method: 'POST', body: {}, headers: hostile })).status, 403);
  assert.equal((await w.reader.call('/api/pro/editions/macbeth', { headers: hostile })).status, 403);
  assert.equal((await w.reader.call('/api/pro/cancel')).status, 405);
});

test('no edition, search index or key is in the public repository', () => {
  const files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8', maxBuffer: 64e6 }).split('\n');
  const bad = files.filter(name => /(^|\/)(?:content|search-index)\/[a-z0-9-]+\.json$/.test(name) || /passages-\d+-[a-f0-9]{16}\.json$/.test(name) || /(^|\/)\.dev\.vars$|(^|\/)\.env$/.test(name));
  assert.deepEqual(bad, []);
});
