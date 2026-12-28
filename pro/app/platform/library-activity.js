/** Personal catalogue activity. No storage, source loading or DOM access. */
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const own = (value, key) => record(value) && Object.hasOwn(value, key) ? value[key] : undefined;
const timestamp = value => {
  const parsed = typeof value === 'string' ? Date.parse(value) : NaN;
  return Number.isFinite(parsed) ? parsed : null;
};
const activities = ['all', 'with-place', 'without-place', 'with-passages', 'with-notes'];

/**
 * Associate personal records with exact public edition IDs. A saved place can
 * outlive a section: retain that record without guessing a replacement section.
 * Entry counts describe saved records, not independently verified source text.
 */
export function indexLibraryActivity(books, state = {}) {
  const index = new Map();
  const progress = own(state, 'progress');
  for (const book of Array.isArray(books) ? books : []) {
    const id = own(book, 'id');
    if (typeof id !== 'string' || !id || index.has(id)) continue;
    const savedPlace = own(progress, id);
    const place = record(savedPlace) ? savedPlace : null;
    const sectionId = own(place, 'sectionId');
    const sections = own(book, 'sections');
    const section = typeof sectionId === 'string' && Array.isArray(sections)
      ? sections.find((item, position) => Object.hasOwn(sections, position) && own(item, 'id') === sectionId) || null
      : null;
    index.set(id, { place, section, entryCount: 0, noteCount: 0, lastReadAt: timestamp(own(place, 'updatedAt')) });
  }
  const marks = own(state, 'marks');
  if (Array.isArray(marks)) {
    for (let position = 0; position < marks.length; position += 1) {
      if (!Object.hasOwn(marks, position)) continue;
      const mark = marks[position], entry = index.get(own(mark, 'editionId'));
      if (!entry) continue;
      entry.entryCount += 1;
      const note = own(mark, 'note');
      if (typeof note === 'string' && note.trim()) entry.noteCount += 1;
    }
  }
  return index;
}

const activityEntry = (book, index) => index instanceof Map ? index.get(own(book, 'id')) : undefined;
const matchesActivity = (entry, activity) => {
  if (activity === 'with-place') return record(own(entry, 'place'));
  if (activity === 'without-place') return !record(own(entry, 'place'));
  if (activity === 'with-passages') return own(entry, 'entryCount') > 0;
  if (activity === 'with-notes') return own(entry, 'noteCount') > 0;
  return true;
};

/**
 * Filter an already ordered catalogue. Title/author ordering belongs to catalogue
 * discovery; only recent activity reorders this copy, with undated places last.
 */
export function filterLibraryActivity(books, options = {}) {
  const index = own(options, 'index'), sort = own(options, 'sort') ?? 'title';
  const activity = activities.includes(own(options, 'activity')) ? options.activity : 'all';
  const matches = (Array.isArray(books) ? books : []).filter(book => matchesActivity(activityEntry(book, index), activity));
  if (sort === 'recent') {
    const time = book => {
      const value = own(activityEntry(book, index), 'lastReadAt');
      return typeof value === 'number' && Number.isFinite(value) ? value : null;
    };
    matches.sort((first, second) => {
      const left = time(first), right = time(second);
      if (left === null) return right === null ? 0 : 1;
      return right === null ? -1 : right - left;
    });
  }
  return matches;
}

/** Counts are contextual to the supplied catalogue subset, never the whole state. */
export function libraryActivityCounts(books, index) {
  const counts = { all: 0, 'with-place': 0, 'without-place': 0, 'with-passages': 0, 'with-notes': 0 };
  for (const book of Array.isArray(books) ? books : []) {
    const entry = activityEntry(book, index);
    counts.all += 1;
    for (const activity of activities.slice(1)) if (matchesActivity(entry, activity)) counts[activity] += 1;
  }
  return counts;
}
