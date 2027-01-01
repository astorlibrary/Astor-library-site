import { node, button, link, getCatalogue, errorView } from './ui.js';
import { mountShell, mountFooter } from './shell.js';
import { metadataMatches, parseQuery } from './search-core.js';
import { searchEditionLabel, renderSearchPassages, renderSearchTitles } from './search-results.js';
import { readLibrarySearchLocation, writeLibrarySearchLocation } from './library-search-location.js';
import { subscribe } from './storage.js';
import { whenAccountReady } from './account.js';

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

  root.className = 'search-main al-hub al-hub-catalogue';
  const band = node('header', 'al-hub-head pro-head'), inner = node('div', 'al-hub-head-inner');
  inner.append(node('h1', '', 'Search inside the books')); band.append(inner);
  const form = node('form', 'search-page-form catalog-tools'); form.setAttribute('role', 'search'); form.setAttribute('aria-label', 'Search inside the books');
  const queryRow = node('div', 'search-query-row');
  const label = node('label', 'catalogue-search'); label.append(node('span', 'al-sr', 'Words, title or author'));
  const query = node('input'); query.type = 'search'; query.name = 'q'; query.maxLength = 200; query.autocomplete = 'off'; query.id = 'library-page-query';
  query.placeholder = 'A word, a phrase, a title or an author'; query.setAttribute('aria-describedby', 'library-page-status'); label.append(query);
  const submit = node('button', 'al-button', 'Search'); submit.type = 'submit'; queryRow.append(label, submit);
  const filters = node('div', 'catalogue-refinement-fields');
  function selectField(accessibleName, entries) {
    const group = node('span', 'pro-choice'), field = node('select'); field.setAttribute('aria-label', accessibleName);
    for (const [value, label] of entries) field.append(new Option(label, value));
    group.append(field); filters.append(group); return field;
  }
  const scope = selectField('Search material', [['both', 'Text and notes'], ['text', 'Text only'], ['notes', 'Notes only']]);
  const mode = selectField('Search matching', [['phrase', 'Words in this order'], ['all', 'All these words, in any order']]);
  const edition = selectField('Search within edition', [['', 'Every book'], ...catalogue.map(book => [book.key, searchEditionLabel(book, catalogue)])]);
  const refinements = node('details', 'library-search-refinements catalogue-refinements'), refinementSummary = node('summary', 'catalog-filter', 'Filters');
  const narrow = matchMedia('(max-width: 720px)'); refinements.open = !narrow.matches; narrow.addEventListener('change', () => { refinements.open = !narrow.matches; });
  refinements.append(refinementSummary, filters); form.append(queryRow, refinements); band.append(form);
  const area = node('section', 'search-page-results'); area.setAttribute('aria-labelledby', 'search-results-heading');
  const resultsHeading = node('h2', 'search-results-heading', 'Results'); resultsHeading.id = 'search-results-heading'; resultsHeading.tabIndex = -1; resultsHeading.hidden = true;
  const status = node('p', 'library-search-status'); status.id = 'library-page-status'; status.setAttribute('role', 'status'); status.setAttribute('aria-atomic', 'true');
  const metadata = node('section', 'library-metadata-results'); metadata.setAttribute('aria-label', 'Matching books');
  const passages = node('section', 'library-passage-results'); passages.setAttribute('aria-label', 'Matching passages'); passages.setAttribute('aria-busy', 'false');
  const paging = node('nav', 'search-page-paging'); paging.setAttribute('aria-label', 'Search result pages'); paging.hidden = true;
  const previous = button('Previous results', previousPage, 'al-button is-quiet');
  const position = node('span', 'search-page-position');
  const next = button('Next results', nextPage, 'al-button is-quiet'); paging.append(previous, position, next);
  area.append(resultsHeading, status, metadata, passages, paging); root.replaceChildren(band, area);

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
    refinementSummary.textContent = `Filters${count ? ` (${count})` : ''}`;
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
    if (!unavailable) actions.append(button('Try search again', () => runSearch({ focus: true }), 'al-button is-quiet'));
    if (state.cursor || state.cursorInvalid) actions.append(button('Start search again', firstPage, 'al-button is-quiet'));
    if ([401, 402].includes(statusCode)) actions.append(button('Your Astor account', () => {
      const account = document.querySelector('#account-dialog'); if (account && !hasModal()) account.showModal();
    }, 'al-button is-quiet'));
    passages.append(actions);
    if (focus && !hasModal() && [focus, document.body].includes(document.activeElement)) resultsHeading.focus({ preventScroll: true });
  }
  function drawMetadata() {
    const books = metadataMatches(catalogue, state.query, state.editionKey);
    if (!books.length) return;
    metadata.append(node('h2', '', 'Books')); renderSearchTitles(metadata, books, catalogue);
    if (!state.editionKey) metadata.append(link('See them in the library', `/pro/library/?q=${encodeURIComponent(state.query)}#catalogue`, 'al-arrow search-catalogue-link'));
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
    resultsHeading.textContent = 'In the text and notes'; resultsHeading.hidden = false;
    status.textContent = count
      ? `${count} ${count === 1 ? 'passage' : 'passages'}${nextCursor ? ' so far' : ''}`
      : nextCursor ? 'No matching passages in this part of the search. Continue to search further.' : 'No matching passages. Try another phrase, or fewer words.';
    if (result.limitedByBudget && nextCursor) status.textContent += ' More of the library remains to be searched.';
    const previousPages = trail();
    previous.textContent = state.cursor && !previousPages.length ? 'First results' : 'Previous results';
    previous.disabled = !state.cursor; next.disabled = !nextCursor;
    position.textContent = '';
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
      showError('This edition is unavailable. Choose another book.', undefined, { unavailable: true }); return;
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
