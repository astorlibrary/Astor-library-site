import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { createRequire } from 'node:module';
import { contentsLines, headingCase, sectionHeading } from '../pro/app/platform/section-label.js';
import { noteNumbers, orderNotes } from '../pro/app/reader/notes.js';
import { runningLines } from '../pro/app/reader/render.js';

const require = createRequire(import.meta.url);
const root = path.resolve(import.meta.dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const catalogue = JSON.parse(read('pro/app/platform/catalogue.json')).editions;
const sample = key => JSON.parse(read(`pro/samples/${key}.json`));

test('headings printed in capitals are set in title case, and nothing else is touched', () => {
  const set = { 'ACT II': 'Act II', 'THE ASH-TREE': 'The Ash-tree', 'APPENDIX: M. R. JAMES ON GHOST STORIES': 'Appendix: M. R. James on Ghost Stories',
    'THE GIFT OF HARUN AL-RASHID': 'The Gift of Harun al-Rashid', 'PART II — Christmas in Print': 'Part II — Christmas in Print', 'Chapter I · GOING BACK HOME': 'Chapter I · Going Back Home',
    'XVIII. THE DEAD BELOVED': 'XVIII. The Dead Beloved', 'ALL SOULS’ NIGHT': 'All Souls’ Night', XII: 'XII', 'Dramatis Personae': 'Dramatis Personae', 'Scene III': 'Scene III' };
  for (const [printed, shown] of Object.entries(set)) assert.equal(headingCase(printed), shown);
  // Notes and highlights are placed by position in a heading, so its length must hold.
  for (const book of catalogue) for (const section of book.sections) for (const text of [section.label, section.title, section.part]) {
    if (text) assert.equal(headingCase(text).length, text.length, `${book.key}: ${text}`);
  }
});

test('a section is headed by its own name, with what it belongs to beside or above it', () => {
  assert.deepEqual(sectionHeading({ part: 'ACT I', title: 'Scene III' }), { lead: 'Act I', above: '' });
  assert.deepEqual(sectionHeading({ part: 'The Novel', title: 'Chapter I' }), { lead: '', above: '' });
  assert.deepEqual(sectionHeading({ part: 'Songs of Experience', title: 'London' }), { lead: '', above: 'Songs of Experience' });
});

test('in a line shared between speakers only the words are moved across, never a name', () => {
  const rules = [...read('pro/app/styles/reader.css').replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, selector, body]) => ({ selector: selector.trim(), body }));
  const moved = rules.filter(rule => rule.body.includes('--shared-start'));
  assert.ok(moved.length);
  for (const { selector } of moved) assert.match(selector, /\.words$/, selector);
  assert.deepEqual(rules.filter(rule => /\.shared-[\w-]+[^,]*\.speaker/.test(rule.selector)).map(rule => rule.selector), []);
  const layout = read('pro/app/reader/shared-lines.js');
  for (const [, target] of layout.matchAll(/([\w.()'\[\] ]+)\.style\.setProperty\('--shared-start'/g)) assert.equal(target.trim(), 'words');
});

test('prose printed line by line can be run together, and verse never is', () => {
  const lines = (...texts) => texts.map(text => ({ text }));
  assert.deepEqual(runningLines({ speaker: 'NORA.', lines: lines('Hide the Christmas Tree carefully, Helen. Be sure the', 'children do not see it until this evening, when it is dressed.') }), [false, true]);
  assert.deepEqual(runningLines({ speaker: 'HAMLET.', lines: lines('I am but mad north-north-west; when the wind is southerly I know', 'a hawk from a handsaw, and every man that lives in the court of', 'Denmark knows as much.', 'To be, or not to be, that is the question:') }), [false, true, true, false]);
  assert.deepEqual(runningLines({ speaker: 'DUKE ORSINO.', lines: lines('If music be the food of love, play on,', 'Give me excess of it; that, surfeiting,') }), []);
  assert.match(read('pro/app/styles/reader.css'), /\.is-prose/);
});

test('stage directions stand where the edition sets them', () => {
  const css = read('pro/app/styles/reader.css');
  for (const align of ['center', 'right']) assert.match(css, new RegExp(`\\.stageDirection\\[data-align="${align}"\\] \\{ text-align: ${align};`));
});

test('the contents say a shared opening once', () => {
  const lines = contentsLines(['The Story Begun by A · Chapter I', 'The Story Begun by A · Chapter II', 'Chapter I · In the Quarters'].map(label => ({ label })));
  assert.deepEqual(lines, [{ title: 'Chapter I', detail: 'The Story Begun by A' }, { title: 'Chapter II', detail: '' }, { title: 'Chapter I · In the Quarters', detail: null }]);
});

test('the notes stand in the order of the text, and none is lost', () => {
  for (const { key } of catalogue.filter(book => book.sample)) for (const section of sample(key).sections) {
    const notes = orderNotes(section);
    assert.deepEqual(new Set(notes.map(note => note.id)), new Set(section.notes.map(note => note.id)), `${key} ${section.id}`);
    assert.equal(notes.length, section.notes.length);
    const { numbers } = noteNumbers(section, notes);
    if (numbers) for (const id of numbers.keys()) assert.ok(notes.some(note => note.id === id));
  }
  const scene = sample('macbeth-revised').sections[0], notes = orderNotes(scene);
  assert.deepEqual(notes.map(note => String(noteNumbers(scene, notes).numbers.get(note.id))), ['3', '5', '9', '11', '12', '13']);
});

test('every book with a page on the site has its colour, and every cover it names is there', () => {
  const { books } = require('../scripts/pro-plates.js').proPlates(catalogue);
  for (const book of catalogue) {
    const plate = books[book.key];
    if (!book.href) { assert.equal(plate, undefined, book.key); continue; }
    assert.match(plate?.colour || '', /^#[0-9a-f]{6}$/, book.key);
    for (const file of [plate.cover, plate.small]) if (file) assert.ok(fs.existsSync(path.join(root, file)), file);
  }
});

test('the Pro page shows the edition as it is', () => {
  const page = read('pro/index.html'), [scene] = sample('macbeth-revised').sections;
  const shown = [...page.matchAll(/<li data-note="\d">.*?<h3>(.*?)<\/h3><p>(.*?)<\/p><\/li>/g)];
  assert.equal(shown.length, 2);
  for (const [, lemma, body] of shown) assert.equal(scene.notes.find(note => note.lemma === lemma)?.body, body);
  for (const [, file] of page.matchAll(/(?:src|srcset)="(\/assets\/[^"\s]+)/g)) assert.ok(fs.existsSync(path.join(root, file)), file);
  for (const [, key] of page.matchAll(/\/pro\/(?:read|book)\/\?edition=([\w-]+)/g)) assert.ok(catalogue.some(book => book.key === key && book.sample), key);
});
