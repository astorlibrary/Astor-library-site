import { textUnits } from '../reader/model.js';

const STATE_KEY = 'astorReadingPosition';

/** Explicit source links take precedence over a personal reading position. */
export function resolveReadingTarget(edition, url, progress, { resume = true } = {}) {
  url = new URL(url, 'https://astor.invalid/');
  let hash = url.hash.slice(1);
  try { hash = decodeURIComponent(hash); } catch { /* An invalid external fragment has no source match. */ }
  const unitId = url.searchParams.get('unit');
  const noteId = url.searchParams.get('note');
  const explicit = Boolean(hash || unitId || noteId);
  let index = edition.sections.findIndex(section => section.id === hash);
  if (index < 0 && !hash && unitId) index = edition.sections.findIndex(section => textUnits(section).some(unit => unit.id === unitId));
  if (index < 0 && !hash && noteId) index = edition.sections.findIndex(section => section.notes.some(note => note.id === noteId));
  if (!explicit && resume && progress) index = edition.sections.findIndex(section => section.id === progress.sectionId);
  index = Math.max(0, index);
  const section = edition.sections[index];
  const validUnit = id => textUnits(section).some(unit => unit.id === id);
  const note = section.notes.find(item => item.id === noteId);
  return {
    sectionIndex: index, sectionId: section.id,
    ...(unitId && validUnit(unitId) ? { unitId } : note?.anchors?.[0]?.unitId && validUnit(note.anchors[0].unitId) ? { unitId: note.anchors[0].unitId } : !explicit && resume && validUnit(progress?.unitId) ? { unitId: progress.unitId } : {}),
    ...(note ? { noteId: note.id } : {}), explicit,
  };
}

/** A section change must not carry another section's passage or annotation. */
export function readingPositionURL(url, position) {
  const next = new URL(url, 'https://astor.invalid/');
  for (const name of ['unit', 'note', 'resume']) next.searchParams.delete(name);
  if (position.unitId) next.searchParams.set('unit', position.unitId);
  if (position.noteId) next.searchParams.set('note', position.noteId);
  next.hash = position.sectionId;
  return next;
}

/** History offsets belong only to the exact source address that recorded them. */
export function readingHistoryTarget(edition, url, state) {
  const target = resolveReadingTarget(edition, url, null, { resume: false });
  if (state?.editionId !== edition.id || state.sectionId !== target.sectionId ||
      (state.unitId || undefined) !== target.unitId || (state.noteId || undefined) !== target.noteId) return target;
  return { ...target, ...(Number.isFinite(state.offset) ? { offset: state.offset } : {}) };
}

/** No visible source text means no new reading position; never fall back to line one. */
export function firstVisibleReadingUnit(entries, top, bottom) {
  return entries.find(entry => entry.bottom > top && entry.top < bottom && entry.bottom > entry.top) || null;
}

export function readingViewportTop(reader) {
  let top = 12;
  for (const bar of reader.root.querySelectorAll('.reader-toolbar, .edition-find-context')) {
    const rect = bar.getBoundingClientRect(), style = getComputedStyle(bar), inset = parseFloat(style.top) || 0;
    if (style.position === 'sticky' && rect.top <= inset + 1 && rect.bottom > 0) top = Math.max(top, rect.bottom + 12);
  }
  return top;
}

export function currentReadingAnchor(reader) {
  const text = reader.root.querySelector('#reading-text');
  const top = readingViewportTop(reader), bottom = innerHeight - 16;
  const area = text.getBoundingClientRect();
  if (area.bottom <= top || area.top >= bottom) return null;
  const entries = textUnits(reader.section).flatMap(unit => {
    const node = document.getElementById(unit.id);
    if (!node || !text.contains(node)) return [];
    const rect = (node.querySelector('.words') || node).getBoundingClientRect();
    return [{ unitId: unit.id, top: rect.top, bottom: rect.bottom }];
  });
  const visible = firstVisibleReadingUnit(entries, top, bottom);
  return visible ? { sectionId: reader.section.id, sectionIndex: reader.sectionIndex, unitId: visible.unitId, offset: visible.top } : null;
}

