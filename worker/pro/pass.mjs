// A reading pass: proof, good for half an hour, that a reader's membership has
// just been checked. It saves asking the database again for each illustration
// and each part of the search index, and it keeps an open book open through a
// short database outage. It is signed, HttpOnly and holds no personal details
// beyond the account's own id.
export const PASS_COOKIE = 'astor_pro_pass';
export const PASS_SECONDS = 30 * 60;

const encoder = new TextEncoder();
const USER = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

function secretBytes(secret) {
  if (typeof secret !== 'string') return null;
  const bytes = encoder.encode(secret);
  return bytes.byteLength >= 32 ? bytes : null;
}

export const isValidPassSecret = secret => Boolean(secretBytes(secret));

const key = (secret, usages) => crypto.subtle.importKey('raw', secretBytes(secret), { name: 'HMAC', hash: 'SHA-256' }, false, usages);
const message = (expires, user) => encoder.encode(`astor-pro-pass:v1:${expires}.${user}`);

function encode(bytes) {
  let binary = '';
  for (const byte of new Uint8Array(bytes)) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decode(value) {
  try {
    return Uint8Array.from(atob(value.replace(/-/g, '+').replace(/_/g, '/')), character => character.charCodeAt(0));
  } catch { return null; }
}

/** `accessUntil` is an ISO date or null for a membership without an end. */
export async function issuePass(secret, user, accessUntil, now = Date.now()) {
  if (!isValidPassSecret(secret) || !USER.test(user)) return null;
  const limit = accessUntil ? Math.floor(Date.parse(accessUntil) / 1000) : Infinity;
  const issued = Math.floor(now / 1000);
  const expires = Math.min(issued + PASS_SECONDS, limit);
  if (!Number.isFinite(expires) || expires <= issued) return null;
  const signature = await crypto.subtle.sign('HMAC', await key(secret, ['sign']), message(expires, user));
  return { value: `${expires}.${user}.${encode(signature)}`, maxAge: expires - issued };
}

export async function readPass(secret, value, now = Date.now()) {
  if (!isValidPassSecret(secret) || typeof value !== 'string' || value.length > 200) return null;
  const parts = value.split('.');
  if (parts.length !== 3 || !/^\d{1,12}$/.test(parts[0]) || !USER.test(parts[1]) || !/^[A-Za-z0-9_-]{43}$/.test(parts[2])) return null;
  const signature = decode(parts[2]);
  if (!signature || Number(parts[0]) <= Math.floor(now / 1000)) return null;
  const valid = await crypto.subtle.verify('HMAC', await key(secret, ['verify']), signature, message(parts[0], parts[1]));
  return valid ? { user: parts[1], expires: Number(parts[0]) } : null;
}
