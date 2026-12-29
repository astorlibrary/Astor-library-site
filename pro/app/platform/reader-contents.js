import { node, button } from './ui.js';
import { createReaderContentsIndex, queryReaderContents, READER_CONTENTS_PAGE_SIZE } from './reader-contents-model.js';
import { currentReadingAnchor } from './reading-position.js';
import { subscribe } from './storage.js';
import { contentsSubtitle, contentsCount } from './edition-contents.js';
import { contentsLines } from './section-label.js';

/** Enhance the mounted reader's navigation; the original renderer still owns source changes. */
export function initReaderContents({ edition, reader, layout, editionLabel = edition.title }) {
  const root = reader.root, dialog = reader.contentsDialog, trigger = root.querySelector('.contents-button');
  const sidebar = root.querySelector('.edition-nav'), modalContents = dialog.querySelector('.dialog-contents');
  const index = createReaderContentsIndex(edition), lifetime = new AbortController();
  const original = [sidebar, modalContents].map(target => ({ target, nodes: [...target.childNodes] }));
  const originalTrigger = ['aria-controls', 'aria-expanded', 'aria-keyshortcuts'].map(name => [name, trigger.getAttribute(name)]);
  const originalId = dialog.id;
  const listen = (target, name, handler, options = {}) => target.addEventListener(name, handler, { ...options, signal: lifetime.signal });
  let state = { query: '', group: 'all', page: Math.floor(reader.sectionIndex / READER_CONTENTS_PAGE_SIZE) };
  let views = [], epoch = 0, destroyed = false, opening = null, lastSection;
  const otherModal = () => [...document.querySelectorAll('dialog:modal')].some(item => item !== dialog);
  const entryForCurrent = () => index.entries.find(entry => entry.section.id === reader.section.id);
  dialog.id ||= 'reader-contents';
  trigger.setAttribute('aria-controls', dialog.id); trigger.setAttribute('aria-expanded', 'false');
  trigger.setAttribute('aria-keyshortcuts', 'Alt+Shift+C');

  function createView(target, kind) {
    const viewLifetime = new AbortController();
    const version = epoch, wrapper = node('div', `reader-contents-view reader-contents-${kind}`);
    const live = () => !destroyed && epoch === version && wrapper.isConnected;
    const reveal = button('', () => {
      if (!live()) return;
      const view = queryReaderContents(index, state, reader.section.id);
      if (!view.resetToCurrent) return;
      state = view.resetToCurrent; draw();
      wrapper.querySelector('.section-link[aria-current="page"]')?.focus({ preventScroll: true });
      showCurrent(kind);
    }, 'reader-contents-reveal');
    const controls = node('div', 'reader-contents-controls');
    const searchLabel = node('div', 'reader-contents-search');
    const search = node('input'); search.type = 'search'; search.maxLength = 200; search.autocomplete = 'off'; search.placeholder = 'Find in the contents';
    search.setAttribute('aria-label', 'Find in the contents'); searchLabel.append(search);
    const partLabel = node('div', 'reader-contents-part');
    const part = node('select'); part.setAttribute('aria-label', 'Part'); part.append(new Option('All parts', 'all'));
    for (const group of index.groups) {
      part.append(new Option(group.part || index.entries[group.start].label, group.key));
    }
    partLabel.append(part); partLabel.hidden = index.groups.length < 2; controls.append(searchLabel, partLabel);
    const count = node('p', 'reader-contents-count'); count.setAttribute('role', 'status'); count.setAttribute('aria-atomic', 'true');
    const results = node('nav', 'section-list reader-contents-results'); results.setAttribute('aria-label', 'Reading sections');
    const pages = node('nav', 'reader-contents-paging'); pages.setAttribute('aria-label', 'Contents pages');
    const previous = button('Previous sections', () => { if (live() && !previous.disabled) change({ page: state.page - 1 }); }, 'reader-contents-page-button');
    const position = node('span', 'reader-contents-page');
    const next = button('Next sections', () => { if (live() && !next.disabled) change({ page: state.page + 1 }); }, 'reader-contents-page-button');
    pages.append(previous, position, next); wrapper.append(controls, count, reveal, results, pages);
    controls.hidden = index.entries.length < 8;
    if (edition.scope) wrapper.append(node('p', 'scope-note', `Reader preview\n${edition.scope} only`));
    search.addEventListener('input', () => { if (live()) change({ query: search.value, page: 0 }); }, { signal: viewLifetime.signal });
    part.addEventListener('change', () => { if (live()) change({ group: part.value, page: 0 }); }, { signal: viewLifetime.signal });
    target.replaceChildren(wrapper);
    return { cleanup: () => viewLifetime.abort(), kind, wrapper, reveal, search, part, count, results, pages, previous, position, next };
  }
  function updateCurrent(view, result) {
    // The way back to the place being read, when a search or a page has hidden it.
    const entry = entryForCurrent();
    view.reveal.hidden = !entry || result.currentVisible;
    view.reveal.textContent = entry ? `Back to ${entry.readerLabel}` : '';
    for (const control of view.results.querySelectorAll('[data-section]')) {
      if (Number(control.dataset.section) === result.current?.index) control.setAttribute('aria-current', 'page');
      else control.removeAttribute('aria-current');
    }
  }
  function draw({ results = true } = {}) {
    if (destroyed) return;
    const result = queryReaderContents(index, state, reader.section.id); state = result.state;
    for (const view of views) {
      const active = document.activeElement;
      const focusedPager = [view.previous, view.next].includes(active) ? active : null;
      if (view.search.value !== state.query) view.search.value = state.query;
      view.part.value = state.group;
      view.count.textContent = contentsCount(result); view.count.classList.toggle('sr-only', !state.query && result.pageCount <= 1);
      view.count.setAttribute('aria-live', dialog.open && view.kind === 'sidebar' ? 'off' : 'polite');
      if (results) {
        view.results.replaceChildren();
        for (const group of result.groups) {
          const element = node('div', 'reader-contents-group'); element.dataset.contentsGroup = group.key;
          if (group.part) element.append(node('h3', 'reader-contents-group-title', group.part));
          const lines = contentsLines(group.entries, group.part);
          for (const [place, entry] of group.entries.entries()) {
            const control = node('button', 'section-link'); control.type = 'button'; control.dataset.section = entry.index;
            control.setAttribute('aria-label', entry.readerLabel);
            control.append(node('span', 'section-title', lines[place].title));
            const { detail } = lines[place], subtitle = detail ?? contentsSubtitle(entry);
            if (subtitle) control.append(node('span', 'reader-contents-section-title', subtitle));
            if (entry.section.location && detail === null) control.append(node('span', 'section-location', entry.section.location));
            element.append(control);
          }
          view.results.append(element);
        }
        if (!result.total) {
          const empty = node('div', 'reader-contents-empty'); empty.append(node('p', '', 'Try another word.'));
          empty.append(button('Show the whole contents', () => {
            if (!view.wrapper.isConnected || destroyed) return;
            change({ query: '', group: 'all', page: 0 }); view.search.focus({ preventScroll: true });
          }, 'reader-contents-reveal')); view.results.append(empty);
        }
      }
      view.pages.hidden = result.pageCount <= 1;
      view.previous.disabled = !state.page; view.next.disabled = state.page + 1 >= result.pageCount;
      view.position.textContent = result.pageCount ? `Page ${state.page + 1} of ${result.pageCount}` : '';
      updateCurrent(view, result);
      if (focusedPager && (focusedPager.disabled || view.pages.hidden)) {
        const available = !view.pages.hidden && (!view.previous.disabled ? view.previous : !view.next.disabled ? view.next : null);
        if (available) available.focus({ preventScroll: true });
        else { view.count.tabIndex = -1; view.count.focus({ preventScroll: true }); }
      }
    }
  }
  /** Bring the section being read into view in its own list, and nothing else. */
  function showCurrent(kind) {
    const view = views.find(item => item.kind === kind), selected = view?.wrapper.querySelector('.section-link[aria-current="page"]');
    const scroller = kind === 'dialog' ? dialog : sidebar;
    if (!selected || !scroller.clientHeight) return;
    const rect = selected.getBoundingClientRect(), area = scroller.getBoundingClientRect();
    if (rect.top < area.top + 90 || rect.bottom > area.bottom - 40) scroller.scrollTop += rect.top - area.top - Math.max(90, scroller.clientHeight * .35);
  }
  function change(patch) { state = { ...state, ...patch }; draw(); }
  function mountViews() { for (const view of views) view.cleanup(); views = [createView(sidebar, 'sidebar'), createView(modalContents, 'dialog')]; draw(); }
  function synchronize() {
    if (destroyed) return;
    const entry = entryForCurrent();
    if (entry) {
      document.title = `${editionLabel} · ${entry.readerLabel} · Astor Pro`;
    }
    if (lastSection === reader.section.id) return;
    lastSection = reader.section.id;
    const follow = !dialog.open && !state.query && state.group === 'all' && !views.some(view => view.wrapper.contains(document.activeElement));
    const page = Math.floor(reader.sectionIndex / READER_CONTENTS_PAGE_SIZE), changed = follow && state.page !== page;
    if (changed) state = { ...state, page };
    draw({ results: changed });
    if (follow) showCurrent('sidebar');
  }
  function returnToReading(session) {
    if (destroyed || session.epoch !== epoch || session.navigating || session.sectionId !== reader.section.id || otherModal()) return;
    const target = session.invoker?.isConnected && session.invoker.getClientRects().length ? session.invoker : trigger;
    target.focus({ preventScroll: true });
    if (session.viewport && layout?.restoreSnapshot(session.viewport)) return;
    const element = session.anchor && document.getElementById(session.anchor.unitId);
    if (element && root.querySelector('#reading-text').contains(element)) {
      const rect = (element.querySelector('.words') || element).getBoundingClientRect();
      window.scrollBy({ top: rect.top - session.anchor.offset, behavior: 'instant' });
    } else window.scrollTo({ top: session.scroll, behavior: 'instant' });
  }
  function finishClose() {
    if (dialog.open) return;
    trigger.setAttribute('aria-expanded', 'false');
    const session = opening; opening = null;
    if (session) returnToReading(session);
  }
  function close({ boundary = false } = {}) {
    if (boundary) opening = null;
    if (dialog.open) dialog.close(); finishClose();
  }
  function open(invoker = document.activeElement) {
    if (destroyed || otherModal()) return false;
    if (!dialog.open) {
      opening = { epoch, invoker, viewport: layout?.captureSnapshot(), anchor: currentReadingAnchor(reader), scroll: scrollY, sectionId: reader.section.id, navigating: false };
      const previousPage = state.page;
      if (!state.query && state.group === 'all') {
        const result = queryReaderContents(index, state, reader.section.id);
        if (result.resetToCurrent) state = result.resetToCurrent;
      }
      draw({ results: state.page !== previousPage }); dialog.showModal(); trigger.setAttribute('aria-expanded', 'true');
      dialog.scrollTop = 0; showCurrent('dialog');
    }
    const view = views.find(item => item.kind === 'dialog');
    // A phone's keyboard would cover the list: go to the place being read there.
    (matchMedia('(pointer: coarse)').matches || !view.search.getClientRects().length ? view.wrapper.querySelector('.section-link[aria-current="page"]') || view.search : view.search).focus({ preventScroll: true }); return true;
  }
  listen(root, 'click', event => {
    const target = event.target.closest?.('button'); if (!target || !root.contains(target)) return;
    if (target.dataset.action === 'contents') { event.preventDefault(); event.stopImmediatePropagation(); open(target); return; }
    if (target.dataset.action === 'close-contents') { event.preventDefault(); event.stopImmediatePropagation(); close(); return; }
    const wrapper = target.closest('.reader-contents-view');
    if (wrapper && target.dataset.section !== undefined) {
      const sourceIndex = Number(target.dataset.section);
      if (destroyed || !views.some(view => view.wrapper === wrapper) || otherModal() || !Number.isInteger(sourceIndex) || !edition.sections[sourceIndex] || dialog.open && !dialog.contains(target)) {
        event.preventDefault(); event.stopImmediatePropagation(); return;
      }
      if (opening) opening.navigating = true;
    }
  }, { capture: true });
  listen(dialog, 'keydown', event => {
    if (event.key === 'Escape' && !event.isComposing && event.target.matches('input[type="search"]')) {
      event.preventDefault(); event.stopPropagation(); close();
    }
  });
  listen(dialog, 'cancel', event => { event.preventDefault(); close(); });
  listen(dialog, 'close', finishClose);
  listen(dialog, 'click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) close();
    else if (!dialog.open) finishClose();
  });
  listen(document, 'keydown', event => {
    if (event.defaultPrevented || event.isComposing || !event.altKey || !event.shiftKey || event.ctrlKey || event.metaKey || event.code !== 'KeyC') return;
    if (event.target?.isContentEditable || event.target?.closest?.('input,textarea,select,[contenteditable="true"],[contenteditable=""]') || otherModal()) return;
    event.preventDefault(); open(document.activeElement);
  });
  listen(root, 'astor:source-navigation', () => { if (opening) opening.navigating = true; synchronize(); });
  listen(root, 'astor:source-restored', () => { if (opening) opening.navigating = true; synchronize(); });
  const observer = new MutationObserver(synchronize); observer.observe(root.querySelector('#reading-text'), { childList: true });
  const unsubscribe = subscribe((_records, detail) => {
    if (detail.reason !== 'scope') return;
    ++epoch; close({ boundary: true }); state = { query: '', group: 'all', page: Math.floor(reader.sectionIndex / READER_CONTENTS_PAGE_SIZE) }; mountViews();
  });
  mountViews(); synchronize();
  return {
    open, close,
    getState() { return { ...state }; },
    destroy() {
      if (destroyed) return; close({ boundary: true }); destroyed = true; ++epoch;
      lifetime.abort(); unsubscribe(); observer.disconnect(); for (const view of views) view.cleanup();
      for (const { target, nodes } of original) target.replaceChildren(...nodes);
      for (const [name, value] of originalTrigger) { if (value === null) trigger.removeAttribute(name); else trigger.setAttribute(name, value); }
      dialog.id = originalId;
    },
  };
}
