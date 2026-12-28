import { getRecordContext, getStorageStatus, loadLibrary, subscribe } from './storage.js';
import { listRemovedRecords, removeMarkToRecovery, restoreRemovedRecord } from './record-recovery.js';
import { node, button, closeOnBackdrop, dateLabel } from './ui.js';

let dialogNumber = 0;
const retention = 'Kept on this device for up to 30 days. Replacing records clears this history.';
const clone = value => JSON.parse(JSON.stringify(value));
const sameMark = (first, second) => first && second && JSON.stringify(Object.keys(first).sort().map(name => [name, first[name]])) === JSON.stringify(Object.keys(second).sort().map(name => [name, second[name]]));
const sameContext = (first, second) => first.scope === second.scope && first.epoch === second.epoch && first.generation === second.generation;
const colourLabel = mark => mark.kind === 'bookmark' ? 'Bookmark' : `${({ gold: 'Gold', sage: 'Sage', rose: 'Rose' })[mark.color] || 'Gold'} highlight`;

function heading(dialog, titleText, dismiss, closeLabel) {
  const id = `removed-records-${++dialogNumber}`, header = node('div', 'dialog-heading'), title = node('h2', '', titleText);
  title.id = `${id}-title`; dialog.setAttribute('aria-labelledby', title.id);
  const close = button('×', dismiss, 'dialog-close'); close.setAttribute('aria-label', closeLabel);
  header.append(title, close); dialog.append(header);
  return { id, title, close };
}

function returnToCaller(returnFocus, focusTarget) {
  if (returnFocus) returnFocus();
  else if (focusTarget?.isConnected) focusTarget.focus({ preventScroll: true });
}

/** Confirm the exact saved entry the reader has seen before retaining its removal. */
export function openMarkRemoval({ mark, returnFocus, onRemoved } = {}) {
  if (!mark?.id) throw new Error('Choose a saved passage before removing it.');
  const context = getRecordContext(), focusTarget = document.activeElement;
  let baseline = clone(mark), closed = false, busy = false, restoreFocus = true;
  mark = null;
  const dialog = node('dialog', 'form-dialog record-removal-dialog');
  const { id, close: dismiss } = heading(dialog, 'Remove this saved passage?', () => close(), 'Close saved passage removal');
  const quote = node('blockquote', 'record-removal-quote', baseline.quote);
  const note = node('p', 'record-removal-note', baseline.note || ''); note.hidden = !baseline.note;
  const meta = node('p', 'small-print record-removal-meta', colourLabel(baseline));
  const status = node('p', 'record-recovery-status'); status.setAttribute('role', 'status'); status.setAttribute('aria-live', 'polite');
  const changed = node('section', 'record-removal-changed'); changed.hidden = true; changed.setAttribute('aria-labelledby', `${id}-changed-title`);
  const changedTitle = node('h3', '', 'The entry saved elsewhere'); changedTitle.id = `${id}-changed-title`;
  const latestQuote = node('blockquote', 'record-removal-quote'), latestNote = node('p', 'record-removal-note'), latestMeta = node('p', 'small-print');
  const review = button('Review latest entry', () => {
    if (closed || !checkContext()) return;
    const latest = current();
    if (!latest) { inspect(); return; }
    baseline = clone(latest); renderBaseline(); changed.hidden = true;
    status.textContent = 'The latest entry is shown above. You can now remove this version.'; remove.disabled = false; remove.focus();
  }, 'outline-button');
  changed.append(changedTitle, latestQuote, latestNote, latestMeta, review);
  const actions = node('div', 'dialog-actions');
  const keep = button('Keep it', () => close(), 'outline-button');
  const remove = button('Remove', () => {
    if (closed || busy || !checkContext()) return;
    const latest = current();
    if (!sameMark(baseline, latest)) { inspect(); return; }
    busy = true;
    try {
      const receipt = removeMarkToRecovery(baseline, { context });
      close(); onRemoved?.(receipt);
    } catch (error) {
      busy = false;
      if (!closed && checkContext()) {
        inspect();
        if (!closed) status.textContent = error.message;
      }
    }
  }, 'solid-button');
  actions.append(keep, remove);
  dialog.append(quote, note, meta, node('p', 'small-print', retention), status, changed, actions);
  document.body.append(dialog); closeOnBackdrop(dialog);

  function current() { return baseline && loadLibrary().marks.find(entry => entry.id === baseline.id); }
  function renderBaseline() { quote.textContent = baseline.quote; note.textContent = baseline.note || ''; note.hidden = !baseline.note; meta.textContent = colourLabel(baseline); }
  function checkContext() {
    if (closed) return false;
    const latest = getRecordContext();
    if (latest.scope !== context.scope || latest.generation !== context.generation) { close(false); return false; }
    if (!sameContext(context, latest)) {
      remove.disabled = true; review.disabled = true; changed.hidden = true;
      status.textContent = 'Your reading records were replaced. Close this window and reopen the entry before removing it.';
      return false;
    }
    return true;
  }
  function inspect() {
    if (closed || busy || !checkContext()) return;
    const latest = current();
    if (!latest) {
      remove.disabled = true; changed.hidden = true;
      status.textContent = 'This entry has already been removed. Your remaining saved passages are unchanged.';
    } else if (!sameMark(baseline, latest)) {
      remove.disabled = true; changed.hidden = false; review.disabled = false;
      latestQuote.textContent = latest.quote; latestNote.textContent = latest.note || '(No personal note)'; latestMeta.textContent = colourLabel(latest);
      status.textContent = 'This entry changed elsewhere. Review the latest entry before removing it.';
    } else {
      remove.disabled = false; changed.hidden = true;
      if (status.textContent === 'This entry changed elsewhere. Review the latest entry before removing it.') status.textContent = '';
    }
  }
  const unsubscribe = subscribe(inspect);
  function cleanUp() {
    if (closed) return;
    closed = true; unsubscribe();
    for (const item of [quote, note, meta, status, latestQuote, latestNote, latestMeta]) item.textContent = '';
    baseline = null; dialog.remove();
    if (restoreFocus && getStorageStatus().scope === context.scope) returnToCaller(returnFocus, focusTarget);
  }
  function close(restore = true) { if (closed) return; restoreFocus = restore; if (dialog.open) dialog.close(); cleanUp(); }
  dialog.addEventListener('close', cleanUp, { once: true });
  dialog.showModal(); inspect(); if (!closed) (remove.disabled ? dismiss : keep).focus();
  return { dialog, close };
}

