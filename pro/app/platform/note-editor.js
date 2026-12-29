import { loadLibrary, updateMark, subscribe, getStorageStatus } from './storage.js';
import { node, button, closeOnBackdrop } from './ui.js';

const colours = [['gold', 'Gold'], ['sage', 'Sage'], ['rose', 'Rose']];
const anchorFields = ['id', 'editionId', 'sectionId', 'unitId', 'start', 'end', 'quote', 'createdAt'];
const values = mark => ({ note: mark.note || '', color: mark.color || 'gold' });
const kind = mark => mark.kind || 'highlight';
let editorNumber = 0;

/**
 * Plan a field-level update against the latest copy, without mutating any record.
 * A review approves only the conflicting fields and exact values the reader saw.
 * Unedited fields belong to the latest copy, even when another tab changed them.
 */
export function planPersonalNoteSave({ baseline, draft, current, scope, currentScope, reviewed = null }) {
  if (scope !== currentScope) return { status: 'scope-changed' };
  if (!current) return { status: 'missing' };
  if (!baseline || anchorFields.some(field => baseline[field] !== current[field]) || kind(baseline) !== kind(current)) return { status: 'source-changed' };
  if (!draft || typeof draft.note !== 'string' || draft.note.length > 20000 || !colours.some(([value]) => value === draft.color)) return { status: 'invalid' };

  const before = values(baseline), latest = values(current);
  const fields = ['note', ...(kind(baseline) === 'highlight' ? ['color'] : [])].filter(field => draft[field] !== before[field] && draft[field] !== latest[field]);
  const conflicts = fields.filter(field => latest[field] !== before[field]);
  const unreviewed = conflicts.filter(field => !reviewed?.fields?.includes(field) || reviewed.values?.[field] !== latest[field]);
  if (unreviewed.length) return { status: 'conflict', fields: conflicts, latest, reviewed: { fields: [...conflicts], values: { ...latest } } };
  if (!fields.length) return { status: 'unchanged', patch: {} };
  return { status: 'ready', fields, patch: Object.fromEntries(fields.map(field => [field, draft[field]])) };
}

/**
 * The same native personal-note editor serves the reader and the library.
 * Return a focus callback when a surrounding notebook rerenders its entry rows.
 */
