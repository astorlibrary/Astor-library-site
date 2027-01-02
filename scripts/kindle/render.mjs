// One section of an Astor Pro edition as Kindle XHTML: the reading text with its
// note markers, and the notes. Nothing is reworded; this decides only how it is set.
import { anchorRange, sharedLineReference, textUnits } from '../../pro/app/reader/model.js';
import { runningLines } from '../../pro/app/reader/render.js';

export const esc = text => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const TAG = { italic: 'em', bold: 'strong', superscript: 'sup' };

/** Where a marker stands: after the whole word and any closing stop or quotation mark. */
export function markerPlace(text, end) {
  const word = text.slice(end).match(/^(?:[’'-][\p{L}]+|[\p{L}\p{N}]+(?:[’'-][\p{L}]+)*)(?:[’'-][\p{L}]+)*/u);
  if (word && end > 0 && /[\p{L}\p{N}]/u.test(text[end - 1])) end += word[0].length;
  return end + text.slice(end).match(/^[,.;:?!’”)\]…]*/u)[0].length;
}

/** Each note's place in the text, in reading order, numbered from 1 in every scene. */
export function placeNotes(section) {
  const units = textUnits(section), at = new Map(units.map((unit, index) => [unit.id, { unit, index }]));
  const placed = section.notes.map((note, order) => {
    const ends = note.anchors.map(anchor => {
      const found = at.get(anchor.unitId);
      if (!found) throw new Error(`${note.id}: its words are not in ${section.id}`);
      const range = anchorRange(found.unit, anchor);
      if (range.start < 0 || found.unit.text.slice(range.start, range.end) !== anchor.quote) throw new Error(`${note.id}: “${anchor.quote}” is not at its place`);
      return { index: found.index, unitId: anchor.unitId, end: markerPlace(found.unit.text, range.end) };
    }).sort((a, b) => a.index - b.index || a.end - b.end);
    return { note, order, ...ends.at(-1) };
  }).sort((a, b) => a.index - b.index || a.end - b.end || a.order - b.order);
  const byUnit = new Map();
  placed.forEach((item, index) => {
    item.number = index + 1;
    if (!byUnit.has(item.unitId)) byUnit.set(item.unitId, []);
    byUnit.get(item.unitId).push(item);
  });
  return { placed, byUnit };
}

/** Text with its italics and its note markers. */
function words(unit, { byUnit = new Map(), notesFile = '' } = {}) {
  const text = unit.text, marks = unit.marks || [], notes = byUnit.get(unit.id) || [];
  const points = [...new Set([0, text.length, ...marks.flatMap(mark => [mark.start, mark.end]), ...notes.map(item => item.end)])].sort((a, b) => a - b);
  let out = '';
  const markersAt = point => {
    const here = notes.filter(item => item.end === point);
    return here.map(({ note, number }, index) => `${index ? '<sup>, </sup>' : ''}<sup><a epub:type="noteref" id="r-${note.id}" href="${notesFile}#${note.id}">${number}</a></sup>`).join('');
  };
  out += markersAt(0);
  for (let index = 0; index < points.length - 1; index++) {
    const [start, end] = [points[index], points[index + 1]];
    const mark = marks.find(mark => mark.start <= start && mark.end >= end), piece = esc(text.slice(start, end));
    out += (mark ? `<${TAG[mark.style]}>${piece}</${TAG[mark.style]}>` : piece) + markersAt(end);
  }
  return out;
}

// It comes first in its line, so that it stays beside it when the line fills the screen or turns over.
// The wide space keeps it clear of the words.
const lineNumber = label => `<span class="ln">\u2003${label}</span>`;
const speakerName = (speaker, marks) => {
  const text = speaker.replace(/\.$/, '');
  return `<p class="sp">${words({ text, marks: (marks || []).map(mark => ({ ...mark, end: Math.min(mark.end, text.length) })).filter(mark => mark.end > mark.start) })}</p>`;
};
const direction = (block, context) => {
  // A dumb show or other long direction is easier to read from the left.
  const align = block.text.length > 180 ? 'left' : block.align || 'center';
  return `<p class="sd${align === 'center' ? '' : ` sd-${align}`}" id="${block.id}">${words(block, context)}</p>`;
};

/**
 * Prose in the print edition is numbered by its printed lines, which a reflowing page does not have,
 * so only verse carries numbers. A single-line speech belongs to whatever surrounds it.
 */
