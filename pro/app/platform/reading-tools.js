import { sectionLabel } from './section-label.js';
import { textUnits } from '../reader/model.js';
import { el } from '../reader/render.js';
import { sizes } from '../reader/preferences.js';
import { currentReadingAnchor, createReadingNavigation } from './reading-position.js';
import { loadLibrary, toggleSaved, saveProgress, addMark, setSettings, subscribe, getStorageStatus } from './storage.js';
import { openPersonalNoteEditor } from './note-editor.js';
import { createPassageCitation } from './passage-citation.js';
import { openPassageCopy } from './passage-copy.js';
import { openMarkRemoval, openRemovedRecords } from './removed-records.js';
import { queryNotebook } from './notebook-query.js';
import { mountReadingAppearance, normaliseReadingAppearance } from './reading-appearance.js';
const settledIdentity = Promise.resolve();

/** A position is valid only against the unchanged edition text, never a fuzzy match. */
export function resolveMark(edition, mark) {
  if (mark.editionId !== edition.id) return null;
  const sectionIndex = edition.sections.findIndex(section => section.id === mark.sectionId);
  if (sectionIndex < 0) return null;
  const section = edition.sections[sectionIndex];
  const unit = textUnits(section).find(item => item.id === mark.unitId);
  if (!unit || !Number.isInteger(mark.start) || !Number.isInteger(mark.end) || mark.start < 0 || mark.end > unit.text.length || mark.end <= mark.start || unit.text.slice(mark.start, mark.end) !== mark.quote) return null;
  return { section, sectionIndex, unit };
}

/** Locate UTF-16 offsets across inline annotation links and emphasis without rewriting DOM. */
export function rangeForOffsets(root, start, end) {
  if (!root || start < 0 || end <= start || end > root.textContent.length) return null;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  let offset = 0, began = false, text;
  while ((text = walker.nextNode())) {
    const limit = offset + text.data.length;
    if (!began && start < limit) { range.setStart(text, start - offset); began = true; }
    if (began && end <= limit) { range.setEnd(text, end - offset); return range; }
    offset = limit;
  }
  return null;
}

/** Reading controls are available while personal identity is still loading. */
export function prepareReadingTools(root) {
  let tools = root.querySelector('.personal-reading-tools');
  if (!tools) {
    tools = el('div', 'personal-reading-tools'); tools.hidden = true;
    tools.setAttribute('role', 'group'); tools.setAttribute('aria-label', 'Your reading tools');
    tools.append(el('div', 'personal-tools-inner'));
    // One bar where there is room; on a narrow screen a second row, which
    // scrolls away with the page.
    const wide = matchMedia('(min-width: 1101px)');
    const place = () => {
      const focused = tools.contains(document.activeElement) ? document.activeElement : null;
      if (wide.matches) root.querySelector('.toolbar-inner').append(tools); else root.querySelector('.reader-toolbar').after(tools);
      focused?.focus({ preventScroll: true });
    };
    wide.addEventListener('change', place); place();
  }
  return { tools, toolsInner: tools.querySelector('.personal-tools-inner') };
}

