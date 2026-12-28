import { textUnits } from '../reader/model.js';
import { readingViewportTop } from './reading-position.js';

/** Source offsets use UTF-16, while the preserved range contains a whole code point. */
export function sourceCharacterRange(text, offset) {
  if (typeof text !== 'string' || !text.length || !Number.isFinite(offset)) return null;
  let start = Math.max(0, Math.min(Math.floor(offset), text.length - 1));
  const low = value => value >= 0xdc00 && value <= 0xdfff;
  const high = value => value >= 0xd800 && value <= 0xdbff;
  if (low(text.charCodeAt(start)) && start && high(text.charCodeAt(start - 1))) --start;
  return { start, end: start + (high(text.charCodeAt(start)) && low(text.charCodeAt(start + 1)) ? 2 : 1) };
}

/** A text-node map is usable only when it reproduces the genuine source exactly. */
export function createSourceTextMap(source, nodes) {
  if (typeof source !== 'string' || !Array.isArray(nodes) || new Set(nodes).size !== nodes.length || nodes.some(node => typeof node?.data !== 'string')) return null;
  let value = '';
  const parts = nodes.map(node => { const start = value.length; value += node.data; return { node, start, end: value.length }; });
  if (value !== source) return null;
  const byNode = new Map(parts.map(part => [part.node, part]));
  return {
    offset(node, offset) {
      const part = byNode.get(node);
      return part && Number.isInteger(offset) && offset >= 0 && offset <= part.end - part.start ? part.start + offset : null;
    },
    point(offset, { end = false } = {}) {
      if (!Number.isInteger(offset) || offset < 0 || offset > source.length) return null;
      const part = parts.find(part => end ? part.start < offset && part.end >= offset : part.start <= offset && part.end > offset) ||
        (offset === 0 ? parts[0] : offset === source.length ? parts.at(-1) : null);
      return part ? { node: part.node, offset: offset - part.start } : null;
    },
  };
}

/** Clamp a preserved text line, page element or document edge to the new page extent. */
export function planReadingLayout({ anchor, rect, scrollY, maxScroll, viewportTop = 0 }) {
  if (!anchor || !Number.isFinite(scrollY) || !Number.isFinite(maxScroll)) return null;
  const clamp = value => Math.max(0, Math.min(Math.max(0, maxScroll), value));
  if (anchor.kind === 'edge') return anchor.edge === 'bottom' ? clamp(maxScroll - (Number.isFinite(anchor.distance) ? anchor.distance : 0)) : 0;
  if (rect && Number.isFinite(rect.top) && Number.isFinite(anchor.relativeTop) && Number.isFinite(viewportTop)) return clamp(scrollY + rect.top - viewportTop - anchor.relativeTop);
  return Number.isFinite(anchor.scrollY) ? clamp(anchor.scrollY) : null;
}

