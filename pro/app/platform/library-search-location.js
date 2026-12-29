/** Shareable full-library searches; result cursors belong to one index revision. */
const PARAMETERS = ['q', 'material', 'match', 'within', 'from', 'revision'];
const CURSOR_PARAMETERS = ['from', 'revision'];
const MAX_OFFSET = 2147483647;
const text = value => typeof value === 'string' ? value.slice(0, 200) : '';
const record = value => value && typeof value === 'object' && !Array.isArray(value) ? value : {};
const owns = (value, name) => Object.prototype.hasOwnProperty.call(value, name);

function address(value) {
  try { return new URL(value, 'https://astor.invalid/'); } catch { return null; }
}

function cursorValue(value) {
  const item = record(value);
  if (!owns(item, 'offset') || !owns(item, 'revision')) return null;
  const raw = item.offset;
  if (typeof raw !== 'number' && (typeof raw !== 'string' || !/^\d+$/.test(raw))) return null;
  const offset = Number(raw);
  if (!Number.isSafeInteger(offset) || offset < 0 || offset > MAX_OFFSET) return null;
  if (typeof item.revision !== 'string' || !/^[a-f0-9]{16}$/.test(item.revision)) return null;
  return { offset, revision: item.revision };
}

function urlCursor(params) {
  const explicit = CURSOR_PARAMETERS.some(name => params.has(name));
  if (!explicit) return { cursor: null, cursorInvalid: false };
  if (CURSOR_PARAMETERS.some(name => params.getAll(name).length !== 1)) return { cursor: null, cursorInvalid: true };
  const cursor = cursorValue({ offset: params.get('from'), revision: params.get('revision') });
  return { cursor, cursorInvalid: !cursor };
}

/**
 * Retain unknown edition keys for catalogue validation. An explicit malformed or
 * partial cursor stays invalid, so reopening cannot silently show the first page.
 */
export function readLibrarySearchLocation(value) {
  const url = address(value), params = url?.searchParams;
  return {
    query: text(params?.get('q')),
    scope: ['text', 'notes'].includes(params?.get('material')) ? params.get('material') : 'both',
    mode: params?.get('match') === 'all' ? 'all' : 'phrase',
    editionKey: text(params?.get('within')),
    ...(params ? urlCursor(params) : { cursor: null, cursorInvalid: false }),
  };
}

/**
 * Replace only this search namespace, preserving unrelated parameters and hash.
 * Passing a state read from an invalid address retains its invalid cursor until
 * the caller explicitly resets cursor and cursorInvalid for a fresh search.
 */
export function writeLibrarySearchLocation(value, state = {}) {
  const url = address(value);
  if (!url) throw new TypeError('The library search address could not be read.');
  const values = record(state), cursor = values.cursor == null ? null : cursorValue(values.cursor);
  const invalid = values.cursorInvalid === true || (values.cursor != null && !cursor);
  const existingCursor = urlCursor(url.searchParams);
  const invalidEvidence = invalid && existingCursor.cursorInvalid
    ? CURSOR_PARAMETERS.flatMap(name => url.searchParams.getAll(name).map(value => [name, value]))
    : null;
  for (const name of PARAMETERS) url.searchParams.delete(name);
  const query = text(values.query), editionKey = text(values.editionKey);
  if (query) url.searchParams.set('q', query);
  if (['text', 'notes'].includes(values.scope)) url.searchParams.set('material', values.scope);
  if (values.mode === 'all') url.searchParams.set('match', 'all');
  if (editionKey) url.searchParams.set('within', editionKey);
  if (invalid) {
    // Keep exact invalid evidence where possible. A carried invalid state with a
    // different base still needs an explicit invalid address, rather than page 1.
    if (invalidEvidence) for (const [name, value] of invalidEvidence) url.searchParams.append(name, value);
    else { url.searchParams.set('from', ''); url.searchParams.set('revision', ''); }
  } else if (cursor) {
    url.searchParams.set('from', String(cursor.offset));
    url.searchParams.set('revision', cursor.revision);
  }
  return url.href;
}
