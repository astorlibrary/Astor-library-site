import { LIBRARY } from './routes.js';
import { sectionLabel } from './section-label.js';
import { loadLibrary, toggleSaved, getStorageStatus } from './storage.js';
import { node, link, button, cover, bookHref, readerHref, dateLabel, announce } from './ui.js';
import { openReadingPlaceRemoval } from './reading-place.js';
import { isMember } from './account.js';

const actions = ['.edition-main', '.read-link', '.save-book', '.book-notebook-link', '.remove-reading-place'];
const visible = element => element?.isConnected && element.getClientRects().length && !element.hidden;

/** Keep unchanged elements in place; native moves also preserve focus when available. */
export function reconcileCatalogueChildren(parent, children) {
  const wanted = new Set(children);
  for (const child of [...parent.children]) if (!wanted.has(child)) child.remove();
  let cursor = parent.firstElementChild;
  for (const child of children) {
    if (child === cursor) { cursor = cursor.nextElementSibling; continue; }
    if (child.parentNode === parent && typeof parent.moveBefore === 'function') parent.moveBefore(child, cursor);
    else parent.insertBefore(child, cursor);
  }
}

export function catalogueFocus(parent, rowSelector = '.edition-card') {
  const element = document.activeElement, row = element?.closest(rowSelector);
  if (!row || !parent.contains(row) || document.querySelector('dialog:modal')) return null;
  return { element, scope: getStorageStatus().scope, id: row.dataset.editionId, index: [...parent.children].indexOf(row), action: actions.find(selector => element.matches(selector)) || null };
}

export function restoreCatalogueFocus(parent, token, fallback, rowSelector = '.edition-card') {
  if (!token || token.scope !== getStorageStatus().scope || document.querySelector('dialog:modal')) return;
  if (visible(token.element) && document.activeElement === token.element) return;
  const active = document.activeElement;
  if (active !== document.body && active !== token.element && active?.isConnected && !parent.contains(active)) return;
  const rows = [...parent.querySelectorAll(rowSelector)];
  const row = rows.find(item => item.dataset.editionId === token.id) || rows[Math.max(0, Math.min(token.index, rows.length - 1))];
  const requested = token.action ? row?.querySelector(token.action) : row?.matches('a') ? row : null;
  const target = visible(requested) ? requested : row?.querySelector('.read-link, .edition-main') || (row?.matches('a') ? row : null);
  if (target) target.focus({ preventScroll: true }); else fallback?.();
}

