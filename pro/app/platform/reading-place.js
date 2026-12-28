import { sectionLabel } from './section-label.js';
import { getRecordContext, getStorageStatus, loadLibrary, removeProgress, subscribe } from './storage.js';
import { node, button, closeOnBackdrop, dateLabel } from './ui.js';

let dialogNumber = 0;
const clone = value => JSON.parse(JSON.stringify(value));
const samePlace = (first, second) => Boolean(first && second) && JSON.stringify(Object.keys(first).sort().map(name => [name, first[name]])) === JSON.stringify(Object.keys(second).sort().map(name => [name, second[name]]));
const sameContext = (first, second) => ['scope', 'epoch', 'generation'].every(name => first[name] === second[name]);

/** Review and remove one reading place without changing the edition or notebook. */
export function openReadingPlaceRemoval({ book, place, returnFocus, onRemoved } = {}) {
  const editionId = book?.id || book?.editionId;
  if (!editionId || !place?.sectionId) throw new Error('Choose a reading place before removing it.');
  const context = getRecordContext(), focusTarget = document.activeElement;
  let baseline = clone(place), metadata = book, closed = false, busy = false, restoreFocus = true;
  book = null; place = null;

  const id = `reading-place-removal-${++dialogNumber}`;
  const dialog = node('dialog', 'form-dialog reading-place-removal-dialog');
  const header = node('div', 'dialog-heading'), title = node('h2', '', 'Remove this reading place?');
  title.id = `${id}-title`; dialog.setAttribute('aria-labelledby', title.id);
  const dismiss = button('×', () => close(), 'dialog-close'); dismiss.setAttribute('aria-label', 'Close reading place removal');
  header.append(title, dismiss);
  const edition = node('p', 'record-removal-note', metadata.title || 'This edition');
  const position = node('p', 'record-removal-meta');
  const description = node('p', 'small-print', 'This removes its place from Continue reading. Your saved edition, bookmarks, highlights and notes will be kept. Reading this edition again will keep a new place.');
  const status = node('p', 'record-recovery-status'); status.setAttribute('role', 'status'); status.setAttribute('aria-live', 'polite');
  const changed = node('section', 'record-removal-changed'); changed.hidden = true; changed.setAttribute('aria-labelledby', `${id}-changed-title`);
  const latestTitle = node('h3', '', 'The place saved elsewhere'); latestTitle.id = `${id}-changed-title`;
  const latestPosition = node('p', 'record-removal-meta');
  const review = button('Review latest place', () => {
    if (closed || !checkContext()) return;
    const latest = current();
    if (!latest) { inspect(); return; }
    baseline = clone(latest); renderBaseline(); changed.hidden = true; remove.disabled = false;
    status.textContent = 'The latest place is shown above. You can now remove this version.';
    remove.focus();
  }, 'outline-button');
  changed.append(latestTitle, latestPosition, review);
  const actions = node('div', 'dialog-actions');
  const cancel = button('Cancel', () => close(), 'outline-button');
  const remove = button('Remove reading place', () => {
    if (closed || busy || !checkContext()) return;
    if (!samePlace(baseline, current())) { inspect(); return; }
    busy = true;
    try {
      const removed = clone(baseline), library = removeProgress(editionId, { context, expected: baseline });
      close(); onRemoved?.({ editionId, place: removed, library });
    } catch (error) {
      busy = false;
      if (!closed && checkContext()) { inspect(); status.textContent = error.message; }
    }
  }, 'solid-button');
  actions.append(cancel, remove);
  dialog.append(header, edition, position, description, status, changed, actions);
  document.body.append(dialog); closeOnBackdrop(dialog);

  function placeLabel(record) {
    const section = metadata.sections?.find(item => item.id === record.sectionId);
    const label = section ? sectionLabel(section) : `Section ${record.sectionIndex + 1} of ${record.sectionCount}`;
    return [label, dateLabel(record.updatedAt) ? `Saved ${dateLabel(record.updatedAt)}` : ''].filter(Boolean).join(' · ');
  }
  function current() { return loadLibrary().progress[editionId]; }
  function renderBaseline() { position.textContent = placeLabel(baseline); }
  function checkContext() {
    if (closed) return false;
    if (!sameContext(context, getRecordContext())) { close(false); return false; }
    return true;
  }
  function inspect() {
    if (closed || busy || !checkContext()) return;
    const latest = current();
    if (!latest) {
      remove.disabled = true; changed.hidden = true; latestPosition.textContent = '';
      status.textContent = 'This reading place has already been removed. Your saved edition and notebook are unchanged.';
    } else if (!samePlace(baseline, latest)) {
      remove.disabled = true; changed.hidden = false;
      latestPosition.textContent = placeLabel(latest);
      status.textContent = 'This reading place changed elsewhere. Review the latest place before removing it.';
    } else {
      remove.disabled = false; changed.hidden = true; latestPosition.textContent = '';
      if (/^This reading place (changed elsewhere|has already been removed)/.test(status.textContent)) status.textContent = '';
    }
  }
  const unsubscribe = subscribe(() => {
    // Account and replacement boundaries must scrub even during a mutation.
    if (checkContext() && !busy) inspect();
  });
  function cleanUp() {
    if (closed) return;
    closed = true; unsubscribe(); baseline = null; metadata = null;
    for (const element of [edition, position, status, latestPosition]) element.textContent = '';
    dialog.remove();
    if (restoreFocus && sameContext(context, getRecordContext()) && getStorageStatus().scope === context.scope) {
      if (returnFocus) returnFocus();
      else if (focusTarget?.isConnected) focusTarget.focus({ preventScroll: true });
    }
  }
  function close(restore = true) { if (closed) return; restoreFocus = restore; if (dialog.open) dialog.close(); cleanUp(); }
  dialog.addEventListener('close', cleanUp, { once: true });
  renderBaseline(); dialog.showModal(); inspect(); if (!closed) cancel.focus();
  return { dialog, close };
}
