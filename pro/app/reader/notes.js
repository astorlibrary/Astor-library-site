import { anchorRange, numberedLines, textUnits } from './model.js';

/**
 * A section's notes in the order their passages come in the text. The files keep
 * an edition's own notes first and the ones added for Astor Pro after them.
 */
export function orderNotes(section) {
  const units = new Map(textUnits(section).map((unit, index) => [unit.id, { unit, index }]));
  const place = note => note.anchors.map(anchor => {
    const found = units.get(anchor.unitId);
    return found ? [found.index, anchorRange(found.unit, anchor).start] : [Infinity, 0];
  }).sort(compare)[0] || [Infinity, 0];
  const compare = (a, b) => a[0] === b[0] ? a[1] - b[1] : a[0] - b[0];
  return section.notes.map((note, index) => ({ note, index, at: place(note) }))
    .sort((a, b) => compare(a.at, b.at) || a.index - b.index).map(item => item.note);
}

/**
 * What stands beside each note. Where the lines are numbered it is the line.
 * Elsewhere the notes are counted, and the same number is set after the phrase,
 * unless the text already prints footnote numbers of its own.
 */
export function noteNumbers(section, notes = section.notes) {
  const units = textUnits(section), byId = new Map(units.map(unit => [unit.id, unit]));
  const lines = numberedLines(section).length > 0;
  const printed = !lines && units.some(unit => (unit.marks || []).some(mark => mark.style === 'superscript'));
  const numbers = new Map(notes.map((note, index) => {
    const line = note.line ?? byId.get(note.anchors[0]?.unitId)?.number;
    return [note.id, String((lines ? line : printed ? note.footnoteNumber : index + 1) ?? '')];
  }));
  return { numbers, lines, marked: !lines && !printed };
}
