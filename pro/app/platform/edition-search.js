import { anchorRange, textUnits, validateEdition } from '../reader/model.js';
import { fold, words, parseQuery, matchingRanges, PASSAGE_LENGTH } from './search-core.js';

const SNIPPET_LENGTH = 260;

// The shared tokenizer supplies the library's word/apostrophe semantics. Source
// combining marks additionally stay attached to their word, with original DOM
// (UTF-16) offsets; normalizing the source string would invalidate those offsets.
function sourceWords(text) {
  if (!/\p{M}/u.test(text)) return words(text);
  return Array.from(text.matchAll(/[\p{L}\p{N}][\p{L}\p{N}\p{M}]*(?:[’'ʼ][\p{L}\p{N}][\p{L}\p{N}\p{M}]*)*/gu), match => ({
    value: fold(match[0]), start: match.index, end: match.index + match[0].length,
  }));
}

function queryFor(value, mode) {
  const query = String(value).trim();
  if (query.length > 200) throw new Error('Please keep the search to 200 characters or fewer.');
  // Query offsets are not source locators. NFC and removing any remaining
  // combining marks let the shared validator count real words consistently.
  const parsed = parseQuery(query.normalize('NFC').replace(/\p{M}/gu, ''), mode);
  return { ...parsed, query };
}

function indexedText(text) {
  const tokens = sourceWords(text), postings = new Map();
  for (const [index, token] of tokens.entries()) {
    if (!postings.has(token.value)) postings.set(token.value, []);
    postings.get(token.value).push(index);
  }
  return { text, tokens, postings };
}

function phraseMatches(record, query, firstOnly = false) {
  if (!query.terms.every(term => record.postings.has(term))) return [];
  // Notes are individually bounded source records. Reuse the shared matcher
  // directly where its tokenizer already retains every source character.
  if (firstOnly && !/\p{M}/u.test(record.text)) {
    const range = matchingRanges(record.text, query)[0];
    return range ? [[range]] : [];
  }
  const matches = [];
  for (const start of record.postings.get(query.tokens[0]) || []) {
    if (query.tokens.every((value, offset) => record.tokens[start + offset]?.value === value)) {
      matches.push([[record.tokens[start].start, record.tokens[start + query.tokens.length - 1].end]]);
      if (firstOnly) break;
    }
  }
  return matches;
}

// Minimal windows avoid fixed-passage overlap duplicates. Every returned window
// contains all distinct query words within the same 1,400-character maximum as
// the library's passages, rather than finding unrelated words across a chapter.
function allWordMatches(record, query, firstOnly = false) {
  if (!query.terms.every(term => record.postings.has(term))) return [];
  const wanted = new Set(query.terms), relevant = [];
  for (const term of query.terms) for (const index of record.postings.get(term)) relevant.push(index);
  relevant.sort((a, b) => a - b);
  const counts = new Map(), matches = []; let left = 0, covered = 0;
  for (let right = 0; right < relevant.length; right++) {
    const token = record.tokens[relevant[right]], count = counts.get(token.value) || 0;
    counts.set(token.value, count + 1);
    if (!count) covered++;
    if (covered < wanted.size) continue;
    while (counts.get(record.tokens[relevant[left]].value) > 1) {
      const value = record.tokens[relevant[left++]].value;
      counts.set(value, counts.get(value) - 1);
    }
    const first = record.tokens[relevant[left]];
    if (token.end - first.start <= PASSAGE_LENGTH) {
      matches.push(relevant.slice(left, right + 1).map(index => [record.tokens[index].start, record.tokens[index].end]));
      if (firstOnly) break;
    }
    counts.set(first.value, counts.get(first.value) - 1); covered--; left++;
  }
  return matches;
}

function matchesFor(record, query, firstOnly = false) {
  return query.mode === 'all' ? allWordMatches(record, query, firstOnly) : phraseMatches(record, query, firstOnly);
}

function safeBoundary(text, offset, direction) {
  if (offset > 0 && offset < text.length && /[\uDC00-\uDFFF]/.test(text[offset]) && /[\uD800-\uDBFF]/.test(text[offset - 1])) return offset + direction;
  return offset;
}

function snippetFor(text, ranges) {
  const first = ranges[0];
  let start = Math.max(0, first[0] - 72);
  if (start) {
    const boundary = text.indexOf(' ', start);
    if (boundary >= start && boundary < first[0]) start = boundary + 1;
  }
  start = safeBoundary(text, start, 1);
  let end = safeBoundary(text, Math.min(text.length, start + SNIPPET_LENGTH), -1);
  if (end < text.length) {
    const boundary = text.lastIndexOf(' ', end);
    if (boundary > first[0] && boundary > start + SNIPPET_LENGTH / 2) end = boundary;
  }
  const prefix = start ? '… ' : '', suffix = end < text.length ? ' …' : '';
  return {
    text: prefix + text.slice(start, end) + suffix,
    ranges: ranges.filter(([from, to]) => from < end && to > start).map(([from, to]) => [
      Math.max(start, from) - start + prefix.length,
      Math.min(end, to) - start + prefix.length,
    ]),
  };
}

function sourceRanges(record, ranges) {
  const result = [];
  for (const [start, end] of ranges) {
    // A binary lookup keeps a common-word page cheap even in very long chapters.
    let low = 0, high = record.bounds.length;
    while (low < high) {
      const middle = (low + high) >>> 1;
      if (record.bounds[middle].end <= start) low = middle + 1; else high = middle;
    }
    for (let index = low; index < record.bounds.length && record.bounds[index].start < end; index++) {
      const bound = record.bounds[index], from = Math.max(0, start - bound.start), to = Math.min(bound.text.length, end - bound.start);
      if (to > from) result.push({ unitId: bound.id, start: from, end: to, quote: bound.text.slice(from, to) });
    }
  }
  return result;
}

function sectionRecord(section, sectionIndex) {
  const units = textUnits(section).filter(unit => unit.text?.trim());
  const bounds = []; let position = 0;
  for (const unit of units) {
    bounds.push({ id: unit.id, text: unit.text, start: position, end: position + unit.text.length });
    position += unit.text.length + 1;
  }
  const reading = { ...indexedText(units.map(unit => unit.text).join('\n')), bounds };
  const byId = new Map(bounds.map(bound => [bound.id, bound]));
  const notes = section.notes.map((note, noteIndex) => {
    const anchors = note.anchors.map(anchor => {
      const bound = byId.get(anchor.unitId);
      if (!bound) throw new Error(`The edition note has no reading locator: ${note.id}`);
      const range = anchorRange(bound, anchor);
      return { unitId: bound.id, ...range, quote: bound.text.slice(range.start, range.end), position: bound.start + range.start };
    }).sort((a, b) => a.position - b.position);
    return { ...indexedText([note.lemma, note.body].filter(Boolean).join(' — ')), id: note.id, anchors, noteIndex };
  });
  return { id: section.id, label: section.label, part: section.part || '', sectionIndex, reading, notes };
}

function resultFor(match) {
  const { section, record, ranges, kind } = match;
  const anchors = kind === 'note'
    ? record.anchors.map(({ position, ...anchor }) => ({ ...anchor }))
    : sourceRanges(record, ranges);
  const first = anchors[0];
  return {
    id: kind === 'note' ? `${section.id}/note/${record.id}` : `${section.id}/text/${ranges[0][0]}-${ranges.at(-1)[1]}`,
    kind, sectionId: section.id, sectionIndex: section.sectionIndex, sectionLabel: section.label, part: section.part,
    unitId: first.unitId, offset: first.start, sourceRanges: anchors,
    ...(kind === 'note' ? { noteId: record.id } : {}), snippet: snippetFor(record.text, ranges),
  };
}

/**
 * An edition-local, source-faithful index intended to live in a Web Worker.
 * Phrase searches return occurrences; notes return one result per real note.
 * All-word searches return minimal nearby windows, at most 1,400 source chars.
 * The last complete result set is cached internally; only the requested page is
 * materialized, with no truncation of total matches or publication content.
 */
export function createEditionSearch(edition) {
  validateEdition(edition);
  const sections = edition.sections.map(sectionRecord);
  let cachedKey = '', cachedMatches = [];
  return {
    search(value, options = {}) {
      const parsed = queryFor(value, options.mode);
      const scope = ['text', 'notes'].includes(options.scope) ? options.scope : 'both';
      const sectionId = typeof options.sectionId === 'string' ? options.sectionId : '';
      const offset = Number.isSafeInteger(options.offset) && options.offset > 0 ? options.offset : 0;
      const limit = Number.isSafeInteger(options.limit) && options.limit > 0 ? Math.min(options.limit, 100) : 40;
      const key = JSON.stringify([parsed.mode, parsed.tokens, scope, sectionId]);
      if (key !== cachedKey) {
        const matches = [];
        for (const section of sections) {
          if (sectionId && section.id !== sectionId) continue;
          const within = [];
          if (scope !== 'notes') for (const ranges of matchesFor(section.reading, parsed)) {
            within.push({ section, record: section.reading, ranges, kind: 'text', position: ranges[0][0], ordinal: -1 });
          }
          if (scope !== 'text') for (const record of section.notes) {
            const ranges = matchesFor(record, parsed, true)[0];
            if (ranges) within.push({ section, record, ranges, kind: 'note', position: record.anchors[0].position, ordinal: record.noteIndex });
          }
          within.sort((a, b) => a.position - b.position || a.ordinal - b.ordinal);
          for (const match of within) matches.push(match);
        }
        cachedMatches = matches; cachedKey = key;
      }
      return {
        query: parsed.query, mode: parsed.mode, scope, sectionId, total: cachedMatches.length, offset, limit,
        hasMore: offset + limit < cachedMatches.length,
        results: cachedMatches.slice(offset, offset + limit).map(resultFor),
      };
    },
  };
}
