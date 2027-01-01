import { node, link, button, cover, plateBand } from './ui.js';
import { ABOUT, BOOK, LIBRARY, SEARCH } from './routes.js';
import { mountAccount } from './account.js';
import { subscribe, getStorageStatus } from './storage.js';

const openAccount = () => document.querySelector('#account-dialog')?.showModal();

/**
 * The library's own bar, under the website's masthead. The reader has no
 * masthead: its way back and its account button sit in the reading toolbar
 * (see mountReaderShell).
 */
export function mountShell(active = 'library') {
  const bar = document.querySelector('#platform-header');
  if (!bar) return;
  const storageMessage = storageNotice();
  if (active === 'reader') { bar.replaceChildren(storageMessage); mountAccount(); return; }
  const inner = node('div', 'pro-bar-inner');
  const name = link('Astor Pro', ABOUT, 'pro-bar-name');
  const nav = node('nav', 'pro-bar-nav'); nav.setAttribute('aria-label', 'Astor Pro');
  for (const [id, label, href] of [['library', 'Library', LIBRARY], ['shelf', 'My books', `${LIBRARY}?view=shelf`], ['notebook', 'Notebook', `${LIBRARY}?view=notebook`], ['search', 'Search', SEARCH]]) {
    const item = link(label, href);
    if (id === active) item.setAttribute('aria-current', 'page');
    nav.append(item);
  }
  const account = button('Sign in', openAccount, 'pro-bar-account'); account.id = 'account-trigger';
  inner.append(name, nav, account);
  bar.replaceChildren(inner, storageMessage);
  mountAccount();
}

/** The way back to the library and the account, in the reader's own toolbar, and
    the book's cover and colour in the band under it. */
export function mountReaderShell(root, book) {
  const bar = root.querySelector('.toolbar-inner');
  if (!bar || bar.querySelector('.reader-home')) return;
  const home = link('Library', LIBRARY, 'reader-home');
  home.setAttribute('aria-label', 'Back to the Astor Pro library');
  bar.prepend(home);
  const account = button('Account', openAccount, 'reader-account'); account.id = 'account-trigger';
  bar.append(account);
  if (!book) return;
  root.dataset.edition = book.key;
  plateBand(root, book);
  const page = `${BOOK}?edition=${encodeURIComponent(book.key)}`, title = root.querySelector('.work-heading h1');
  if (title) title.replaceChildren(link(title.textContent, page));
  if (book.plate?.cover) {
    const picture = link('', page, 'reader-band-cover'); picture.tabIndex = -1; picture.setAttribute('aria-hidden', 'true');
    picture.append(cover(book)); root.querySelector('.reader-band-inner')?.append(picture);
  }
  // The bar names the book and the place once the band has gone up the page.
  const band = root.querySelector('.reader-band'), toolbar = root.querySelector('.reader-toolbar');
  if (band && toolbar) new IntersectionObserver(([entry]) => toolbar.classList.toggle('is-over-band', entry.isIntersecting), { rootMargin: '-80px 0px 0px' }).observe(band);
}

function storageNotice() {
  const notice = node('p', 'device-storage-message'); notice.setAttribute('role', 'status');
  const show = () => { const status = getStorageStatus(); notice.hidden = status.persistent; if (!status.persistent) notice.textContent = status.message; };
  subscribe(show); show();
  return notice;
}

// The website's own footer is on the page already.
export function mountFooter() {}
