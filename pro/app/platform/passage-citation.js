import { numberedLines, textUnits, validateEdition } from '../reader/model.js';

/** A quotation is usable only while its saved source IDs and exact ranges agree. */
export class PassageCitationError extends Error {
  constructor(code, message) { super(message); this.name = 'PassageCitationError'; this.code = code; }
}

const fail = (code, message) => { throw new PassageCitationError(code, message); };
const label = value => typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : '';

function readerURL(options, sectionId, unitId) {
  if (!options || typeof options !== 'object' || Array.isArray(options) || typeof options.bookKey !== 'string' || !/^[a-z0-9][a-z0-9-]{0,199}$/.test(options.bookKey)) fail('invalid-link', 'The edition’s reader address is unavailable.');
  const unsafe = value => typeof value !== 'string' || !/^https?:\/\//i.test(value) || /[\u0000-\u0020\u007f\\]/.test(value);
  if (unsafe(options.baseURL) || unsafe(options.expectedOrigin)) fail('invalid-link', 'A trusted reader address is required.');
  let base, expected;
  try { base = new URL(options.baseURL); expected = new URL(options.expectedOrigin); } catch { fail('invalid-link', 'The reader address is invalid.'); }
  if (!['http:', 'https:'].includes(base.protocol) || base.username || base.password || !base.hostname ||
      !['http:', 'https:'].includes(expected.protocol) || expected.username || expected.password ||
      expected.pathname !== '/' || expected.search || expected.hash || base.origin !== expected.origin) {
    fail('invalid-link', 'The quotation must link to this reader.');
  }
  const url = new URL('/pro/read/', base);
  url.searchParams.set('edition', options.bookKey);
  url.searchParams.set('unit', unitId);
  url.hash = sectionId;
  return url.href;
}

function sectionLabel(section) {
  const part = label(section.part), name = label(section.label);
  if (!part) return name;
  const normalise = value => value.normalize('NFKC').toLocaleLowerCase('en-GB');
  const escaped = normalise(part).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const included = new RegExp(`(?:^|[^\\p{L}\\p{N}])${escaped}(?:$|[^\\p{L}\\p{N}])`, 'u').test(normalise(name));
  return included ? name : `${part} · ${name}`;
}

function materialForSection(section) {
  const material = new Map();
  if (section.titleUnit) material.set(section.titleUnit.id, { kind: 'heading', label: 'section heading' });
  for (const block of section.blocks) {
    if (block.type === 'editorial') {
      for (const unit of block.paragraphs) material.set(unit.id, { kind: 'editorial', label: `editorial material: ${label(block.title)}` });
    } else if (block.type === 'sharedLine') {
      for (const part of block.parts) material.set(part.id, { kind: 'verse', label: 'unnumbered verse' });
      for (const direction of block.directions || []) material.set(direction.id, { kind: 'stageDirection', label: 'stage direction' });
    } else if (block.type === 'speech' || block.type === 'stanza') {
      for (const unit of block.lines) material.set(unit.id, { kind: 'verse', label: 'unnumbered verse' });
    } else if (block.type === 'paragraph') material.set(block.id, { kind: 'prose', label: 'unnumbered prose' });
    else if (block.type === 'heading') material.set(block.id, { kind: 'heading', label: 'heading' });
    else if (block.type === 'stageDirection') material.set(block.id, { kind: 'stageDirection', label: 'stage direction' });
  }
  return material;
}

function lineLabel(numbers) {
  const spans = [];
  for (const number of numbers) {
    const last = spans.at(-1);
    if (last && number === last.end + 1) last.end = number;
    else spans.push({ start: number, end: number });
  }
  return `edition ${numbers.length === 1 ? 'line' : 'lines'} ${spans.map(span => span.start === span.end ? String(span.start) : `${span.start}–${span.end}`).join(', ')}`;
}

function splitsSurrogate(text, offset) {
  return offset > 0 && offset < text.length && /[\uD800-\uDBFF]/.test(text[offset - 1]) && /[\uDC00-\uDFFF]/.test(text[offset]);
}

/**
 * Return a source-checked quotation and a descriptive reference, not a fabricated
 * MLA/Chicago bibliography. Offsets are zero-based, exclusive-end UTF-16 offsets,
 * matching personal marks and the content model. Ranges must follow source order
 * in one section and touch without omitting words. Distinct source units retain
 * newline boundaries; adjacent fragments of one unit are joined without a break.
 *
 * Pass the current platform page as baseURL and location.origin as expectedOrigin.
 * The canonical reader link identifies the first exact source unit; the returned
 * ranges retain every selected character offset. PDF page metadata, mark hrefs,
 * supplied publication fields and personal note text are never citation evidence.
 * This function has no DOM, storage or network dependencies and changes no input.
 */
