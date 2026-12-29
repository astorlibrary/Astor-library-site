import { node, link, button } from './ui.js';
import { ABOUT, LIBRARY, SEARCH } from './routes.js';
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

/** The way back to the library and the account, in the reader's own toolbar. */
export function mountReaderShell(root, book) {
  const bar = root.querySelector('.toolbar-inner');
  if (!bar || bar.querySelector('.reader-home')) return;
  const home = link('Library', LIBRARY, 'reader-home');
  home.setAttribute('aria-label', 'Back to the Astor Pro library');
  bar.prepend(home);
  const account = button('Account', openAccount, 'reader-account'); account.id = 'account-trigger';
  bar.append(account);
  if (book) root.dataset.edition = book.key;
}

function storageNotice() {
  const notice = node('p', 'device-storage-message'); notice.setAttribute('role', 'status');
  const show = () => { const status = getStorageStatus(); notice.hidden = status.persistent; if (!status.persistent) notice.textContent = status.message; };
  subscribe(show); show();
  return notice;
}

// The website's own footer is on the page already.
export function mountFooter() {}
