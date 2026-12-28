import { node, button, link, getCatalogue, errorView } from './ui.js';
import { mountShell, mountFooter } from './shell.js';
import { metadataMatches, parseQuery } from './search-core.js';
import { searchEditionLabel, renderSearchPassages, renderSearchTitles } from './search-results.js';
import { readLibrarySearchLocation, writeLibrarySearchLocation } from './library-search-location.js';
import { subscribe } from './storage.js';
import { whenAccountReady } from './account.js';

const INTRODUCTION = 'Search book text and annotations.';
const root = document.querySelector('#main-content');
const TIMEOUT = 30_000;
let accessSnapshot, resetAccess;
window.addEventListener('astor:account-change', event => {
  const nextAccess = JSON.stringify(event.detail?.entitlement || null);
  if (accessSnapshot !== undefined && accessSnapshot !== nextAccess) resetAccess?.();
  accessSnapshot = nextAccess;
});
mountShell('search'); mountFooter();

try {
  const catalogue = await getCatalogue();
  let state = readLibrarySearchLocation(location.href), worker, requestId = 0, deadline, nextCursor;
  let initializedOwner = false, focusRequest;
  const defaults = () => ({ query: '', scope: 'both', mode: 'phrase', editionKey: '', cursor: null, cursorInvalid: false });
  const signature = value => JSON.stringify([value.query, value.scope, value.mode, value.editionKey]);
  const hasModal = () => [...document.querySelectorAll('dialog[open]')].some(dialog => dialog.matches(':modal'));
  async function stableOwner() {
    let ready; do { ready = whenAccountReady(); await ready; } while (ready !== whenAccountReady());
    initializedOwner = true;
  }
  stableOwner();

  const heading = node('header', 'search-heading');
  heading.append(node('h1', '', 'Search'), node('p', '', INTRODUCTION));
  const form = node('form', 'search-page-form'); form.setAttribute('role', 'search'); form.setAttribute('aria-label', 'Search the editions');
  const queryRow = node('div', 'search-query-row');
  const label = node('label', 'library-search-label', 'Words, title or author');
  const query = node('input'); query.type = 'search'; query.name = 'q'; query.maxLength = 200; query.autocomplete = 'off'; query.id = 'library-page-query';
  query.placeholder = 'Enter words or a phrase'; query.setAttribute('aria-describedby', 'library-page-status'); label.append(query);
  const submit = node('button', 'solid-button', 'Search'); submit.type = 'submit'; queryRow.append(label, submit);
  const filters = node('div', 'library-search-options');
  function selectField(text, accessibleName, entries) {
    const label = node('label', '', text), field = node('select'); field.setAttribute('aria-label', accessibleName);
    for (const [value, label] of entries) field.append(new Option(label, value));
    label.append(field); filters.append(label); return field;
  }
  const scope = selectField('Search', 'Search material', [['both', 'Text & annotations'], ['text', 'Book text'], ['notes', 'Annotations']]);
  const mode = selectField('Match', 'Search matching', [['phrase', 'Words in this order'], ['all', 'All these words']]);
  const edition = selectField('Within', 'Search within edition', [['', 'The whole library'], ...catalogue.map(book => [book.key, searchEditionLabel(book, catalogue)])]);
  const refinements = node('details', 'library-search-refinements'), refinementSummary = node('summary', '', 'Search options');
  refinements.append(refinementSummary, filters); form.append(queryRow, refinements);
  const area = node('section', 'search-page-results'); area.setAttribute('aria-labelledby', 'search-results-heading');
  const resultsHeading = node('h2', 'search-results-heading', 'Results'); resultsHeading.id = 'search-results-heading'; resultsHeading.tabIndex = -1; resultsHeading.hidden = true;
  const status = node('p', 'library-search-status'); status.id = 'library-page-status'; status.setAttribute('role', 'status'); status.setAttribute('aria-atomic', 'true');
  const metadata = node('section', 'library-metadata-results'); metadata.setAttribute('aria-label', 'Matching titles and authors');
  const passages = node('section', 'library-passage-results'); passages.setAttribute('aria-label', 'Matching passages'); passages.setAttribute('aria-busy', 'false');
  const paging = node('nav', 'search-page-paging'); paging.setAttribute('aria-label', 'Search result pages'); paging.hidden = true;
  const previous = button('Previous results', previousPage, 'outline-button');
  const position = node('span', 'search-page-position');
  const next = button('Next results', nextPage, 'outline-button'); paging.append(previous, position, next);
  area.append(resultsHeading, status, metadata, passages, paging); root.replaceChildren(heading, form, area);

  function trail() {
    const value = history.state?.astorLibrarySearch;
    if (!value || value.signature !== signature(state) || !Array.isArray(value.previous)) return [];
    return value.previous.slice(-80).filter(item => item === null || item && Number.isInteger(item.offset) && item.offset >= 0 && item.offset <= 2147483647 && /^[a-f0-9]{16}$/.test(item.revision));
  }
  function address(value, previous = [], { replace = false } = {}) {
    const historyState = history.state && typeof history.state === 'object' ? { ...history.state } : {};
    historyState.astorLibrarySearch = { signature: signature(value), previous: previous.slice(-80) };
    history[replace ? 'replaceState' : 'pushState'](historyState, '', writeLibrarySearchLocation(location.href, value));
    state = readLibrarySearchLocation(location.href);
  }
  function fieldsFromState() {
    for (const option of edition.querySelectorAll('[data-unavailable]')) option.remove();
    if (state.editionKey && !catalogue.some(book => book.key === state.editionKey)) {
      const option = new Option(`Unavailable edition: ${state.editionKey}`, state.editionKey); option.dataset.unavailable = 'true'; edition.append(option);
    }
    query.value = state.query; scope.value = state.scope; mode.value = state.mode; edition.value = state.editionKey;
    updateOptionsSummary();
    document.title = state.query.trim() ? `${state.query.trim()} · Search · Astor Pro` : 'Search the library · Astor Pro';
  }
  function updateOptionsSummary() {
    const count = Number(scope.value !== 'both') + Number(mode.value !== 'phrase') + Number(Boolean(edition.value));
    refinementSummary.textContent = `Search options${count ? ` · ${count} selected` : ''}`;
  }
  function stopAttempt({ terminate = false } = {}) {
    ++requestId; clearTimeout(deadline); deadline = undefined; focusRequest = undefined;
    if (worker) {
      if (terminate) { worker.terminate(); worker = undefined; }
      else worker.postMessage({ type: 'cancel' });
    }
    passages.setAttribute('aria-busy', 'false');
  }
  function clearResults() { metadata.replaceChildren(); passages.replaceChildren(); paging.hidden = true; nextCursor = null; }
  function firstPage() { address({ ...state, cursor: null, cursorInvalid: false }); runSearch({ focus: true }); }
  function showError(message, statusCode, { unavailable = false } = {}) {
    const focus = focusRequest; stopAttempt({ terminate: true }); passages.replaceChildren(); paging.hidden = true;
    resultsHeading.hidden = false;
    status.textContent = message;
    const actions = node('div', 'search-page-error-actions');
    if (!unavailable) actions.append(button('Try search again', () => runSearch({ focus: true }), 'outline-button'));
    if (state.cursor || state.cursorInvalid) actions.append(button('Start search again', firstPage, 'outline-button'));
    if ([401, 402].includes(statusCode)) actions.append(button('Your Astor account', () => {
      const account = document.querySelector('#account-dialog'); if (account && !hasModal()) account.showModal();
    }, 'outline-button'));
    passages.append(actions);
    if (focus && !hasModal() && [focus, document.body].includes(document.activeElement)) resultsHeading.focus({ preventScroll: true });
  }
  function drawMetadata() {
    const books = metadataMatches(catalogue, state.query, state.editionKey);
    if (!books.length) return;
    metadata.append(node('h3', '', 'Titles & authors')); renderSearchTitles(metadata, books, catalogue);
    if (!state.editionKey) metadata.append(link('Browse matching editions →', `/pro/library/?q=${encodeURIComponent(state.query)}#catalogue`, 'search-catalogue-link'));
  }
  function focusResults() {
    const invoker = focusRequest; focusRequest = undefined;
    if (!invoker || hasModal() || ![invoker, document.body].includes(document.activeElement)) return;
    resultsHeading.focus({ preventScroll: true }); resultsHeading.scrollIntoView({ block: 'start', behavior: 'instant' });
  }
  function renderResults(result) {
    clearTimeout(deadline); deadline = undefined;
    passages.setAttribute('aria-busy', 'false'); passages.replaceChildren();
    const count = renderSearchPassages(passages, result.results, catalogue);
    nextCursor = result.nextCursor || null;
    resultsHeading.textContent = 'Results'; resultsHeading.hidden = false;
    status.textContent = count
      ? `${count} matching ${count === 1 ? 'passage' : 'passages'} on this page.${nextCursor ? ' Continue for more results.' : ' You have reached the end of this search.'}`
      : nextCursor ? 'No matching passages in this part of the search. Continue to search further.' : 'No matching passages. Try another phrase or change Search options.';
    if (result.limitedByBudget && nextCursor) status.textContent += ' More of the library remains to be searched.';
    const previousPages = trail();
    previous.textContent = state.cursor && !previousPages.length ? 'First results' : 'Previous results';
    previous.disabled = !state.cursor; next.disabled = !nextCursor;
    position.textContent = state.cursor ? 'Further in this search' : 'Beginning of this search';
    paging.hidden = !state.cursor && !nextCursor;
    focusResults();
  }
  function getWorker() {
    if (worker) return worker;
    const instance = new Worker(new URL('./library-search-page-worker.js', import.meta.url), { type: 'module' }); worker = instance;
    instance.addEventListener('message', event => {
      const result = event.data;
      if (worker !== instance || result.id !== requestId) return;
      if (result.type === 'progress') status.textContent = `Searching the editions… ${result.found} matches found on this page.`;
      if (result.type === 'error') showError(result.message || 'Library search could not finish. Please try again.', result.status);
      if (result.type === 'results') renderResults(result);
    });
    instance.addEventListener('error', event => {
      event.preventDefault(); if (worker !== instance) return;
      if (passages.getAttribute('aria-busy') === 'true') showError('Library search could not start. Please try again.');
      else { instance.terminate(); worker = undefined; }
    });
    return instance;
  }
  function runSearch({ focus = false } = {}) {
    const invoker = focus ? document.activeElement : undefined;
    stopAttempt(); clearResults(); resultsHeading.textContent = 'Results'; resultsHeading.hidden = !state.query.trim();
    const attempt = requestId;
    if (state.editionKey && !catalogue.some(book => book.key === state.editionKey)) {
      showError('This edition is unavailable. Open Search options to choose another.', undefined, { unavailable: true }); return;
    }
    if (state.cursorInvalid) {
      showError('This search address is unavailable. Start the search again to see its first results.', undefined, { unavailable: true }); return;
    }
    if (!state.query.trim()) { status.textContent = ''; return; }
    try { parseQuery(state.query, state.mode); }
    catch (error) { showError(error.message, undefined, { unavailable: true }); return; }
    drawMetadata(); passages.setAttribute('aria-busy', 'true');
    focusRequest = invoker; status.textContent = 'Searching the editions…';
    deadline = setTimeout(() => { if (attempt === requestId) showError('This search is taking too long. Try again, or choose an edition to narrow the search.'); }, TIMEOUT);
    try { getWorker().postMessage({ type: 'search', id: attempt, query: state.query, options: { scope: state.scope, mode: state.mode, editionKey: state.editionKey, cursor: state.cursor } }); }
    catch { showError('Library search could not start. Please try again.'); }
  }
  function submitSearch(event) {
    event?.preventDefault();
    address({ query: query.value, scope: scope.value, mode: mode.value, editionKey: edition.value, cursor: null, cursorInvalid: false });
    fieldsFromState(); runSearch({ focus: event?.type === 'submit' });
  }
  function nextPage() {
    if (!nextCursor || next.disabled) return;
    address({ ...state, cursor: nextCursor, cursorInvalid: false }, [...trail(), state.cursor]);
    runSearch({ focus: true });
  }
  function previousPage() {
    if (!state.cursor || previous.disabled) return;
    const previousPages = trail();
    address({ ...state, cursor: previousPages.pop() || null, cursorInvalid: false }, previousPages);
    runSearch({ focus: true });
  }
  form.addEventListener('submit', submitSearch);
  for (const field of [scope, mode, edition]) field.addEventListener('change', submitSearch);
  query.addEventListener('input', () => {
    stopAttempt(); clearResults(); resultsHeading.textContent = 'Results'; resultsHeading.hidden = !query.value.trim();
    status.textContent = query.value.trim() ? 'Press Search to look for these words.' : '';
  });
  window.addEventListener('popstate', () => { state = readLibrarySearchLocation(location.href); fieldsFromState(); runSearch(); });
  // Delivering results must not move the reader back after they have moved on.
  for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown']) window.addEventListener(type, event => {
    if (event.isTrusted) focusRequest = undefined;
  }, { capture: true, passive: true });
  document.addEventListener('keydown', event => {
    if (!event.defaultPrevented && !event.isComposing && !event.altKey && (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k' && !hasModal()) {
      event.preventDefault(); query.focus();
    }
  });
  function resetOwner() {
    stopAttempt({ terminate: true }); clearResults(); state = defaults(); address(state, [], { replace: true }); fieldsFromState(); refinements.open = false; resultsHeading.textContent = 'Results'; resultsHeading.hidden = true; status.textContent = '';
  }
  subscribe((_records, detail) => {
    if (detail.reason !== 'scope') return;
    if (initializedOwner) resetOwner();
    else { stopAttempt({ terminate: true }); runSearch(); }
  });
  resetAccess = resetOwner;
  window.addEventListener('pagehide', () => stopAttempt({ terminate: true }));
  window.addEventListener('pageshow', event => { if (event.persisted) { state = readLibrarySearchLocation(location.href); fieldsFromState(); runSearch(); } });
  address(state, trail(), { replace: true }); fieldsFromState(); runSearch();
} catch (error) { errorView(root, error, () => location.reload()); }
