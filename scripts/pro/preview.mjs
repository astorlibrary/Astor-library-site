#!/usr/bin/env node
// Runs the whole site on this computer, Astor Pro included, with nothing real
// behind it: no Cloudflare, no Supabase, no Stripe, no card.
//
//   node scripts/pro/publish.mjs <folder> --stage <store>
//   node scripts/build-static.js
//   node scripts/pro/preview.mjs <store> [port]
//
// Sign in as reader@example.test (no membership) or member@example.test (a
// year), password "correct horse". The payment page is a stand-in with two
// buttons: pay, or decline.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import worker from '../../worker/index.mjs';
import { createProWorld } from '../../tests/helpers/pro-world.mjs';

const [store, port = '4400'] = process.argv.slice(2);
const root = path.resolve(import.meta.dirname, '..', '..');
const dist = path.join(root, 'dist');
const origin = `http://localhost:${port}`;
const metadata = store ? JSON.parse(fs.readFileSync(path.join(store, 'metadata.json'), 'utf8')) : {};
const TYPES = { html: 'text/html; charset=utf-8', css: 'text/css; charset=utf-8', js: 'text/javascript; charset=utf-8', mjs: 'text/javascript; charset=utf-8', json: 'application/json; charset=utf-8', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', woff2: 'font/woff2', xml: 'application/xml', txt: 'text/plain' };

const memory = new Map();
const world = await createProWorld({
  SITE_URL: origin, TURNSTILE_SITE_KEY: '', TURNSTILE_SECRET_KEY: '',
  PRO_CONTENT: {
    async getWithMetadata(name) {
      const file = path.join(store || '', name);
      if (!store || !metadata[name] || !fs.existsSync(file)) return { value: null, metadata: null };
      return { value: new Blob([fs.readFileSync(file)]).stream(), metadata: metadata[name] };
    },
    async put(name, body) { memory.set(name, body); }
  },
  ASSETS: {
    async fetch(request) {
      const url = new URL(request.url);
      let file = path.join(dist, decodeURIComponent(url.pathname));
      if (!file.startsWith(dist)) return new Response('Not found', { status: 404 });
      if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
        if (!url.pathname.endsWith('/')) return Response.redirect(`${origin}${url.pathname}/${url.search}`, 307);
        file = path.join(file, 'index.html');
      }
      const found = fs.existsSync(file);
      if (!found) file = path.join(dist, '404.html');
      return new Response(fs.existsSync(file) ? fs.readFileSync(file) : 'Not found', { status: found ? 200 : 404, headers: { 'Content-Type': TYPES[path.extname(file).slice(1)] || 'application/octet-stream' } });
    }
  }
});
for (const email of ['reader@example.test', 'second@example.test', 'member@example.test']) await world.addReader(email);
world.env.PRO_TESTERS += ', member@example.test';
await world.database.asWorker('billing_apply', { p_event: { eventId: 'gift', eventType: 'gift', kind: 'pass', userId: world.users.get('member@example.test').id, source: 'gift', externalId: 'gift', plan: 'year', months: 12, providerAt: new Date().toISOString() } });

function payPage(url) {
  const session = [...world.stripe.sessions.values()].at(-1);
  if (!session) return new Response('No checkout is open.', { status: 404 });
  const choice = url.searchParams.get('card');
  if (choice === 'good') {
    world.pay(session.id);
    world.deliverAll().catch(error => console.error(error));
    return Response.redirect(session.params.success_url.replace('{CHECKOUT_SESSION_ID}', session.id), 303);
  }
  const line = session.params.line_items[0].price_data;
  return new Response(`<!doctype html><meta name="viewport" content="width=device-width"><title>Stand-in payment page</title><body style="font:18px/1.6 system-ui;max-width:34rem;margin:4rem auto;padding:0 1rem"><h1>Stand-in payment page</h1><p>${line.currency === 'usd' ? '$' : '£'}${(line.unit_amount / 100).toFixed(2)}${line.recurring ? ' a month' : ''}${line.tax_behavior === 'exclusive' ? ', plus any sales tax' : ''}</p>${choice ? '<p><strong>The card was declined.</strong></p>' : ''}<p><a href="?card=good">Pay with a good card</a> · <a href="?card=declined">Pay with a card that is declined</a> · <a href="${session.params.cancel_url}">Go back</a></p>`, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}

http.createServer(async (incoming, outgoing) => {
  try {
    const chunks = []; for await (const chunk of incoming) chunks.push(chunk);
    const url = new URL(incoming.url, origin);
    const headers = new Headers(); for (const [name, value] of Object.entries(incoming.headers)) if (typeof value === 'string' && !['connection', 'transfer-encoding'].includes(name)) headers.set(name, value);
    headers.set('CF-IPCountry', process.env.PREVIEW_COUNTRY || 'GB');
    const request = new Request(url, { method: incoming.method, headers, body: ['GET', 'HEAD'].includes(incoming.method) ? undefined : Buffer.concat(chunks) });
    let response = url.pathname === '/preview/pay' ? payPage(url) : await worker.fetch(request, world.env);
    if (response.headers.get('Content-Type')?.includes('application/json') && url.pathname === '/api/pro/checkout' && response.ok) response = Response.json({ url: '/preview/pay' });
    const out = {}; response.headers.forEach((value, name) => { if (name !== 'set-cookie') out[name] = value; });
    const cookies = response.headers.getSetCookie(); if (cookies.length) out['set-cookie'] = cookies;
    outgoing.writeHead(response.status, out);
    outgoing.end(Buffer.from(await response.arrayBuffer()));
  } catch (error) { console.error(error); outgoing.writeHead(500); outgoing.end('Preview error'); }
}).listen(Number(port), () => console.log(`Astor Library with Astor Pro: ${origin}/pro/`));
