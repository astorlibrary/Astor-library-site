import { handleBookRedirect, handleStoreCountry } from './book-redirects.mjs';
import { createServerClient } from '@supabase/ssr';
import { parseCookie, stringifySetCookie } from 'cookie';
import { createProHandler } from './pro/handler.mjs';
import { PASS_COOKIE } from './pro/pass.mjs';
import { retiredGuides } from './retired-guides.mjs';
import {
  createRecoveryCapability,
  hasRecentAuthentication,
  hasRecentRecovery,
  isValidRecoveryCapabilitySecret,
  normaliseEmailTokenHash,
  normaliseEmailTokenType,
  normalisePkceFlowId,
  RECOVERY_CAPABILITY_TTL_SECONDS,
  verifyRecoveryCapability
} from './security.mjs';

const RECOVERY_CAPABILITY_COOKIE = 'astor_recovery_capability';
const requestResponseAppliers = new WeakMap();

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'private, no-store',
  'X-Content-Type-Options': 'nosniff'
};

class PublicError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

function json(payload, status = 200, headers = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...JSON_HEADERS, ...headers }
  });
}

function configured(env) {
  return Boolean(env.SUPABASE_URL && env.SUPABASE_PUBLISHABLE_KEY);
}

function publicOrigin(request, env) {
  const candidate = env.SITE_URL || new URL(request.url).origin;
  try {
    return new URL(candidate).origin;
  } catch {
    return new URL(request.url).origin;
  }
}

function isLocalOrigin(request, env) {
  const hostname = new URL(publicOrigin(request, env)).hostname;
  return hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '[::1]';
}

function safeNext(value, fallback = '/account/') {
  if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//')) return fallback;
  try {
    const url = new URL(value, 'https://astorlibrary.invalid');
    return url.origin === 'https://astorlibrary.invalid' ? `${url.pathname}${url.search}${url.hash}` : fallback;
  } catch {
    return fallback;
  }
}

function assertSameOrigin(request, env) {
  const origin = request.headers.get('Origin');
  if (!origin) return;
  const requestOrigin = new URL(request.url).origin;
  const allowed = new Set([requestOrigin, publicOrigin(request, env)]);
  for (const item of String(env.ALLOWED_ORIGINS || '').split(',')) {
    if (item.trim()) allowed.add(item.trim());
  }
  if (!allowed.has(origin)) throw new PublicError('This request was not accepted.', 403);
}

async function readJson(request) {
  const size = Number(request.headers.get('Content-Length') || 0);
  if (size > 16_384) throw new PublicError('The request is too large.', 413);
  let bytes;
  try {
    bytes = await request.arrayBuffer();
  } catch {
    throw new PublicError('Send this form again.', 400);
  }
  if (bytes.byteLength > 16_384) throw new PublicError('The request is too large.', 413);

  let body;
  try {
    body = JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    throw new PublicError('Send this form again.', 400);
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new PublicError('Send this form again.', 400);
  }
  return body;
}

function normaliseEmail(value) {
  const email = String(value || '').trim().toLocaleLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email) || email.length > 254) {
    throw new PublicError('Enter a valid email address.');
  }
  return email;
}

function validatePassword(value) {
  const password = String(value || '');
  if (password.length < 8) throw new PublicError('Use at least 8 characters for your password.');
  if (password.length > 256) throw new PublicError('The password is too long.');
  return password;
}

function friendlyAuthError(error, fallback) {
  const message = String(error?.message || '').toLocaleLowerCase();
  if (message.includes('invalid login credentials')) return 'The email address or password is incorrect.';
  if (message.includes('email not confirmed')) return 'Confirm your email address before signing in.';
  if (message.includes('password') && message.includes('weak')) return 'Choose a stronger password and try again.';
  if (message.includes('rate limit') || error?.status === 429) return 'Too many attempts. Wait a few minutes and try again.';
  return fallback;
}

