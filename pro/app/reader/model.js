/**
 * Content contract v1. Text lives in content files, never in reader components.
 * @typedef {{id: string, text: string, number?: number, italic?: boolean, indent?: number, marks?: {start:number, end:number, style:'italic'|'bold'|'superscript'}[]}} TextUnit
 * @typedef {{id: string, type: 'speech', speaker: string, continued?: boolean, lines: TextUnit[]} |
 * {id: string, type: 'stanza', lines: TextUnit[]} |
 * {id: string, type: 'sharedLine', number: number, parts: (TextUnit & {speaker?: string, sourceNumber?: number})[]} |
 * {id: string, type: 'paragraph'|'heading'|'stageDirection', text: string, marks?: {start:number,end:number,style:'italic'|'bold'|'superscript'}[], align?: 'left'|'center'|'right'} |
 * {id: string, type:'editorial', title:string, paragraphs:TextUnit[]} |
 * {id: string, type:'illustration', src:string, alt:string, width:number, height:number, displayWidth?:number}} Block
 * @typedef {{id: string, lemma: string, body: string, line?: number, footnoteNumber?: number, sourcePage?: number,
 * bodyMarks?: {start:number, end:number, style:'italic'|'bold'}[],
 * origin?: 'original'|'editorial', sources?: {title:string, url?:string}[],
 * sourceNoteId?:string, sourceNoteSectionId?:string, editorialKind?:'vocabulary'|'idiom'|'context',
 * anchors: {unitId: string, quote: string, start?: number, end?: number}[]}} Note
 * @typedef {{id: string, title: string, label: string, part?: string, location?: string,
 * summary?: string, titleUnit?: TextUnit, blocks: Block[], notes: Note[]}} Section
 * @typedef {{schemaVersion: number, id: string, kind: 'drama'|'novel'|'poetry',
 * title: string, author: string, edition: string, scope?: string,
 * source: {filename: string, printedPages: string, pdfPages: number[], lineNumberInterval: number},
 * sections: Section[]}} Edition
 */

/** @param {Section} section @returns {TextUnit[]} */
export function textUnits(section) {
  return [...(section.titleUnit ? [section.titleUnit] : []), ...section.blocks.flatMap(block => block.type === 'sharedLine'
    ? block.parts.flatMap((part, index) => [{ ...part, number: part.sourceNumber ?? block.number }, ...(block.directions || []).filter(direction => direction.afterPart === index)])
    : 'lines' in block ? block.lines : block.type === 'editorial' ? block.paragraphs : block.type === 'illustration' ? [] : [block])];
}

/** A shared line counts once, regardless of its number of speakers. */
export function numberedLines(section) {
  return section.blocks.flatMap(block => block.type === 'sharedLine'
    ? [{ id: block.id, number: block.number, endNumber: block.parts.at(-1).sourceNumber ?? block.number, partIds: block.parts.map(part => part.id) }]
    : 'lines' in block ? block.lines.filter(line => line.number).map(line => ({ id: line.id, number: line.number, endNumber: line.number, partIds: [line.id] })) : []);
}

/** Keep an edition's reference system separate from its metrical grouping. */
export function sharedLineReference(block) {
  const end = block.parts.at(-1).sourceNumber ?? block.number;
  const mapped = end !== block.number;
  return { start: block.number, end, mapped, label: mapped ? `${block.number}–${end}` : String(block.number) };
}

