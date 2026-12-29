/** Personal notebook filtering and ordering. No storage, source loading or DOM access. */
const text = value => typeof value === 'string' ? value : '';
const normalise = value => text(value).normalize('NFKD').replace(/\p{M}/gu, '').replace(/['‘’ʼ]/g, '').replace(/\s+/gu, ' ').trim().toLocaleLowerCase('en');
const compare = (first, second) => text(first).localeCompare(text(second), 'en', { sensitivity: 'base', ignorePunctuation: true }) || text(first).localeCompare(text(second), 'en');
const time = value => {
  const parsed = typeof value === 'string' ? Date.parse(value) : NaN;
  return Number.isFinite(parsed) ? parsed : null;
};
const position = value => Number.isInteger(value) && value >= 0 ? value : Number.MAX_SAFE_INTEGER;

/**
 * Return a new array containing the original records, without changing them.
 * Edition and section filters match exact IDs; "all" selects every identity.
 * Missing kind is a legacy highlight. A colour filter selects highlights only.
 *
 * sourceOrder may be Map<unitId, index> for one loaded reader, or
 * Map<editionId, Map<unitId, index>> when several editions have been loaded.
 * Without unit ordering, source sorting retains catalogue section order and
 * uses saved offsets, dates and IDs as deterministic fallbacks. It never guesses
 * a source unit's location from its ID or loads an edition to infer one.
 */
export function queryNotebook(marks, options = {}) {
  if (!Array.isArray(marks)) return [];
  const values = options && typeof options === 'object' ? options : {};
  const books = new Map();
  for (const book of Array.isArray(values.books) ? values.books : []) {
    if (!book || typeof book.id !== 'string' || books.has(book.id)) continue;
    const sections = new Map();
    for (const [index, section] of (Array.isArray(book.sections) ? book.sections : []).entries()) {
      if (section && typeof section.id === 'string' && !sections.has(section.id)) sections.set(section.id, { section, index });
    }
    books.set(book.id, { book, sections });
  }
  const exact = value => typeof value === 'string' && value ? value : 'all';
  const edition = exact(values.edition), section = exact(values.section);
  const kind = ['all', 'notes', 'highlight', 'bookmark'].includes(values.kind) ? values.kind : 'all';
  const color = ['all', 'gold', 'sage', 'rose'].includes(values.color) ? values.color : 'all';
  const sort = ['recent', 'oldest', 'updated', 'source'].includes(values.sort) ? values.sort : 'recent';
  const query = normalise(values.query);
  const sourceOrder = values.sourceOrder instanceof Map ? values.sourceOrder : null;
  const rows = [];
  for (const [index, mark] of marks.entries()) {
    if (!mark || typeof mark !== 'object' || Array.isArray(mark)) continue;
    const markKind = mark.kind === 'bookmark' ? 'bookmark' : 'highlight';
    if (edition !== 'all' && mark.editionId !== edition || section !== 'all' && mark.sectionId !== section) continue;
    if (kind === 'notes' && !text(mark.note).trim() || ['highlight', 'bookmark'].includes(kind) && markKind !== kind) continue;
    if (color !== 'all' && (markKind !== 'highlight' || mark.color !== color)) continue;
    const entry = books.get(mark.editionId), location = entry?.sections.get(mark.sectionId);
    if (query && !normalise([mark.quote, mark.note, entry?.book.title, entry?.book.author, location?.section.label, location?.section.title, location?.section.part].map(text).join(' ')).includes(query)) continue;
    const nestedOrder = sourceOrder?.get(mark.editionId);
    const unitOrder = nestedOrder instanceof Map ? nestedOrder : sourceOrder;
    const created = time(mark.createdAt) ?? 0;
    rows.push({ mark, index, entry, location, unitIndex: position(unitOrder?.get(mark.unitId)), created, updated: time(mark.updatedAt) ?? created });
  }
  const tie = (first, second) => compare(first.mark.id, second.mark.id) || first.index - second.index;
  rows.sort((first, second) => {
    if (sort === 'source') {
      // Preserve older or temporarily unavailable records after known editions.
      const byKnownEdition = Number(!first.entry) - Number(!second.entry);
      if (byKnownEdition) return byKnownEdition;
      const byTitle = compare(first.entry?.book.title, second.entry?.book.title);
      if (byTitle) return byTitle;
      const byEdition = compare(first.mark.editionId, second.mark.editionId);
      if (byEdition) return byEdition;
      const byKnownSection = Number(!first.location) - Number(!second.location);
      if (byKnownSection) return byKnownSection;
      const bySection = (first.location?.index ?? 0) - (second.location?.index ?? 0) || compare(first.mark.sectionId, second.mark.sectionId);
      if (bySection) return bySection;
      const byUnit = first.unitIndex - second.unitIndex;
      if (byUnit) return byUnit;
      return position(first.mark.start) - position(second.mark.start) || first.created - second.created || tie(first, second);
    }
    return (sort === 'oldest' ? first.created - second.created : sort === 'updated' ? second.updated - first.updated : second.created - first.created) || tie(first, second);
  });
  return rows.map(row => row.mark);
}
