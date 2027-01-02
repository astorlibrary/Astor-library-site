// The Kindle builder and its checker, tried on the free openings in pro/samples. The checker is given
// books with one thing wrong in each, because a check that has never failed has not been tested.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { buildEdition, readEdition } from '../scripts/kindle/build.mjs';
import { markerPlace, placeNotes } from '../scripts/kindle/render.mjs';

const root = path.resolve(import.meta.dirname, '..');
const sample = key => path.join(root, 'pro/samples', `${key}.json`);
const { editions, withoutSource } = JSON.parse(fs.readFileSync(path.join(root, 'scripts/kindle/editions.json'), 'utf8'));
const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'kindle-'));
test.after(() => fs.rmSync(folder, { recursive: true, force: true }));

function check(key, change = () => {}, after = epub => epub) {
  const edition = readEdition(fs.readFileSync(sample(key), 'utf8')), file = path.join(folder, `${key}.epub`);
  change(edition);
  fs.writeFileSync(file, after(buildEdition({ edition, key, modified: '2027-01-02T00:00:00Z' })));
  const result = spawnSync('python3', [path.join(root, 'scripts/kindle/check.py'), sample(key), file], { encoding: 'utf8' });
  return { passed: result.status === 0, said: result.stdout + result.stderr };
}

test('every listed title is made, and matches Astor Pro line for line and note for note', () => {
  for (const { key } of editions) { const { passed, said } = check(key); assert.ok(passed, `${key}\n${said}`); }
});

test('the listed ASINs are the ones the site sends buyers to', () => {
  const links = JSON.parse(fs.readFileSync(path.join(root, 'worker/book-links.json'), 'utf8')).books;
  for (const { link, asin } of [...editions, ...withoutSource]) assert.ok(JSON.stringify(links[link]).includes(`/dp/${asin}`), link);
});

test('the same book gives the same file', () => {
  const make = () => buildEdition({ edition: readEdition(fs.readFileSync(sample('macbeth-revised'), 'utf8')), key: 'macbeth-revised', modified: '2027-01-02T00:00:00Z' });
  assert.ok(make().equals(make()));
});

const front = {
  cast: [{ text: 'HAMLET, Prince of Denmark', marks: [{ start: 8, end: 25, style: 'italic' }] }, { text: 'Scene: Elsinore.' }], text: [{ text: 'A modern-spelling text.' }],
  essays: [{ title: 'Origins', blocks: [{ heading: 'An old story' }, { text: 'The story is old and Danish.', marks: [{ start: 13, end: 27, style: 'italic' }], notes: [{ at: 16, number: 1 }] }], notes: [{ number: 1, text: 'In Saxo.' }] }, { title: 'Stage History', blocks: [{ text: 'It is still acted.' }] }]
};
function checkFront(change) {
  const edition = readEdition(fs.readFileSync(sample('hamlet'), 'utf8')), file = path.join(folder, 'front.epub'), made = structuredClone(front);
  change(made);
  fs.writeFileSync(path.join(folder, 'front.json'), JSON.stringify(front));
  fs.writeFileSync(file, buildEdition({ edition, key: 'hamlet', front: made, modified: '2027-01-02T00:00:00Z' }));
  const result = spawnSync('python3', [path.join(root, 'scripts/kindle/check.py'), sample('hamlet'), file, '--front', path.join(folder, 'front.json')], { encoding: 'utf8' });
  return { passed: result.status === 0, said: result.stdout + result.stderr };
}
test('the introduction and cast list are carried over with their notes, and a change in them is found', () => {
  const whole = checkFront(() => {}); assert.ok(whole.passed, whole.said); assert.match(whole.said, /"introductionNotes": 1/);
  for (const change of [made => made.cast.pop(), made => made.essays.reverse(), made => { made.essays[0].notes[0].text = 'In Belleforest.'; }, made => { made.essays[0].blocks[1].text = 'The story is old and Norse.'; }, made => made.essays.pop()]) {
    const { passed, said } = checkFront(change); assert.equal(passed, false, said); assert.match(said, /introduction/);
  }
});

const speech = edition => edition.sections[0].blocks.find(block => block.type === 'speech' && block.lines.length > 2);
const faults = {
  'a lost line': [edition => { const block = speech(edition), [gone] = block.lines.splice(1, 1); edition.sections[0].notes = edition.sections[0].notes.filter(note => !note.anchors.some(anchor => anchor.unitId === gone.id)); }, /text|notes/],
  'a repeated speech': [edition => { const blocks = edition.sections[0].blocks; blocks.push(JSON.parse(JSON.stringify(blocks.at(-1)).replaceAll('act-1', 'act-x'))); }, /text/],
  'a changed word': [edition => { const line = speech(edition).lines.at(-1); line.text += ' indeed'; }, /text/],
  'a wrong speaker': [edition => { speech(edition).speaker = 'NOBODY.'; }, /speakers differ|text/],
  'a lost note': [edition => { edition.sections[0].notes.pop(); }, /notes/],
  'two notes exchanged': [edition => { const [a, b] = edition.sections[0].notes; [a.body, b.body] = [b.body, a.body]; }, /note text/],
  'a note on the wrong words': [edition => { const [a, b] = edition.sections[0].notes.slice(2); [a.anchors, b.anchors] = [b.anchors, a.anchors]; }, /note places/],
  'a wrong line number': [edition => { for (const block of edition.sections[0].blocks) for (const line of block.lines || []) if (line.number % 5 === 0) line.number += 5; }, /line numbers/],
  'a lost scene introduction': [edition => { edition.sections[0].summary = 'Something else.'; }, /scene heading/]
};
for (const [name, [change, expected]] of Object.entries(faults)) test(`the checker finds ${name}`, () => {
  const { passed, said } = check('hamlet', change);
  assert.equal(passed, false, said); assert.match(said, expected);
});

test('a marker stands after the whole word and its stop, and never before the next word', () => {
  for (const [text, quote, expected] of [['’Tis bitter cold, And', 'bitter cold', '’Tis bitter cold,'], ['the liegemen’s oath', 'liegemen', 'the liegemen’s'], ['my lord—my', 'lord', 'my lord'], ['“Ay,” he said', 'Ay', '“Ay,”'], ['a self-same man', 'self', 'a self-same']]) {
    assert.equal(text.slice(0, markerPlace(text, text.indexOf(quote) + quote.length)), expected);
  }
  const { placed } = placeNotes(readEdition(fs.readFileSync(sample('king-lear'), 'utf8')).sections[0]);
  assert.deepEqual(placed.map(item => item.number), placed.map((_, index) => index + 1));
});

test('whole books cannot be written into this public repository', () => {
  const result = spawnSync(process.execPath, [path.join(root, 'scripts/kindle/build.mjs'), folder, path.join(root, 'kindle-out'), 'hamlet'], { encoding: 'utf8' });
  assert.notEqual(result.status, 0); assert.match(result.stderr, /public repository/); assert.ok(!fs.existsSync(path.join(root, 'kindle-out')));
});