export function initReadingTools({ edition, reader, navigation: sourceNavigation, layout, bookKey, whenAccountReady = () => settledIdentity, preserveInitialPosition = false, initialAnchor = null }) {
  if (!reader?.root) throw new Error('Reading tools need a mounted reader.');
  const root = reader.root;
  const readingText = root.querySelector('#reading-text');
  const abort = new AbortController();
  const listen = (target, type, fn, options = {}) => target.addEventListener(type, fn, { ...options, signal: abort.signal });
  let pending = [], selectedUnit = null, noteEditor = null, copyController = null, recoveryController = null, scrollTimer, lastProgress = '', statusTimer;
  let identityReady = true, readingInteraction = true, scopeGeneration = 0, navigation;
  const { tools, toolsInner } = prepareReadingTools(root);
  function button(label, action, className = '') {
    const node = el('button', className, label); node.type = 'button'; node.dataset.personalAction = action; return node;
  }
  const shelfButton = button('Save', 'save');
  const bookmarkButton = button('Bookmark', 'bookmark'); bookmarkButton.setAttribute('aria-label', 'Bookmark place');
  const notebookButton = button('Notebook', 'notebook'); notebookButton.setAttribute('aria-haspopup', 'dialog');
  const appearanceButton = button('Settings', 'appearance', 'reader-settings-trigger'); appearanceButton.setAttribute('aria-label', 'Reading settings'); appearanceButton.setAttribute('aria-haspopup', 'dialog');
  toolsInner.prepend(shelfButton, bookmarkButton, notebookButton);
  root.querySelector('.toolbar-inner').append(appearanceButton);
  tools.hidden = false;
  const live = el('p', 'personal-tools-status'); live.setAttribute('role', 'status'); live.setAttribute('aria-live', 'polite'); root.append(live); live.hidden = true;
  function announce(message, persistent = false) {
    clearTimeout(statusTimer);
    const show = () => { live.textContent = message; live.hidden = false; };
    if (layout) layout.preserve(show); else show();
    if (!persistent) statusTimer = setTimeout(() => {
      if (live.hidden) return;
      const hide = () => { live.hidden = true; };
      if (layout) layout.preserve(hide); else hide();
    }, 5500);
  }
  function dialog(title, className) {
    const node = el('dialog', `personal-dialog ${className}`);
    const titleId = `personal-${className}-title`;
    node.setAttribute('aria-labelledby', titleId);
    const header = el('div', 'dialog-heading');
    const heading = el('h2', '', title); heading.id = titleId;
    const close = button('×', 'close'); close.setAttribute('aria-label', `Close ${title.toLowerCase()}`);
    header.append(heading, close); node.append(header); root.append(node);
    listen(close, 'click', () => node.close());
    listen(node, 'click', event => {
      if (event.target === node) { const rect = node.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) node.close(); }
    });
    return node;
  }
  const notebook = dialog('Your notebook', 'notebook-dialog');
  const notebookFilters = { query: '', section: 'all', kind: 'all', color: 'all', sort: 'recent', page: 0 };
  const notebookControls = el('div', 'personal-notebook-controls');
  const searchLabel = el('label', 'personal-notebook-search', 'Find in your saved passages');
  const notebookSearch = el('input'); notebookSearch.type = 'search'; notebookSearch.maxLength = 200; notebookSearch.autocomplete = 'off'; notebookSearch.placeholder = 'Words from a passage or your notes'; searchLabel.append(notebookSearch); notebookControls.append(searchLabel);
  const notebookFacets = el('div', 'personal-notebook-facets');
  const notebookFields = new Map();
  function notebookFilter(label, name, values) {
    const group = el('label', '', label), select = el('select'); select.setAttribute('aria-label', `Filter saved passages by ${label.toLowerCase()}`);
    for (const [value, title] of values) { const option = el('option', '', title); option.value = value; select.append(option); }
    notebookFields.set(name, select); group.append(select); notebookFacets.append(group);
    listen(select, 'change', () => { notebookFilters[name] = select.value; notebookFilters.page = 0; renderNotebook(); notebook.scrollTop = 0; });
    return select;
  }
  notebookFilter('Section', 'section', [['all', 'All sections'], ...edition.sections.map(section => [section.id, sectionLabel(section)])]);
  notebookFilter('Entry', 'kind', [['all', 'All entries'], ['notes', 'With my notes'], ['highlight', 'Highlights'], ['bookmark', 'Bookmarks']]);
  notebookFilter('Colour', 'color', [['all', 'All colours'], ['gold', 'Gold highlights'], ['sage', 'Sage highlights'], ['rose', 'Rose highlights']]);
  const notebookSort = notebookFilter('Order', 'sort', [['recent', 'Newest first'], ['oldest', 'Oldest first'], ['updated', 'Recently edited'], ['source', 'Reading order']]); notebookSort.setAttribute('aria-label', 'Arrange saved passages');
  notebookControls.append(notebookFacets);
  const notebookCount = el('p', 'personal-notebook-count'); notebookCount.setAttribute('role', 'status');
  const notebookList = el('div', 'personal-notebook-list'); notebookList.id = 'personal-notebook-entries';
  const notebookPaging = el('div', 'personal-notebook-paging');
  const previousEntries = button('Previous entries', 'previous-entries'), nextEntries = button('Next entries', 'next-entries');
  previousEntries.setAttribute('aria-controls', notebookList.id); nextEntries.setAttribute('aria-controls', notebookList.id); notebookPaging.append(previousEntries, nextEntries);
  const fullNotebook = el('a', 'personal-full-notebook', 'All your notebooks'); fullNotebook.href = `/pro/library/?view=notebook&edition=${encodeURIComponent(edition.id)}`;
  notebook.append(notebookControls, notebookCount, notebookList, notebookPaging, fullNotebook);
  listen(notebookSearch, 'input', () => { notebookFilters.query = notebookSearch.value; notebookFilters.page = 0; renderNotebook(); });
  let editionMarks = [], notebookDirty = true, marksSignature = '', hasMarkState = false;
  const sourceOrder = new Map(), sourceSections = new Map();
  for (const [sectionIndex, section] of edition.sections.entries()) {
    const units = textUnits(section); sourceSections.set(section.id, { section, sectionIndex, units: new Map(units.map(unit => [unit.id, unit])) });
    for (const [index, unit] of units.entries()) sourceOrder.set(unit.id, index);
  }
  function resolveSavedMark(mark) {
    const source = sourceSections.get(mark.sectionId), unit = source?.units.get(mark.unitId);
    return mark.editionId === edition.id && unit && Number.isInteger(mark.start) && Number.isInteger(mark.end) && mark.start >= 0 && mark.end > mark.start && mark.end <= unit.text.length && unit.text.slice(mark.start, mark.end) === mark.quote ? { section: source.section, sectionIndex: source.sectionIndex, unit } : null;
  }
  const removedButton=button('Recently removed','recently-removed');removedButton.setAttribute('aria-haspopup','dialog');notebook.append(removedButton);
  const notebookStatus = el('p', 'personal-storage-status'); notebook.append(notebookStatus);
  const appearance = dialog('Reading settings', 'appearance-dialog');
  const readingControls = root.querySelector('.reading-controls');
  const controlsSlot = document.createComment('Original reader controls'); readingControls.before(controlsSlot);
  const sizeLabel = el('span', 'reading-setting-label', 'Text size'); readingControls.querySelector('.type-controls').prepend(sizeLabel);
  const coreSettings = el('section', 'reading-core-settings'); coreSettings.setAttribute('aria-label', 'Text and annotations');
  coreSettings.append(readingControls); appearance.append(coreSettings);
  const appearanceControls = mountReadingAppearance({ root, dialog: appearance, onChange: patch => {
    if (identityReady && appearance.open && appearance.isConnected) setSettings(patch);
  } });
  let appearanceValue = null, appearanceSession = null;
  function openAppearance() {
    if (appearance.open || document.querySelector('dialog:modal')) return;
    appearanceSession = { viewport: layout?.captureSnapshot(), sectionId: reader.section.id, generation: scopeGeneration };
    appearance.showModal();
  }
  listen(appearance, 'close', () => {
    // A queued close event must not consume a newly opened settings session.
    if (appearance.open) return;
    const session = appearanceSession; appearanceSession = null;
    if (!session || session.generation !== scopeGeneration || !identityReady || reader.section.id !== session.sectionId || document.querySelector('dialog:modal')) return;
    if (session.viewport) layout?.restoreSnapshot(session.viewport);
  });
  for (const type of ['astor:source-navigation', 'astor:source-restored']) listen(root, type, () => { appearanceSession = null; });
  for (const type of ['popstate', 'hashchange']) listen(window, type, () => { appearanceSession = null; });
  const originalGoToStart = reader.goToStart;
  function goToStart() {
    if (!appearanceValue?.reduceMotion) return originalGoToStart.call(reader);
    const target = root.querySelector('#section-heading'); target?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
  reader.goToStart = goToStart;
  const selectionBar = el('div', 'personal-selection-toolbar'); selectionBar.setAttribute('role', 'toolbar'); selectionBar.setAttribute('aria-label', 'Selected passage'); selectionBar.hidden = true;
  selectionBar.append(button('Highlight', 'highlight'), button('Add note', 'selection-note'), button('Copy with reference', 'copy-selection'), button('Dismiss', 'dismiss-selection'));
  for (const control of selectionBar.querySelectorAll('[data-personal-action="selection-note"],[data-personal-action="copy-selection"]')) control.setAttribute('aria-haspopup', 'dialog');
  root.append(selectionBar);
  const keyboardHint = el('p', 'sr-only', 'Select a passage to highlight it. Press Alt Shift H to save the selected passage.');
  readingText.setAttribute('aria-describedby', 'personal-selection-help'); keyboardHint.id = 'personal-selection-help'; root.append(keyboardHint);

  const units = () => textUnits(reader.section).filter(unit => readingText.querySelector(`[id="${unit.id}"]`));
  function unitRoot(unit) { const node = document.getElementById(unit.id); return node?.querySelector('.words') || node; }
  function savePosition(unit) {
    if (!identityReady || !readingInteraction || navigation?.restoring || layout?.preserving) return;
    const value = { sectionId: reader.section.id, sectionIndex: reader.sectionIndex, sectionCount: edition.sections.length, ...(unit ? { unitId: unit.id } : {}) };
    if (unit && !textUnits(reader.section).some(item => item.id === unit.id)) return;
    const signature = `${getStorageStatus().scope}/${value.sectionId}/${value.unitId || ''}`;
    if (signature !== lastProgress) { lastProgress = signature; saveProgress(edition.id, value); }
  }
  function visibleUnit() {
    const anchor = currentReadingAnchor(reader);
    return anchor && units().find(unit => unit.id === anchor.unitId);
  }
  function rememberPosition() {
    if (!identityReady || !readingInteraction || navigation?.restoring || layout?.preserving || document.querySelector('dialog:modal')) return;
    const anchor = currentReadingAnchor(reader);
    const unit = anchor && units().find(item => item.id === anchor.unitId);
    if (unit && navigation?.remember(anchor) !== false) { selectedUnit = unit; savePosition(unit); }
  }
  function captureSelection({ preserveToolbarFocus = false } = {}) {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || !selection.rangeCount) {
      if (preserveToolbarFocus && selectionBar.contains(document.activeElement) && pending.length) return;
      pending = []; selectionBar.hidden = true; return;
    }
    const selected = selection.getRangeAt(0);
    if (!readingText.contains(selected.commonAncestorContainer)) { pending = []; selectionBar.hidden = true; return; }
    const records = [];
    for (const unit of units()) {
      const node = unitRoot(unit);
      if (!node || !selected.intersectsNode(node)) continue;
      const range = selected.cloneRange();
      const full = document.createRange(); full.selectNodeContents(node);
      if (range.compareBoundaryPoints(Range.START_TO_START, full) < 0) range.setStart(full.startContainer, full.startOffset);
      if (range.compareBoundaryPoints(Range.END_TO_END, full) > 0) range.setEnd(full.endContainer, full.endOffset);
      const prefix = full.cloneRange(); prefix.setEnd(range.startContainer, range.startOffset);
      const start = prefix.toString().length, end = start + range.toString().length;
      const quote = unit.text.slice(start, end);
      if (quote.trim() && quote === range.toString()) records.push({ editionId: edition.id, sectionId: reader.section.id, unitId: unit.id, start, end, quote });
    }
    pending = records;
    selectionBar.hidden = !records.length;
  }
  function clearSelection() { pending = []; selectionBar.hidden = true; window.getSelection()?.removeAllRanges(); }
  function saveSelection(withNote = false) {
    if (!identityReady) { announce('Your reading library is still connecting. Please try again in a moment.'); return; }
    if (!pending.length) { captureSelection(); if (!pending.length) { announce('Select a passage in the reading text first.'); return; } }
    const records = [...pending]; clearSelection();
    const created = records.map(record => addMark(record));
    announce(`${created.length === 1 ? 'Passage' : `${created.length} passages`} saved to your notebook.`);
    if (withNote) editNote(created[0]);
  }
  function returnToEntry(mark, action = 'edit-note') {
    if (notebook.open) {
      const target = [...notebookList.querySelectorAll('[data-mark-id]')].find(node => node.dataset.markId === mark.id && node.dataset.personalAction === action);
      ((target && !target.disabled ? target : null) || notebookList.querySelector('button:not(:disabled)') || notebookSearch).focus({ preventScroll: true });
    } else {
      const target = document.getElementById(mark.unitId);
      if (target && readingText.contains(target)) { target.tabIndex = -1; target.focus({ preventScroll: true }); }
      else notebookButton.focus({ preventScroll: true });
    }
  }
  function editNote(mark) {
    noteEditor?.close();
    noteEditor = openPersonalNoteEditor({ mark, onClose() { noteEditor = null; }, onSaved() { announce('Your note is saved.'); }, returnFocus: () => returnToEntry(mark) });
  }
  function copyPassage(ranges, returnFocus) {
    try {
      const citation = createPassageCitation(edition, ranges, { bookKey, baseURL: location.href, expectedOrigin: location.origin });
      copyController?.close(); copyController = openPassageCopy(citation, { returnFocus });
    } catch (error) { announce(error.message, true); }
  }
  function copySelection() {
    if (!pending.length) captureSelection();
    if (!pending.length) { announce('Select a passage in the reading text first.'); return; }
    const records = [...pending]; clearSelection();
    copyPassage(records, () => {
      const target = document.getElementById(records[0].unitId);
      if (target) { target.tabIndex = -1; target.focus({ preventScroll: true }); }
    });
  }
  function bookmarkPlace() {
    if (!identityReady) return;
    const unit = visibleUnit() || selectedUnit && units().find(item => item.id === selectedUnit.id);
    if (!unit?.text) { announce('Move to a passage to bookmark your place.'); return; }
    const previous = loadLibrary().marks.find(mark => mark.kind === 'bookmark' && mark.editionId === edition.id && mark.sectionId === reader.section.id && mark.unitId === unit.id);
    if (previous) { announce('This place is already bookmarked.'); return; }
    addMark({ editionId: edition.id, sectionId: reader.section.id, unitId: unit.id, start: 0, end: unit.text.length, quote: unit.text, kind: 'bookmark' });
    announce('Your place is bookmarked. Find it in your notebook.');
  }
  function refreshHighlights() {
    const marks = editionMarks.filter(mark => mark.sectionId === reader.section.id);
    for (const node of readingText.querySelectorAll('.has-personal-bookmark')) { node.classList.remove('has-personal-bookmark'); node.removeAttribute('title'); }
    const ranges = { gold: [], sage: [], rose: [] };
    for (const mark of marks) {
      const resolved = resolveSavedMark(mark); if (!resolved) continue;
      const node = unitRoot(resolved.unit); if (!node) continue;
      if (mark.kind === 'bookmark') { const block = document.getElementById(mark.unitId); block?.classList.add('has-personal-bookmark'); block?.setAttribute('title', 'Your bookmarked place'); }
      else { const range = rangeForOffsets(node, mark.start, mark.end); if (range) ranges[mark.color].push(range); }
    }
    if (globalThis.CSS?.highlights && typeof Highlight !== 'undefined') for (const [color, values] of Object.entries(ranges)) CSS.highlights.set(`astor-personal-${color}`, new Highlight(...values));
  }
  async function jumpToMark(id) {
    const mark = loadLibrary().marks.find(item => item.id === id); if (!mark) return;
    const resolved = resolveSavedMark(mark);
    if (!resolved) { announce('This passage no longer matches the edition. Your saved quotation is safe in the notebook.', true); return; }
    if (notebook.open) notebook.close();
    navigation.goTo({ sectionIndex: resolved.sectionIndex, unitId: mark.unitId });
  }
  function notebookFocus() {
    const active = document.activeElement, row = active?.closest('.personal-notebook-entry');
    return row && notebookList.contains(row) ? { id: row.dataset.markId, action: active.dataset.personalAction, index: [...notebookList.children].indexOf(row) } : null;
  }
  function renderNotebook({ first = false } = {}) {
    const focus = notebookFocus();
    const marks = queryNotebook(editionMarks, { ...notebookFilters, books: [edition], edition: edition.id, sourceOrder });
    notebookFilters.page = Math.max(0, Math.min(notebookFilters.page, Math.ceil(marks.length / 40) - 1));
    const offset = notebookFilters.page * 40;
    notebookCount.textContent = marks.length ? `${marks.length > 40 ? `${offset + 1}–${Math.min(offset + 40, marks.length)} of ` : ''}${marks.length} ${marks.length === 1 ? 'entry' : 'entries'}` : 'No matching entries';
    notebookPaging.hidden = marks.length <= 40; previousEntries.disabled = offset === 0; nextEntries.disabled = offset + 40 >= marks.length;
    notebookControls.hidden = !editionMarks.length;
    notebookList.replaceChildren();
    if (!editionMarks.length) {
      notebookCount.textContent = '';
      notebookList.append(el('p', 'personal-empty-title', 'No saved passages yet.'), el('p', 'personal-empty-body', 'Select text to highlight it or add a note. Use Bookmark to save your position.'));
    } else if (!marks.length) {
      notebookList.append(el('p', 'personal-empty-title', 'No saved passages match.'), el('p', 'personal-empty-body', 'Try another word, section or kind of entry.'), button('Clear filters', 'clear-notebook-filters'));
    }
    for (const mark of marks.slice(offset, offset + 40)) {
      const item = el('article', `personal-notebook-entry personal-color-${mark.color}`);
      item.dataset.markId = mark.id;
      const resolved = resolveSavedMark(mark);
      item.append(el('p', 'personal-entry-meta', `${mark.kind === 'bookmark' ? 'Bookmark' : 'Highlight'} · ${resolved ? sectionLabel(resolved.section) : 'Saved passage'}`), el('blockquote', 'personal-entry-quote', mark.quote));
      if (mark.note) item.append(el('p', 'personal-entry-note', mark.note));
      if (!resolved) item.append(el('p', 'personal-entry-warning', 'The edition has changed. Your saved quotation is preserved.'));
      const actions = el('div', 'personal-entry-actions');
      const jump = button('Return to passage', 'jump'); jump.disabled = !resolved; jump.dataset.markId = mark.id;
      const edit = button(mark.note ? 'Edit note' : 'Add note', 'edit-note'); edit.dataset.markId = mark.id; edit.setAttribute('aria-haspopup', 'dialog');
      const copy = button('Copy with reference', 'copy-mark'); copy.disabled = !resolved; copy.dataset.markId = mark.id; copy.setAttribute('aria-haspopup', 'dialog');
      const remove = button('Remove', 'remove'); remove.dataset.markId = mark.id;
      actions.append(jump, edit, copy, remove); item.append(actions); notebookList.append(item);
    }
    notebookDirty = false;
    if (first) { notebook.scrollTop = 0; (notebookList.querySelector('button:not(:disabled)') || notebookSearch).focus({ preventScroll: true }); }
    else if (focus) {
      const rows = [...notebookList.children], row = rows.find(row => row.dataset.markId === focus.id) || rows[Math.min(focus.index, rows.length - 1)];
      const target = [...(row?.querySelectorAll('[data-personal-action]') || [])].find(control => control.dataset.personalAction === focus.action && !control.disabled) || row?.querySelector('button:not(:disabled)') || notebookSearch;
      if (notebook.open) target.focus({ preventScroll: true });
    }
  }
  function resetNotebookFilters() {
    Object.assign(notebookFilters, { query: '', section: 'all', kind: 'all', color: 'all', sort: 'recent', page: 0 }); notebookSearch.value = '';
    for (const [name, control] of notebookFields) control.value = notebookFilters[name];
  }
  function refreshMarkState(data, force = false) {
    const next = data.marks.filter(mark => mark.editionId === edition.id), signature = JSON.stringify(next);
    if (force || !hasMarkState || signature !== marksSignature) {
      hasMarkState = true; marksSignature = signature; editionMarks = next; notebookDirty = true;
      notebookButton.textContent = `Notebook${next.length ? ` (${next.length})` : ''}`;
      if (notebook.open) renderNotebook();
      refreshHighlights();
    }
    const storage = getStorageStatus(); notebookStatus.textContent = storage.message;
  }
  function applyState(data = loadLibrary(), reason = '') {
    const saved = data.saved.includes(edition.id);
    shelfButton.textContent = saved ? 'Saved' : 'Save'; shelfButton.setAttribute('aria-pressed', String(saved));
    shelfButton.setAttribute('aria-label', saved ? 'Remove book from my books' : 'Save book to my books');
    for (const control of [shelfButton, bookmarkButton, notebookButton, appearanceButton]) control.disabled = !identityReady;
    const nextAppearance = normaliseReadingAppearance(data.settings);
    const noteChange = typeof data.settings.notes === 'boolean' && reader.preferences.notes !== data.settings.notes;
    const sizeChange = sizes.includes(data.settings.size) && reader.preferences.size !== data.settings.size;
    const appearanceChange = !appearanceValue || JSON.stringify(appearanceValue) !== JSON.stringify(nextAppearance);
    const reflow = appearanceValue && (appearanceChange || noteChange || sizeChange);
    const applyAppearance = () => {
      appearanceValue = nextAppearance; appearanceControls.update(data.settings);
      if (noteChange) reader.preferences.notes = data.settings.notes;
      if (sizeChange) reader.preferences.size = data.settings.size;
      if (noteChange || sizeChange) reader.applyPreferences();
      else reader.sharedLines?.refresh();
    };
    if (reflow && layout) layout.preserve(applyAppearance);
    else if (appearanceChange || noteChange || sizeChange) applyAppearance();
    if (!hasMarkState || !['progress', 'shelf', 'settings', 'sync', 'sync-error'].includes(reason)) refreshMarkState(data);
    else notebookStatus.textContent = getStorageStatus().message;
    const storage = getStorageStatus(); if (!storage.persistent) announce(storage.message, true);
  }
  // Capture source geometry before the approved reader changes its typography.
  listen(root, 'click', event => {
    const control = event.target.closest('[data-action]');
    if (control && !control.disabled && ['toggle-notes', 'larger', 'smaller'].includes(control.dataset.action)) layout?.preserve(() => {});
  }, { capture: true });
  listen(root, 'click', event => {
    const readerAction = event.target.closest('[data-action]')?.dataset.action;
    if (identityReady && ['toggle-notes', 'larger', 'smaller'].includes(readerAction)) setSettings({ notes: reader.preferences.notes, size: reader.preferences.size });
    const target = event.target.closest('[data-personal-action]'); if (!target || !root.contains(target)) return;
    if (!identityReady || target.disabled || !target.isConnected) return;
    const action = target.dataset.personalAction;
    if (action === 'save') { toggleSaved(edition.id); announce(loadLibrary().saved.includes(edition.id) ? 'Book saved.' : 'Book removed from My books.'); }
    if (action === 'bookmark') bookmarkPlace();
    if (action === 'notebook') { if (notebookDirty) renderNotebook(); notebook.showModal(); }
    if (action === 'next-entries' || action === 'previous-entries') { notebookFilters.page += action === 'next-entries' ? 1 : -1; renderNotebook({ first: true }); }
    if (action === 'clear-notebook-filters') { resetNotebookFilters(); renderNotebook(); notebookSearch.focus({ preventScroll: true }); }
    if (action === 'appearance') openAppearance();
    if (action === 'highlight') saveSelection();
    if (action === 'selection-note') saveSelection(true);
    if (action === 'copy-selection') copySelection();
    if (action === 'copy-mark') { const mark = loadLibrary().marks.find(item => item.id === target.dataset.markId); if (mark) copyPassage(mark, () => returnToEntry(mark, 'copy-mark')); }
    if (action === 'dismiss-selection') clearSelection();
    if (action === 'jump') jumpToMark(target.dataset.markId);
    if (action === 'edit-note') { const mark = loadLibrary().marks.find(item => item.id === target.dataset.markId); if (mark) editNote(mark); }
    if (action === 'remove') {
      const mark=loadLibrary().marks.find(item=>item.id===target.dataset.markId);if(!mark)return;
      recoveryController?.close();recoveryController=openMarkRemoval({mark,returnFocus:()=>returnToEntry(mark,'remove'),onRemoved:()=>announce('Notebook entry removed. Restore it from Recently removed.')});
    }
    if(action==='recently-removed'){
      recoveryController?.close();recoveryController=openRemovedRecords({editionId:edition.id,books:[edition],returnFocus:()=>removedButton.isConnected&&removedButton.focus({preventScroll:true}),onRestored:()=>announce('Notebook entry restored.')});
    }
  });
  listen(selectionBar, 'pointerdown', event => { if (event.target.closest('button')) event.preventDefault(); });
  listen(readingText, 'click', event => {
    const clicked = event.target.closest('[id]');
    const unit = units().find(item => document.getElementById(item.id)?.contains(clicked));
    if (unit) selectedUnit = unit;
  });
  listen(document, 'selectionchange', () => captureSelection({ preserveToolbarFocus: true }));
  for (const type of ['pointerdown', 'keydown', 'wheel', 'touchstart']) listen(window, type, () => { if (identityReady) readingInteraction = true; }, { passive: true, capture: true });
  listen(document, 'keydown', event => {
    if (event.altKey && event.shiftKey && event.code === 'KeyH' && !document.querySelector('dialog:modal')) { event.preventDefault(); captureSelection(); saveSelection(); }
    if (event.key === 'Escape') clearSelection();
  });
  listen(window, 'scroll', () => {
    clearTimeout(scrollTimer);
    if (!identityReady || !readingInteraction || navigation?.restoring || layout?.preserving) return;
    const owner = getStorageStatus().scope;
    scrollTimer = setTimeout(() => { if (getStorageStatus().scope === owner) rememberPosition(); }, 400);
  }, { passive: true });
  listen(window, 'pagehide', rememberPosition);
  const observer = new MutationObserver(() => {
    selectedUnit = null; clearSelection(); refreshHighlights();
  });
  observer.observe(readingText, { childList: true });
  const unsubscribe = subscribe((snapshot, state) => {
    if (state.reason === 'scope') {
      const generation = ++scopeGeneration; appearanceSession = null;
      identityReady = false; readingInteraction = false; lastProgress = ''; selectedUnit = null; noteEditor?.close('scope-changed'); copyController?.close(false);recoveryController?.close(false);
      clearTimeout(scrollTimer); layout?.cancel(); navigation?.cancel(); clearSelection();
      clearTimeout(statusTimer); live.textContent = ''; live.hidden = true;
      for (const personalDialog of [notebook, appearance]) if (personalDialog.open) personalDialog.close();
      resetNotebookFilters(); editionMarks = []; marksSignature = ''; hasMarkState = false; notebookList.replaceChildren(); notebookCount.textContent = ''; notebookDirty = true;
      const expectedScope = state.scope;
      (async () => {
        let ready;
        do { ready = whenAccountReady(); await ready; } while (ready !== whenAccountReady());
        if (generation !== scopeGeneration || getStorageStatus().scope !== expectedScope) return;
        identityReady = true; applyState();
        // Keep the current view. A new owner records their next actual reading
        // interaction; an old owner's queued scroll or note never crosses scope.
      })().catch(() => { if (generation === scopeGeneration) { identityReady = true; applyState(); } });
    }
    applyState(snapshot, state.reason);
  });
  navigation = sourceNavigation || createReadingNavigation({ edition, reader });
  navigation.setCallbacks({
    onRestore(position, { record = true } = {}) {
      const unit = textUnits(reader.section).find(item => item.id === position.unitId); selectedUnit = unit || null;
      if (identityReady && position.noteId && loadLibrary().settings.notes !== true) setSettings({ notes: true });
      if (record) savePosition(unit);
    },
    onNavigate() { savePosition(); },
  });
  if (preserveInitialPosition && layout && initialAnchor?.noteId && loadLibrary().settings.notes !== true) setSettings({ notes: true });
  applyState();
  // Source navigation already owns an interacted-with page. The caller's
  // character-level layout transaction now handles the arriving toolbar and
  // typography; restoring an earlier paragraph offset would undo that work.
  if (!preserveInitialPosition || !layout) navigation.start(loadLibrary().progress[edition.id], { preserveCurrent: preserveInitialPosition, initialAnchor });
  return { jumpToMark, destroy() { ++scopeGeneration; layout?.cancel(); navigation.destroy(); appearanceControls.destroy(); sizeLabel.remove(); if (controlsSlot.parentNode) controlsSlot.replaceWith(readingControls); appearanceButton.remove(); if (reader.goToStart === goToStart) reader.goToStart = originalGoToStart; abort.abort(); observer.disconnect(); unsubscribe(); clearTimeout(scrollTimer); clearTimeout(statusTimer); tools.remove(); noteEditor?.close(); copyController?.close();recoveryController?.close(); notebook.remove(); appearance.remove(); selectionBar.remove(); keyboardHint.remove(); for (const color of ['gold', 'sage', 'rose']) globalThis.CSS?.highlights?.delete(`astor-personal-${color}`); } };
}
