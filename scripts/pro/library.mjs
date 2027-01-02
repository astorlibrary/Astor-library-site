// Turns a folder of Astor Pro editions into what the website needs: the private
// files (every edition, the search index, the illustrations) and the public
// ones (the catalogue, the covers and a free sample of each book). Used by
// publish.mjs and correct-note.mjs.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import { textUnits, validateEdition } from '../../pro/app/reader/model.js';
import { deltaEncode, PASSAGE_LENGTH, PASSAGE_OVERLAP, SEARCH_VERSION, TERM_SHARDS, termShard, words } from '../../pro/app/platform/search-core.js';
import { NOT_AVAILABLE_IN } from '../../worker/pro/plans.mjs';

const PASSAGE_FILE = 1024;
const SAMPLE_WORDS = 1200;
const SAMPLE_LONGEST = 2600;

export const hashOf = value => createHash('sha256').update(value).digest('hex').slice(0, 20);
const countWords = value => (String(value).match(/[\p{L}\p{N}]+/gu) || []).length;

// The references under a note were written while the editions were being made,
// and some still speak of that: which scan was "supplied", which page of a PDF
// was open, how a word was checked. A reader needs the book and the place.
const REFERENCE_TIDY = [
  [/\s*\((?:historical senses? checked against the sentence|passage interpretation)\)/gi, ''],
  [/[;,·]?\s*Astor Pro addition(?:, \d{1,2} \w+ \d{4})?/g, ''],
  [/[:.;]\s*(?:Editorial )?close reading of the marked (?:passage|words?)\.?/gi, ''],
  [/\.\s*Vocabulary explained in its local context\.?/gi, ''],
  [/;\s*close reading and language explanation by Astor Pro/gi, ''],
  [/\.\s*Passage interpretation by Astor Pro/gi, ''],
  [/^Supplied (?=[A-Z])/, ''],
  [/\.\s*Place identification; historical framing by Astor Pro\.?/gi, ''],
  [/\bsupplied Astor (?:Library |Annotated )?(?:Edition|proof)\b/gi, 'Astor Library edition'],
  [/\bAstor Library Edition\b/g, 'Astor Library edition'],
  [/\bsupplied Astor (?=[A-Z])/gi, 'Astor Library edition of '],
  [/[,·]?\s*(?:physical )?PDF (?:page\(s\)|pages?|pp?\.)\s*[\divxlc]+(?:\s*[–,-]\s*[\divxlc]+)*\b/gi, ''],
  [/\bprinted (?=pages?\b|pp?\.)/g, ''],
  [/\bpp\. (?=\d+\b(?!\s*[–,-]\s*\d))/g, 'p. '],
  [/\(Project Gutenberg \d+\)/g, '(Project Gutenberg)'],
  [/\(\s*\)/g, ''], [/\s+([,.;)])/g, '$1'], [/\s{2,}/g, ' ']
];

export function tidyReference(title) {
  const tidied = REFERENCE_TIDY.reduce((text, [pattern, replacement]) => text.replace(pattern, replacement), title).trim();
  return tidied.replace(/[.,;:·\s]+$/, '').replace(/^astor/, 'Astor') || title;
}

/** The same edition with its references tidied. No word of a note is changed. */
export function tidyReferences(edition) {
  for (const section of edition.sections) for (const note of section.notes) {
    if (!note.sources) continue;
    const seen = new Set();
    note.sources = note.sources.map(source => ({ ...source, title: tidyReference(source.title) }))
      .filter(source => { const key = source.title + (source.url || ''); return !seen.has(key) && seen.add(key); });
  }
  return edition;
}