async function verifyTurnstile(request, env, token, action) {
  const siteKey = String(env.TURNSTILE_SITE_KEY || '');
  const secret = String(env.TURNSTILE_SECRET_KEY || '');
  if (!siteKey || !secret) {
    if (isLocalOrigin(request, env)) return;
    throw new PublicError('The account security check has not been configured yet.', 503);
  }

  const responseToken = String(token || '');
  if (!responseToken || responseToken.length > 2_048) {
    throw new PublicError('Complete the security check and try again.');
  }

  const form = new FormData();
  form.set('secret', secret);
  form.set('response', responseToken);
  const remoteAddress = request.headers.get('CF-Connecting-IP');
  if (remoteAddress) form.set('remoteip', remoteAddress);

  let result;
  try {
    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: form
    });
    result = await response.json();
  } catch {
    throw new PublicError('The security check is temporarily unavailable. Try again.', 503);
  }

  const expectedHostname = new URL(publicOrigin(request, env)).hostname;
  if (!result?.success || result.action !== action || (!isLocalOrigin(request, env) && result.hostname !== expectedHostname)) {
    throw new PublicError('The security check was not accepted. Complete it again.');
  }
}

function createRequestClient(request, env) {
  if (!configured(env)) throw new PublicError('Account access has not been configured yet.', 503);

  const url = new URL(request.url);
  const incoming = parseCookie(request.headers.get('Cookie') || '');
  const pendingCookies = [];
  const pendingHeaders = new Headers();
  const secure = url.protocol === 'https:';

  const supabase = createServerClient(env.SUPABASE_URL, env.SUPABASE_PUBLISHABLE_KEY, {
    cookieOptions: { path: '/', sameSite: 'lax', secure, httpOnly: true },
    auth: {
      experimental: { appendPkceFlowIdToRedirects: true }
    },
    cookies: {
      getAll() {
        return Object.entries(incoming).map(([name, value]) => ({ name, value }));
      },
      setAll(cookiesToSet, headersToSet) {
        pendingCookies.push(...cookiesToSet);
        if (headersToSet instanceof Headers) {
          for (const [name, value] of headersToSet) pendingHeaders.append(name, value);
        } else if (Array.isArray(headersToSet)) {
          for (const [name, value] of headersToSet) pendingHeaders.append(name, value);
        } else if (headersToSet && typeof headersToSet === 'object') {
          for (const [name, value] of Object.entries(headersToSet)) pendingHeaders.append(name, value);
        }
      }
    }
  });

  function apply(response) {
    const headers = new Headers(response.headers);
    for (const [name, value] of pendingHeaders) headers.append(name, value);
    for (const item of pendingCookies) {
      headers.append('Set-Cookie', stringifySetCookie({
        name: item.name,
        value: item.value,
        ...item.options,
        path: item.options?.path || '/',
        sameSite: item.options?.sameSite || 'lax',
        secure,
        httpOnly: true
      }));
    }
    if (pendingCookies.length) headers.set('Cache-Control', 'private, no-store');
    // A book is kept compressed. Made again without this, its answer would be
    // compressed a second time by Cloudflare and no browser could read it.
    const encodeBody = headers.has('Content-Encoding') ? 'manual' : 'automatic';
    return new Response(response.body, { status: response.status, statusText: response.statusText, headers, encodeBody });
  }

  function setRecoveryCapability(value) {
    incoming[RECOVERY_CAPABILITY_COOKIE] = value;
    pendingCookies.push({
      name: RECOVERY_CAPABILITY_COOKIE,
      value,
      options: {
        maxAge: RECOVERY_CAPABILITY_TTL_SECONDS,
        sameSite: 'strict'
      }
    });
  }

  function clearRecoveryCapability() {
    delete incoming[RECOVERY_CAPABILITY_COOKIE];
    pendingCookies.push({
      name: RECOVERY_CAPABILITY_COOKIE,
      value: '',
      options: {
        expires: new Date(0),
        maxAge: 0,
        sameSite: 'strict'
      }
    });
  }

  requestResponseAppliers.set(request, apply);
  return {
    supabase,
    apply,
    clearRecoveryCapability,
    recoveryCapability: () => incoming[RECOVERY_CAPABILITY_COOKIE] || '',
    setRecoveryCapability
  };
}

async function hasRecoveryCapability(client, userId, env) {
  const capability = client.recoveryCapability();
  if (!capability) return false;
  const valid = await verifyRecoveryCapability(capability, userId, env.RECOVERY_COOKIE_SECRET);
  if (!valid) client.clearRecoveryCapability();
  return valid;
}

