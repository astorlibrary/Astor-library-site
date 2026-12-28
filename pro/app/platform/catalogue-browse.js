// Catalogue discovery uses the published bibliographic labels as supplied.
// These helpers do not read the browser, personal storage or edition content.
const normalise = value => String(value).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, '').toLocaleLowerCase();
const alphabetically = (first, second) => first.localeCompare(second, 'en', { ignorePunctuation: true });
const named = value => typeof value === 'string' && Boolean(value.trim());

function countLabels(books, labelsFor) {
  const counts = new Map();
  for (const book of books) {
    // A repeated collection label on one edition is still one edition.
    for (const name of new Set(labelsFor(book).filter(named))) counts.set(name, (counts.get(name) || 0) + 1);
  }
  return [...counts].map(([name, count]) => ({ name, count })).sort((first, second) => alphabetically(first.name, second.name));
}

/** Exact source collection names; a book may belong to several collections. */
export function catalogueCollections(books) {
  return countLabels(books, book => Array.isArray(book.collections) ? book.collections : []);
}

/** Whole source author credits, including composite and uncertain attributions. */
export function catalogueAuthors(books) {
  return countLabels(books, book => [book.author]);
}

/**
 * Return a new ordered array without changing the catalogue or personal records.
 * Empty collection/author values mean all; unknown exact labels match nothing.
 * Seasonal retains the library's existing source-collection filter.
 */
export function filterCatalogue(books, options = {}) {
  const { query = '', kind = 'all', collection = '', author = '', saved = [], progress = {}, view = 'library' } = options;
  const sort = options.sort || (view === 'reading' ? 'recent' : 'title');
  const by = ['title', 'author'].includes(sort) ? sort : sort === 'recent' && view === 'reading' ? 'recent' : 'title';
  const needle = normalise(query.trim());
  const savedIds = saved instanceof Set ? saved : new Set(Array.isArray(saved) ? saved : []);
  const places = progress && typeof progress === 'object' ? progress : {};
  const readingPlace = book => Object.hasOwn(places, book.id) && Boolean(places[book.id]);
  const matches = books.filter(book =>
    (view !== 'shelf' || savedIds.has(book.id)) &&
    (view !== 'reading' || readingPlace(book)) &&
    (kind === 'all' || (kind === 'seasonal' ? book.collections?.some(name => /season/i.test(name)) : book.kind === kind)) &&
    (!collection || book.collections?.includes(collection)) &&
    (!author || book.author === author) &&
    normalise(`${book.title} ${book.author}`).includes(needle)
  );
  const readingTime = book => {
    const value = Date.parse(places[book.id]?.updatedAt);
    return Number.isFinite(value) ? value : 0;
  };
  return matches.sort((first, second) => by === 'recent'
    ? readingTime(second) - readingTime(first)
    : alphabetically(first[by], second[by]));
}
