import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import worker from '../worker/index.mjs';
import {
  createRecoveryCapability,
  hasRecentRecovery,
  isValidRecoveryCapabilitySecret,
  RECOVERY_CAPABILITY_TTL_SECONDS,
  verifyRecoveryCapability
} from '../worker/security.mjs';
import { retiredGuides } from '../worker/retired-guides.mjs';

const workerSource = fs.readFileSync(new URL('../worker/index.mjs', import.meta.url), 'utf8');
const workerConfiguration = fs.readFileSync(new URL('../wrangler.toml', import.meta.url), 'utf8');
const goneTemplate = '<html><head><title>No Longer Published | Astor Library</title></head><body><main><h1>This page is no longer published.</h1>' +
  '<p class="deck" data-gone-deck>The page at this address is no longer published.</p><ul class="gone-links" data-gone-links hidden></ul></main></body></html>';

function assetEnvironment(extra = {}) {
  return {
    ASSETS: {
      async fetch(request) {
        const pathname = new URL(request.url).pathname;
        if (pathname === '/gone/') {
          return new Response(goneTemplate, { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
        }
        return new Response(`asset:${pathname}`, {
          status: 200,
          headers: { 'Content-Type': 'image/png' }
        });
      }
    },
    ...extra
  };
}

test('public pages are still served from Static Assets', async () => {
  const response = await worker.fetch(new Request('https://astorlibrary.test/'), assetEnvironment());
  assert.equal(response.status, 200);
});

test('a retired guide with a written equivalent moves permanently to it', async () => {
  const env = assetEnvironment();
  for (const [path, target] of [
    ['/resources/macbeth/quick-guide/', '/guides/macbeth/'],
    ['/resources/macbeth/quick-guide', '/guides/macbeth/'],
    ['/resources/macbeth/quick-guide/index.html', '/guides/macbeth/'],
    ['/resources/', '/guides/'],
    ['/resources', '/guides/'],
    ['/presentations/?presentation=macbeth-quick-guide&slide=4', '/guides/macbeth/'],
    ['/resources/american/biography-of-lee-harper-1926-2016/', retiredGuides.routes['/resources/american/biography-of-harper-lee-1926-2016/'].to || '']
  ]) {
    if (!target) continue;
    const response = await worker.fetch(new Request(`https://astorlibrary.test${path}`), env);
    assert.equal(response.status, 301, path);
    assert.equal(response.headers.get('Location'), `https://astorlibrary.test${target}`, path);
  }
});

test('a retired guide with no written equivalent answers 410 with its title and related pages', async () => {
  const env = assetEnvironment();
  const route = '/resources/shakespeare/gender-power-omkara-maqbool/';
  const entry = retiredGuides.routes[route];
  assert.equal(entry.status, 410);
  const response = await worker.fetch(new Request(`https://astorlibrary.test${route}`), env);
  assert.equal(response.status, 410);
  assert.equal(response.headers.get('X-Robots-Tag'), 'noindex');
  const html = await response.text();
  assert.match(html, /This page is no longer published/);
  assert.ok(html.includes('Gender, Power &amp; Shakespeare'), 'the page names the retired guide');
  for (const link of entry.links) assert.ok(html.includes(`href="${link.href}"`), link.href);
  assert.doesNotMatch(html, /slide guide|illustrated guide/i);
});

test('unknown addresses under the retired namespaces answer 410, never the homepage', async () => {
  const env = assetEnvironment();
  for (const path of ['/resources/not-a-guide/', '/presentations/', '/presentations/?presentation=unknown']) {
    const response = await worker.fetch(new Request(`https://astorlibrary.test${path}`), env);
    assert.equal(response.status, 410, path);
    assert.equal(response.headers.get('Location'), null, path);
  }
});

test('the 410 page still works if the shared template cannot be loaded', async () => {
  const env = { ASSETS: { async fetch() { return new Response('missing', { status: 404 }); } } };
  const response = await worker.fetch(new Request('https://astorlibrary.test/resources/not-a-guide/'), env);
  assert.equal(response.status, 410);
  assert.match(await response.text(), /href="\/guides\/"/);
});

test('slide images and the saved-guide API are gone, without touching accounts', async () => {
  const env = assetEnvironment();
  for (const path of [
    '/api/presentations/demo/1.png',
    '/api/presentations/demo/4.png',
    '/assets/presentations/demo/3.png.part-001',
    '/assets/presentations/romeo-and-juliet/backdrop.webp',
    '/assets/presentation-backdrops/macbeth.webp',
    '/api/account/library',
    '/api/account/resource'
  ]) {
    const response = await worker.fetch(new Request(`https://astorlibrary.test${path}`), env);
    assert.equal(response.status, 410, path);
  }
  assert.doesNotMatch(workerSource, /resource_library_items|mutate_resource_library/, 'the Worker no longer reads or writes saved guides');
  assert.match(workerSource, /supabase\.rpc\('delete_my_account'\)/, 'account deletion is unchanged');
});

test('every retired address is routed to the Worker before Static Assets', () => {
  const list = workerConfiguration.match(/run_worker_first\s*=\s*\[([^\]]+)\]/)?.[1] || '';
  for (const route of ['/go/*', '/api/*', '/resources', '/resources/*', '/presentations', '/presentations/*', '/assets/presentations/*']) {
    assert.ok(list.includes(JSON.stringify(route)), route);
  }
  assert.doesNotMatch(workerConfiguration, /\[\[r2_buckets\]\]|PRESENTATIONS/);
});

test('the retirement map only ever points readers at pages on this site', () => {
  const entries = [...Object.values(retiredGuides.routes), ...Object.values(retiredGuides.viewer)];
  assert.ok(entries.length > 80);
  for (const entry of entries) {
    if (entry.route) {
      assert.ok(retiredGuides.routes[entry.route], entry.route);
      continue;
    }
    assert.ok([301, 410].includes(entry.status));
    if (entry.status === 301) assert.match(entry.to, /^\/(?!\/)[a-z0-9/-]+\/$/);
    for (const link of entry.links || []) assert.match(link.href, /^\/(?!\/)/);
    if (entry.status === 301) {
      assert.ok(!entry.to.startsWith('/resources/'), entry.to);
      assert.ok(fs.existsSync(new URL('..' + entry.to + 'index.html', import.meta.url)), 'the written equivalent exists: ' + entry.to);
    }
    for (const link of entry.links || []) {
      assert.ok(fs.existsSync(new URL('..' + link.href.replace(/#.*$/, '') + 'index.html', import.meta.url)), 'the related page exists: ' + link.href);
    }
  }
});

test('auth endpoints reject cross-origin requests before touching providers', async () => {
  const env = assetEnvironment();
  const response = await worker.fetch(new Request('https://astorlibrary.test/api/auth/session', {
    headers: { Origin: 'https://attacker.test' }
  }), env);
  assert.equal(response.status, 403);
});

test('Turnstile is optional only on local development origins', async () => {
  const local = await worker.fetch(new Request('http://localhost:8787/api/auth/config'), assetEnvironment({
    SITE_URL: 'http://localhost:8787'
  }));
  assert.deepEqual(await local.json(), { configured: false, turnstileRequired: false, turnstileSiteKey: '' });

  const production = await worker.fetch(new Request('https://astorlibrary.com/api/auth/config'), assetEnvironment({
    SITE_URL: 'https://astorlibrary.com'
  }));
  assert.deepEqual(await production.json(), { configured: false, turnstileRequired: true, turnstileSiteKey: '' });
});

test('a password reset requires a recent recovery authentication method', () => {
  const now = Math.floor(Date.now() / 1000);
  assert.equal(hasRecentRecovery({ amr: [{ method: 'recovery', timestamp: now - 60 }] }), true);
  assert.equal(hasRecentRecovery({ amr: [{ method: 'password', timestamp: now }] }), false);
  assert.equal(hasRecentRecovery({ amr: [{ method: 'recovery', timestamp: now - 3_600 }] }), false);
});

test('recovery capabilities are signed, user-bound and short-lived', async () => {
  const userId = '11111111-1111-4111-8111-111111111111';
  const otherUserId = '22222222-2222-4222-8222-222222222222';
  const secret = 'test-only-recovery-cookie-secret-with-32-bytes';
  const now = 1_786_550_400;
  const capability = await createRecoveryCapability(userId, secret, now);

  assert.equal(isValidRecoveryCapabilitySecret(secret), true);
  assert.equal(isValidRecoveryCapabilitySecret('too-short'), false);
  assert.match(capability, /^v1\.[0-9a-f-]+\.\d+\.[A-Za-z0-9_-]{43}$/);
  assert.equal(await verifyRecoveryCapability(capability, userId, secret, now), true);
  assert.equal(await verifyRecoveryCapability(capability, otherUserId, secret, now), false);
  assert.equal(await verifyRecoveryCapability(capability, userId, `${secret}-wrong`, now), false);
  const tampered = `${capability.slice(0, -1)}${capability.endsWith('A') ? 'B' : 'A'}`;
  assert.equal(await verifyRecoveryCapability(tampered, userId, secret, now), false);
  assert.equal(
    await verifyRecoveryCapability(capability, userId, secret, now + RECOVERY_CAPABILITY_TTL_SECONDS),
    false
  );
  assert.equal(await createRecoveryCapability('not-a-user-id', secret, now), null);
  assert.equal(await createRecoveryCapability(userId, 'too-short', now), null);
});