async function sessionPayload(client, env) {
  const { supabase } = client;
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return { authenticated: false };

  const { data: claimsData } = await supabase.auth.getClaims();
  const capabilityAuthorised = await hasRecoveryCapability(client, data.user.id, env);
  const canResetPassword = hasRecentRecovery(claimsData?.claims) || capabilityAuthorised;

  return accountPayload(supabase, data.user, canResetPassword);
}

async function accountPayload(supabase, user, canResetPassword = false) {
  const { data: profile } = await supabase
    .from('profiles')
    .select('marketing_consent, marketing_consent_at, marketing_consent_withdrawn_at')
    .eq('id', user.id)
    .maybeSingle();

  return {
    authenticated: true,
    email: user.email || '',
    canResetPassword,
    marketingConsent: Boolean(profile?.marketing_consent),
    marketingConsentAt: profile?.marketing_consent_at || null,
    marketingConsentWithdrawnAt: profile?.marketing_consent_withdrawn_at || null
  };
}

async function requireUser(supabase) {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) throw new PublicError('Sign in to continue.', 401);
  return data.user;
}

async function handleAuth(request, env, action) {
  assertSameOrigin(request, env);
  if (request.method !== 'POST' && action !== 'session' && action !== 'config') {
    throw new PublicError('Method not allowed.', 405);
  }
  if ((action === 'session' || action === 'config') && request.method !== 'GET') throw new PublicError('Method not allowed.', 405);

  if (action === 'config') {
    const turnstileRequired = !isLocalOrigin(request, env) || Boolean(env.TURNSTILE_SITE_KEY || env.TURNSTILE_SECRET_KEY);
    return json({
      configured: configured(env),
      turnstileRequired,
      turnstileSiteKey: turnstileRequired ? String(env.TURNSTILE_SITE_KEY || '') : ''
    });
  }

  const client = createRequestClient(request, env);
  const { supabase, apply } = client;

  if (action === 'session') {
    return apply(json(await sessionPayload(client, env)));
  }

  const body = await readJson(request);

  if (action === 'sign-up') {
    await verifyTurnstile(request, env, body.turnstileToken, 'signup');
    const email = normaliseEmail(body.email);
    const password = validatePassword(body.password);
    const marketingConsent = body.marketingConsent === true;
    const callback = new URL('/account/callback/', publicOrigin(request, env));
    callback.searchParams.set('next', safeNext(body.next));

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: callback.toString(),
        data: {
          marketing_consent: marketingConsent,
          marketing_consent_source: 'account_registration',
          marketing_consent_text_version: '2026-08-11'
        }
      }
    });
    if (error) throw new PublicError(friendlyAuthError(error, 'The account could not be created. Try again.'), error.status || 400);
    return apply(json({
      ok: true,
      authenticated: Boolean(data.session),
      requiresEmailConfirmation: !data.session,
      message: data.session
        ? 'Your account is ready.'
        : 'Check your email and use the confirmation link to finish creating your account.'
    }, 201));
  }

  if (action === 'sign-in') {
    await verifyTurnstile(request, env, body.turnstileToken, 'signin');
    const email = normaliseEmail(body.email);
    const password = validatePassword(body.password);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new PublicError(friendlyAuthError(error, 'Sign-in failed. Try again.'), error.status || 400);
    return apply(json({ ok: true, ...(await sessionPayload(client, env)) }));
  }

  if (action === 'sign-out') {
    await supabase.auth.signOut({ scope: 'local' });
    if (client.recoveryCapability()) client.clearRecoveryCapability();
    return apply(json({ ok: true, authenticated: false }, 200, { 'Set-Cookie': `${PASS_COOKIE}=; Path=/api/pro; Max-Age=0; HttpOnly; SameSite=Lax` }));
  }

  if (action === 'recover') {
    await verifyTurnstile(request, env, body.turnstileToken, 'recover');
    const email = normaliseEmail(body.email);
    const redirect = new URL('/account/reset/', publicOrigin(request, env));
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: redirect.toString() });
    if (error && (error.status === 429 || String(error.message).toLocaleLowerCase().includes('rate limit'))) {
      throw new PublicError('Too many attempts. Wait a few minutes and try again.', 429);
    }
    return apply(json({
      ok: true,
      message: 'If an account exists for that address, a password-reset link is on its way.'
    }));
  }

  if (action === 'exchange-code') {
    const code = String(body.code || '');
    if (!code || code.length > 2_048) throw new PublicError('The sign-in link is invalid or has expired.');
    const flowId = normalisePkceFlowId(body.flowId);
    if (flowId === false) throw new PublicError('The sign-in link contains an invalid security flow. Request a new link.');
    const { error } = await supabase.auth.exchangeCodeForSession(code, flowId ? { flowId } : undefined);
    if (error) throw new PublicError('The sign-in link is invalid or has expired. Request a new link.');
    return apply(json({ ok: true, ...(await sessionPayload(client, env)) }));
  }

  if (action === 'verify-email') {
    const tokenHash = normaliseEmailTokenHash(body.tokenHash);
    const type = normaliseEmailTokenType(body.type);
    if (!tokenHash || !type) throw new PublicError('This email link is incomplete or invalid. Request a new link.');
    const recoverySecret = type === 'recovery' ? env.RECOVERY_COOKIE_SECRET : null;
    if (type === 'recovery' && !isValidRecoveryCapabilitySecret(recoverySecret)) {
      throw new PublicError('Password recovery is temporarily unavailable. Request a new link later.', 503);
    }
    const { data, error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    if (error) throw new PublicError('This email link is invalid or has expired. Request a new link.');
    const intermediate = type === 'email_change' && data.user === null && data.session === null;
    if (!intermediate && (!data.user || !data.session)) {
      throw new PublicError('The email action returned an incomplete session. Request a new link.', 502);
    }
    if (type === 'recovery') {
      const capability = await createRecoveryCapability(data.user.id, recoverySecret);
      if (!capability) throw new PublicError('Password recovery is temporarily unavailable. Request a new link later.', 503);
      client.setRecoveryCapability(capability);
    }
    const verifiedAccount = intermediate
      ? { authenticated: false, canResetPassword: false }
      : await accountPayload(supabase, data.user, type === 'recovery');
    return apply(json({
      ok: true,
      type,
      intermediate,
      ...verifiedAccount
    }));
  }

  if (action === 'update-password') {
    const { data: userData, error: userError } = await supabase.auth.getUser();
    if (userError || !userData.user) {
      throw new PublicError('Request a new password-reset link before choosing a new password.', 403);
    }
    const { data: claimsData, error: claimsError } = await supabase.auth.getClaims();
    const legacyRecovery = !claimsError && hasRecentRecovery(claimsData?.claims);
    const capabilityAuthorised = await hasRecoveryCapability(client, userData.user.id, env);
    if (!legacyRecovery && !capabilityAuthorised) {
      throw new PublicError('Request a new password-reset link before choosing a new password.', 403);
    }
    const password = validatePassword(body.password);
    const { error } = await supabase.auth.updateUser({ password });
    if (error) throw new PublicError(friendlyAuthError(error, 'The password could not be updated. Request a new reset link.'), error.status || 400);
    client.clearRecoveryCapability();
    const { error: signOutError } = await supabase.auth.signOut({ scope: 'global' });
    if (signOutError) console.error('Password changed, but other sessions could not be revoked', signOutError);
    return apply(json({ ok: true, authenticated: false, message: 'Your password has been updated. Sign in again with the new password.' }));
  }

  if (action === 'update-email') {
    const { data: userData, error: userError } = await supabase.auth.getUser();
    if (userError || !userData.user?.email) throw new PublicError('Sign in to change your email address.', 401);
    const email = normaliseEmail(body.email);
    const password = validatePassword(body.password);
    if (email === userData.user.email.toLocaleLowerCase()) {
      throw new PublicError('Enter a different email address.');
    }

    const { error: reauthenticationError } = await supabase.auth.signInWithPassword({
      email: userData.user.email,
      password
    });
    if (reauthenticationError) {
      throw new PublicError('The current password is incorrect. Your email address was not changed.', 403);
    }

    const callback = new URL('/account/callback/', publicOrigin(request, env));
    callback.searchParams.set('next', '/account/');
    const { error } = await supabase.auth.updateUser({ email }, { emailRedirectTo: callback.toString() });
    if (error) {
      throw new PublicError(friendlyAuthError(error, 'The email change could not be started. Try again.'), error.status || 400);
    }
    return apply(json({
      ok: true,
      message: 'Check the confirmation email messages. Your sign-in address changes only after the required confirmation links are used.'
    }, 202));
  }

  if (action === 'marketing-consent') {
    const { data, error: userError } = await supabase.auth.getUser();
    if (userError || !data.user) throw new PublicError('Sign in to update your email choice.', 401);
    const marketingConsent = body.marketingConsent === true;
    const { error } = await supabase.rpc('set_marketing_consent', { consent: marketingConsent });
    if (error) throw new PublicError('Your email choice could not be saved. Try again.');
    return apply(json({ ok: true, marketingConsent }));
  }

  throw new PublicError('Not found.', 404);
}

