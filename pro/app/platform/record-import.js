import { node, button, closeOnBackdrop, downloadJSON, announce, dateLabel } from './ui.js';
import { validateLibrary, loadLibrary, getStorageStatus, getRecordContext, subscribe, STORAGE_VERSION } from './storage.js';
import { replaceRecords, getReplacementBackup, restoreReplacementBackup } from './record-recovery.js';

export const MAX_RECORD_FILE_BYTES = 5 * 1024 * 1024;
let activeImport;
let dialogSequence = 0;

/** Counts describe personal records only; a note can also be a highlight or bookmark. */
export function summarizeReadingRecords(value) {
  const records = validateLibrary(value);
  return {
    saved: records.saved.length,
    reading: Object.keys(records.progress).length,
    notes: records.marks.filter(mark => mark.note.trim()).length,
    highlights: records.marks.filter(mark => mark.kind === 'highlight').length,
    bookmarks: records.marks.filter(mark => mark.kind === 'bookmark').length,
    settings: Object.keys(records.settings).length,
  };
}

/** Parse and validate before an imported value is ever offered as a replacement. */
export async function readPortableRecords(file) {
  if (!file || typeof file.text !== 'function' || !Number.isFinite(file.size) || file.size < 0) throw new Error('Choose an Astor Pro reading-records file.');
  if (file.size > MAX_RECORD_FILE_BYTES) throw new Error('Choose a reading-records file no larger than 5 MB.');
  const text = await file.text();
  if (typeof text !== 'string' || text.length > MAX_RECORD_FILE_BYTES || new TextEncoder().encode(text).byteLength > MAX_RECORD_FILE_BYTES) throw new Error('Choose a reading-records file no larger than 5 MB.');
  let parsed;
  try { parsed = JSON.parse(text); } catch { throw new Error('This file is not valid JSON. Choose a complete Astor Pro reading-records export.'); }
  return validateLibrary(parsed);
}

const labels = [['saved', 'Saved editions'], ['reading', 'Reading places'], ['notes', 'Personal notes'], ['highlights', 'Highlights'], ['bookmarks', 'Bookmarks'], ['settings', 'Reading settings']];
const same = (first, second) => JSON.stringify(first) === JSON.stringify(second);

/** Review a portable file without replacing a changed account or an unseen device copy. */
export function openRecordImport(file, options = {}) {
  return openRecordReview({ ...options, file, recovery: false });
}

/** A previous import is a reviewed replacement too; newer records must be acknowledged. */
export function openReplacementRecovery(options = {}) {
  return openRecordReview({ ...options, recovery: true });
}

