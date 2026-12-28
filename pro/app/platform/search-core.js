// Shared by the index builder, background search and safe snippet rendering.
// Word offsets always refer to unchanged edition text, in UTF-16 like DOM ranges.
export const SEARCH_VERSION = 2;
export const TERM_SHARDS = 256;
export const PASSAGE_BATCH = 128;
export const PASSAGE_LENGTH = 1400;
export const PASSAGE_OVERLAP = 280;

export function fold(value) {
  return String(value).normalize('NFKD').replace(/\p{M}/gu, '').replace(/[’'ʼ]/g, '').toLowerCase();
}
export function words(value) {
  return Array.from(String(value).matchAll(/[\p{L}\p{N}]+(?:[’'ʼ][\p{L}\p{N}]+)*/gu), match => ({ value: fold(match[0]), start: match.index, end: match.index + match[0].length }));
}
export function parseQuery(value, mode = 'phrase') {
  const query = String(value).trim();
  if (query.length > 200) throw new Error('Please keep the search to 200 characters or fewer.');
  const tokens = words(query).map(word => word.value);
  if (!tokens.length) throw new Error('Enter a word or phrase to search.');
  if (tokens.length > 20) throw new Error('Please search for up to 20 words at a time.');
  return { query, mode: mode === 'all' ? 'all' : 'phrase', tokens, terms: [...new Set(tokens)] };
}
export function termShard(term) {
  let hash = 2166136261;
  for (let index = 0; index < term.length; index++) hash = Math.imul(hash ^ term.charCodeAt(index), 16777619);
  return (hash >>> 0) % TERM_SHARDS;
}
export function deltaEncode(ids) { let last = 0; return ids.map(id => { const delta = id - last; last = id; return delta; }); }
export function deltaDecode(deltas) { let last = 0; return deltas.map(delta => (last += delta)); }
export function intersectSorted(lists) {
  if (!lists.length || lists.some(list => !list.length)) return [];
  const ordered = lists.slice().sort((a, b) => a.length - b.length);
  let result = ordered[0];
  for (const other of ordered.slice(1)) {
    const next = []; let a = 0, b = 0;
    while (a < result.length && b < other.length) {
      if (result[a] === other[b]) { next.push(result[a]); a++; b++; }
      else if (result[a] < other[b]) a++; else b++;
    }
    result = next;
    if (!result.length) break;
  }
  return result;
}

// Each piece is [stable unit ID, exact text slice, source offset, optional line].
export function passageText(record) { return record[3].map(piece => piece[1]).join('\n'); }
export function matchingRanges(text, query) {
  const tokens = words(text);
  if (query.mode === 'all') {
    if (!query.terms.every(term => tokens.some(token => token.value === term))) return [];
    return tokens.filter(token => query.terms.includes(token.value)).map(token => [token.start, token.end]);
  }
  const ranges = [];
  for (let start = 0; start <= tokens.length - query.tokens.length; start++) {
    if (query.tokens.every((token, offset) => token === tokens[start + offset].value)) ranges.push([tokens[start].start, tokens[start + query.tokens.length - 1].end]);
  }
  return ranges;
}
export function passageLocator(record, position) {
  let start = 0;
  for (const piece of record[3]) {
    const end = start + piece[1].length;
    if (position < end) return { unitId: piece[0], offset: piece[2] + Math.max(0, position - start), number: piece[3] || null };
    start = end + 1;
  }
  return { unitId: record[3][0]?.[0], offset: 0, number: null };
}
export function makeSnippet(text, ranges, length = 260) {
  if (!ranges.length) return { text: '', ranges: [] };
  let start = Math.max(0, ranges[0][0] - 80);
  if (start) { const nextSpace = text.indexOf(' ', start); if (nextSpace >= 0 && nextSpace < ranges[0][0]) start = nextSpace + 1; }
  let end = Math.min(text.length, Math.max(start + length, ranges[0][1]));
  if (end < text.length) { const space = text.lastIndexOf(' ', end); if (space > ranges[0][1]) end = space; }
  const prefix = start ? '… ' : '';
  const snippet = prefix + text.slice(start, end) + (end < text.length ? ' …' : '');
  return { text: snippet, ranges: ranges.filter(range => range[0] >= start && range[1] <= end).map(range => [range[0] - start + prefix.length, range[1] - start + prefix.length]) };
}
export function metadataMatches(catalogue, query, editionKey = '') {
  const normalized = fold(query).replace(/\s+/g, ' ').trim();
  if (!normalized) return [];
  return catalogue.filter(book => (!editionKey || book.key === editionKey) && fold(`${book.title} ${book.author}`).includes(normalized))
    .sort((a, b) => Number(fold(b.title) === normalized) - Number(fold(a.title) === normalized) || a.title.localeCompare(b.title, 'en', { ignorePunctuation: true })).slice(0, 8);
}