/** Fail visibly rather than silently displaying incomplete or mis-keyed content. */
export function validateEdition(edition) {
  const require = (condition, message) => { if (!condition) throw new Error(`Invalid edition: ${message}`); };
  require(edition.schemaVersion === 1, 'unsupported schema version');
  require(['drama', 'novel', 'poetry'].includes(edition.kind), 'unsupported work kind');
  for (const key of ['id', 'title', 'author', 'edition']) require(typeof edition[key] === 'string' && edition[key], `missing ${key}`);
  require(edition.scope === undefined || typeof edition.scope === 'string', 'scope must be plain text');
  require(edition.translator === undefined || typeof edition.translator === 'string' && edition.translator.trim(), 'invalid translator');
  require(edition.source && Number.isInteger(edition.source.lineNumberInterval) && edition.source.lineNumberInterval > 0, 'line-number interval');
  require(Array.isArray(edition.sections) && edition.sections.length, 'no sections');
  const ids = new Set();
  const addId = id => {
    require(typeof id === 'string' && /^[a-z][a-z0-9-]*$/.test(id), `invalid id ${id}`);
    require(!ids.has(id), `duplicate id ${id}`);
    ids.add(id);
  };
  const validateSpeakerMarks = (speaker, marks) => {
    require(marks === undefined || Array.isArray(marks), 'speaker marks must be an array');
    let end = 0;
    for (const mark of marks || []) {
      require(typeof speaker === 'string' && ['italic', 'bold'].includes(mark.style) && Number.isInteger(mark.start) && Number.isInteger(mark.end) && mark.start >= end && mark.end > mark.start && mark.end <= speaker.length, 'invalid speaker mark');
      end = mark.end;
    }
  };
  for (const section of edition.sections) {
    require(section.part === undefined || typeof section.part === 'string', 'section part must be a text label');
    addId(section.id);
    require(section.title && section.label, 'section label');
    require(Array.isArray(section.blocks) && Array.isArray(section.notes), 'blocks and notes must be arrays');
    if (section.titleUnit) {
      addId(section.titleUnit.id);
      require(section.titleUnit.text === section.title, 'title unit must preserve the section title');
    }
    for (const block of section.blocks) {
      addId(block.id);
      require(['speech', 'stanza', 'sharedLine', 'paragraph', 'heading', 'stageDirection', 'editorial', 'illustration'].includes(block.type), `unsupported block ${block.type}`);
      if (block.type === 'illustration') {
        require(typeof block.src === 'string' && /^assets\/(?:[a-z0-9-]+\/)*[a-z0-9-]+\.(?:png|jpg|webp)$/.test(block.src), 'illustration requires a safe local asset path');
        require(typeof block.alt === 'string' && block.alt.trim(), 'illustration needs a description');
        require(Number.isInteger(block.width) && block.width > 0 && Number.isInteger(block.height) && block.height > 0, 'invalid illustration dimensions');
        require(block.displayWidth === undefined || Number.isFinite(block.displayWidth) && block.displayWidth > 0 && block.displayWidth <= 100, 'invalid illustration display width');
      } else if (block.type === 'editorial') {
        require(typeof block.title === 'string' && block.title.length, 'editorial title');
        require(Array.isArray(block.paragraphs) && block.paragraphs.length, 'editorial paragraphs');
        for (const unit of block.paragraphs) {
          addId(unit.id);
          require(typeof unit.text === 'string' && unit.text.length, 'editorial paragraph text');
        }
      } else if (block.type === 'sharedLine') {
        require(['drama', 'poetry'].includes(edition.kind), 'shared speaker lines require drama or poetry');
        require(Number.isInteger(block.number) && block.number > 0, 'shared line needs one source number');
        require(Array.isArray(block.parts) && block.parts.length >= 2, 'shared line needs at least two parts');
        const mapped = block.parts.some(part => part.sourceNumber !== undefined);
        for (const [index, part] of block.parts.entries()) {
          addId(part.id);
          require(typeof part.text === 'string' && part.text.length, 'missing shared-line text');
          require(part.number === undefined, 'number belongs to the whole shared line, not a part');
          require(!mapped || part.sourceNumber === block.number + index, 'shared source references must map every part consecutively from the group reference');
          require(part.indent === undefined, 'shared-line indentation is automatic');
          require((index === 0 || part.continued === true) && part.speaker === undefined || typeof part.speaker === 'string' && part.speaker.length, 'shared continuation needs a speaker');
          require(part.continued === undefined || typeof part.continued === 'boolean', 'invalid continued shared part');
          validateSpeakerMarks(part.speaker, part.speakerMarks);
        }
        require(block.directions === undefined || Array.isArray(block.directions), 'shared directions must be an array');
        let precedingPart = -1;
        for (const direction of block.directions || []) {
          addId(direction.id);
          require(Number.isInteger(direction.afterPart) && direction.afterPart >= 0 && direction.afterPart < block.parts.length - 1 && direction.afterPart >= precedingPart, 'shared direction must follow a spoken part, in source order');
          require(typeof direction.text === 'string' && direction.text.length, 'missing shared direction text');
          require(direction.align === undefined || ['left', 'center', 'right'].includes(direction.align), 'invalid shared direction alignment');
          precedingPart = direction.afterPart;
        }
      } else if (['speech', 'stanza'].includes(block.type)) {
        require(Array.isArray(block.lines) && block.lines.length, 'empty verse block');
        if (block.type === 'speech') {
          require(typeof block.speaker === 'string' && block.speaker, 'missing speaker');
          validateSpeakerMarks(block.speaker, block.speakerMarks);
        }
        for (const [index, unit] of block.lines.entries()) {
          addId(unit.id);
          const speakerOnly = unit.speakerOnly === true && block.type === 'speech' && index === 0 && !block.continued && unit.text === '';
          require(unit.speakerOnly === undefined || speakerOnly, 'speaker-only source row must be the first empty row of a labelled speech');
          require(typeof unit.text === 'string' && (unit.text.length || speakerOnly), 'missing line text');
          require(unit.number === undefined || Number.isInteger(unit.number) && unit.number > 0, 'invalid line number');
          require(unit.indent === undefined || Number.isFinite(unit.indent) && unit.indent >= 0, 'invalid indent');
        }
      } else require(typeof block.text === 'string', 'missing block text');
    }
    const lineNumbers = numberedLines(section);
    require(lineNumbers.every((line, index) => index === 0 || line.number > lineNumbers[index - 1].endNumber), 'source line numbers must increase; use sharedLine for speaker parts of one line');
    const units = new Map(textUnits(section).map(unit => [unit.id, unit]));
    for (const unit of units.values()) {
      let end = 0;
      for (const mark of unit.marks || []) {
        require(['italic', 'bold', 'superscript'].includes(mark.style) && Number.isInteger(mark.start) && Number.isInteger(mark.end) && mark.start >= end && mark.end > mark.start && mark.end <= unit.text.length, `invalid inline mark in ${unit.id}`);
        end = mark.end;
      }
    }
    for (const note of section.notes) {
      addId(note.id);
      require(typeof note.lemma === 'string' && typeof note.body === 'string' && note.body.length, 'missing note text');
      require(note.footnoteNumber === undefined || Number.isInteger(note.footnoteNumber) && note.footnoteNumber > 0, 'invalid footnote number');
      let bodyEnd = 0;
      require(note.bodyMarks === undefined || Array.isArray(note.bodyMarks), 'note body marks must be an array');
      for (const mark of note.bodyMarks || []) {
        require(['italic', 'bold'].includes(mark.style) && Number.isInteger(mark.start) && Number.isInteger(mark.end) && mark.start >= bodyEnd && mark.end > mark.start && mark.end <= note.body.length, `invalid body mark in ${note.id}`);
        bodyEnd = mark.end;
      }
      require(note.origin === undefined || ['original', 'editorial'].includes(note.origin), 'unsupported annotation origin');
      require(note.editorialKind === undefined || note.origin === 'editorial' && ['vocabulary','idiom','context'].includes(note.editorialKind), 'unsupported editorial note kind');
      require(note.sources === undefined || Array.isArray(note.sources), 'annotation sources must be an array');
      require(note.origin !== 'editorial' || note.sources?.length > 0, 'editorial note needs references');
      for (const source of note.sources || []) {
        require(source && typeof source.title === 'string' && source.title.trim(), 'missing reference title');
        if (source.url !== undefined) {
          let url;
          try { url = new URL(source.url); } catch { /* Rejected below. */ }
          require(typeof source.url === 'string' && url && ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password, 'unsafe reference URL');
        }
      }
      require(Array.isArray(note.anchors) && note.anchors.length, 'missing annotation anchors');
      const ranges = new Map();
      for (const anchor of note.anchors) {
        const unit = units.get(anchor.unitId);
        require(unit, `unknown anchor ${anchor.unitId}`);
        const { start, end } = anchorRange(unit, anchor);
        require(anchor.quote && Number.isInteger(start) && Number.isInteger(end) && start >= 0 && end > start && unit.text.slice(start, end) === anchor.quote, `missing quote or invalid range ${anchor.quote}`);
        require(anchor.start !== undefined || unit.text.indexOf(anchor.quote, start + 1) === -1, `ambiguous quote ${anchor.quote}`);
        const existing = ranges.get(anchor.unitId) || [];
        require(!existing.some(range => start < range.end && end > range.start), `duplicate or overlapping anchors within note ${note.id}`);
        existing.push({ start, end }); ranges.set(anchor.unitId, existing);
      }
    }
  }
  const notesById = new Map(edition.sections.flatMap(section => section.notes.map(note => [note.id, { note, sectionId: section.id }])));
  for (const section of edition.sections) for (const note of section.notes) {
    if (note.sourceNoteId === undefined) {
      require(note.sourceNoteSectionId === undefined, 'source note section needs an original reference');
      continue;
    }
    const original = notesById.get(note.sourceNoteId);
    require(note.origin === 'original' && original?.note.origin === 'original' && original.note.sourceNoteId === undefined && original.note.id !== note.id, 'glossary link must reference an original note');
    require(note.body === original.note.body && note.lemma === original.note.lemma && JSON.stringify(note.bodyMarks || []) === JSON.stringify(original.note.bodyMarks || []), 'glossary link must preserve original wording and emphasis');
    require(note.sourceNoteSectionId === undefined || note.sourceNoteSectionId === original.sectionId, 'incorrect original note section');
  }
  return edition;
}

