import { JOIN, LIBRARY } from './routes.js';
import { sectionLabel } from './section-label.js';
import { getCatalogue, node, link, button, cover, plateBand, collectionPlate, readerHref, catalogueHref, announce, errorView } from './ui.js';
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

  // The band of the website's own book pages: the cover, on its own colour.
  root.replaceChildren(); root.classList.add('al-work');
  const band = plateBand(node('header', 'al-work-hero has-cover'), book);
  document.body.classList.add('has-band'); if (book.plate?.tone) { const bar = document.querySelector('#platform-header'); plateBand(bar, book); }
  const inner = node('div', 'al-wrap al-work-hero-text');
  const breadcrumb = node('nav', 'book-breadcrumb'); breadcrumb.setAttribute('aria-label', 'Breadcrumb');
  breadcrumb.append(link('Library', LIBRARY));
  const collection = (book.collections || []).find(name => collectionPlate(name));
  if (collection) { const mark = node('span', '', '/'); mark.setAttribute('aria-hidden', 'true'); breadcrumb.append(mark, link(collection, catalogueHref({ collection }))); }
  const grid = node('div', 'al-work-hero-grid'), info = node('div', 'al-work-hero-title');
  const author = node('p', 'al-work-author'); author.append(link(book.author, catalogueHref({ author: book.author })));
  const heading = node('h1', book.title.length > 30 ? 'is-longer' : book.title.length > 16 ? 'is-long' : '', book.title);
  const form = book.form ? book.form[0].toUpperCase() + book.form.slice(1) : book.kind === 'drama' ? 'Play' : book.kind === 'poetry' ? 'Poetry' : 'Prose';
  const facts = node('p', 'al-work-facts', [form, `${book.noteCount.toLocaleString('en-GB')} notes`, book.edition].filter(Boolean).join(' · '));
  info.append(author, heading, facts);
  const picture = node('figure', 'al-work-hero-cover'); picture.append(cover(book, '', { large: true }));
  grid.append(info, picture); inner.append(breadcrumb, grid); band.append(inner);

  const actions = node('div', 'al-work-actions');
  const personal = node('div', 'detail-personal-reading');
  const placeLabel = node('p', 'detail-reading-place');
  const notebookLink = link('', `${LIBRARY}?view=notebook&edition=${encodeURIComponent(book.id)}`);
  personal.append(placeLabel, notebookLink);
  const readingLink = link('', readerHref(book), 'al-button book-reading-link');
  const membership = node('p', 'detail-membership');
  membership.append(book.sample ? 'The opening is free. ' : '', link('Members', JOIN), ' can read the whole book, with all its notes.');
  let personalReady = false, personalGeneration = 0, resolvedReadiness;
  const savedButton = button('', () => {
    if (!personalReady || resolvedReadiness !== whenAccountReady() || !savedButton.isConnected) return;
    toggleSaved(book.id);
    announce(loadLibrary().saved.includes(book.id) ? 'Book saved.' : 'Book removed from My books.');
  }, 'al-button is-quiet');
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
    savedButton.textContent = saved ? 'Saved' : 'Save';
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

  const contentsPanel = node('section', 'al-section book-contents'), wrap = node('div', 'al-wrap');
  const contentsTitle = node('h2', '', 'Contents'); contentsTitle.id = 'book-contents-title';
  contentsPanel.setAttribute('aria-labelledby', contentsTitle.id);
  const contentsBody = node('div'); wrap.append(contentsTitle, contentsBody); contentsPanel.append(wrap);
  const contents = mountEditionContents(contentsBody, book, {
    initialState: readEditionContentsLocation(location.href),
    onStateChange(state) { history.replaceState(history.state, '', writeEditionContentsLocation(location.href, state)); },
  });
  history.replaceState(history.state, '', writeEditionContentsLocation(location.href, contents.getState()));
  const restoreContents = () => contents.setState(readEditionContentsLocation(location.href));
  window.addEventListener('popstate', restoreContents);
  root.append(band, contentsPanel);
  if (book.href) root.append(elsewhere(book));

  /** The same book on the rest of the site: in print, and in the free study guides. */
  function elsewhere(book) {
    const section = node('section', 'al-section is-tint book-elsewhere'), wrap = node('div', 'al-wrap'), title = node('h2', '', 'Also on Astor Library');
    title.id = 'book-elsewhere-title'; section.setAttribute('aria-labelledby', title.id);
    const list = node('ul', 'al-link-rows'), row = (name, detail, href) => { const item = node('li'), target = link('', href); target.append(node('strong', '', name), node('span', '', detail)); item.append(target); list.append(item); };
    row('The printed edition', 'Formats, prices and where to buy it', `${book.href}#buy`);
    if (book.plate?.guide) row('Study guide', 'What happens, characters, quotations and themes', book.plate.guide);
    wrap.append(title, list); section.append(wrap); return section;
  }
} catch (error) {
  errorView(root, error, () => { location.href = LIBRARY; });
}