async function handleAccountDelete(request, env) {
  assertSameOrigin(request, env);
  if (request.method !== 'POST') throw new PublicError('Method not allowed.', 405);
  const body = await readJson(request);
  if (body.confirmation !== 'DELETE') {
    throw new PublicError('Type DELETE to confirm permanent account deletion.');
  }
  const password = validatePassword(body.password);

  const client = createRequestClient(request, env);
  const { supabase, apply } = client;
  const user = await requireUser(supabase);
  if (!user.email) throw new PublicError('Sign in again before deleting your account.', 401);
  const { error: reauthenticationError } = await supabase.auth.signInWithPassword({
    email: user.email,
    password
  });
  if (reauthenticationError) {
    throw new PublicError('The current password is incorrect. Your account was not deleted.', 403);
  }
  const { data: claimsData, error: claimsError } = await supabase.auth.getClaims();
  if (claimsError || claimsData?.claims?.sub !== user.id) {
    throw new PublicError('Sign in again before deleting your account.', 401);
  }
  if (!hasRecentAuthentication(claimsData.claims)) {
    throw new PublicError('Sign in again before deleting your account.', 403);
  }

  await pro.endBeforeDeletion(env, supabase);
  const { error } = await supabase.rpc('delete_my_account');
  if (error) {
    const message = String(error.message || '').toLocaleLowerCase();
    if (message.includes('recent authentication required')) {
      throw new PublicError('Sign in again before deleting your account.', 403);
    }
    throw new PublicError('Your account could not be deleted. Try again.', 500);
  }

  const { error: signOutError } = await supabase.auth.signOut({ scope: 'local' });
  if (signOutError) console.error('Account deleted, but local session cleanup failed', signOutError);
  return apply(json({
    ok: true,
    authenticated: false,
    deleted: true,
    message: 'Your account has been deleted.'
  }));
}