// Words that begin with an apostrophe, where a quotation is not being opened.
const ELISION = /^(?:t(?:is|was|were|will|would|wixt|ween|isn|wasn)?|em|th|gainst|scapes?|gan|d|ll|s|ve|ld|re|sblood|pothecar(?:y|ies))(?!\p{L})('?)/iu;

/** Straight quotation marks made curly. The length never changes, so italics marked by position stay put. */
export function curlQuotes(text) {
  let out = '', quoting = false;
  for (let index = 0; index < text.length; index += 1) {
    const mark = text[index], rest = text.slice(index + 1);
    if (mark !== "'" && mark !== '"') { out += mark; if (mark === '‘') quoting = true; continue; }
    const opens = (!out || /[\s([—–‘“/]$/.test(out)) && /^[^\s,.;:!?)\]—–]/.test(rest);
    if (mark === '"') { out += opens ? '“' : '”'; continue; }
    // 'em' on its own is a word being quoted. Inside a quotation it is an elision.
    const elided = rest.match(ELISION);
    if (opens && !(elided && (quoting || !elided[1]))) { out += '‘'; quoting = true; continue; }
    out += '’';
    if (!elided && !/^\p{L}/u.test(rest)) quoting = false;
  }
  return out;
}

/** The same edition with curly quotation marks in its notes, summaries and scene settings. */
export function tidyQuotes(edition) {
  for (const section of edition.sections) {
    for (const field of ['summary', 'location']) if (typeof section[field] === 'string') section[field] = curlQuotes(section[field]);
    for (const note of section.notes) note.body = curlQuotes(note.body);
  }
  return edition;
}

// Readers deal with Astor Library, so nobody is credited by name on an edition.
const withoutCredit = value => typeof value === 'string' ? value.replace(/ · (?:Notes|Edited) by [^·]+$/, '') : value;
/** The same edition or catalogue entry without a named editor, or the place its source file was kept. */
export function houseStyle(item) {
  for (const field of ['author', 'edition']) if (field in item) item[field] = withoutCredit(item[field]);
  if (item.source) delete item.source.originalPath;
  return item;
}

/** Reads and checks a source folder: platform/catalogue.json, content/, assets/. */
export function readLibrary(folder) {
  const catalogue = JSON.parse(fs.readFileSync(path.join(folder, 'platform', 'catalogue.json'), 'utf8'));
  const problems = [], editions = new Map(), keys = new Set(), ids = new Set();
  const listed = new Set(catalogue.editions.map(book => `${book.key}.json`));
  // A book marked "held": true stays in the folder and is not published at all:
  // no reader, no search, no sample, no mention of it.
  const held = catalogue.editions.filter(book => book.held).map(book => book.key);
  catalogue.editions = catalogue.editions.filter(book => !book.held);
  for (const book of catalogue.editions) {
    const say = message => problems.push(`${book.key}: ${message}`);
    houseStyle(book);
    if (!/^[a-z][a-z0-9-]*$/.test(book.key) || keys.has(book.key)) { say('the key is missing, repeated or not in lower case'); continue; }
    keys.add(book.key);
    if (ids.has(book.id)) say('its id belongs to another edition as well');
    ids.add(book.id);
    const file = path.join(folder, 'content', `${book.key}.json`);
    if (!fs.existsSync(file)) { say('the edition is missing from content/'); continue; }
    try {
      const raw = fs.readFileSync(file, 'utf8');
      const edition = houseStyle(tidyQuotes(tidyReferences(validateEdition(JSON.parse(raw)))));
      if (edition.id !== book.id) say(`the edition calls itself ${edition.id}, the catalogue ${book.id}`);
      if (edition.title !== book.title) say(`the edition is titled “${edition.title}”, the catalogue “${book.title}”`);
      for (const source of illustrations(edition)) if (!fs.existsSync(path.join(folder, source))) say(`the picture ${source} is missing`);
      editions.set(book.key, { edition, raw });
    } catch (error) { say(error.message); }
    if (book.cover && !fs.existsSync(path.join(folder, book.cover))) say(`the cover ${book.cover} is missing`);
  }
  for (const name of fs.readdirSync(path.join(folder, 'content'))) if (name.endsWith('.json') && !listed.has(name)) problems.push(`${name}: in content/ but not in the catalogue`);
  return { catalogue, editions, problems, held };
}

export function illustrations(edition) {
  const found = new Set();
  for (const section of edition.sections) for (const block of section.blocks) if (typeof block.src === 'string') found.add(block.src);
  return found;
}

/** The catalogue's own figures, taken from the edition so that they cannot drift. */
export function catalogueEntry(book, edition) {
  return {
    ...book, sectionCount: edition.sections.length, firstSectionId: edition.sections[0].id,
    noteCount: edition.sections.reduce((sum, section) => sum + section.notes.length, 0),
    sections: edition.sections.map((section, index) => ({ ...(book.sections?.[index]?.id === section.id ? book.sections[index] : {}),
      id: section.id, title: section.title, label: section.label, ...(section.part ? { part: section.part } : {}), notesCount: section.notes.length })),
    sample: hasSample(book.key)
  };
}

export const hasSample = key => !NOT_AVAILABLE_IN[key];

const blockWords = block => textUnits({ blocks: [block] }).reduce((sum, unit) => sum + countWords(unit.text), 0);

// The start of a block that is too long to give whole: a poem or a speech ends
// at a line that ends a sentence. A short stanza or speech is never cut in two.
const SHORT_BLOCK_LINES = 20;
function openingOf(block, limit) {
  if (!block.lines || block.lines.length <= SHORT_BLOCK_LINES) return null;
  let taken = 0, end = 0;
  for (const [index, line] of block.lines.entries()) {
    taken += countWords(line.text);
    if (taken > limit) break;
    if (/[.;:!?][’”'")\]]*$/.test(line.text.trim())) end = index + 1;
  }
  return end ? { ...block, lines: block.lines.slice(0, end) } : null;
}

/**
 * The opening of a book, with its notes, free to everyone: enough to judge the
 * edition by, and never more than about an eighth of the book.
 */
export function sampleOf(edition) {
  const sizes = edition.sections.map(section => section.blocks.reduce((sum, block) => sum + blockWords(block), 0));
  const share = sizes.reduce((sum, size) => sum + size, 0) / 8;
  const longest = Math.min(SAMPLE_LONGEST, Math.max(share, 500));
  const enough = Math.min(SAMPLE_WORDS, longest * .7);
  // Too long to give whole: a section's opening, to the end of a paragraph or speech.
  const opening = (section, room) => {
    const blocks = []; let taken = 0;
    for (const block of section.blocks) {
      const next = blockWords(block);
      if (taken + next > room) {
        const part = openingOf(block, room - taken);
        if (part) blocks.push(part); else if (taken < 60) blocks.push(block);
        break;
      }
      blocks.push(block); taken += next;
    }
    while (blocks.length && ['heading', 'illustration'].includes(blocks.at(-1).type)) blocks.pop();
    const units = new Set(textUnits({ ...section, blocks }).map(unit => unit.id));
    return blocks.length ? { ...section, blocks, notes: section.notes.filter(note => note.anchors.every(anchor => units.has(anchor.unitId))) } : null;
  };
  const cap = Math.min(SAMPLE_WORDS * 1.5, longest);
  let sections = [], total = 0;
  for (const [index, section] of edition.sections.entries()) {
    if (total + sizes[index] <= longest) { sections.push(section); total += sizes[index]; }
    else {
      const part = opening(section, cap - total);
      if (part) sections.push(part);
      break;
    }
    if (total >= enough) break;
  }
  // An anthology can open with pages of front matter and no notes. Its sample is
  // the start of the first annotated piece instead.
  if (!sections.some(section => section.notes.length)) {
    const annotated = edition.sections.find(section => section.notes.length > 5 && !/glossary|sources|reading/i.test(section.title));
    const part = annotated && opening(annotated, cap);
    if (part?.notes.length) sections = [part];
  }
  if (sections.length === edition.sections.length && sections.length > 1 && sections.at(-1) === edition.sections.at(-1)) sections.pop();
  // A glossary entry that points to a note further on in the book goes with it.
  const notes = new Set(sections.flatMap(section => section.notes.map(note => note.id)));
  const shown = sections.map(section => ({ ...section, notes: section.notes.filter(note => !note.sourceNoteId || notes.has(note.sourceNoteId)) }));
  return validateEdition({ ...edition, sections: shown, sample: { sections: shown.length, of: edition.sections.length } });
}

// ---- The search index -----------------------------------------------------------

function cut(text, limit) {
  if (text.length <= limit) return text.length;
  const space = text.lastIndexOf(' ', limit);
  return space > limit / 2 ? space : limit;
}

/** Overlapping passages, so that a phrase across a page or line end is found. */
export function textPassages(units) {
  const passages = [];
  let pieces = [], size = 0, fresh = false;
  const close = () => {
    if (!pieces.length || !fresh) return;
    passages.push(pieces);
    const tail = []; let kept = 0;
    for (const piece of pieces.slice().reverse()) {
      if (kept >= PASSAGE_OVERLAP) break;
      const room = PASSAGE_OVERLAP - kept;
      let from = piece[1].length > room ? piece[1].indexOf(' ', piece[1].length - room) : 0;
      if (from < 0) from = 0;
      if (piece[1].length > room && !from) break;
      tail.unshift([piece[0], piece[1].slice(from), piece[2] + from, piece[3]]); kept += piece[1].length - from;
    }
    pieces = tail; size = kept; fresh = false;
  };
  for (const unit of units) {
    let at = 0;
    while (at < unit.text.length) {
      if (size >= PASSAGE_LENGTH) close();
      const length = cut(unit.text.slice(at), Math.max(PASSAGE_LENGTH - size, 200));
      pieces.push([unit.id, unit.text.slice(at, at + length), at, unit.number || 0]);
      size += length; at += length; fresh = true;
    }
  }
  close();
  return passages;
}

export function buildSearchIndex(books) {
  const records = [], shards = Array.from({ length: TERM_SHARDS }, () => new Map()), editions = [];
  let textCount = 0, noteCount = 0;
  const add = (record, text) => {
    const id = records.push(record) - 1;
    for (const term of new Set(words(text).map(word => word.value))) {
      const shard = shards[termShard(term)];
      if (shard.has(term)) shard.get(term).push(id); else shard.set(term, [id]);
    }
  };
  books.forEach(({ book, edition }, editionIndex) => {
    const firstPassage = records.length;
    edition.sections.forEach((section, sectionIndex) => {
      const units = textUnits(section), numbers = new Map(units.map(unit => [unit.id, unit.number || 0]));
      for (const pieces of textPassages(units)) { add([editionIndex, sectionIndex, 0, pieces], pieces.map(piece => piece[1]).join('\n')); textCount += 1; }
      for (const note of section.notes) {
        const unit = note.anchors[0]?.unitId || units[0]?.id;
        add([editionIndex, sectionIndex, 1, [[unit, note.body, 0, numbers.get(unit) || 0]], note.id, note.lemma || ''], `${note.lemma || ''} — ${note.body}`);
        noteCount += 1;
      }
    });
    editions.push({ firstPassage, lastPassage: records.length, id: edition.id, key: book.key, title: book.title, author: book.author, sections: edition.sections.map(section => ({ id: section.id, label: section.label })) });
  });
  const files = new Map();
  for (let from = 0; from < records.length; from += PASSAGE_FILE) files.set(`passages-${from / PASSAGE_FILE}`, JSON.stringify(records.slice(from, from + PASSAGE_FILE)));
  shards.forEach((shard, number) => {
    if (shard.size) files.set(`terms-${number}`, JSON.stringify(Object.fromEntries([...shard].sort(([a], [b]) => a < b ? -1 : 1).map(([term, ids]) => [term, deltaEncode(ids)]))));
  });
  const revision = createHash('sha256').update([...files].map(([name, text]) => `${name}:${hashOf(text)}`).join('\n')).digest('hex').slice(0, 16);
  // A term nobody has used has no list; its file still has to exist to be read.
  for (let number = 0; number < TERM_SHARDS; number += 1) if (!files.has(`terms-${number}`)) files.set(`terms-${number}`, '{}');
  const named = new Map([...files].map(([name, text]) => [`${name}-${revision}.json`, text]));
  const manifest = { schemaVersion: SEARCH_VERSION, revision, termShards: TERM_SHARDS, passageBatch: PASSAGE_FILE, passageCount: records.length, textPassages: textCount, annotations: noteCount, editions, files: [...named.keys()] };
  named.set('manifest.json', JSON.stringify(manifest));
  return named;
}

// ---- What goes where --------------------------------------------------------------

const zipped = text => { const body = gzipSync(text, { level: 9 }); return { body, metadata: { gzip: true, hash: hashOf(text) } }; };

/** Every private file by the name it has in the PRO_CONTENT store. */
export function privateFiles(folder, library) {
  const files = new Map(), inSamples = new Set(), pictures = new Set();
  const books = library.catalogue.editions.filter(book => library.editions.has(book.key)).map(book => ({ book, edition: library.editions.get(book.key).edition }));
  for (const { book, edition } of books) {
    files.set(`editions/${book.key}.json`, zipped(JSON.stringify(edition)));
    for (const source of illustrations(edition)) pictures.add(source);
    if (hasSample(book.key)) for (const source of illustrations(sampleOf(edition))) inSamples.add(source);
  }
  for (const [name, text] of buildSearchIndex(books)) files.set(`search/${name}`, zipped(text));
  for (const source of pictures) {
    const body = fs.readFileSync(path.join(folder, source));
    files.set(`images/${source.replace(/^assets\//, '')}`, { body, metadata: { hash: hashOf(body), ...(inSamples.has(source) ? { sample: true } : {}) } });
  }
  return files;
}
