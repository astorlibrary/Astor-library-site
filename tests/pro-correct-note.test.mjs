import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = path.resolve(import.meta.dirname, '..');
const tool = path.join(root, 'scripts/pro/correct-note.mjs');

function folder(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'astor-notes-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.mkdirSync(path.join(dir, 'content'));
  fs.copyFileSync(path.join(root, 'pro/samples/macbeth.json'), path.join(dir, 'content/macbeth.json'));
  const file = path.join(dir, 'content/macbeth.json');
  const notes = () => JSON.parse(fs.readFileSync(file, 'utf8')).sections.flatMap(section => section.notes);
  const apply = list => {
    fs.writeFileSync(path.join(dir, 'corrections.json'), JSON.stringify(list));
    return spawnSync(process.execPath, [tool, dir, '--from', path.join(dir, 'corrections.json')], { encoding: 'utf8' });
  };
  return { notes, apply };
}

test('a correction is made when the note reads as it did, or as any earlier wording listed', t => {
  const { notes, apply } = folder(t);
  const [first, second] = notes();
  assert.equal(apply([
    { edition: 'macbeth', note: first.id, was: first.body, body: 'first correction' },
    { edition: 'macbeth', note: second.id, was: ['some other wording', second.body], body: 'second correction' }
  ]).status, 0);
  assert.deepEqual(notes().slice(0, 2).map(note => note.body), ['first correction', 'second correction']);
  assert.equal(apply([{ edition: 'macbeth', note: first.id, was: first.body, body: 'first correction' }]).status, 0, 'the same file can be applied twice');
});

test('nothing is changed when one note has been rewritten since', t => {
  const { notes, apply } = folder(t);
  const before = notes();
  const run = apply([
    { edition: 'macbeth', note: before[0].id, was: before[0].body, body: 'a correction' },
    { edition: 'macbeth', note: before[1].id, was: ['an old wording', 'an older wording'], body: 'another correction' }
  ]);
  assert.notEqual(run.status, 0);
  assert.match(run.stderr, /Nothing has been changed/);
  assert.deepEqual(notes(), before);
});
