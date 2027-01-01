import { node, button, link, dateLabel } from './ui.js';
import { JOIN, LIBRARY } from './routes.js';

export class AccessError extends Error {
  constructor(message, status, reason) { super(message); this.name = 'AccessError'; this.status = status; this.reason = reason; }
}
/** Keeps “you may not open this” apart from “the library cannot be reached”. */
export async function contentResponse(response) {
  if (response.ok) return response;
  let value = {};
  try { value = await response.json(); } catch { /* the status says enough */ }
  throw new AccessError(typeof value.error === 'string' ? value.error : 'This book could not be opened.', response.status, value.reason);
}

const showAccount = () => document.querySelector('#account-dialog')?.showModal();

/** The page shown in place of a book that cannot be opened. */
export function renderAccessState(root, error, { retry = () => location.reload(), book = null } = {}) {
  const main = node('main', 'access-state');
  main.setAttribute('aria-labelledby', 'access-title');
  const heading = node('h1'); heading.id = 'access-title';
  const description = node('p');
  const actions = node('div', 'dialog-actions');
  const name = book?.title || 'This book';
  const sample = book?.sample ? link('Read the sample', `/pro/read/?edition=${encodeURIComponent(book.key)}&sample=1`, 'outline-button') : null;
  const add = (...items) => actions.append(...items.filter(Boolean));
  if (error.status === 401) {
    heading.textContent = `Sign in to open ${book ? 'this book' : 'this page'}`;
    description.textContent = 'This is for Astor Pro members.';
    add(button('Sign in', showAccount, 'solid-button'), sample, link('About Astor Pro', JOIN, 'text-link'));
  } else if (error.status === 402) {
    heading.textContent = `Join to read ${book?.title || 'this book'}`;
    description.textContent = 'This account has no Astor Pro membership.';
    add(link('Join', JOIN, 'solid-button'), sample);
  } else if (error.status === 404) {
    heading.textContent = 'We could not find that book';
    description.hidden = true;
  } else if (error.status === 429 || error.status === 451) {
    heading.textContent = error.status === 451 ? 'Not available where you are' : 'That is all for today';
    description.textContent = error.message;
  } else {
    heading.textContent = `${name} could not be opened`;
    description.textContent = error.status === 503 ? error.message : 'Check your connection and try again.';
    add(button('Try again', retry, 'solid-button'));
  }
  add(link('Back to the library', LIBRARY, 'text-link'));
  main.append(heading, description, actions);
  root.replaceChildren(main);
  root.removeAttribute('aria-busy');
  // Signing in from here opens the book without another click.
  const update = event => {
    if (!event.detail?.user || error.status !== 401) return;
    window.removeEventListener('astor:account-change', update);
    if (event.detail.signedIn) retry();
  };
  window.addEventListener('astor:account-change', update);
  return () => window.removeEventListener('astor:account-change', update);
}

/** After the last page of a sample. */
export function sampleEnd(book, sample) {
  const box = node('aside', 'sample-end'); box.setAttribute('aria-label', 'End of the sample');
  box.append(node('h2', '', 'End of the sample'));
  box.append(node('p', '', `Join Astor Pro to read the rest of ${book.title}.`));
  const actions = node('div', 'dialog-actions');
  actions.append(link('Join', JOIN, 'solid-button'));
  if (book.href) actions.append(link('Buy the printed book', book.href, 'outline-button'));
  actions.append(button('Sign in', showAccount, 'text-button'));
  box.append(actions);
  return box;
}

/** One line on where a membership stands, for the account panel. */
export function membershipLine(entitlement) {
  const membership = entitlement?.membership;
  if (!membership) return 'You do not have an Astor Pro membership.';
  if (!entitlement.active) return `Your membership ended on ${dateLabel(membership.accessUntil || membership.periodEnd)}.`;
  if (membership.status === 'past_due') return `We could not take your last payment. Change your card by ${dateLabel(membership.accessUntil)} to keep your membership.`;
  if (membership.renews) return `Monthly membership. The next payment is on ${dateLabel(membership.periodEnd)}.`;
  return membership.accessUntil ? `Your membership runs until ${dateLabel(membership.accessUntil)}. It will not renew.` : 'You are a member.';
}