/** A small, device-only recovery shelf. Restoring one entry preserves other reading records. */
export function openRemovedRecords({ editionId, books = [], returnFocus, onRestored } = {}) {
  const context = getRecordContext(), focusTarget = document.activeElement;
  let closed = false, busy = false, restoreFocus = true, limit = 20, filter = editionId || 'all', invalidated = false;
  const metadata = new Map(books.map(book => [book.id || book.editionId, book]));
  const dialog = node('dialog', 'form-dialog removed-records-dialog');
  const { id, close: dismiss } = heading(dialog, 'Recently removed', () => close(), 'Close recently removed');
  const description = node('p', 'small-print', retention);
  const label = node('label', 'removed-records-filter', 'Edition'); label.htmlFor = `${id}-edition`;
  const select = node('select'); select.id = `${id}-edition`;
  const tally = node('p', 'small-print removed-records-tally');
  const status = node('p', 'record-recovery-status'); status.setAttribute('role', 'status'); status.setAttribute('aria-live', 'polite');
  const list = node('div', 'removed-records-list');
  const more = button('More removed entries', () => {
    const firstNew = limit; limit += 20; render();
    list.children[firstNew]?.querySelector('button')?.focus({ preventScroll: true });
  }, 'outline-button removed-records-more');
  select.addEventListener('change', () => { filter = select.value; limit = 20; render(); });
  label.append(select); dialog.append(description, label, tally, status, list, more);
  document.body.append(dialog); closeOnBackdrop(dialog);

  function editionLabel(id) {
    const book = metadata.get(id);
    if (!book) return id;
    const duplicate = books.some(other => other.id !== book.id && other.title === book.title);
    return book.title + (duplicate && book.edition ? ` · ${book.edition}` : '');
  }
  function checkContext() {
    if (closed) return false;
    const latest = getRecordContext();
    if (latest.scope !== context.scope || latest.generation !== context.generation) { close(false); return false; }
    if (!sameContext(context, latest)) {
      invalidated = true; select.disabled = true; clearList(); more.hidden = true; tally.textContent = '';
      status.textContent = 'Your reading records were replaced. This device’s removal history has been cleared.';
      return false;
    }
    return true;
  }
  function clearList() {
    for (const row of list.children) {
      for (const personal of row.querySelectorAll('h3, .small-print, .record-removal-quote, .record-removal-note')) personal.textContent = '';
      for (const control of row.querySelectorAll('button')) control.removeAttribute('aria-label');
      delete row.dataset.recoveryId;
    }
    list.replaceChildren();
  }
  function render() {
    if (closed || busy || !checkContext()) return;
    const active = document.activeElement, focusedRow = active?.closest('[data-recovery-id]'), focusedId = focusedRow?.dataset.recoveryId;
    const focusedIndex = focusedRow ? [...list.children].indexOf(focusedRow) : -1;
    let entries;
    try { entries = listRemovedRecords(); }
    catch (error) { status.textContent = error.message; clearList(); more.hidden = true; return; }
    const editions = [...new Set([...entries.map(entry => entry.mark.editionId), ...(editionId ? [editionId] : []), ...(filter !== 'all' ? [filter] : [])])].sort((first, second) => editionLabel(first).localeCompare(editionLabel(second), 'en'));
    select.replaceChildren();
    const all = node('option', '', 'All editions'); all.value = 'all'; select.append(all);
    for (const edition of editions) { const option = node('option', '', editionLabel(edition)); option.value = edition; select.append(option); }
    select.value = filter;
    const matching = entries.filter(entry => filter === 'all' || entry.mark.editionId === filter);
    tally.textContent = `${matching.length} ${matching.length === 1 ? 'removed entry' : 'removed entries'}`;
    clearList(); more.hidden = matching.length <= limit;
    if (!matching.length) list.append(node('p', 'removed-records-empty', filter === 'all' ? 'There are no recently removed entries on this device.' : 'There are no recently removed entries for this edition on this device.'));
    for (const entry of matching.slice(0, limit)) {
      const entryId = entry.id, row = node('article', 'removed-records-entry'); row.dataset.recoveryId = entryId;
      const title = node('h3', '', editionLabel(entry.mark.editionId));
      const meta = node('p', 'small-print', `${colourLabel(entry.mark)} · Removed ${dateLabel(entry.removedAt)}`);
      const quote = node('blockquote', 'record-removal-quote', entry.mark.quote);
      const thought = node('p', 'record-removal-note', entry.mark.note || ''); thought.hidden = !entry.mark.note;
      const restore = button('Restore entry', () => {
        if (closed || busy || !checkContext()) return;
        busy = true;
        try {
          const restored = restoreRemovedRecord(entryId, { context });
          busy = false; render(); status.textContent = 'The saved passage and its personal note have been restored.';
          onRestored?.(restored?.mark || restored);
        } catch (error) {
          busy = false;
          if (!closed && checkContext()) { render(); status.textContent = error.message; }
        }
      }, 'outline-button');
      restore.setAttribute('aria-label', `Restore entry from ${editionLabel(entry.mark.editionId)}`);
      row.append(title, meta, quote, thought, restore); list.append(row);
    }
    if (focusedId) {
      const same = [...list.children].find(row => row.dataset.recoveryId === focusedId), next = same || list.children[Math.min(focusedIndex, list.children.length - 1)];
      const target = next?.querySelector('button') || dismiss; target.focus({ preventScroll: true });
    }
  }
  const unsubscribe = subscribe(() => { if (!busy) render(); });
  function cleanUp() {
    if (closed) return;
    closed = true; unsubscribe(); clearList(); select.replaceChildren(); status.textContent = ''; tally.textContent = ''; metadata.clear(); books = []; editionId = null; dialog.remove();
    if (restoreFocus && getStorageStatus().scope === context.scope) returnToCaller(returnFocus, focusTarget);
  }
  function close(restore = true) { if (closed) return; restoreFocus = restore; if (dialog.open) dialog.close(); cleanUp(); }
  dialog.addEventListener('close', cleanUp, { once: true });
  dialog.showModal(); render(); if (!closed) (invalidated ? dismiss : select).focus();
  return { dialog, close };
}
