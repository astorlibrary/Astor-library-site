// Registers the service worker that keeps the study tools available offline,
// and on the offline page itself lists what this device has kept.

import { el, clear } from './util.mjs';

const secure = window.location.protocol === 'https:' || ['localhost', '127.0.0.1'].includes(window.location.hostname);

if ('serviceWorker' in navigator && secure) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => { /* the site works without it */ });
  });
}

const list = document.querySelector('#astor-offline-list');
if (list && 'caches' in window) listKept(list);

async function listKept(mount) {
  const kept = new Map();
  try {
    const keys = await window.caches.keys();
    for (const key of keys.filter(name => name.startsWith('astor-'))) {
      const cache = await window.caches.open(key);
      for (const request of await cache.keys()) {
        const url = new URL(request.url);
        if (/^\/(books|study|play|explore|today|my-library)\//.test(url.pathname) && url.pathname.endsWith('/') && !kept.has(url.pathname)) {
          kept.set(url.pathname, { cache, request });
        }
      }
    }
  } catch {
    return;
  }
  clear(mount);
  if (!kept.size) {
    mount.append(el('p', { class: 'astor-empty', text: 'Nothing saved for offline yet. Open a few pages while online.' }));
    return;
  }
  // Each page is named by its own title, read from the copy this device
  // keeps ("Macbeth", not "/books/macbeth/"), so the list works offline.
  const pages = await Promise.all([...kept].map(async ([path, { cache, request }]) => ({ path, title: await titleOf(cache, request, path) })));
  pages.sort((a, b) => a.title.localeCompare(b.title, 'en'));
  const books = pages.filter(page => page.path.startsWith('/books/') || page.path.startsWith('/study/'));
  const tools = pages.filter(page => !books.includes(page));
  const group = (title, items) => items.length ? el('section', { class: 'offline-group' }, [
    el('h2', { text: title }),
    el('ul', { class: 'offline-list' }, items.map(page => el('li', {}, [el('a', { href: page.path, text: page.title })])))
  ]) : null;
  mount.append(...[group('Books and study pages', books), group('Tools', tools)].filter(Boolean));
}

async function titleOf(cache, request, fallback) {
  try {
    const response = await cache.match(request);
    const html = response ? await response.text() : '';
    const raw = (html.match(/<title>([^<]*)<\/title>/i) || [])[1];
    if (raw) {
      const title = new DOMParser().parseFromString('<title>' + raw + '</title>', 'text/html').title;
      const name = title.split(' | ')[0].trim();
      if (name) return name;
    }
  } catch {
    /* the address will do */
  }
  return fallback;
}
