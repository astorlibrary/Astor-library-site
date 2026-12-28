import { subscribe } from './storage.js';
import { button } from './ui.js';

/** A temporary reading presentation. It never changes source or personal records. */
export function initReadingFocus({ reader, layout } = {}) {
  if (!reader?.root || typeof layout?.preserve !== 'function') throw new Error('Focus reading needs the mounted reader and its layout controller.');
  const root = reader.root, tools = root.querySelector('.personal-tools-inner'), toolbar = root.querySelector('.toolbar-inner');
  if (!tools || !toolbar) throw new Error('Focus reading needs the reader controls.');
  const lifetime = new AbortController(), selectionEscapes = new WeakSet();
  const listen = (target, name, handler, options = {}) => target?.addEventListener(name, handler, { ...options, signal: lifetime.signal });
  const slot = document.createComment('Focus reading control');
  const trigger = button('Focus', toggle, 'reading-focus-toggle'); trigger.setAttribute('aria-label', 'Focus reading');
  trigger.dataset.readingFocusAction = 'toggle'; trigger.setAttribute('aria-pressed', 'false');
  tools.append(slot, trigger);
  let active = false, destroyed = false, noteOpenedHere = false, noteReturnFocus = null;

  const modal = except => [...document.querySelectorAll('dialog:modal')].some(dialog => dialog !== except);
  const visible = element => Boolean(element?.isConnected && element.getClientRects().length);
  const sourceAnchor = noteId => root.querySelector(`#reading-text [data-note="${CSS.escape(noteId)}"]`);
  function setPresentation(value, { focus = true, announce = true } = {}) {
    const focused = document.activeElement, movingFocus = focused === trigger;
    const hidingFocus = value && focused?.closest?.('#platform-header, #reader-context, .edition-nav, .annotations-panel');
    active = value;
    if (value) { document.body.dataset.readingFocus = 'on'; toolbar.append(trigger); }
    else { delete document.body.dataset.readingFocus; if (slot.isConnected) slot.after(trigger); }
    trigger.textContent = value ? 'Exit focus' : 'Focus'; trigger.setAttribute('aria-label', value ? 'Leave focus reading' : 'Focus reading'); trigger.setAttribute('aria-pressed', String(value));
    if (focus && (movingFocus || hidingFocus) && visible(trigger) && !modal()) trigger.focus({ preventScroll: true });
    if (announce) {
      const status = root.querySelector('.reader-status');
      if (status) status.textContent = `Focus reading ${value ? 'on' : 'off'}.`;
    }
  }
  function noteIsCurrent(noteId) {
    return typeof noteId === 'string' && reader.preferences.notes && reader.section.notes.some(note => note.id === noteId) && reader.section.notes[reader.noteIndex]?.id === noteId;
  }
  function showNote(noteId, invoker) {
    const dialog = reader.notesDialog;
    if (destroyed || !active || !noteIsCurrent(noteId) || !dialog?.isConnected || modal(dialog)) return false;
    if (!dialog.open) {
      noteReturnFocus = visible(invoker) && !dialog.contains(invoker) ? invoker : sourceAnchor(noteId) || trigger;
      dialog.showModal(); noteOpenedHere = true;
    }
    dialog.querySelector('.mobile-note-detail .note-lemma')?.focus({ preventScroll: true });
    return true;
  }
  function explicitNote() {
    const noteId = new URL(location.href).searchParams.get('note');
    if (noteId) showNote(noteId, sourceAnchor(noteId));
  }
  function enter() {
    if (destroyed || active || modal()) return false;
    layout.preserve(() => setPresentation(true));
    explicitNote();
    return true;
  }
  function exit() {
    if (destroyed || !active || modal()) return false;
    layout.preserve(() => setPresentation(false));
    return true;
  }
  function toggle() { return active ? exit() : enter(); }
  function clearForBoundary() {
    layout.cancel?.();
    if (noteOpenedHere && reader.notesDialog?.open) reader.notesDialog.close();
    noteOpenedHere = false; noteReturnFocus = null;
    if (active) setPresentation(false, { focus: false, announce: false });
  }
  const unsubscribe = subscribe((_library, status) => { if (status.reason === 'scope') clearForBoundary(); });

  // The original reader chooses and renders the note first. Focus reading only
  // makes that existing annotation available when its side column is hidden.
  listen(root, 'click', event => {
    if (!active || !reader.preferences.notes) return;
    const target = event.target.closest?.('[data-note]');
    if (!target || !root.contains(target)) return;
    const note = reader.section.notes[reader.noteIndex];
    if (note) showNote(note.id, target);
  });
  listen(root, 'astor:source-restored', event => {
    const noteId = event.detail?.position?.noteId;
    if (noteId) showNote(noteId, sourceAnchor(noteId));
  });
  listen(reader.notesDialog, 'close', () => {
    const restore = noteOpenedHere, target = noteReturnFocus;
    noteOpenedHere = false; noteReturnFocus = null;
    if (!destroyed && active && restore && visible(target) && !modal()) target.focus({ preventScroll: true });
  });
  // Selection tools consume the first Escape. Capture that fact before their
  // existing document listener clears the selection during the same event.
  listen(document, 'keydown', event => {
    if (!active || event.key !== 'Escape') return;
    const selection = window.getSelection(), bar = root.querySelector('.personal-selection-toolbar');
    if (selection && !selection.isCollapsed || bar && !bar.hidden && visible(bar)) selectionEscapes.add(event);
  }, { capture: true });
  listen(window, 'keydown', event => {
    if (!active || event.key !== 'Escape' || event.defaultPrevented || event.isComposing || selectionEscapes.has(event) || modal()) return;
    const target = event.target;
    if (target?.isContentEditable || target?.closest?.('input, textarea, select, [contenteditable="true"], [contenteditable=""]')) return;
    const selection = window.getSelection(); if (selection && !selection.isCollapsed) return;
    if (exit()) event.preventDefault();
  });

  return {
    enter, exit, toggle,
    get active() { return !destroyed && active; },
    destroy() {
      if (destroyed) return;
      destroyed = true; unsubscribe(); lifetime.abort(); clearForBoundary(); trigger.remove(); slot.remove();
    },
  };
}
