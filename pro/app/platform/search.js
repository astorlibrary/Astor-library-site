import { node, button, link } from './ui.js';
import { searchEditionLabel, renderSearchPassages, renderSearchTitles } from './search-results.js';
import { writeLibrarySearchLocation } from './library-search-location.js';
import { metadataMatches } from './search-core.js';
import { subscribe } from './storage.js';

const INTRODUCTION = 'Search book text and annotations.';
const SEARCH_TIMEOUT = 30_000;

export function initLibrarySearch({ catalogue, trigger, initialAccessSnapshot }) {
  let worker, id = 0, timer, deadline, invoker, destroyed = false, accessSnapshot = initialAccessSnapshot;
  const optionLabel = book => searchEditionLabel(book, catalogue);

  const dialog = node('dialog', 'library-search-dialog');
  dialog.id = 'library-search';
  dialog.setAttribute('aria-labelledby', 'library-search-title');
  const heading = node('div', 'dialog-heading'), title = node('h2', '', 'Search the library');
  title.id = 'library-search-title';
  const close = button('×', () => closeSearch(), 'dialog-close');
  close.setAttribute('aria-label', 'Close library search');
  heading.append(title, close);
  const label = node('label', 'library-search-label', 'Words, title or author'), query = node('input');
  query.type = 'search'; query.maxLength = 200; query.placeholder = 'Enter words or a phrase'; query.autocomplete = 'off';
  query.setAttribute('aria-describedby', 'library-search-status');
  label.append(query);
  const filters = node('div', 'library-search-options');
  const scopeLabel = node('label', '', 'Search '), scope = node('select');
  scope.setAttribute('aria-label', 'Search material');
  for (const [value, text] of [['both', 'Text & annotations'], ['text', 'Book text'], ['notes', 'Annotations']]) scope.append(new Option(text, value));
  scopeLabel.append(scope);
  const modeLabel = node('label', '', 'Match '), mode = node('select');
  mode.setAttribute('aria-label', 'Search matching');
  for (const [value, text] of [['phrase', 'Words in this order'], ['all', 'All these words']]) mode.append(new Option(text, value));
  modeLabel.append(mode);
  const editionLabel = node('label', '', 'Within '), edition = node('select');
  edition.setAttribute('aria-label', 'Search within edition'); edition.append(new Option('The whole library', ''));
  for (const book of catalogue) edition.append(new Option(optionLabel(book), book.key));
  editionLabel.append(edition); filters.append(scopeLabel, modeLabel, editionLabel);
  const refinements = node('details', 'library-search-refinements'), refinementSummary = node('summary', '', 'Search options');
  refinements.append(refinementSummary, filters);
  const status = node('p', 'library-search-status', INTRODUCTION);
  status.id = 'library-search-status'; status.setAttribute('role', 'status'); status.setAttribute('aria-atomic', 'true');
  const matches = node('section', 'library-metadata-results'), passages = node('section', 'library-passage-results');
  matches.setAttribute('aria-label', 'Matching titles and authors'); passages.setAttribute('aria-label', 'Matching passages');
  const fullResults = link('Open search page →', '/pro/search/', 'library-full-results-link');
  function updateOptionsSummary() {
    const count = Number(scope.value !== 'both') + Number(mode.value !== 'phrase') + Number(Boolean(edition.value));
    refinementSummary.textContent = `Search options${count ? ` · ${count} selected` : ''}`;
  }
  function updateFullLink() {
    updateOptionsSummary();
    fullResults.href = writeLibrarySearchLocation(new URL('/pro/search/', location.href).href, { query: query.value, scope: scope.value, mode: mode.value, editionKey: edition.value });
    const label = query.value.trim() ? 'Open search results' : 'Open search page';
    fullResults.textContent = `${label} →`; fullResults.setAttribute('aria-label', label);
  }
  updateFullLink();
  dialog.append(heading, label, refinements, fullResults, status, matches, passages); document.body.append(dialog);
  trigger?.setAttribute('aria-controls', dialog.id);
  trigger?.setAttribute('aria-expanded', 'false');

  function clearResults() {
    matches.replaceChildren(); passages.replaceChildren(); passages.setAttribute('aria-busy', 'false');
  }
  function stopAttempt({ terminate = false } = {}) {
    clearTimeout(timer); clearTimeout(deadline); timer = deadline = undefined; id++;
    if (worker) {
      if (terminate) { worker.terminate(); worker = undefined; }
      else worker.postMessage({ type: 'cancel' });
    }
    passages.setAttribute('aria-busy', 'false');
  }
  function showError(message, statusCode) {
    stopAttempt({ terminate: true });
    passages.replaceChildren(); status.textContent = message;
    passages.append(button('Try search again', search, 'outline-button'));
    if ([401, 402].includes(statusCode)) {
      const account = document.querySelector('#account-dialog');
      if (account) passages.append(button('Your Astor account', () => {
        closeSearch({ returnFocus: false });
        if (!account.open) account.showModal();
      }, 'outline-button'));
    }
  }
  function renderResults(result) {
    clearTimeout(deadline); deadline = undefined;
    passages.setAttribute('aria-busy', 'false'); passages.replaceChildren();
    status.textContent = result.results.length
      ? `${result.results.length}${result.limited ? '+' : ''} matching ${result.results.length === 1 && !result.limited ? 'passage' : 'passages'}${result.limited ? ' · refine the words or choose an edition to narrow the search.' : '.'}`
      : 'No matching passages. Try another phrase or change Search options.';
    if (result.limitedByBudget) status.textContent = 'This search matches many individual words. Add a distinctive word or choose an edition to complete a more precise search.';
    renderSearchPassages(passages, result.results, catalogue, { heading: true });
  }

  function getWorker() {
    if (worker) return worker;
    const instance = new Worker(new URL('./search-worker.js', import.meta.url), { type: 'module' });
    worker = instance;
    instance.addEventListener('message', event => {
      const result = event.data;
      if (destroyed || !dialog.open || worker !== instance || result.id !== id) return;
      if (result.type === 'progress') { status.textContent = `Searching passages… ${result.found} matches found.`; return; }
      if (result.type === 'error') { showError(result.message || 'The library search could not be reached. Please try again.', result.status); return; }
      if (result.type === 'results') renderResults(result);
    });
    instance.addEventListener('error', event => {
      event.preventDefault();
      if (destroyed || worker !== instance) return;
      if (dialog.open) showError('Library search could not start. Please try again.');
      else { instance.terminate(); worker = undefined; }
    });
    return instance;
  }
  function search() {
    stopAttempt(); clearResults(); updateFullLink();
    if (destroyed || !dialog.open) return;
    const value = query.value.trim();
    if (!value) { status.textContent = INTRODUCTION; return; }
    const books = metadataMatches(catalogue, value, edition.value);
    if (books.length) {
      matches.append(node('h3', '', 'Titles & authors'));
      renderSearchTitles(matches, books, catalogue);
    }
    status.textContent = 'Searching passages…'; passages.setAttribute('aria-busy', 'true');
    const attempt = id;
    deadline = setTimeout(() => {
      if (attempt === id && dialog.open) showError('This search is taking too long. Try again, or choose an edition to narrow the search.');
    }, SEARCH_TIMEOUT);
    try { getWorker().postMessage({ type: 'search', id, query: value, options: { scope: scope.value, mode: mode.value, editionKey: edition.value } }); }
    catch { showError('Library search could not start. Please try again.'); }
  }
  function anotherModalIsOpen() {
    return [...document.querySelectorAll('dialog[open]')].some(other => other !== dialog && other.matches(':modal'));
  }
  function closeSearch({ returnFocus = true } = {}) {
    const previous = invoker; invoker = undefined;
    stopAttempt(); clearResults(); status.textContent = INTRODUCTION; trigger?.setAttribute('aria-expanded', 'false');
    if (dialog.open) dialog.close();
    if (returnFocus && !anotherModalIsOpen()) {
      const target = previous?.isConnected ? previous : trigger?.isConnected ? trigger : undefined;
      target?.focus({ preventScroll: true });
    }
  }
  function open() {
    if (destroyed || anotherModalIsOpen()) return;
    if (!dialog.open) {
      invoker = document.activeElement;
      dialog.showModal(); trigger?.setAttribute('aria-expanded', 'true');
      search();
    }
    query.focus();
  }
  const keydown = event => {
    if (!event.defaultPrevented && !event.isComposing && !event.altKey && (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k' && !anotherModalIsOpen()) {
      event.preventDefault(); open();
    }
  };
  trigger?.addEventListener('click', open); document.addEventListener('keydown', keydown);
  query.addEventListener('input', () => {
    updateFullLink(); stopAttempt(); clearResults();
    status.textContent = query.value.trim() ? 'Searching passages…' : INTRODUCTION;
    if (query.value.trim()) timer = setTimeout(search, 220);
  });
  query.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.isComposing) { event.preventDefault(); search(); }
    if (event.key === 'Escape' && !event.isComposing) { event.preventDefault(); event.stopPropagation(); closeSearch(); }
  });
  for (const field of [scope, mode, edition]) field.addEventListener('change', search);
  dialog.addEventListener('cancel', event => { event.preventDefault(); closeSearch(); });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) closeSearch();
  });
  dialog.addEventListener('close', () => {
    // Native close events are queued. A previous close must not clear a search
    // that was reopened before that event arrived.
    if (!dialog.open && invoker) closeSearch();
  });
  const reset = () => {
    stopAttempt({ terminate: true }); invoker = undefined;
    query.value = ''; scope.value = 'both'; mode.value = 'phrase'; edition.value = '';
    refinements.open = false;
    clearResults(); status.textContent = INTRODUCTION; updateFullLink();
    closeSearch({ returnFocus: false });
  };
  const unsubscribe = subscribe((_records, state) => {
    if (state.reason === 'scope') { reset(); accessSnapshot = undefined; }
  });
  const accountChanged = event => {
    const nextAccess = JSON.stringify(event.detail?.entitlement || null);
    if (accessSnapshot !== undefined && nextAccess !== accessSnapshot) reset();
    accessSnapshot = nextAccess;
  };
  window.addEventListener('astor:account-change', accountChanged);
  return { open, destroy() {
    destroyed = true; stopAttempt({ terminate: true }); dialog.remove();
    unsubscribe(); trigger?.setAttribute('aria-expanded', 'false'); trigger?.removeAttribute('aria-controls'); trigger?.removeEventListener('click', open);
    document.removeEventListener('keydown', keydown); window.removeEventListener('astor:account-change', accountChanged);
  } };
}