export function openPersonalNoteEditor({ mark, onClose, onSaved, focusTarget = document.activeElement, returnFocus } = {}) {
  if (!mark?.id) throw new Error('Choose a saved passage before editing its note.');
  const scope = getStorageStatus().scope;
  let baseline = { ...mark }, reviewed = null, closed = false, closeReason = 'cancel';
  mark = null;
  const id = `personal-note-editor-${++editorNumber}`;
  const dialog = node('dialog', 'personal-note-editor form-dialog personal-dialog notebook-dialog personal-note-dialog');
  dialog.setAttribute('aria-labelledby', `${id}-title`);
  const header = node('div', 'dialog-heading'), title = node('h2', '', 'Your note'); title.id = `${id}-title`;
  const dismiss = button('×', () => close(), 'dialog-close'); dismiss.setAttribute('aria-label', 'Close your note');
  header.append(title, dismiss); dialog.append(header);
  const form = node('form');
  const quote = node('blockquote', 'notebook-edit-quote personal-note-quote', baseline.quote);
  const status = node('p', 'notebook-edit-status'); status.id = `${id}-status`; status.setAttribute('role', 'status'); status.setAttribute('aria-live', 'polite');
  const conflict = node('section', 'notebook-edit-conflict'); conflict.hidden = true; conflict.setAttribute('aria-labelledby', `${id}-conflict-title`);
  const conflictTitle = node('h3', '', 'The version saved elsewhere'); conflictTitle.id = `${id}-conflict-title`;
  const currentNote = node('p', 'personal-thought'), currentColour = node('p', 'personal-note-current-colour');
  const reviewActions = node('div', 'dialog-actions');
  const label = node('label', 'personal-note-label', 'Thoughts on this passage'); label.htmlFor = `${id}-body`;
  const textarea = node('textarea'); textarea.id = `${id}-body`; textarea.value = baseline.note || ''; textarea.maxLength = 20000; textarea.rows = 7; textarea.placeholder = 'What would you like to remember?'; textarea.setAttribute('aria-describedby', status.id);
  const colourChoices = node('fieldset', 'personal-colors'); colourChoices.append(node('legend', '', 'Highlight colour'));
  const colourInputs = [];
  for (const [value, text] of colours) {
    const choice = node('label', `personal-color-choice personal-color-${value}`), input = node('input');
    input.type = 'radio'; input.name = `${id}-colour`; input.value = value; input.checked = value === baseline.color;
    choice.append(input, document.createTextNode(text)); colourChoices.append(choice); colourInputs.push(input);
  }
  colourChoices.hidden = kind(baseline) === 'bookmark';
  const selectDraft = button('Select draft to copy', () => {
    textarea.focus(); textarea.select();
    status.textContent = 'Your draft is selected. Use Copy to keep it before closing.';
  }, 'text-button'); selectDraft.hidden = true;
  const actions = node('div', 'dialog-actions personal-note-actions');
  const cancel = button('Cancel', () => close(), 'outline-button');
  const submit = node('button', 'solid-button personal-primary', 'Save note'); submit.type = 'submit';
  actions.append(cancel, submit);

  function draft() { return { note: textarea.value, color: colourInputs.find(input => input.checked)?.value || baseline?.color || 'gold' }; }
  function latest() { return baseline && loadLibrary().marks.find(entry => entry.id === baseline.id); }
  function plan(approval = null) { return planPersonalNoteSave({ baseline, draft: draft(), current: latest(), scope, currentScope: getStorageStatus().scope, reviewed: approval }); }
  function showConflict(result) {
    reviewed = result.reviewed;
    currentNote.textContent = result.latest.note || '(No personal note)';
    currentColour.textContent = `Highlight colour: ${colours.find(([value]) => value === result.latest.color)?.[1] || 'Gold'}`;
    currentColour.hidden = kind(baseline) === 'bookmark';
    conflict.hidden = false; selectDraft.hidden = false; submit.disabled = false;
    const changed = result.fields.length === 2 ? 'note and highlight colour have' : result.fields[0] === 'color' ? 'highlight colour has' : 'note has';
    status.textContent = `Your ${changed} changed elsewhere. Your draft is preserved below. Review the saved version before choosing which changes to keep.`;
  }
  function showProblem(result) {
    if (result.status === 'scope-changed') { close('scope-changed'); return; }
    conflict.hidden = true; reviewed = null;
    submit.disabled = true; selectDraft.hidden = false;
    status.textContent = result.status === 'missing'
      ? 'This entry was removed elsewhere. Your draft is still here. Copy it before closing.'
      : result.status === 'source-changed'
        ? 'The saved passage changed elsewhere. Copy your draft, then close this window and reopen the entry.'
        : 'A note can contain up to 20,000 characters. Check your note and highlight colour before saving.';
  }
  function inspect() {
    if (closed) return;
    const result = plan();
    if (result.status === 'conflict') showConflict(result);
    else if (!['ready', 'unchanged'].includes(result.status)) showProblem(result);
    else {
      submit.disabled = false;
      if (!conflict.hidden) { conflict.hidden = true; reviewed = null; status.textContent = 'The changes no longer conflict. Your draft is ready to save.'; }
    }
  }
  function save(approval = null) {
    if (closed) return;
    try {
      const result = plan(approval);
      if (result.status === 'conflict') { showConflict(result); return; }
      if (!['ready', 'unchanged'].includes(result.status)) { showProblem(result); return; }
      const entryId = baseline.id;
      if (result.status === 'ready') updateMark(entryId, result.patch);
      const saved = loadLibrary().marks.find(entry => entry.id === entryId);
      close('saved');
      onSaved?.(saved);
    } catch (error) { status.textContent = error.message; }
  }
  reviewActions.append(button('Load saved version', () => {
    const result = plan();
    if (!['ready', 'unchanged', 'conflict'].includes(result.status)) { showProblem(result); return; }
    baseline = { ...latest() }; textarea.value = baseline.note || '';
    for (const input of colourInputs) input.checked = input.value === baseline.color;
    reviewed = null; conflict.hidden = true; selectDraft.hidden = true; submit.disabled = false;
    status.textContent = 'The saved note and highlight colour are loaded.'; textarea.focus();
  }, 'outline-button'), button('Keep my changes', () => save(reviewed), 'outline-button'));
  conflict.append(conflictTitle, currentNote, currentColour, reviewActions);
  form.append(quote, status, conflict, label, textarea, colourChoices, selectDraft, actions);
  form.addEventListener('submit', event => { event.preventDefault(); save(); });
  form.addEventListener('input', inspect);
  dialog.append(form); document.body.append(dialog); closeOnBackdrop(dialog);

  const unsubscribe = subscribe(inspect);
  function cleanUp() {
    if (closed) return;
    closed = true; unsubscribe();
    textarea.value = ''; quote.textContent = ''; currentNote.textContent = ''; currentColour.textContent = ''; status.textContent = '';
    baseline = null; reviewed = null; dialog.remove();
    onClose?.({ reason: closeReason });
    if (closeReason !== 'scope-changed') {
      if (returnFocus) returnFocus();
      else if (focusTarget?.isConnected) focusTarget.focus({ preventScroll: true });
    }
  }
  function close(reason = 'cancel') {
    if (closed) return;
    closeReason = reason;
    if (dialog.open) dialog.close();
    cleanUp();
  }
  dialog.addEventListener('close', cleanUp, { once: true });
  dialog.showModal(); textarea.focus(); inspect();
  return { dialog, close };
}