/** Adds exact history restoration around the approved reader without changing its renderer. */
export function createReadingNavigation({ edition, reader, onRestore = () => {}, onNavigate = () => {} }) {
  const originalNavigate = reader.navigate;
  let generation = 0, restoring = false, destroyed = false, restoredScrollY = null, interactions = 0, fontTimer;
  const abort = new AbortController();
  const listen = (type, callback) => window.addEventListener(type, callback, { signal: abort.signal });
  for (const type of ['wheel', 'pointerdown', 'touchstart', 'keydown']) listen(type, () => { ++interactions; });
  function replace(position, { note = false } = {}) {
    const url = readingPositionURL(location.href, { ...position, ...(note ? { noteId: position.noteId } : { noteId: undefined }) });
    history.replaceState({ ...history.state, [STATE_KEY]: { ...position, editionId: edition.id } }, '', url);
  }
  function remember(anchor = currentReadingAnchor(reader)) {
    if (destroyed || restoring || !anchor || restoredScrollY !== null && Math.abs(scrollY - restoredScrollY) < 1) return false;
    replace(anchor);
    return true;
  }
  function noteTarget(position) {
    if (!position.noteId) { if (reader.notesDialog.open) reader.notesDialog.close(); return; }
    const index = reader.section.notes.findIndex(note => note.id === position.noteId);
    if (index >= 0) {
      // Following an explicit annotation is an intentional request to read it.
      // Personal preferences are persisted by the tools only after identity settles.
      if (!reader.preferences.notes) { reader.preferences.notes = true; reader.applyPreferences(); }
      reader.noteIndex = index; reader.updateNote();
      if (reader.mobile.matches && !reader.notesDialog.open) reader.notesDialog.showModal();
      reader.root.querySelector(reader.mobile.matches ? '.mobile-note-detail .note-lemma' : '.note-detail .note-lemma')?.focus({ preventScroll: true });
    }
  }
  function sourceElement(unitId){return unitId&&(document.getElementById(unitId)||unitId===reader.section.titleUnit?.id&&reader.root.querySelector('#section-heading'));}
  function rememberRestoredView(position){
    const element=sourceElement(position.unitId);
    if(element){const offset=(element.querySelector('.words')||element).getBoundingClientRect().top;replace({...position,offset},{note:Boolean(position.noteId)});}
  }
  function scrollToPosition(position, historyPosition) {
    const target = sourceElement(position.unitId);
    if (target) {
      target.tabIndex = -1; target.focus({ preventScroll: true });
      const rect = (target.querySelector('.words') || target).getBoundingClientRect();
      if (historyPosition && Number.isFinite(position.offset)) window.scrollTo({ top: scrollY + rect.top - position.offset, behavior: 'instant' });
      else target.scrollIntoView({ block: 'center', behavior: 'instant' });
    } else window.scrollTo({ top: 0, behavior: 'instant' });
  }
  function correctAfterFonts(position, token, historyPosition, interaction) {
    if (!document.fonts || document.fonts.status === 'loaded') return;
    clearTimeout(fontTimer);
    let timer;
    const bound = new Promise(resolve => { timer = setTimeout(() => resolve(false), 2500); fontTimer = timer; });
    Promise.race([document.fonts.ready.then(() => true), bound]).then(loaded => {
      clearTimeout(timer);
      if (!loaded || destroyed || token !== generation || interaction !== interactions || restoredScrollY === null || Math.abs(scrollY - restoredScrollY) > 1) return;
      requestAnimationFrame(() => {
        if (destroyed || token !== generation || interaction !== interactions) return;
        scrollToPosition(position, historyPosition); noteTarget(position);
        reader.root.dispatchEvent(new CustomEvent('astor:source-restored',{detail:{position,historyPosition}}));rememberRestoredView(position);restoredScrollY = scrollY;
      });
    });
  }
  function restore(position, { historyPosition = false, record = true } = {}) {
    const token = ++generation;
    const interaction = interactions;
    restoring = true;
    // Cancel a smooth "go to start" immediately, before restoring a source anchor.
    window.scrollTo({ top: scrollY, behavior: 'instant' });
    requestAnimationFrame(() => {
      if (destroyed || token !== generation) return;
      if (!position.noteId && reader.notesDialog.open) reader.notesDialog.close();
      if (reader.sectionIndex !== position.sectionIndex) originalNavigate.call(reader, position.sectionIndex, false);
      requestAnimationFrame(() => {
        if (destroyed || token !== generation) return;
        scrollToPosition(position, historyPosition);
        replace(position, { note: Boolean(position.noteId) });
        noteTarget(position);
        restoredScrollY = scrollY;
        restoring = false;
        onRestore(position, { record });
        reader.root.dispatchEvent(new CustomEvent('astor:source-restored',{detail:{position,historyPosition}}));
        rememberRestoredView(position);
        restoredScrollY = scrollY;
        correctAfterFonts(position, token, historyPosition, interaction);
      });
    });
  }
  function fromLocation() {
    return readingHistoryTarget(edition, location.href, history.state?.[STATE_KEY]);
  }
  reader.navigate = function (index, writeHistory = true) {
    if (!edition.sections[index]) return;
    if (writeHistory) {
      remember();
      ++generation; restoring = false; restoredScrollY = null;
      if (reader.notesDialog.open) reader.notesDialog.close();
      originalNavigate.call(reader, index, true);
      reader.root.dispatchEvent(new CustomEvent('astor:source-navigation'));
      // The original reader owns section rendering; this layer owns passage URLs.
      replace({ sectionId: reader.section.id, sectionIndex: reader.sectionIndex });
      onNavigate({ sectionId: reader.section.id, sectionIndex: reader.sectionIndex });
    } else {
      originalNavigate.call(reader, index, false);
      restore(fromLocation(), { historyPosition: true });
    }
  };
  // popstate also handles history entries whose section hash is unchanged.
  listen('popstate', () => restore(fromLocation(), { historyPosition: true }));
  // Direct hash edits render through the reader's own hashchange listener first.
  listen('hashchange', () => { if (!restoring) restore(fromLocation(), { historyPosition: true }); });
  return {
    get restoring() { return restoring; },
    setCallbacks(callbacks = {}) {
      if (typeof callbacks.onRestore === 'function') onRestore = callbacks.onRestore;
      if (typeof callbacks.onNavigate === 'function') onNavigate = callbacks.onNavigate;
    },
    start(progress, { resume = true, preserveCurrent = false, initialAnchor = null, record = true } = {}) {
      if (preserveCurrent) { if (initialAnchor) restore(initialAnchor, { historyPosition: true, record: false }); else remember(); return; }
      restore(resolveReadingTarget(edition, location.href, progress, { resume }), { record });
    },
    remember,
    goTo(position, { from } = {}) {
      if (destroyed || !Number.isInteger(position?.sectionIndex)) return false;
      const section = edition.sections[position.sectionIndex];
      if (!section || position.unitId && !textUnits(section).some(unit => unit.id === position.unitId) || position.noteId && !section.notes.some(note => note.id === position.noteId)) return false;
      const target = resolveReadingTarget(edition, readingPositionURL(location.href, { ...position, sectionId: section.id }), null, { resume: false });
      const originSection = from && edition.sections[from.sectionIndex];
      const origin = originSection && from && originSection.id === from.sectionId && originSection.id === reader.section.id &&
        textUnits(originSection).some(unit => unit.id === from.unitId) ? from : undefined;
      remember(origin);
      history.pushState(null, '', readingPositionURL(location.href, target));
      reader.root.dispatchEvent(new CustomEvent('astor:source-navigation'));
      restore(target);
      return true;
    },
    cancel() { ++generation; restoring = false; restoredScrollY = null; clearTimeout(fontTimer); },
    destroy() { destroyed = true; ++generation; clearTimeout(fontTimer); abort.abort(); reader.navigate = originalNavigate; },
  };
}
