import { imageURL } from '../platform/routes.js';
import { headingCase } from '../platform/section-label.js';
import { anchorRange, annotationSegments, sharedLineReference } from './model.js';

export function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/** With `marks`, a Map of note numbers, each phrase carries its number, set by the
    stylesheet: it is never part of the text that is selected, saved or searched. */
export function annotatedText(unit, section, marks) {
  const fragment = document.createDocumentFragment();
  const styled = (start, end) => {
    const result = document.createDocumentFragment();
    const marks = (unit.marks || []).filter(mark => mark.start < end && mark.end > start);
    const points = [...new Set([start, end, ...marks.flatMap(mark => [Math.max(start, mark.start), Math.min(end, mark.end)])])].sort((a, b) => a - b);
    for (let i = 0; i < points.length - 1; i++) {
      const text = unit.text.slice(points[i], points[i + 1]);
      const mark = marks.find(mark => mark.start <= points[i] && mark.end >= points[i + 1]);
      result.append(mark ? el(mark.style === 'bold' ? 'strong' : mark.style === 'superscript' ? 'sup' : 'em', '', text) : document.createTextNode(text));
    }
    return result;
  };
  for (const { notes, start, end } of annotationSegments(section, unit)) {
    if (!notes.length) { fragment.append(styled(start, end)); continue; }
    const note = notes[0];
    const link = el('a', 'annotation-anchor');
    link.append(styled(start, end));
    link.href = `#${note.id}`;
    link.dataset.note = note.id;
    link.dataset.notes = notes.map(item => item.id).join(' ');
    link.setAttribute('aria-label', `${unit.text.slice(start, end)} — read ${notes.length > 1 ? `${notes.length} annotations` : 'annotation'}${note.line ? ` for line ${note.line}` : ''}`);
    link.dataset.annotationLabel = link.getAttribute('aria-label');
    const ending = marks && notes.filter(item => {
      const last = item.anchors.at(-1);
      return last.unitId === unit.id && anchorRange(unit, last).end === end;
    }).map(item => marks.get(item.id)).filter(Boolean);
    if (ending?.length) link.dataset.mark = ending.join(', ');
    fragment.append(link);
  }
  return fragment;
}

/**
 * Prose printed and numbered line by line: for each line, whether it goes on from the one before.
 * A line that opens with a small letter does. Among such lines, so does one that the line above
 * had no room for, or that takes up a sentence the line above left without a stop. Verse keeps its lines.
 */
