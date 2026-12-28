import { createEditionContentsIndex, queryEditionContents, EDITION_CONTENTS_PAGE_SIZE } from './edition-contents.js';

export const READER_CONTENTS_PAGE_SIZE = EDITION_CONTENTS_PAGE_SIZE;

/** Index already loaded source sections without copying or changing their contents. */
export function createReaderContentsIndex(edition) {
  const index = createEditionContentsIndex(edition?.sections), labelCounts = new Map();
  for (const entry of index.entries) labelCounts.set(entry.ariaLabel, (labelCounts.get(entry.ariaLabel) || 0) + 1);
  for (const entry of index.entries) {
    entry.readerLabel = labelCounts.get(entry.ariaLabel) > 1
      ? `${entry.ariaLabel} · section ${entry.index + 1} of ${index.entries.length}`
      : entry.ariaLabel;
  }
  return index;
}

/**
 * The reading position belongs to the source, independently of the current query.
 * An unavailable ID stays unavailable; its spelling or former index cannot select
 * a different chapter, scene or poem.
 */
export function queryReaderContents(index, state = {}, currentSectionId) {
  const view = queryEditionContents(index, state);
  const entry = typeof currentSectionId === 'string' && currentSectionId
    ? index.entries.find(item => item.section.id === currentSectionId)
    : undefined;
  const current = entry ? {
    index: entry.index,
    section: entry.section,
    groupKey: entry.groupKey,
    page: Math.floor(entry.index / READER_CONTENTS_PAGE_SIZE),
  } : null;
  return {
    ...view,
    current,
    currentVisible: Boolean(current && view.entries.some(item => item.index === current.index)),
    resetToCurrent: current ? { query: '', group: 'all', page: current.page } : null,
  };
}

/** Convenience for a single view; retain an index when the query changes often. */
export function deriveReaderContents(edition, currentSectionId, state = {}) {
  return queryReaderContents(createReaderContentsIndex(edition), state, currentSectionId);
}
