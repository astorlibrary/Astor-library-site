#!/usr/bin/env node
// Finds and corrects annotations in the private Astor Pro folder.
//
//   node scripts/pro/correct-note.mjs <folder> <edition> --find "words"
//   node scripts/pro/correct-note.mjs <folder> <edition> <note-id> --body "The corrected note."
//   node scripts/pro/correct-note.mjs <folder> --from corrections.json
//
// corrections.json is a list of { "edition", "note", "was", "body" }. "was" is
// the note as it stood, so that a correction never lands on a note somebody has
// since rewritten. It can be a list, for a note that has been corrected before.
// The edition is checked before it is saved. Then run publish.mjs to send it to
// readers.
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { validateEdition } from '../../pro/app/reader/model.js';

const { values, positionals } = parseArgs({ allowPositionals: true, options: { find: { type: 'string' }, body: { type: 'string' }, from: { type: 'string' } } });
const [folder, editionKey, noteId] = positionals;
const stop = message => { console.error(message); process.exit(1); };
if (!folder) stop('Say which folder the editions are in.');
const fileOf = key => path.join(folder, 'content', `${key}.json`);
const read = key => { if (!fs.existsSync(fileOf(key))) stop(`There is no edition called ${key}.`); return JSON.parse(fs.readFileSync(fileOf(key), 'utf8')); };
const notesOf = edition => edition.sections.flatMap(section => section.notes.map(note => ({ section, note })));

if (values.find) {
  const needle = values.find.toLocaleLowerCase('en');
  const found = notesOf(read(editionKey)).filter(({ note }) => `${note.lemma} ${note.body}`.toLocaleLowerCase('en').includes(needle));
  for (const { section, note } of found) console.log(`${note.id}  (${section.label})\n  ${note.lemma}: ${note.body}\n`);
  console.log(`${found.length} found.`);
} else {
  const corrections = values.from ? JSON.parse(fs.readFileSync(values.from, 'utf8')) : [{ edition: editionKey, note: noteId, body: values.body }];
  const editions = new Map(), problems = [];
  for (const item of corrections) {
    if (!item.edition || !item.note || typeof item.body !== 'string' || !item.body.trim()) { problems.push(`${item.edition || '?'} ${item.note || '?'}: the note or its new wording is missing`); continue; }
    if (!editions.has(item.edition)) editions.set(item.edition, read(item.edition));
    const target = notesOf(editions.get(item.edition)).find(({ note }) => note.id === item.note)?.note;
    if (!target) { problems.push(`${item.edition}: there is no note ${item.note}`); continue; }
    if (item.was !== undefined && ![item.was, item.body].flat().includes(target.body)) { problems.push(`${item.edition} ${item.note}: the note has changed since this correction was written`); continue; }
    target.body = item.body.trim();
    // Italic and bold are marked by position, so they go when the words do.
    if (target.bodyMarks) delete target.bodyMarks;
    if (item.marks) target.bodyMarks = item.marks;
  }
  for (const [key, edition] of editions) { try { validateEdition(edition); } catch (error) { problems.push(`${key}: ${error.message}`); } }
  if (problems.length) stop(`Nothing has been changed.\n  ${problems.join('\n  ')}`);
  for (const [key, edition] of editions) fs.writeFileSync(fileOf(key), JSON.stringify(edition));
  console.log(`${corrections.length} corrected in ${editions.size} ${editions.size === 1 ? 'edition' : 'editions'}. Now run scripts/pro/publish.mjs.`);
}