export function annotationsForUnit(section, unit) {
  return section.notes.flatMap(note => note.anchors.filter(anchor => anchor.unitId === unit.id).map(anchor => ({
    note, ...anchorRange(unit, anchor)
  }))).sort((a, b) => a.start - b.start);
}

export function anchorRange(unit, anchor) {
  const start = anchor.start ?? unit.text.indexOf(anchor.quote);
  return { start, end: anchor.end ?? start + anchor.quote.length };
}

/** Partition overlapping notes into non-overlapping, accessible passage links. */
export function annotationSegments(section, unit) {
  const ranges = annotationsForUnit(section, unit);
  const points = [...new Set([0, unit.text.length, ...ranges.flatMap(range => [range.start, range.end])])].sort((a, b) => a - b);
  return points.slice(0, -1).map((start, index) => ({
    start, end: points[index + 1],
    notes: ranges.filter(range => range.start < points[index + 1] && range.end > start).map(range => range.note)
  }));
}

export function relatedNotes(section, note) {
  if (!note) return [];
  const units = new Map(textUnits(section).map(unit => [unit.id, unit]));
  return section.notes.filter(other => other.id !== note.id && other.anchors.some(a => note.anchors.some(b => {
    if (a.unitId !== b.unitId) return false;
    const first = anchorRange(units.get(a.unitId), a), second = anchorRange(units.get(b.unitId), b);
    return first.start < second.end && first.end > second.start;
  })));
}