function proseBlocks(blocks) {
  const kind = blocks.map(block => block.type === 'speech' ? runningLines(block).length ? 'prose' : block.lines.length > 1 ? 'verse' : 'short' : block.type === 'sharedLine' || block.type === 'stanza' ? 'verse' : '');
  const nearest = (from, step) => { for (let i = from + step; i >= 0 && i < kind.length; i += step) if (kind[i] === 'prose' || kind[i] === 'verse') return kind[i]; return ''; };
  return kind.map((value, index) => value === 'prose' || value === 'short' && [nearest(index, -1), nearest(index, 1)].every(near => near !== 'verse'));
}

export function renderText(section, { notesFile, interval }) {
  const { byUnit } = placeNotes(section), context = { byUnit, notesFile }, out = [];
  const prose = proseBlocks(section.blocks);
  section.blocks.forEach((block, at) => {
    if (block.type === 'stageDirection') out.push(direction(block, context));
    else if (block.type === 'heading') out.push(`<h3 id="${block.id}">${words(block, context)}</h3>`);
    else if (block.type === 'paragraph') out.push(`<p class="pr" id="${block.id}">${words(block, context)}</p>`);
    else if (block.type === 'sharedLine') {
      const reference = sharedLineReference(block);
      const numbered = Math.floor(reference.end / interval) > Math.floor((reference.start - 1) / interval);
      block.parts.forEach((part, index) => {
        if (part.speaker && !part.continued) out.push(speakerName(part.speaker, part.speakerMarks));
        const number = numbered && index === block.parts.length - 1 ? lineNumber(reference.label) : '';
        out.push(`<p class="${index ? `s${Math.min(index + 1, 4)}` : 'v'}${part.italic ? ' in' : ''}" id="${part.id}">${number}${words(part, context)}</p>`);
        for (const item of (block.directions || []).filter(item => item.afterPart === index)) out.push(direction(item, context));
      });
    } else if (block.type === 'speech' || block.type === 'stanza') {
      if (block.type === 'speech' && !block.continued) out.push(speakerName(block.speaker, block.speakerMarks));
      const running = block.type === 'speech' || block.prose ? runningLines(block) : [], lines = [];
      block.lines.forEach((line, index) => {
        if (line.speakerOnly) return;
        const body = words(line, context);
        if (running[index]) { const last = lines.at(-1); last.html += ` ${line.italic ? `<em>${body}</em>` : body}`; return; }
        const number = !prose[at] && line.number && line.number % interval === 0 ? lineNumber(line.number) : '';
        lines.push({ id: line.id, italic: line.italic && !running.length, indent: line.indent, prose: running.length > 0 || prose[at], html: number + (line.italic && running.length ? `<em>${body}</em>` : body) });
      });
      const html = lines.map(line => {
        const style = line.indent ? ` style="margin-left: ${(1.5 + Math.min(line.indent, 3)).toFixed(1)}em"` : '';
        return `<p class="${line.prose ? 'pr' : 'v'}${line.italic ? ' in' : ''}" id="${line.id}"${style}>${line.html}</p>`;
      });
      out.push(block.type === 'stanza' ? `<div class="st">${html.join('\n')}</div>` : html.join('\n'));
    } else throw new Error(`${section.id}: no Kindle setting for a block of type ${block.type}`);
  });
  return out.join('\n');
}

// A reference to the page the note itself stands on tells its reader nothing; Astor Pro leaves it out as well.
export const shownSources = note => (note.sources || []).filter(source => source.url || !/\bAstor Library edition\b/i.test(source.title));

/** The notes to one section. A note is one paragraph, because some Kindles show only the first in the pop-up. */
export function renderNotes(section, { textFile }) {
  const numbers = new Map(textUnits(section).map(unit => [unit.id, unit.number]));
  return placeNotes(section).placed.map(({ note, number }) => {
    const line = note.line ?? numbers.get(note.anchors[0].unitId);
    const sources = shownSources(note).map(source => source.url ? `<a href="${esc(source.url)}">${esc(source.title)}</a>` : esc(source.title));
    return `<aside epub:type="footnote" id="${note.id}"><p class="note"><a epub:type="noteref" href="${textFile}#r-${note.id}">${number}.</a> `
      + `${line ? `<span class="at">Line ${line}.</span> ` : ''}<b>${esc(note.lemma)}</b> ${words({ text: note.body, marks: note.bodyMarks })}</p>`
      + `${sources.length ? `<p class="ref">${sources.length > 1 ? 'References' : 'Reference'}: ${sources.join('; ')}.</p>` : ''}</aside>`;
  }).join('\n');
}