export function runningLines({ lines, speaker = '', continued = false }) {
  const openings = lines.map(line => line.text.replace(/^[\s‘’“”(\[—–]+/, ''));
  const small = openings.map((text, index) => index > 0 && /^\p{Ll}/u.test(text));
  if (!small.includes(true)) return [];
  const lengths = lines.map((line, index) => line.text.length + (index || continued ? 0 : speaker.length + 1));
  const measure = Math.max(...lengths);
  return openings.map((text, index) => {
    if (index === 0 || small[index]) return small[index];
    const near = [...small.slice(Math.max(1, index - 3), index), ...small.slice(index + 1, index + 4)], share = near.filter(Boolean).length / (near.length || 1);
    return share >= .4 && lengths[index - 1] + 1 + text.split(' ')[0].length >= measure * .86 || share >= .6 && /[\p{L}\d]$/u.test(lines[index - 1].text);
  });
}

/** Same renderer composes drama speeches, novel paragraphs and poetry stanzas. */
export function renderBlocks(section, interval, marks) {
  const fragment = document.createDocumentFragment();
  for (const block of section.blocks) {
    const container = el(block.type === 'illustration' ? 'figure' : block.type === 'heading' ? 'h3' : block.type === 'paragraph' ? 'p' : block.type === 'editorial' ? 'aside' : 'div', `text-block ${block.type}`);
    container.id = block.id;
    if (block.type === 'stageDirection') container.dataset.align = block.align || 'center';
    if (block.type === 'illustration') {
      const drawing = el('img');
      drawing.src = imageURL(block.src);
      drawing.alt = block.alt;
      drawing.width = block.width;
      drawing.height = block.height;
      drawing.loading = 'lazy';
      drawing.decoding = 'async';
      container.style.setProperty('--illustration-width', `${block.displayWidth ?? 100}%`);
      container.append(drawing);
    } else if (block.type === 'editorial') {
      container.setAttribute('aria-labelledby', `${block.id}-title`);
      const title = el('h3', 'editorial-title', headingCase(block.title));
      title.id = `${block.id}-title`;
      container.append(title);
      for (const unit of block.paragraphs) {
        const paragraph = el('p', 'editorial-paragraph');
        paragraph.id = unit.id;
        paragraph.append(annotatedText(unit, section, marks));
        container.append(paragraph);
      }
    } else if (block.type === 'sharedLine') {
      container.classList.add('shared-verse', 'shared-compact');
      const reference = sharedLineReference(block);
      container.classList.toggle('has-source-range', reference.mapped);
      container.setAttribute('role', 'group');
      const description = reference.mapped ? `Shared verse · edition lines ${reference.label}` : `Shared verse line ${block.number}`;
      container.setAttribute('aria-label', description);
      for (const [index, part] of block.parts.entries()) {
        const row = el('div', `verse-line shared-part${index ? ' shared-continuation' : ''}`);
        row.id = part.id;
        row.dataset.line = part.sourceNumber ?? block.number;
        const text = el('span', 'line-text');
        if (part.speaker && !part.continued) {
          const speaker = el('span', 'speaker');
          speaker.append(annotatedText({text: part.speaker, marks: part.speakerMarks}, {notes: []}));
          text.append(speaker, document.createTextNode(' '));
        }
        const words = el('span', part.italic ? 'words italic' : 'words');
        words.append(annotatedText(part, section, marks));
        text.append(words);
        row.append(text);
        if (index === 0) {
          const includesPrintedNumber = Math.floor(reference.end / interval) > Math.floor((reference.start - 1) / interval);
          const number = el('span', `line-number ${includesPrintedNumber ? 'source-number' : 'responsive-number'}`, reference.label);
          number.setAttribute('aria-label', reference.mapped ? `Edition lines ${reference.start} to ${reference.end}, one shared verse line` : `Line ${block.number}, shared by the following speakers`);
          row.append(number);
        } else row.append(el('span', 'sr-only', reference.mapped ? `Continuation of the same verse line; edition reference ${part.sourceNumber}.` : `Continuation of verse line ${block.number}.`));
        container.append(row);
        for (const direction of (block.directions || []).filter(item => item.afterPart === index)) {
          const node = el('div', 'text-block stageDirection');
          node.id = direction.id;
          node.dataset.align = direction.align || 'center';
          node.append(annotatedText(direction, section, marks));
          container.append(node);
        }
      }
    } else if ('lines' in block) {
      const running = block.type === 'speech' || block.prose ? runningLines(block) : [];
      container.classList.toggle('is-prose', running.length > 0);
      for (const [index, unit] of block.lines.entries()) {
        const row = el('div', running[index] ? 'verse-line runs-on' : 'verse-line');
        if (running[index]) container.append(document.createTextNode(' '));
        row.id = unit.id;
        if (unit.number) row.dataset.line = unit.number;
        const text = el('span', 'line-text');
        if (index === 0 && block.type === 'speech' && !block.continued) {
          const speaker = el('span', 'speaker');
          speaker.append(annotatedText({text: block.speaker, marks: block.speakerMarks}, {notes: []}));
          text.append(speaker, document.createTextNode(' '));
        }
        const words = el('span', unit.italic ? 'words italic' : 'words');
        if (unit.indent) {
          words.classList.add('source-indented');
          words.style.setProperty('--source-indent', `${unit.indent}em`);
        }
        words.append(annotatedText(unit, section, marks));
        text.append(words);
        row.append(text);
        if (unit.number) {
          const number = el('span', `line-number ${unit.number % interval === 0 ? 'source-number' : 'responsive-number'}`, unit.number);
          number.setAttribute('aria-label', `Line ${unit.number}`);
          row.append(number);
        }
        container.append(row);
      }
    } else container.append(annotatedText(block, section, marks));
    fragment.append(container);
  }
  return fragment;
}

/** A note as it stands in the column or the window: its number, its words, its text. */
export function renderNote(note, { number = '', heading: level = 'h3', action = false } = {}) {
  const fragment = document.createDocumentFragment();
  if (number) fragment.append(el('span', 'note-number', number));
  const heading = el(level, 'note-lemma', action ? undefined : note.lemma);
  if (action) {
    const button = el('button', '', note.lemma);
    button.type = 'button'; button.dataset.note = note.id;
    heading.append(button);
  } else heading.tabIndex = -1;
  const body = el('p', 'note-body');
  body.append(annotatedText({text: note.body, marks: note.bodyMarks}, {notes: []}));
  fragment.append(heading, body);
  // A reference to the page the note stands on tells its reader nothing.
  const sources = (note.sources || []).filter(source => source.url || !/\bAstor Library edition\b/i.test(source.title));
  if (sources.length) {
    const block = el('div', 'note-sources');
    block.append(el('p', 'note-sources-label', 'References'));
    const list = el('ul');
    for (const source of sources) {
      const item = el('li');
      const reference = el(source.url ? 'a' : 'span', '', source.title);
      if (source.url) {
        reference.href = source.url;
        reference.target = '_blank';
        reference.rel = 'noopener noreferrer';
      }
      item.append(reference); list.append(item);
    }
    block.append(list); fragment.append(block);
  }
  return fragment;
}