/** Preserve the words in view across presentation changes without source navigation. */
export function createReadingLayout({ reader, navigation } = {}) {
  if (!reader?.root) throw new Error('Reading layout needs a mounted reader.');
  const lifetime = new AbortController();
  const snapshots = new WeakSet();
  let destroyed = false, generation = 0, anchor = null, pending = false, restoring = false, settledY = null;
  let frame = 0, settleFrame = 0, fontTimer = 0, fontDeadline = 0, interaction = 0;
  let settledWidth = innerWidth, settledHeight = innerHeight;
  const listen = (target, name, handler, options = {}) => target.addEventListener(name, handler, { ...options, signal: lifetime.signal });
  const pageExtent = () => Math.max(0, document.documentElement.scrollHeight - innerHeight);
  const textRoot = () => reader.root.querySelector('#reading-text');
  const viewport = () => ({ top: readingViewportTop(reader), bottom: innerHeight - 16 });
  const visible = (rect, view) => rect && rect.width > 0 && rect.height > 0 && rect.bottom > view.top && rect.top < view.bottom;
  function mapFor(unit) {
    const root = textRoot(), element = document.getElementById(unit.id);
    if (!root || !element || !root.contains(element)) return null;
    const words = element.querySelector('.words') || element, nodes = [];
    const walker = document.createTreeWalker(words, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) nodes.push(walker.currentNode);
    const map = createSourceTextMap(unit.text, nodes);
    return map ? { element, words, map } : null;
  }
  function rangeFor(mapped, interval) {
    const start = mapped.map.point(interval.start), end = mapped.map.point(interval.end, { end: true });
    if (!start || !end) return null;
    const range = document.createRange(); range.setStart(start.node, start.offset); range.setEnd(end.node, end.offset); return range;
  }
  function rangeRect(range, view) {
    return range && [...range.getClientRects()].find(rect => visible(rect, view));
  }
  function offsetForPoint(mapped, container, offset) {
    const direct = mapped.map.offset(container, offset);
    if (direct !== null) return direct;
    if (!container || container !== mapped.words && !mapped.words.contains(container)) return null;
    try {
      const prefix = document.createRange(); prefix.selectNodeContents(mapped.words); prefix.setEnd(container, offset); return prefix.toString().length;
    } catch { return null; }
  }
  function caretOffset(mapped, rect, view) {
    const x = Math.max(1, Math.min(innerWidth - 2, rect.left + Math.min(2, rect.width / 2)));
    const y = Math.max(rect.top, view.top) + Math.max(.5, (Math.min(rect.bottom, view.bottom) - Math.max(rect.top, view.top)) / 2);
    try {
      if (document.caretPositionFromPoint) {
        const point = document.caretPositionFromPoint(x, y);
        if (point) { const offset = offsetForPoint(mapped, point.offsetNode, point.offset); if (offset !== null) return offset; }
      }
      if (document.caretRangeFromPoint) {
        const point = document.caretRangeFromPoint(x, y);
        if (point) return offsetForPoint(mapped, point.startContainer, point.startOffset);
      }
    } catch { /* Geometry below is also usable behind a native modal dialog. */ }
    return null;
  }
  function firstVisibleCharacter(unit, mapped, view) {
    const full = document.createRange(); full.selectNodeContents(mapped.words);
    const line = [...full.getClientRects()].find(rect => visible(rect, view));
    if (!line) return null;
    const caret = caretOffset(mapped, line, view);
    if (caret !== null) {
      const interval = sourceCharacterRange(unit.text, caret), range = interval && rangeFor(mapped, interval), rect = rangeRect(range, view);
      if (rect) return { ...interval, rect };
    }
    // Character rectangles are monotone in the ordinary text flow. This avoids
    // measuring thousands of prose characters when the caret API is unavailable.
    const starts = [];
    let position = 0;
    for (const character of unit.text) { starts.push(position); position += character.length; }
    let low = 0, high = starts.length;
    while (low < high) {
      const mid = (low + high) >>> 1, interval = sourceCharacterRange(unit.text, starts[mid]);
      const range = interval && rangeFor(mapped, interval), rect = range?.getBoundingClientRect();
      if (rect && rect.bottom > view.top) high = mid; else low = mid + 1;
    }
    for (let index = Math.max(0, low - 1); index < Math.min(starts.length, low + 64); ++index) {
      const interval = sourceCharacterRange(unit.text, starts[index]), range = interval && rangeFor(mapped, interval), rect = rangeRect(range, view);
      if (rect) return { ...interval, rect };
    }
    return null;
  }
  function capture() {
    const view = viewport(), root = textRoot();
    const base = { sectionId: reader.section.id, sectionIndex: reader.sectionIndex, scrollY, interaction };
    const units = textUnits(reader.section);
    // An explicit match already in view has priority over the paragraph's
    // first visible character. Moving away from the match removes that priority.
    if (root) for (const name of ['astor-edition-find']) {
      const highlight = globalThis.CSS?.highlights?.get(name);
      if (!highlight) continue;
      for (const range of highlight) {
        if (range.collapsed || !root.contains(range.startContainer)) continue;
        const unit = units.find(unit => document.getElementById(unit.id)?.contains(range.startContainer));
        const mapped = unit && mapFor(unit);
        const offset = mapped && offsetForPoint(mapped, range.startContainer, range.startOffset);
        const interval = offset !== null && offset !== undefined && sourceCharacterRange(unit.text, offset);
        const point = interval && rangeFor(mapped, interval), rect = rangeRect(point, view);
        if (rect) return { ...base, kind: 'text', unitId: unit.id, source: unit.text, ...interval, quote: unit.text.slice(interval.start, interval.end), relativeTop: rect.top - view.top };
      }
    }
    if (root) for (const unit of units) {
      const mapped = mapFor(unit);
      if (!mapped || !visible(mapped.words.getBoundingClientRect(), view)) continue;
      const point = firstVisibleCharacter(unit, mapped, view);
      if (point) return { ...base, kind: 'text', unitId: unit.id, source: unit.text, start: point.start, end: point.end, quote: unit.text.slice(point.start, point.end), relativeTop: point.rect.top - view.top };
    }
    // Headers, illustrations and end matter must stay where the reader left
    // them; an absence of visible source is never a request to visit line one.
    const maxScroll = pageExtent();
    if (scrollY <= 1) return { ...base, kind: 'edge', edge: 'top', distance: scrollY };
    if (maxScroll - scrollY <= 2) return { ...base, kind: 'edge', edge: 'bottom', distance: Math.max(0, maxScroll - scrollY) };
    const candidates = reader.root.querySelectorAll('.work-heading, .scene-heading, .scene-introduction, .reading-footer, #reading-text > *');
    for (const element of candidates) {
      const rect = element.getBoundingClientRect();
      if (visible(rect, view)) return { ...base, kind: 'element', element, relativeTop: rect.top - view.top };
    }
    return { ...base, kind: 'scroll' };
  }
  function current() { return !destroyed && anchor && reader.root.isConnected && reader.section.id === anchor.sectionId && anchor.interaction === interaction && !navigation?.restoring; }
  function geometry() {
    if (anchor.kind === 'text') {
      const unit = textUnits(reader.section).find(unit => unit.id === anchor.unitId);
      if (!unit || unit.text !== anchor.source || unit.text.slice(anchor.start, anchor.end) !== anchor.quote) return null;
      const mapped = mapFor(unit), range = mapped && rangeFor(mapped, anchor);
      if (!range) return null;
      const rects = [...range.getClientRects()];
      return rects.find(rect => rect.width > 0 && rect.height > 0) || null;
    }
    return anchor.kind === 'element' && anchor.element?.isConnected && reader.root.contains(anchor.element) && anchor.element.getClientRects().length ? anchor.element.getBoundingClientRect() : null;
  }
  function correct() {
    if (!current()) { cancel(); return false; }
    const rect = geometry();
    if (anchor.kind === 'text' && !rect) { cancel(); return false; }
    const target = planReadingLayout({ anchor, rect, scrollY, maxScroll: pageExtent(), viewportTop: readingViewportTop(reader) });
    if (target === null) return false;
    restoring = true;
    if (Math.abs(target - scrollY) > .5) window.scrollTo({ left: scrollX, top: target, behavior: 'instant' });
    settledY = scrollY; settledWidth = innerWidth; settledHeight = innerHeight; restoring = false; return true;
  }
  function clearFrames() { cancelAnimationFrame(frame); cancelAnimationFrame(settleFrame); frame = settleFrame = 0; }
  function clearFonts() { clearTimeout(fontTimer); fontTimer = 0; }
  function afterFonts(token) {
    if (!document.fonts || document.fonts.status === 'loaded' || fontDeadline <= performance.now()) return;
    clearFonts();
    fontTimer = setTimeout(() => { fontTimer = 0; }, Math.max(0, fontDeadline - performance.now()));
    document.fonts.ready.then(() => {
      // Font metrics can move the document through native scroll anchoring.
      // Actual input and source navigation already invalidate this transaction.
      if (!fontTimer || destroyed || token !== generation || !current()) return;
      clearFonts(); schedule(false);
    }).catch(() => { if (token === generation) clearFonts(); });
  }
  function schedule(waitForFonts = true) {
    const token = ++generation;
    clearFrames(); clearFonts(); pending = true;
    reader.sharedLines?.refresh();
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (token !== generation || !correct()) return;
      settleFrame = requestAnimationFrame(() => {
        settleFrame = 0;
        if (token !== generation || !correct()) return;
        pending = false;
        if (waitForFonts) afterFonts(token);
      });
    });
  }
  function cancel() { ++generation; clearFrames(); clearFonts(); anchor = null; settledY = null; pending = restoring = false; }
  for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown']) listen(window, type, () => { ++interaction; cancel(); }, { passive: true, capture: true });
  for (const type of ['popstate', 'hashchange']) listen(window, type, cancel);
  for (const type of ['astor:source-navigation', 'astor:source-restored']) listen(reader.root, type, cancel);
  const viewportChanged = () => innerWidth !== settledWidth || innerHeight !== settledHeight;
  listen(window, 'scroll', () => {
    // Independent scrolling ends the retained place. During native resize or
    // font loading the browser may anchor the page before our correction runs.
    if (anchor && !pending && !fontTimer && !viewportChanged() && settledY !== null && Math.abs(scrollY - settledY) > 1) cancel();
  }, { passive: true });
  listen(window, 'resize', () => {
    if (!anchor || destroyed) return;
    if (!pending && !viewportChanged() && settledY !== null && Math.abs(scrollY - settledY) > 1) { cancel(); return; }
    schedule();
  });
  return {
    get preserving() { return !destroyed && Boolean(anchor) && (pending || restoring || settledY !== null && Math.abs(scrollY - settledY) <= 1); },
    captureSnapshot() {
      if (destroyed || navigation?.restoring) return null;
      const snapshot = Object.freeze(capture()); snapshots.add(snapshot); return snapshot;
    },
    restoreSnapshot(snapshot) {
      if (destroyed || !snapshots.has(snapshot) || reader.section.id !== snapshot.sectionId || navigation?.restoring) return false;
      cancel(); anchor = { ...snapshot, interaction };
      fontDeadline = performance.now() + 2500; schedule(); return true;
    },
    preserve(change) {
      if (typeof change !== 'function') throw new TypeError('A reading layout change must be a function.');
      if (destroyed || navigation?.restoring) return change();
      if (!anchor || reader.section.id !== anchor.sectionId || !pending && settledY !== null && Math.abs(scrollY - settledY) > 1) anchor = capture();
      fontDeadline = performance.now() + 2500;
      try { return change(); }
      finally { if (anchor && !destroyed) schedule(); }
    },
    cancel,
    destroy() { if (destroyed) return; cancel(); destroyed = true; lifetime.abort(); },
  };
}