/** One catalogue entry serves the cover shelf and bibliographic list. */
export function mountCatalogueCards({ grid, books, view, fallback }) {
  const bindings = new WeakMap(), titleCounts = new Map();
  for (const book of books) titleCounts.set(book.title, (titleCounts.get(book.title) || 0) + 1);
  const duplicates = new Set(books.filter(book => titleCounts.get(book.title) > 1).map(book => book.id));
  let scope = getStorageStatus().scope;
  const label = book => book.title + (duplicates.has(book.id) ? ` · ${book.author} · ${book.edition}` : '');
  function create(book) {
    const owner = getStorageStatus().scope;
    const item = node('li', 'edition-card catalog-card'); item.dataset.editionId = book.id;
    // One link for the keyboard and the screen reader; the cover is a second for the pointer.
    const picture = link('', bookHref(book), 'catalog-cover'); picture.tabIndex = -1; picture.setAttribute('aria-hidden', 'true'); picture.append(cover(book));
    const copy = node('div', 'catalog-card-copy'), heading = node('h2'); heading.append(link(book.title, bookHref(book), 'edition-main'));
    const kind = book.kind === 'drama' ? 'Play' : book.kind === 'poetry' ? 'Poetry' : 'Prose';
    copy.append(heading, node('p', 'catalog-author', book.author), node('p', 'catalog-formats', `${kind}, ${book.noteCount.toLocaleString('en-GB')} notes`));
    if (duplicates.has(book.id)) copy.append(node('p', 'book-edition-label', book.edition));
    const info = node('p', 'book-personal-info'), notebook = link('', `${LIBRARY}?view=notebook`, 'book-notebook-link');
    const controls = node('div', 'book-actions'), read = link('', readerHref(book), 'read-link');
    const save = button('', () => {
      if (!item.isConnected || !grid.contains(item) || save.disabled || getStorageStatus().scope !== owner) return;
      toggleSaved(book.id);
      announce(`${label(book)} ${loadLibrary().saved.includes(book.id) ? 'saved to' : 'removed from'} My books.`);
    }, 'save-book'); save.dataset.editionId = book.id;
    controls.append(read, save); copy.append(info, notebook, controls); item.append(picture, copy);
    let remove;
    if (view === 'reading') {
      remove = button('Remove reading place', () => {
        if (!item.isConnected || !grid.contains(item) || getStorageStatus().scope !== owner || document.querySelector('dialog:modal')) return;
        const state = loadLibrary(), place = Object.hasOwn(state.progress, book.id) ? state.progress[book.id] : null;
        if (!place) return;
        const token = { element: remove, scope: getStorageStatus().scope, id: book.id, index: [...grid.children].indexOf(item), action: '.remove-reading-place' };
        openReadingPlaceRemoval({ book, place, onRemoved: () => announce(`${label(book)} reading place removed.`), returnFocus: () => {
          const remains = [...grid.querySelectorAll('.edition-card')].some(row => row.dataset.editionId === book.id);
          restoreCatalogueFocus(grid, remains ? token : { ...token, action: '.read-link' }, fallback);
        } });
      }, 'text-button remove-reading-place');
      remove.dataset.readingPlaceId = book.id; remove.setAttribute('aria-label', `Remove reading place for ${label(book)}`); remove.setAttribute('aria-haspopup', 'dialog'); copy.append(remove);
    }
    bindings.set(item, { info, notebook, read, save, remove }); return item;
  }
  function update(item, book, state, activity, ready) {
    const { info, notebook, read, save, remove } = bindings.get(item), place = activity?.place, section = activity?.section;
    const saved = state.saved.includes(book.id), resumable = Boolean(place && section);
    const sampleOnly = !resumable && book.sample && !isMember();
    read.textContent = resumable ? 'Continue' : sampleOnly ? 'Free sample' : 'Read'; read.href = readerHref(book, resumable ? section.id : undefined, resumable ? place.unitId : undefined);
    read.setAttribute('aria-label', `${resumable ? 'Continue reading' : sampleOnly ? 'Read the free sample of' : 'Read'} ${label(book)}`);
    save.textContent = saved ? 'Saved' : 'Save'; save.setAttribute('aria-pressed', String(saved));
    save.disabled = !ready; save.title = ready ? '' : 'Your books are still loading.';
    save.setAttribute('aria-label', `${saved ? 'Remove' : 'Save'} ${label(book)}${saved ? ' from' : ' to'} My books`);
    info.hidden = !place;
    info.textContent = place ? [section ? sectionLabel(section) : 'Saved place unavailable', activity.lastReadAt !== null ? dateLabel(place.updatedAt) : ''].filter(Boolean).join(' · ') : '';
    const entries = activity?.entryCount || 0, notes = activity?.noteCount || 0;
    notebook.hidden = !entries;
    notebook.textContent = `${entries} notebook ${entries === 1 ? 'entry' : 'entries'}${notes ? ` · ${notes} with ${notes === 1 ? 'a note' : 'notes'}` : ''}`;
    notebook.setAttribute('aria-label', `Open ${entries} notebook ${entries === 1 ? 'entry' : 'entries'} for ${label(book)}`);
    const notebookURL = new URL(LIBRARY, location.href); notebookURL.searchParams.set('view', 'notebook'); notebookURL.searchParams.set('edition', book.id); notebook.href = notebookURL.pathname + notebookURL.search;
    if (remove) remove.hidden = !place;
  }
  return {
    render(editions, state, index, empty, ready = true) {
      const owner = getStorageStatus().scope;
      if (owner !== scope) { grid.replaceChildren(); scope = owner; }
      const focus = catalogueFocus(grid, '.edition-card, .empty-state'), existing = new Map([...grid.children].filter(item => bindings.has(item)).map(item => [item.dataset.editionId, item]));
      const children = editions.map(book => { const item = existing.get(book.id) || create(book); update(item, book, state, index.get(book.id), ready); return item; });
      if (!children.length && empty) children.push(empty);
      reconcileCatalogueChildren(grid, children); restoreCatalogueFocus(grid, focus, fallback);
    },
  };
}