function normalisedPathname(url) {
  try {
    return decodeURIComponent(url.pathname);
  } catch {
    throw new PublicError('The requested path is invalid.', 400);
  }
}

// The retired slide guides. Old guide addresses go to a written page that
// covers the same ground (301) or to a page that says the guide has gone and
// links to the nearest related pages (410). The slide images and the saved-guide
// API answer 410 Gone. Readers' accounts and stored rows are left untouched.
const RETIRED_API = new Set(['/api/account/library', '/api/account/resource']);
const GONE_PAGE = '/gone/';

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}

export function retiredGuideEntry(pathname, searchParams) {
  if (pathname === '/resources' || pathname.startsWith('/resources/')) {
    let route = pathname.replace(/\/index\.html$/, '/');
    if (!route.endsWith('/')) route += '/';
    return retiredGuides.routes[route] || { status: 410, title: '', links: [] };
  }
  if (pathname === '/presentations' || pathname.startsWith('/presentations/')) {
    const id = searchParams?.get('presentation') || searchParams?.get('deck') || '';
    const viewer = Object.prototype.hasOwnProperty.call(retiredGuides.viewer, id) ? retiredGuides.viewer[id] : null;
    if (viewer?.route) return retiredGuides.routes[viewer.route] || { status: 410, title: '', links: [] };
    return viewer || { status: 410, title: '', links: [] };
  }
  return null;
}

function goneHeaders(type) {
  return {
    'Content-Type': type,
    'Cache-Control': 'public, max-age=3600',
    'X-Robots-Tag': 'noindex',
    'X-Content-Type-Options': 'nosniff'
  };
}

