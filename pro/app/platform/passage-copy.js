import { node, button, closeOnBackdrop } from './ui.js';
import { getStorageStatus, subscribe } from './storage.js';

/** A reviewed source copy, with a native selection fallback when clipboard access is unavailable. */
export function openPassageCopy(citation, { focusTarget = document.activeElement, returnFocus } = {}) {
  if (!citation || typeof citation.text !== 'string' || !citation.text.trim()) throw new Error('Choose a verified passage to copy.');
  const scope = getStorageStatus().scope;
  const dialog = node('dialog', 'form-dialog passage-copy-dialog');
  const title = node('h2', '', 'Passage and reference'); title.id = 'passage-copy-title';
  dialog.setAttribute('aria-labelledby', title.id);
  const header = node('div', 'dialog-heading');
  const dismiss = button('×', () => close(), 'dialog-close'); dismiss.setAttribute('aria-label', 'Close passage and reference');
  header.append(title, dismiss);
  const label = node('label', '', 'Passage and reading reference');
  const text = node('textarea'); text.rows = 9; text.readOnly = true; text.value = citation.text; label.append(text);
  const status = node('p', 'passage-copy-status'); status.setAttribute('role', 'status');
  const actions = node('div', 'dialog-actions');
  let closed = false, busy = false;
  const copy = button('Copy passage and reference', async () => {
    if (closed || busy) return;
    busy = true; copy.disabled = true;
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      // Keep the write inside this direct click activation, including in Safari.
      await navigator.clipboard.writeText(text.value);
      if (!closed) status.textContent = 'Copied. Paste it into your notes or writing.';
    } catch {
      if (!closed) { text.focus(); text.select(); status.textContent = 'The text is selected. Use Copy from your browser or keyboard to keep the passage and reference.'; }
    } finally { busy = false; if (!closed) copy.disabled = false; }
  }, 'solid-button');
  const select = button('Select text', () => { text.focus(); text.select(); status.textContent = 'The text is selected. Use Copy from your browser or keyboard.'; }, 'outline-button');
  actions.append(copy, select);
  dialog.append(header, node('p', 'small-print', 'Checked against this Astor edition. The reference uses its supplied section and source line numbers where available.'), label, status, actions);
  document.body.append(dialog); closeOnBackdrop(dialog);
  const unsubscribe = subscribe(() => { if (getStorageStatus().scope !== scope) close(false); });
  function cleanUp(restore = true) {
    if (closed) return;
    closed = true; unsubscribe(); text.value = ''; status.textContent = ''; dialog.remove();
    if (restore) { if (returnFocus) returnFocus(); else if (focusTarget?.isConnected) focusTarget.focus({ preventScroll: true }); }
  }
  function close(restore = true) { if (closed) return; if (dialog.open) dialog.close(); cleanUp(restore); }
  dialog.addEventListener('close', () => cleanUp(getStorageStatus().scope === scope), { once: true });
  dialog.showModal(); copy.focus();
  return { dialog, close };
}