function openRecordReview({ file, recovery, focusTarget = document.activeElement, onImported } = {}) {
  activeImport?.close(false);
  const scope = getStorageStatus().scope;
  const dialog = node('dialog', 'form-dialog record-import-dialog');
  const title = node('h2', '', recovery ? 'Recover records from before an import' : 'Import reading records');
  title.id = `record-import-title-${++dialogSequence}`;
  dialog.setAttribute('aria-labelledby', title.id);
  const header = node('div', 'dialog-heading');
  const dismiss = button('×', () => close(), 'dialog-close');
  dismiss.setAttribute('aria-label', recovery ? 'Close record recovery' : 'Close record import');
  header.append(title, dismiss);
  const intro = node('p', '', recovery
    ? 'Review the copy kept before the last replacement in this browser. Recovering it replaces your current records and keeps those current records as the next recovery copy.'
    : 'Importing replaces your shelf, reading places, saved passages and settings for the current reader. A copy of the current records will be kept in this browser before anything is replaced.');
  const fileLabel = node('p', 'small-print record-import-file');
  const preview = node('div', 'record-import-preview');
  const status = node('p', 'record-import-status'); status.setAttribute('role', 'status'); status.setAttribute('aria-live', 'polite');
  const currentReview = button('Review current records', reviewCurrent, 'outline-button'); currentReview.hidden = true;
  const backup = button('Download current records', downloadCurrent, 'text-button'); backup.disabled = true;
  const actions = node('div', 'dialog-actions');
  const cancel = button('Cancel', () => close(), 'outline-button');
  const replace = button(recovery ? 'Recover this copy' : 'Import & replace', performReplacement, 'solid-button'); replace.disabled = true;
  actions.append(cancel, replace);
  dialog.append(header, intro, fileLabel, preview, status, currentReview, backup, actions);
  document.body.append(dialog); closeOnBackdrop(dialog);
  let closed = false, ready = false, replacing = false, expected, expectedContext, incoming, backupId;
  const controller = { dialog, close, ready: null };
  activeImport = controller;
  // Subscribe before reading a file. An away-and-back account change invalidates this review.
  const unsubscribe = subscribe((snapshot, context) => {
    if (context.reason === 'scope' || context.scope !== scope) { close(false); return; }
    if (!ready || replacing) return;
    if (same(snapshot, expected) && same(getRecordContext(), expectedContext) && (!recovery || getReplacementBackup()?.id === backupId)) return;
    requireReview();
  });
  function currentOwner() { return !closed && dialog.open && getStorageStatus().scope === scope; }
  function requireReview() {
    replace.disabled = true; currentReview.hidden = false;
    status.textContent = 'Your current records changed while this copy was open. Review the current records before replacing them.';
  }
  function showCounts() {
    const current = summarizeReadingRecords(expected), source = summarizeReadingRecords(incoming);
    const table = node('table', 'record-import-counts');
    const caption = node('caption', 'sr-only', 'Reading records being replaced and brought in');
    const head = node('thead'), heading = node('tr');
    for (const text of ['Records', 'Current', recovery ? 'Recovery copy' : 'In file']) { const cell = node('th', '', text); cell.scope = 'col'; heading.append(cell); }
    head.append(heading); const body = node('tbody');
    for (const [name, label] of labels) {
      const row = node('tr'), cell = node('th', '', label); cell.scope = 'row';
      row.append(cell, node('td', '', current[name].toLocaleString()), node('td', '', source[name].toLocaleString())); body.append(row);
    }
    table.append(caption, head, body);
    preview.replaceChildren(table, node('p', 'small-print', 'A personal note may belong to a highlight or a bookmark. These counts can overlap. Reading settings are replaced too.'));
    if (!(source.saved || source.reading || source.highlights || source.bookmarks)) preview.append(node('p', '', 'This copy has no saved editions, reading places or passages. Replacing your records with it will empty those records.'));
  }
  function reviewCurrent() {
    if (!currentOwner() || !ready) return;
    if (recovery) {
      const saved = getReplacementBackup();
      if (!saved) { status.textContent = 'The recovery copy is no longer available. Your current records have been kept.'; replace.disabled = true; return; }
      incoming = validateLibrary(saved.records); backupId = saved.id;
      fileLabel.textContent = `Copy kept ${dateLabel(saved.createdAt) || 'before the last replacement'}.`;
    }
    expected = loadLibrary(); expectedContext = getRecordContext(); showCounts(); replace.disabled = false; currentReview.hidden = true;
    status.textContent = 'The current records are shown above. Review both copies before choosing to replace them.';
    replace.focus({ preventScroll: true });
  }
  function downloadCurrent() {
    if (!currentOwner() || !ready) return;
    const records = loadLibrary();
    downloadJSON({ schemaVersion: STORAGE_VERSION, exportedAt: new Date().toISOString(), ...records }, 'astor-pro-records-before-import.json');
    status.textContent = 'A download of your current records was requested. Keep the downloaded file somewhere safe; browser recovery stays on this device.';
    if (!same(records, expected) || !same(getRecordContext(), expectedContext)) requireReview();
  }
  function performReplacement() {
    if (!currentOwner() || !ready || replacing || replace.disabled) return;
    // Re-read at the click boundary even if another tab's storage event has not arrived yet.
    if (!same(loadLibrary(), expected) || !same(getRecordContext(), expectedContext) || (recovery && getReplacementBackup()?.id !== backupId)) { requireReview(); currentReview.focus(); return; }
    replacing = true; replace.disabled = true;
    try {
      const options = { expected, scope, context: expectedContext };
      if (recovery) restoreReplacementBackup({ ...options, id: backupId });
      else replaceRecords(incoming, options);
      if (!currentOwner()) return;
      close(); onImported?.();
      announce(recovery ? 'Previous reading records recovered. The replaced records remain available as a recovery copy.' : 'Reading records imported. The previous records remain available as a recovery copy in this browser.');
    } catch (error) {
      if (!currentOwner()) return;
      status.textContent = error?.message || 'These records could not be replaced. Your current copy has been kept.';
      if (!same(loadLibrary(), expected) || !same(getRecordContext(), expectedContext) || (recovery && getReplacementBackup()?.id !== backupId)) { requireReview(); currentReview.focus(); }
      else replace.disabled = false;
    } finally { replacing = false; }
  }
  function cleanUp(restore = true) {
    if (closed) return;
    closed = true; unsubscribe(); expected = undefined; expectedContext = undefined; incoming = undefined; backupId = undefined; file = undefined;
    fileLabel.textContent = ''; fileLabel.removeAttribute('title'); fileLabel.removeAttribute('aria-label'); preview.replaceChildren(); status.textContent = ''; dialog.remove();
    if (activeImport === controller) activeImport = undefined;
    if (restore && focusTarget?.isConnected) focusTarget.focus({ preventScroll: true });
  }
  function close(restore = true) { if (closed) return; if (dialog.open) dialog.close(); cleanUp(restore); }
  dialog.addEventListener('close', () => cleanUp(getStorageStatus().scope === scope), { once: true });
  // Start at the heading so the focused control stays visible as file review
  // content arrives and the native dialog becomes scrollable on a phone.
  dialog.showModal(); dismiss.focus();
  status.textContent = recovery ? 'Opening the recovery copy…' : 'Checking the reading-records file…';
  controller.ready = (async () => {
    try {
      if (recovery) {
        const saved = getReplacementBackup();
        if (!saved) throw new Error('There is no previous replacement copy for this reader in this browser.');
        incoming = validateLibrary(saved.records); backupId = saved.id;
        fileLabel.textContent = `Copy kept ${dateLabel(saved.createdAt) || 'before the last replacement'}.`;
      } else {
        const records = await readPortableRecords(file);
        if (!currentOwner()) return;
        incoming = records;
        const name = typeof file.name === 'string' ? file.name : '';
        const shortName = name.length > 96 ? `${name.slice(0, 68)}…${name.slice(-24)}` : name;
        fileLabel.textContent = name ? `Selected file: ${shortName}` : 'Selected reading-records file';
        if (name) { fileLabel.title = `Selected file: ${name}`; fileLabel.setAttribute('aria-label', `Selected file: ${name}`); }
      }
      if (!currentOwner()) return;
      expected = loadLibrary(); expectedContext = getRecordContext(); ready = true; showCounts(); replace.disabled = false; backup.disabled = false;
      status.textContent = 'The copy is ready to review. Download your current records as well if you would like a separate backup.';
    } catch (error) {
      if (!currentOwner()) return;
      status.textContent = error?.message || 'The reading-records file could not be opened.';
      incoming = undefined; expected = undefined; preview.replaceChildren();
    }
  })();
  return controller;
}
