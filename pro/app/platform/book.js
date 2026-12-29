import { JOIN, LIBRARY } from './routes.js';
import { sectionLabel } from './section-label.js';
import { getCatalogue, node, link, button, cover, readerHref, bookHref, catalogueHref, announce, errorView } from './ui.js';
import { loadLibrary, toggleSaved, subscribe } from './storage.js';
import { mountShell, mountFooter } from './shell.js';
import { isMember, whenAccountReady } from './account.js';
import { indexLibraryActivity } from './library-activity.js';
import { mountEditionContents } from './edition-contents.js';
import { readEditionContentsLocation, writeEditionContentsLocation } from './edition-location.js';

const root = document.querySelector('#main-content');
mountShell();
mountFooter();

try {
  const editions = await getCatalogue();
  const key = new URLSearchParams(location.search).get('edition');
  const book = editions.find(item => item.key === key);
  if (!book) throw new Error('This edition is not in the catalogue. Please choose an edition from the library.');
  const duplicateTitle = editions.some(item => item.title === book.title && item.id !== book.id);
  const editionName = duplicateTitle ? `${book.title} — ${book.author} — ${book.edition}` : book.title;
  document.title = `${editionName} · Astor Pro`;

  root.replaceChildren();
  const breadcrumb = node('nav', 'breadcrumb');
  breadcrumb.setAttribute('aria-label', 'Breadcrumb');
  breadcrumb.append(link('Library', `${LIBRARY}#catalogue`));
  root.append(breadcrumb);
  const detail = node('article', 'book-detail');
  const art = node('div', 'book-art');
  art.append(cover(book));
  const info = node('div', 'book-bibliography');
  const author=node('p','detail-author');author.append(link(book.author,catalogueHref({author:book.author})));
  const heading = node('div', 'book-heading'), credit = node('div', 'book-credit');
  credit.append(author, node('p', 'detail-edition', book.edition));
  heading.append(node('h1', '', book.title), credit); info.append(heading);

  const actions = node('div', 'dialog-actions');
  const personal = node('div', 'detail-personal-reading');
  const placeLabel = node('p', 'detail-reading-place');
  const notebookLink = link('', `${LIBRARY}?view=notebook&edition=${encodeURIComponent(book.id)}`, 'text-link');
  personal.append(placeLabel, notebookLink);
  const readingLink = link('', readerHref(book), 'solid-button book-reading-link');
  const membership = node('p', 'detail-membership');
  membership.append(book.sample ? 'The opening is free. ' : '', link('Members', JOIN), ' can read the whole book, with every note.');
  let personalReady = false, personalGeneration = 0, resolvedReadiness;
  const savedButton = button('', () => {
    if (!personalReady || resolvedReadiness !== whenAccountReady() || !savedButton.isConnected) return;
    toggleSaved(book.id);
    announce(loadLibrary().saved.includes(book.id) ? 'Book saved.' : 'Book removed from My books.');
  }, 'outline-button');
  function updateReadingState() {
    const state = personalReady && resolvedReadiness === whenAccountReady() ? loadLibrary() : { saved: [], progress: {}, marks: [] };
    const saved = state.saved.includes(book.id);
    const activity = indexLibraryActivity([book], state).get(book.id);
    const section = activity.section;
    const progress = section ? activity.place : null;
    savedButton.disabled = !personalReady || resolvedReadiness !== whenAccountReady();
    const sampleOnly = !progress && book.sample && !isMember();
    readingLink.textContent = progress ? 'Continue reading' : sampleOnly ? 'Read the free sample' : 'Read';
    membership.hidden = isMember();
    readingLink.href = readerHref(book, progress?.sectionId, progress?.unitId);
    readingLink.setAttribute('aria-label', `${readingLink.textContent}: ${editionName}`);
    savedButton.textContent = saved ? 'Saved' : 'Save book';
    savedButton.setAttribute('aria-pressed', String(saved));
    savedButton.setAttribute('aria-label', `${saved ? 'Remove' : 'Save'} ${editionName} ${saved ? 'from' : 'to'} My books`);
    placeLabel.textContent = section ? `You are at ${sectionLabel(section)}.` : activity.place ? 'Your saved place is not in this edition.' : '';
    placeLabel.hidden = !activity.place;
    const count = activity.entryCount;
    notebookLink.textContent = `${count} ${count === 1 ? 'entry' : 'entries'} in your notebook`;
    notebookLink.hidden = !count;
    personal.hidden = !activity.place && !count;
  }
  updateReadingState();
  async function settlePersonalOwner() {
    const generation = ++personalGeneration;
    personalReady = false; updateReadingState();
    let ready; do { ready = whenAccountReady(); await ready; } while (ready !== whenAccountReady());
    if (generation !== personalGeneration || !root.isConnected) return;
    resolvedReadiness = ready; personalReady = true; updateReadingState();
  }
  subscribe((_snapshot, state) => {
    if (state.reason === 'scope') settlePersonalOwner();
    else if (!['settings', 'sync-error'].includes(state.reason)) updateReadingState();
  });
  window.addEventListener('astor:account-change', updateReadingState);
  settlePersonalOwner();
  actions.append(readingLink, savedButton);
  info.append(actions, membership, personal);
  const meta = node('div', 'detail-meta');
  const form=book.form?book.form[0].toUpperCase()+book.form.slice(1):book.kind==='drama'?'Play':book.kind==='poetry'?'Poetry':'Prose';
  meta.append(node('span', '', form), node('span', '', `${book.sectionCount.toLocaleString('en-GB')} ${book.sectionCount === 1 ? 'section' : 'sections'}`), node('span', '', `${book.noteCount.toLocaleString('en-GB')} notes`));
  if (book.href) meta.append(link('Printed edition', book.href));
  info.append(meta);


  const contentsPanel = node('section', 'book-contents');
  const contentsTitle = node('h2', '', 'Contents'); contentsTitle.id = 'book-contents-title';
  contentsPanel.setAttribute('aria-labelledby', contentsTitle.id);
  const contentsBody = node('div'); contentsPanel.append(contentsTitle, contentsBody);
  const contents = mountEditionContents(contentsBody, book, {
    initialState: readEditionContentsLocation(location.href),
    onStateChange(state) { history.replaceState(history.state, '', writeEditionContentsLocation(location.href, state)); },
  });
  history.replaceState(history.state, '', writeEditionContentsLocation(location.href, contents.getState()));
  const restoreContents = () => contents.setState(readEditionContentsLocation(location.href));
  window.addEventListener('popstate', restoreContents);
  detail.append(art, info);
  root.append(detail, contentsPanel);

} catch (error) {
  errorView(root, error, () => { location.href = LIBRARY; });
}