export function createPassageCitation(edition, rangeOrRanges, options = {}) {
  try { validateEdition(edition); } catch { fail('invalid-source', 'The supplied edition cannot be verified.'); }
  const input = Array.isArray(rangeOrRanges) ? rangeOrRanges : [rangeOrRanges];
  if (!input.length) fail('empty-selection', 'Select a passage to copy with its reference.');
  const first = input[0];
  if (!first || typeof first !== 'object' || Array.isArray(first)) fail('invalid-range', 'The saved passage is incomplete.');
  const section = edition.sections.find(item => item.id === first.sectionId);
  if (!section) fail('stale-source', 'This section is no longer present in the edition.');
  const units = textUnits(section), byId = new Map(units.map((unit, index) => [unit.id, { unit, index }]));
  const materials = materialForSection(section);
  // Only genuine numbered source rows may supply a line citation. Incidental
  // number/sourceNumber properties on prose, headings or directions are ignored.
  const numbered = new Set(numberedLines(section).flatMap(line => line.partIds));
  const ranges = [], numbers = [], descriptions = [], kinds = new Set();
  let previous, quote = '';
  for (const mark of input) {
    if (!mark || typeof mark !== 'object' || Array.isArray(mark)) fail('invalid-range', 'The saved passage is incomplete.');
    if (mark.editionId !== edition.id || mark.sectionId !== section.id) fail('stale-source', 'Choose passages from this edition and a single section.');
    const entry = byId.get(mark.unitId);
    if (!entry) fail('stale-source', 'The saved passage’s source text is no longer present.');
    const { unit, index } = entry;
    if (!Number.isInteger(mark.start) || !Number.isInteger(mark.end) || mark.start < 0 || mark.end <= mark.start || mark.end > unit.text.length ||
        typeof mark.quote !== 'string' || unit.text.slice(mark.start, mark.end) !== mark.quote || splitsSurrogate(unit.text, mark.start) || splitsSurrogate(unit.text, mark.end)) {
      fail('invalid-range', 'The saved quotation no longer agrees exactly with its source.');
    }
    if (previous) {
      if (index < previous.index || index === previous.index && mark.start < previous.end) fail('unordered-selection', 'Passages must follow source order without overlapping.');
      const sameUnit = index === previous.index;
      const missingText = units.slice(previous.index + 1, index).some(item => item.text.length > 0);
      if (sameUnit ? mark.start !== previous.end : previous.end !== previous.unit.text.length || mark.start !== 0 || missingText) {
        fail('noncontiguous-selection', 'Copy a continuous passage, without omitted words or source units.');
      }
      if (!sameUnit) quote += '\n';
    }
    quote += mark.quote;
    const material = materials.get(unit.id);
    kinds.add(material.kind);
    if (numbered.has(unit.id) && Number.isInteger(unit.number) && unit.number > 0) {
      if (numbers.at(-1) !== unit.number) numbers.push(unit.number);
    } else if (!descriptions.includes(material.label)) descriptions.push(material.label);
    ranges.push({ editionId: edition.id, sectionId: section.id, unitId: unit.id, start: mark.start, end: mark.end, quote: mark.quote });
    previous = { unit, index, end: mark.end };
  }
  if (!quote.trim()) fail('empty-selection', 'Select source words to copy with their reference.');
  const href = readerURL(options, section.id, ranges[0].unitId);
  const location = [sectionLabel(section), ...(numbers.length ? [lineLabel(numbers)] : []), ...descriptions].filter(Boolean).join(' · ');
  const reference = [label(edition.author), label(edition.title), label(edition.edition),
    ...(edition.translator ? [`Translated by ${label(edition.translator)}`] : []), location].join(' · ');
  return {
    quote, reference, href, text: `${quote}\n\n${reference}\n${href}`,
    kind: kinds.size === 1 ? [...kinds][0] : 'mixed',
    sectionId: section.id, unitId: ranges[0].unitId, endUnitId: ranges.at(-1).unitId,
    start: ranges[0].start, end: ranges.at(-1).end, lineNumbers: numbers, ranges,
  };
}