export function fillGonePage(template, entry) {
  const title = entry.title ? '<i>' + escapeHtml(entry.title) + '</i>' : '';
  const deck = title
    ? title + ' is no longer published on Astor Library.' + (entry.links?.length ? ' These pages cover the same ground.' : '')
    : '';
  const links = (entry.links || [])
    .filter(link => typeof link?.href === 'string' && link.href.startsWith('/') && !link.href.startsWith('//'))
    .map(link => '<li><a href="' + escapeHtml(link.href) + '">' + escapeHtml(link.label || link.href) + '</a></li>')
    .join('');
  return template
    .replace(/(<p class="deck" data-gone-deck>)[\s\S]*?(<\/p>)/, (match, open, close) => open + deck + close)
    .replace('<ul class="gone-links" data-gone-links hidden></ul>', links ? '<ul class="gone-links" data-gone-links>' + links + '</ul>' : '');
}

async function handleRetiredGuides(request, env, url, pathname) {
  if (RETIRED_API.has(pathname)) {
    return json({ error: 'This part of the account has been retired.' }, 410);
  }
  if (pathname.startsWith('/api/presentations/') || pathname.startsWith('/assets/presentations/') ||
      pathname.startsWith('/assets/presentation-backdrops/')) {
    return new Response('Gone', { status: 410, headers: goneHeaders('text/plain; charset=utf-8') });
  }
  const entry = retiredGuideEntry(pathname, url.searchParams);
  if (!entry) return null;
  if (entry.status === 301 && typeof entry.to === 'string' && entry.to.startsWith('/') && !entry.to.startsWith('//')) {
    return new Response(null, {
      status: 301,
      headers: { Location: new URL(entry.to, url.origin).toString(), 'Cache-Control': 'public, max-age=86400' }
    });
  }
  let page = null;
  try {
    const response = await env.ASSETS.fetch(new Request(new URL(GONE_PAGE, url.origin), { method: 'GET' }));
    if (response.ok) page = await response.text();
  } catch {
    page = null;
  }
  const html = page && page.includes('data-gone-deck')
    ? fillGonePage(page, entry)
    : '<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>No longer published | Astor Library</title><meta name="robots" content="noindex"></head><body><main><h1>This page is no longer published.</h1>' +
      fillGonePage('<p class="deck" data-gone-deck></p><ul class="gone-links" data-gone-links hidden></ul>', entry) +
      '<p><a href="/guides/">Study guides</a> · <a href="/library/">All books</a> · <a href="/passage-room/">Close readings</a> · <a href="/">Astor Library</a></p></main></body></html>';
  return new Response(request.method === 'HEAD' ? null : html, { status: 410, headers: goneHeaders('text/html; charset=utf-8') });
}

const pro = createProHandler({ json, PublicError, assertSameOrigin, createRequestClient, configured, publicOrigin });

export default {
  async scheduled(event, env, context) {
    context.waitUntil(pro.nightly(env, new Date(event.scheduledTime)).then(report => console.log('Astor Pro nightly', JSON.stringify(report))));
  },

  async fetch(request, env) {
    const bookRedirect = handleBookRedirect(request) || handleStoreCountry(request);
    if (bookRedirect) return bookRedirect;
    const url = new URL(request.url);
    try {
      const pathname = normalisedPathname(url);
      const retired = await handleRetiredGuides(request, env, url, pathname);
      if (retired) return retired;
      if (pathname === '/api/account/delete') return await handleAccountDelete(request, env);
      if (pathname === '/api/account' || pathname.startsWith('/api/account/')) {
        throw new PublicError('Not found.', 404);
      }
      if (pathname.startsWith('/api/auth/')) {
        const action = pathname.slice('/api/auth/'.length).replace(/\/+$/, '');
        return await handleAuth(request, env, action);
      }
      if (pathname.startsWith('/api/pro/')) return await pro.handle(request, env, pathname);
      if (pathname === '/pro/terms/') return await pro.terms(request, env);
      return env.ASSETS.fetch(request);
    } catch (error) {
      const apply = requestResponseAppliers.get(request);
      if (error instanceof PublicError) {
        const response = json({ error: error.message }, error.status);
        return apply ? apply(response) : response;
      }
      console.error('Astor Worker request failed', error);
      const response = json({ error: 'Something went wrong. Try again.' }, 500);
      return apply ? apply(response) : response;
    }
  }
};
